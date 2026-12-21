import { calendarSeason, daylight, smooth, type Season } from "./daylight";
import { surface, type Pen } from "./ink";
import { panorama } from "./lake";
import { seasonal } from "./seasons";
import { railway } from "./railway";
import { celebrations } from "./passengers/calendar";
import { passengerWatch, type Stamp } from "./passengers/encounter";
import type { Carriage } from "./boarding";
import { trainTrip, type Direction, type TrainFrame } from "./train-trip";

// Keep the shoreline and house positions for the whole journey. During a
// season change both sets of colours share the same train and wheel position.
export function landscape(
  canvas: HTMLCanvasElement,
  id: string,
  width: number,
  height: number,
  date: Date,
  density: number,
  initial = calendarSeason(date),
) {
  let seed = 17;
  for (const char of id)
    seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  const scale = Math.min(width / 400, height / 356);
  const w = width / scale,
    h = height / scale;
  // The full-width desktop panorama needs enough pixels for the carriage
  // windows and wires. Keep a ceiling even on high-density 4K displays.
  const pixels = width >= 900 ? 1920 * 1080 : 1_050_000;
  const ratio =
    scale * Math.min(density || 1, 2, Math.sqrt(pixels / (width * height)));
  if (!canvas.getContext("2d", { alpha: false }))
    throw Error("Canvas unavailable");
  const { pen: c } = surface(w, h, ratio, canvas);

  const active = celebrations(date);
  function scenery(season: Season) {
    const sky = daylight(date, season);
    canvas.style?.setProperty("--sky", sky.p.sky);
    const layer = surface(w, h, ratio);
    const lake = panorama(layer.pen, w, h, w * sky.sunX, sky, seed);
    const train = railway(w, h, ratio, sky, active);
    const air = seasonal(w, h, ratio, seed, sky);
    return {
      season,
      size: train.size,
      rail: train.rail,
      draw(pen: Pen, f: TrainFrame) {
        const x = f.nose * train.size;
        pen.drawImage(layer.sheet, 0, 0, w, h);
        lake(pen, f.time);
        air.far(pen, f.time, f.distance);
        const windows = train.draw(pen, f.t, f.distance, x, f.duration, f.lean, f.car, f.discovery);
        air.near(pen, f.time, f.distance, x);
        return windows;
      },
      dispose() {
        layer.sheet.width = layer.sheet.height = 1;
        train.dispose();
        air.dispose();
      },
    };
  }
  let current = scenery(initial);
  let blend:
    | {
        from: ReturnType<typeof scenery>;
        start: number;
        buffer: ReturnType<typeof surface>;
      }
    | undefined;
  function release() {
    if (!blend) return;
    blend.from.dispose();
    blend.buffer.sheet.width = blend.buffer.sheet.height = 1;
    blend = undefined;
  }
  return {
    width: w / current.size,
    rail: current.rail / h,
    active,
    get blending() {
      return !!blend;
    },
    get season() {
      return current.season;
    },
    draw(frame: TrainFrame, season: Season, now: number, still: boolean) {
      if (blend && (still || current.season !== season || now - blend.start >= 1350))
        release();
      if (!blend && current.season !== season) {
        if (still) current.dispose();
        else
          blend = { from: current, start: now, buffer: surface(w, h, ratio) };
        current = scenery(season);
      }
      if (blend) {
        blend.from.draw(c, frame);
        const windows = current.draw(blend.buffer.pen, frame);
        c.globalAlpha = smooth((now - blend.start) / 1350);
        c.drawImage(blend.buffer.sheet, 0, 0, w, h);
        c.globalAlpha = 1;
        return windows;
      }
      return current.draw(c, frame);
    },
    dispose() {
      release();
      current.dispose();
    },
  };
}

type Tempo = () => Promise<number | null>;

export function journey(
  canvas: HTMLCanvasElement,
  id: string,
  lookup?: Tempo,
  season?: Season,
  stamp?: Stamp,
) {
  let scene: ReturnType<typeof landscape> | undefined;
  let last: TrainFrame | undefined;
  let resized = true,
    stopped = false,
    requested = false;
  let minute = -1,
    track = id,
    revision = 0;
  let lastStill = false;
  const trip = trainTrip();
  let watch = stamp && passengerWatch(stamp);
  if (lookup) trip.arrive(track);
  const observer =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => {
          resized = true;
        });
  observer?.observe(canvas);

  function requestTempo() {
    if (!lookup || requested) return;
    requested = true;
    const token = revision;
    void lookup()
      .catch(() => null)
      .then((bpm) => {
        if (!stopped && token === revision) trip.tempo(bpm);
      });
  }
  function begin(next: string, hint?: Season) {
    if (next === track) return;
    if (hint) season = hint;
    track = next;
    // Even a very short skip clears the old shortcuts. A cached carriage
    // can return before the intervening train ever came into view.
    watch = stamp && passengerWatch(stamp);
    revision++;
    lookup = undefined;
    requested = false;
    trip.begin(performance.now());
  }
  return {
    begin,
    adopt(id: string, car: Carriage) {
      if (id === track) trip.adopt(car);
    },
    hold: trip.hold,
    carriage() {
      if (stopped || resized || !scene || !last || !trip.aboard(last.car))
        return;
      // Project the frame actually on screen. The sky above the drawing is
      // a CSS border, and the canvas backing store can be capped below DPR.
      const { left, top } = canvas.getBoundingClientRect();
      return {
        left,
        top,
        rail: canvas.clientTop + canvas.clientHeight * scene.rail,
        width: canvas.clientWidth,
        scale: canvas.clientWidth / scene.width,
        nose: last.nose,
      };
    },
    repeat() {
      trip.begin(performance.now());
      trip.arrive(track);
    },
    confirm(next: string, getTempo: Tempo | undefined, nextSeason?: Season) {
      begin(next, nextSeason);
      // Background trains use cruising speed without another network request.
      // A same-track edit can keep a tempo we already fetched.
      if (getTempo) lookup = getTempo;
      else if (!lookup) trip.tempo(null);
      season = nextSeason;
      trip.arrive(track);
    },
    skip(direction: Direction) {
      trip.skip(direction, performance.now());
    },
    cancelSkip() {
      trip.cancelSkip(performance.now());
    },
    paint(
      ms: number,
      duration: number,
      still: boolean,
      playing: boolean,
      seeking = false,
      resizing = false,
      activeSeason = season,
      allowDiscovery = true,
      fullTrain = true,
    ) {
      if (stopped || document.hidden) return;
      if (!still) requestTempo();
      const now = Date.now(),
        instant = performance.now();
      const key = Math.floor(now / 60000);
      try {
        // During a drawer drag keep animating the cached scenery and rebuild
        // its high-resolution layers only once the viewport has settled.
        const refresh = !scene || (!resizing && (resized || key !== minute));
        if (refresh) {
          const { clientWidth: w, clientHeight: h } = canvas;
          if (!w || !h) return;
          scene?.dispose();
          scene = landscape(
            canvas,
            id,
            w,
            h,
            new Date(now),
            window.devicePixelRatio,
            activeSeason,
          );
          resized = false;
          minute = key;
        }
        const world = scene!;
        const frame = trip.frame(
          ms,
          duration,
          world.width,
          instant,
          still,
          playing,
          seeking,
        );
        const desired = activeSeason ?? calendarSeason(new Date(now));
        if (watch) {
          frame.discovery = watch(
            track, frame, world.width, world.active, desired, instant, now,
            allowDiscovery && playing && !seeking && ms < duration && trip.aboard(frame.car), still,
          );
          if (!fullTrain && frame.discovery) frame.discovery.backdrop = true;
        }
        if (
          !refresh &&
          !world.blending &&
          world.season === desired &&
          still === lastStill &&
          last &&
          !frame.discovery && !last.discovery &&
          frame.time === last.time &&
          frame.car === last.car &&
          frame.nose === last.nose &&
          Math.abs(frame.lean - last.lean) < 0.01
        )
          return;
        const windows = world.draw(frame, desired, instant, still || seeking);
        last = frame;
        lastStill = still;
        if (windows && frame.discovery) return { windows, cue: frame.discovery };
      } catch {
        stopped = true;
        canvas.hidden = true;
      }
    },
    dispose() {
      stopped = true;
      observer?.disconnect();
      scene?.dispose();
      scene = undefined;
    },
  };
}

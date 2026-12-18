import { board, type Carriage } from "./carriage";
import {
  carriageWidth,
  clamp,
  cruise,
  lerp,
  railDistance,
  railSpeed,
  trainMotion,
  trainPosition,
} from "./daylight";
import type { Random } from "./ink";

export type Direction = "previous" | "next";
export type TrainFrame = {
  time: number;
  distance: number;
  nose: number;
  lean: number;
  car: Carriage | null;
  t: number;
  duration: number;
};

// Song time places the carriage. The lake, catenary and particle layers have
// one continuous clock and odometer, even across an empty track lookup.
export function trainTrip(random: Random = Math.random) {
  let car: Carriage | null = null,
    lastCar: Carriage | undefined;
  let phase = 0,
    distance = 0,
    priorTime: number | undefined;
  let speed = cruise,
    initial = cruise,
    anchor: number | undefined;
  let clock = trainMotion();
  let last: TrainFrame | undefined;
  let lastWidth = 0;
  let departure:
    | { frame: TrainFrame; start: number; dir: Direction; span: number }
    | undefined;
  let preview: Direction | undefined;
  let boarding = false;
  let entrance: { start: number; from: number; span: number } | undefined;

  function depart(dir: Direction, now: number, quick: boolean) {
    if (
      departure ||
      !last?.car ||
      last.nose <= -10 ||
      last.nose >= lastWidth + carriageWidth + 10
    )
      return;
    const gap =
      dir === "next"
        ? lastWidth + carriageWidth + 12 - last.nose
        : last.nose + 42;
    departure = {
      frame: last,
      start: now,
      dir,
      span: quick
        ? Math.min(680, 320 + gap * 0.94)
        : Math.min(1150, Math.max(130, gap * 3.65)),
    };
    entrance = undefined;
  }
  function skip(dir: Direction, now: number) {
    if (!car || preview) return;
    preview = dir;
    depart(dir, now, true);
  }
  function cancelSkip(now: number) {
    if (!preview) return;
    // Reverse even a partly completed exit instead of teleporting on a
    // failed request. A same-ID restart also keeps its original passengers.
    if (last && car) {
      const from = last.car
        ? last.nose
        : preview === "previous"
          ? -42
          : lastWidth + carriageWidth + 42;
      entrance = { start: now, from, span: 510 };
    }
    preview = undefined;
    departure = undefined;
  }
  function begin(now: number) {
    if (!preview) depart("next", now, false);
    preview = undefined;
    car = null;
    boarding = false;
    entrance = undefined;
    priorTime = undefined;
    clock = trainMotion();
  }
  function arrive() {
    if (car) return;
    car = lastCar = board(lastCar, random);
    boarding = !!last;
  }
  function tempo(bpm: number | null) {
    // The derivative of railDistance at the handoff gives the current
    // velocity even if another tempo was still fading in.
    if (anchor !== undefined) {
      const u = clamp(Math.abs(phase - anchor) / 1.8);
      initial = lerp(speed, initial, (1 - u) ** 2);
    } else initial = speed;
    speed = railSpeed(bpm);
    anchor = phase;
  }
  function frame(
    ms: number,
    durationMs: number,
    width: number,
    now: number,
    still: boolean,
    playing: boolean,
    seeking = false,
  ) {
    const visual = clock(ms, now, playing, still || seeking);
    const duration = still ? 0 : durationMs / 1000;
    const local = still ? 0 : visual.ms / 1000;
    const t = Math.min(local, duration || Infinity);
    const dt = priorTime === undefined ? (last ? 0 : local) : local - priorTime;
    priorTime = local;
    const travel = (at: number) => railDistance(at, speed, anchor, initial);
    distance += travel(phase + dt) - travel(phase);
    phase += dt;
    if (still || seeking) {
      departure = entrance = undefined;
      boarding = false;
      preview = undefined;
    }
    const result: TrainFrame = {
      time: phase,
      distance,
      nose: trainPosition(width, t, duration),
      lean: visual.lean,
      car,
      t,
      duration,
    };
    if (departure) {
      const { dir, frame: leaving, start, span } = departure;
      const u = clamp((now - start) / span);
      if (u >= 1) departure = undefined;
      else {
        const to = dir === "next" ? width + carriageWidth + 40 : -48;
        result.car = leaving.car;
        result.nose = lerp(leaving.nose, to, u * (0.17 + 0.83 * u));
        result.t = leaving.t + (now - start) / 1000;
        result.duration = leaving.duration;
        result.lean = (dir === "next" ? -1 : 1) * Math.sin(u * Math.PI);
      }
    }
    if (!departure) {
      if (!car || preview) {
        result.car = null;
        result.nose = -1000;
      } else {
        if (boarding) {
          entrance = {
            start: now,
            from: -24,
            span: Math.min(1850, Math.max(800, durationMs * 0.1)),
          };
          boarding = false;
        }
        if (entrance) {
          const u = clamp((now - entrance.start) / entrance.span);
          if (u >= 1) entrance = undefined;
          else result.nose = lerp(entrance.from, result.nose, 1 - (1 - u) ** 2);
        }
      }
    }
    lastWidth = width;
    last = result;
    return result;
  }
  return {
    begin,
    arrive,
    skip,
    cancelSkip,
    tempo,
    frame,
  };
}

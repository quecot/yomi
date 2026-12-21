import { expect, spyOn, test } from "bun:test";
import type { Arrival } from "./src/passengers/encounter";
import {
  carriageWidth,
  cruise,
  daylight,
  railDistance,
  railSpeed,
  trainMotion,
  trainPosition,
} from "./src/daylight";
import { journey } from "./src/journey";
import { trainTrip } from "./src/train-trip";
import { randomFrom } from "./src/ink";
import { recordingTempo } from "./tempo";

function at(month: number, hour: number, minute = 0) {
  return daylight(new Date(2026, month - 1, 14, hour, minute));
}

test("next and previous exit in opposite directions while the scenery keeps moving", () => {
  for (const dir of ["next", "previous"] as const) {
    const trip = trainTrip(randomFrom(26));
    const frame = (t: number, now: number) =>
      trip.frame(t, 135000, 400, now, false, true);
    trip.arrive();
    const old = frame(61000, 0);
    trip.skip(dir, 0);
    const mid = frame(61300, 300);
    expect(Math.sign(mid.nose - old.nose)).toBe(dir === "next" ? 1 : -1);
    trip.begin(300);
    const next = frame(0, 300);
    expect(next.distance).toBeCloseTo(mid.distance);
    expect(next.car).toBe(old.car);
    const open = frame(800, 1100);
    expect(open.car).toBeNull();
    expect(open.distance).toBeGreaterThan(next.distance);
    trip.arrive();
    const fresh = frame(840, 1140);
    expect(fresh.nose).toBeLessThan(0);
    expect(fresh.car!.paint).not.toBe(old.car!.paint);
    expect(
      new Set([
        old.car!.left.id,
        old.car!.right.id,
        fresh.car!.left.id,
        fresh.car!.right.id,
      ]).size,
    ).toBe(4);
    expect(frame(5000, 5300).car).toBe(fresh.car);
  }
});

test("a rejected skip returns the same passengers, including while paused", () => {
  const trip = trainTrip();
  const frame = (now: number) =>
    trip.frame(50000, 120000, 400, now, false, false);
  trip.arrive();
  const initial = frame(0);
  trip.skip("previous", 10);
  expect(frame(800).car).toBeNull();
  trip.cancelSkip(800);
  expect(frame(825).nose).toBeLessThan(0);
  expect(frame(1400)).toEqual(initial);
});

test("the Japanese landscape follows the device clock through all four seasons", () => {
  expect(Array.from({ length: 12 }, (_, i) => at(i + 1, 12).season)).toEqual([
    "winter",
    "winter",
    "spring",
    "spring",
    "spring",
    "summer",
    "summer",
    "summer",
    "autumn",
    "autumn",
    "autumn",
    "winter",
  ]);
  expect(at(6, 18).moon).toBe(false);
  expect(at(12, 18).moon).toBe(true);
  expect(at(4, 6).p.sky).not.toBe(at(4, 18).p.sky);
  expect(at(7, 12).sunY).toBeLessThan(at(1, 12).sunY);
});

test("sun and moon each travel across the sky with no reset at midnight", () => {
  const morning = at(7, 8),
    noon = at(7, 12),
    afternoon = at(7, 16);
  expect(morning.sunX).toBeLessThan(noon.sunX);
  expect(morning.direction).toBeLessThan(0);
  expect(afternoon.direction).toBeGreaterThan(0);
  expect(Math.abs(noon.direction)).toBeLessThan(0.05);
  expect(afternoon.sunX).toBeGreaterThan(noon.sunX);
  expect(morning.sunY).toBeGreaterThan(noon.sunY);
  expect(afternoon.sunY).toBeGreaterThan(noon.sunY);
  const dusk = at(7, 21),
    midnight = at(7, 24),
    late = at(7, 27);
  expect([dusk, midnight, late].every((v) => v.moon)).toBe(true);
  expect(dusk.sunX).toBeLessThan(midnight.sunX);
  expect(midnight.sunX).toBeLessThan(late.sunX);
  expect(midnight.sunX - at(7, 23, 59).sunX).toBeLessThan(0.003);
  expect(midnight.sunY).toBeLessThan(late.sunY);
  for (const month of [1, 4, 7, 10]) {
    let before = at(month, 0);
    for (let m = 1; m <= 1440; m++) {
      const sky = at(month, 0, m);
      if (sky.moon !== before.moon)
        expect(Math.max(sky.disc, before.disc)).toBeLessThan(0.01);
      else if (Math.abs(sky.sunX - before.sunX) > 0.003)
        throw Error("Unexpected jump at minute " + m);
      if (!(sky.sunY > 0 && sky.sunY < 0.51)) throw Error("Invalid altitude");
      before = sky;
    }
  }
});

test("arrival and departure use the playhead, including seeks, repeat and short tracks", () => {
  for (const duration of [2, 12, 155, 361, 1500]) {
    for (const width of [354, 400, 654]) {
      const pos = (time: number) => trainPosition(width, time, duration);
      expect(pos(0)).toBeLessThan(0);
      expect(pos(duration / 2)).toBeCloseTo((width + carriageWidth) / 2);
      expect(pos(duration) - carriageWidth).toBeGreaterThan(width);
      expect(pos(duration * 0.19)).toBeGreaterThan(carriageWidth);
      expect(pos(duration * 0.81)).toBeLessThan(width);
      for (let i = 1; i <= 300; i++) {
        if (pos((duration * i) / 300) < pos((duration * (i - 1)) / 300))
          throw Error("Reversed");
      }
      expect(pos(0)).toBeLessThan(0);
      expect(pos(duration * 0.25)).toBeLessThan(pos(duration * 0.75));
    }
  }
  expect(trainPosition(400, 0, 0)).toBe((400 + carriageWidth) / 2);
});

test("tempo controls scenery speed without teleporting on late metadata", () => {
  expect(railSpeed(68)).toBeLessThan(cruise);
  expect(railSpeed(158)).toBeGreaterThan(cruise);
  for (const invalid of [undefined, null, NaN, 28, 300, Infinity])
    expect(railSpeed(invalid)).toBe(cruise);
  const anchor = 86;
  for (const bpm of [30, 65, 120, 195, 260]) {
    const speed = railSpeed(bpm);
    const travelled = (t: number) => railDistance(t, speed, anchor);
    expect(travelled(anchor)).toBe(anchor * cruise);
    expect((travelled(anchor + 0.001) - travelled(anchor)) * 1000).toBeCloseTo(
      cruise,
      1,
    );
    expect(travelled(anchor + 3) - travelled(anchor + 2)).toBeCloseTo(speed, 5);
    expect(travelled(20) - travelled(19)).toBeCloseTo(speed, 5);
  }
});

function journeyCanvas() {
  const attrs = ["window", "document", "Path2D"] as const;
  const saved = attrs.map((k) =>
    Object.getOwnPropertyDescriptor(globalThis, k),
  );
  let paints = 0;
  // Count draws of the cached panorama rather than testing a particular palette.
  const canvas = (primary = false): any => {
    const el = {
      clientWidth: 393,
      clientHeight: 556,
      clientTop: 0,
      getBoundingClientRect: () => ({ left: 0, top: 0 }),
      width: 0,
      height: 0,
      hidden: false,
      getContext: () => pen,
    };
    const gradient = { addColorStop() {} };
    const pen = new Proxy(
      {
        canvas: el,
        createLinearGradient: () => gradient,
        createRadialGradient: () => gradient,
        getTransform: () => ({ a: 1, d: 1 }),
        drawImage(_src: unknown, x: number, y: number, w: number, h: number) {
          if (primary && x === 0 && y === 0 && w >= 399 && h >= 500) paints++;
        },
      },
      { get: (o, k) => Reflect.get(o, k) ?? (() => {}) },
    );
    return el;
  };
  const doc = { hidden: true, createElement: () => canvas() };
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: doc,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { devicePixelRatio: 3 },
  });
  Object.defineProperty(globalThis, "Path2D", {
    configurable: true,
    value: class {},
  });
  return {
    canvas, doc,
    get paints() { return paints; },
    restore() {
      attrs.forEach((key, i) =>
        saved[i]
          ? Object.defineProperty(globalThis, key, saved[i]!)
          : Reflect.deleteProperty(globalThis, key),
      );
    },
  };
}

test("hidden, paused, reduced-motion and disposed scenes avoid unnecessary work", async () => {
  const view = journeyCanvas();
  const { doc, canvas } = view;
  let requests = 0;
  try {
    const display = canvas(true);
    let resolve!: (bpm: number) => void;
    const pending = new Promise<number>((done) => {
      resolve = done;
    });
    const scene = journey(display, "a".repeat(22), async () => {
      requests++;
      return pending;
    });
    const paint = (ms: number, still = false) =>
      scene.paint(ms, 182000, still, false);
    paint(125);
    expect([view.paints, requests]).toEqual([0, 0]);
    doc.hidden = false;
    paint(1000, true);
    paint(5000, true);
    expect([view.paints, requests]).toEqual([1, 0]);
    paint(5000);
    paint(5000);
    paint(5010);
    expect([view.paints, requests]).toEqual([2, 1]);
    paint(5500);
    expect(display.hidden).toBe(false);
    expect(display.width * display.height).toBeLessThanOrEqual(1051000);
    scene.dispose();
    resolve(138);
    await pending;
    paint(6500);
    expect([view.paints, requests]).toEqual([3, 1]);

    // A cue can change the landscape even at a fixed playhead. A
    // scrub through a transition must land on the requested season.
    const backdrop = journey(display, "b".repeat(22), undefined, "spring");
    const count = view.paints;
    backdrop.paint(7000, 182000, true, false, false, false, "spring");
    backdrop.paint(7000, 182000, true, false, false, false, "summer");
    backdrop.paint(7000, 182000, true, false, false, false, "summer");
    expect(view.paints - count).toBe(2);
    backdrop.paint(8000, 182000, false, true, false, false, "autumn");
    const beforeSeek = view.paints;
    backdrop.paint(3000, 182000, false, true, true, false, "spring");
    expect(view.paints - beforeSeek).toBe(1);
    expect(requests).toBe(1);
    expect(display.hidden).toBe(false);
    backdrop.dispose();

    const wide = canvas();
    wide.clientWidth = 2560;
    wide.clientHeight = 1440;
    const panorama = journey(wide, "c".repeat(22));
    panorama.paint(7000, 182000, true, false);
    expect([wide.width, wide.height]).toEqual([1920, 1080]);
    panorama.dispose();
  } finally {
    view.restore();
  }
});

test("the same returning rider lights the backing train and only gets a seal in the full scene", () => {
  const view = journeyCanvas();
  view.doc.hidden = false;
  const id = "t".repeat(22);
  const rider = { id: "kappa", look: 3, side: "right" } as const;
  let now = 1000, visits = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => now);
  const scene = journey(view.canvas(true), id, undefined, "spring", () => {
    visits++;
    return rider;
  });
  try {
    scene.confirm(id, undefined, "spring");
    scene.adopt(id, { left: { id: "cat", look: 0 }, right: rider, paint: 0, coat: 0 });
    const tick = (full = false) => {
      now += 100;
      return scene.paint(60000 + now, 180000, false, true, false, false, "spring", true, full);
    };
    for (let i = 0; i < 9; i++) expect(tick()).toBeUndefined();
    expect(tick()?.cue).toMatchObject({ sides: 0, reunion: rider, backdrop: true });
    expect(tick(true)).toBeUndefined();
    expect(tick()?.cue.reunion).toEqual(rider);
    for (let i = 0; i < 18; i++) tick();
    expect(tick()).toBeUndefined();
    expect(visits).toBe(1);
  } finally {
    scene.dispose();
    clock.mockRestore();
    view.restore();
  }
});

for (const still of [false, true]) {
  test(`a modal defers the ticket on the same train (${still ? "reduced motion" : "moving scene"})`, () => {
    const view = journeyCanvas();
    view.doc.hidden = false;
    const display = view.canvas(true);
    const id = "m".repeat(22);
    const arrivals: Arrival[] = [];
    let time = 1000, position = 60000;
    const clock = spyOn(performance, "now").mockImplementation(() => time);
    // Keep the daylight cache from expiring in the middle of a parked frame.
    const wall = spyOn(Date, "now").mockReturnValue(+new Date(2026, 5, 14, 12));
    const scene = journey(display, id, undefined, "summer", (arrival) => {
      arrivals.push(arrival);
      return 3;
    });
    scene.confirm(id, undefined, "summer");
    function tick(frames: number, modalOpen: boolean, playing = true) {
      for (let i = 0; i < frames; i++) {
        time += 100;
        if (playing) position += 100;
        scene.paint(position, 180000, still, playing, false, false, "summer", !modalOpen);
      }
      expect(display.hidden).toBe(false);
      return scene.carriage()!.nose;
    }
    try {
      const initial = tick(1, true);
      const first = view.paints;
      const moving = tick(12, true);
      if (still) {
        expect(moving).toBe(initial);
        expect(view.paints).toBe(first);
      } else {
        expect(moving).toBeGreaterThan(initial);
        expect(view.paints).toBeGreaterThan(first);
      }
      expect(arrivals).toBeEmpty();

      // The train brakes while covered and remains parked after closing.
      const stopped = tick(18, true, false);
      const parked = view.paints;
      expect(tick(12, false, false)).toBe(stopped);
      expect(view.paints).toBe(parked);
      expect(arrivals).toBeEmpty();

      // Opening a sheet partway through the 850 ms encounter must restart
      // the visible interval without consuming the ticket or changing tracks.
      const resumed = tick(5, false);
      if (still) expect(resumed).toBe(stopped);
      else expect(resumed).toBeGreaterThan(stopped);
      tick(12, true);
      tick(9, false);
      expect(arrivals).toBeEmpty();
      tick(1, false);
      expect(arrivals).toHaveLength(1);
      expect(arrivals[0].id).toBe(id);
      expect(arrivals[0].riders).toHaveLength(2);
      tick(12, true);
      tick(12, false);
      expect(arrivals).toHaveLength(1);
    } finally {
      scene.dispose();
      wall.mockRestore();
      clock.mockRestore();
      view.restore();
    }
  });
}

test("pause brakes, play accelerates, and the running clock rejoins the playhead", () => {
  for (const steps of [26, 52, 104]) {
    const motion = trainMotion();
    const dt = 1040 / steps;
    motion(4000, 0, true);
    const stop = motion(5000, 1000, false);
    const braking = Array.from({ length: steps }, (_, i) =>
      motion(5000, 1000 + (i + 1) * dt, false),
    );
    expect(braking[0].ms - stop.ms).toBeGreaterThan(dt * 0.95);
    expect(braking[steps / 2].lean).toBeGreaterThan(0.7);
    expect(braking[steps - 1].ms - braking[steps - 2].ms).toBeLessThan(
      dt * 0.05,
    );
    expect(motion(5000, 2470, false).ms).toBeCloseTo(5520, 5);
    const start = motion(5000, 2800, true);
    const starting = Array.from({ length: steps }, (_, i) =>
      motion(5000 + (i + 1) * dt, 2800 + (i + 1) * dt, true),
    );
    expect(starting[0].ms - start.ms).toBeLessThan(dt * 0.05);
    expect(starting[steps / 2].lean).toBeLessThan(-0.7);
    expect(starting[steps - 1].ms - starting[steps - 2].ms).toBeGreaterThan(
      dt * 0.95,
    );
    expect(motion(6300, 4100, true).ms).toBeCloseTo(6300, 5);
  }
});

test("a quick play during braking keeps moving forward and seeking takes priority", () => {
  const motion = trainMotion();
  motion(1000, 0, true);
  motion(1250, 250, false);
  const mid = motion(1250, 500, true);
  expect(mid.ms).toBeGreaterThan(1250);
  expect(motion(1260, 510, true).ms).toBeGreaterThan(mid.ms);
  expect(motion(71500, 540, false, true)).toEqual({ ms: 71500, lean: 0, elapsed: 0, corrected: false });
  expect(motion(71500, 570, false)).toEqual({ ms: 71500, lean: 0, elapsed: 0, corrected: false });
  expect(motion(0, 600, true)).toEqual({ ms: 0, lean: 0, elapsed: 0, corrected: true });
});

test("the worker sends only a public track ID and caches exact matches and misses", async () => {
  const saved = globalThis.fetch;
  const requests: { url: string; init?: RequestInit }[] = [];
  const id = "J".repeat(22),
    mismatched = "l".repeat(22);
  try {
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      requests.push({ url, init });
      return Response.json({
        content: [
          {
            href: "https://open.spotify.com/track/" + "v".repeat(22),
            tempo: 120,
          },
          { href: "https://open.spotify.com/track/" + id, tempo: 73.5 },
        ],
      });
    }) as any;
    expect(await recordingTempo("not-a-spotify-id")).toBeNull();
    expect(await recordingTempo(id)).toBe(73.5);
    expect(await recordingTempo(id)).toBe(73.5);
    expect(await recordingTempo(mismatched)).toBeNull();
    expect(await recordingTempo(mismatched)).toBeNull();
    expect(requests).toHaveLength(2);
    expect(requests[0].url).toBe(
      "https://api.reccobeats.com/v1/audio-features?ids=" + id,
    );
    expect(requests[0].init?.headers).toBeUndefined();
    expect(requests[0].init?.redirect).toBe("manual");
    expect(requests[0].init?.body).toBeUndefined();
  } finally {
    globalThis.fetch = saved;
  }
});

test("offline and throttled tempo lookups keep the default speed and respect Retry-After", async () => {
  const saved = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = (async () => {
      if (++calls === 1) throw Error("offline");
      return new Response(null, {
        status: 429,
        headers: { "Retry-After": "10" },
      });
    }) as any;
    for (const letter of ["k", "m", "n"])
      expect(railSpeed(await recordingTempo(letter.repeat(22)))).toBe(cruise);
    expect(calls).toBe(2);
  } finally {
    globalThis.fetch = saved;
  }
});

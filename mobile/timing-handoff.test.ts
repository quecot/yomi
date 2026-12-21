import { expect, test } from "bun:test";
import { timingHandoff } from "./src/timing-handoff";
import { plan } from "./src/sync";
import type { Timing } from "./src/timing";

const text = "Canta conmigo\nCanta conmigo\nTras la montaña\nÚltima estación";
const duration = 30000;
const before = plan(text, duration, "", {
  timing: { starts: [1000, 4000, 7000, 13000], rests: [], duration },
}).rows;
const incoming: Timing = {
  duration,
  starts: [1800, 5200, 9300, 15500],
  rests: [10100],
  reprises: [
    { index: 0, ms: 2600 },
    { index: 1, ms: 21100 },
  ],
};

test("a delayed verse is identified by its original occurrence, even after an inserted repeat", () => {
  const next = plan(text, duration, "", { timing: incoming }).rows;
  expect(
    timingHandoff(before, next, -1, 0, undefined, incoming),
  ).toBeUndefined();
  const step = timingHandoff(before, next, 1, 4450, undefined, incoming)!;
  expect(step.targets).toEqual(incoming.starts);
  expect(step.ceiling).toBe(6999);
  expect(step.at).toBe(9300);
  const end = timingHandoff(before, next, 3, 16000, undefined, incoming)!;
  expect(end.at).toBe(21100);
});

test("a replacement ahead of playback cannot cut off a performance in progress", () => {
  const timing = { starts: [0, 900, 3700, 11200], duration, rests: [] };
  const after = plan(text, duration, "", { timing }).rows;
  expect(timingHandoff(before, after, 1, 4810, undefined, timing)?.at).toBe(
    7000,
  );
  expect(timingHandoff(before, after, 3, 17000, undefined, timing)?.at).toBe(
    Infinity,
  );
});

test("dropping a pause or reprise waits for the next shared occurrence", () => {
  const withExtras = plan(text, duration, "", { timing: incoming }).rows;
  const later: Timing = {
    duration,
    starts: [1700, 5700, 9700, 16400],
    rests: [],
    reprises: [{ index: 1, ms: 20800 }],
  };
  const next = plan(text, duration, "", { timing: later }).rows;
  const repeat = timingHandoff(withExtras, next, 1, 3100, incoming, later)!;
  expect(repeat.at).toBe(5700);
  expect(repeat.targets).toEqual([
    1700,
    undefined,
    5700,
    9700,
    undefined,
    16400,
    20800,
  ]);
  expect(timingHandoff(withExtras, next, 4, 11900, incoming, later)?.at).toBe(
    16400,
  );
});

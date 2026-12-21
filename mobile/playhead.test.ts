import { expect, test } from "bun:test";
import { anchor, readPlayhead, reconcile } from "./src/playhead";

const duration = 210000;

test("a late seek acknowledgement cannot rewind through a word or repeat the previous line", () => {
  for (const lag of [0, 70, 370, 750, 1200, 2210]) {
    const release = 10000;
    const first = release + lag + 440;
    const target = 90000;
    const preview = anchor(target, release, true);
    const sample = target + 440;
    const update = reconcile(preview, sample, first, true, false, duration);
    expect(update.jumped).toBe(false);
    expect(readPlayhead(update.clock, true, first)).toBe(
      readPlayhead(preview, true, first),
    );
    let clock = update.clock;
    let last = readPlayhead(clock, true, first);
    let min = Infinity,
      max = -Infinity;
    for (let t = 10; t <= 4400; t += 10) {
      if (t === 510 || t === 1410 || t === 2310 || t === 3210) {
        const next = reconcile(
          clock,
          sample + t,
          first + t,
          true,
          false,
          duration,
        );
        expect(next.jumped).toBe(false);
        clock = next.clock;
      }
      const ms = readPlayhead(clock, true, first + t);
      min = Math.min(min, ms - last);
      max = Math.max(max, ms - last);
      last = ms;
    }
    expect(min).toBeGreaterThan(0);
    expect(max).toBeLessThanOrEqual(10.001);
    expect(last).toBeCloseTo(sample + 4400, 4);
  }
});

test("alternating network jitter cannot accumulate drift or reverse a running clock", () => {
  let clock = anchor(10000, 0);
  for (const [i, error] of [150, -110, 65, -35, -88, 77, 0].entries()) {
    const now = 260 * (i + 1);
    const before = readPlayhead(clock, true, now);
    const next = reconcile(
      clock,
      10000 + now + error,
      now,
      true,
      false,
      duration,
    );
    expect(next.jumped).toBe(false);
    clock = next.clock;
    expect(readPlayhead(clock, true, now)).toBe(before);
    expect(readPlayhead(clock, true, now + 1)).toBeGreaterThan(before);
  }
  expect(readPlayhead(clock, true, 2600)).toBe(12600);
});

test("normal clock corrections in both directions are continuous and fully expire", () => {
  for (const delta of [-420, -95, 0, 87, 415]) {
    const observed = 36000 + delta;
    const { clock, jumped } = reconcile(
      anchor(35000, 0),
      observed,
      1000,
      true,
      false,
      duration,
    );
    expect(jumped).toBe(false);
    expect(readPlayhead(clock, true, 1000)).toBe(36000);
    expect(readPlayhead(clock, true, 1050)).toBeGreaterThan(36000);
    expect(readPlayhead(clock, true, 2500)).toBe(observed + 1500);
    expect(readPlayhead(clock, true, 3900)).toBe(observed + 2900);
  }
});

test("switches, pauses, failed actions and real external seeks remain immediate", () => {
  const old = anchor(80000, 10);
  const seek = anchor(20000, 1400, true);
  for (const [actual, playing, reset] of [
    [1100, true, true],
    [20000, false, true],
    [25400, false, false],
    [92000, true, false],
    [12100, true, false],
  ] as const) {
    const { clock, jumped } = reconcile(
      seek,
      actual,
      2300,
      playing,
      reset,
      duration,
    );
    expect(jumped).toBe(!reset);
    expect(readPlayhead(clock, playing, 2300)).toBe(actual);
    if (!playing) expect(readPlayhead(clock, playing, 4000)).toBe(actual);
  }
  expect(readPlayhead(old, true, 2300)).toBe(82290);
  expect(reconcile(seek, 21000, 10000, true, false, duration).jumped).toBe(
    true,
  );
});

test("a new seek supersedes a correction, even on the same track", () => {
  const { clock } = reconcile(
    anchor(19000, 0, true),
    19440,
    1400,
    true,
    false,
    duration,
  );
  const next = reconcile(clock, 3000, 1530, true, false, duration);
  expect(next.jumped).toBe(true);
  expect(readPlayhead(next.clock, true, 1530)).toBe(3000);
  const local = anchor(0, 1610, true);
  expect(readPlayhead(local, true, 1630)).toBe(20);
});

test("a capped sample at the end keeps the run-out moving until a genuine repeat", () => {
  const { clock } = reconcile(
    anchor(duration - 100, 0),
    duration,
    1700,
    true,
    false,
    duration,
  );
  expect(readPlayhead(clock, true, 1800)).toBe(duration + 1700);
  const repeat = reconcile(clock, 550, 2220, true, false, duration);
  expect(repeat.jumped).toBe(true);
  expect(readPlayhead(repeat.clock, true, 2220)).toBe(550);
});

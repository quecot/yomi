import { expect, test } from "bun:test";
import { plan, stamp } from "./src/sync";

const reference = "[00:03]A\n[00:07]<00:07>B <00:08.20>two\n[00:13]C\n[00:18]D";

test("a partial LRC uses the matching clock without replacing manual anchors", () => {
  const p = plan("[00:03.10]A\nB two\n[00:12.90]C\nD", 30000, reference);
  expect(p.rows.map((l) => l.ms)).toEqual([3100, 7000, 12900, 18000]);
  expect(p.matched).toBe(4);
  expect(p.estimated).toBe(false);
  expect(p.rows[1].marks).toEqual([
    { at: 0, ms: 7000 },
    { at: 2, ms: 8200 },
  ]);
});

test("two independent anchors confirm an alternate lead-in, including word times", () => {
  const p = plan("[00:09]A\nB two\n[00:19]C\nD", 30000, reference);
  expect(p.rows.map((l) => l.ms)).toEqual([9000, 13000, 19000, 24000]);
  expect(p.rows[1].marks).toEqual([
    { at: 0, ms: 13000 },
    { at: 2, ms: 14200 },
  ]);
});

test("two identical clock offsets also shift words at and below 1.5 seconds", () => {
  for (const delta of [-1501, -1500, -1000, 1000, 1500, 1501]) {
    const raw =
      stamp(3000 + delta) + "A\nB two\n" + stamp(13000 + delta) + "C\nD";
    const p = plan(raw, 30000, reference);
    expect(p.rows.map((l) => l.ms)).toEqual(
      [3000, 7000, 13000, 18000].map((ms) => ms + delta),
    );
    expect(p.rows[1].marks?.map((m) => m.ms)).toEqual([
      7000 + delta,
      8200 + delta,
    ]);
  }
});

test("compare clocks after LRC offsets and apply a confirmed difference once", () => {
  const raw = "[offset:200]\n[00:04.20]A\nB two\n[00:14.20]C\nD";
  const p = plan(raw, 30000, "[offset:-300]\n" + reference);
  expect(p.rows.map((l) => l.ms)).toEqual([4000, 8000, 14000, 19000]);
  expect(p.rows[1].marks?.map((m) => m.ms)).toEqual([8000, 9200]);
});

test("an isolated nearby anchor or inconsistent differences do not shift the reference", () => {
  for (const raw of [
    "[00:04]A\nB two\nC\nD",
    "[00:04]A\nB two\n[00:12]C\nD",
    "[00:04]A\nB two\n[00:14]C\n[00:18]D",
  ]) {
    const p = plan(raw, 30000, reference);
    expect(p.rows[0].ms).toBe(4000);
    expect(p.rows[1].ms).toBe(7000);
    expect(p.rows[1].marks?.[1].ms).toBe(8200);
  }
});

test("conflicting timings or an unconfirmed shift leave the paste alone", () => {
  for (const raw of ["[00:07]A\nB two\n[00:23]C\nD", "[00:10]A\nB two\nC\nD"]) {
    const p = plan(raw, 30000, reference);
    expect(p).toEqual(plan(raw, 30000));
    expect(p.estimated).toBe(true);
  }
});

test("reference timestamps cannot collide with, cross or push past manual ones", () => {
  const p = plan(
    "[00:04]A\nB two\n[00:13]C\nD",
    30000,
    "[00:03]A\n[00:03.9]B two\n[00:13]C\n[00:18]D",
  );
  expect(p.matched).toBe(3);
  expect(p.rows[0].ms).toBe(4000);
  expect(p.rows[1].ms).toBeGreaterThan(4000);
  expect(p.rows[1].ms).toBeLessThan(13000);
  expect(p.rows[2].ms).toBe(13000);
  expect(p.rows[3].ms).toBe(18000);
});

test("manual enhanced LRC with an offset beats words from the reference", () => {
  const p = plan(
    "[offset:200]\nA\n[00:07.20]<00:07.20>B <00:09.70>two\nC\nD",
    30000,
    reference,
  );
  expect(p.rows.map((l) => l.ms)).toEqual([3000, 7000, 13000, 18000]);
  expect(p.rows[1].marks).toEqual([
    { at: 0, ms: 7000 },
    { at: 2, ms: 9500 },
  ]);
});

test("a placeholder LRC with no clock is not a synchronized reference", () => {
  const p = plan("A\nB\nC", 45000, "[00:00]A\n[00:00]B\n[00:00]C");
  expect(p.matched).toBe(0);
  expect(p.estimated).toBe(true);
  expect(p.rows[1].ms).toBeGreaterThan(p.rows[0].ms);
});

test("an inferred onset must not truncate a valid manual word", () => {
  const p = plan(
    "[00:03]A <00:11>one\nB\n[00:13]C\nD",
    30000,
    "[00:03]A one\n[00:07]B\n[00:13]C\n[00:18]D",
  );
  expect(p.rows[0].marks).toEqual([{ at: 2, ms: 11000 }]);
  expect(p.rows[1].ms).toBeGreaterThanOrEqual(11000);
  expect(p.rows[1].ms).toBeLessThan(13000);
  expect(p.rows[2].ms).toBe(13000);
  expect(p.matched).toBe(3);
});

test("equal-length phrases extrapolate the measured pace over an intro and outro", () => {
  const raw = "A\nB\n[00:12]C\nD\n[00:18]E\nF\n[00:24]G\nH\nI";
  const p = plan(raw, 80000);
  expect(p.rows.map((l) => l.ms)).toEqual([
    6000, 9000, 12000, 15000, 18000, 21000, 24000, 27000, 30000,
  ]);
  expect(p.estimated).toBe(true);
  expect(p.matched).toBe(3);
});

test("an unusually long span rests at a chorus boundary without inserting lyrics", () => {
  const p = plan(
    "[00:03]A\nB\n[00:09]C\nD\n[00:15]E\nF\nG\nH\n[00:39]I\nE\nF\nJ",
    70000,
  );
  const t = p.rows.map((l) => l.ms);
  expect(p.rows.map((l) => l.text).join("")).toBe("ABCDEFGHIEFJ");
  expect(t[4]).toBe(15000);
  expect(t[8]).toBe(39000);
  expect(t[6] - t[5]).toBeGreaterThan(2 * (t[5] - t[4]));
  expect(t[6] - t[5]).toBeGreaterThan(2 * (t[7] - t[6]));
  expect(p.matched).toBe(4);
});

test("a late anchor leaves distinct, in-range starts through the last verse", () => {
  const { rows } = plan("[00:02]A\n[00:31.996]B\nC\nD\nE", 32000);
  expect(rows.map((l) => l.ms)).toEqual([2000, 31996, 31997, 31998, 31999]);
});

test("a single opening anchor distinguishes repeated sections from a repeated word", () => {
  const text = "A\nB\nC\nD\nE\nF\nA\nB\nG";
  const p = plan("[00:10]" + text, 200000);
  const ms = p.rows.map((l) => l.ms);
  expect(ms[2] - ms[1]).toBeGreaterThan(ms[1] - ms[0]);
  expect(ms[4] - ms[3]).toBeCloseTo(ms[1] - ms[0], -1);
  expect(p.rows.map((l) => l.text).join("\n")).toBe(text);
  expect(p.estimated).toBe(true);
  expect(p.matched).toBe(1);
});

test("dense lyrics and short excerpts keep their previous opening, sparse songs allow space", () => {
  const raw = Array.from({ length: 40 }, () => "A short line").join("\n");
  const dense = plan(raw, 60000);
  expect(dense.rows[0].ms).toBe(Math.round((60000 - 2100) / 41));
  const excerpt = plan("A\nB\nC", 20000);
  expect(excerpt.rows[0].ms).toBe(1200);
  const sparse = plan(raw, 240000);
  expect(sparse.rows[0].ms).toBeGreaterThan(Math.round(234000 / 41));
  expect(sparse.rows.at(-1)!.ms).toBeLessThan(234000);
  expect(sparse.estimated).toBe(true);
  expect(sparse.matched).toBe(0);
});

test("a YouTube cue finishes before a long gap, both at import and after reload", () => {
  const raw =
    "[00:00]One\nTwo\n[00:03]One\nTwo\n[00:06]One\nTwo\n[00:30]One\nTwo";
  const preview = plan(raw, 100000, "", { cues: true });
  expect(preview.rows.map((l) => l.ms)).toEqual([
    0, 1500, 3000, 4500, 6000, 7500, 30000, 31500,
  ]);
  expect(plan("[re:Yomi YouTube]\r\n" + raw, 100000)).toEqual(preview);
  const baseline = plan(raw, 100000);
  expect(baseline.rows[5].ms).toBe(18000);
  expect(plan("[re:YouTube]\n" + raw, 100000)).toEqual(baseline);
  expect(plan(raw + "\n[re:Yomi YouTube]", 100000)).toEqual(baseline);
});

test("the outro does not stretch the last cue in a two-block transcript", () => {
  const raw = "[re:Yomi YouTube]\n[00:00]One\nTwo\n[00:03]One\nTwo";
  const p = plan(raw, 100000);
  expect(p.matched).toBe(2);
  expect(p.rows.map((l) => l.ms)).toEqual([0, 1500, 3000, 4500]);
});

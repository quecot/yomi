import { expect, test } from "bun:test";
import { breath } from "./src/interludes";
import { active, parseLrc } from "./src/timing";
import { plan } from "./src/sync";
import { isRestMarker, planRests, restAt, restProgress } from "./src/rests";

test("the intro leads straight into the first verse, respecting the LRC offset", () => {
  const rows = parseLrc("[offset:500]\n[00:08.250]君の声\n[00:12]光る街");
  const rests = planRests(rows, 30000);
  expect(rests).toEqual([{ start: 0, end: 7750, next: 0, marker: -1 }]);
  expect(restAt(rests, -1)).toBeUndefined();
  expect(restAt(rests, 0)).toBe(rests[0]);
  expect(restAt(rests, 7749)).toBe(rests[0]);
  expect(restAt(rests, 7750)).toBeUndefined();
  expect(active(rows, 7750)).toBe(rests[0].next);
});

test("blank cues, musical notes and labelled instrumentals form one interval per gap", () => {
  const rows = parseLrc(
    "[00:00]\n[00:05]朝\n[00:09] \n[00:10]♪\n[00:13]♫\n[00:19]昼\n[00:24][Música]\n[00:30]夜\n[00:36]",
  );
  expect(planRests(rows, 42000)).toEqual([
    { start: 0, end: 5000, next: 1, marker: 0 },
    { start: 9000, end: 19000, next: 5, marker: 2 },
    { start: 24000, end: 30000, next: 7, marker: 6 },
    { start: 36000, end: 42000, next: 9, marker: 8 },
  ]);
  for (const value of ["\u00a0", "♪ ♫", "🎶", "（間奏）", "[Instrumental]"])
    expect(isRestMarker(value)).toBe(true);
  for (const value of [
    "♪ 歌 ♪",
    "[Verse]",
    "Música",
    "(Instrumental) te espero",
  ])
    expect(isRestMarker(value)).toBe(false);
});

test("ordinary breaths, near-simultaneous blanks and an unmarked outro need no dots", () => {
  const rows = parseLrc(
    "[00:01]A\n[00:04]\n[00:06]B\n[00:06]\n[00:11]C\n[00:11]歌\n[00:17]D",
  );
  expect(planRests(rows, 90000)).toEqual([]);
  expect(planRests(parseLrc("[00:00]\n[00:30]♫"), 90000)).toEqual([]);
});

test("an unusually long gap creates a wait without moving, adding or retiming any verse", () => {
  const rows = parseLrc(
    "[00:00]A\n[00:04]B\n[00:08][00:28]Chorus\n[00:32]C\n[00:36]D",
  );
  const original = structuredClone(rows);
  const refs = rows.slice();
  const rests = planRests(rows, 60000);
  expect(rests).toEqual([{ start: 13000, end: 28000, next: 3, marker: -1 }]);
  expect(rows).toEqual(original);
  rows.forEach((row, i) => expect(row).toBe(refs[i]));
  expect(restAt(rests, 12999)).toBeUndefined();
  expect(restAt(rests, 13000)).toBe(rests[0]);
  expect(active(rows, 13000)).toBe(2);
  expect(active(rows, 28000)).toBe(3);
});

test("steady slow songs, long Japanese phrases and long transcript chunks keep their full turn", () => {
  const slow = parseLrc("[00:00]A\n[00:13]B\n[00:25]C\n[00:39]D");
  expect(planRests(slow, 60000)).toEqual([]);
  for (const phrase of [
    "ゆっくり流れてゆくあの日の空を忘れないように一緒に歌っていくよ",
    "Es una tarde de verano y estoy caminando por las calles de mi ciudad sin mirar el reloj",
  ]) {
    const rows = parseLrc(
      "[00:00]A\n[00:04]" + phrase + "\n[00:18]B\n[00:22]C",
    );
    expect(planRests(rows, 50000)).toEqual([]);
  }
});

test("estimates only show explicit rests, including those from partial cloud alignment", () => {
  const plain = plan("First\nSecond\nThird", 180000);
  expect(plain.estimated).toBe(true);
  expect(planRests(plain.rows, 180000, plain.estimated)).toEqual([]);
  const timing = {
    duration: 80000,
    starts: [9000, 30000, 54000],
    rests: [35000],
    matched: 2,
  };
  const p = plan("First\nSecond\nThird", 80000, "", { timing });
  expect(p.estimated).toBe(true);
  expect(planRests(p.rows, 80000, p.estimated)).toEqual([
    { start: 35000, end: 54000, next: 3, marker: 2 },
  ]);
});

test("scrubbing and pausing derive progress from the playhead in either direction", () => {
  const rows = parseLrc("[00:10]A\n[00:14]\n[00:20]B\n[00:25]\n[00:40]C");
  const rests = planRests(rows, 50000);
  for (const [ms, index, fraction] of [
    [32500, 2, 0.5],
    [17000, 1, 0.5],
    [17000, 1, 0.5],
    [5000, 0, 0.5],
    [14000, 1, 0],
    [18500, 1, 0.75],
    [15500, 1, 0.25],
  ]) {
    const rest = restAt(rests, ms)!;
    expect(rest).toBe(rests[index]);
    expect(restProgress(rest, ms)).toBe(fraction);
  }
  expect(restAt(rests, 20000)).toBeUndefined();
  expect(restAt(rests, 40000)).toBeUndefined();
  expect(restProgress(rests[1], 11000)).toBe(0);
  expect(restProgress(rests[1], 50000)).toBe(1);
});

test("invalid and out-of-song anchors cannot create a countdown to a missing verse", () => {
  const rows = parseLrc("[00:00]A\n[00:45]B");
  expect(planRests(rows, 32000)).toEqual([]);
  expect(planRests(rows, 0)).toEqual([]);
  expect(planRests(rows, NaN)).toEqual([]);
  expect(planRests(rows.toReversed(), 70000)).toEqual([]);
  expect(planRests([], 70000)).toEqual([]);
});

test("the three breaths settle in order and reproduce the same phase after a seek", () => {
  const at = (ms: number) => [0, 1, 2].map((i) => breath(ms / 27000, 27000, i));
  for (let i = 0; i < 3; i++) {
    const done = (i + 1) * 9000;
    expect(at(done)[i]).toEqual({ completion: 1, lift: 0 });
    expect(at(done + 1000)[i]).toEqual(at(done)[i]);
    const start = i * 9000;
    const cycle = Array.from({ length: 91 }, (_, k) => at(start + k * 100)[i]);
    expect(cycle[0].completion).toBe(0);
    expect(cycle[45].completion).toBe(0.5);
    const peaks = cycle.filter(
      ({ lift }, k) =>
        k > 0 &&
        k < 90 &&
        lift > cycle[k - 1].lift &&
        lift > cycle[k + 1].lift &&
        lift > 0.2,
    );
    expect(peaks.length).toBeGreaterThan(1);
    expect(cycle.every(({ lift }) => lift >= 0 && lift <= 1)).toBe(true);
  }
  const initial = at(5750);
  expect(initial[1].lift).not.toBe(initial[2].lift);
  expect(at(23510)).not.toEqual(initial);
  expect(at(5750)).toEqual(initial);
});

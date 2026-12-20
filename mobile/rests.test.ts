import { expect, test } from "bun:test";
import { breath } from "./src/interludes";
import { active, parseLrc } from "./src/timing";
import { plan } from "./src/sync";
import { transcriptImport } from "./src/transcript";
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

test("an inferred break waits for the final measured onset and the words after it", () => {
  const verse = "[00:00]A\n[00:01.8]B\n[00:03.6]hello <00:12.5>world\n";
  const rows = parseLrc(verse + "[00:21.7]C");
  const snapshot = structuredClone(rows);
  const rests = planRests(rows, 30000);
  expect(restAt(rests, 12500)).toBeUndefined();
  expect(restAt(rests, 13399)).toBeUndefined();
  expect(restAt(rests, 15000)?.end).toBe(21700);
  expect(rows).toEqual(snapshot);
  // Leave the lyric up when too little of the original gap remains.
  expect(planRests(parseLrc(verse + "[00:18]C"), 30000)).toEqual([]);
});

test("real word ends take precedence over an estimated tail, including trailing punctuation", () => {
  const rows = parseLrc(
    "[00:00]A\n[00:02]B\n[00:04]夜の<00:12.5>空<00:13.1>。  \n[00:19]C",
  );
  const rests = planRests(rows, 30000);
  expect(restAt(rests, 13099)).toBeUndefined();
  expect(restAt(rests, 13100)).toEqual({
    start: 13100,
    end: 19000,
    next: 3,
    marker: -1,
  });
});

test("invalid word timing cannot move a break and an explicit rest always wins", () => {
  const rows = parseLrc("[00:00]A\n[00:02]B\n[00:04]hello\n[00:20]C");
  const expected = planRests(rows, 30000);
  rows[2].marks = [{ at: 3, ms: 22000 }];
  expect(planRests(rows, 30000)).toEqual(expected);
  rows[2].marks = [{ at: 7, ms: 15000 }];
  expect(planRests(rows, 30000)).toEqual(expected);
  const explicit = parseLrc(
    "[00:00]A\n[00:02]B\n[00:04]hello <00:12.5>world\n[00:13]♪\n[00:20]C",
  );
  expect(planRests(explicit, 30000)).toEqual([
    { start: 13000, end: 20000, next: 4, marker: 3 },
  ]);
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

test("partial timestamps cannot create a pause on either side of an interpolated verse", () => {
  const raw = "[00:00]A\n[00:02]B\n[00:04]C\nB\n[01:00]E\n[01:02]F";
  const p = plan(raw, 90000);
  expect(p.estimated).toBe(true);
  expect(planRests(p.rows, 90000, p.estimated, parseLrc(raw))).toEqual([]);

  const untimedIntro = "A\n[00:16]B\n[00:19]C\n[00:40]D\n[00:43]E";
  const intro = plan(untimedIntro, 110000);
  expect(intro.rows[0].ms).toBeGreaterThan(3500);
  expect(
    planRests(intro.rows, 110000, intro.estimated, parseLrc(untimedIntro)),
  ).toEqual([{ start: 24000, end: 40000, next: 3, marker: -1 }]);
});

test("a partial YouTube paste keeps the measured intro and gaps between real captions", () => {
  const clip = transcriptImport(
    "0:08\nA\n0:11\nB\n0:14\nC\nD\n1:10\nE\n1:13\nF\n1:37\nG\n1:40\nH",
    110000,
  )!;
  const raw = "[re:Yomi YouTube]\n" + clip.raw;
  const p = plan(raw, 110000);
  expect(p.estimated).toBe(true);
  expect(planRests(p.rows, 110000, p.estimated, parseLrc(raw))).toEqual([
    { start: 0, end: 8000, next: 0, marker: -1 },
    { start: 78000, end: 97000, next: 6, marker: -1 },
  ]);
});

test("an explicit pause survives even if the following verse is interpolated", () => {
  const raw =
    "[00:08]A\n[00:11]B\n[00:14]C\n[00:17]♪\nD\n[01:10]E\n[01:13]F";
  const p = plan(raw, 110000);
  expect(p.estimated).toBe(true);
  expect(planRests(p.rows, 110000, p.estimated, parseLrc(raw))).toEqual([
    { start: 0, end: 8000, next: 0, marker: -1 },
    { start: 17000, end: p.rows[4].ms, next: 4, marker: 3 },
  ]);
});

test("a complete reference alignment supersedes the original partial timestamps", () => {
  const raw =
    "[00:08]One\n[00:11]Two\n[00:14]Three\nFour\n[01:10]Five\n[01:13]Six";
  const p = plan(raw, 110000, raw.replace("Four", "[00:21]Four"));
  expect(p.estimated).toBe(false);
  expect(planRests(p.rows, 110000, p.estimated, parseLrc(raw))).toEqual([
    { start: 0, end: 8000, next: 0, marker: -1 },
    { start: 26000, end: 70000, next: 4, marker: -1 },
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

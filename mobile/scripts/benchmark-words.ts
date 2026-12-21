/**
 * bun scripts/benchmark-words.ts corpus.json baseline.ts [candidate.ts] [--partial] [--json out]
 *
 * Private input: [{ lang, lines: [{ text, ms, marks: [{ at, ms }] }] }].
 * Only the next line start bounds a prediction. Neither stored end times nor
 * metadata reach the clocks. Keep lyrics outside the repository.
 * --partial leaves word timings visible on a reproducible half of the lines
 * so both clocks can use timed refrains. Visible inputs are never scored.
 * A visible line has a valid, inferred interior grapheme start before any
 * ruby grouping. Timing scores use exact UTF-16 matches, except for the
 * separate sharedVisible diagnostic at every reference on shared lines.
 * Errors are predicted minus reference milliseconds. Long means over 4 s.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validMarks, type Line, type WordMark } from "../src/timing";
import { createWordClock, type WordClock } from "../src/word-clock";

type Song = { lang: string; lines: Line[] };
type Prediction = { guesses: WordMark[]; onset: (at: number) => number };
type Estimate = {
  emitted: number;
  exact: Map<number, number>;
  onsets: number[];
};
type Row = {
  song: number;
  lang: string;
  long: boolean;
  references: number;
  baseline: Estimate;
  candidate: Estimate;
};
type Pair = { song: number; baseline: number; candidate: number };

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
function positions(text: string) {
  const offsets = new Set<number>();
  let first = true;
  for (const { segment, index } of graphemes.segment(text)) {
    if (!/^[\p{L}\p{N}]/u.test(segment)) continue;
    if (!first) offsets.add(index);
    first = false;
  }
  return offsets;
}

// Finish inference on the entire song before consulting any reference,
// including the diagnostic calls to onset() at otherwise hidden positions.
function infer(clock: WordClock, input: readonly Line[]) {
  return input.slice(0, -1).map(({ ms }, i) => {
    const until = input[i + 1].ms;
    if (until <= ms) return;
    const { inferred, onset } = clock(i, until);
    return { guesses: inferred() ?? [], onset };
  });
}

function score(songs: Song[], base: typeof createWordClock, next: typeof createWordClock) {
  const rows: Row[] = [];
  const skipped = { boundary: 0, missing: 0, invalid: 0, noInteriorCue: 0, revealed: 0 };
  let seed = 84621;
  const seen = new Set<string>();
  for (const [song, { lines, lang }] of songs.entries()) {
    if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang) || !lines.length)
      throw Error("Invalid language or empty song");
    const clean = lines.map(({ text, ms }) => {
      if (
        typeof text !== "string" ||
        !Number.isSafeInteger(ms) ||
        ms < 0 ||
        /(?:<|\[)\d{1,3}:\d\d|\[offset:/i.test(text)
      )
        throw Error("Invalid line or embedded timing tag");
      return Object.freeze({ text, ms });
    });
    const key = clean
      .map((line) => line.text)
      .join("\n")
      .normalize("NFKC");
    if (seen.has(key)) throw Error("Duplicate lyrics");
    seen.add(key);
    const input: readonly Line[] = Object.freeze(!partial ? clean : clean.map((line, i) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const marks = lines[i].marks;
      if (seed >= 2 ** 31 || !marks?.length ||
          !validMarks(marks, line.ms, line.text.length, clean[i + 1]?.ms)) return line;
      return Object.freeze({ ...line, marks: marks.map(({ at, ms }) => Object.freeze({ at, ms })) });
    }));
    const before = infer(base(input), input),
      after = infer(next(input), input);
    let latest = -1;
    for (const [i, { ms, text, marks }] of lines.entries()) {
      const b = before[i],
        c = after[i];
      const ordered = ms > latest;
      latest = Math.max(latest, ms);
      if (!ordered || !b || !c) {
        skipped.boundary++;
        continue;
      }
      const until = clean[i + 1].ms;
      if (input[i].marks) {
        skipped.revealed++;
        continue;
      }
      if (!marks?.length) {
        skipped.missing++;
        continue;
      }
      const valid = (list: WordMark[]) =>
        validMarks(list, ms, text.length, until) &&
        list.every((m, j) => !j || m.at > list[j - 1].at);
      if (!valid(marks)) {
        skipped.invalid++;
        continue;
      }
      const allowed = positions(text);
      const interior = (m: WordMark) => allowed.has(m.at) && m.ms > ms && m.ms < until;
      const gold = marks.filter(interior);
      if (!gold.length) {
        skipped.noInteriorCue++;
        continue;
      }
      function measure({ guesses, onset }: Prediction) {
        if (guesses.length && !valid(guesses)) throw Error("Invalid inferred marks");
        const emitted = new Map(guesses.filter(interior).map((m) => [m.at, m.ms]));
        const exact = new Map<number, number>();
        const onsets: number[] = [];
        if (!emitted.size) return { emitted: 0, exact, onsets };
        let previous = ms;
        for (const m of gold) {
          const guess = emitted.get(m.at);
          if (guess !== undefined) exact.set(m.at, guess - m.ms);
          const time = onset(m.at);
          if (!Number.isFinite(time) || time < previous || time > until)
            throw Error("Invalid onset");
          previous = time;
          onsets.push(time - m.ms);
        }
        return { emitted: emitted.size, exact, onsets };
      }
      rows.push({
        song,
        lang,
        long: until - ms > 4000,
        references: gold.length,
        baseline: measure(b),
        candidate: measure(c),
      });
    }
  }
  if (!rows.length) throw Error("No eligible reference lines");
  return { rows, skipped };
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const round = (x: number) => Math.round(x * 100) / 100;
const percent = (n: number, d: number) => (d ? round((100 * n) / d) : null);
function quantile(sorted: number[], p: number) {
  const x = p * (sorted.length - 1),
    i = Math.floor(x);
  return round(sorted[i] + (x - i) * (sorted[Math.ceil(x)] - sorted[i]));
}

function metrics(errors: number[]) {
  const abs = errors.map(Math.abs).sort((a, b) => a - b);
  const count = errors.length;
  const within250 = abs.filter((x) => x <= 250).length;
  const within500 = abs.filter((x) => x <= 500).length;
  return {
    count,
    mae: count ? round(sum(abs) / count) : null,
    median: count ? quantile(abs, 0.5) : null,
    p90: count ? quantile(abs, 0.9) : null,
    bias: count ? round(sum(errors) / count) : null,
    within250,
    within500,
    pct250: percent(within250, count),
    pct500: percent(within500, count),
  };
}

// Repetitions within a song are correlated. Bootstrap paired, equally
// weighted song MAE differences. Negative means the candidate improved.
function paired(pairs: Pair[]) {
  const songs = new Map<number, number[]>();
  for (const { song, baseline, candidate } of pairs) {
    if (!songs.has(song)) songs.set(song, []);
    songs.get(song)!.push(Math.abs(candidate) - Math.abs(baseline));
  }
  const deltas = [...songs.values()].map((xs) => sum(xs) / xs.length);
  const n = deltas.length;
  let seed = 12345;
  const samples =
    n < 2
      ? []
      : Array.from({ length: 5000 }, () => {
          let total = 0;
          for (let i = 0; i < n; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            total += deltas[Math.floor((seed * n) / 2 ** 32)];
          }
          return total / n;
        }).sort((a, b) => a - b);
  return {
    baseline: metrics(pairs.map((p) => p.baseline)),
    candidate: metrics(pairs.map((p) => p.candidate)),
    songs: n,
    improvedSongs: deltas.filter((x) => x < 0).length,
    worseSongs: deltas.filter((x) => x > 0).length,
    songMaeDelta: n ? round(sum(deltas) / n) : null,
    pairedCI95: samples.length ? [quantile(samples, 0.025), quantile(samples, 0.975)] : null,
  };
}

function coverage(rows: Row[], side: "baseline" | "candidate") {
  const visible = rows.filter((r) => r[side].emitted);
  const matched = visible.filter((r) => r[side].exact.size);
  const errors = matched.flatMap((r) => [...r[side].exact.values()]);
  const references = sum(rows.map((r) => r.references));
  const emitted = sum(visible.map((r) => r[side].emitted));
  return {
    visibleSongs: new Set(visible.map((r) => r.song)).size,
    visibleRows: visible.length,
    visiblePct: percent(visible.length, rows.length),
    matchedSongs: new Set(matched.map((r) => r.song)).size,
    matchedRows: matched.length,
    matchedRowsPct: percent(matched.length, rows.length),
    visibleWithoutMatch: visible.length - matched.length,
    emitted,
    unmatched: emitted - errors.length,
    references,
    matchedPct: percent(errors.length, references),
    ...metrics(errors),
  };
}

function report(rows: Row[]) {
  const common: Pair[] = [],
    shared: Pair[] = [];
  const added: number[] = [],
    dropped: number[] = [];
  const newlyVisible: Row[] = [],
    lostVisible: Row[] = [];
  let sharedRows = 0;
  for (const row of rows) {
    const { song, baseline: b, candidate: c } = row;
    if (c.emitted && !b.emitted) newlyVisible.push(row);
    if (b.emitted && !c.emitted) lostVisible.push(row);
    if (b.emitted && c.emitted) {
      sharedRows++;
      b.onsets.forEach((baseline, j) =>
        shared.push({ song, baseline, candidate: c.onsets[j] }),
      );
    }
    for (const [at, candidate] of c.exact) {
      const baseline = b.exact.get(at);
      if (baseline === undefined) added.push(candidate);
      else common.push({ song, baseline, candidate });
    }
    for (const [at, error] of b.exact) if (!c.exact.has(at)) dropped.push(error);
  }
  return {
    songs: new Set(rows.map((r) => r.song)).size,
    rows: rows.length,
    baseline: coverage(rows, "baseline"),
    candidate: coverage(rows, "candidate"),
    common: paired(common),
    added: metrics(added),
    dropped: metrics(dropped),
    newlyVisible: coverage(newlyVisible, "candidate"),
    lostVisible: coverage(lostVisible, "baseline"),
    // Diagnostic only. onset() can return times for offsets never displayed.
    sharedVisible: { rows: sharedRows, ...paired(shared) },
  };
}

const args = Bun.argv.slice(2);
const partial = args.includes("--partial");
if (partial) args.splice(args.indexOf("--partial"), 1);
const out = args.at(-2) === "--json" ? args.splice(-2)[1] : undefined;
if (args.length < 2 || args.length > 3 || args.includes("--json"))
  throw Error(
    "Usage: bun scripts/benchmark-words.ts corpus.json baseline.ts [candidate.ts] [--partial] [--json out]",
  );
const [file, baseline, candidate] = args;
if (out && args.some((arg) => resolve(arg) === resolve(out)))
  throw Error("Output would overwrite an input");
const load = async (path: string): Promise<typeof createWordClock> =>
  (await import(pathToFileURL(resolve(path)).href)).createWordClock;
const songs: Song[] = await Bun.file(file).json();
const { rows, skipped } = score(
  songs,
  await load(baseline),
  candidate ? await load(candidate) : createWordClock,
);
const result = JSON.stringify(
  {
    inputSongs: songs.length,
    partial,
    skipped,
    all: report(rows),
    short: report(rows.filter((r) => !r.long)),
    long: report(rows.filter((r) => r.long)),
    language: Object.fromEntries(
      [...new Set(rows.map((r) => r.lang))]
        .sort()
        .map((lang) => [lang, report(rows.filter((r) => r.lang === lang))]),
    ),
  },
  null,
  2,
);
if (out) await Bun.write(out, result + "\n");
else console.log(result);

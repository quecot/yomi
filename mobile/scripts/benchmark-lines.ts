/**
 * bun scripts/benchmark-lines.ts <songs.jsonl> [planner.ts] [baseline.ts] [--plain]
 *
 * Each private JSONL row contains id, language, genre, title, artist,
 * duration (ms), and lines [{text, ms}] from a timed reference. Exclude
 * empty instrumental cues. Never commit the source lyrics. Only text, track
 * metadata and the explicitly retained anchors reach the planner.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { plan } from "../src/sync";

type Song = {
  id: number;
  language: string;
  genre: string;
  title: string;
  artist: string;
  duration: number;
  lines: { text: string; ms: number }[];
};
type Result = Pick<Song, "language" | "genre"> & {
  lengthGroup: string;
  errors: number[];
  meanAbs: number;
  anchors: number;
  tiedStarts: number;
};

function validate(songs: Song[]) {
  const ids = new Set<number>();
  const texts = new Set<string>();
  if (!songs.length) throw Error("Empty corpus");
  for (const { id, duration, lines } of songs) {
    const text = lines
      .map((line) => line.text)
      .join("\n")
      .normalize("NFKC");
    if (ids.has(id) || texts.has(text)) throw Error("Duplicate track " + id);
    ids.add(id);
    texts.add(text);
    if (
      !Number.isSafeInteger(duration) ||
      lines.length < 2 ||
      /(?:<|\[)\d{1,3}:\d\d|\[offset:/i.test(text) ||
      lines.some(
        ({ text, ms }, i) =>
          !text.trim() ||
          /[\r\n]/.test(text) ||
          !Number.isSafeInteger(ms) ||
          ms < 0 ||
          ms >= duration ||
          (i && ms <= lines[i - 1].ms),
      )
    )
      throw Error("Invalid reference " + id);
  }
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const round = (x: number) => Math.round(x * 10) / 10;
function percentile(sorted: number[], p: number) {
  const x = (sorted.length - 1) * p,
    i = Math.floor(x);
  return sorted[i] + (x - i) * (sorted[Math.ceil(x)] - sorted[i]);
}

function score(planner: typeof plan, song: Song, every: number): Result {
  const { id, duration, title, artist, language, genre, lines } = song;
  const fixed = (i: number) => every > 0 && i % every === 0;
  const raw = lines
    .map(({ text, ms }, i) => {
      if (!fixed(i)) return text;
      const min = String(Math.floor(ms / 60000)).padStart(2, "0");
      const sec = ((ms % 60000) / 1000).toFixed(3).padStart(6, "0");
      return "[" + min + ":" + sec + "]" + text;
    })
    .join("\n");
  const rows = planner(raw, duration, "", { title, artist }).rows.filter((r) =>
    r.text.trim(),
  );
  if (rows.length !== lines.length) throw Error("Line count changed on " + id);
  const errors: number[] = [];
  let tiedStarts = 0;
  for (const [i, row] of rows.entries()) {
    if (
      row.text !== lines[i].text ||
      !Number.isFinite(row.ms) ||
      row.ms < 0 ||
      row.ms >= duration ||
      (i && row.ms < rows[i - 1].ms)
    )
      throw Error("Invalid prediction on " + id + " line " + i);
    const error = row.ms - lines[i].ms;
    if (row.ms === rows[i - 1]?.ms) tiedStarts++;
    if (!fixed(i)) errors.push(error);
    else if (error) throw Error("Moved an anchor on " + id + " line " + i);
  }
  return {
    language,
    genre,
    lengthGroup:
      duration < 210000
        ? "under210s"
        : duration < 270000
          ? "210to269s"
          : "270sOrLonger",
    errors,
    meanAbs: mean(errors.map(Math.abs)),
    anchors: lines.length - errors.length,
    tiedStarts,
  };
}

function metrics(results: Result[]) {
  const errors = results.flatMap((r) => r.errors);
  const sorted = errors.map(Math.abs).sort((a, b) => a - b);
  const within = (ms: number) =>
    round((100 * sorted.filter((v) => v <= ms).length) / sorted.length);
  return {
    songs: results.length,
    scored: sorted.length,
    anchors: results.reduce((n, r) => n + r.anchors, 0),
    tiedStarts: results.reduce((n, r) => n + r.tiedStarts, 0),
    songMae: round(mean(results.map((r) => r.meanAbs))),
    mae: round(mean(sorted)),
    median: round(percentile(sorted, 0.5)),
    p90: round(percentile(sorted, 0.9)),
    bias: round(mean(errors)),
    pct500: within(500),
    pct1000: within(1000),
    pct2000: within(2000),
    pct5000: within(5000),
  };
}

// Repeated lines within a song are correlated. Resample songs, in pairs,
// instead of treating each line as an independent observation.
function compare(current: Result[], base: Result[]) {
  const delta = current.map((r, i) => r.meanAbs - base[i].meanAbs);
  let seed = 12345;
  const samples = Array.from({ length: 5000 }, () =>
    mean(
      delta.map(() => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return delta[Math.floor((seed / 2 ** 32) * delta.length)];
      }),
    ),
  ).sort((a, b) => a - b);
  return {
    betterSongs: delta.filter((x) => x < 0).length,
    worseSongs: delta.filter((x) => x > 0).length,
    songMaeDelta: round(mean(delta)),
    pairedCI95: [
      round(percentile(samples, 0.025)),
      round(percentile(samples, 0.975)),
    ],
  };
}

function report(results: Result[]) {
  const groups = (key: "language" | "genre" | "lengthGroup") =>
    Object.fromEntries(
      [...new Set(results.map((r) => r[key]))]
        .sort()
        .map((name) => [name, metrics(results.filter((r) => r[key] === name))]),
    );
  return {
    total: metrics(results),
    language: groups("language"),
    genre: groups("genre"),
    duration: groups("lengthGroup"),
  };
}

const args = Bun.argv.slice(2);
const [file, candidate, baseline] = args.filter((x) => x !== "--plain");
if (!file)
  throw Error(
    "Usage: bun scripts/benchmark-lines.ts <songs.jsonl> [planner.ts] [baseline.ts] [--plain]",
  );
const songs: Song[] = (await Bun.file(file).text())
  .split(/\r?\n/)
  .filter(Boolean)
  .map((s) => JSON.parse(s));
validate(songs);
const load = async (file: string): Promise<typeof plan> =>
  (await import(pathToFileURL(resolve(file)).href)).plan;
const current = candidate
  ? await load(candidate)
  : (await import("../src/sync")).plan;
const original = baseline ? await load(baseline) : undefined;
const scenarios = [
  ["plain", 0],
  ["oneInFour", 4],
  ["oneInEight", 8],
] as const;
const selected = args.includes("--plain") ? scenarios.slice(0, 1) : scenarios;
const result = Object.fromEntries(
  selected.map(([name, every]) => {
    const scored = songs.map((s) => score(current, s, every));
    const base = original && songs.map((s) => score(original, s, every));
    return [
      name,
      {
        candidate: report(scored),
        baseline: base && report(base),
        comparison: base && compare(scored, base),
      },
    ];
  }),
);
console.log(JSON.stringify(result, null, 2));

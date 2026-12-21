import { expect, test } from "bun:test";
import { fromLrc } from "./alignment";
import { timedLyrics } from "./references";
import { bestReference } from "./src/references";
import { remapMarks } from "./src/remap-marks";
import { encode, plan } from "./src/sync";
import { bestMatch, parseLrc } from "./src/timing";

const song = {
  id: "track",
  title: "Camino",
  artist: "Test",
  album: "Trip",
  duration: 60000,
};
const plain = "Uno más\nDos pasos\nTres veces\nCuatro lunas";
const synced =
  "[00:10]Uno más\n[00:25]Dos pasos\n[00:40]Tres veces\n[00:50]Cuatro lunas";
const enhanced = synced.replace("Dos pasos", "Dos <00:25.9>pasos");

test("choose matching lyrics before an album/duration tie-break", () => {
  const other = { ...song, synced: synced.replace(/[a-z]+/gi, "bad") };
  const partial = { ...song, synced: enhanced.replace("lunas", "notas") };
  const full = { ...song, album: "EP", duration: 61000, synced };
  expect(bestMatch(song, [other, full])?.synced).toBe(other.synced);
  expect(bestReference(song, [other, partial, full], plain)).toBe(synced);
  expect(bestReference(song, [full, partial, other], plain)).toBe(synced);
});

test("prefer genuine word cues at equal coverage, then use recording metadata", () => {
  const lineOnly = { ...song, synced };
  const better = { ...song, album: "EP", duration: 61000, synced: enhanced };
  const finalCue = { ...song, synced: synced.replace("pasos", "pasos<00:26>") };
  expect(bestReference(song, [lineOnly, finalCue, better], plain)).toBe(
    enhanced,
  );
  const alternate = {
    ...song,
    album: "Demo",
    synced: synced.replace("10]", "12]"),
  };
  expect(bestReference(song, [alternate, lineOnly], plain)).toBe(synced);
});

test("recording constraints and invalid timestamps cannot be overridden by matching words", () => {
  const wrong = [
    { ...song, artist: "Another", synced: enhanced },
    { ...song, title: "Camino (Live)", synced: enhanced },
    { ...song, duration: 65000, synced: enhanced },
    { ...song, instrumental: true, synced: enhanced },
    { ...song, synced: "Bad [00:90] tags" },
    { ...song, synced: synced.replaceAll(/00:\d+/g, "00:00") },
  ];
  expect(bestReference(song, wrong, plain)).toBe("");
  expect(bestReference(song, [...wrong, { ...song, synced }], plain)).toBe(
    synced,
  );
});

test("leave a valid reference available for the asynchronous Japanese reading pass", () => {
  const kana = "[00:03]とうきょう\n[00:12]ユメヲミル";
  expect(
    bestReference(song, [{ ...song, synced: kana }], "東京\n夢を見る"),
  ).toBe(kana);
});

test("transfer punctuation and spacing changes without losing the gap between words", () => {
  const [source] = parseLrc("[00:02]Hola<00:03> <00:04>mundo<00:05>");
  const row = { ms: 2300, text: " ¡HOLA,   mundo! " };
  const marks = remapMarks(source, row);
  expect(marks).toEqual([
    { at: row.text.indexOf(","), ms: 3300 },
    { at: row.text.indexOf("m"), ms: 4300 },
    { at: row.text.trimEnd().length, ms: 5300 },
  ]);
  expect(parseLrc(encode([{ ...row, marks }]))).toEqual([{ ...row, marks }]);
  expect(
    remapMarks(source, { ms: 2000, text: "Holamundo" })?.map((m) => m.at),
  ).toEqual([4, 4, 9]);
});

test("offsets stay on UTF-16 grapheme boundaries in both copies of the line", () => {
  const [source] = parseLrc("[00:02]Café <00:03>ya");
  const row = { ms: 2000, text: "🫖 Cafe\u0301， ya" };
  expect(remapMarks(source, row)).toEqual([
    { ms: 3000, at: row.text.indexOf("ya") },
  ]);
  const [kana] = parseLrc("[00:03]キョウ<00:04>モ");
  expect(remapMarks(kana, { ms: 3000, text: "きょう、も" })).toEqual([
    { at: 4, ms: 4000 },
  ]);
  const [ligature] = parseLrc("[00:02]f<00:03>fi");
  expect(remapMarks(ligature, { ms: 2000, text: "ﬃ" })).toBeUndefined();
  expect(remapMarks(source, { ms: 2000, text: "Café no" })).toBeUndefined();
  expect(remapMarks(kana, { ms: 3000, text: "今日も" })).toBeUndefined();
});

test("a punctuation-only edit keeps the same measured marks locally and in cloud timing", () => {
  const raw = plain.replace("Dos pasos", "¿Dos…   pasos?");
  const lines = raw.split("\n");
  const marks = [{ at: lines[1].indexOf("pasos"), ms: 25900 }];
  const local = plan(raw, song.duration, enhanced);
  expect(local.rows.map((row) => row.text)).toEqual(lines);
  expect(local.rows[1].marks).toEqual(marks);
  const timing = fromLrc({ ...song, target: song.id, lines }, enhanced);
  expect(timing?.words).toEqual([{ ms: 25000, marks }]);
  expect(plan(raw, song.duration, "", { timing: timing! }).rows).toEqual(
    local.rows,
  );
});

test("timedLyrics encodes spaces in query strings as %20 and never +", async () => {
  const requested: string[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request) => {
    requested.push(String(url));
    return new Response(JSON.stringify({ candidates: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  try {
    await timedLyrics({
      ...song,
      target: song.id,
      title: "Blue Sky",
      artist: "New Artist",
      lines: ["hello"],
    });
    expect(requested).toHaveLength(1);
    const query = requested[0].split("?")[1] ?? "";
    expect(query).toContain("Blue%20Sky%20New%20Artist");
    expect(query).not.toContain("+");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

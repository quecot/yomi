import { expect, test } from "bun:test";
import { lrclibLrc } from "./sources";
import { bestMatch, parseLrc } from "./src/timing";

const document = (lines: string) =>
  "version: '1.0'\nmetadata:\n  duration_ms: 60000\nlines:\n" +
  lines +
  "\nplain: ignored\n";

function pair(ms: number) {
  return `- text: Go home
  start_ms: ${ms}
  end_ms: ${ms + 1300}
  words:
  - text: 'Go '
    start_ms: ${ms}
  - text: home
    start_ms: ${ms + 700}`;
}

const song = {
  id: "track",
  title: "Go home",
  artist: "Example",
  album: "Road",
  duration: 30000,
};
const original = { ...song, synced: "[00:10]Go home\n[00:15]Go home" };
const enriched = {
  ...song,
  id: "words",
  synced: lrclibLrc(
    original.synced,
    document(pair(10000) + "\n" + pair(15000)),
  )!,
};

test("prefer more word-timed lines, not more tags, within a tied recording", () => {
  const dense = {
    ...song,
    id: "dense",
    synced:
      "[00:10]G<00:10.1>o <00:10.3>h<00:10.5>o<00:10.8>me\n[00:15]Go home",
  };
  expect(bestMatch(song, [original, dense, enriched])).toBe(enriched);
  expect(bestMatch(song, [enriched, dense, original])).toBe(enriched);
  expect(
    bestMatch(song, [dense, original, { ...enriched, title: "GO HOME!" }])?.id,
  ).toBe(enriched.id);
  const duplicate = { ...enriched, id: "duplicate" };
  expect(bestMatch(song, [duplicate, enriched])).toBe(duplicate);
  expect(bestMatch(song, [])).toBeUndefined();
});

test("ignore edge tags, punctuation, invalid clocks and out-of-bounds words", () => {
  for (const synced of [
    "[00:10]<00:10.5>Go home<00:11>",
    "[00:10]… <00:10.2>Go home<00:11>!",
    "[00:10]Go <00:10>home",
    "[00:10]Go <00:09>home",
    "[00:10]Go <00:12>home<00:11>",
    "[00:10]Go <00:15>home\n[00:15]Next",
    "[00:10]Go <00:13>home<00:16>\n[00:15]Next",
    "[00:10]Go <00:31>home",
  ]) {
    expect(bestMatch(song, [original, { ...song, synced }])).toBe(original);
  }
});

test("word marks cannot beat metadata or break ties across versions", () => {
  for (const other of [
    { title: "Go home - Remaster 2018" },
    { artist: "Example (feat. Guest)" },
    { album: "Road (Remaster 2025)" },
    { duration: 31000 },
    { instrumental: true },
  ]) {
    expect(bestMatch(song, [original, { ...enriched, ...other }])).toBe(
      original,
    );
  }
  const shorter = { ...original, duration: 29000 };
  expect(bestMatch(song, [shorter, { ...enriched, duration: 31000 }])).toBe(
    shorter,
  );
  const ep = { ...original, album: "EP" };
  expect(bestMatch(song, [ep, { ...enriched, album: "Single" }])).toBe(ep);
});

test("uses absolute millisecond onsets and ends, keeping metadata and pauses in the LRC", () => {
  const raw =
    "[ar:Test]\r\n[00:10.31] Go home \r\n[00:12.11] \r\n[00:14.11] Again";
  const enriched = lrclibLrc(raw, document(pair(10012)))!;
  expect(enriched).toStartWith("[ar:Test]\r\n");
  expect(parseLrc(enriched)).toEqual([
    {
      ms: 10012,
      text: "Go home",
      marks: [
        { at: 0, ms: 10012 },
        { at: 3, ms: 10712 },
        { at: 7, ms: 11312 },
      ],
    },
    { ms: 12110, text: "" },
    { ms: 14110, text: "Again" },
  ]);
  expect(lrclibLrc(enriched, document(pair(10012)))).toBe(enriched);
});

test("leaves kanji correction keys intact and preserves gaps between syllables", () => {
  const file = document(`- text: 二人で踊る
  start_ms: 18111
  end_ms: 19999
  words:
  - text: 二人
    start_ms: 18111
    end_ms: 18700
  - text: で
    start_ms: 18800
    end_ms: 18900
  - text: 踊る
    start_ms: 18900
    end_ms: 19800`);
  const rows = parseLrc(lrclibLrc("[00:18.30] 二人で踊る", file)!);
  expect(rows[0].text).toBe(" 二人で踊る");
  expect(rows[0].marks).toEqual([
    { at: 1, ms: 18111 },
    { at: 3, ms: 18700 },
    { at: 3, ms: 18800 },
    { at: 4, ms: 18900 },
    { at: 6, ms: 19800 },
  ]);
});

test("handles quotes, UTF-16 offsets, spaces and a first syllable after the line start", () => {
  const file = document(`  - text: 'I''m   🐧 here'
    start_ms: 10000
    end_ms: 12500
    words:
      - text: 'I''m '
        start_ms: 10100
      - text: "🐧 "
        start_ms: 10400
      - text: here
        start_ms: 10900`);
  const row = parseLrc(lrclibLrc("[00:10.00] I'm   🐧 here", file)!)[0];
  expect(row.text).toBe("I'm   🐧 here");
  expect(row.marks).toEqual([
    { at: 0, ms: 10100 },
    { at: 6, ms: 10400 },
    { at: 9, ms: 10900 },
    { at: 13, ms: 12500 },
  ]);
});

test("repeated choruses match by time, with punctuation from the original lyric", () => {
  const raw = "[00:10.09] Go home!\n[00:13.70] Another\n[00:17.11] Go home";
  const file = document([pair(10000), pair(17000)].join("\n"));
  const rows = parseLrc(lrclibLrc(raw, file)!);
  expect(rows.map((r) => r.text)).toEqual(["Go home!", "Another", "Go home"]);
  expect(rows.map((r) => r.marks?.[1].ms)).toEqual([10700, undefined, 17700]);
});

test("drops an overlapping final hold, rejects a syllable that starts in the next verse", () => {
  const raw = "[00:10.00] Go home\n[00:11.00] Next";
  const rows = parseLrc(lrclibLrc(raw, document(pair(10000)))!);
  expect(rows[0].marks?.map((m) => m.ms)).toEqual([10000, 10700]);
  expect(lrclibLrc(raw, document(pair(10300)))).toBe(lrclibLrc(raw));
});

test("preserves the last onset if a Lyricsfile ends right on that word", () => {
  const raw = "[00:10.10] Go home!\n[00:12] Next";
  const file = document(pair(10000).replace("11300", "10700"));
  const result = lrclibLrc(raw, file)!;
  expect(parseLrc(result)).toEqual([
    {
      text: "Go home!",
      ms: 10000,
      marks: [
        { at: 0, ms: 10000 },
        { at: 3, ms: 10700 },
      ],
    },
    { text: "Next", ms: 12000 },
  ]);
  expect(lrclibLrc(result, file)).toBe(result);
});

test("a final onset must fit before the next resolved verse, even if its start changed", () => {
  const first = pair(10000).replace("11300", "10700");
  for (const time of ["10.60", "10.70"]) {
    const raw = "[00:10] Go home\n[00:" + time + "] Next";
    expect(lrclibLrc(raw, document(first))).toBe(lrclibLrc(raw));
  }
  const raw = "[00:10] Go home\n[00:10.95] Red bird";
  const second = pair(10680).replaceAll("Go", "Red").replaceAll("home", "bird");
  const lines = parseLrc(lrclibLrc(raw, document(first + "\n" + second))!);
  expect(lines[0].marks).toBeUndefined();
  expect(lines[1].ms).toBe(10680);
});

test("only an unambiguous final word may start at end_ms", () => {
  const raw = "[00:10] Go home";
  const pairAtEnd = pair(10000).replace("11300", "10700");
  for (const block of [
    pairAtEnd + "\n    end_ms: 10700",
    pairAtEnd + "\n    end_ms: 10701",
    pairAtEnd.replace("10700", "10699"),
    pairAtEnd
      .replace("'Go '", "'Go home'")
      .split("\n  - text: home")[0]
      .replace("    start_ms: 10000", "    start_ms: 10700"),
    pairAtEnd.replace("    start_ms: 10000", "    start_ms: 10700"),
  ])
    expect(lrclibLrc(raw, document(block))).toBe(lrclibLrc(raw));
  const punctuation = "[00:10] Go !";
  expect(
    lrclibLrc(punctuation, document(pairAtEnd.replaceAll("home", "!"))),
  ).toBe(lrclibLrc(punctuation));
});

test("malformed, ambiguous or unrelated data cannot replace the original", () => {
  const raw = "[00:10.00] Go home";
  const clean = lrclibLrc(raw);
  const file = document(pair(10000));
  for (const value of [
    null,
    12,
    {},
    "invalid",
    file + " ".repeat(250000),
    file.replace("'Go '", "!unsafe foo"),
    file.replace("'Go '", "*alias"),
    file.replace("home\n    start_ms", "else\n    start_ms"),
    file.replace("10700", "9000"),
    file.replace("10700", "10000"),
    file.replace("10700", "15000"),
    file.replace("10700", "1.7"),
    file.replace("11300", "10500"),
    document(pair(15000)),
    document([pair(10000), pair(10200)].join("\n")),
    document(
      Array.from({ length: 13 }, (_, i) => pair(10000 + i * 2500)).join("\n"),
    ),
  ])
    expect(lrclibLrc(raw, value)).toBe(clean);
  for (const input of [
    raw + "\n[00:10.50] Go home",
    "[00:10.00][00:30.00] Go home",
    "[offset:+300]\n" + raw,
    "[00:10.00] Go <00:10.32>home",
  ])
    expect(lrclibLrc(input, file)).toBe(lrclibLrc(input));
  expect(lrclibLrc(null, file)).toBeNull();
});

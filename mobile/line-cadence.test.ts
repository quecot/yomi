import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createWordClock } from "./src/word-clock";
import { phrasing } from "./src/phrasing";
import { parseLrc, type Line } from "./src/timing";

function check(rows: Line[], i: number) {
  const original = structuredClone(rows);
  const until = rows[i + 1].ms;
  const q = createWordClock(rows)(i, until);
  const result = q.inferred();
  expect(q.inferred(true)).toEqual(result);
  let previous = rows[i].ms;
  for (const { at, ms } of result ?? []) {
    expect(q.onset(at)).toBe(ms);
    expect(ms - previous).toBeGreaterThanOrEqual(180);
    expect(ms).toBeLessThanOrEqual(until - 180);
    previous = ms;
  }
  expect(rows).toEqual(original);
  return result;
}

const reply = (text: string, gap = 420): Line[] => [
  { text: "ma ma", ms: 0 },
  { text, ms: 400 },
  { text: "la la", ms: 400 + gap },
  { text: "end", ms: 960 + gap },
];

test("two 180 ms groups are the minimum and the cut respects the original grapheme", () => {
  expect(check(reply("やま", 359), 1)).toBeUndefined();
  expect(check(reply("なにぬね", 360), 1)).toEqual([{ at: 2, ms: 580 }]);
  expect(check(reply("  e\u0301 e\u0301", 400), 1)?.[0].at).toBe(5);
  expect(check(reply("波に"), 1)?.[0].at).toBe(1);
  expect(check(reply("やま").slice(1, 3), 0)).toBeUndefined();
  expect(check(reply("go, go"), 1)).toBeUndefined();
  expect(check(reply("go (go)"), 1)).toBeUndefined();
});

test("duplicate or approximate boundaries and enhanced sources disable new estimates", () => {
  for (const change of [
    { estimated: true },
    { ms: 400 },
    { marks: [{ at: 3, ms: 230 }] },
  ]) {
    const rows = reply("ya ya");
    Object.assign(rows[0], change);
    expect(check(rows, 1)).toBeUndefined();
  }
  const rows = reply("ya ya");
  expect(createWordClock(rows)(1, rows[2].ms - 1).inferred()).toBeUndefined();
  rows[1].marks = [{ at: 3, ms: 518 }];
  expect(check(rows, 1)).toBeUndefined();
  expect(createWordClock(rows)(1, rows[2].ms).onset(3)).toBe(518);
});

function repeated(text = "cold rain", gap = 2950): Line[] {
  return [
    { text: "the river is moving", ms: 0 },
    { text, ms: 1440 },
    { text: "I can see the sun", ms: 2420 },
    { text: "sky is falling", ms: 4440 },
    { text, ms: 6200 },
    { text: "here we go again", ms: 6200 + gap },
    { text: "end", ms: 8050 + gap },
  ];
}

test("a shorter rendition alone cannot time a later reply", () => {
  expect(check(repeated(), 4)).toBeUndefined();
  expect(check(repeated("cold, rain"), 4)).toBeUndefined();
  expect(check(repeated("cold rain", 4001), 4)).toBeUndefined();
  const rows = repeated();
  rows[1].estimated = true;
  expect(check(rows, 4)).toBeUndefined();
});

test("short words alone cannot establish the rhythm of a long reply", () => {
  const rows = repeated("I can fly", 2750);
  rows[1].text = "I let you go";
  expect(check(rows, 4)).toBeUndefined();
  rows[4].text = "stars shine bright";
  expect(check(rows, 4)).toBeUndefined();
  const es = parseLrc(
    "[00:00]yo tengo una casa\n[00:02]el sol en el cielo\n[00:04]y tú vas\n[00:06.8]para mí",
  );
  expect(check(es, 2)).toBeUndefined();
});

test("repeated sounds and backing vocals are not proof of regular spacing", () => {
  for (const text of [
    "la-la-la",
    "ららら",
    "la-ra-la",
    "(la-la-la)",
    "ッッッ",
    "（ららら）",
  ]) {
    const rows = repeated(text, 2600);
    rows[1].text = "under the stars";
    expect(check(rows, 4)).toBeUndefined();
  }
});

test("a balanced Han phrase needs nearby support and never assumes one beat per Japanese kanji", () => {
  const rows = [
    { text: "海面上有一片白云", ms: 0 },
    { text: "沿着小路走到明天 看见岸边的灯光", ms: 2500 },
    { text: "一阵微风吹过来 月光落在小河上", ms: 6800 },
    { text: "星星亮起来", ms: 11100 },
  ];
  expect(check(rows, 2)!.length).toBeGreaterThanOrEqual(4);
  rows[0].text = "海を渡って";
  expect(check(rows, 2)).toBeUndefined();
  rows[0].text = "海面上有一片白云";
  rows[1].ms = 1000;
  expect(check(rows, 2)).toBeUndefined();
});

test("doubling a regular interval alone cannot confirm a longer phrase", () => {
  const rows = Array.from({ length: 14 }, (_, i) => ({
    text: "山河在远方",
    ms: i * 2200 + (i > 6 ? 2200 : 0),
  }));
  rows[6].text = "一阵微风吹过 月光落在河边";
  expect(check(rows, 6)).toBeUndefined();
  rows[6].text = "一阵 微风吹过月光落在河边";
  expect(check(rows, 6)).toBeUndefined();
  rows[6].text = "一阵微风吹过 月光落在河边";
  rows.forEach((r, i) => (r.ms = i * 4400));
  expect(check(rows, 6)).toBeUndefined();
});

test("a short line displays its groups without changing the source or splitting ruby", () => {
  const rows = reply("波に");
  const window = new Window();
  const node = window.document.createElement("p");
  node.innerHTML = "<ruby>波<rt>なみ</rt></ruby>に";
  const ruby = node.firstElementChild;
  const highlight = phrasing();
  highlight.schedule(rows);
  highlight.prepare(node as unknown as Element, rows[1], rows[2].ms);
  expect(node.querySelectorAll(".syllable")).toHaveLength(2);
  expect(node.querySelector("ruby")).toBe(ruby);
  expect(rows[1].marks).toBeUndefined();
  window.close();
});

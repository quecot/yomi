import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { correctedReadings, liveWordClock } from "./src/live-word-clock";
import { createWordClock, type WordClock } from "./src/word-clock";
import { phrasing } from "./src/phrasing";
import { planSeasons } from "./src/song-season";
import { createWordEffects } from "./src/word-effects";
import { sequence } from "./src/word-effects/sequence";
import { parseLrc } from "./src/timing";

const text = "明日の春まで";
const rows = [
  { text, ms: 1000 },
  { text: "冬を待つ", ms: 3600 },
  { text: "またね", ms: 6500 },
];
const native: { text: string; reading?: string }[][] = [
  [
    { text: "明日", reading: "あした" },
    { text: "の" },
    { text: "春", reading: "はる" },
    { text: "まで" },
  ],
];
const key = JSON.stringify([text, 0, "明日"]);
const fixes = { [key]: "みょうにち" };

test("without Japanese readings or when the untrimmed source differs the original clock wins", () => {
  const base = createWordClock(rows)(0, 3600);
  const stale = [[{ text: " " }, ...native[0]]];
  for (const r of [undefined, stale, [[{ text }]]]) {
    const clock = liveWordClock(rows, r)(0, 3600);
    expect(clock.inferred()).toEqual(base.inferred());
    expect(clock.onset(3)).toBe(base.onset(3));
  }
  expect(correctedReadings(rows, undefined, fixes)).toBeUndefined();
});

test("clock creation is lazy and scans the native segments once per layout", () => {
  let accesses = 0;
  const observed = new Proxy(native, {
    get(target, property, receiver) {
      if (property === "0") accesses++;
      return Reflect.get(target, property, receiver);
    },
  });
  const clock = liveWordClock(rows, observed);
  expect(accesses).toBe(0);
  const schedule = phrasing();
  schedule.schedule(rows, undefined, clock);
  expect(accesses).toBe(1);
  planSeasons("", rows, true, 9000, clock);
  for (const mode of ["all", "some"] as const) {
    const cues = sequence(rows, 9000, 5, mode, "春", clock);
    cues(1);
    cues(0);
  }
  schedule.schedule(rows, undefined, clock);
  expect(accesses).toBe(1);
});

test("a local or remote correction uses the exact cached token index and reset recovers the dictionary reading", () => {
  const a = liveWordClock(rows, native)(0, 3600);
  const edited = correctedReadings(rows, native, fixes)!;
  const b = liveWordClock(rows, edited)(0, 3600);
  expect(edited[0][0].reading).toBe("みょうにち");
  expect(native[0][0].reading).toBe("あした");
  expect(edited[0][2]).toBe(native[0][2]);
  expect(b.onset(3)).toBeGreaterThan(a.onset(3));
  for (const corrections of [
    { [key]: null },
    { [JSON.stringify([text, 1, "明日"])]: "みょうにち" },
    {},
  ]) {
    const restored = correctedReadings(rows, native, corrections);
    expect(liveWordClock(rows, restored)(0, 3600).inferred()).toEqual(a.inferred());
  }
});

test("seasons, highlights, selected illustrations and full illustrations share each updated onset", () => {
  for (const readings of [native, correctedReadings(rows, native, fixes)]) {
    const clock = liveWordClock(rows, readings);
    const f = clock(0, 3600),
      start = f.onset(3);
    expect(f.inferred()?.find((m) => m.at === 3)?.ms).toBe(start);
    const seasons = planSeasons("", rows, true, 9000, clock);
    expect(seasons.changes[0]).toEqual({ ms: start, season: "spring" });
    expect(seasons.pulses?.get(0)).toContainEqual({ at: 3, ms: start });
    for (const mode of ["some", "all"] as const) {
      const sequenceForSong = sequence(rows, 9000, 3, mode, "春", clock);
      const first = sequenceForSong(0);
      expect(first.find((c) => c.effect.id === "spring")?.start).toBe(start);
      sequenceForSong(1);
      expect(sequenceForSong(0)).toBe(first);
    }
  }
});

test("an existing mark in a partial lyric is never shifted or filled, including after a correction", () => {
  const timed = [{ ...rows[0], marks: [{ at: 3, ms: 2230 }] }, ...rows.slice(1)];
  const a = createWordClock(timed)(0, 3600);
  const b = liveWordClock(timed, correctedReadings(timed, native, fixes))(0, 3600);
  expect(b.inferred()).toBeUndefined();
  expect(b.onset(3)).toBe(2230);
  for (let at = 0; at < text.length; at++) expect(b.onset(at)).toBe(a.onset(at));
});

test("the effects cache sees the new clock even if a correction retains the row, DOM element and play count", () => {
  const canvas = {
    remove() {},
    setAttribute() {},
    getContext() {
      return {};
    },
  };
  const scroller = { ownerDocument: { createElement: () => canvas } } as unknown as HTMLElement;
  const player = createWordEffects(scroller, "all");
  const row = {} as Element;
  const a = liveWordClock(rows, native);
  const b = liveWordClock(rows, correctedReadings(rows, native, fixes));
  let starts: number[] = [];
  function observe(clock: WordClock): WordClock {
    return (i, until) => {
      const f = clock(i, until);
      starts.push(f.onset(3));
      return f;
    };
  }
  const initial = observe(a),
    updated = observe(b);
  // Before the first effect starts, the plan is populated without a canvas draw.
  const frame = (clock: WordClock) =>
    player.update(row, rows, 0, 9000, 900, false, 1, "春", clock);
  for (let i = 0; i < 120; i++) frame(initial);
  expect(starts).toEqual([a(0, 3600).onset(3)]);
  for (let i = 0; i < 120; i++) frame(updated);
  expect(starts).toEqual([a(0, 3600).onset(3), b(0, 3600).onset(3)]);
  player.reset();
  frame(updated);
  expect(starts.length).toBe(3);
});

test("an in-place timing refinement needs a fresh clock even if the reading is unchanged", () => {
  const copy = rows.map((row) => ({ ...row }));
  const before = liveWordClock(copy, native)(0, copy[1].ms).onset(3);
  copy[1].ms = 4300;
  const fresh = liveWordClock(copy, native);
  const after = fresh(0, 4300).onset(3);
  expect(after).toBeGreaterThan(before);
  expect(planSeasons("", copy, true, 9000, fresh).changes[0].ms).toBe(after);
});

test("a corrected ruby appears immediately without rewinding the word already being sung", async () => {
  const win = new Window();
  try {
    const doc = win.document as unknown as Document;
    const node = doc.createElement("p");
    const accents = phrasing();
    function draw(readings: typeof native) {
      const clock = liveWordClock(rows, readings);
      const seasons = planSeasons("", rows, true, 9000, clock);
      accents.schedule(rows, seasons.pulses, clock);
      node.innerHTML =
        "<ruby>明日<rt>" +
        readings[0][0].reading +
        "</rt></ruby>の<ruby>春<rt>はる</rt></ruby>まで";
      accents.refresh(node, rows[0], rows[1].ms);
      return clock(0, 3600).onset(3);
    }
    function activeText(ms: number) {
      accents.update(node, ms);
      const current = node.querySelectorAll(".singing");
      expect(current.length).toBe(1);
      return current[0].firstChild?.firstChild?.textContent ?? current[0].textContent;
    }
    const spring = draw(native);
    const edited = correctedReadings(rows, native, fixes)!;
    const later = liveWordClock(rows, edited)(0, 3600).onset(3);
    const position = Math.floor((spring + later) / 2);
    expect(activeText(position)).toBe("春");
    const active = node.querySelector<HTMLElement>(".singing")!;
    const fill = active.style.getPropertyValue("--sung");
    expect(draw(edited)).toBe(later);
    expect(node.querySelector("rt")?.textContent).toBe("みょうにち");
    expect(node.querySelector(".singing")).toBe(active);
    expect(active.style.getPropertyValue("--sung")).toBe(fill);
    expect(activeText(position)).toBe("春");
    expect(activeText(later)).toBe("春");
    expect(node.querySelectorAll("ruby")).toHaveLength(2);
    expect(rows[0].ms).toBe(1000);
    // A seek lets the player hand over to its updated clock.
    accents.release();
    accents.prepare(node, rows[0], rows[1].ms);
    expect(activeText(position)).toBe("の");
    draw(native);
    expect(node.querySelector("rt")?.textContent).toBe("あした");
    expect(activeText(position)).toBe("の");
    accents.update(undefined, 3600);
    accents.prepare(node, rows[0], rows[1].ms);
    expect(activeText(position)).toBe("春");
  } finally {
    await win.happyDOM.close();
  }
});

test("katakana arriving twice keeps a moving sweep intact and applies the latest reading on replay", async () => {
  const win = new Window();
  try {
    const doc = win.document as unknown as Document;
    const current = doc.createElement("p");
    const reprise = doc.createElement("p");
    const [line, next] = parseLrc("[00:01]明日 <00:02>moon<00:04>\n[00:05]明日 <00:07>moon");
    current.innerHTML = "<ruby>明日<rt>あした</rt></ruby> moon";
    reprise.textContent = next.text;
    const accents = phrasing();
    accents.prepare(current, line, next.ms);
    accents.update(current, 2500);
    const moon = current.querySelector<HTMLElement>(".singing")!;
    expect(moon.textContent).toBe("moon");
    expect(moon.style.getPropertyValue("--sung")).toBe("25%");

    current.innerHTML = '<ruby>明日<rt>あした</rt></ruby> <ruby class="phonetic">moon<rt>ムン</rt></ruby>';
    accents.refresh(current, line, next.ms);
    const latest = '<ruby>明日<rt>みょうにち</rt></ruby> <ruby class="phonetic">moon<rt>ムーン</rt></ruby>';
    reprise.innerHTML = latest;
    accents.refresh(reprise, next, 9000);
    expect(reprise.querySelector(".phonetic rt")?.textContent).toBe("ムーン");
    current.innerHTML = latest;
    accents.refresh(current, line, next.ms);
    accents.update(current, 3000);
    expect(current.querySelector(".singing")).toBe(moon);
    expect(moon.style.getPropertyValue("--sung")).toBe("50%");
    expect(current.querySelector("rt")?.textContent).toBe("みょうにち");
    accents.update(reprise, 5100);
    expect(reprise.querySelector(".singing ruby")?.firstChild?.textContent).toBe("明日");
    expect(current.querySelectorAll(".syllable")).toHaveLength(2);
    expect(current.querySelector(".phonetic rt")?.textContent).toBe("ムーン");
    accents.update(current, 3000);
    expect(current.querySelector(".singing ruby")?.firstChild?.textContent).toBe("moon");
  } finally {
    await win.happyDOM.close();
  }
});

test("a late ruby crossing two active syllables waits without splitting the reading or dropping the rest cue", async () => {
  const win = new Window();
  try {
    const node = (win.document as unknown as Document).createElement("p");
    const [line] = parseLrc("[00:01]東<00:02>京<00:03>へ");
    const accents = phrasing();
    node.textContent = line.text;
    accents.prepare(node, line, 4000);
    accents.update(node, 2100);
    const singing = node.querySelector(".singing");
    expect(singing?.textContent).toBe("京");
    node.innerHTML = '<ruby>東京<rt>とうきょう</rt></ruby>へ<span class="interlude"></span>';
    const ruby = node.querySelector("ruby");
    const cue = node.querySelector(".interlude");
    accents.refresh(node, line, 4000);
    accents.refresh(node, line, 4000);
    expect(node.querySelector(".singing")).toBe(singing);
    expect(node.querySelector(".interlude")).toBe(cue);
    accents.update(node, 3100);
    expect(node.querySelector(".singing")?.textContent).toBe("へ");
    accents.update(undefined, 4100);
    expect(node.querySelectorAll(".syllable")).toHaveLength(2);
    expect(node.querySelector(".syllable ruby")).toBe(ruby);
    expect(node.querySelector(".interlude")).toBe(cue);
    expect(node.querySelectorAll("rt")).toHaveLength(1);
    accents.update(node, 2100);
    expect(node.querySelector(".singing ruby")).toBe(ruby);
  } finally {
    await win.happyDOM.close();
  }
});

test("adding marks cannot turn a fully highlighted line dark partway through", async () => {
  const win = new Window();
  try {
    const node = (win.document as unknown as Document).createElement("p");
    const [line] = parseLrc("[00:01]one <00:02>two <00:03>three");
    node.textContent = line.text;
    const accents = phrasing();
    accents.prepare(node, { ...line, marks: undefined }, 4000);
    accents.update(node, 2100);
    node.innerHTML = 'one <ruby class="phonetic">two<rt>ツー</rt></ruby> three';
    accents.refresh(node, line, 4000);
    accents.update(node, 2200);
    expect(node.querySelector(".awaiting")).toBeNull();
    expect(node.classList.contains("word-timed")).toBeFalse();
    accents.release();
    accents.prepare(node, line, 4000);
    accents.update(node, 2000);
    expect(node.querySelector(".singing rt")?.textContent).toBe("ツー");
    expect(node.querySelector(".awaiting")?.textContent).toBe("three");
  } finally {
    await win.happyDOM.close();
  }
});

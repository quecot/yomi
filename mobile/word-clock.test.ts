import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createWordClock } from "./src/word-clock";
import { phrasing } from "./src/phrasing";
import { parseLrc, validMarks, type Line } from "./src/timing";
import { sequence } from "./src/word-effects/sequence";

function verse(text: string, duration: number) {
  const until = 1000 + duration;
  return createWordClock([{ text, ms: 1000 }, { text: "", ms: until }])(0, until);
}

test("real syllable timestamps override all estimates and retain LRC offsets", () => {
  const rows = parseLrc("[00:01]  <00:01.2>can<00:01.6>ción <00:02.3>azul<00:02.8>  \n[00:03]otra");
  const snapshot = structuredClone(rows);
  const clock = createWordClock(rows)(0, 3000);
  for (const mark of rows[0].marks!)
    expect(clock.onset(mark.at)).toBe(mark.ms);
  expect(clock.onset(4)).toBeGreaterThan(1200);
  expect(clock.onset(4)).toBeLessThan(1600);
  expect(clock.inferred()).toBeUndefined();
  expect(rows).toEqual(snapshot);
});

test("edge-only timestamps bound the pulse even before a long instrumental gap", () => {
  for (const [lrc, from, to] of [
    ["[00:01]  <00:01.35>the fire of the moon<00:03.35>  \n[00:20]next", 1350, 3350],
    ["[00:01]  the fire of the moon<00:03.35>  \n[00:20]next", 1000, 3350],
    ["[00:01]  <00:02.4>the fire of the moon  \n[00:04.4]next", 2400, 4400],
    ["[00:01]  <00:01.35>the fire of the moon<00:03.35>  ", 1350, 3350],
  ] as const) {
    const rows = parseLrc(lrc), snapshot = structuredClone(rows);
    const clock = createWordClock(rows)(0, rows[1]?.ms ?? 30000);
    const beats = clock.inferred()!;
    expect(beats.length).toBeGreaterThan(1);
    expect(beats[0].ms).toBeGreaterThanOrEqual(from + 180);
    expect(beats.at(-1)!.ms).toBeLessThanOrEqual(to - 180);
    for (const beat of beats) expect(beat.ms).toBe(clock.onset(beat.at));
    for (const anchor of rows[0].marks!) expect(clock.onset(anchor.at)).toBe(anchor.ms);
    expect(rows).toEqual(snapshot);
  }
});

test("edge inference never fills uncertain or partially marked intervals", () => {
  const text = "the fire of the moon", end = text.length;
  for (const marks of [
    [{ at: 4, ms: 1550 }],
    [{ at: 0, ms: 1150 }, { at: 4, ms: 1500 }],
    [{ at: 5, ms: 1350 }, { at: end, ms: 3000 }],
    [{ at: 0, ms: 1150 }, { at: 0, ms: 1300 }],
    [{ at: 0, ms: 950 }, { at: end, ms: 3000 }],
    [{ at: 0, ms: 2150 }, { at: end, ms: 2700 }],
    [{ at: end, ms: 3500 }],
  ]) {
    const rows = [{ text, ms: 1000, marks }, { text: "next", ms: 3100 }];
    expect(createWordClock(rows)(0, 3100).inferred()).toBeUndefined();
  }
  const single = parseLrc("[00:01]<00:01.2>extraordinary<00:03.2>\n[00:04]end");
  expect(createWordClock(single)(0, 4000).inferred()).toBeUndefined();
  const tail = parseLrc("[00:01] <00:01.2>the fire of the moon");
  expect(createWordClock(tail)(0, 3000).inferred()).toBeUndefined();
});

test("the displayed pulse honors a measured start and stop, ruby and reduced motion", async () => {
  const win = new Window();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "matchMedia");
  try {
    const node = win.document.createElement("p");
    node.innerHTML = "<ruby>東京<rt>とうきょう</rt></ruby>と君と僕";
    const el = node as unknown as Element;
    const ruby = node.querySelector("ruby");
    const rows = parseLrc("[00:01]   <00:01.2>東京と君と僕<00:03.8>  ");
    const original = structuredClone(rows);
    const accents = phrasing();
    accents.schedule(rows);
    accents.prepare(el, structuredClone(rows[0]), 20000);
    const pulse = (ms: number) => {
      accents.update(el, ms);
      return node.querySelector(".singing");
    };
    expect(pulse(1199)).toBeNull();
    expect(pulse(1200)?.querySelector("ruby")).toBe(ruby);
    expect(pulse(1950)?.querySelector("ruby")).toBe(ruby);
    expect(pulse(3799)?.textContent).toBe("僕");
    expect(pulse(3800)).toBeNull();
    expect(rows).toEqual(original);

    // A correction can arrive after scheduling with no change in line text.
    const corrected = structuredClone(rows[0]);
    corrected.marks!.splice(1, 0, { at: 6, ms: 3500 });
    accents.prepare(el, corrected, 20000);
    expect(pulse(3300)?.querySelector("ruby")).toBe(ruby);
    expect(pulse(3500)?.textContent).toBe("君と僕");
    Object.defineProperty(globalThis, "matchMedia", {
      configurable: true, value: () => ({ matches: true }),
    });
    accents.schedule(rows);
    accents.prepare(el, rows[0], 20000);
    expect(node.querySelector(".syllable")).toBeNull();
    expect(node.querySelector("ruby")).toBe(ruby);
    accents.prepare(el, corrected, 20000);
    expect(pulse(3500)?.textContent).toBe("君と僕");
  } finally {
    if (previous) Object.defineProperty(globalThis, "matchMedia", previous);
    else Reflect.deleteProperty(globalThis, "matchMedia");
    await win.happyDOM.close();
  }
});

test("the sweep follows playback through a paused ruby, a word change and a reverse seek", async () => {
  const win = new Window();
  try {
    const node = win.document.createElement("p");
    node.innerHTML = "<ruby>東京<rt>とうきょう</rt></ruby> moon";
    const ruby = node.querySelector("ruby");
    const el = node as unknown as Element;
    const [line] = parseLrc("[00:01]  <00:01.2>東<00:01.5>京 <00:02.2>moon<00:04.2>  ");
    const original = structuredClone(line);
    const accents = phrasing();
    accents.prepare(el, line, 20000);
    const parts = el.querySelectorAll<HTMLElement>(".syllable");
    const sample = (ms: number, motion = true) => {
      accents.update(el, ms, motion);
      return Array.from(parts, p => p.style.getPropertyValue("--sung"));
    };

    // The internal kanji mark must not split the reading or restart the sweep.
    expect(sample(1199)).toEqual(["", ""]);
    expect(sample(1200)).toEqual(["0%", ""]);
    expect(parts[0].classList.contains("sweep")).toBeFalse();
    expect(sample(1320)).toEqual(["75%", ""]);
    expect(sample(1320)).toEqual(["75%", ""]); // paused
    expect(sample(1440)).toEqual(["100%", ""]);
    expect(sample(1950)).toEqual(["100%", ""]);
    expect(sample(2200)).toEqual(["", "0%"]);
    expect(node.querySelector(".singing")?.textContent).toBe("moon");
    // A measured end preserves the full two-second note.
    expect(sample(2700)).toEqual(["", "25%"]);
    expect(sample(3200)).toEqual(["", "50%"]);
    expect(sample(3700)).toEqual(["", "75%"]);
    expect(sample(3200, false)).toEqual(["", "100%"]);
    expect(sample(3200)).toEqual(["", "50%"]);
    expect(sample(1320)).toEqual(["75%", ""]);
    expect(node.querySelector(".singing ruby")).toBe(ruby);
    expect(node.querySelector("rt")?.textContent).toBe("とうきょう");
    expect(sample(4200)).toEqual(["", ""]);
    expect(node.querySelector(".singing")).toBeNull();
    expect(line).toEqual(original);
  } finally {
    await win.happyDOM.close();
  }
});

test("quick cues, right-to-left text and a measured end just before punctuation", async () => {
  const win = new Window();
  try {
    const node = win.document.createElement("p");
    const [line] = parseLrc("[00:01]a <00:01.06>أهلا <00:02>slow<00:06>!");
    node.textContent = line.text;
    const el = node as unknown as Element;
    const accents = phrasing();
    accents.prepare(el, line, 20000);
    const parts = el.querySelectorAll<HTMLElement>(".syllable");
    accents.update(el, 1001);
    expect(parts[0].style.getPropertyValue("--sung")).toBe("100%");
    expect(parts[1].classList.contains("sweep")).toBeFalse();
    accents.update(el, 4000);
    expect(parts[2].style.getPropertyValue("--sung")).toBe("50%");
    expect(parts[2].textContent).toBe("slow!");
    expect(el.textContent).toBe(line.text);
  } finally {
    await win.happyDOM.close();
  }
});

test("an unmeasured final word finishes its sweep before a long instrumental gap", async () => {
  const win = new Window();
  try {
    const node = win.document.createElement("p");
    const [line, next] = parseLrc("[00:01]here <00:02>again\n[00:20]next");
    node.textContent = line.text;
    const el = node as unknown as Element;
    const accents = phrasing();
    accents.prepare(el, line, next.ms);
    const last = el.querySelectorAll<HTMLElement>(".syllable")[1];
    const progress = () => last.style.getPropertyValue("--sung");
    accents.update(el, 2360);
    expect(progress()).toBe("50%");
    accents.update(el, 3000);
    expect(progress()).toBe("100%");
    accents.update(el, 15000);
    expect(progress()).toBe("100%");
    accents.update(undefined, 15000);
    expect(progress()).toBe("");
    accents.update(el, 2180);
    expect(progress()).toBe("25%");
  } finally {
    await win.happyDOM.close();
  }
});

test("estimates keep graphemes, contractions and contracted morae together", () => {
  for (const [text, duration] of [
    ["𝌆 Tu canción, mi única luz  ", 2700],
    ["  ✨T’estimo dia i nit", 1800],
    ["   きょうは夢の中   ", 2700],
    ["あっちへ行こう", 2700],
    ["今日のメロディー", 2500],
    ["we are on the train", 2000],
    ["여름날 우리 둘", 2700],
  ] as const) {
    const clock = verse(text, duration);
    const marks = clock.inferred()!;
    expect(marks?.length).toBeGreaterThan(0);
    expect(validMarks(marks, 1000, text.length, 1000 + duration)).toBeTrue();
    let last = 1000;
    for (const { ms, at } of marks) {
      expect(text[at]).not.toMatch(/[っょィー’\p{M}\s]/u);
      expect(text[at - 1]).not.toBe("’");
      expect(clock.onset(at)).toBe(ms);
      expect(ms - last).toBeGreaterThanOrEqual(180);
      last = ms;
    }
    const starts = Array.from({ length: text.length + 1 }, (_, at) => clock.onset(at));
    expect(starts).toEqual(starts.toSorted((a, b) => a - b));
    expect(starts.at(-1)).toBeLessThanOrEqual(duration + 1000);
  }
});

test("syllables, phrase breaks and local pace affect onset without stretching a reprise", () => {
  // Same number of letters. The first word has more sung syllables.
  expect(verse("melody in the sky", 2300).onset(7))
    .toBeGreaterThan(verse("bright in the sky", 2300).onset(7));
  expect(verse("Y amor, amor sin fin", 2700).onset(8))
    .toBeGreaterThan(verse("Y amor amor sin fin", 2700).onset(7));
  const text = "the fire of the moon";
  const pace = (step: number) => {
    const rows = ["we are here today", "we are here anew", text, "again"]
      .map((text, i) => ({ text, ms: i * step }));
    return createWordClock(rows)(2, rows[2].ms + 45000).onset(16) - rows[2].ms;
  };
  expect(pace(1200)).toBeLessThan(pace(3100));
  const repeated = [{ text, ms: 0 }, { text, ms: 2000 }, { text: "end", ms: 28000 }];
  const clock = createWordClock(repeated);
  expect(clock(1, 28000).onset(16) - 2000).toBeLessThan(verse(text, 26000).onset(16) - 1000);
  expect(clock(1, 28000).onset(16)).toBeLessThan(4500);
});

test("no speculative movement on rests, endings, crowded or slow lines", () => {
  for (const [text, duration] of [
    ["♪", 1800], ["[Sung chorus here]", 1800],
    ["sunrise", 1800], ["a passing train", 600], ["a passing train", 6500],
    ["a passing train", 3900], ["أغنية جديدة", 1800],
  ] as const) expect(verse(text, duration).inferred()).toBeUndefined();
  expect(createWordClock([{ text: "a passing train", ms: 2000 }])(0, 4000).inferred())
    .toBeUndefined();
});

test("the two illustration modes and pulse share the same clock", () => {
  const rows = [{ text: "a passing train", ms: 1000 }, { text: "end", ms: 3000 }];
  const marks = createWordClock(rows)(0, 3000).inferred()!;
  for (const mode of ["all", "some"] as const) {
    const [cue] = sequence(rows, 8000, 1, mode)(0);
    expect(cue.effect.id).toBe("train");
    expect(cue.start).toBe(marks.find(m => m.at === cue.at)!.ms);
  }
});

test("layout refresh, reverse seeks and real marks preserve live ruby and pause nodes", async () => {
  const win = new Window();
  try {
    const node = win.document.createElement("p");
    node.innerHTML = '<ruby>東京<rt>とうきょう</rt></ruby>と君と僕<span class="interlude"></span>';
    const el = node as unknown as Element;
    const ruby = node.querySelector("ruby");
    const cue = node.querySelector(".interlude");
    const source = node.textContent;
    const row: Line = { text: "  東京と君と僕  ", ms: 1000 };
    const rows = [row, { text: "next", ms: 3700 }];
    const snapshot = structuredClone(rows);
    const accents = phrasing();
    accents.prepare(el, row, 3700);
    expect(node.querySelector(".syllable")).toBeNull();
    accents.schedule(rows);
    for (let i = 0; i < 2; i++) accents.prepare(el, { ...row }, 3700);
    expect(node.textContent).toBe(source);
    expect(node.querySelector(".syllable .syllable")).toBeNull();
    expect(node.querySelector(".syllable ruby")).toBe(ruby);
    expect(node.querySelector(".interlude")).toBe(cue);
    accents.update(el, 2950);
    expect(node.querySelector(".singing")?.textContent).toBe("僕");
    accents.update(el, 1200);
    expect(node.querySelector(".singing ruby")).toBe(ruby);
    accents.prepare(el, { ...row, marks: [{ at: 5, ms: 3200 }] }, 3700);
    accents.update(el, 2950);
    expect(node.querySelector(".singing ruby")).toBe(ruby);
    accents.prepare(el, row, 3900);
    expect(node.querySelector(".syllable")).toBeNull();
    accents.schedule(undefined);
    accents.prepare(el, row, 3700);
    expect(node.querySelector(".syllable")).toBeNull();
    expect(node.querySelector("ruby")).toBe(ruby);
    expect(rows).toEqual(snapshot);
  } finally {
    await win.happyDOM.close();
  }
});

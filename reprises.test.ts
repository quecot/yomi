import { Window } from "happy-dom";
import { phrasing } from "./src/phrasing";
import { test, expect } from "bun:test";
import { createWordClock } from "./src/word-clock";
import { validMarks, type Line, parseLrc } from "./src/timing";
import { withWordSync } from "./lyricsfile";

const refrain = (): Line[] => [
  { text: "We start", ms: 0 },
  {
    text: "canción del río",
    ms: 2000,
    marks: [
      { at: 0, ms: 2000 },
      { at: 3, ms: 2400 },
      { at: 8, ms: 3100 },
      { at: 12, ms: 4100 },
      { at: 15, ms: 4800 },
    ],
  },
  { text: "middle", ms: 5000 },
  { text: "WE START!", ms: 8100 },
  { text: "  ¡CANCIO\u0301N, del ri\u0301o!", ms: 10100 },
  { text: "ending", ms: 24100 },
];
const marksFor = (rows: Line[], i = 4) =>
  createWordClock(rows)(i, rows[i + 1].ms).inferred();
test("measured offsets survive a different break, punctuation, case and decomposed accents", () => {
  const rows = refrain();
  const saved = structuredClone(rows);
  const clock = createWordClock(rows)(4, 24100),
    text = rows[4].text;
  const expected = [
    { at: text.indexOf("CIO"), ms: 10500 },
    { at: text.indexOf("del"), ms: 11200 },
    { at: text.indexOf("ri"), ms: 12200 },
  ];
  expect(clock.inferred()).toEqual(expected);
  for (const m of expected) expect(clock.onset(m.at)).toBe(m.ms);
  expect(rows).toEqual(saved);
});
test("do not extrapolate from guesses, delayed entrances, unrelated wording or an estimated boundary", () => {
  const cases = [
    (r: Line[]) => {
      delete r[1].marks;
    },
    (r: Line[]) => {
      r[1].marks![0].ms += 300;
    },
    (r: Line[]) => {
      r[3].text = "other phrase";
    },
    (r: Line[]) => {
      r[3].ms += 500;
    },
    (r: Line[]) => {
      r[4].text = "canción del sol";
    },
    (r: Line[]) => {
      r[4].text = "cancióndel río";
    },
    (r: Line[]) => {
      r[4].text = "cancion del rio";
    },
    (r: Line[]) => {
      r[1].marks = [
        { at: 0, ms: 2000 },
        { at: 3, ms: 2400 },
        { at: 15, ms: 4800 },
      ];
    },
    (r: Line[]) => {
      r[1].marks!.splice(2, 0, { at: 3, ms: 2550 }, { at: 3, ms: 2700 });
    },
    ...Array.from({ length: 6 }, (_, i) => (r: Line[]) => {
      r[i].estimated = true;
    }),
  ];
  for (const [i, change] of cases.entries()) {
    const rows = refrain();
    change(rows);
    expect(marksFor(rows), "case " + i).toBeUndefined();
  }
});
test("the shorter later interval may not truncate the measured vocal", () => {
  const rows = refrain();
  rows[2].ms = 8000;
  rows[1].marks![3].ms = 7950;
  rows[1].marks!.pop();
  rows[5].ms = 15900;
  expect(marksFor(rows)).toBeUndefined();
});
test("an actual grapheme cannot be split by an interior source cue", () => {
  const rows = refrain(),
    text = "Cancio\u0301n del ri\u0301o";
  rows[1].text = text;
  rows[4].text = text;
  rows[1].marks = [
    { at: 3, ms: 2400 },
    { at: 6, ms: 2800 },
    { at: 9, ms: 3100 },
    { at: 13, ms: 4100 },
    { at: text.length, ms: 4800 },
  ];
  expect(marksFor(rows)?.map((m) => m.at)).toEqual([3, 9, 13]);
});
test("a single long sustain inside the donor may be a separate phrase", () => {
  const rows = refrain();
  rows[2].ms = 8000;
  rows[1].marks![3].ms = 6100;
  rows[1].marks![4].ms = 7800;
  expect(marksFor(rows)).toBeUndefined();
});
test("removing Japanese punctuation cannot turn a closing cue into an onset", () => {
  const rows = refrain();
  rows[1].text = "二人、で踊る";
  rows[4].text = "二人で踊る";
  rows[1].marks = [
    { at: 0, ms: 2000 },
    { at: 1, ms: 2350 },
    { at: 2, ms: 2600 },
    { at: 4, ms: 3300 },
    { at: 6, ms: 4450 },
  ];
  expect(marksFor(rows)).toEqual([
    { at: 1, ms: 10450 },
    { at: 3, ms: 11400 },
  ]);
});
test("a donor with a long tail also works in the earlier short rendition", () => {
  const rows = refrain();
  rows[2].ms = 8200;
  rows[3].ms = 10500;
  rows[4].ms = 12500;
  rows[5].ms = 20900;
  rows[4].marks = [
    { at: 3, ms: 12500 },
    { at: 6, ms: 12900 },
    { at: 13, ms: 13600 },
    { at: 17, ms: 14600 },
  ];
  delete rows[1].marks;
  expect(marksFor(rows, 1)).toEqual([
    { at: 3, ms: 2400 },
    { at: 8, ms: 3100 },
    { at: 12, ms: 4100 },
  ]);
});
test("a repeat cannot become a timing source for a third line", () => {
  const rows = refrain();
  rows.push({ ms: 26100, text: rows[4].text }, { ms: 40100, text: "end" });
  const clock = createWordClock(rows);
  expect(clock(4, 24100).inferred()).toHaveLength(3);
  expect(clock(6, 40100).inferred()).toBeUndefined();
});

test("instrumental and section labels cannot confirm a matching lead-in", () => {
  for (const text of ["[Instrumental]", "[Chorus]", "【前奏】", "♪"]) {
    const rows = refrain();
    rows[0].text = text;
    rows[3].text = text;
    expect(marksFor(rows)).toBeUndefined();
  }
});

const left = "きみのそばで",
  right = "ほしをみつめる",
  text = left + "、" + right;
function pair(): Line[] {
  return [
    { text: left, ms: 0 },
    { text: right, ms: 2100 },
    { text: "なつ", ms: 4800 },
    { text, ms: 6900 },
    { text: "あめ", ms: 11700 },
  ];
}
test("use a pair of separately timed lines to estimate an unmarked refrain", () => {
  const rows = pair();
  const before = structuredClone(rows);
  const q = createWordClock(rows)(3, 11700);
  const cues = q.inferred()!;
  expect(cues.length).toBeGreaterThanOrEqual(4);
  let last = rows[3].ms;
  for (const m of cues) {
    expect(m.ms).toBe(q.onset(m.at));
    expect(m.ms - last).toBeGreaterThanOrEqual(480);
    last = m.ms;
  }
  expect(last - rows[3].ms).toBeGreaterThan(3300);
  expect(rows).toEqual(before);
});
test("ordinary pauses, mismatched durations, estimated lines and simultaneous words stay still", () => {
  const mutations: ((rows: Line[]) => void)[] = [
    (rows) => (rows[0].text += "よ"),
    (rows) => (rows[1].text += "さ"),
    (rows) => (rows[2].ms = 5200),
    (rows) => (rows[1].estimated = true),
    (rows) => (rows[4].estimated = true),
    (rows) => (rows[3].marks = [{ at: 3, ms: 8100 }]),
    (rows) => (rows[0].marks = [{ at: 3, ms: 1000 }]),
    (rows) => rows.unshift({ text: "simultaneous", ms: 0 }),
  ];
  for (const mutation of mutations) {
    const rows = pair();
    mutation(rows);
    const i = rows.length - 2;
    expect(createWordClock(rows)(i, 11700).inferred()).toBeUndefined();
  }
});
test("published times inside the long line remain authoritative", () => {
  const rows = pair();
  const marks = [
    { at: 3, ms: 8360 },
    { at: 7, ms: 9630 },
  ];
  rows[3] = { ...rows[3], marks };
  const q = createWordClock(rows)(3, 11700);
  expect(q.inferred()).toBeUndefined();
  for (const m of marks) expect(q.onset(m.at)).toBe(m.ms);
});

const target = "we play the tune down by the lake";
const donor = "we sing the tune down by the lake";
const song = (delta = 0): Line[] => [
  { ms: 0, text: "lead into section" },
  { ms: 2500, text: "summer waves" },
  {
    ms: 5000,
    text: donor,
    marks: [3, 8, 12, 17, 22, 25, 29].map((at, k) => ({
      at,
      ms: 5600 + 700 * k,
    })),
  },
  { ms: 11000, text: "in the heart" },
  { ms: 13400, text: "on my own" },
  { ms: 15000, text: "new way home" },
  { ms: 17500, text: "the sun shines" },
  { ms: 20000, text: target },
  { ms: 26000 + delta, text: "next line here" },
  { ms: 28400 + delta, text: "sing hello" },
  { ms: 30000 + delta, text: "end" },
];
test("borrows only matching onsets and leaves all published timestamps intact", () => {
  const rows = song(),
    prior = structuredClone(rows);
  const clock = createWordClock(rows),
    row = clock(7, 26000),
    cues = row.inferred()!;
  expect(cues.length).toBe(6);
  expect(cues.map((m) => m.at)).toEqual([8, 12, 17, 22, 25, 29]);
  for (const m of cues) expect(row.onset(m.at)).toEqual(m.ms);
  for (const m of rows[2].marks!)
    expect(clock(2, 11000).onset(m.at)).toEqual(m.ms);
  expect(rows).toEqual(prior);
});
test("never fills partial, ambiguous or malformed source rows", () => {
  for (const marks of [
    [],
    [{ at: 12, ms: 21500 }],
    [
      { at: 0, ms: 20000 },
      { at: 0, ms: 21000 },
    ],
    [{ at: 12, ms: 26001 }],
  ]) {
    const rows = song();
    rows[7].marks = marks;
    const row = createWordClock(rows)(7, 26000);
    expect(row.inferred()).toBeUndefined();
  }
});
test("a suspect duration, estimated boundaries and unrelated words are rejected", () => {
  for (const variant of ["duration", "donor", "target", "words", "rhythm"]) {
    const rows = song(variant === "duration" ? 500 : 0);
    if (variant === "donor") rows[3].estimated = true;
    if (variant === "target") rows[8].estimated = true;
    if (variant === "words") rows[7].text = "we talk the time over at the loft";
    if (variant === "rhythm")
      for (const [k, v] of [
        [5, 16200],
        [6, 18200],
        [9, 26700],
        [10, 27100],
      ])
        rows[k].ms = v;
    expect(createWordClock(rows)(7, rows[8].ms).inferred()).toBeUndefined();
  }
});

function response(text: string, duration: number): Line[] {
  return [
    { text: "sing this one", ms: 0 },
    { text: "sing that one", ms: 1100 },
    { text, ms: 2200 },
    { text: "carry on", ms: 2200 + duration },
  ];
}

test("a short response in a steady passage has time for at least two legible groups", () => {
  for (const [text, duration] of [
    ["going home", 540],
    ["going home", 1770],
    ["あめ", 530],
  ] as const) {
    const rows = response(text, duration);
    const q = createWordClock(rows)(2, rows[3].ms);
    const onset = q.inferred()?.[0];
    expect(onset).toBeDefined();
    if (!onset) throw new Error("expected inferred onset");
    expect(onset.ms).toBe(q.onset(onset.at));
    expect(onset.ms).toBeGreaterThanOrEqual(rows[2].ms + 180);
    expect(onset.ms).toBeLessThanOrEqual(rows[3].ms - 180);
  }
});

test("rushed, isolated, estimated and hesitant responses keep the whole line", () => {
  for (const change of [
    (r: Line[]) => {
      r[3].ms = 2649;
    },
    (r: Line[]) => {
      r[3].estimated = true;
    },
    (r: Line[]) => {
      r[2].estimated = true;
    },
    (r: Line[]) => {
      r[2].ms = r[1].ms;
      r[3].ms = r[2].ms + 540;
    },
    (r: Line[]) => {
      r[2].text = "going, home";
    },
    (r: Line[]) => {
      r[2].text = "going home";
      r[1].estimated = true;
    },
  ]) {
    const rows = response("going home", 540);
    change(rows);
    expect(marksFor(rows, 2)).toBeUndefined();
  }
});

test("a previous line with no usable duration cannot confirm a new tempo", () => {
  const rows = refrain();
  rows[0].ms = rows[1].ms - 1;
  rows[3].ms = rows[4].ms - 1;
  expect(marksFor(rows)).toBeUndefined();
});

test("a shorter repeat must leave room for the original measured release", () => {
  const rows = refrain();
  rows[2].ms = 9000;
  rows[3].ms = 10000;
  rows[4].ms = 12000;
  rows[5].ms = 16300;
  rows[1].marks![4].ms = 8900;
  expect(marksFor(rows)).toBeUndefined();
});

test("a repeat cannot keep singing after an automatic interlude can begin", () => {
  const rows = refrain();
  rows[1].text = rows[4].text = "aa bb cc dd ee";
  rows[2].ms = 9000;
  rows[3].ms = 10000;
  rows[4].ms = 12000;
  rows[5].ms = 26000;
  rows[1].marks = [
    { at: 0, ms: 2000 },
    { at: 3, ms: 2900 },
    { at: 6, ms: 4100 },
    { at: 9, ms: 6000 },
    { at: 12, ms: 7700 },
    { at: 14, ms: 8900 },
  ];
  expect(marksFor(rows)).toBeUndefined();
});

test("a pause has to line up with the actual break in the split version", () => {
  const rows: Line[] = [
    { text: "aaa bbb ccc ddd", ms: 0 },
    { text: "eee fff ggg hhh", ms: 2200 },
    { text: "aaa bbb, ccc ddd eee fff ggg hhh", ms: 4400 },
    { text: "next", ms: 8800 },
  ];
  expect(marksFor(rows, 2)).toBeUndefined();
  rows[2].text = "aaa bbb ccc ddd, eee fff ggg hhh";
  expect(marksFor(rows, 2)?.length).toBeGreaterThan(1);
});

test("decomposed Hangul and kana use only whole grapheme boundaries", () => {
  for (const text of [
    "한글".normalize("NFD"),
    "가나다".normalize("NFD"),
    "ｶﾞｷﾞｶﾞ",
  ]) {
    const allowed = new Set(
      Array.from(new Intl.Segmenter().segment(text), (s) => s.index),
    );
    for (const d of [500, 600, 1100]) {
      const marks = marksFor(response(text, d), 2);
      for (const mark of marks ?? []) expect(allowed.has(mark.at)).toBe(true);
    }
  }
});

function withPauses() {
  const raw =
    "[00:00]始まる\n[00:02]二人で踊る\n[00:05]ほか\n[00:08]始まる\n[00:10]二人で踊る！\n[00:25]終わる";
  const file = `lines:
- text: 二人で踊る
  start_ms: 2000
  end_ms: 4700
  words:
  - text: 二人
    start_ms: 2000
    end_ms: 2400
  - text: で
    start_ms: 2750
    end_ms: 3150
  - text: 踊る
    start_ms: 3300
    end_ms: 4550`;
  return parseLrc(withWordSync(raw, file));
}

test("the measured stop bounds interpolation but never replaces the next onset", () => {
  const rows = withPauses(),
    saved = structuredClone(rows);
  const clock = createWordClock(rows)(4, 25000);
  const starts = clock.inferred()!,
    timeline = clock.inferred(true)!;
  expect(starts).toEqual([
    { at: 2, ms: 10750 },
    { at: 3, ms: 11300 },
  ]);
  expect(timeline).toEqual([
    { at: 2, ms: 10400 },
    starts[0],
    { at: 3, ms: 11150 },
    starts[1],
  ]);
  expect(validMarks(timeline, 10000, rows[4].text.length, 25000)).toBeTrue();
  expect(starts.every((m, k) => !k || m.at > starts[k - 1].at)).toBeTrue();
  expect(clock.onset(1)).toBeLessThanOrEqual(10400);
  expect(clock.onset(2)).toBe(10750);
  expect(clock.onset(3)).toBe(11300);
  const times = Array.from({ length: rows[4].text.length + 1 }, (_, i) =>
    clock.onset(i),
  );
  expect(times).toEqual(times.toSorted((a, b) => a - b));
  expect(rows).toEqual(saved);
});
test("a reprise stops singing between words and supports a reverse seek with ruby", async () => {
  const win = new Window();
  try {
    const rows = withPauses();
    const paragraph = win.document.createElement("p");
    paragraph.innerHTML = "<ruby>二人<rt>ふたり</rt></ruby>で踊る！";
    const el = paragraph as unknown as Element;
    const ui = phrasing();
    ui.schedule(rows);
    ui.prepare(el, rows[4], 25000);
    const active = (time: number) => {
      ui.update(el, time);
      return paragraph.querySelector(".singing")?.textContent;
    };
    expect(paragraph.querySelectorAll(".syllable")).toHaveLength(3);
    expect(active(10399)).toBe("二人ふたり");
    expect(active(10400)).toBeUndefined();
    expect(active(10749)).toBeUndefined();
    expect(active(10750)).toBe("で");
    expect(active(11150)).toBeUndefined();
    expect(active(11300)).toBe("踊る！");
    expect(active(10600)).toBeUndefined();
    expect(active(10100)).toBe("二人ふたり");
  } finally {
    await win.happyDOM.close();
  }
});
test("only the original repeated offset is a pause, even after removing punctuation", () => {
  const rows = withPauses();
  rows[1].text = "二人、で踊る";
  rows[1].marks = [
    { at: 0, ms: 2000 },
    { at: 1, ms: 2350 },
    { at: 2, ms: 2600 },
    { at: 3, ms: 2950 },
    { at: 4, ms: 3300 },
    { at: 6, ms: 4450 },
  ];
  const clock = createWordClock(rows)(4, 25000);
  expect(clock.inferred()).toHaveLength(3);
  expect(clock.inferred(true)).toEqual(clock.inferred());
});
test("reject a stop that shortens its word too far and never overwrite target timings", () => {
  const rows = withPauses();
  rows[1].marks![1].ms = 2060;
  const clock = createWordClock(rows)(4, 25000);
  expect(clock.inferred(true)?.map((m) => m.ms)).toEqual([10750, 11150, 11300]);
  rows[4].marks = [{ at: 2, ms: 11000 }];
  const explicit = createWordClock(rows)(4, 25000);
  expect(explicit.inferred(true)).toBeUndefined();
  expect(explicit.onset(2)).toBe(11000);
});
test("scaling a near-identical interval preserves the measured gap and excludes the last end", () => {
  const rows = withPauses();
  rows[5].ms = 13060;
  const clock = createWordClock(rows)(4, 13060);
  expect(clock.inferred(true)?.map((m) => m.ms)).toEqual([
    10408, 10765, 11173, 11326,
  ]);
  expect(clock.inferred()?.map((m) => m.ms)).toEqual([10765, 11326]);
});

import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { phrasing } from "./src/phrasing";
import { isSeason, planSeasons, seasonAt, songSeason } from "./src/song-season";
import { parseLrc } from "./src/timing";
import { createWordClock } from "./src/word-clock";
import { timedCues } from "./src/word-effects/match";

test("kana titles, particles, unspaced verses and seasonal imagery", () => {
  for (const [season, texts] of Object.entries({
    spring: [
      "はる",
      "はるよ、こい",
      "おもいだすはるのひ",
      "はるかぜ",
      "さくらふぶき",
      "サクラ吹雪",
      "おはなみ",
      "春の雪",
    ],
    summer: [
      "なつ",
      "きみとすごしたなつのひ",
      "まなつのよる",
      "なつまつり",
      "ﾅﾂﾉｵﾜﾘ",
      "せみのこえ",
      "はなびとうみべ",
    ],
    autumn: [
      "あき",
      "あきがきた",
      "アキノヒ",
      "あきぞら",
      "もみじ",
      "おちば",
      "きんもくせいといちょう",
    ],
    winter: [
      "ふゆ",
      "ふゆがくる",
      "真冬の空",
      "フユノウタ",
      "ゆき",
      "ゆきが降る",
      "ゆきげしょう",
      "ゆきだるま",
      "くりすます",
      "しろいいきとこたつ",
    ],
  })) {
    if (!isSeason(season)) throw Error("Unexpected season " + season);
    for (const text of texts) {
      expect(songSeason(text), text).toBe(season);
      expect(songSeason("夜", "[00:20.01]" + text), text).toBe(season);
    }
  }
});

test("avoid lookalike words, people's names, credits and weak single clues", () => {
  for (const text of [
    "はるか遠く",
    "はるかなそら",
    "なつかしい",
    "なつかしさ",
    "あきらめない",
    "あきれるほど",
    "あきら",
    "ふゆうする",
    "ふゆかい",
    "ゆきたい",
    "せいしゅん",
    "春日部",
    "秋田",
    "あきはばら",
    "花火",
    "春夏秋冬",
    "はるなつあきふゆ",
    "[00:01]作詞：秋元康",
    "Moon (feat. ハル)",
    "Fall for you",
    "Spring into action",
  ])
    expect(songSeason(text), text).toBeUndefined();
  for (const invalid of [
    null,
    "",
    "toString",
    "__proto__",
    "Winter",
    0,
    ["winter"],
  ])
    expect(isSeason(invalid)).toBe(false);
  for (const season of ["spring", "summer", "autumn", "winter"])
    expect(isSeason(season)).toBe(true);
});

test("上を向いて歩こう follows the available recording, including breaks, repeats and seeks", () => {
  const rows = parseLrc(
    "[00:05]空\n[00:20.96]はるのひ\n[00:32]\n[00:47.30]夏の日\n[01:15]空\n[01:52.65]あきの日",
  );
  const plan = planSeasons("上を向いて歩こう", rows, true);
  expect(plan.changes).toEqual([
    { ms: 20960, season: "spring" },
    { ms: 47300, season: "summer" },
    { ms: 112650, season: "autumn" },
  ]);
  expect(seasonAt(plan, 20959)).toBeUndefined();
  expect(seasonAt(plan, 20960)).toBe("spring");
  expect(seasonAt(plan, 47299)).toBe("spring");
  expect(seasonAt(plan, 47300)).toBe("summer");
  expect(seasonAt(plan, 112649)).toBe("summer");
  expect(seasonAt(plan, 112650)).toBe("autumn");
  expect(seasonAt(plan, 190000)).toBe("autumn");
  expect(seasonAt(plan, 33000)).toBe("spring");
  expect(seasonAt(plan, 0)).toBeUndefined();
  expect(planSeasons("別の曲", rows, true)).toEqual(plan);
  expect(planSeasons("上を向いて歩こう", rows, false).changes).toEqual([]);
});

test("word cues use original offsets through NFKC, LRC offsets and multiple seasons per line", () => {
  const rows = parseLrc(
    "[offset:100]\n[00:01] <00:01>ﾎﾞｸと <00:02>はる<00:03>、 <00:05>なつ<00:06>\n[00:07]夏\n[00:09]秋と冬\n[00:10]ふゆ\n[00:20]春",
  );
  const untouched = structuredClone(rows);
  const plan = planSeasons("Autumn", rows, true);
  expect(seasonAt(plan, 1899)).toBe("autumn");
  expect(plan.changes).toEqual([
    { ms: 1900, season: "spring" },
    { ms: 4900, season: "summer" },
    { ms: 8900, season: "autumn" },
    { ms: createWordClock(rows)(2, 9900).onset(2), season: "winter" },
    { ms: 19900, season: "spring" },
  ]);
  expect(rows).toEqual(untouched);
  const cycle = parseLrc("[00:02]春<00:04>夏<00:06>秋<00:08>冬");
  expect(planSeasons("", cycle, true).changes.map((c) => c.season)).toEqual([
    "spring",
    "summer",
    "autumn",
    "winter",
  ]);
  const fall = parseLrc("[00:01]Summer\n[00:05]In the <00:07>fall");
  expect(planSeasons("", fall, true).changes[1].ms).toBe(7000);
});

test("a single named season stays fixed, a clear title wins and imagery doesn't cause flicker", () => {
  const rows = parseLrc("[00:04]桜\n[00:05]雪\n[00:09]はるのひ\n[00:20]春");
  expect(planSeasons("Verano", rows, true)).toEqual({
    base: "summer",
    changes: [],
  });
  expect(planSeasons("夜", rows, true)).toEqual({
    base: "spring",
    changes: [],
  });
  expect(planSeasons("Spring", rows, true)).toEqual({
    base: "spring",
    changes: [],
  });
  expect(planSeasons("Verano", rows, false)).toEqual({
    base: "summer",
    changes: [],
  });
  const tie = parseLrc("[00:01]春\n[00:01]あき\n[00:03]ふゆ");
  expect(planSeasons("夜", tie, true).changes).toEqual([]);
  const mixed = parseLrc(
    "[00:01]La primavera\n[00:11]Estiu\n[00:13]Fall in love\n[00:25]In the fall\n[00:30]Winter",
  );
  expect(planSeasons("夜", mixed, true).changes.map((x) => x.season)).toEqual([
    "spring",
    "summer",
    "autumn",
    "winter",
  ]);
});

test("上を向いて歩こう waits for the same first sound as the estimated lyric pulse", () => {
  for (const [verse, word] of [
    ["思い出す夏の日", "夏"],
    ["おもいだすなつのひ", "なつ"],
    ["オモイダスナツノヒ", "ナツ"],
  ]) {
    const rows = parseLrc(
      "[00:04]春の日\n[00:10]空を見る\n[00:14]" +
        verse +
        "\n[00:17]風に舞う\n[00:20]秋の日",
    );
    const original = structuredClone(rows);
    const plan = planSeasons("上を向いて歩こう", rows, true, 30_000);
    const onset = createWordClock(rows)(2, 17_000)
      .inferred()!
      .find((m) => m.at === verse.indexOf(word))!.ms;
    expect(onset).toBeGreaterThan(14_000);
    expect(seasonAt(plan, onset - 1)).toBe("spring");
    expect(seasonAt(plan, onset)).toBe("summer");
    expect(seasonAt(plan, onset, "winter")).toBe("winter");
    expect(seasonAt(plan, onset, null)).toBe("summer");
    expect(seasonAt(plan, 20_000)).toBe("autumn");
    expect(seasonAt(plan, onset - 1)).toBe("spring");
    expect(rows).toEqual(original);
  }
});

test("a title holds until the first measured syllable in a multiseason final line", () => {
  const rows = parseLrc(
    "[offset:120]\n[00:01]雪\n[00:06] 🎵 ﾎﾞｸと <00:07.5>思い出す<00:08.3>は<00:08.7>るの日<00:10>と<00:11>夏",
  );
  const plan = planSeasons("Winter", rows, true, 15_000);
  expect(plan.changes).toEqual([
    { ms: 8180, season: "spring" },
    { ms: 10_880, season: "summer" },
  ]);
  expect(seasonAt(plan, 8179)).toBe("winter");
  expect(seasonAt(plan, 8180)).toBe("spring");
  expect(seasonAt(plan, 8180, "autumn")).toBe("autumn");
});

test("separate names in one verse follow the shared clock, including the final verse", () => {
  for (const [text, words, seasons] of [
    [
      "春夏秋冬",
      ["春", "夏", "秋", "冬"],
      ["spring", "summer", "autumn", "winter"],
    ],
    [
      "はるなつあきふゆ",
      ["はる", "なつ", "あき", "ふゆ"],
      ["spring", "summer", "autumn", "winter"],
    ],
    ["Del invierno al verano", ["invierno", "verano"], ["winter", "summer"]],
    ["De primavera a tardor", ["primavera", "tardor"], ["spring", "autumn"]],
    ["From summer to winter", ["summer", "winter"], ["summer", "winter"]],
    ["  🎵 ﾎﾞｸと夏、冬  ", ["夏", "冬"], ["summer", "winter"]],
  ] as const) {
    const rows = [{ ms: 1000, text }];
    const plan = planSeasons("", rows, true, 4000);
    const clock = createWordClock(rows)(0, 4000);
    const expected = words.map((word, i) => ({
      ms: clock.onset(text.indexOf(word)),
      season: seasons[i],
    }));
    expect(plan.changes, text).toEqual(expected);
    expect(seasonAt(plan, expected[1].ms - 1)).toBe(seasons[0]);
    expect(seasonAt(plan, expected[1].ms)).toBe(seasons[1]);
  }
});

test("partial marks constrain the estimate without firing at the preceding anchor", () => {
  const rows = parseLrc("[00:02]  <00:02.6>空と夏の日<00:04.8>  \n[00:16]秋");
  const onset = createWordClock(rows)(0, 16_000).onset(
    rows[0].text.indexOf("夏"),
  );
  const plan = planSeasons("Winter", rows, true, 20_000);
  expect(onset).toBeGreaterThan(2600);
  expect(onset).toBeLessThan(4800);
  expect(plan.changes[0]).toEqual({ ms: onset, season: "summer" });
});

test("a seasonal ruby in a partial phrase waits for the same instant as the scene and effect", async () => {
  const win = new Window();
  try {
    const rows = parseLrc(
      "[00:02]春\n[00:08]<00:08>いま<00:09>また夏の日<00:11>",
    );
    const original = structuredClone(rows);
    const plan = planSeasons("", rows, true, 14_000);
    const clock = createWordClock(rows)(1, 14_000);
    const summer = timedCues(rows[1], 14_000, "ja", clock.onset).find(
      (cue) => cue.effect.id === "summer",
    )!;
    expect(summer.start).toBe(9615);
    expect(plan.pulses?.get(1)).toEqual([{ at: 4, ms: summer.start }]);
    const node = win.document.createElement("p");
    node.innerHTML = "いままた<ruby>夏<rt>なつ</rt></ruby>の日";
    const ruby = node.querySelector("ruby");
    const el = node as unknown as Element;
    const accents = phrasing();
    const pulse = (ms: number) => {
      accents.update(el, ms);
      return node.querySelector(".singing");
    };
    accents.schedule(rows, plan.pulses);
    accents.prepare(el, rows[1], 14_000);
    expect(pulse(8999)?.textContent).toBe("いま");
    expect(pulse(9000)?.textContent).toBe("また");
    expect(pulse(summer.start - 1)?.querySelector("ruby")).toBeNull();
    expect(seasonAt(plan, summer.start - 1)).toBe("spring");
    expect(pulse(summer.start)?.querySelector("ruby")).toBe(ruby);
    expect(seasonAt(plan, summer.start)).toBe("summer");
    expect(pulse(10_999)?.querySelector("ruby")).toBe(ruby);
    expect(pulse(11_000)).toBeNull();
    expect(pulse(9614)?.textContent).toBe("また");

    accents.schedule(rows);
    accents.prepare(el, rows[1], 14_000);
    expect(pulse(9000)?.querySelector("ruby")).toBe(ruby);
    expect(rows).toEqual(original);
  } finally {
    await win.happyDOM.close();
  }
});

test("only changing seasons can split a final verse with a known duration and no closing mark", async () => {
  const win = new Window();
  try {
    for (const verse of [
      "いままた夏の日",
      "<00:08>いま<00:09>また<00:10>来た夏の日",
    ]) {
      const rows = parseLrc("[00:02]春\n[00:08]" + verse);
      const text = rows[1].text;
      const plan = planSeasons("", rows, true, 14_000);
      const node = win.document.createElement("p");
      node.textContent = text;
      const el = node as unknown as Element;
      const accents = phrasing();
      const onset = createWordClock(rows)(1, 14_000).onset(text.indexOf("夏"));
      expect(plan.changes[1]).toEqual({ ms: onset, season: "summer" });
      accents.schedule(rows, plan.pulses);
      accents.prepare(el, rows[1], 14_000);
      accents.update(el, onset - 1);
      expect(node.querySelector(".singing")?.textContent).not.toContain("夏");
      accents.update(el, onset);
      expect(node.querySelector(".singing")?.textContent).toBe("夏の日");
      expect(planSeasons("", rows, true).pulses).toBeUndefined();
      expect(
        planSeasons("", rows.slice(1), true, 14_000).pulses,
      ).toBeUndefined();
      const marked = parseLrc(
        "[00:02]春\n[00:08]" + verse.replace("夏", "<00:10.8>夏"),
      );
      const exact = planSeasons("", marked, true, 14_000);
      expect(exact.pulses).toBeUndefined();
      expect(exact.changes[1].ms).toBe(10_800);
    }
  } finally {
    await win.happyDOM.close();
  }
});

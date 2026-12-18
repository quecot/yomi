import { expect, test } from "bun:test";
import { dictionary } from "cmu-pronouncing-dictionary";
import { englishDictionary, englishNotices } from "./scripts/english";
import { englishKatakana } from "./src/english";

test("English lyric readings follow sounds rather than spelling", () => {
  const cases = {
    hello: "ハロー",
    LOVE: "ラブ",
    world: "ワールド",
    you: "ユー",
    night: "ナイト",
    knight: "ナイト",
    through: "スルー",
    new: "ニュー",
    rain: "レイン",
    girl: "ガール",
    baby: "ベイビー",
    guitar: "ギター",
    heart: "ハート",
    around: "アラウンド",
    dream: "ドリーム",
    remember: "リメンバー",
    beautiful: "ビューティフル",
    people: "ピープル",
    little: "リトル",
    happy: "ハッピー",
    action: "アクション",
    silence: "サイレンス",
    English: "イングリッシュ",
    light: "ライト",
    right: "ライト",
    black: "ブラック",
    wish: "ウィッシュ",
    song: "ソング",
    music: "ミュージック",
    yesterday: "イエスタデイ",
  };
  for (const [input, expected] of Object.entries(cases))
    expect(englishKatakana(input)).toBe(expected);
});

test("English readings preserve contractions and colloquial final consonants", () => {
  for (const [word, expected] of Object.entries({
    "I’m": "アイム",
    "we're": "ウィア",
    "ｔｈａｔ＇ｓ": "ザッツ",
    "ＬＥＴ’Ｓ": "レッツ",
    "it's": "イッツ",
    "don't": "ドント",
    "can’t": "キャント",
    "you’re": "ユア",
    Iʼll: "アイル",
    "movin’": "ムービン",
    singing: "シンギング",
    "singin'": "シンギン",
    "'cause": "コーズ",
    gotta: "ガタ",
  }))
    expect(englishKatakana(word)).toBe(expected);
});

test("unknown and mixed-script words can be left untouched", () => {
  for (const word of [
    "",
    "abqzzwx",
    "foo bar",
    "2026",
    "夜",
    "é",
    "夜sky",
    "go!",
    "any(x)",
    "__proto__",
    "x".repeat(1024),
  ])
    expect(englishKatakana(word)).toBeUndefined();
});

test("the compact browser lexicon preserves every primary pronunciation and ships both notices", async () => {
  const notices = await englishNotices();
  expect(notices).toContain("Zeke Sikelianos");
  expect(notices).toContain("Carnegie Mellon University");
  expect(notices).toContain("Redistribution and use");

  const worker = await Bun.build({
    entrypoints: [import.meta.dir + "/src/english.ts"],
    target: "browser",
    format: "esm",
    plugins: [englishDictionary],
    minify: true,
  });
  expect(worker.success).toBe(true);
  const source = await worker.outputs[0].text();
  expect(source.length).toBeGreaterThan(1_000_000);
  expect(source.length).toBeLessThan(2_000_000);
  const url = URL.createObjectURL(
    new Blob([source], { type: "text/javascript" }),
  );
  try {
    const { englishKatakana: packed } = await import(url);
    let count = 0;
    for (const key of Object.keys(dictionary)) {
      if (!/^[a-z']+$/.test(key)) continue;
      const reading = packed(key);
      if (reading !== englishKatakana(key) || !/^[ァ-ヺー]+$/.test(reading))
        throw new Error("Incorrect dictionary entry for " + key);
      count++;
    }
    expect(count).toBeGreaterThan(120000);
    expect(packed("xqzzwx")).toBeUndefined();
  } finally {
    URL.revokeObjectURL(url);
  }
});

import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import {
  annotate,
  createConverter,
  hiragana,
  learnedWord,
  wordSegments,
  type Analyzer,
} from "../src/readings";

describe("Japanese readings", () => {
  test("all readings of a word share the same visibility", () => {
    const learned = new Set("音取時");
    expect(learnedWord("音楽", learned)).toBe(false);
    expect(learnedWord("音", learned)).toBe(true);
    expect(learnedWord("時々", learned)).toBe(true);
    expect(learnedWord("かな", learned)).toBe(false);
    const parts = annotate("取り戻す", {
      tokenize: () => [{ surface_form: "取り戻す", reading: "トリモドス" }],
    }).filter((part) => part.reading);
    const hidden = () =>
      parts.map((part) => learnedWord(part.word ?? part.text, learned));
    expect(hidden()).toEqual([false, false]);
    learned.add("戻");
    expect(hidden()).toEqual([true, true]);
  });
  test("kanji compounds and okurigana", () => {
    expect(wordSegments("日本語", "ニホンゴ")).toEqual([
      { text: "日本語", reading: "にほんご" },
    ]);
    expect(wordSegments("食べる", "タベル")).toEqual([
      { text: "食", reading: "た" },
      { text: "べる" },
    ]);
    expect(wordSegments("取り戻す", "トリモドス")).toEqual([
      { text: "取", reading: "と" },
      { text: "り" },
      { text: "戻", reading: "もど" },
      { text: "す" },
    ]);
    expect(wordSegments("お祝い", "オイワイ")).toEqual([
      { text: "お" },
      { text: "祝", reading: "いわ" },
      { text: "い" },
    ]);
  });
  test("ambiguous or exceptional readings stay whole-word annotations", () => {
    expect(wordSegments("甲あ乙", "カアキアク")).toEqual([
      { text: "甲あ乙", reading: "かあきあく" },
    ]);
    expect(wordSegments("明日", "アシタ")).toEqual([
      { text: "明日", reading: "あした" },
    ]);
    expect(wordSegments("食べる", "クウ")).toEqual([
      { text: "食べる", reading: "くう" },
    ]);
  });
  test("unknown words, kana and Latin text remain unchanged", () => {
    const cases: [string, string | undefined][] = [
      ["謎", undefined],
      ["謎", "*"],
      ["謎", "abc"],
      ["カタカナ", "カタカナ"],
      ["hello", "ハロー"],
    ];
    for (const [text, reading] of cases) {
      expect(wordSegments(text, reading)).toEqual([{ text }]);
    }
    expect(hiragana("ヴァイオリンー")).toBe("ゔぁいおりんー");
  });
  test("exact original whitespace, punctuation and mixed-language text", () => {
    const text = "  日本語、\tHello 🎵 食べる。\n";
    const result = annotate(text, {
      tokenize: () => [
        { surface_form: "日本語", reading: "ニホンゴ" },
        { surface_form: "Hello" },
        { surface_form: "食べる", reading: "タベル" },
      ],
    });
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(
      result.filter((part) => part.reading).map((part) => part.reading),
    ).toEqual(["にほんご", "た"]);
  });
  test("dictionary normalization never corrupts original text", () => {
    expect(
      annotate("食べた", {
        tokenize: () => [{ surface_form: "食べる", reading: "タベル" }],
      }),
    ).toEqual([{ text: "食べた" }]);
  });
  test("IPADIC reads 二人 as futari without shifting saved reading edits", async () => {
    const dicPath = join(import.meta.dir, "../node_modules/kuromoji/dict");
    const analyzer = await new Promise<Analyzer>((resolve, reject) => {
      require("kuromoji")
        .builder({ dicPath })
        .build((error: Error | null, value: Analyzer) =>
          error ? reject(error) : resolve(value),
        );
    });
    for (const two of ["二", "2", "２"]) {
      expect(annotate(two + "人で空", analyzer)).toEqual([
        { text: two, reading: "ふた", word: two + "人" },
        { text: "人", reading: "り", word: two + "人" },
        { text: "で" },
        { text: "空", reading: "そら" },
      ]);
      expect(annotate(two + "人組で", analyzer)).toEqual([
        { text: two, reading: "ふた", word: two + "人組" },
        { text: "人組", reading: "りぐみ", word: two + "人組" },
        { text: "で" },
      ]);
    }
    const spoken = (text: string) =>
      annotate(text, analyzer)
        .map((part) => part.reading ?? part.text)
        .join("");
    expect(spoken("君と二人きり、二人だけ")).toBe(
      "きみとふたりきり、ふたりだけ",
    );
    for (const suffix of ["で", "きり", "っきり", "の", "が", "とも"]) {
      expect(spoken("二人" + suffix)).toBe("ふたり" + suffix);
    }
    expect(spoken("ふたり二人\nお二人様")).toBe("ふたりふたり\nおふたりさま");
    expect(spoken("二人前と二人分")).toBe("ににんまえとふたりぶん");
    expect(spoken("1人と2人")).toEndWith("とふたり");
    for (const text of [
      "十人",
      "十二人",
      "百二人",
      "１２人",
      "12人",
      "十二人組",
      "二人三脚",
      "２人3脚",
      "二人前",
      "二人称",
      "第二人称",
      "二人羽織",
      "同行二人",
      "二 人",
      "二\n人",
    ]) {
      const dictionary = analyzer
        .tokenize(text)
        .flatMap((token) => wordSegments(token.surface_form, token.reading));
      expect(annotate(text, analyzer)).toEqual(dictionary);
    }
  });
  test("a single 二人 token stays one editable segment and skipped spaces survive", () => {
    const single = {
      tokenize: () => [{ surface_form: "二人", reading: "ニニン" }],
    };
    expect(annotate("二人", single)).toEqual([
      { text: "二人", reading: "ふたり" },
    ]);
    const group = {
      tokenize: () => [{ surface_form: "二人組", reading: "ニニングミ" }],
    };
    expect(annotate("二人組", group)).toEqual([
      { text: "二人組", reading: "ふたりぐみ" },
    ]);
    const split = {
      tokenize: () => [
        { surface_form: "二", reading: "ニ" },
        { surface_form: "人", reading: "ニン" },
      ],
    };
    expect(annotate("二 人", split)).toEqual([
      { text: "二", reading: "に" },
      { text: " " },
      { text: "人", reading: "にん" },
    ]);
  });
  test("loads lazily, shares initialization, bounds cache and retries load failure", async () => {
    let loads = 0;
    let calls = 0;
    const analyzer: Analyzer = {
      tokenize: (text) => {
        calls++;
        return [{ surface_form: text, reading: "ニホン" }];
      },
    };
    const convert = createConverter(async () => {
      loads++;
      return analyzer;
    }, 2);
    await convert("hello");
    expect(loads).toBe(0);
    await Promise.all([convert("日本"), convert("世界")]);
    expect(loads).toBe(1);
    await convert("日本");
    expect(calls).toBe(2);
    await convert("東京");
    await convert("世界");
    expect(calls).toBe(4);
    let attempts = 0;
    const retry = createConverter(async () => {
      if (!attempts++) throw Error("load failed");
      return analyzer;
    });
    await expect(retry("日本")).rejects.toThrow("load failed");
    expect((await retry("日本"))[0]?.reading).toBe("にほん");
  });
});

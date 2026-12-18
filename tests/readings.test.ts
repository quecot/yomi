import { describe, expect, test } from "bun:test";
import { annotate, createConverter, hiragana, wordSegments, type Analyzer } from "../src/readings";

describe("Japanese readings", () => {
  test("kanji compounds and okurigana", () => {
    expect(wordSegments("日本語", "ニホンゴ")).toEqual([{ text: "日本語", reading: "にほんご" }]);
    expect(wordSegments("食べる", "タベル")).toEqual([{ text: "食", reading: "た" }, { text: "べる" }]);
    expect(wordSegments("取り戻す", "トリモドス")).toEqual([
      { text: "取", reading: "と" }, { text: "り" }, { text: "戻", reading: "もど" }, { text: "す" },
    ]);
    expect(wordSegments("お祝い", "オイワイ")).toEqual([{ text: "お" }, { text: "祝", reading: "いわ" }, { text: "い" }]);
  });
  test("ambiguous or exceptional readings stay whole-word annotations", () => {
    expect(wordSegments("甲あ乙", "カアキアク")).toEqual([{ text: "甲あ乙", reading: "かあきあく" }]);
    expect(wordSegments("明日", "アシタ")).toEqual([{ text: "明日", reading: "あした" }]);
    expect(wordSegments("食べる", "クウ")).toEqual([{ text: "食べる", reading: "くう" }]);
  });
  test("unknown words, kana and Latin text remain unchanged", () => {
    const cases: [string, string | undefined][] = [["謎", undefined], ["謎", "*"], ["謎", "abc"], ["カタカナ", "カタカナ"], ["hello", "ハロー"]];
    for (const [text, reading] of cases) {
      expect(wordSegments(text, reading)).toEqual([{ text }]);
    }
    expect(hiragana("ヴァイオリンー")).toBe("ゔぁいおりんー");
  });
  test("exact original whitespace, punctuation and mixed-language text", () => {
    const text = "  日本語、\tHello 🎵 食べる。\n";
    const result = annotate(text, { tokenize: () => [
      { surface_form: "日本語", reading: "ニホンゴ" },
      { surface_form: "Hello" },
      { surface_form: "食べる", reading: "タベル" },
    ] });
    expect(result.map(part => part.text).join("")).toBe(text);
    expect(result.filter(part => part.reading).map(part => part.reading)).toEqual(["にほんご", "た"]);
  });
  test("dictionary normalization never corrupts original text", () => {
    expect(annotate("食べた", { tokenize: () => [{ surface_form: "食べる", reading: "タベル" }] })).toEqual([{ text: "食べた" }]);
  });
  test("loads lazily, shares initialization, bounds cache and retries load failure", async () => {
    let loads = 0;
    let calls = 0;
    const analyzer: Analyzer = { tokenize: text => { calls++; return [{ surface_form: text, reading: "ニホン" }]; } };
    const convert = createConverter(async () => { loads++; return analyzer; }, 2);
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
    const retry = createConverter(async () => { if (!attempts++) throw Error("load failed"); return analyzer; });
    await expect(retry("日本")).rejects.toThrow("load failed");
    expect((await retry("日本"))[0]?.reading).toBe("にほん");
  });
});

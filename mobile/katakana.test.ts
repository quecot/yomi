import { expect, test } from "bun:test";
import { englishKatakana } from "./src/english";
import {
  katakanaPlan,
  katakanaSegments,
  lyricLanguage,
  readingSpans,
  type LyricLanguage,
} from "./src/katakana";

function readings(text: string, language: LyricLanguage) {
  const parts = katakanaSegments(text, language, englishKatakana);
  expect(parts.map((part) => part.text).join("")).toBe(text);
  return parts.flatMap((p) => (p.reading ? [p.reading] : [])).join(" ");
}

test("infer the language from distinct words across the song, not repeated chorus lines", () => {
  const chorus = Array(40).fill("Hey, hey, baby, yeah!");
  expect(
    lyricLanguage([...chorus, "Era un día bueno", "Y yo quiero bailar"]),
  ).toBe("es");
  expect(lyricLanguage(["Quan la nit cau a la terra", ...chorus])).toBe("ca");
  expect(lyricLanguage(["Hola, ¿cómo estás?"])).toBe("es");
  expect(lyricLanguage(["Hola món"])).toBe("ca");
  expect(lyricLanguage(["Mi amor"])).toBe("es");
  expect(lyricLanguage(["El meu amor"])).toBe("ca");
  expect(lyricLanguage(["T’estimo molt"])).toBe("ca");
  expect(lyricLanguage(["I’m still here with you"])).toBe("en");
  expect(lyricLanguage(["You and me", "Only you"])).toBe("en");
});

test("Japanese songs have no single Latin language, and unknown songs stay untouched", () => {
  for (const lines of [
    ["Hello world", "夢の中"],
    ["You are my world", "カタカナ"],
    ["I love you", "あいしてる"],
    ["I love you", "ｶﾀｶﾅ"],
    ["La la la", "Oh... oh..."],
    ["♪", "🎸", "", "123"],
    ["Je t'aime, mon amour"],
    ["O amor da minha vida"],
    ["Luz do meu coração"],
    ["Non so perché ti amo"],
    ["Ich liebe dich"],
    ["Звёздное небо"],
  ])
    expect(lyricLanguage(lines)).toBeUndefined();
  expect(katakanaSegments("La la la", undefined)).toEqual([
    { text: "La la la" },
  ]);
});

test("English refrains and words inside Japanese keep their original line positions", () => {
  const lines = [
    "星の夜",
    "I love you",
    "君と Happy Birthday",
    "[Music]",
    "Fly high!",
    "Kimi no na wa",
    "夜の空, hello!",
    "I love you",
    "♪",
    "あした",
  ];
  expect(katakanaPlan(lines)).toEqual({
    language: "en",
    lines: [
      "",
      lines[1],
      lines[2],
      "",
      lines[4],
      "",
      lines[6],
      lines[7],
      "",
      "",
    ],
  });
  expect(katakanaPlan(["星の夜", "さようなら", "♪"])).toBeUndefined();
  expect(katakanaPlan(["カタカナ", "Kimi no koe", "La la la"])).toBeUndefined();
  expect(katakanaPlan(["いつも", "Ｓｔａｙ ｗｉｔｈ ｍｅ"])?.lines[1]).toBe(
    "Ｓｔａｙ ｗｉｔｈ ｍｅ",
  );
  expect(readings("君と Happy Birthday", "en")).toBe("ハッピー バースデー");
  expect(readings("🎵君にLoveを、夜にＬＯＶＥを", "en")).toBe("ラブ ラブ");
  expect(readings("君にQzxwprltを 123", "en")).toBe("");
});

test("both dictionaries share offsets without renumbering a corrected kanji", () => {
  const raw = "🎵君とI'm here、東京！";
  const kana = katakanaSegments(raw, "en", englishKatakana);
  const native = [
    { text: "🎵" },
    { text: "君", reading: "きみ" },
    { text: "と" },
    { text: "I" },
    { text: "'" },
    { text: "m here、" },
    { text: "東京", reading: "とうきょう" },
    { text: "！" },
  ];
  const spans = readingSpans(native, kana);
  expect(spans.map((s) => raw.slice(s.start, s.start + s.text.length))).toEqual(
    ["君", "I'm", "here", "東京"],
  );
  expect(spans.map((s) => s.token)).toEqual([1, undefined, undefined, 6]);
  expect(readingSpans(native)).toEqual(
    spans.filter((s) => s.token !== undefined),
  );
  expect(readingSpans(undefined, kana)).toEqual(
    spans.filter((s) => s.token === undefined),
  );
});

test("singable Spanish digraphs, accents, soft consonants and silent letters", () => {
  expect(readings("Hola, ¿qué tal?", "es")).toBe("オラ ケ タル");
  expect(readings("¡Hasta mañana!", "es")).toBe("アスタ マニャーナ");
  expect(readings("Yo quiero cantar", "es")).toBe("ヨ キエロ カンタール");
  expect(readings("Guitarra, niño y lluvia", "es")).toBe(
    "ギターラ ニーニョ イ ジュビア",
  );
  expect(readings("Gracias, corazón", "es")).toBe("グラシアス コラソン");
  expect(readings("Noche, cielo, gente", "es")).toBe("ノチェ シエロ ヘンテ");
  expect(readings("MÉXICO   vergüenza", "es")).toBe("メヒコ ベルグエンサ");
});

test("Catalan apostrophes, consonants, stress and weak vowels", () => {
  expect(readings("Quan la nit cau a la terra", "ca")).toBe(
    "クアン ラ ニット カウ ア ラ テラ",
  );
  expect(readings("T’estimo, l'amor", "ca")).toBe("タスティム ラモ");
  expect(readings("anys, llum, caixa, cotxe", "ca")).toBe(
    "アニュス リュム カシャ コチャ",
  );
  expect(readings("la cançó que canto", "ca")).toBe("ラ カンソ カ カントゥ");
  expect(readings("casa, cantar, amb, boig", "ca")).toBe(
    "カザ カンタ アム ボッチ",
  );
  expect(readings("casa, cantar", "es")).toBe("カサ カンタール");
  const parts = katakanaSegments("col·legi, col·legi", "ca");
  expect(parts).toEqual([
    { text: "col·legi", reading: "クレジ" },
    { text: ", " },
    { text: "col·legi", reading: "クレジ" },
  ]);
});

test("use spoken English and keep unknown words, punctuation and spaces untouched", () => {
  expect(readings("I love you", "en")).toBe("アイ ラブ ユー");
  expect(readings("I’m here, don’t stop!", "en")).toBe(
    "アイム ヒア ドント ストップ",
  );
  expect(readings("’Cause I’m here", "en")).toBe("コーズ アイム ヒア");
  expect(katakanaSegments("You", "en")).toEqual([{ text: "You" }]);
  expect(katakanaSegments("Qzxwprlt\t42", "en", englishKatakana)).toEqual([
    { text: "Qzxwprlt\t42" },
  ]);
});

test("normalize only for pronunciation, even with punctuation and repeated words", () => {
  const line = "  “MAN\u0303ANA”\u00a0— ¡mañana!\t3kg, 100%,🎵\n";
  expect(katakanaSegments(line, "es")).toEqual([
    { text: "  “" },
    { text: "MAN\u0303ANA", reading: "マニャーナ" },
    { text: "”\u00a0— ¡" },
    { text: "mañana", reading: "マニャーナ" },
    { text: "!\t3kg, 100%,🎵\n" },
  ]);
  for (const text of ["", "!", "♪♪", " 🎸 123\u00a0", "a".repeat(80000)])
    expect(katakanaSegments(text, "es")).toEqual([{ text }]);
});

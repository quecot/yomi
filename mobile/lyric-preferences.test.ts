import { expect, test } from "bun:test";
import {
  lyricPreferenceRequest,
  mergeLyricPreferences,
  validLyricPreferences,
  type LyricPreferences,
} from "./src/lyric-preferences";

const target = "aB2".repeat(7) + "0";
const initial: LyricPreferences = { version: 0 };

test("only complete versioned states can replace cached preferences", () => {
  expect(validLyricPreferences(initial)).toBeTrue();
  expect(
    validLyricPreferences({ version: 7, offset: 0, choice: null }),
  ).toBeTrue();
  expect(
    validLyricPreferences({ version: 9, offset: 100, choice: 42 }),
  ).toBeTrue();
  for (const state of [
    null,
    [],
    {},
    { version: -1 },
    { version: 0.1 },
    { version: "1" },
    { version: 2 ** 53 },
    { version: 9, choice: 0 },
    { version: 8, offset: 50 },
    { version: 10, target },
  ])
    expect(validLyricPreferences(state)).toBeFalse();
});

test("preferences are scoped to Spotify tracks and reject unknown fields", () => {
  expect(lyricPreferenceRequest({ target })).toBeTrue();
  for (const bad of [
    null,
    {},
    [],
    { target: "" },
    { target: "234" },
    { target: target + "1" },
    { target: "#" + target.slice(1) },
    { target: "0".repeat(36) },
    { target: 42 },
    { target, edits: null },
    { target, imports: [] },
    { target, edits: "choice" },
    { target, version: 7 },
    { target, imports: { extra: true } },
    { target, edits: { constructor: 1 } },
    { target, edits: { offset: 0, choice: -1 } },
  ])
    expect(lyricPreferenceRequest(bad)).toBeFalse();
});

test("both edits and imports require 100 ms steps within ±30 seconds and valid LRCLIB IDs", () => {
  for (const kind of ["edits", "imports"]) {
    const valid = (changes: unknown) =>
      lyricPreferenceRequest({ target, [kind]: changes });
    for (const offset of [-30_000, -100, 0, 100, 30_000])
      expect(valid({ offset, choice: 1 })).toBeTrue();
    for (const offset of [
      -30_100,
      30_100,
      20,
      -80,
      0.1,
      NaN,
      Infinity,
      "100",
      null,
      false,
    ])
      expect(valid({ offset })).toBeFalse();
    for (const choice of [0, -1, 1.5, 2 ** 53, NaN, Infinity, "42", true, []])
      expect(valid({ choice })).toBeFalse();
    expect(valid({ choice: null })).toBe(kind === "edits");
  }
});

test("imports fill missing fields independently and edits win in the same request", () => {
  const a = mergeLyricPreferences(initial, { target, imports: { choice: 15 } });
  expect(a).toEqual({ version: 1, choice: 15 });
  const b = mergeLyricPreferences(a, {
    target,
    imports: { offset: -200, choice: 18 },
  });
  expect(b).toEqual({ version: 2, choice: 15, offset: -200 });
  const c = mergeLyricPreferences(b, { target, edits: { choice: 20 } });
  expect(c).toEqual({ version: 3, offset: -200, choice: 20 });
  expect(mergeLyricPreferences(c, { target, edits: { offset: -200 } })).toBe(c);
  expect(mergeLyricPreferences(c, { target })).toBe(c);
  expect(
    mergeLyricPreferences(initial, {
      target,
      imports: { offset: 100, choice: 8 },
      edits: { offset: 300, choice: null },
    }),
  ).toEqual({ version: 1, offset: 300, choice: null });
  expect(initial).toEqual({ version: 0 });
});

test("a reset survives late imports and a later explicit choice preserves the offset", () => {
  const reset = mergeLyricPreferences(initial, {
    target,
    edits: { offset: 0, choice: null },
  });
  expect(reset).toEqual({ version: 1, offset: 0, choice: null });
  expect(
    mergeLyricPreferences(reset, {
      target,
      imports: { offset: 700, choice: 13 },
    }),
  ).toBe(reset);
  const changed = mergeLyricPreferences(reset, {
    target,
    edits: { offset: -300 },
  });
  expect(changed).toEqual({ version: 2, offset: -300, choice: null });
  const selected = mergeLyricPreferences(changed, {
    target,
    edits: { choice: 24 },
  });
  expect(selected).toEqual({ version: 3, offset: -300, choice: 24 });
  expect(
    mergeLyricPreferences(selected, { target, edits: { choice: null } }),
  ).toEqual({ version: 4, offset: -300, choice: null });
});

test("display settings accept only booleans and the two effect modes", () => {
  const display = {
    target: "display",
    imports: { furigana: false, katakana: true, mode: "some" },
    edits: { effects: false, mode: "all" },
  };
  expect(lyricPreferenceRequest(display)).toBeTrue();
  expect(lyricPreferenceRequest({ target: "display" })).toBeTrue();
  expect(lyricPreferenceRequest({ target: "Display" })).toBeFalse();
  for (const changes of [
    { furigana: 1 },
    { katakana: "false" },
    { effects: null },
    { mode: false },
    { mode: "off" },
    { mode: "ALL" },
    { version: 2 },
    { choice: 1 },
    { choice: null },
    { offset: 0 },
    { offset: 100, effects: true },
  ]) {
    expect(
      lyricPreferenceRequest({ target: "display", edits: changes }),
    ).toBeFalse();
    expect(
      lyricPreferenceRequest({ target: "display", imports: changes }),
    ).toBeFalse();
  }
  const state = { version: 2, mode: "some", furigana: false };
  expect(validLyricPreferences(state)).toBeTrue();
  expect(validLyricPreferences(state, "display")).toBeTrue();
  expect(validLyricPreferences(state, target)).toBeFalse();
  expect(validLyricPreferences({ ...state, offset: 200 })).toBeFalse();
  expect(
    validLyricPreferences({ version: 1, choice: null }, "display"),
  ).toBeFalse();
  expect(validLyricPreferences(initial, "invalid")).toBeFalse();
  for (const changes of [
    { furigana: false },
    { katakana: true },
    { effects: true },
    { mode: "some" },
  ]) {
    expect(lyricPreferenceRequest({ target, edits: changes })).toBeFalse();
    expect(
      lyricPreferenceRequest({
        target,
        imports: changes,
        edits: { offset: 0 },
      }),
    ).toBeFalse();
  }
});

test("profile changes merge field by field and keep false values across imports", () => {
  const target = "display";
  const first = mergeLyricPreferences(initial, {
    target,
    imports: { furigana: true, effects: false, mode: "some" },
    edits: { furigana: false, mode: "all" },
  });
  expect(first).toEqual({
    version: 1,
    furigana: false,
    effects: false,
    mode: "all",
  });
  const imports = {
    furigana: true,
    katakana: true,
    effects: true,
    mode: "some",
  } as const;
  const second = mergeLyricPreferences(first, { target, imports });
  expect(second).toEqual({ ...first, version: 2, katakana: true });
  expect(mergeLyricPreferences(second, { target, imports })).toBe(second);
  expect(
    mergeLyricPreferences(second, { target, edits: { effects: false } }),
  ).toBe(second);
  expect(
    mergeLyricPreferences(second, {
      target,
      edits: { effects: true, katakana: false, mode: "some" },
    }),
  ).toEqual({
    version: 3,
    furigana: false,
    katakana: false,
    effects: true,
    mode: "some",
  });
});

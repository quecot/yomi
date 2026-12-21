import { expect, test } from "bun:test";
import {
  mergeReadings,
  readingRequest,
  validCorrection,
  type ReadingState,
} from "./src/reading-state";

const target = "x".repeat(22);
const first = JSON.stringify(["明日も明日", 0, "明日"]);
const second = JSON.stringify(["明日も明日", 2, "明日"]);

test("a recording can have multiple readings for the same word, with idempotent edits and resets", () => {
  const initial: ReadingState = { version: 0, values: {} };
  const a = mergeReadings(initial, { edits: { [first]: "あす" } });
  const b = mergeReadings(a, { edits: { [second]: "あした" } });
  expect(initial.values).toEqual({});
  expect(b.values).toEqual({ [first]: "あす", [second]: "あした" });
  expect(mergeReadings(b, { edits: { [first]: "あす" } })).toBe(b);
  const c = mergeReadings(b, { edits: { [first]: null } });
  expect(
    mergeReadings(c, { imports: { [first]: "あす", [second]: "あす" } }),
  ).toBe(c);
  expect(c.values).toEqual({ [first]: null, [second]: "あした" });
  expect(c.version).toBe(3);
});

test("reading packets accept real song IDs, bounded verse tokens, hiragana and explicit resets only", () => {
  const edits = { [first]: "あした", [second]: null };
  expect(readingRequest({ target, edits })).toBeTrue();
  expect(readingRequest({ target: "7432", imports: edits })).toBeTrue();
  expect(
    readingRequest({ target: "00000000-0000-4000-8000-000000000001" }),
  ).toBeTrue();
  for (const bad of [
    null,
    {},
    [],
    { target: "" },
    { target: "undefined" },
    { target, edits: [] },
    { target, imports: { constructor: "か" } },
    { target, edits: { [first]: "<script>" } },
  ])
    expect(readingRequest(bad)).toBeFalse();
  for (const key of [
    "__proto__",
    '["空",-1,"空"]',
    '["空",1,"空"]',
    '["空",0,"海"]',
    '["空",0,""]',
  ])
    expect(validCorrection(key, "そら")).toBeFalse();
  for (const value of ["", "あ".repeat(61), "東京", "abc", 1, ["あ"], {}])
    expect(validCorrection(first, value)).toBeFalse();
});

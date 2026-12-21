import type { Segment } from "../../src/readings";
import type { Corrections } from "./reading-state";
import type { Line } from "./timing";
import { createWordClock, type WordClock } from "./word-clock";

export function correctedReadings(
  rows: readonly Line[],
  native: Segment[][] | undefined,
  fixes: Corrections,
) {
  if (!native || !Object.keys(fixes).length) return native;
  return native.map((parts, i) =>
    parts.map((part, token) => {
      const value = fixes[JSON.stringify([rows[i]?.text, token, part.text])];
      return value ? { ...part, reading: value } : part;
    }),
  );
}

export function liveWordClock(
  rows: readonly Line[],
  readings?: Segment[][],
): WordClock {
  let current: WordClock | undefined;
  return (i, until) => (current ??= createWordClock(rows, readings))(i, until);
}

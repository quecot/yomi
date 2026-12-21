import type { Segment } from "../../src/readings";
import type { Corrections } from "./reading-state";
import type { Line } from "./timing";
import { createWordClock, type WordClock } from "./word-clock";

// Native worker output stays immutable. A remote reset or a local undo
// must restore the dictionary reading even if the text is unchanged.
export function correctedReadings(
  rows: readonly Line[], native: Segment[][] | undefined, fixes: Corrections,
) {
  if (!native || !Object.keys(fixes).length) return native;
  return native.map((parts, i) => parts.map((part, token) => {
    const value = fixes[JSON.stringify([rows[i]?.text, token, part.text])];
    return value ? { ...part, reading: value } : part;
  }));
}

// Recreate this function only when the lyrics, timestamps or Japanese
// readings change. All consumers share one lazily compiled word clock.
export function liveWordClock(rows: readonly Line[], readings?: Segment[][]): WordClock {
  let current: WordClock | undefined;
  return (i, until) => (current ??= createWordClock(rows, readings))(i, until);
}

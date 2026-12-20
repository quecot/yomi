import { lyricLanguage } from "../katakana";
import type { Line } from "../timing";
import { createWordClock } from "../word-clock";
import { variantCount } from "./catalog";
import { featuredCues } from "./featured";
import { wordCues, type Cue } from "./match";

export type EffectMode = "some" | "all";
export type IllustratedCue = Cue & { variant: number };

// Assign a variation to each occurrence, rather than each repaint. Seeking
// directly into a chorus gives it the same cast as playing it from the start.
export function sequence(
  rows: readonly Line[], duration: number, seed: number, mode: EffectMode = "all", title = "",
) {
  const texts = rows.map(row => row.text);
  const language = texts.some(t => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t))
    ? "ja" : texts.length > 1 ? lyricLanguage(texts) : undefined;
  const cursor = new Map<string, number>();
  const cache: IllustratedCue[][] = [];
  const clock = createWordClock(rows);
  const select = mode === "some" ? featuredCues(rows, duration, language, title, clock)
    : (i: number) => {
      const until = rows[i + 1]?.ms ?? duration;
      return wordCues(rows[i], until, language, clock(i, until).onset);
    };
  return (index: number) => {
    while (cache.length <= index && cache.length < rows.length) {
      const i = cache.length;
      const cues = select(i);
      cache.push(cues.map(cue => {
        const { id } = cue.effect;
        let n = cursor.get(id);
        if (n === undefined) {
          let hash = 0;
          for (const ch of id) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
          n = seed + hash;
        }
        cursor.set(id, n + 1);
        return { ...cue, variant: n % variantCount(cue.effect) };
      }));
    }
    return cache[index] ?? [];
  };
}

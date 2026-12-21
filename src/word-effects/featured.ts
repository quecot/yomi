import type { Line } from "../timing";
import { createWordClock } from "../word-clock";
import type { Language } from "./art/index.js";
import { findWords, timedCues, type Cue } from "./match";

const groups = [
  [
    "love",
    "heart",
    "memory",
    "lonely",
    "hope",
    "freedom",
    "destiny",
    "soul",
    "life",
    "world",
    "fear",
    "passion",
    "silence",
    "music",
    "dance",
    "voice",
    "cat",
    "dog",
    "bird",
    "flight",
    "city",
    "wind",
    "cloud",
    "night",
    "sky",
    "light",
    "shadow",
    "tree",
    "garden",
    "horizon",
    "eyes",
    "friend",
    "family",
    "secret",
    "road",
    "home",
    "like",
    "grandma",
  ],
  [
    "moon",
    "star",
    "ocean",
    "fire",
    "rain",
    "forest",
    "river",
    "island",
    "mountain",
    "beach",
    "rose",
    "wings",
    "angel",
    "journey",
    "kiss",
    "tears",
    "hug",
    "dream",
    "smile",
    "umbrella",
    "lantern",
    "balloon",
    "letter",
    "guitar",
    "piano",
    "violin",
    "dragon",
    "magic",
    "mother",
    "mermaid",
    "origami",
    "bell",
    "rocket",
    "boat",
    "footprints",
    "bridge",
  ],
  [
    "fireworks",
    "comet",
    "firefly",
    "rainbow",
    "sunset",
    "sunrise",
    "lightning",
    "storm",
    "snow",
    "bloom",
    "autumn",
    "spring",
    "summer",
    "winter",
    "train",
    "lighthouse",
    "festival",
    "butterfly",
    "whale",
    "brokenheart",
    "goodbye",
    "promise",
    "wish",
    "missyou",
    "wedding",
    "miracle",
  ],
];
const weights = new Map(
  groups.flatMap((ids, rank) => ids.map((id) => [id, rank] as const)),
);
const spacing = 7_000;
const repeat = 20_000;

const instrumentalSolo =
  /\b(?:guitar|violin|piano|bass|drum|sax(?:ophone)?|trumpet|flute|keyboard)\s+solo\s*(?:[)）]|$)/iu;

export function featuredCues(
  rows: readonly Line[],
  duration: number,
  language: Language | undefined,
  title: string,
  clock = createWordClock(rows),
) {
  const hint = (text: string) =>
    instrumentalSolo.test(text) ? "en" : language;
  const titleWords = new Set(
    findWords(title, hint(title)).map((hit) => hit.effect.id),
  );
  const rank = (cue: Cue) =>
    weights.get(cue.effect.id)! +
    (titleWords.has(cue.effect.id) ? groups.length : 0);
  const pending = new Map<number, Cue[]>();
  const last = new Map<string, number>();
  let next = 0;
  function candidates(i: number) {
    let cues = pending.get(i);
    if (!cues) {
      const until = rows[i + 1]?.ms ?? duration;
      cues = timedCues(
        rows[i],
        until,
        hint(rows[i].text),
        clock(i, until).onset,
      ).filter((cue) => weights.has(cue.effect.id));
      pending.set(i, cues);
    }
    return cues;
  }
  function eligible(cue: Cue) {
    return (
      cue.start >= next &&
      cue.start - (last.get(cue.effect.id) ?? -Infinity) >= repeat
    );
  }
  return (i: number): Cue[] => {
    const line = candidates(i);
    pending.delete(i);
    let chosen: Cue | undefined;
    for (const cue of line) {
      if (eligible(cue) && (!chosen || rank(cue) > rank(chosen))) chosen = cue;
    }
    if (!chosen) return [];
    const limit = chosen.start + spacing;
    const priority = rank(chosen);
    for (let j = i + 1; j < rows.length && rows[j].ms < limit; j++) {
      if (
        candidates(j).some(
          (cue) => cue.start < limit && eligible(cue) && rank(cue) > priority,
        )
      )
        return [];
    }
    next = limit;
    last.set(chosen.effect.id, chosen.start);
    return [chosen];
  };
}

import { hiragana } from "../../src/readings";
import { validMarks, type Line, type WordMark } from "./timing";

let splitter: Intl.Segmenter | undefined;

// Retain both sides of a gap. An end cue can come before the space and
// the next onset after it. The two timestamps must survive even if the
// translation between spellings removes that space entirely.
function boundaries(text: string) {
  const position = new Map<number, number>();
  const starts = new Map<number, number>();
  const ends = new Map<number, number>();
  let key = "";
  splitter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  for (const { index, segment } of splitter.segment(text)) {
    position.set(index, key.length);
    const spoken = hiragana(segment.normalize("NFKC").toLowerCase()).replace(
      /[\s\p{P}\p{S}]/gu,
      "",
    );
    if (!spoken) continue;
    starts.set(key.length, index);
    key += spoken;
    ends.set(key.length, index + segment.length);
  }
  position.set(text.length, key.length);
  return { key, position, starts, ends };
}

// LRC offsets refer to the untouched UTF-16 string. Do not transfer a
// boundary through a different word, a reading, or part of a grapheme.
export function remapMarks(source: Line, row: Line, lookup = boundaries): Line["marks"] {
  const marks = source.marks;
  if (!marks || !validMarks(marks, source.ms, source.text.length)) return;
  const delta = row.ms - source.ms;
  if (source.text.trim() === row.text.trim()) {
    const shift =
      row.text.length -
      row.text.trimStart().length -
      (source.text.length - source.text.trimStart().length);
    return marks.map((m) => ({
      at: Math.max(0, Math.min(row.text.length, m.at + shift)),
      ms: m.ms + delta,
    }));
  }
  if (typeof Intl.Segmenter !== "function") return;
  const from = lookup(source.text);
  const to = lookup(row.text);
  if (!from.key || from.key !== to.key) return;
  const mapped: WordMark[] = [];
  for (const mark of marks) {
    const pos = from.position.get(mark.at);
    if (pos === undefined) return;
    const at =
      pos === from.key.length
        ? row.text.trimEnd().length
        : from.starts.get(pos) === mark.at || !pos
          ? to.starts.get(pos)
          : to.ends.get(pos);
    if (at === undefined) return;
    mapped.push({ at, ms: mark.ms + delta });
  }
  return mapped;
}

// Each layout owns its cache. Do not retain the lyrics across songs.
export function createMarkRemapper() {
  const cache = new Map<string, ReturnType<typeof boundaries>>();
  function lookup(text: string) {
    let item = cache.get(text);
    if (!item) {
      item = boundaries(text);
      cache.set(text, item);
    }
    return item;
  }
  return (source: Line, row: Line) => remapMarks(source, row, lookup);
}

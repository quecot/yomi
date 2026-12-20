import { validMarks, type Line } from "./timing";

// Indices always refer to the original lyric rows. Never insert a synthetic
// line into the data used by furigana, tap-to-seek and the lyric editor.
export type Rest = {
  start: number;
  end: number;
  next: number; // rows.length for a marked instrumental ending
  marker: number; // -1 if no timestamped rest was supplied
};

export function isRestMarker(text: string) {
  const value = text.normalize("NFKC").trim();
  return (
    !value ||
    /^[\s♩♪♫♬🎵🎶🎼\uFE0F]+$/u.test(value) ||
    /^[[(【]\s*(?:instrumental|music|música|interlude|interludio|間奏|前奏|後奏)\s*[\])】]$/iu.test(
      value,
    )
  );
}

// LRC generally supplies starts, not ends. Give long phrases enough time to
// finish, including Japanese lyrics where a single kanji may take several beats.
function phraseTime(text: string) {
  let ms = 900;
  for (const char of text) {
    if (/\p{Script=Han}/u.test(char)) ms += 480;
    else if (/[\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(char))
      ms += 300;
    else if (/[\p{L}\p{N}]/u.test(char)) ms += 150;
  }
  return ms;
}

export function planRests(
  rows: readonly Line[],
  duration: number,
  estimated = false,
  anchors: readonly Line[] = [],
): Rest[] {
  if (!Number.isFinite(duration) || duration <= 0) return [];
  // A pasted caption can split into several verses. Only the original
  // timestamped verse is an anchor, even when another line has the same text.
  const key = (line: Line) => line.ms + ":" + line.text;
  const fixed = estimated ? new Set(anchors.map(key)) : undefined;
  const measured = (i: number) => !fixed || fixed.has(key(rows[i]));
  const vocals: number[] = [];
  const gaps: number[] = [];
  for (const [i, row] of rows.entries()) {
    if (!Number.isFinite(row.ms) || (i && row.ms < rows[i - 1].ms)) return [];
    if (isRestMarker(row.text)) continue;
    if (
      i &&
      vocals.at(-1) === i - 1 &&
      row.ms < duration &&
      measured(i - 1) &&
      measured(i)
    ) {
      const gap = row.ms - rows[i - 1].ms;
      if (gap >= 500) gaps.push(gap);
    }
    vocals.push(i);
  }
  if (!vocals.length) return [];
  // A slow song can regularly have ten seconds between sung lines. Use
  // the lower median so one long interlude cannot skew a short sample.
  gaps.sort((a, b) => a - b);
  const cadence = gaps.length < 2 ? 6000 : gaps[(gaps.length - 1) >> 1];
  const rests: Rest[] = [];
  for (let i = 0; i <= vocals.length; i++) {
    const prev = vocals[i - 1] ?? -1;
    const next = vocals[i] ?? rows.length;
    const end = rows[next]?.ms ?? duration;
    if (end <= 0 || end > duration) continue;
    // Coalesce repeated blank cues. A simultaneous translation or blank
    // cannot establish that the singer stopped at the start of the line.
    let marker = prev + 1;
    while (prev >= 0 && marker < next && rows[marker].ms === rows[prev].ms)
      marker++;
    if (marker === next || rows[marker].ms >= end) marker = -1;
    let start = 0;
    if (marker >= 0) {
      if (prev >= 0) start = Math.max(0, rows[marker].ms);
    } else {
      // An intro needs just the first onset. A gap between verses
      // needs both onsets. Explicit silence markers always take priority.
      if (
        next === rows.length ||
        !measured(next) ||
        (prev >= 0 && !measured(prev))
      )
        continue;
      if (prev >= 0) {
        const { ms, text, marks } = rows[prev];
        const gap = end - ms;
        if (gap < Math.max(10000, 2 * cadence)) continue;
        const hold = Math.max(5000, cadence, phraseTime(text));
        start = Math.max(0, ms + hold);
        // An enhanced LRC can end with a release or just the onset of
        // the final word. Allow time for any text still left to sing.
        if (marks && validMarks(marks, ms, text.length, end)) {
          const last = marks[marks.length - 1];
          const tail = text.slice(last.at);
          const remaining = /[\p{L}\p{N}]/u.test(tail) ? phraseTime(tail) : 0;
          start = Math.max(start, last.ms + remaining);
        }
        if (end - start < 5000) continue;
      }
    }
    if (end - start >= 3500) rests.push({ start, end, next, marker });
  }
  return rests;
}

// Half-open intervals hand back the highlight exactly on the next lyric.
export function restAt(rests: readonly Rest[], ms: number) {
  let lo = 0,
    hi = rests.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (rests[mid].end <= ms) lo = mid + 1;
    else hi = mid;
  }
  const rest = rests[lo];
  return rest && rest.start <= ms ? rest : undefined;
}

export function restProgress(rest: Rest, ms: number) {
  return Math.max(0, Math.min(1, (ms - rest.start) / (rest.end - rest.start)));
}

// UTF-16 offsets in the untouched verse, before trimming or adding readings.
export type WordMark = { at: number; ms: number };
// Only a missing line start is estimated here. Word estimates live in the
// animation layer and are never exported as timestamps.
export type Line = { ms: number; text: string; marks?: WordMark[]; estimated?: boolean };
export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
};
export type Timing = {
  duration: number;
  starts: number[];
  rests: number[];
  matched?: number;
  // Indices in starts, before rest markers or repeated lines are inserted.
  unmatched?: number[];
  provider?: "audio" | "lrc";
  reprises?: { index: number; ms: number }[];
  words?: { ms: number; marks: WordMark[] }[];
};
export type Lyrics = Track & {
  instrumental?: boolean;
  synced?: string;
  plain?: string;
  timing?: Timing;
};
export type Song = Track & {
  image: string;
  imageLarge?: string;
  at: number;
  playing: boolean;
  position: number;
};
const milliseconds = (minutes: string, seconds: string, fraction = "") =>
  (Number(minutes) * 60 + Number(seconds)) * 1000 +
  Number(fraction.slice(0, 3).padEnd(3, "0"));

export function validMarks(
  marks: WordMark[],
  start: number,
  length: number,
  end = Infinity,
) {
  return (
    Array.isArray(marks) &&
    marks.length > 0 &&
    marks.length <= 512 &&
    marks.every(
      (m, i) =>
        m &&
        Number.isSafeInteger(m.at) &&
        Number.isSafeInteger(m.ms) &&
        m.at >= 0 &&
        m.at <= length &&
        m.ms >= start &&
        m.ms <= end &&
        (!i || (m.at >= marks[i - 1].at && m.ms > marks[i - 1].ms)),
    )
  );
}

export function parseLrc(raw: string) {
  const lines: Line[] = [];
  const offset = Number(raw.match(/\[offset:\s*([+-]?\d+)\s*\]/i)?.[1] || 0);
  for (const row of raw.split(/\r?\n/)) {
    const tags = /\[(\d{1,3}):([0-5]\d)(?:[.:](\d{1,3}))?\]/g;
    const times = Array.from(
      row.matchAll(tags),
      (m) => milliseconds(m[1], m[2], m[3]) - offset,
    );
    if (!times.length) continue;
    const marks: WordMark[] = [];
    let removed = 0;
    const untagged = row.replace(tags, "");
    let lastTag = 0;
    const text = untagged.replace(
      /<(\d{1,3}):([0-5]\d)(?:[.:](\d+))?>/g,
      (token, min, sec, frac, pos) => {
        const at = pos - removed;
        removed += token.length;
        const ms = milliseconds(min, sec, frac) - offset;
        const prev = marks.at(-1);
        if (prev?.ms === ms && !untagged.slice(lastTag, pos).trim())
          prev.at = at;
        else marks.push({ at, ms });
        lastTag = pos + token.length;
        return "";
      },
    );
    const enhanced = validMarks(marks, times[0], text.length);
    for (const ms of times) {
      const line: Line = { ms, text };
      if (enhanced)
        line.marks = marks.map((m) => ({ at: m.at, ms: m.ms + ms - times[0] }));
      lines.push(line);
    }
  }
  return lines.sort((a, b) => a.ms - b.ms);
}
export function active(lines: readonly { ms: number }[], ms: number) {
  let low = 0,
    high = lines.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (lines[mid].ms <= ms) low = mid + 1;
    else high = mid;
  }
  return low - 1;
}
export function sample(
  song: Song,
  serverTime: number,
  rtt: number,
  processing = 0,
) {
  return Math.min(
    song.duration,
    song.position +
      (song.playing
        ? Math.max(0, serverTime - song.at) +
          Math.min(800, Math.max(0, rtt - processing) / 2)
        : 0),
  );
}
export function simpleTitle(text: string) {
  return text
    .replace(
      /\s*[-–(（[]\s*(?:feat\.?|ft\.?|remaster(?:ed)?|\d{4} remaster|single version|album version|prod\.).*$/i,
      "",
    )
    .trim();
}
const normalizedName = (s: string) =>
  (s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, "");
const norm = (s: string) => normalizedName(simpleTitle(s || ""));
// Only explicit version labels count. A word in a song title isn't evidence.
export function instrumentalVersion(title: string) {
  return /(?:[([【]|\s[-–—~〜])\s*(?:instrumental|off[ -]?vocal|インストゥルメンタル|(?:オリジナル[・-]?)?カラオケ)(?:\s*(?:ver\.?|version))?\s*[)\]】\-–—~〜]?\s*$/i.test(
    title.normalize("NFKC"),
  );
}
export function instrumentalMatch(song: Track, results: Lyrics[]) {
  // Don't simplify version names when deciding to hide lyrics.
  const title = normalizedName(song.title);
  const artist = normalizedName(song.artist);
  if (!title || !artist) return false;
  return results.some(
    (x) =>
      x.instrumental === true &&
      !x.plain?.trim() &&
      !x.synced?.trim() &&
      normalizedName(x.title) === title &&
      normalizedName(x.artist) === artist &&
      (!song.album ||
        !x.album ||
        normalizedName(x.album) === normalizedName(song.album)) &&
      song.duration > 0 &&
      x.duration > 0 &&
      Math.abs(song.duration - x.duration) <= 2000,
  );
}
function wordTimedLines(lrc: string, duration: number) {
  if (!/<\d{1,3}:[0-5]\d/.test(lrc)) return 0;
  const rows = parseLrc(lrc);
  let count = 0;
  for (const [i, { ms, text, marks }] of rows.entries()) {
    const until = Math.min(rows[i + 1]?.ms ?? duration, duration);
    if (!marks || ms < 0 || !validMarks(marks, ms, text.length, until))
      continue;
    // A line onset, final hold or punctuation alone cannot animate a word.
    if (
      marks.some(
        (m) =>
          m.ms > ms &&
          m.ms < until &&
          /[\p{L}\p{N}]/u.test(text.slice(0, m.at)) &&
          /[\p{L}\p{N}]/u.test(text.slice(m.at)),
      )
    )
      count++;
  }
  return count;
}
export function bestMatch(song: Track, results: Lyrics[]) {
  function score(x: Lyrics) {
    return (
      (x.synced ? 20 : 0) +
      (norm(song.album) === norm(x.album) ? 4 : 0) -
      Math.abs(song.duration - x.duration) / 1000
    );
  }
  const ranked = results
    .filter(
      (x) =>
        !x.instrumental &&
        (x.synced?.trim() || x.plain?.trim()) &&
        norm(x.title) === norm(song.title) &&
        norm(x.artist) === norm(song.artist) &&
        Math.abs(song.duration - x.duration) <= 4000,
    )
    .sort((a, b) => score(b) - score(a));
  const first = ranked[0];
  if (!first?.synced || ranked.length < 2) return first;
  // Only break a top tie within the same recording. Keep version labels
  // here, and never parse a lyric inside the sort comparator.
  const top = score(first);
  const seen = new Set([first.synced]);
  let best = first,
    coverage: number | undefined;
  for (const item of ranked.slice(1)) {
    if (score(item) !== top) break;
    if (
      !item.synced ||
      seen.has(item.synced) ||
      item.duration !== first.duration ||
      normalizedName(item.title) !== normalizedName(first.title) ||
      normalizedName(item.artist) !== normalizedName(first.artist) ||
      normalizedName(item.album) !== normalizedName(first.album)
    )
      continue;
    seen.add(item.synced);
    coverage ??= wordTimedLines(first.synced, song.duration);
    const marked = wordTimedLines(item.synced, song.duration);
    if (marked > coverage) {
      best = item;
      coverage = marked;
    }
  }
  return best;
}
export function formatTime(ms: number) {
  const seconds = Math.floor(Math.max(ms, 0) / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

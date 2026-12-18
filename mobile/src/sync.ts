import {
  parseLrc,
  simpleTitle,
  validMarks,
  type Line,
  type Lyrics,
  type Timing,
} from "./timing";
import { hiragana } from "../../src/readings";

export type Plan = { rows: Line[]; matched: number; estimated: boolean };
type Context = {
  title?: string;
  artist?: string;
  timing?: Timing;
  readings?: string[];
  referenceReadings?: string[];
};
const clean = (s: string) =>
  hiragana(s.normalize("NFKC").toLowerCase()).replace(/[\s\p{P}\p{S}]/gu, "");
const timestamp = /\[\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?\]/;
const tag = /^\[(ar|ti|al|by|offset|length|re|ve):.*\]$/i;
const credit =
  /^(?:作[詞詩曲]|編曲|歌(?:手|唱)?|唄|詞|曲|歌詞|アーティスト|lyrics(?: by)?|music(?: by)?|artist|composer|written by|vocals?)\s*[:：]/i;

export function originalText(data: Lyrics, source: string) {
  // Older estimates have a generated LRC next to the user's original.
  return (
    (source === "Estimada" && data.plain) || data.synced || data.plain || ""
  );
}
export function stamp(ms: number) {
  const n = Math.max(0, Math.round(ms));
  return (
    "[" +
    String(Math.floor(n / 60000)).padStart(2, "0") +
    ":" +
    String(Math.floor(n / 1000) % 60).padStart(2, "0") +
    "." +
    String(n % 1000).padStart(3, "0") +
    "]"
  );
}
export function encode(rows: Line[]) {
  return rows
    .map(({ ms, text, marks }) => {
      let result = stamp(ms),
        pos = 0;
      for (const m of marks ?? []) {
        result += text.slice(pos, m.at) + "<" + stamp(m.ms).slice(1, -1) + ">";
        pos = m.at;
      }
      return result + text.slice(pos);
    })
    .join("\n");
}

// Strip only untimed credits at the edges, never the stored text or a timed verse.
function verses(raw: string, context: Context) {
  const lines = raw
    .split(/\r?\n/)
    .map((text, index) => ({ text, index }))
    .filter(({ text }) => text.trim() && !tag.test(text.trim()));
  const untimed = (i: number) => !timestamp.test(lines[i].text);
  let lo = 0,
    hi = lines.length;
  while (lo < hi && untimed(lo) && credit.test(lines[lo].text.trim())) lo++;
  while (hi > lo && untimed(hi - 1) && credit.test(lines[hi - 1].text.trim()))
    hi--;
  if (hi - lo > 2 && untimed(lo) && untimed(lo + 1)) {
    const title = clean(lines[lo].text);
    const footer = lines[hi - 1].text.trim();
    const bookends =
      /^[<〈《「『【].+[>〉》」』】]$/u.test(footer) &&
      clean(footer) === title &&
      untimed(hi - 1);
    const by = lines[lo + 1].text.trim();
    const artist = clean(context.artist || "");
    if (
      title &&
      (bookends || title === clean(simpleTitle(context.title || ""))) &&
      ((artist && clean(by) === artist) ||
        /^[（(].+[)）]$/.test(by) ||
        credit.test(by))
    ) {
      lo += 2;
      if (bookends) hi--;
    }
  }
  return hi > lo ? lines.slice(lo, hi) : lines;
}

export function validTiming(t: Timing, count: number, duration: number) {
  if (
    !t ||
    !Number.isSafeInteger(duration) ||
    t.duration !== duration ||
    !Array.isArray(t.starts) ||
    !Array.isArray(t.rests) ||
    !count ||
    t.starts.length !== count ||
    t.rests.length > count
  )
    return false;
  const ordered = (list: number[]) =>
    list.every(
      (ms, i) =>
        Number.isSafeInteger(ms) &&
        ms >= 0 &&
        ms < duration &&
        (!i || list[i - 1] < ms),
    );
  if (!ordered(t.starts) || !ordered(t.rests)) return false;
  if (
    t.matched !== undefined &&
    (!Number.isInteger(t.matched) || t.matched < 0 || t.matched > count)
  )
    return false;
  const repeats = t.reprises ?? [];
  if (
    !Array.isArray(repeats) ||
    repeats.length > count ||
    !repeats.every(
      (r) =>
        r &&
        Number.isInteger(r.index) &&
        r.index >= 0 &&
        r.index < count &&
        r.ms > t.starts[r.index],
    ) ||
    !ordered(repeats.map((r) => r.ms))
  )
    return false;
  const starts = new Set([...t.starts, ...repeats.map((r) => r.ms)]);
  if (starts.size !== count + repeats.length) return false;
  if (
    t.words !== undefined &&
    (!Array.isArray(t.words) ||
      t.words.length > starts.size ||
      t.words.some(
        (row) =>
          !row ||
          !starts.has(row.ms) ||
          !validMarks(row.marks, row.ms, 600, duration),
      ) ||
      !ordered(t.words.map((row) => row.ms)))
  )
    return false;
  return t.rests.every((ms) => ms > t.starts[0] && !starts.has(ms));
}

// Ordered matches keep repetitions separate. A verse can span up to three
// adjacent lines on either side. Only the beginning of a group is measured.
function match(text: string[], ref: Line[], context: Context) {
  const points = new Map<number, number>();
  const n = text.length,
    m = ref.length;
  if (!n || !m || n * m > 180000) return points;
  const a = text.map(clean),
    b = ref.map((l) => clean(l.text));
  const phonetic =
    context.readings?.length === n && context.referenceReadings?.length === m;
  const pa = phonetic ? context.readings!.map(clean) : [];
  const pb = phonetic ? context.referenceReadings!.map(clean) : [];
  const groups = (lines: string[]) =>
    lines.map((v, i) => {
      if (!v || v.length > 500) return [];
      const result = [v];
      for (let j = i + 1; j < i + 3 && lines[j] && lines[j].length <= 500; j++)
        result.push(result.at(-1)! + lines[j]);
      return result;
    });
  const left = groups(a),
    right = groups(b),
    soundsA = groups(pa),
    soundsB = groups(pb);
  const spans = [
    [1, 1],
    [1, 2],
    [2, 1],
    [1, 3],
    [3, 1],
  ];
  const width = m + 1;
  const scores = new Uint32Array((n + 1) * width);
  const step = new Uint8Array(scores.length);
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) {
      const at = i * width + j;
      const down = scores[at + width],
        across = scores[at + 1];
      scores[at] = Math.max(down, across);
      step[at] = down > across ? 1 : 2;
      for (let k = 0; k < spans.length; k++) {
        const [x, y] = spans[k];
        const str = left[i][x - 1];
        if (!str || !right[j][y - 1]) continue;
        const exact = str === right[j][y - 1];
        if (
          !exact &&
          !(
            phonetic &&
            soundsA[i][x - 1]?.length >= 3 &&
            soundsA[i][x - 1] === soundsB[j][y - 1]
          )
        )
          continue;
        const score =
          scores[(i + x) * width + j + y] + str.length * 4 + (exact ? 2 : 1);
        if (score >= scores[at]) {
          scores[at] = score;
          step[at] = k + 3;
        }
      }
    }
  let covered = 0,
    referenceCovered = 0;
  for (let i = 0, j = 0; i < n && j < m; ) {
    const action = step[i * width + j];
    if (action === 1) i++;
    else if (action === 2) j++;
    else {
      const [x, y] = spans[action - 3];
      points.set(i, ref[j].ms);
      covered += x;
      referenceCovered += y;
      i += x;
      j += y;
    }
  }
  if (
    covered < n * 0.55 ||
    referenceCovered < m * 0.55 ||
    points.size < Math.min(2, n, m)
  )
    points.clear();
  return points;
}

export function referenceLines(reference: string, duration: number) {
  return parseLrc(reference).filter(
    (l) => clean(l.text) && l.ms >= 0 && l.ms < duration,
  );
}

function weight(text: string) {
  // Count Japanese morae, including long vowels and small っ. Contracted
  // sounds like きょ take a single beat. Unread kanji get a rough fallback.
  const normalized = clean(text);
  if (/[\p{Script=Han}\p{Script=Hiragana}ー]/u.test(normalized)) {
    const beats = normalized
      .replace(/[ゃゅょぁぃぅぇぉゎ]/g, "")
      .replace(/\p{Script=Han}/gu, "..").length;
    return Math.pow(Math.min(48, Math.max(3, beats)), 0.68);
  }
  return Math.sqrt(Math.max(4, Math.min(45, Array.from(text.trim()).length)));
}

export function plan(
  raw: string,
  duration: number,
  reference = "",
  context: Context = {},
): Plan {
  const source = verses(raw, context);
  const original = parseLrc(raw);
  if (original.length && source.every((s) => timestamp.test(s.text)))
    return { rows: original, matched: original.length, estimated: false };
  const tagged = source.map((s) =>
    timestamp.test(s.text) ? parseLrc(s.text)[0] : undefined,
  );
  const text = source.map((s, i) => tagged[i]?.text ?? s.text);
  const timing = context.timing;
  if (
    !original.length &&
    timing &&
    validTiming(timing, text.length, duration)
  ) {
    const rows: Line[] = text.map((text, i) => ({
      text,
      ms: timing.starts[i],
    }));
    for (const ms of timing.rests) rows.push({ text: "", ms });
    for (const repeat of timing.reprises ?? [])
      rows.push({ text: text[repeat.index], ms: repeat.ms });
    rows.sort((a, b) => a.ms - b.ms);
    if (timing.words?.length) {
      const words = new Map(timing.words.map((row) => [row.ms, row.marks]));
      for (const [i, row] of rows.entries()) {
        const marks = words.get(row.ms);
        if (
          marks &&
          validMarks(
            marks,
            row.ms,
            row.text.length,
            rows[i + 1]?.ms ?? duration,
          )
        )
          row.marks = marks;
      }
    }
    const matched = timing.matched ?? text.length;
    return { rows, matched, estimated: matched < text.length };
  }
  const ref = original.length ? [] : referenceLines(reference, duration);
  const known = original.length
    ? new Map<number, number>()
    : match(text, ref, context);
  const offset = Number(raw.match(/\[offset:\s*([+-]?\d+)\s*\]/i)?.[1] || 0);
  let previous = -1;
  for (const [i, s] of tagged.entries()) {
    if (!s) continue;
    const ms = Math.max(0, s.ms - offset);
    if (ms > previous && ms < duration) {
      known.set(i, ms);
      previous = ms;
    }
  }
  const rows: Line[] = text.map((text) => ({ text, ms: 0 }));
  const intro = Math.min(9000, duration * 0.06),
    end = duration - Math.min(6000, duration * 0.035);
  const weights = text.map((t, i) => weight(context.readings?.[i] || t));
  const average =
    weights.reduce((sum, x) => sum + x, 0) / Math.max(1, weights.length);
  // Leave some breathing room between stanzas, unless blank lines are
  // merely the formatting of every single line.
  const gaps = source.map((s, i) =>
    Math.min(2, (source[i + 1]?.index ?? s.index + 1) - s.index - 1),
  );
  if (gaps.filter(Boolean).length < source.length * 0.5)
    for (let i = 0; i < weights.length; i++)
      weights[i] += gaps[i] * average * 0.85;
  let from = 0,
    start = intro;
  for (let i = 0; i <= rows.length; i++) {
    if (!known.has(i) && i !== rows.length) continue;
    const stop = known.get(i) ?? Math.max(start + 1, end);
    if (from === 0 && !known.has(0)) start = Math.min(start, stop / (i + 1));
    const total = weights.slice(from, i).reduce((s, n) => s + n, 0);
    let sum = 0;
    for (let k = from; k < i; k++) {
      rows[k].ms = Math.round(start + ((stop - start) * sum) / total);
      sum += weights[k];
    }
    from = i;
    start = stop;
  }
  // A reference can time a group of lines. Use its internal boundaries
  // only when the written verse itself agrees, including punctuation.
  const marked = new Map(ref.filter((l) => l.marks).map((l) => [l.ms, l]));
  for (const [i, ms] of known) {
    const row = rows[i],
      source = tagged[i] ?? marked.get(ms);
    if (!source?.marks || source.text.trim() !== row.text.trim()) continue;
    const shift =
      row.text.length -
      row.text.trimStart().length -
      (source.text.length - source.text.trimStart().length);
    const marks = source.marks.map((m) => ({
      at: Math.max(0, Math.min(row.text.length, m.at + shift)),
      ms: m.ms + row.ms - source.ms,
    }));
    if (validMarks(marks, row.ms, row.text.length, rows[i + 1]?.ms ?? duration))
      row.marks = marks;
  }
  return { rows, matched: known.size, estimated: known.size !== text.length };
}

import { createMarkRemapper } from "./remap-marks";
import { validMarks, type Line, type WordMark } from "./timing";

interface Phrase {
  key: string;
  total: number;
  pauses: number[];
  units: { at: number; end: number; beat: number; before: number }[];
}

const continuation = /^[ーっッぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/u;
let splitter: Intl.Segmenter | undefined;

export function graphemeStarts(text: string) {
  splitter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return new Set(Array.from(splitter.segment(text), (s) => s.index));
}

function indexBy<K>(groups: Map<K, number[]>, key: K, row: number) {
  const group = groups.get(key);
  if (group) group.push(row);
  else groups.set(key, [row]);
}

// A start and an end alone can never supply two distinct inner onsets.
function hasInnerCues(row: Line, marks: readonly WordMark[]) {
  let first = -1;
  for (const { at } of marks) {
    if (at <= 0 || at >= row.text.length) continue;
    if (first >= 0 && at > first) return true;
    first = at;
  }
  return false;
}

// Only measured boundaries can corroborate the pace of a repeated phrase.
// Keep all indexes and grapheme maps local to the current lyrics.
export function indexRefrains(
  rows: readonly Line[],
  parts: readonly Phrase[],
  lengths: readonly number[],
  rates: readonly number[],
) {
  const keys = parts.map((part) => part.key);
  const donors = new Map<string, number[]>();
  const patterns = new Map<number, number[]>();
  const words: string[][] = [];
  const remap = createMarkRemapper();
  for (const [i, row] of rows.entries()) {
    const marks = row.marks;
    if (
      !keys[i] ||
      !marks ||
      lengths[i] <= 650 ||
      rows[i - 1]?.ms === row.ms ||
      !validMarks(marks, row.ms, row.text.length, rows[i + 1]?.ms) ||
      !hasInnerCues(row, marks)
    )
      continue;
    indexBy(donors, keys[i], i);
    indexBy(patterns, Math.round(parts[i].total * 100), i);
  }

  const pairs = new Map<string, number[]>();
  for (let j = 0; j + 2 < rows.length; j++) {
    if (
      !keys[j] ||
      !keys[j + 1] ||
      rows[j - 1]?.ms === rows[j].ms ||
      rows[j].marks ||
      rows[j + 1].marks ||
      parts[j].units.length < 2 ||
      parts[j + 1].units.length < 2 ||
      lengths[j] + lengths[j + 1] < 3800 ||
      lengths[j] < 650 ||
      lengths[j + 1] < 650 ||
      lengths[j] > 4000 ||
      lengths[j + 1] > 4000 ||
      Math.min(rates[j], rates[j + 1]) < 90 ||
      Math.max(rates[j], rates[j + 1]) > 470
    )
      continue;
    const key = keys[j] + " " + keys[j + 1];
    indexBy(pairs, key, j);
  }

  function comparable(a: number, b: number) {
    return (
      lengths[a] >= 650 &&
      lengths[b] >= 650 &&
      rows[a - 1]?.ms !== rows[a].ms &&
      rows[b - 1]?.ms !== rows[b].ms &&
      !!keys[a] &&
      !!keys[b] &&
      Math.abs(lengths[a] - lengths[b]) <= 180
    );
  }

  // Pathological imports can repeat the same line thousands of times.
  // Avoid a quadratic search on the UI thread. Use all ordinary groups,
  // and fall back to the local rhythm when the evidence is too extensive.
  if (rows.length > 512) {
    const targets = rows.filter((row) => !row.marks && !row.estimated).length;
    const limit = Math.max(32, Math.floor(65_536 / Math.max(targets, 1)));
    function bound<K>(groups: Map<K, number[]>) {
      for (const [key, group] of groups) if (group.length > limit) groups.delete(key);
    }
    bound(patterns);
    bound(pairs);
    // Keep exact repetitions sampled across the whole track, including
    // both ends. An uncorroborated candidate still cannot supply timing.
    for (const [key, group] of donors)
      if (group.length > limit)
        donors.set(
          key,
          Array.from(
            { length: limit },
            (_, i) => group[Math.round((i * (group.length - 1)) / (limit - 1))],
          ),
        );
  }

  // A repeat with a longer instrumental tail can use the same sung offsets
  // when the preceding line and the time between entrances agree.
  function reprise(index: number, until: number) {
    const samples = donors.get(keys[index]);
    const { units } = parts[index];
    const target = rows[index];
    const { text, ms, marks } = target;
    const d = until - ms;
    if (
      marks !== undefined ||
      !samples ||
      units.length < 2 ||
      rows[index + 1]?.ms !== until ||
      d < 650 ||
      typeof Intl.Segmenter !== "function"
    )
      return;

    const first = units[0].at,
      last = units.at(-1)!.end;
    splitter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
    const starts = new Set<number>();
    for (const { segment, index: at } of splitter.segment(text))
      if (
        at > first &&
        at < last &&
        /^[\p{L}\p{N}]/u.test(segment) &&
        !continuation.test(segment) &&
        !/[’'ʼ·]/u.test(text[at - 1])
      )
        starts.add(at);

    function difference(a: number, b: number) {
      return comparable(a, b) && keys[a] === keys[b] ? Math.abs(lengths[a] - lengths[b]) : Infinity;
    }
    let best: { starts: WordMark[]; timeline: WordMark[] } | undefined;
    let distance = Infinity;
    for (const j of samples) {
      const length = lengths[j],
        delta = Math.abs(length - d);
      const tight = d >= 800 && d <= 8000 && delta <= Math.min(160, d * 0.03);
      const close = delta <= Math.min(180, Math.min(length, d) * 0.1);
      if (tight && delta >= distance) continue;
      const lead = difference(index - 1, j - 1);
      const supported =
        Number.isFinite(lead) || (close && Number.isFinite(difference(index + 1, j + 1)));
      if (!tight && !supported) continue;
      // The length match ranks first, then adjacent lyrics. Prune before
      // remapping graphemes, especially for songs with many repeated chants.
      const fallback = close ? 180 + delta : 360 + lead;
      if (!tight && fallback >= distance) continue;
      const source = rows[j];
      if (!source.marks) continue;
      const mapped = remap(source, target);
      if (
        !mapped ||
        mapped.some(
          (m, k) =>
            (m.at <= first && m.ms - ms > 120) ||
            (!close && (m.ms > until || (starts.has(m.at) && m.ms > until - 180))) ||
            mapped[k + 2]?.at === m.at,
        )
      )
        continue;
      // Scale only equivalent intervals. Never stretch words across a break.
      const cues: WordMark[] = [];
      let stops: WordMark[] | undefined;
      for (const [k, m] of mapped.entries()) {
        // After a rest only the second timestamp at one index is an onset.
        if (mapped[k + 1]?.at === m.at || !starts.has(m.at)) continue;
        // Removed punctuation can move a closing cue onto the next word.
        if (!/^[\p{L}\p{N}]/u.test(source.text.slice(source.marks[k].at))) continue;
        const time = close ? ms + Math.round(((m.ms - ms) * d) / length) : m.ms;
        const previous = cues.at(-1)?.ms ?? ms;
        if (time - previous < 180 || until - time < 180) continue;
        // Keep a measured gap only when both timestamps share the offset
        // in the source too. Punctuation removal can collapse two offsets.
        const prior = mapped[k - 1];
        if (prior?.at === m.at && source.marks[k - 1].at === source.marks[k].at) {
          const stop = close ? ms + Math.round(((prior.ms - ms) * d) / length) : prior.ms;
          if (stop - previous >= 180 && stop < time) (stops ??= []).push({ at: m.at, ms: stop });
        }
        cues.push({ at: m.at, ms: time });
      }
      if (cues.length < 2) continue;
      const head = cues[0],
        tail = cues.at(-1)!;
      const same = tight && head.ms - ms <= 0.45 * d && tail.ms - ms >= 0.45 * d;
      // When silence makes duration ambiguous, require measured cues
      // in both parts of the lyric and an early, bounded vocal entrance.
      const split = first + (last - first) * 0.4;
      // An automatic interlude can start at 5 s in a gap of at least
      // 10 s. Keep the final 720 ms sweep inside that boundary.
      const latestStart = d >= 10_000 ? 5_000 - 720 : 6500;
      if (
        !same &&
        (!supported ||
          head.at > split ||
          tail.at < split ||
          head.ms - ms > 1000 ||
          tail.ms - ms > latestStart ||
          cues.some((m, k) => k && m.ms - cues[k - 1].ms > 2000) ||
          tail.ms - ms < Math.min(d * 0.25, 500))
      )
        continue;
      // Prefer equivalent intervals, then the closest matching lead-in.
      const score = same ? delta : fallback;
      if (score >= distance) continue;
      const timeline = stops ? [...cues, ...stops].sort((a, b) => a.ms - b.ms) : cues;
      best = { starts: cues, timeline };
      distance = score;
      if (!score) break;
    }
    return best;
  }

  // A phrase may be written as two consecutive lines elsewhere. Accept
  // that boundary only at a text break, when the total durations agree.
  function splitLine(index: number, gap: number) {
    const { units, pauses } = parts[index];
    if (!pauses.length || gap <= 4000 || gap > 8000) return;
    let split: number | undefined,
      middle = 0;
    for (const j of pairs.get(keys[index]) ?? []) {
      const left = lengths[j],
        sum = left + lengths[j + 1];
      if (Math.abs(sum - gap) > gap * 0.05) continue;
      const i = parts[j].units.length;
      if (i < 2 || units.length - i < 2 || !pauses.includes(i)) continue;
      const position = units[i].before;
      if (split !== undefined && (split !== position || Math.abs(middle - left / sum) * gap > 180))
        return;
      split = position;
      middle = left / sum;
    }
    if (split !== undefined) return { split, middle };
  }
  // A repeated tune may change one or two words. Only use measured
  // starts on unchanged words, never replacing any existing estimate.
  function variation(index: number, until: number, alreadyTimed: () => boolean) {
    const { units, total } = parts[index],
      { ms, text } = rows[index];
    const gap = until - ms;
    const candidates = patterns.get(Math.round(total * 100));
    if (
      !candidates ||
      units.length < 4 ||
      typeof Intl.Segmenter !== "function" ||
      gap < 800 ||
      gap > 8000 ||
      lengths[index] !== gap ||
      alreadyTimed()
    )
      return;
    const target = keys[index].split(" ");
    let parallel: WordMark[] | undefined;
    let closest = Infinity;
    let boundaries: Set<number> | undefined;
    for (const j of candidates) {
      const length = lengths[j],
        delta = Math.abs(length - gap);
      if (
        delta > Math.min(120, gap * 0.03) ||
        delta >= closest ||
        keys[index] === keys[j] ||
        parts[j].units.length !== units.length
      )
        continue;
      const other = (words[j] ??= keys[j].split(" "));
      const changes = target.filter((word, i) => word !== other[i]).length;
      if (changes > 2 || changes * 4 > target.length) continue;
      const matches = [-2, -1, 1, 2].filter((s) => comparable(index + s, j + s));
      if (matches.length < 2) continue;
      if (units.some((v, k) => Math.abs(parts[j].units[k].beat - v.beat) > 0.001)) continue;
      const source = rows[j],
        times = source.marks!;
      if (
        times.some(
          (mark, k) =>
            (mark.at <= parts[j].units[0].at && mark.ms - source.ms > 120) ||
            times[k + 2]?.at === mark.at,
        )
      )
        continue;
      boundaries ??= graphemeStarts(text);
      const mapped: WordMark[] = [];
      for (const [k, m] of times.entries()) {
        if (times[k + 1]?.at === m.at) continue;
        const u = parts[j].units.findIndex((unit) => unit.at === m.at);
        if (
          u <= 0 ||
          target[u] !== other[u] ||
          !boundaries.has(units[u].at) ||
          continuation.test(text[units[u].at])
        )
          continue;
        const time = ms + Math.round(((m.ms - source.ms) * gap) / length);
        if (time - (mapped.at(-1)?.ms ?? ms) >= 180 && until - time >= 180)
          mapped.push({ at: units[u].at, ms: time });
      }
      if (mapped.length < 2 || mapped[0].ms > ms + gap * 0.45 || mapped.at(-1)!.ms < ms + gap * 0.45)
        continue;
      closest = delta;
      parallel = mapped;
      if (!delta) break;
    }
    return parallel;
  }
  return { reprise, splitLine, variation };
}

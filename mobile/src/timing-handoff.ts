import { active, type Line, type Timing } from "./timing";

// A measured transcript can insert instrumentals and reprises ahead of the
// line on screen. Identify occurrences by their source position, not by text.
function occurrences(rows: readonly Line[], timing?: Timing) {
  if (!timing) return rows.map((_, i) => "line:" + i);
  const keys = new Map(timing.starts.map((ms, i) => [ms, "line:" + i]));
  const counts = new Map<number, number>();
  for (const { index, ms } of timing.reprises ?? []) {
    const n = counts.get(index) ?? 0;
    keys.set(ms, "repeat:" + index + ":" + n);
    counts.set(index, n + 1);
  }
  return rows.map(row => keys.get(row.ms));
}

export function lyricTargets(
  before: readonly Line[], after: readonly Line[],
  previous?: Timing, next?: Timing,
) {
  const from = occurrences(before, previous);
  const to = occurrences(after, next);
  const starts = new Map<string, number>();
  to.forEach((key, i) => { if (key) starts.set(key, after[i].ms); });
  return from.map(key => key ? starts.get(key) : undefined);
}

export function timingHandoff(
  before: readonly Line[], after: readonly Line[], index: number, now: number,
  previous?: Timing, next?: Timing,
) {
  if (!before[index]) return;
  const oldEnd = before[index + 1]?.ms ?? Infinity;
  const targets = lyricTargets(before, after, previous, next);
  const start = targets[index];
  // During a pause, or when the second transcription drops a reprise,
  // wait for the next corresponding line instead of replaying an old one.
  const nextStart = start === undefined
    ? targets.slice(index + 1).find(ms => ms !== undefined)
    : after[active(after, start) + 1]?.ms;
  // Finish this occurrence before handing off. When a new clock is already
  // ahead, never move the transition into the middle of the current verse.
  const at = nextStart === undefined ? Infinity
    : oldEnd === Infinity && nextStart > now ? nextStart
    : Math.max(oldEnd, nextStart);
  return { at, ceiling: oldEnd - 1, targets };
}

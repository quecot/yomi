import type { Line } from "./timing";

// A repeated pair is stronger evidence of a chorus than a single refrain.
// Leave room at its edges, never inside it just because the words repeat.
function sectionBreaks(keys: string[]): number[] {
  const pairs = keys.map((key, i) =>
    key && keys[i + 1] ? key + " " + keys[i + 1] : "",
  );
  const seen = new Set<string>(),
    repeated = new Set<string>();
  for (const pair of pairs) {
    if (!pair) continue;
    if (seen.has(pair)) repeated.add(pair);
    seen.add(pair);
  }
  return pairs.map((pair, i) => {
    if (!pair || repeated.has(pair)) return 0;
    if (repeated.has(pairs[i - 1])) return 0.55;
    if (repeated.has(pairs[i + 1])) return 0.25;
    return 0;
  });
}

// Take a typical measured interval per unit of lyrics. A long solo in
// one span should not stretch the estimated last verse across the outro.
function measuredPace(
  weights: number[],
  anchors: Map<number, number>,
  cues: boolean,
) {
  const rates: number[] = [];
  let previous: number | undefined,
    units = 0;
  for (let i = 0; i < weights.length; i++) {
    const ms = anchors.get(i);
    if (ms !== undefined) {
      if (previous !== undefined && ms > previous) {
        const rate = (ms - previous) / units;
        if (!cues || (rate >= 200 && rate <= 8000)) rates.push(rate);
      }
      previous = ms;
      units = 0;
    }
    units += weights[i];
  }
  // One ordinary transcript cue is enough to estimate the next. If the
  // only interval is a silence, fall back to three seconds per normal line.
  if (rates.length < 2) return cues ? (rates[0] ?? 3000) : 0;
  rates.sort((a, b) => a - b);
  return rates[Math.floor((rates.length - 1) / 2)];
}

export function estimateLines(
  rows: Line[],
  duration: number,
  anchors: Map<number, number>,
  lengths: number[],
  keys: string[],
  gaps: number[],
  wordEnds: Map<number, number>,
  cues: boolean,
) {
  if (!rows.length) return;
  const count = rows.length;
  const short = count < 8;
  const average = lengths.reduce((s, n) => s + n, 0) / count;
  const stanzas = gaps.filter(Boolean).length < count * 0.5;
  if (!anchors.size) {
    // The same text in less time leaves less room for a prelude, coda
    // or a pause after a refrain. Taper these allowances to zero for
    // dense lyrics and keep short excerpts on the original timeline.
    const density = (average * count * 1000) / duration;
    const room =
      short || duration < 60000
        ? 0
        : Math.max(0, Math.min(1, 1.75 - density));
    const intro = Math.min(9000, duration * 0.06);
    const end = Math.max(intro + 1, duration - Math.min(6000, duration * 0.035));
    const start =
      Math.min(intro, end / (count + 1)) +
      room * Math.min(12000, duration * 0.035);
    const stop = end - room * Math.min(15000, duration * 0.045);
    const breaks = room ? sectionBreaks(keys) : [];
    for (let i = 0; i < count; i++) {
      const stanza = stanzas ? gaps[i] * 0.85 : 0;
      const rest = Math.max(stanza, room * (breaks[i] ?? 0) * 0.5);
      lengths[i] += (average - lengths[i]) * room * 0.3 + rest * average;
    }
    const total = lengths.reduce((s, n) => s + n, 0);
    let sum = 0;
    for (let i = 0; i < count; i++) {
      rows[i].ms = Math.round(start + ((stop - start) * sum) / total);
      sum += lengths[i];
    }
    return;
  }
  // A short line can occupy the same bars as a long one. Trust length
  // more in small spans bounded by real timestamps than over a whole song.
  const trust = short ? 1 : anchors.size >= 3 ? 0.8 : 0.5;
  const weights = lengths.map((n) => 1 + trust * (n / average - 1));
  const pace = measuredPace(weights, anchors, cues);
  const breaks = sectionBreaks(keys);
  if (stanzas)
    for (let i = 0; i < count; i++)
      breaks[i] = Math.max(breaks[i], gaps[i] * 0.85);

  const intro = short
    ? Math.min(9000, duration * 0.06)
    : Math.min(24000, duration * 0.05);
  const outro = short
    ? Math.min(6000, duration * 0.035)
    : Math.min(36000, duration * 0.07);
  let from = 0;
  for (let to = 1; to <= count; to++) {
    if (to < count && !anchors.has(to)) continue;
    const begin = anchors.get(from),
      end = anchors.get(to);
    let units = 0,
      space = 0;
    for (let i = from; i < to; i++) {
      units += weights[i];
      space += breaks[i];
    }

    // A final transcript cue is one phrase, even if split many times.
    // Longer free-text sections also need the track's overall duration.
    const local = cues ? 1 : pace ? Math.min(1, 8 / (to - from)) : 0;
    let start = begin ?? intro;
    if (begin === undefined && end !== undefined)
      start =
        Math.min(intro, end * 0.5) * (1 - local) +
        Math.max(0, end - pace * units) * local;
    let stop = end ?? duration - outro;
    if (end === undefined && begin !== undefined)
      stop =
        Math.max(stop, (duration + begin) * 0.5) * (1 - local) +
        Math.min(duration, begin + pace * units) * local;

    // A YouTube cue describes one phrase. When the next cue arrives
    // unusually late, leave the silence after this phrase instead of
    // stretching its internal line breaks across an instrumental.
    const expected = pace * units;
    if (
      cues &&
      begin !== undefined &&
      end !== undefined &&
      expected > 0 &&
      end - begin > Math.max(2 * expected, expected + 3000)
    )
      stop = begin + expected;

    // Without a clock, use modest pauses between sections. Between two
    // anchors, put only the excess over a normal sung span at these breaks.
    const span = stop - start;
    const pause = !space
      ? 0
      : !pace
        ? (span * space) / (units + space)
        : 0.85 * Math.max(0, span - pace * units * 1.15);
    let time = start;
    for (let i = from; i < to; i++) {
      const min = i
        ? Math.max(rows[i - 1].ms + 1, wordEnds.get(i - 1) ?? 0)
        : 0;
      const max = (end ?? duration) - (to - i);
      rows[i].ms =
        anchors.get(i) ??
        Math.max(0, Math.min(max, Math.max(min, Math.round(time))));
      time += ((span - pause) * weights[i]) / units;
      if (space) time += (pause * breaks[i]) / space;
    }
    from = to;
  }
}

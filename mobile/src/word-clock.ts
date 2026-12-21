import { graphemeStarts, indexRefrains } from "./refrains";
import { lyricLanguage } from "./katakana";
import { isRestMarker } from "./rests";
import { validMarks, type Line, type WordMark } from "./timing";

// Keep offsets in the original UTF-16 string. A small kana belongs with
// its preceding sound, an accent with its vowel, an apostrophe with its word.
const token =
  /[\p{Script=Latin}\d][\p{Script=Latin}\d\p{M}]*(?:[’'ʼ·][\p{Script=Latin}\d][\p{Script=Latin}\d\p{M}]*)*|[\p{Script=Hiragana}\p{Script=Katakana}ー]\p{M}*[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]?|[\p{L}\p{N}々]\p{M}*/gu;
const kana = /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u;
const han = /^[\p{Script=Han}々]/u;
const latin = /^\p{Script=Latin}/u;

// A rough syllable count for relative timing. Preserve Spanish/Catalan
// hiatus and ignore the silent u in que/gui and silent English endings.
function syllables(word: string, romance: boolean) {
  if (romance) {
    word = word.replace(/([gq])u(?=[eiéíè])/g, "$1");
    return word.match(/[iuü]?[aeoáéóàèò][iuü]?|[iuü]{1,2}|[íúï]/g)?.length || 1;
  }
  word = word.replace(/([^td])ed$/, "$1");
  if (!/[^aeiou]le$|(?:[sxz]|[cs]h|[dg]g|[^aeiou]l)es$/.test(word)) word = word.replace(/es?$/, "");
  return word.match(/[aeiouy]+/g)?.length || 1;
}

type Reading = { text: string; reading?: string };

// Reuse the ruby segments already available for this verse. A compound
// tells us the duration of the whole word, but not its inner boundaries.
function moraWeights(text: string, readings: readonly Reading[]) {
  if (readings.map((r) => r.text).join("") !== text) return;
  const weights = new Map<number, number>();
  let at = 0;
  for (const r of readings) {
    if (
      r.reading &&
      /^[\p{Script=Han}々]+$/u.test(r.text) &&
      /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(r.reading)
    ) {
      const sounds = r.reading.replace(/[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/gu, "");
      const mora = sounds.length - (sounds.match(/[んンっッー]/gu)?.length ?? 0) * 0.3;
      if (mora) {
        let cursor = at;
        const per = mora / [...r.text].length;
        for (const ch of r.text) {
          weights.set(cursor, per);
          cursor += ch.length;
        }
      }
    }
    at += r.text.length;
  }
  return weights.size ? weights : undefined;
}

function scan(text: string, romance: boolean, estimate: boolean, readings?: readonly Reading[]) {
  const units: { at: number; end: number; beat: number; before: number }[] = [];
  const matches = [...text.matchAll(token)];
  const japanese = kana.test(text);
  const weights = readings && estimate && japanese ? moraWeights(text, readings) : undefined;
  const spoken: number[] = [];
  let delta = 0;
  const pauses: number[] = [];
  let adjustment = 0,
    total = 0,
    supported = true;
  for (const [i, match] of matches.entries()) {
    const raw = match[0],
      at = match.index,
      end = at + raw.length;
    units.push({ at, end, beat: total, before: total + adjustment });
    if (weights) spoken.push(total + adjustment + delta);
    const next = matches[i + 1];
    if (latin.test(raw)) {
      const word = raw.normalize("NFC").toLowerCase();
      // A contraction omits sounds that spelling length overestimates.
      if (estimate && /[’'ʼ]/u.test(word)) adjustment -= 0.2;
      total += 1 + (syllables(word, romance) - 1) * 0.4 + (word.length - 3) * 0.12;
    } else if (han.test(raw)) {
      const was = total + adjustment;
      total += japanese ? 1.75 : 1;
      // Compounds often pack more sounds into the same breath. A
      // standalone kanji before a particle can occupy a longer note.
      if (estimate && japanese && next?.index === end) {
        const previous = matches[i - 1];
        const compound =
          han.test(next[0]) ||
          (previous && previous.index + previous[0].length === at && han.test(previous[0]));
        if (compound) adjustment -= 0.2;
        else if (/^[のもはがでにとへをや]$/u.test(next[0])) adjustment += 0.3;
      }
      const actual = weights?.get(at);
      if (actual) delta += actual - (total + adjustment - was);
    } else if (/^[っッんンー]/u.test(raw)) {
      total += 0.55;
      if (estimate) adjustment += 0.15;
    } else {
      if (!kana.test(raw) && !/^[\p{Script=Hangul}\p{N}]/u.test(raw)) supported = false;
      total++;
    }
    // A comma or an explicit space in an unspaced script suggests a break.
    if (next) {
      const gap = text.slice(end, next.index);
      if (
        /[,;:!?.、。！？…，：；]|\s{2,}|\u3000/u.test(gap) ||
        ((han.test(raw) || kana.test(raw)) && /\s/.test(gap))
      ) {
        total++;
        pauses.push(i + 1);
      }
    }
  }
  // Redistribute time inside the phrase only. Keep its original beat
  // count for line eligibility, surrounding cadence and held endings.
  if (adjustment) {
    const scale = total / (total + adjustment);
    for (const unit of units) unit.before *= scale;
  }
  const moras = weights ? total + adjustment + delta : 0;
  if (moras) for (let j = 0; j < spoken.length; j++) spoken[j] *= total / moras;
  function before(at: number, useReading = false) {
    const i = units.findIndex((u) => u.end > at);
    if (i < 0) return total;
    const u = units[i];
    const fraction = Math.max(0, at - u.at) / (u.end - u.at);
    if (useReading && moras) return spoken[i] + ((spoken[i + 1] ?? total) - spoken[i]) * fraction;
    return u.before + ((units[i + 1]?.before ?? total) - u.before) * fraction;
  }
  // Match quoted refrains without changing word boundaries or UTF-16 offsets.
  const key =
    isRestMarker(text) || /^\s*[\[【].*[\]】]\s*$/u.test(text)
      ? ""
      : matches
          .map((m) => m[0])
          .join(" ")
          .normalize("NFC")
          .toLowerCase()
          .replace(/[’ʼ]/g, "'");
  return { units, total, before, supported, pauses, key };
}

// Reserve a held final sound, then taper and cap unusually long windows.
// A 20 s gap before a chorus should never stretch the last word over it.
function span(duration: number, beats: number, cadence: number, hold: number) {
  const ratio = duration / (beats + 1) / cadence;
  const paced = (duration * beats) / (beats + hold);
  return Math.min(paced / Math.sqrt(Math.max(1, ratio / 1.05)), cadence * beats * 1.15);
}

function fitsCadence(d: number, pace: number, total: number, cadence: number) {
  return (
    d >= 650 &&
    pace >= 60 &&
    pace <= Math.min(470, cadence * 1.4) &&
    (total >= 3 || d <= 1350) &&
    (pace >= 90 || d <= 2400)
  );
}

// Keep at least 180 ms for each group. When a very short reply can only
// fit two groups, place the closest legal boundary near the middle.
function groupedStarts(
  text: string,
  units: readonly { at: number }[],
  from: number,
  to: number,
  spacing: number,
  timeAt: (at: number) => number,
  allowMidpoint = false,
) {
  let boundaries: Set<number> | undefined;
  if (/[\p{Script=Hangul}\p{M}\u200d\uff9e\uff9f]/u.test(text)) {
    if (typeof Intl.Segmenter !== "function") return;
    boundaries = graphemeStarts(text);
  }
  const result: WordMark[] = [];
  let nearest: WordMark | undefined;
  const middle = (from + to) / 2;
  for (const { at } of units.slice(1)) {
    if (boundaries && !boundaries.has(at)) continue;
    if (/[ーっッ]/u.test(text[at])) continue;
    const ms = timeAt(at);
    if (ms - (result.at(-1)?.ms ?? from) >= spacing && to - ms >= 180)
      result.push({ at, ms });
    if (allowMidpoint && (!nearest || Math.abs(ms - middle) < Math.abs(nearest.ms - middle)))
      nearest = { at, ms };
  }
  if (result.length) return result;
  if (nearest)
    return [{ at: nearest.at, ms: Math.max(from + 180, Math.min(to - 180, nearest.ms)) }];
}

// Build once per lyric layout or illustration sequence. Estimates are
// ephemeral and never become saved marks, reference data or seek targets.
export function createWordClock(rows: readonly Line[], readings?: readonly (readonly Reading[])[]) {
  const language = lyricLanguage(rows.map((row) => row.text));
  const romance = language === "es" || language === "ca";
  const parts = rows.map((row, i) => scan(row.text, romance, !row.marks?.length, readings?.[i]));

  // A single rushed delivery can understate a chorus heard many times.
  // Use the lower quartile, still the shortest for up to four occurrences.
  const repeats = new Map<string, number[]>();
  // A partially timed lyric can still have many pairs of exact starts.
  // Never use an interpolated boundary to calibrate a different verse.
  const lengths = rows.map((row, i) =>
    row.estimated || rows[i + 1]?.estimated ? 0 : (rows[i + 1]?.ms ?? row.ms) - row.ms,
  );
  const rates = rows.map((row, i) => {
    const d = lengths[i];
    const beats = parts[i].total;
    if (d > 650 && d > 100 * beats) {
      const samples = repeats.get(row.text);
      if (samples) samples.push(i);
      else repeats.set(row.text, [i]);
    }
    return d > 250 && d < 20_000 && beats > 2 && !isRestMarker(row.text) ? d / (beats + 1) : 0;
  });

  const refrains = indexRefrains(rows, parts, lengths, rates);
  // These fallbacks only apply to a complete, strictly ordered line clock.
  // A file with even partial word timings keeps its existing interpretation.
  const lineOnly = rows.every((row, i) =>
    !row.estimated && !row.marks && (!i || rows[i - 1].ms < row.ms)
  );
  const hasKana = rows.some((row) => kana.test(row.text));
  for (const samples of repeats.values())
    if (samples.length > 1) samples.sort((a, b) => lengths[a] - lengths[b]);

  return (index: number, until: number) => {
    const { ms, text, marks } = rows[index];
    const { units, total, before, supported, pauses } = parts[index];
    const pause = pauses.length > 0;
    const gap = until - ms;
    const nearby: number[] = [];
    let similar = false;
    for (let j = Math.max(0, index - 4); j <= Math.min(rows.length - 1, index + 4); j++)
      if (j !== index && rates[j]) {
        nearby.push(rates[j]);
        if (
          Math.abs(lengths[j] - gap) <= gap * 0.06 &&
          Math.abs(rates[j] * (total + 1) - gap) <= gap * 0.3
        )
          similar = true;
      }
    nearby.sort((a, b) => a - b);
    const n = nearby.length;
    // Blend the local median with a neutral pace when a stanza changes speed.
    const median = n < 2 ? 300 : (nearby[(n - 1) >> 1] + nearby[n >> 1]) / 2;
    const cadence = (300 + Math.max(100, Math.min(650, median))) / 2;
    const anchors = marks && validMarks(marks, ms, text.length, until) ? marks : [];
    const samples = repeats.get(text);
    const repeat = samples && lengths[samples[(samples.length - 1) >> 2]];
    const window = repeat && !anchors.length ? Math.min(gap, repeat * 1.1) : gap;

    // Longer lines have more room for a held final sound. Fast lines
    // tend to be sung more evenly. Compute one curve for the whole line.
    const cjk = kana.test(text) || /[\p{Script=Han}\p{Script=Hangul}]/u.test(text);
    const hold = language === "ca" ? 2.6 : romance ? 1.8 : 1.3;
    const stretch = Math.max(0.8, Math.min(1.2, 0.7 + window / 10_000));
    const duration = span(window, total, cadence, hold * stretch);
    const rate = window / (total + 1);
    const base = romance ? 0.2 : cjk ? 0.1 : 0.14;
    const curve = Math.max(0, Math.min(0.3, base + (cjk ? 0.08 : 0.15) * Math.log(rate / 250)));

    const eligible =
      !!parts[index].key &&
      supported &&
      !rows[index].estimated &&
      rows[index - 1]?.ms !== ms &&
      units.length >= 2 &&
      units.length <= 32;
    const repeated =
      eligible && !rows[index + 1]?.estimated ? refrains.reprise(index, until) : undefined;
    let parallel: WordMark[] | undefined;

    // A short response leaves little time for a sustained ending.
    // Only relax the usual pace limits between two measured line starts.
    const bounded =
      eligible && !marks && !repeated && window === gap && gap > 0 && lengths[index] === gap;
    const compact =
      bounded &&
      !pause &&
      n >= 2 &&
      total >= 2 &&
      gap >= 450 &&
      gap <= 2000 &&
      rate >= 60 &&
      rate <= 600 &&
      !fitsCadence(gap, rate, total, cadence);
    const sung = compact ? duration + (gap - duration) * (gap < 650 ? 0.6 : 0.25) : duration;

    const pair = bounded ? refrains.splitLine(index, gap) : undefined;
    function onset(at: number) {
      const cues = repeated?.timeline ?? parallel ?? anchors;
      const i = cues.findLastIndex((m) => m.at <= at);
      const start = cues[i]?.ms ?? ms;
      const left = before(cues[i]?.at ?? 0);
      const end = cues[i + 1];
      const beats = (end ? before(end.at) : total) - left;
      if (!beats || start >= until) return start;
      const f = (before(at, !pair && !cues.length) - left) / beats;
      // A pair of explicit cues always wins, even inside one word.
      if (end) return start + Math.round((end.ms - start) * f);
      if (!cues.length) {
        const natural = sung * f * (1 - curve * (1 - f));
        if (!pair) return start + Math.round(natural);
        const { split, middle } = pair;
        const beat = f * total;
        const fraction =
          beat <= split
            ? (middle * beat) / split
            : middle + ((1 - middle) * (beat - split)) / (total + 1 - split);
        // Blend with the natural phrasing to tolerate a slightly shifted break.
        return start + Math.round((natural + 3 * gap * fraction) / 4);
      }

      // Keep the original extrapolation after the last explicit cue.
      const tail = span(until - start, beats, cadence, romance ? 2.25 : 1.3);
      return start + Math.round(tail * f * (1 - (romance ? 0.2 : 0.12) * (1 - f)));
    }

    function inferred(includePauses = false): WordMark[] | undefined {
      if (repeated) return includePauses ? repeated.timeline : repeated.starts;
      if (parallel) return parallel;
      if (!eligible || total < 2) return;

      // Some enhanced files only bound the singing, leaving silence before
      // the first word or after the last one. Never fill a partially timed
      // verse, ambiguous repeated boundaries or malformed source marks.
      const first = anchors[0],
        last = anchors.at(-1);
      const start = first?.at <= units[0].at ? first : undefined;
      const end = last && last.at >= units.at(-1)!.end ? last : undefined;
      if ((marks && !anchors.length) || anchors.length !== Number(!!start) + Number(!!end)) return;
      if (!end && (!rows[index + 1] || rows[index + 1].estimated)) return;
      const from = start?.ms ?? ms,
        to = end?.ms ?? until;
      const d = to - from;
      const pace = d / (total + 1);
      let spacing = 180;
      if (d <= 4000) {
        // Group fast syllables instead of trying to flash every sound.
        if (!compact && !fitsCadence(d, pace, total, cadence)) return;
      } else {
        // A shorter reprise alone cannot distinguish a held note from a break.
        if (window < d) return;
        // Two balanced clauses with a single break can follow an adjacent
        // line's meter. Only assume one sound per Han character without
        // kana anywhere in the song. In Japanese a kanji can span many morae.
        const balanced =
          lineOnly && bounded && !hasKana && similar && n >= 2 &&
          d <= 5000 && pace >= 90 && pace <= 350 && d * pace <= 1_400_000 &&
          Math.abs(pace - median) <= median * 0.15 &&
          units.length >= 13 && pauses.length === 1 &&
          Math.abs(pauses[0] / units.length - 0.5) <= 0.15 &&
          units.every((u) => han.test(text.slice(u.at, u.end)));
        // For longer lines, require more syllables as the interval grows.
        // A measured stop can replace the evidence of a similar neighbour.
        if (
          !pair && !balanced &&
          (d > 5500 ||
            pace < 90 ||
            pace > 320 ||
            d * pace > 1_400_000 ||
            pace > cadence * 1.05 ||
            d > units.length * 450 ||
            (!end && (pause || !similar || n < 2 || pace > median * 1.2)))
        ) return;
        // Wider groups leave time for a legible sweep through each one.
        spacing = d / 10;
      }
      return groupedStarts(text, units, from, to, spacing, onset);
    }
    if (eligible && !marks && !repeated)
      parallel = refrains.variation(index, until, () => !!inferred());
    // Nearby short replies supply context even without enough syllables
    // for a reliable median. Never replace an existing set of onsets.
    if (
      lineOnly && bounded && !pause && gap >= 360 && gap <= 1200 && rate >= 40 &&
      (gap >= 450 || cjk || total <= units.length) &&
      !/[()（）\[\]【】<>{}♪…]/u.test(text) &&
      (n >= 2 || [index - 1, index + 1].some((j) =>
        parts[j]?.key && lengths[j] >= 360 && lengths[j] <= 1350
      )) &&
      typeof Intl.Segmenter === "function" && !inferred()
    ) {
      // A fast reply has little room for a held ending. Blend its natural
      // timing with a steady delivery and share the result with effects.
      parallel = groupedStarts(text, units, ms, until, 180, (at) => {
        const even = (gap * before(at, true)) / total;
        return Math.round((onset(at) + ms + even) / 2);
      }, true);
    }
    return { onset, inferred };
  };
}

export type WordClock = ReturnType<typeof createWordClock>;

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
  if (!/[^aeiou]le$|(?:[sxz]|[cs]h|[dg]g|[^aeiou]l)es$/.test(word))
    word = word.replace(/es?$/, "");
  return word.match(/[aeiouy]+/g)?.length || 1;
}

function scan(text: string, romance: boolean) {
  const units: { at: number; end: number; before: number }[] = [];
  const matches = [...text.matchAll(token)];
  const japanese = kana.test(text);
  let total = 0,
    supported = true;
  for (const [i, match] of matches.entries()) {
    const raw = match[0],
      at = match.index,
      end = at + raw.length;
    units.push({ at, end, before: total });
    if (latin.test(raw)) {
      const word = raw.normalize("NFC").toLowerCase();
      total +=
        1 + (syllables(word, romance) - 1) * 0.4 + (word.length - 3) * 0.12;
    } else if (han.test(raw)) total += japanese ? 1.75 : 1;
    else if (/^[っッんンー]/u.test(raw)) total += 0.55;
    else {
      if (!kana.test(raw) && !/^[\p{Script=Hangul}\p{N}]/u.test(raw))
        supported = false;
      total++;
    }
    // A comma or an explicit space in an unspaced script suggests a break.
    const next = matches[i + 1];
    if (next) {
      const gap = text.slice(end, next.index);
      if (
        /[,;:!?.、。！？…，：；]|\s{2,}|\u3000/u.test(gap) ||
        ((han.test(raw) || kana.test(raw)) && /\s/.test(gap))
      )
        total++;
    }
  }
  function before(at: number) {
    const i = units.findIndex((u) => u.end > at);
    if (i < 0) return total;
    const u = units[i];
    const fraction = Math.max(0, at - u.at) / (u.end - u.at);
    return u.before + ((units[i + 1]?.before ?? total) - u.before) * fraction;
  }
  return { units, total, before, supported };
}

// Reserve a held final sound, then taper and cap unusually long windows.
// A 20 s gap before a chorus should never stretch the last word over it.
function span(
  duration: number,
  beats: number,
  cadence: number,
  romance: boolean,
) {
  const ratio = duration / (beats + 1) / cadence;
  const hold = romance ? 2.25 : 1.3;
  const paced = (duration * beats) / (beats + hold);
  return Math.min(
    paced / Math.sqrt(Math.max(1, ratio / 1.05)),
    cadence * beats * 1.15,
  );
}

// Build once per lyric layout or illustration sequence. Estimates are
// ephemeral and never become saved marks, reference data or seek targets.
export function createWordClock(rows: readonly Line[]) {
  const language = lyricLanguage(rows.map((row) => row.text));
  const romance = language === "es" || language === "ca";
  const parts = rows.map((row) => scan(row.text, romance));
  const shortest = new Map<string, number>();
  const rates = rows.map((row, i) => {
    const d = (rows[i + 1]?.ms ?? row.ms) - row.ms;
    const beats = parts[i].total;
    if (d > 650 && d > 100 * beats)
      shortest.set(row.text, Math.min(shortest.get(row.text) ?? Infinity, d));
    return d > 250 && d < 20_000 && beats > 2 && !isRestMarker(row.text)
      ? d / (beats + 1)
      : 0;
  });

  return (index: number, until: number) => {
    const { ms, text, marks } = rows[index];
    const { units, total, before, supported } = parts[index];
    const nearby: number[] = [];
    for (
      let j = Math.max(0, index - 4);
      j <= Math.min(rows.length - 1, index + 4);
      j++
    )
      if (j !== index && rates[j]) nearby.push(rates[j]);
    nearby.sort((a, b) => a - b);
    const n = nearby.length;
    // Blend the local median with a neutral pace when a stanza changes speed.
    const median = n < 2 ? 300 : (nearby[(n - 1) >> 1] + nearby[n >> 1]) / 2;
    const cadence = (300 + Math.max(100, Math.min(650, median))) / 2;
    const anchors =
      marks && validMarks(marks, ms, text.length, until) ? marks : [];
    const repeat = shortest.get(text);
    const window =
      repeat && !anchors.length
        ? Math.min(until - ms, repeat * 1.1)
        : until - ms;

    function onset(at: number) {
      const i = anchors.findLastIndex((m) => m.at <= at);
      const start = anchors[i]?.ms ?? ms;
      const left = before(anchors[i]?.at ?? 0);
      const end = anchors[i + 1];
      const beats = (end ? before(end.at) : total) - left;
      if (!beats || start >= until) return start;
      const f = (before(at) - left) / beats;
      // A pair of explicit cues always wins, even inside one word.
      if (end) return start + Math.round((end.ms - start) * f);
      const duration = span(ms + window - start, beats, cadence, romance);
      return (
        start +
        Math.round(duration * f * (1 - (romance ? 0.2 : 0.12) * (1 - f)))
      );
    }

    function inferred(): WordMark[] | undefined {
      if (
        !supported ||
        units.length < 2 ||
        units.length > 32 ||
        total < 3 ||
        isRestMarker(text) ||
        /^\s*[\[【].*[\]】]\s*$/u.test(text)
      )
        return;

      // Some enhanced files only bound the singing, leaving silence before
      // the first word or after the last one. Never fill a partially timed
      // verse, ambiguous repeated boundaries or malformed source marks.
      const first = anchors[0],
        last = anchors.at(-1);
      const start = first?.at <= units[0].at ? first : undefined;
      const end = last && last.at >= units.at(-1)!.end ? last : undefined;
      if (
        (marks && !anchors.length) ||
        anchors.length !== Number(!!start) + Number(!!end)
      )
        return;
      if (!end && !rows[index + 1]) return;
      const from = start?.ms ?? ms,
        to = end?.ms ?? until;
      const d = to - from;
      const rate = d / (total + 1);
      if (
        d < 800 ||
        d > 4000 ||
        rate < 90 ||
        rate > 470 ||
        rate > cadence * 1.4
      )
        return;
      const result: WordMark[] = [];
      for (const { at } of units.slice(1)) {
        if (/[ーっッ]/u.test(text[at])) continue;
        const time = onset(at);
        if (time - (result.at(-1)?.ms ?? from) >= 180 && to - time >= 180)
          result.push({ at, ms: time });
      }
      return result.length ? result : undefined;
    }
    return { onset, inferred };
  };
}

export type WordClock = ReturnType<typeof createWordClock>;

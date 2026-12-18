import { encode } from "./sync";
import type { Line } from "./timing";

type Cue = { ms: number; lines: string[] };
const maxTime = 1_000 * 60_000; // LRC allows up to three minute digits.

// YouTube can copy both the visible clock and its accessible label without
// separators, e.g. "1:081 minuto y 8 segundosSi ...". Trust the extra
// prefix only when it agrees with the clock. Without one, require a
// whole label so a lyric like "2 minutos de silencio" stays untouched.
const spoken =
  /^(?=\d)(?:(\d+) (?:horas?|hours?))?(?:,? ?(?:y |and |i )?(\d+) (?:minutos?|minutes?|minuts?))?(?:,? ?(?:y |and |i )?(\d+) (?:segundos?|seconds?|segons?))?/i;
const clock = /^(\d{1,3}):([0-5]\d)(?::([0-5]\d))?(?:[.,](\d{1,3}))?/;

function label(row: string) {
  const units = row.match(spoken);
  if (!units?.[0]) return null;
  const hours = Number(units[1] || 0);
  const mins = Number(units[2] || 0);
  const secs = Number(units[3] || 0);
  if (secs > 59 || (hours && mins > 59)) return { ms: -1, text: "" };
  // "1 segundoSi ..." starts with a singular unit followed by a real S.
  const singular = Number(units[3] ?? units[2] ?? units[1]) === 1;
  const size = units[0].length - Number(singular && /s$/i.test(units[0]));
  return {
    ms: ((hours * 60 + mins) * 60 + secs) * 1000,
    text: row.slice(size).trim(),
  };
}

function timestamp(row: string, pending?: number) {
  const time = row.match(clock);
  if (!time) {
    const stamp = label(row);
    return stamp?.text && stamp.ms !== pending ? null : stamp;
  }
  const mins = time[3] ? +time[1] * 60 + +time[2] : +time[1];
  const secs = Number(time[3] ?? time[2]);
  const seconds = mins * 60 + secs;
  const ms = seconds * 1000 + Number((time[4] || "").padEnd(3, "0"));
  const tail = row.slice(time[0].length);
  const duplicate = label(tail.trimStart());
  if (duplicate?.ms === seconds * 1000) return { ms, text: duplicate.text };
  if (tail && !tail.startsWith(" ")) return null;
  return { ms, text: tail.trim() };
}

function plainRows(text: string) {
  const rows = text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:b|strong|span)(?:\s+[^<>]*)?>/gi, "")
    .replace(/&(?:nbsp|#0*160|#x0*a0);/gi, " ")
    .replace(/&amp;/gi, "&")
    .split(/[\r\n\u2028\u2029]/)
    .map((s) =>
      s
        .trim()
        .replace(/\s+/g, " ")
        .replace(/^(\*\*|__)(.+)\1$/, "$2")
        .trim(),
    )
    .filter(Boolean);
  if (rows[0] === '"' && rows.at(-1) === '"') return rows.slice(1, -1);
  return rows;
}

// Keep ordinary captions together. In long paragraphs a new capital after
// a phrase is often the start of a verse. Avoid splitting names like
// "de Pall-Mall", numbers or a string of words in title case.
function verses(text: string) {
  if (text.length < 46) return [text];
  const words = text.split(" ");
  const result: string[] = [];
  let phrase = "";
  for (const [i, word] of words.entries()) {
    const prev = words[i - 1] || "";
    const newPhrase =
      /^(?:\p{Lu}\p{Ll}|[YAEOI]$|[¡¿]|-$)/u.test(word) &&
      !/^(?:a|de|del|en|el|la|los|las|por|con|un|una|to|of|the|in|from)$/i.test(
        prev,
      ) &&
      /^[\p{Ll}\d]/u.test(words[i + 1] || "");
    if (
      (phrase.length >= 13 && (newPhrase || /[.!?…。！？]$/.test(prev))) ||
      (phrase.length >= 32 && /[,;:]$/.test(prev)) ||
      (phrase.length >= 38 &&
        /^(y|pero|and|but)$/.test(word) &&
        i + 3 < words.length) ||
      (phrase.length >= 48 && i + 2 < words.length)
    ) {
      result.push(phrase);
      phrase = "";
    }
    phrase += (phrase ? " " : "") + word;
  }
  result.push(phrase);
  return result;
}

/**
 * Convert only a sequence of timed cues. A malformed or incomplete paste
 * stays editable as-is rather than losing its first or last lines.
 */
export function transcriptInfo(text: string, durationMs?: number) {
  if (
    /\[(?:\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?|offset:\s*[+-]?\d+\s*)\]/i.test(text)
  )
    return null;
  const end =
    durationMs && durationMs > 0
      ? Math.min(Math.floor(durationMs), maxTime)
      : maxTime;
  const cues: Cue[] = [];
  for (const row of plainRows(text)) {
    const cue = cues.at(-1);
    const t = timestamp(row, cue?.lines.length ? undefined : cue?.ms);
    if (!t) {
      if (!cue || /^\d+:\d{2}/.test(row)) return null;
      cue.lines.push(row);
      continue;
    }
    if (t.ms < 0 || t.ms >= end || /^-->/.test(t.text)) return null;
    // Some selections include both the clock and its accessible name.
    if (cue && t.ms === cue.ms && !cue.lines.length) {
      if (t.text) cue.lines.push(t.text);
      continue;
    }
    if (cue && (t.ms <= cue.ms || !cue.lines.length)) return null;
    cues.push({ ms: t.ms, lines: t.text ? [t.text] : [] });
  }
  const last = cues.at(-1)?.lines;
  if (cues.length < 2 || !last?.length) return null;
  // The YouTube control can follow the final caption. Never strip a timed
  // line, a substring of a lyric, or a similar line in the middle.
  if (
    last.length > 1 &&
    /^Sincronizar con el tiempo del v[ií]deo$/i.test(last.at(-1)!)
  )
    last.pop();
  const blocks = cues.map(({ ms, lines }, i) => {
    const parts = lines.flatMap(verses);
    const weights = parts.map((s) =>
      Math.max(5, s.replace(/[\s\p{P}]/gu, "").length),
    );
    const total = weights.reduce((a, b) => a + b, 0);
    return { ms, parts, weights, total, span: (cues[i + 1]?.ms ?? end) - ms };
  });
  // A cue may end in a long instrumental break. Estimate the local pace
  // from the other cues rather than spreading a few words over the break.
  const rates = blocks
    .slice(0, -1)
    .map((b) => b.span / b.total)
    .sort((a, b) => a - b);
  const pace = rates.length >= 3 ? rates[Math.floor(rates.length / 2)] : 90;
  const rows: Line[] = [];
  for (const [i, cue] of blocks.entries()) {
    const { parts, weights, total } = cue;
    const outlier = rates.length >= 3 && cue.span > total * pace * 2.5;
    const span =
      i === blocks.length - 1 || outlier
        ? Math.min(cue.span, Math.round(total * pace))
        : cue.span;
    if (span < parts.length) return null;
    let before = 0;
    for (const [j, text] of parts.entries()) {
      const ms =
        cue.ms + j + Math.round(((span - parts.length) * before) / total);
      rows.push({ ms, text });
      before += weights[j];
    }
  }
  return {
    lrc: encode(rows),
    estimated: rows.length > cues.length,
    anchors: cues.length,
  };
}

export function parseTranscript(
  text: string,
  durationMs?: number,
): string | null {
  return transcriptInfo(text, durationMs)?.lrc ?? null;
}

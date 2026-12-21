import { encode, plan, stamp } from "./sync";
import type { Line } from "./timing";

type Cue = { ms: number; lines: string[] };
const maxTime = 1_000 * 60_000;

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

function transcriptRows(text: string, durationMs?: number) {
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
    if (t.ms < 0 || t.ms >= end || t.text.startsWith("-->")) return null;
    if (cue && t.ms === cue.ms && !cue.lines.length) {
      if (t.text) cue.lines.push(t.text);
      continue;
    }
    if (cue && (t.ms <= cue.ms || !cue.lines.length)) return null;
    cues.push({ ms: t.ms, lines: t.text ? [t.text] : [] });
  }
  const last = cues.at(-1)?.lines;
  if (cues.length < 2 || !last?.length) return null;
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
  const rates = blocks
    .slice(0, -1)
    .map((b) => b.span / b.total)
    .sort((a, b) => a - b);
  const pace = rates.length >= 3 ? rates[Math.floor(rates.length / 2)] : 90;
  const rows: Line[] = [];
  const anchors = new Set<number>();
  for (const [i, cue] of blocks.entries()) {
    const { parts, weights, total } = cue;
    const outlier = rates.length >= 3 && cue.span > total * pace * 2.5;
    const span =
      i === blocks.length - 1 || outlier
        ? Math.min(cue.span, Math.round(total * pace))
        : cue.span;
    if (span < parts.length) return null;
    anchors.add(rows.length);
    let before = 0;
    for (const [j, text] of parts.entries()) {
      const ms =
        cue.ms + j + Math.round(((span - parts.length) * before) / total);
      rows.push({ ms, text });
      before += weights[j];
    }
  }
  return { rows, anchors, end };
}

function summary(rows: Line[], anchors: number) {
  return {
    lrc: encode(rows),
    estimated: rows.length > anchors,
    anchors,
  };
}

export function transcriptInfo(text: string, durationMs?: number) {
  const parsed = transcriptRows(text, durationMs);
  return parsed && summary(parsed.rows, parsed.anchors.size);
}

export function transcriptImport(text: string, durationMs?: number) {
  const parsed = transcriptRows(text, durationMs);
  if (!parsed) return null;
  const { rows, anchors, end } = parsed;
  if (rows.some((line) => /<\d{1,3}:[0-5]\d(?:[.:]\d+)?>/.test(line.text)))
    return null;
  if (rows.length === anchors.size) {
    const exact = summary(rows, anchors.size);
    return { ...exact, raw: exact.lrc };
  }
  const raw = rows
    .map((row, i) => (anchors.has(i) ? stamp(row.ms) : "") + row.text)
    .join("\n");
  const preview = plan(raw, end, "", { cues: true }).rows;
  if (
    preview.length !== rows.length ||
    preview.some(
      (row, i) =>
        row.text !== rows[i].text ||
        (anchors.has(i) && row.ms !== rows[i].ms) ||
        !Number.isSafeInteger(row.ms) ||
        row.ms <= (preview[i - 1]?.ms ?? -1) ||
        row.ms >= end,
    )
  )
    return null;
  const timed = durationMs && durationMs > 0 && Number.isFinite(durationMs);
  return { ...summary(timed ? preview : rows, anchors.size), raw };
}

export function transcriptEdits(
  preview: { raw: string; lrc: string },
  body: string,
): string | undefined {
  const lines = (value: string) => {
    const rows = value.split(/\r\n?|\n|\u2028|\u2029/);
    if (rows.at(-1) === "") rows.pop();
    return rows;
  };
  const clocked = lines(preview.lrc);
  const source = lines(preview.raw);
  const edited = lines(body);
  if (
    !clocked.length ||
    clocked.length !== edited.length ||
    clocked.length !== source.length
  )
    return;
  for (const [i, row] of clocked.entries()) {
    const prefix = row.match(/^\[\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?\]/)?.[0];
    if (!prefix || !edited[i].startsWith(prefix)) return;
    const anchored = source[i] === row;
    if (!anchored && source[i] !== row.slice(prefix.length)) return;
    const text = edited[i].slice(prefix.length);
    if (!text.trim() || /(?:\[|<)\d+:\d|\[[a-z]+:/i.test(text)) return;
    if (!anchored) edited[i] = text;
  }
  const raw = edited.join("\n");
  if (
    source.at(-1) !== clocked.at(-1) &&
    /[:：]/.test(edited.at(-1)!) &&
    plan(raw, maxTime).rows.length !== edited.length
  )
    return;
  return raw;
}

export function parseTranscript(
  text: string,
  durationMs?: number,
): string | null {
  return transcriptInfo(text, durationMs)?.lrc ?? null;
}

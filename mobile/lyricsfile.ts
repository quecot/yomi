import { remapMarks } from "./src/remap-marks";
import { encode } from "./src/sync";
import {
  active,
  parseLrc,
  validMarks,
  type Line,
  type WordMark,
} from "./src/timing";

// LRCLIB v1 sends a Lyricsfile alongside the traditional LRC. Read only
// the flat block sequence emitted for lines/words, never a general YAML
// document. No aliases, tags, nested values or implicit scalar coercion.
function textField(row: string) {
  if (!row?.startsWith("- text: ")) return;
  const value = row.slice(8).trimEnd();
  if (value.startsWith('"')) {
    try {
      const decoded = JSON.parse(value);
      if (typeof decoded === "string") return decoded;
    } catch {}
    return;
  }
  if (value.startsWith("'"))
    return /^'(?:[^']|'')*'$/.test(value)
      ? value.slice(1, -1).replaceAll("''", "'")
      : undefined;
  if (!/^[!&*|>[%{#\s]/.test(value)) return value;
}

function timeField(row: string, name: "start_ms" | "end_ms") {
  if (!row?.startsWith(name + ": ")) return NaN;
  const value = row.slice(name.length + 2);
  return /^\d{1,7}$/.test(value) ? Number(value) : NaN;
}

type TimedLine = Line & { lastStart: number };

function timedLine(rows: string[]): TimedLine | undefined {
  const text = textField(rows[0]);
  const ms = timeField(rows[1], "start_ms");
  const end = timeField(rows[2], "end_ms");
  if (!text || text.length > 600 || !(ms < end) || rows[3] !== "words:") return;
  const marks: WordMark[] = [];
  let at = 0,
    wordEnd: number | undefined;
  for (let i = 4; i < rows.length;) {
    const word = textField(rows[i++])?.trim();
    const start = timeField(rows[i++], "start_ms");
    // Some exports put the last word's onset in the line's end_ms field.
    // Accept it only as the final onset, with another word already present.
    if (!word || !(start >= ms && start <= end)) return;
    if (
      start === end &&
      (!marks.length ||
        i !== rows.length ||
        !/[\p{L}\p{N}]/u.test(word) ||
        !/[\p{L}\p{N}]/u.test(text.slice(0, at)))
    )
      return;
    if (wordEnd !== undefined) {
      if (wordEnd > start) return;
      if (wordEnd < start) marks.push({ at, ms: wordEnd });
    }
    while (/\s/.test(text[at] ?? "")) at++;
    if (!text.startsWith(word, at)) return;
    marks.push({ at, ms: start });
    at += word.length;
    wordEnd = rows[i]?.startsWith("end_ms:")
      ? timeField(rows[i++], "end_ms")
      : undefined;
    if (wordEnd !== undefined && !(wordEnd > start && wordEnd <= end)) return;
  }
  if (text.slice(at).trim() || !marks.length) return;
  const lastStart = marks.at(-1)!.ms;
  if (lastStart < end) marks.push({ at, ms: wordEnd ?? end });
  if (validMarks(marks, ms, text.length, end))
    return { text, ms, marks, lastStart };
}

function* timedLines(file: string) {
  const rows = file.split(/\r?\n/);
  const first = rows.indexOf("lines:") + 1;
  if (!first || !rows[first]) return;
  const indent = rows[first].match(/^ {0,8}(?=- text: )/)?.[0];
  if (indent === undefined) return;
  let block: string[] = [];
  for (let i = first; i < rows.length; i++) {
    const row = rows[i];
    if (!row.trim()) continue;
    if (row.startsWith(indent + "- ")) {
      if (block.length) yield timedLine(block);
      block = [];
    } else if (!row.startsWith(indent + " ")) break;
    block.push(row.trimStart());
  }
  if (block.length) yield timedLine(block);
}

// The two transcripts can have different words, repetitions and offsets.
// Keep the exact LRC text (including kanji correction keys) and take only
// unambiguous word times near the same verse. All *_ms values are absolute.
export function withWordSync(lrc: string, file: unknown) {
  if (
    typeof file !== "string" ||
    !file ||
    file.length > 250000 ||
    lrc.length > 80000 ||
    /\[offset:/i.test(lrc)
  )
    return lrc;
  const parts = lrc.split(/(\r?\n)/);
  const lines: (Line & { part: number })[] = [];
  for (let part = 0; part < parts.length; part += 2) {
    const rows = parseLrc(parts[part]);
    if (!rows.length) continue;
    if (rows.length > 1 || rows[0].ms < (lines.at(-1)?.ms ?? 0)) return lrc;
    lines.push({ ...rows[0], part });
  }

  const tolerance = 750;
  const proposed = new Map<number, TimedLine | null>();
  let last = -1,
    measured = 0;
  for (const line of timedLines(file)) {
    if (!line) continue;
    measured++;
    const first = active(lines, line.ms - tolerance) + 1;
    const end = active(lines, line.ms + tolerance - 1);
    // Skip dense/overlapping vocal tracks. Bound the work per verse.
    if (end - first > 5) continue;
    let match: { index: number; row: TimedLine } | undefined;
    for (let i = first; i <= end; i++) {
      const row = lines[i];
      if (row.marks || !row.text.trim() || row.text.length > 600) continue;
      const target = { text: row.text, ms: line.ms };
      const marks = remapMarks(line, target);
      if (!marks) continue;
      if (match) {
        match = undefined;
        break;
      }
      match = {
        index: i,
        row: { ...target, marks, lastStart: line.lastStart },
      };
    }
    if (!match || match.index < last) continue;
    last = match.index;
    proposed.set(last, proposed.has(last) ? null : match.row);
  }
  // Some records have the same chorus on a different cut, seconds apart.
  // A handful of accidental matches cannot establish the same recording.
  if (!measured || [...proposed.values()].filter(Boolean).length * 8 < measured)
    return lrc;

  // Resolve from the end so a backing vocal overlapping the next verse
  // can never push that verse, a silence or an existing timing out of place.
  let next = Infinity;
  for (let i = lines.length - 1; i >= 0; i--) {
    const row = lines[i];
    const candidate = proposed.get(i);
    const until = next;
    next = row.ms;
    const previous = lines[i - 1];
    if (
      !candidate?.marks ||
      candidate.ms <= (previous?.ms ?? -1) ||
      candidate.ms < (previous?.marks?.at(-1)?.ms ?? 0)
    )
      continue;
    const marks = candidate.marks;
    // A release may overlap the next verse. An onset never may.
    if (candidate.lastStart >= until) continue;
    if (marks.at(-1)!.ms > until) marks.pop();
    if (!validMarks(marks, candidate.ms, row.text.length, until)) continue;
    parts[row.part] = encode([candidate]);
    next = candidate.ms;
  }
  return parts.join("");
}

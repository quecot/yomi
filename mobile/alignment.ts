import { hiragana } from "../src/readings";
import { plan, validTiming } from "./src/sync";
import { parseLrc, validMarks, type Timing, type WordMark } from "./src/timing";

export type RequestTrack = {
  target: string;
  title: string;
  artist: string;
  duration: number;
  lines: string[];
};
export function validTrack(t: RequestTrack) {
  return (
    !!t &&
    typeof t.target === "string" &&
    /^[a-zA-Z0-9]{22}$/.test(t.target) &&
    [t.title, t.artist].every(
      (x) => typeof x === "string" && x.trim().length > 0 && x.length <= 240,
    ) &&
    Number.isSafeInteger(t.duration) &&
    t.duration >= 10000 &&
    t.duration <= 3600000 &&
    Array.isArray(t.lines) &&
    t.lines.length >= 2 &&
    t.lines.length <= 500 &&
    t.lines.every(
      (s) =>
        typeof s === "string" &&
        s.trim().length &&
        s.length <= 600 &&
        !/[\r\n]/.test(s),
    ) &&
    t.lines.join("").length <= 20000
  );
}
export const fold = (text: string) =>
  hiragana(text.normalize("NFKC").toLowerCase())
    .replace(/\p{Script=Latin}/gu, (x) => x.normalize("NFD")[0])
    .replace(/[^\p{L}\p{N}]/gu, "");
export function fromLrc(track: RequestTrack, lrc: string): Timing | null {
  const { duration, lines } = track;
  const ref = parseLrc(lrc);
  const marks = ref.filter((l) => fold(l.text));
  if (marks.length < 2 || marks.at(-1)!.ms > duration + 1000) return null;
  const p = plan(lines.join("\n"), duration, lrc);
  if (
    p.rows.length !== lines.length ||
    p.matched < Math.ceil(lines.length * 0.76) ||
    p.rows.some((l, i) => l.text !== lines[i])
  )
    return null;
  const starts = p.rows.map((l) => l.ms);
  const rests = ref
    .filter(
      (l) =>
        !l.text.trim() &&
        l.ms > starts[0] &&
        l.ms < duration &&
        !starts.includes(l.ms),
    )
    .map((l) => l.ms);
  const words = p.rows.flatMap((row) =>
    row.marks ? [{ ms: row.ms, marks: row.marks }] : [],
  );
  const timing = {
    duration,
    starts,
    rests: [...new Set(rests)],
    matched: p.matched,
    ...(p.estimated ? { unmatched: p.rows.flatMap((row, i) => row.estimated ? [i] : []) } : {}),
    ...(words.length ? { words } : {}),
  };
  return validTiming(timing, lines.length, duration) ? timing : null;
}

type Word = { word?: string; start?: number; end?: number };
export type Transcript = {
  transcription_info?: { duration?: number };
  segments?: Array<
    Word & {
      text?: string;
      words?: Word[];
      avg_logprob?: number;
      no_speech_prob?: number;
    }
  >;
};
type Point = { index: number; start: number; end: number; marks?: WordMark[] };
type Spoken = { text: string; start: number; end: number; measured: boolean };

// Only take whole, consecutive, timestamped words whose spelling matches
// this verse. Never turn the interpolated letter positions below into cues.
function wordMarks(text: string, words: Spoken[]) {
  if (words.length < 2 || words.some((w) => !w.measured)) return;
  const offsets = new Map<number, number>();
  let original = 0,
    syllables = "";
  for (const letter of text) {
    const normalized = fold(letter);
    if (normalized) {
      offsets.set(syllables.length, original);
      syllables += normalized;
    }
    original += letter.length;
  }
  if (syllables !== words.map((w) => w.text).join("")) return;
  const marks: WordMark[] = [];
  let pos = 0;
  for (const w of words) {
    const at = offsets.get(pos);
    if (at === undefined) return;
    marks.push({ at, ms: w.start });
    pos += w.text.length;
  }
  marks.push({ at: text.length, ms: words.at(-1)!.end });
  return validMarks(marks, words[0].start, text.length) ? marks : undefined;
}
const median = (values: number[]) =>
  values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

// Align letters rather than spaces. Japanese word boundaries, contractions,
// misspellings and backing vocals seldom agree between ASR and a lyric sheet.
// Affine gap costs allow unmatched sections without shifting an entire verse.
function correspond(a: string, b: string) {
  const width = b.length + 1;
  if (!a || !b || width * (a.length + 1) > 8_000_000) return null;
  const trace = new Uint8Array(width * (a.length + 1));
  const score = new Int32Array(width),
    vertical = new Int32Array(width).fill(-100);
  for (let i = 1; i <= a.length; i++) {
    let diag = score[0],
      horiz = -100;
    score[0] = -10 - i;
    for (let j = 1; j < width; j++) {
      const prev = score[j];
      const up = vertical[j] - 1,
        left = horiz - 1;
      vertical[j] = Math.max(up, prev - 11);
      horiz = Math.max(left, score[j - 1] - 11);
      const pair =
        diag + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 8 : -6);
      const best = Math.max(pair, vertical[j], horiz);
      trace[i * width + j] =
        (best === pair ? 0 : best === vertical[j] ? 1 : 2) |
        (up === vertical[j] ? 4 : 0) |
        (left === horiz ? 8 : 0);
      score[j] = best;
      diag = prev;
    }
  }
  let j = 0;
  for (let k = 1; k < width; k++) if (score[k] > score[j]) j = k;
  const result = new Int32Array(a.length).fill(-1);
  for (let i = a.length, gap = 0; i && j; ) {
    const d = trace[i * width + j],
      step = gap || d & 3;
    if (step === 1) {
      i--;
      gap = d & 4 ? 1 : 0;
    } else if (step === 2) {
      j--;
      gap = d & 8 ? 2 : 0;
    } else {
      i--;
      j--;
      if (a[i] === b[j]) result[i] = j;
    }
  }
  return result;
}

export function anchors(
  lines: string[],
  transcript: Transcript,
  duration: number,
) {
  const words: Spoken[] = [];
  for (const segment of transcript.segments ?? []) {
    if (
      (segment.no_speech_prob ?? 0) > 0.8 ||
      (segment.avg_logprob ?? 0) < -1.25
    )
      continue;
    for (const w of segment.words?.length
      ? segment.words
      : [{ ...segment, word: segment.text }]) {
      const start = Math.round((w.start ?? -1) * 1000),
        end = Math.round((w.end ?? -1) * 1000),
        text = fold(w.word || "");
      if (
        !text ||
        start < 0 ||
        end <= start ||
        end > duration + 500 ||
        start < (words.at(-1)?.start ?? 0)
      )
        continue;
      words.push({
        text,
        start,
        end: Math.min(end, duration),
        measured: !!segment.words?.length,
      });
    }
  }
  const lyric = lines.map(fold);
  const spoken = words.map((w) => w.text).join("");
  const path = correspond(lyric.join(""), spoken);
  if (!path) return [];
  const times = words.flatMap((w, word) =>
    Array.from({ length: w.text.length }, (_, i) => ({
      word,
      start: w.start + ((w.end - w.start) * i) / w.text.length,
      end: w.start + ((w.end - w.start) * (i + 1)) / w.text.length,
    })),
  );
  let cursor = 0;
  const matches: Point[] = [];
  for (const [index, line] of lyric.entries()) {
    const chars = path.subarray(cursor, cursor + line.length);
    cursor += line.length;
    const hit = chars.filter((x) => x >= 0);
    if (
      hit.length < Math.max(3, line.length * 0.52) ||
      chars.findIndex((x) => x >= 0) > line.length * 0.28 ||
      hit[hit.length - 1] - hit[0] > line.length * 1.65
    )
      continue;
    const start = Math.round(times[hit[0]].start),
      end = Math.round(times[hit[hit.length - 1]].end);
    if (
      start < (matches.at(-1)?.start ?? -400) + 400 ||
      end - start < 300 ||
      end - start > 18000
    )
      continue;
    const point: Point = { index, start, end };
    if (
      hit.length === line.length &&
      hit[hit.length - 1] - hit[0] + 1 === line.length
    ) {
      const first = times[hit[0]].word,
        last = times[hit[hit.length - 1]].word;
      const marks = wordMarks(lines[index], words.slice(first, last + 1));
      if (marks) point.marks = marks;
    }
    matches.push(point);
  }
  return matches;
}

export function fromAudio(
  track: RequestTrack,
  transcript: Transcript,
): Timing | null {
  const { duration, lines } = track;
  if (
    !transcript.transcription_info?.duration ||
    Math.abs(transcript.transcription_info.duration * 1000 - duration) > 1600
  )
    return null;
  const pts = anchors(lines, transcript, duration);
  const n = lines.length;
  if (
    pts.length < Math.max(4, n * 0.58) ||
    pts[0].index > n * 0.22 ||
    pts.at(-1)!.index < n * 0.8 - 1
  )
    return null;
  const steps = pts
    .slice(1)
    .map((p, i) => (p.start - pts[i].start) / (p.index - pts[i].index))
    .filter((t) => t >= 750 && t < 9500);
  if (steps.length < 3) return null;
  const stride = median(steps);
  const starts = Array<number>(n);
  const unmatched: number[] = [];
  const rests: number[] = [];
  let from = -1;
  for (const point of pts) {
    const gap = point.index - from;
    const start =
      from === -1
        ? Math.max(0, point.start - point.index * stride)
        : starts[from];
    for (let i = from + 1; i < point.index; i++) {
      unmatched.push(i);
      starts[i] = Math.round(
        from === -1
          ? start + ((point.start - start) * i) / point.index
          : start +
              Math.min(stride * 1.65, (point.start - start) / gap) * (i - from),
      );
    }
    starts[point.index] = point.start;
    from = point.index;
  }
  const last = pts.at(-1)!;
  for (let i = last.index + 1; i < n; i++) {
    unmatched.push(i);
    starts[i] = Math.round(last.start + stride * (i - last.index));
  }
  for (const [i, p] of pts.entries()) {
    const next = pts[i + 1];
    const stop = next?.start ?? duration;
    if (
      (next ? next.index === p.index + 1 : p.index === n - 1) &&
      stop - p.end > 6500
    )
      rests.push(p.end + 700);
  }
  // Some lyric sheets omit a final reprise. Only repeat a contiguous run
  // heard after the last written line. Keep the original text untouched.
  let reprises: Timing["reprises"];
  const measured = pts.slice();
  if (last.index === n - 1 && duration - last.end > 10000) {
    const tail = anchors(
      lines,
      {
        segments: transcript.segments?.filter(
          (s) => (s.start ?? 0) * 1000 > last.end + 500,
        ),
      },
      duration,
    );
    let run: Point[] = [];
    for (const p of tail) {
      const prev = run.at(-1);
      if (prev && (p.index !== prev.index + 1 || p.start - prev.end > 4500)) {
        if (run.length >= 4) break;
        run = [];
      }
      run.push(p);
    }
    if (
      run.length >= 4 &&
      run.reduce((sum, p) => sum + fold(lines[p.index]).length, 0) >= 24
    ) {
      reprises = run.map((p) => ({ index: p.index, ms: p.start }));
      measured.push(...run);
      if (run[0].start - last.end < 6500) rests.pop();
      if (duration - run.at(-1)!.end > 6500) rests.push(run.at(-1)!.end + 700);
    }
  }
  const words = measured.flatMap((p) =>
    p.marks ? [{ ms: p.start, marks: p.marks }] : [],
  );
  const timing = {
    duration,
    starts,
    rests,
    matched: pts.length,
    ...(unmatched.length ? { unmatched } : {}),
    reprises,
    ...(words.length ? { words } : {}),
  };
  return validTiming(timing, n, duration) ? timing : null;
}

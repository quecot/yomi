import { validMarks, type Line, type WordMark } from "./timing";
import { createWordClock, type WordClock } from "./word-clock";

const content = (node: Element) =>
  Array.from(node.childNodes).filter(
    (n) => n.nodeType !== node.ELEMENT_NODE || !(n as Element).classList.contains("interlude"),
  );
const base = (n: ChildNode) =>
  (n.nodeType === n.TEXT_NODE ? n : n.firstChild)?.textContent ?? "";

type Run = { at: number; part: HTMLElement; sweep: boolean };

// Reuse the live spans, including their fill, if new readings fit the same
// cuts. Never slice a late ruby across two spans or turn off a moving sweep.
function distribute(children: ChildNode[], pieces: Run[], live = false) {
  const runs: ((string | ChildNode)[] | undefined)[] = pieces.map(() => []);
  let i = 0, pos = pieces[0].at;
  for (const n of children) {
    const s = base(n);
    let offset = 0;
    while (offset < s.length) {
      while (i + 1 < pieces.length && pieces[i + 1].at <= pos + offset) i++;
      const stop = Math.min(s.length, (pieces[i + 1]?.at ?? Infinity) - pos);
      if (n.nodeType === n.TEXT_NODE) runs[i]?.push(s.slice(offset, stop));
      // A delayed katakana can conflict with one word while a correction
      // to another ruby in the same line can still be shown immediately.
      else if (live && (offset || stop !== s.length || pieces[i].sweep)) runs[i] = undefined;
      else runs[i]?.push(n);
      offset = stop;
    }
    pos += s.length;
  }
  runs.forEach((run, j) => { if (run) pieces[j].part.replaceChildren(...run); });
  return runs.every(Boolean);
}

function mount(node: Element, children: ChildNode[]) {
  const cue = node.querySelector(".interlude");
  node.replaceChildren(...children);
  if (cue) node.append(cue);
}

// Marks are positions in the untrimmed source. A ruby (including its rt)
// and a Unicode grapheme always move together, even on a syllable-timed LRC.
function phrases(node: Element, line: Line, until: number) {
  const { text, ms, marks } = line;
  if (
    !marks ||
    !validMarks(marks, ms, text.length, until) ||
    typeof Intl.Segmenter !== "function"
  )
    return;
  const start = text.length - text.trimStart().length,
    end = text.trimEnd().length;
  const units = [{ at: 0, ms }, ...marks].flatMap((mark, i, list) => {
    const next = list[i + 1];
    const from = Math.max(mark.at, start);
    const to = Math.min(next?.at ?? end, end);
    if (from >= to || !/[\p{L}\p{N}]/u.test(text.slice(from, to))) return [];
    return [
      { at: from, ms: mark.ms, until: next?.ms ?? until, measured: !!next },
    ];
  });
  if (units.length < 2) return;
  const children = content(node);
  if (children.map(base).join("") !== text.trim()) return;
  const allowed = new Set<number>();
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let pos = start;
  for (const n of children) {
    const s = base(n);
    allowed.add(pos);
    if (n.nodeType === node.TEXT_NODE) {
      const segments = graphemes.segment(s);
      for (const { index } of segments) allowed.add(pos + index);
    }
    pos += s.length;
  }
  units[0].at = start;
  const cuts: typeof units = [];
  for (const unit of units) {
    if (allowed.has(unit.at)) cuts.push(unit);
    else if (cuts.length) {
      const prior = cuts.at(-1)!;
      prior.until = unit.until;
      prior.measured = unit.measured;
    }
  }
  if (cuts.length < 2) return;
  const pieces = cuts.map((cut, i) => {
    const part = node.ownerDocument.createElement("span");
    part.className = "syllable";
    const span = cut.until - cut.ms;
    const word = text.slice(cut.at, cuts[i + 1]?.at ?? end).trim();
    // A long gap to the next line isn't necessarily a held final syllable.
    // Keep an explicit end when the source actually supplied one.
    const duration = cut.measured ? span : Math.min(span, 720);
    const sweep =
      duration >= 180 &&
      /[\p{L}\p{N}].*[\p{L}\p{N}]/u.test(word) &&
      !/[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u.test(
        word,
      );
    return { ...cut, part, duration, sweep };
  });
  distribute(children, pieces);
  for (const piece of pieces) {
    if (piece.sweep && piece.part.querySelector("ruby")) piece.sweep = false;
    if (piece.sweep) piece.part.classList.add("sweep");
  }
  mount(node, pieces.map((p) => p.part));
  return pieces;
}

function sameMarks(a?: WordMark[], b?: WordMark[]) {
  if (!a || !b) return a === b;
  return (
    a.length === b.length &&
    a.every((m, i) => m.at === b[i].at && m.ms === b[i].ms)
  );
}

export function phrasing() {
  const groups = new WeakMap<Element, ReturnType<typeof phrases>>();
  const guesses = new Map<
    number,
    {
      text: string;
      until?: number;
      source?: WordMark[];
      marks: WordMark[];
    }
  >();
  let current: Element | undefined,
    last = -3,
    lastFill = -1;
  let lit: HTMLElement | undefined;
  let pendingReading: (() => void) | undefined;

  // Only the caller knows whether the line times are trustworthy. Refining
  // a lyric can replace Line objects while retaining the live paragraphs.
  function schedule(
    rows?: readonly Line[],
    seasonal?: ReadonlyMap<number, readonly WordMark[]>,
    shared?: WordClock,
  ) {
    guesses.clear();
    if (
      !rows?.length ||
      (typeof matchMedia === "function" &&
        matchMedia("(prefers-reduced-motion: reduce)").matches)
    )
      return;
    const clock = shared ?? createWordClock(rows);
    for (let i = 0; i < rows.length; i++) {
      const { ms, text, marks } = rows[i];
      if (rows[i - 1]?.ms === ms || rows[i].estimated) continue;
      const until = rows[i + 1]?.ms;
      const boundary = until ?? marks?.at(-1)?.ms;
      const inferred = boundary !== undefined && (!marks || marks.length <= 2)
        ? clock(i, boundary).inferred(true) : undefined;
      const extra = rows[i + 1]?.estimated ? undefined : seasonal?.get(i);
      if (!inferred && !extra) continue;
      // Merge only for this layout. Keep a snapshot so an updated recording
      // at the same timestamp can never be covered by an old estimate.
      const source = marks?.map((mark) => ({ ...mark }));
      const display = [...(source ?? []), ...(inferred ?? [])];
      // A partial LRC can illuminate an entire ruby group too soon. Split
      // just the changing season, even on a final verse with no end mark.
      for (const cue of extra ?? [])
        if (!display.some((m) => m.at === cue.at || m.ms === cue.ms))
          display.push(cue);
      display.sort((a, b) => a.ms - b.ms);
      if (!validMarks(display, ms, text.length, until)) continue;
      guesses.set(ms, { text, until, source, marks: display });
    }
  }

  function prepare(node: Element, line: Line, until: number) {
    if (node === current) pendingReading = undefined;
    const guess = guesses.get(line.ms);
    if (
      guess &&
      (guess.until === undefined || guess.until === until) &&
      guess.text === line.text &&
      sameMarks(guess.source, line.marks)
    )
      line = { ...line, marks: guess.marks };
    if (!line.marks && !groups.has(node)) return;
    for (const span of node.querySelectorAll(".syllable"))
      span.replaceWith(...Array.from(span.childNodes));
    const parts = phrases(node, line, until);
    node.classList.toggle("word-timed", !!parts);
    if (parts) groups.set(node, parts);
    else groups.delete(node);
    if (node === current) last = -3;
  }
  // draw() replaces the text when readings arrive. Keep the live syllables;
  // only a reading that conflicts with their boundaries has to wait.
  function refresh(node: Element, line: Line, until: number) {
    if (node !== current) return prepare(node, line, until);
    const parts = groups.get(node);
    if (!parts || parts[0].part.parentNode === node) return;
    const children = content(node);
    if (children.map(base).join("") !== line.text.trim()) return prepare(node, line, until);
    pendingReading = distribute(children, parts, true) ? undefined : () => {
      mount(node, children);
      prepare(node, line, until);
    };
    mount(node, parts.map((p) => p.part));
  }
  function release() {
    current = undefined;
    lit?.style.removeProperty("--sung");
    lit = undefined;
    last = -3;
    pendingReading?.();
    pendingReading = undefined;
  }
  function update(node: Element | undefined, ms: number, motion = true) {
    if (current !== node) {
      release();
      current = node;
    }
    if (!node) return;
    const parts = groups.get(node);
    if (!parts) return;
    const next = parts.findLastIndex((p) => p.ms <= ms);
    const sounding = next >= 0 && ms < parts[next].until;
    const index = next * 2 + Number(sounding);
    if (last !== index) {
      last = index;
      lastFill = -1;
      lit?.style.removeProperty("--sung");
      lit = sounding ? parts[next].part : undefined;
      for (let i = 0; i < parts.length; i++) {
        parts[i].part.classList.toggle("awaiting", i > next);
        parts[i].part.classList.toggle("singing", sounding && i === next);
      }
    }
    if (!sounding || !lit) return;
    // The playback clock drives one text run. No layout reads, duplicated
    // lyrics or animation timers that would keep advancing through a pause.
    const p = parts[next];
    const duration = p.sweep ? p.duration : Math.min(240, p.duration);
    const u =
      motion && duration >= 80 ? Math.min(1, (ms - p.ms) / duration) : 1;
    const fill = Math.round(1000 * (p.sweep ? u : u * (2 - u)));
    if (fill === lastFill) return;
    lastFill = fill;
    lit.style.setProperty("--sung", fill / 10 + "%");
  }
  return { schedule, prepare, refresh, release, update };
}

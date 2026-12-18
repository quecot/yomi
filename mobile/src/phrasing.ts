import { validMarks, type Line } from "./timing";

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
    return [{ at: from, ms: mark.ms, until: next?.ms ?? until }];
  });
  if (units.length < 2) return;
  const children = Array.from(node.childNodes).filter(
    (n) =>
      !(
        n.nodeType === node.ELEMENT_NODE &&
        (n as Element).classList.contains("interlude")
      ),
  );
  const base = (n: ChildNode) =>
    (n.nodeType === node.TEXT_NODE ? n : n.firstChild)?.textContent ?? "";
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
    else if (cuts.length) cuts.at(-1)!.until = unit.until;
  }
  if (cuts.length < 2) return;
  const pieces = cuts.map((cut) => {
    const part = document.createElement("span");
    part.className = "syllable";
    return { ...cut, part };
  });
  let i = 0;
  pos = start;
  for (const n of children) {
    const s = base(n);
    let offset = 0;
    while (offset < s.length) {
      while (i + 1 < pieces.length && pieces[i + 1].at <= pos + offset) i++;
      const stop = Math.min(s.length, (pieces[i + 1]?.at ?? end) - pos);
      pieces[i].part.append(
        n.nodeType === node.TEXT_NODE ? s.slice(offset, stop) : n,
      );
      offset = stop;
    }
    pos += s.length;
  }
  const cue = node.querySelector(".interlude");
  node.replaceChildren(...pieces.map((p) => p.part));
  if (cue) node.append(cue);
  return pieces;
}

export function phrasing() {
  const groups = new WeakMap<Element, ReturnType<typeof phrases>>();
  let current: Element | undefined,
    last = -3;
  function prepare(node: Element, line: Line, until: number) {
    if (!line.marks && !groups.has(node)) return;
    for (const span of node.querySelectorAll(".syllable"))
      span.replaceWith(...Array.from(span.childNodes));
    const parts = phrases(node, line, until);
    node.classList.toggle("word-timed", !!parts);
    if (parts) groups.set(node, parts);
    else groups.delete(node);
    if (node === current) last = -3;
  }
  function update(node: Element | undefined, ms: number) {
    if (current !== node) {
      current = node;
      last = -3;
    }
    if (!node) return;
    const parts = groups.get(node);
    if (!parts) return;
    const next = parts.findLastIndex((p) => p.ms <= ms);
    const sounding = next >= 0 && ms < parts[next].until;
    const index = next * 2 + Number(sounding);
    if (last === index) return;
    last = index;
    for (let i = 0; i < parts.length; i++) {
      parts[i].part.classList.toggle("awaiting", i > next);
      parts[i].part.classList.toggle("singing", sounding && i === next);
    }
  }
  return { prepare, update };
}

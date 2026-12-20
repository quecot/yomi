import type { Ink } from "./art/index.js";
import type { Hit } from "./match";

type Piece = {
  text: Text;
  from: number;
  to: number;
  ruby: HTMLElement | null;
};

// Timings refer to untrimmed text. Count only the base of each ruby and
// walk through .syllable wrappers without counting readings or rest dots.
export function pieces(row: Element, source: string, hit: Hit) {
  const parts: Piece[] = [];
  const walker = row.ownerDocument.createTreeWalker(row, 4 /* SHOW_TEXT */);
  let offset = source.length - source.trimStart().length;
  while (offset < hit.end) {
    const text = walker.nextNode() as Text | null;
    if (!text) return [];
    const parent = text.parentElement!;
    if (parent.closest("rt, .interlude")) continue;
    if (!source.startsWith(text.data, offset)) return [];
    const from = Math.max(0, hit.at - offset);
    const to = Math.min(text.length, hit.end - offset);
    if (to > from) {
      const ruby = parent.closest<HTMLElement>("ruby");
      // The reading and its base must remain a single editable unit.
      if (ruby && (from !== 0 || to !== text.length)) return [];
      parts.push({ text, from, to, ruby });
    }
    offset += text.length;
  }
  return parts;
}

// The paragraph may wrap even inside a multiword trigger. Follow its
// widest visible run instead of placing the drawing between two lines.
function bounds(parts: Piece[], em: number) {
  const runs: { left: number; right: number; y: number }[] = [];
  for (const { text, from, to } of parts) {
    const range = text.ownerDocument.createRange();
    range.setStart(text, from);
    range.setEnd(text, to);
    for (const rect of range.getClientRects()) {
      if (!rect.width || !rect.height) continue;
      const y = (rect.top + rect.bottom) / 2;
      const prev = runs.at(-1);
      if (prev && Math.abs(prev.y - y) < em * .55) {
        prev.left = Math.min(prev.left, rect.left);
        prev.right = Math.max(prev.right, rect.right);
      } else runs.push({ left: rect.left, right: rect.right, y });
    }
  }
  return runs.sort((a, b) => (b.right - b.left) - (a.right - a.left))[0];
}

function apply(node: HTMLElement, style: Ink, transform: boolean) {
  const css = node.style;
  css.color = style.color ?? "";
  css.opacity = style.opacity === undefined ? "" : String(style.opacity);
  css.textShadow = style.shadow ?? "";
  const { x = 0, y = 0, scale = 1, scaleX = 1, scaleY = 1, rotate = 0 } = style;
  if (transform) {
    css.transform = "translate(" + x + "px," + y + "px) rotate(" + rotate +
      "rad) scale(" + scale * scaleX + "," + scale * scaleY + ")";
  } else {
    // Relative positioning keeps inline text and native ruby wrapping intact.
    css.left = x + "px";
    css.top = y + "px";
  }
}

const graphemes = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : undefined;
const empty: Ink = {};

// Keep the actual text selectable by the same DOM ranges as tap-to-seek.
// Only plain text gets temporary spans. Ruby nodes keep their listeners.
function decorate(parts: Piece[], word: string, row: Element, run: DOMRectLike, em: number) {
  const undo: (() => void)[] = [];
  const nodes: HTMLElement[] = [];
  const letters: HTMLElement[] = [];
  const atomic = parts.length === 1 && !parts[0].ruby &&
    /^[\p{Script=Latin}\p{M}·’'-]+$/u.test(word);
  const height = row.clientHeight;
  let transform = false;
  function restore() {
    for (const reset of undo) reset();
  }
  try {
    for (const { text, from, to, ruby } of parts) {
      if (ruby) {
        const previous = ruby.getAttribute("style");
        undo.push(() => {
          if (previous === null) ruby.removeAttribute("style");
          else ruby.setAttribute("style", previous);
        });
        ruby.style.position = "relative";
        nodes.push(ruby);
        continue;
      }
      const doc = text.ownerDocument;
      const wrapper = doc.createElement("span");
      wrapper.className = "word-ink";
      if (atomic && graphemes) {
        for (const { segment } of graphemes.segment(word)) {
          const letter = doc.createElement("span");
          letter.textContent = segment;
          letters.push(letter);
          wrapper.append(letter);
        }
      } else wrapper.textContent = text.data.slice(from, to);
      const before = doc.createTextNode(text.data.slice(0, from));
      const after = doc.createTextNode(text.data.slice(to));
      text.replaceWith(before, wrapper, after);
      nodes.push(wrapper);
      undo.push(() => {
        before.remove();
        after.remove();
        wrapper.replaceWith(text);
      });
    }
    if (atomic) {
      // A transformable box can change kerning or the line chosen by
      // text-wrap:balance. Use it only if the layout stays in place.
      const node = nodes[0];
      node.classList.add("word-box");
      const box = node.getBoundingClientRect();
      transform = row.clientHeight === height &&
        Math.abs(box.left - run.left) < 1 && Math.abs(box.right - run.right) < 1 &&
        Math.abs((box.top + box.bottom) * .5 - run.y) < em * .22;
      if (!transform) node.classList.remove("word-box");
    }
  } catch (error) {
    restore();
    throw error;
  }
  return {
    count: letters.length || 1,
    update(ink: Ink, glyphs: Ink[]) {
      if (letters.length) {
        apply(nodes[0], ink, transform);
        for (let i = 0; i < letters.length; i++) apply(letters[i], glyphs[i] ?? empty, transform);
      } else {
        const style = glyphs[0] ? { ...ink, ...glyphs[0],
          x: (ink.x ?? 0) + (glyphs[0].x ?? 0),
          y: (ink.y ?? 0) + (glyphs[0].y ?? 0),
        } : ink;
        for (const node of nodes) apply(node, style, transform);
      }
    },
    restore,
  };
}

type DOMRectLike = { left: number; right: number; y: number };

export function anchor(scroller: HTMLElement, row: Element, source: string, hit: Hit) {
  const parts = pieces(row, source, hit);
  const win = row.ownerDocument.defaultView;
  if (!parts.length || !win || !scroller.clientWidth) return;
  const style = win.getComputedStyle(row);
  const em = parseFloat(style.fontSize);
  if (!(em > 0)) return;
  const run = bounds(parts, em);
  if (!run) return;
  const ruby = parts.some(({ ruby }) => {
    const rt = ruby?.querySelector("rt");
    return rt?.textContent && rt.getClientRects().length;
  });
  const rect = row.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight) || 1.5 * em;
  const above = run.y - rect.top > lineHeight + .39 * em;
  const below = rect.bottom - run.y > lineHeight + .39 * em;
  const viewport = scroller.getBoundingClientRect();
  return {
    em, ruby, above, below,
    x: (run.left + run.right) / 2 - viewport.left + scroller.scrollLeft,
    y: run.y - viewport.top + scroller.scrollTop,
    width: run.right - run.left,
    ...decorate(parts, source.slice(hit.at, hit.end), row, run, em),
  };
}

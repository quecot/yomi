import type { WordClock } from "../word-clock";
import type { Line } from "../timing";
import type { Effect, Ink } from "./art/index.js";
import { anchor } from "./anchor";
import { sceneAt } from "./catalog";
import { drawScene, type Scene } from "./scene";
import { sequence, type EffectMode, type IllustratedCue } from "./sequence";

type Anchor = NonNullable<ReturnType<typeof anchor>>;

// The drawings that can change sides use their ruby pose to move below
// the word. The rest are anchored to one side (e.g. the cat rests on top).
const above = new Set((
  "city autumn sunrise lightning fire rain cat dog bird butterfly firefly " +
  "wind cloud rainbow night comet planet light rocket crown hat glasses"
).split(" "));
const either = new Set((
  "star moon love fireworks festival lantern bell mask umbrella gift balloon " +
  "clock dream memory letter secret goodbye promise wish mountain forest island " +
  "summer winter beach sky home eyes fist bread lemon chocolate ramen origami " +
  "fan bamboo diamond key camera dragon castle ghost mermaid treasure"
).split(" "));

function placement(id: string, target: Anchor, miniature: boolean) {
  if (miniature) {
    const below = target.above !== target.below ? target.above : target.ruby;
    const crowded = below ? target.below : target.above;
    const scale = crowded ? (target.ruby ? .52 : .63) : 1;
    // Keep clear of the reading even when the only free side is above.
    const gap = crowded ? .83 : 1.08;
    return { ruby: target.ruby, scale, dy: below ? gap : -gap - (target.ruby ? .47 : 0) };
  }
  const flip = either.has(id);
  const ruby = flip && target.above !== target.below ? target.above : target.ruby;
  const top = above.has(id) || (flip && !ruby);
  if (id === "dance" || id === "flight" || id === "snow")
    return { ruby, scale: target.above || target.below ? .8 : 1, dy: 0 };
  const crowded = top ? target.above : target.below;
  if (!crowded)
    return { ruby, scale: 1, dy: top && !ruby && target.ruby ? -.48 : 0 };
  // Use the leading between wrapped lines, without changing any line height.
  return {
    ruby,
    scale: target.ruby ? .55 : .68,
    dy: top ? (target.ruby ? -.48 : -.12) : .10,
  };
}

// One small, non-interactive canvas in the scroll content. Its position is
// measured only on entry/relayout and then follows native smooth scrolling.
export function createWordEffects(scroller: HTMLElement, mode: EffectMode = "all") {
  const canvas = scroller.ownerDocument.createElement("canvas");
  canvas.className = "word-art";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const seed = Math.floor(Math.random() * 1_000_000);
  let song: readonly Line[] | undefined, pass = 0;
  let plan: ReturnType<typeof sequence> | undefined;
  let plannedClock: WordClock | undefined;
  let verse: Element | undefined, cues: IllustratedCue[] = [], cue: IllustratedCue | undefined;
  let miniature: Scene | undefined;
  let target: Anchor | undefined;
  let previous = -1, still = false, ruby = false, scale = 1;
  let cx = 0, cy = 0, width = 0, height = 0;
  const room = { left: 0, right: 0 };

  function clear() {
    target?.restore();
    target = undefined;
    cue = undefined;
    miniature = undefined;
    previous = -1;
    canvas.remove();
  }
  function reset() {
    clear();
    verse = undefined;
    cues = [];
    song = undefined;
    plan = undefined;
    plannedClock = undefined;
  }
  function setMode(value: EffectMode) {
    if (value === mode) return;
    reset();
    mode = value;
  }

  function attach(row: Element, line: Line, next: IllustratedCue) {
    cue = next;
    target = anchor(scroller, row, line.text, next);
    if (!target) return;
    const { x, y, em } = target;
    miniature = sceneAt(next.effect, next.variant);
    const pose = placement(next.effect.id, target, !!miniature);
    ruby = pose.ruby;
    scale = pose.scale;
    width = Math.ceil(Math.min(scroller.clientWidth, target.width + em * 5));
    height = Math.ceil(em * 4.8);
    const left = Math.max(0, Math.min(scroller.clientWidth - width, x - width / 2));
    const top = Math.max(0, y - height / 2);
    cx = x - left;
    if (miniature) {
      const margin = Math.min(width * .5, 1.17 * em * scale);
      cx = Math.max(margin, Math.min(width - margin, cx));
    }
    room.left = Math.max(0, cx - target.width / 2) / scale;
    room.right = Math.max(0, width - cx - target.width / 2) / scale;
    cy = y - top + em * pose.dy;
    const density = Math.min(3, scroller.ownerDocument.defaultView?.devicePixelRatio || 1);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.style.left = left + "px";
    canvas.style.top = top + "px";
    ctx!.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    scroller.append(canvas);
  }

  // Advance from the same clock as the active lyric. No extra timer, no
  // queue of missed effects after a tab switch or a backwards seek.
  function update(
    row: Element | undefined,
    rows: readonly Line[],
    index: number,
    duration: number,
    ms: number,
    reduced: boolean,
    play = 0,
    title = "",
    clock?: WordClock,
  ) {
    if (!row || !rows[index]) {
      if (verse) { clear(); verse = undefined; }
      return;
    }
    if (song !== rows || pass !== play || plannedClock !== clock) {
      plannedClock = clock;
      song = rows;
      pass = play;
      plan = sequence(rows, duration, seed + play, mode, title, clock);
      verse = undefined;
    }
    if (row !== verse) {
      clear();
      verse = row;
      cues = plan!(index);
    }
    const next = cues.find(c => c.start <= ms && ms < c.until);
    if (next !== cue) {
      clear();
      if (next) attach(row, rows[index], next);
    }
    if (!target || !next) return;
    const t = reduced ? .48 : (ms - next.start) / (next.until - next.start);
    if (t === previous && reduced === still) return;
    previous = t;
    still = reduced;
    const { effect } = next;
    const ink: Ink = {}, glyphs: Ink[] = [];
    ctx!.clearRect(0, 0, width, height);
    if (t > 0) {
      ctx!.save();
      try {
        ctx!.translate(cx, cy);
        ctx!.scale(scale, scale);
        ctx!.beginPath();
        const frame: Parameters<Effect["draw"]>[0] = {
          ctx: ctx!, t, em: target.em, w: target.width / scale, h: target.em * 1.2,
          ruby, room, accent: effect.color, count: target.count,
          ink(style) { Object.assign(ink, style); },
          glyph(i, style) { glyphs[i] = { ...glyphs[i], ...style }; },
        };
        if (miniature) drawScene(miniature, frame);
        else effect.draw?.(frame);
      } finally {
        ctx!.restore();
      }
    }
    target.update(reduced ? {} : ink, reduced ? [] : glyphs);
  }
  return { update, reset, setMode };
}

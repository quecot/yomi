import type { Effect, Ink } from "./art/index.js";
import { presenter, glassPanel, type Expression } from "./miniatures";

type Frame = Parameters<Effect["draw"]>[0];
export type Scene = (frame: Pick<Frame, "t" | "accent" | "count" | "ink" | "glyph"> & {
  c: CanvasRenderingContext2D;
  fran(x: number, y: number, size?: number, tilt?: number, mood?: Expression): void;
  glass(x: number, y: number, width: number, height: number, radius?: number, tint?: string): void;
}) => void;

// New illustrations use a single 116 × 58 drawing grid. Their movements are
// local to the word, so scaling them never changes the verse's line height.
export function drawScene(scene: Scene, frame: Frame) {
  const { ctx: c, t, em, accent, count } = frame;
  const u = Math.min(1, t / .16);
  const enter = 1 - (1 - u) ** 3;
  const exit = Math.max(0, Math.min(1, (1 - t) / .19));
  const alpha = enter * exit * exit * (3 - 2 * exit);
  const size = (em / 58) * (.78 + .22 * enter + .045 * Math.sin(u * Math.PI)) * (.9 + .1 * exit);
  c.scale(size, size);
  c.globalAlpha *= alpha;
  c.lineCap = c.lineJoin = "round";
  function pixels(style: Ink) {
    const result = { ...style };
    if (style.x) result.x = style.x * em * alpha;
    if (style.y) result.y = style.y * em * alpha;
    return result;
  }
  frame.ink({ y: -.031 * em * Math.sin(t * Math.PI) });
  scene({
    c, t, accent, count,
    ink: style => frame.ink(pixels(style)),
    glyph: (i, style) => frame.glyph(i, pixels(style)),
    fran: (x, y, size, tilt, mood) => presenter(c, t, x, y, size, tilt, mood),
    glass: (x, y, w, h, r, tint) => glassPanel(c, t, x, y, w, h, r, tint),
  });
}

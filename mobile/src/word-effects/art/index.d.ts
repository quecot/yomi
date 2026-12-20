export type Ink = {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  color?: string;
  opacity?: number;
  shadow?: string;
};

export type Language = "es" | "ca" | "en" | "ja";

export interface Effect {
  id: string;
  color: string;
  duration: number;
  words: Record<Language, string[]>;
  // The drawing origin is the centre of the base text, excluding rt.
  // All dimensions are CSS pixels. A seek can land at any point in [0, 1].
  draw(frame: {
    ctx: CanvasRenderingContext2D;
    t: number;
    w: number;
    h: number;
    em: number;
    // Usable pixels outside each end of the word, in drawing coordinates.
    room?: { left: number; right: number };
    ruby: boolean;
    accent: string;
    count: number;
    ink(style: Ink): void;
    glyph(index: number, style: Ink): void;
  }): void;
}

export const catalog: readonly Effect[];

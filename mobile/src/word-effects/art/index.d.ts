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
  draw(frame: {
    ctx: CanvasRenderingContext2D;
    t: number;
    w: number;
    h: number;
    em: number;
    room?: { left: number; right: number };
    ruby: boolean;
    accent: string;
    count: number;
    ink(style: Ink): void;
    glyph(index: number, style: Ink): void;
  }): void;
}

export const catalog: readonly Effect[];

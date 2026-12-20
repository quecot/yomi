import type { Pen } from "../ink";
export type Portrait = {
  id: string;
  name: string;
  variants: readonly string[];
  festive: string; // Exclusive calendar costume, look 5.
  draw: (c: Pen, look: number, t: number) => void;
};

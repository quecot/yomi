import { catalog as originals, type Effect } from "./art/index.js";
import variants, { frequent } from "./variants/index.js";
import themes from "./themes/index.js";
import type { Scene } from "./scene";

export type Motif = Omit<Effect, "draw"> & {
  draw?: Effect["draw"];
  scenes: readonly Scene[];
};

export const catalog: readonly Motif[] = [
  ...originals.map(effect => ({ ...effect, scenes: variants[effect.id] })),
  ...themes,
].map(effect => frequent[effect.id]
  ? { ...effect, scenes: [...effect.scenes, ...frequent[effect.id]] }
  : effect);

export function variantCount(effect: Motif) {
  return effect.scenes.length + Number(!!effect.draw);
}

export function sceneAt(effect: Motif, variant: number): Scene | undefined {
  // The first 144 originals animate the letters directly in CSS pixels.
  // Preserve that choreography as their first option.
  return effect.scenes[variant - Number(!!effect.draw)];
}

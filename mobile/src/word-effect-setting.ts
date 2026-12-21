import type { WordClock } from "./word-clock";
import { t } from "./i18n";
import type { createWordEffects } from "./word-effects";
import type { EffectMode } from "./word-effects/sequence";
import type { Line } from "./timing";

type Player = ReturnType<typeof createWordEffects>;
type Library = { createWordEffects: typeof createWordEffects };
type Settings = { effects?: boolean; mode?: EffectMode };

// Keep the artwork, the dictionary and even the canvas out of the default
// path. A late download may initialize a player but never redraw an old line.
export function wordEffectSetting(
  input: HTMLInputElement,
  scroller: HTMLElement,
  load: () => Promise<Library>,
  notify: (text: string) => void,
  initial: Settings,
  save: (change: Settings) => void,
) {
  const doc = input.ownerDocument;
  const options = doc.getElementById("word-effect-modes") as HTMLFieldSetElement;
  const note = doc.getElementById("word-effects-note")!;
  let mode = initial.mode ?? "some";
  input.checked = initial.effects ?? false;
  let player: Player | undefined;
  let loading = false;
  function showMode() {
    options.hidden = options.disabled = !input.checked;
    for (const radio of options.querySelectorAll("input"))
      radio.checked = radio.value === mode;
    note.textContent = !input.checked ? t("Algunas palabras se animan al sonar")
      : t("{count} palabras clave", { count: mode === "some" ? 100 : 500 });
  }
  for (const radio of options.querySelectorAll("input")) {
    radio.onchange = () => {
      if (!input.checked || !radio.checked) return;
      mode = radio.value === "all" ? "all" : "some";
      save({ mode });
      player?.setMode(mode);
      showMode();
    };
  }
  showMode();
  function reset() {
    player?.reset();
  }
  function unavailable() {
    reset();
    player = undefined;
    input.checked = false;
    showMode();
    notify(t("No se pudieron mostrar los efectos. Vuelve a activarlos para reintentar."));
  }
  async function prepare() {
    loading = true;
    try {
      const library = await load();
      if (input.checked) player = library.createWordEffects(scroller, mode);
    } catch {
      if (input.checked) unavailable();
    } finally {
      loading = false;
    }
  }
  function apply(settings: Settings) {
    if (settings.mode && mode !== settings.mode) {
      mode = settings.mode;
      player?.setMode(mode);
    }
    input.checked = settings.effects ?? input.checked;
    showMode();
    if (!input.checked) {
      reset();
      player = undefined;
    } else if (!loading && !player) void prepare();
  }
  input.onchange = () => {
    save({ effects: input.checked });
    apply({ effects: input.checked });
  };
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
    if (!input.checked) return;
    if (!player) {
      if (row && !loading) void prepare();
      return;
    }
    try {
      player.update(row, rows, index, duration, ms, reduced, play, title, clock);
    } catch {
      // A missing browser capability must never interrupt playback or seeking.
      unavailable();
    }
  }
  return { reset, update, apply, relabel: showMode };
}

import { profileKey } from "./profile";
import { t } from "./i18n";
import type { createWordEffects } from "./word-effects";
import type { EffectMode } from "./word-effects/sequence";
import type { Line } from "./timing";

type Player = ReturnType<typeof createWordEffects>;
type Library = { createWordEffects: typeof createWordEffects };

// Keep the artwork, the dictionary and even the canvas out of the default
// path. A late download may initialize a player but never redraw an old line.
export function wordEffectSetting(
  input: HTMLInputElement,
  scroller: HTMLElement,
  load: () => Promise<Library>,
  notify: (text: string) => void,
) {
  const key = profileKey("word-effects");
  const modeKey = profileKey("word-effect-mode");
  const doc = input.ownerDocument;
  const storage = doc.defaultView!.localStorage;
  const options = doc.getElementById("word-effect-modes") as HTMLFieldSetElement;
  const note = doc.getElementById("word-effects-note")!;
  let mode: EffectMode = storage.getItem(modeKey) === "all" ? "all" : "some";
  input.checked = storage.getItem(key) === "on";
  let player: Player | undefined;
  let loading = false;
  function showMode() {
    options.hidden = options.disabled = !input.checked;
    note.textContent = !input.checked ? t("Algunas palabras se animan al sonar")
      : t("{count} palabras clave", { count: mode === "some" ? 100 : 500 });
  }
  for (const radio of options.querySelectorAll("input")) {
    radio.checked = radio.value === mode;
    radio.onchange = () => {
      if (!input.checked || !radio.checked) return;
      mode = radio.value === "all" ? "all" : "some";
      storage.setItem(modeKey, mode);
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
  input.onchange = () => {
    storage.setItem(key, input.checked ? "on" : "off");
    showMode();
    if (!input.checked) {
      reset();
      player = undefined;
    } else if (!loading && !player) void prepare();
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
  ) {
    if (!input.checked) return;
    if (!player) {
      if (row && !loading) void prepare();
      return;
    }
    try {
      player.update(row, rows, index, duration, ms, reduced, play, title);
    } catch {
      // A missing browser capability must never interrupt playback or seeking.
      unavailable();
    }
  }
  return { reset, update, relabel: showMode };
}

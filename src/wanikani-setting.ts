import { locale, t } from "./i18n";
import { profileKey } from "./profile";
import type { sheets } from "./sheets";
import type { WaniKaniRequest, waniKaniView } from "../wanikani";

type Status = ReturnType<typeof waniKaniView>;

export function waniKaniSetting(
  modal: ReturnType<typeof sheets>,
  request: (body: WaniKaniRequest) => Promise<Status>,
  redraw: () => void,
  furigana: () => boolean,
) {
  const el = (id: string) => document.getElementById("wanikani-" + id)!;
  const open = el("open");
  const token = el("token") as HTMLInputElement;
  const submit = el("save") as HTMLButtonElement;
  const disconnect = el("disconnect") as HTMLButtonElement;
  const unlink = disconnect.querySelector("span")!;
  const toggle = document.getElementById("hide-learned") as HTMLInputElement;
  const detail = el("enabled") as HTMLInputElement;
  const scene = document.querySelector(".wk-scene")!;
  const key = profileKey("wanikani");
  const cached = localStorage.getItem(key);
  let connected = cached !== null;
  let current = cached === "paused" ? null : cached;
  const learned = new Set(current ?? "");
  let timer = 0;
  let pending: WaniKaniRequest | undefined;
  let refreshPending = false;
  let failedToggle = false;
  let expired = false;

  function relabel() {
    const count = learned.size
      ? t("{count} kanji en Guru o más", {
          count: learned.size.toLocaleString(locale),
        })
      : t("Ningún kanji en Guru");
    const summary = current === null ? t("En pausa") : count;
    const prompt = expired ? t("Vuelve a conectar") : "";
    const note = el("note");
    note.textContent = failedToggle
      ? t("No se ha podido guardar el cambio.")
      : connected
        ? summary
        : prompt;
    note.hidden = !note.textContent;
    el("rule").textContent =
      prompt ||
      t("Oculta la lectura cuando cada kanji de una palabra alcanza Guru.");
    el("count").textContent = summary;
    el("status").hidden = current === null || furigana();
  }
  function render() {
    toggle.parentElement!.hidden = !connected;
    toggle.checked = detail.checked = current !== null;
    el("rule").hidden = connected;
    el("form").hidden = connected;
    el("account").hidden = !connected;
    scene.toggleAttribute("data-demo", !connected);
    for (const ruby of scene.querySelectorAll("ruby")) {
      const kanji = ruby.firstChild!.textContent!;
      ruby.classList.toggle(
        "learned",
        connected ? learned.has(kanji) : kanji === "月",
      );
    }
    relabel();
  }
  function tokenError(invalid = false) {
    token.setAttribute("aria-invalid", String(invalid));
    modal.label(
      "wanikani-error",
      invalid ? "El token no es válido." : undefined,
    );
  }
  function update(state: Status) {
    if (state.connected) expired = false;
    else if (connected) expired = state.revoked;
    connected = state.connected;
    failedToggle = false;
    if (connected) {
      token.value = "";
      tokenError();
    }
    const changed = current !== state.learned;
    current = state.learned;
    try {
      if (connected) localStorage.setItem(key, current ?? "paused");
      else localStorage.removeItem(key);
    } catch {}
    if (changed) {
      learned.clear();
      for (const char of current ?? "") learned.add(char);
      redraw();
    }
    render();
  }
  function busy(change: WaniKaniRequest, saving: boolean) {
    for (const control of [toggle, detail, submit, disconnect])
      control.disabled = saving;
    modal.busy(saving);
    if (change.token) {
      token.readOnly = saving;
      modal.label(submit, saving ? "Conectando…" : "Conectar");
    }
    if (change.disconnect)
      modal.label(unlink, saving ? "Desconectando…" : "Desconectar");
  }
  async function sync(change: WaniKaniRequest) {
    const editing = change.enabled !== undefined || change.disconnect;
    pending = change;
    if (editing) {
      modal.label("wanikani-account-error");
      busy(change, true);
    }
    let delay = 3600000;
    try {
      const state = await request(change);
      if (pending !== change) return;
      delay = state.refreshIn;
      if (change.token && !state.connected) {
        tokenError(true);
        return;
      }
      update(state);
      if (change.disconnect) modal.back();
      else if (change.token) document.getElementById("sheet-title")!.focus();
    } catch {
      if (pending !== change) return;
      if (change.token) {
        modal.label("wanikani-error", "No se ha podido conectar.");
      } else if (editing) {
        failedToggle = modal.active() === "prefs";
        modal.label(
          "wanikani-account-error",
          change.disconnect
            ? "No se ha podido desconectar."
            : "No se ha podido guardar el cambio.",
        );
      }
      render();
    } finally {
      if (editing) busy(change, false);
      if (pending === change) {
        pending = undefined;
        window.clearTimeout(timer);
        if (refreshPending) {
          refreshPending = false;
          resume();
        } else timer = window.setTimeout(resume, delay);
      }
    }
  }
  function resume() {
    if (document.hidden) return;
    if (pending) refreshPending = true;
    else void sync({});
  }
  open.onclick = () => {
    tokenError();
    failedToggle = false;
    modal.label("wanikani-account-error");
    relabel();
    modal.show("wanikani");
  };
  for (const control of [toggle, detail]) {
    control.onchange = () => void sync({ enabled: control.checked });
  }
  token.oninput = () => tokenError();
  token.form!.onsubmit = (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const value = token.value.trim();
    if (!/^[\x21-\x7e]{1,256}$/.test(value)) return tokenError(true);
    tokenError();
    void sync({ enabled: true, token: value });
  };
  disconnect.onclick = () => {
    modal.confirm(
      "¿Desconectar WaniKani?",
      t("Se borrarán el token y los kanji guardados en este perfil."),
      "Desconectar",
      () => void sync({ disconnect: true }),
    );
  };
  modal.bind(el("note"), relabel);
  render();
  return { learned, resume, relabel };
}

import { bindProfile, guest, profileCleared, profileKey, profilePath } from "./profile";
import { t, sourceLabel, seconds, localize, locale } from "./i18n";
import { watchInstall } from "./install";
import { trackInput, lyricFocus } from "./focus";
import { lyricTap } from "./lyric-tap";
import { keepScreenOn } from "./screen";
import { playbackChannel, type Snapshot } from "./live";
import { anchor, readPlayhead, reconcile } from "./playhead";
import { readingSync } from "./reading-sync";
import { lyricPreferenceSync } from "./lyric-preference-sync";
import { validLyricChoice, type LyricPreferences } from "./lyric-preferences";
import { passport } from "./passport";
import type { ReadingState } from "./reading-state";
import { sheets } from "./sheets";
import { createScrubber } from "./scrub";
import { playbackDrawer } from "./playback-drawer";
import { interludes } from "./interludes";
import { phrasing } from "./phrasing";
import { lyricTargets, timingHandoff } from "./timing-handoff";
import { correctedReadings, liveWordClock } from "./live-word-clock";
import type { WordClock } from "./word-clock";
import { bestReference } from "./references";
import { remapMarks } from "./remap-marks";
import { wordEffectSetting } from "./word-effect-setting";
import { isRestMarker } from "./rests";
import { transcriptEdits, transcriptImport } from "./transcript";
import { katakanaPlan, katakanaSegments, readingSpans } from "./katakana";
import { journeyView, type LyricView } from "./journey-view";
import { ticketFor } from "./carriage";
import { turntableView } from "./turntable";
import {
  isSeason,
  planSeasons,
  seasonAt,
  songSeason,
  type SeasonPlan,
} from "./song-season";
import { calendarSeason, type Season } from "./daylight";
import {
  plan,
  encode,
  stamp,
  originalText,
  referenceLines,
  validTiming,
  type Plan,
} from "./sync";
import {
  active,
  parseLrc,
  validMarks,
  sample,
  bestMatch,
  instrumentalMatch,
  instrumentalVersion,
  formatTime,
  simpleTitle,
  type Timing,
  type Lyrics,
  type Song,
  type Line,
} from "./timing";
import { hasKanji, hiragana, type Segment } from "../../src/readings";
declare const KANA_URL: string;
declare const ENGLISH_URL: string;
declare const WORD_EFFECTS_URL: string;
const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const sheet = el("sheet") as HTMLDialogElement;
const lines = el("lines"),
  scroller = el("scroll");
bindProfile();
localize(refreshLanguage);
trackInput(document);
const verseFocus = lyricFocus(lines, scroller, () => follow(false));
const breaks = interludes(lines);
const accents = phrasing();
const preferences = lyricPreferenceSync(
  localStorage,
  request => api("lyric-preferences", request),
  preferencesChanged,
  () => toast(t("No se pudo guardar el cambio. Vuelve a intentarlo.")),
);
const display = preferences.get("display");
const wordEffects = wordEffectSetting(
  input("word-effects"),
  scroller,
  () => import(WORD_EFFECTS_URL),
  toast,
  display,
  change => preferences.edit("display", change),
);
let waiting: HTMLElement | undefined;
let landscape: ReturnType<typeof journeyView> | undefined;
const storedView = localStorage.getItem(profileKey("lyric-background"));
let lyricView: LyricView = storedView === "off" ? "plain"
  : storedView === "scenery" ? "scenery" : "both";
let seasons: SeasonPlan = { changes: [] };
let seasonOverride: Season | null = null;
let seasonWrite = 0;
const seasonPicker = el("season") as HTMLSelectElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Both wide layouts keep the toolbar open. Only a phone has a draggable row.
const desktop = matchMedia("(min-width: 900px) and (min-height: 480px) and (pointer: fine)");
const landscapePhone = matchMedia(
  "(orientation: landscape) and (min-width: 540px) and (max-height: 600px) and (pointer: coarse)",
);
const wideLayout = () => desktop.matches || landscapePhone.matches;
const record = turntableView(el("turntable") as HTMLCanvasElement);
const drawer = playbackDrawer(el("controls-toggle"), reduced, () => center(!landscapePhone.matches));
const click = (id: string, fn: () => void) => (el(id).onclick = fn);
const toggleTools = el("tools-toggle");
function tools(open: boolean) {
  el("tools").hidden = !open;
  toggleTools.setAttribute("aria-expanded", String(open));
  toggleTools.setAttribute(
    "aria-label",
    open ? t("Ocultar herramientas") : t("Mostrar herramientas"),
  );
}
toggleTools.onclick = () => tools(!!el("tools").hidden);
document.addEventListener(
  "pointerdown",
  (e) => {
    if (
      !wideLayout() &&
      !el("tools").hidden &&
      !sheet.open &&
      !toggleTools.parentElement!.contains(e.target as Node)
    )
      tools(false);
  },
  true,
);
document.addEventListener("keydown", (e) => {
  if (wideLayout() || e.key !== "Escape" || sheet.open || el("tools").hidden) return;
  tools(false);
  toggleTools.focus({ preventScroll: true });
});
let canControl = false;
let connected = false,
  manual = false,
  track: Song | undefined,
  rows: Line[] = [],
  timed = false,
  following = true,
  current = -1,
  offset = 0,
  clock = anchor(0, 0);
let revision = 0,
  lookup = 0,
  pollTimer = 0,
  noticeTimer = 0,
  request: AbortController | undefined;
let furigana = display.furigana ?? true,
  worker: Worker | undefined,
  parts: Segment[][] | undefined;
let katakana = display.katakana ?? false;
let englishWorker: Worker | undefined;
let phonetics: Segment[][] | undefined;
let trackRevision = -1,
  choiceChanged = false,
  playbackPass = 0,
  stateRequest = -1,
  saving = 0;
const cache = new Map<
  string,
  Lyrics & { source: string; trackRevision: number }
>();
function toast(text: string) {
  el("notice").innerText = text;
  el("notice").hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => (el("notice").hidden = true), 3200);
}
const modal = sheets(sheet),
  show = modal.show;
const album = passport(sheet, modal, reduced, body => api("passport", body), () => {
  // Landscape phones and desktops keep their tools permanently visible.
  if (wideLayout() || el("tools").hidden) return;
  const returnFocus = toggleTools.parentElement!.contains(document.activeElement);
  tools(false);
  if (returnFocus) toggleTools.focus({ preventScroll: true });
});
for (const anchor of document.querySelectorAll<HTMLAnchorElement>(".privacy-link")) {
  anchor.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    show("privacy");
  };
}
click("authorize", () => show("permission"));
const callbackAddress = el("copy").textContent!;
click("copy", async () => {
  try {
    await navigator.clipboard.writeText(callbackAddress);
    modal.label("copy", "Dirección copiada");
    setTimeout(() => {
      modal.bind(el("copy"));
      el("copy").textContent = callbackAddress;
    }, 2000);
  } catch {}
});
let eraseAfter = 0;
function updatePermissionNotice() {
  const date = eraseAfter && new Intl.DateTimeFormat(locale, {
    dateStyle: "medium", timeStyle: "short",
  }).format(eraseAfter);
  const message = date ? t("Vuelve a conectar Spotify antes del {date} para conservar tu biblioteca, tus correcciones y tus pasaportes. Después se borrarán.", { date }) : "";
  for (const id of ["reconnect-deadline", "settings-deadline"]) {
    const note = el(id);
    note.hidden = !message;
    note.textContent = message;
  }
  for (const id of ["connect", "link"])
    el(id).textContent = date ? t("Volver a conectar Spotify") : t("Conectar Spotify");
}
const disconnect = el("disconnect") as HTMLFormElement;
const eraseButton = disconnect.querySelector("button")!;
const eraseError = el("disconnect-error");
disconnect.onsubmit = event => {
  event.preventDefault();
  if (eraseButton.disabled) return;
  eraseError.hidden = true;
  modal.confirm(
    connected ? "¿Desconectar Spotify?" : "¿Borrar los datos de este perfil?",
    t("Se borrarán la biblioteca, las correcciones, los ajustes por canción y los pasaportes de este perfil en todos tus dispositivos. No se puede deshacer. Si solo quieres salir de este dispositivo, elige Cerrar sesión."),
    connected ? "Desconectar y borrar" : "Borrar datos",
    async () => {
      if (eraseButton.disabled) return;
      eraseButton.disabled = true;
      modal.busy(true);
      try {
        const result = await api("disconnect", { confirm: "erase-profile" }, undefined, false);
        if (!Number.isSafeInteger(result?.epoch)) throw new Error("Missing confirmation");
        profileCleared(result.epoch);
      } catch {
        eraseError.hidden = false;
        modal.label("disconnect-error", "No se pudo completar el borrado. Vuelve a intentarlo.");
        eraseError.scrollIntoView?.({ block: "nearest" });
      } finally {
        modal.busy(false);
        eraseButton.disabled = false;
      }
    },
  );
};
for (const id of ["link", "connect"]) click(id, () => {
  if (eraseAfter) return (el("reconnect-form") as HTMLFormElement).requestSubmit();
  if (!guest) return show("setup");
  // The Worker supplies the public Client ID for the second listener.
  const client = input("client");
  client.disabled = true;
  client.form!.requestSubmit();
});
function updateSeasonPicker() {
  seasonPicker.value = seasonOverride ?? "";
  el("season-note").textContent =
    !seasonOverride && seasons.changes.length
      ? t("Cambia con la letra")
      : t("Solo para esta canción");
}
let accentsScheduled = false;
let wordClock: WordClock | undefined;
let displayReadings: Segment[][] | undefined;
function rebuildClock(title: string, duration?: number) {
  wordClock = timed ? liveWordClock(rows, displayReadings) : undefined;
  seasons = planSeasons(title, rows, timed, duration, wordClock);
}
function scheduleAccents(source?: readonly Line[]) {
  accentsScheduled = !!source?.length;
  accents.schedule(source, seasonOverride ? undefined : seasons.pulses, wordClock);
}
function refreshSeasonPulses(previous: Season | null) {
  if (!track || !accentsScheduled || !seasons.pulses || !!previous === !!seasonOverride)
    return;
  wordEffects.reset();
  scheduleAccents(rows);
  for (const i of seasons.pulses.keys())
    accents.prepare(lines.children[i], rows[i], rows[i + 1]?.ms ?? track.duration);
}
async function changeSeason(song: Song) {
  if (song.id !== onlineSong()?.id) {
    modal.finish();
    toast(t("Ha cambiado la canción"));
    return;
  }
  const value = seasonPicker.value;
  const season = isSeason(value) ? value : null;
  if (seasonPicker.disabled || seasonOverride === season) return;
  const previous = seasonOverride;
  seasonPicker.disabled = true;
  seasonOverride = season;
  refreshSeasonPulses(previous);
  modal.finish();
  paint(false);
  try {
    const saved = await api("season", { target: song.id, season });
    if (saved.season !== season) throw new Error("Unexpected season");
  } catch {
    if (song.id === onlineSong()?.id) {
      seasonOverride = previous;
      refreshSeasonPulses(season);
      paint(false);
    }
    toast(t("No se pudo guardar la estación. Vuelve a intentarlo."));
  } finally {
    seasonWrite++;
    seasonPicker.disabled = false;
    if (modal.active() === "prefs") updateSeasonPicker();
  }
}
function refreshSettings() {
  const song = onlineSong();
  el("season-setting").hidden = !song;
  updateSeasonPicker();
  seasonPicker.onchange = song ? () => void changeSeason(song) : null;
  const mark = el("mark-instrumental") as HTMLButtonElement;
  const instrumental = noLyrics;
  mark.hidden = !song;
  mark.textContent = instrumental ? t("Quitar la marca «Sin letra»") : t("Marcar como «Sin letra»");
  if (instrumental) mark.setAttribute("aria-describedby", "scene-detail");
  else mark.removeAttribute("aria-describedby");
  mark.onclick = () => {
    if (song) void setInstrumental(song, !instrumental, mark);
  };
  el("resync").hidden = manual || !shown;
  el("authorize").hidden = !connected || canControl;
  el("timing").hidden = !timed || manual;
  el("back").hidden = !manual;
  el("connect").hidden = connected;
  eraseButton.textContent = connected ? t("Desconectar Spotify") : t("Borrar datos de este perfil");
  disconnect.toggleAttribute("data-recovery", !connected);
  el("edit").hidden = !furigana || !lines.querySelector("ruby:not(.phonetic)");
}
// Re-label the mounted controls in place. Changing language must not seek,
// restart the scene or run any song, translation or lyric lookup again.
function refreshLanguage() {
  updatePermissionNotice();
  tools(!el("tools").hidden);
  drawer.relabel();
  scrubber.relabel();
  wordEffects.relabel();
  album.relabel();
  landscape?.relabel();
  updatePlay();
  viewButton();
  el("offset").innerText = seconds(offset);
  if (shown) {
    label(estimatedLabel);
    bookmark(savedEntry);
    scroller.setAttribute("aria-label", lines.inert ? t("Mostrar la letra") : t("Letra"));
  } else if (noLyrics) scroller.setAttribute("aria-label", t("Instrumental"));
  else if (landscape) scroller.setAttribute("aria-label", t("Buscando letra"));
  relabelEmpty?.();
  if (!el("initial").hidden && (failures || denied))
    el("initial").textContent = denied ? inviteError() : t("No se pudo consultar Spotify. Reintentando…");
  if (modal.active() === "prefs") refreshSettings();
  if (input("kana").validity.customError)
    input("kana").setCustomValidity(t("Usa hiragana"));
  modal.relabel();
  center();
}
click("settings", () => {
  eraseError.hidden = true;
  refreshSettings();
  show("prefs");
});
function setOffset(ms: number) {
  if (offset !== ms) releaseTiming();
  offset = Math.max(-30000, Math.min(30000, ms));
  el("offset").innerText = seconds(offset);
}
for (const [id, value] of Object.entries({ minus: -100, plus: 100, offset: 0 }))
  click(id, () => {
    if (!track || manual) return;
    setOffset(value ? offset + value : 0);
    preferences.edit(track.id, { offset });
  });
function preferencesChanged(target: string, state: LyricPreferences, prior: LyricPreferences) {
  if (target === "display") {
    if (state.furigana !== undefined && state.furigana !== furigana) {
      furigana = state.furigana;
      applyToggle();
    }
    if (state.katakana !== undefined && state.katakana !== katakana)
      applyKatakana(state.katakana);
    if (state.effects !== prior.effects || state.mode !== prior.mode)
      wordEffects.apply(state);
    if (modal.active() === "prefs") refreshSettings();
    return;
  }
  const different = (state.choice ?? null) !== (prior.choice ?? null);
  if (different) cache.delete(target);
  const song = onlineSong();
  if (!song || song.id !== target) return;
  setOffset(state.offset ?? 0);
  // The next playback sample retries a deferred change after an editor closes.
  if (different) {
    choiceChanged = true;
    if (stateRequest !== lookup && !deferSync() && !document.hidden)
      void load(song, true);
  }
}
function applyToggle() {
  wordEffects.reset();
  el("ruby").setAttribute("aria-pressed", String(furigana));
  lines.classList.toggle("no-ruby", !furigana);
  endReadingEdit();
  if ((furigana || refining) && !parts && typeof Worker !== "undefined")
    annotate();
  center();
}
click("ruby", () => {
  furigana = !furigana;
  preferences.edit("display", { furigana });
  applyToggle();
});
input("katakana").checked = katakana;
input("katakana").onchange = () => {
  applyKatakana(input("katakana").checked);
  preferences.edit("display", { katakana });
};
function applyKatakana(enabled: boolean) {
  wordEffects.reset();
  katakana = input("katakana").checked = enabled;
  if (katakana) readKatakana();
  else {
    englishWorker?.terminate();
    englishWorker = undefined;
    phonetics = undefined;
    lines.querySelectorAll("ruby.phonetic").forEach((node) => {
      node.replaceWith(node.firstChild!);
    });
    lines.classList.remove("katakana");
    // A long ruby can cover more than one measured syllable. Restore the
    // original boundaries as soon as the phonetic reading is removed.
    if (timed && track)
      rows.forEach((line, i) =>
        accents.prepare(lines.children[i], line, rows[i + 1]?.ms ?? track!.duration),
      );
    center();
  }
}
// An LRC separator after a timestamp is not part of the left margin.
// Trim only the rendered text so saved lyrics and kanji correction keys
// keep their original whitespace and token indices.
function trimVerseEdges(node: Element) {
  node.normalize();
  const first = node.firstChild;
  const last = node.lastChild;
  if (first?.nodeType === node.TEXT_NODE)
    first.textContent = first.textContent!.trimStart();
  if (last?.nodeType === node.TEXT_NODE)
    last.textContent = last.textContent!.trimEnd();
}
function drawKatakana(result: Segment[][]) {
  if (!katakana) return;
  phonetics = result;
  lines.classList.add("katakana");
  draw();
}
function readKatakana() {
  if (!katakana || !rows.length) return;
  const plan = katakanaPlan(rows.map((line) => line.text));
  if (!plan) return;
  const { language, lines: texts } = plan;
  if (language !== "en") {
    drawKatakana(texts.map((text) => katakanaSegments(text, language)));
    return;
  }
  if (typeof Worker === "undefined") return;
  const failed = () => {
    englishWorker?.terminate();
    englishWorker = undefined;
    if (katakana) toast(t("No se pudo cargar la pronunciación en inglés"));
  };
  try {
    if (!englishWorker) {
      englishWorker = new Worker(ENGLISH_URL);
      englishWorker.onmessage = ({ data }) => {
        if (data.id !== revision || !katakana) return;
        if (data.error) failed();
        else drawKatakana(data.result);
      };
      englishWorker.onerror = failed;
    }
    englishWorker.postMessage({ id: revision, lines: texts });
  } catch {
    failed();
  }
}
click("edit", () => {
  modal.finish();
  lines.classList.add("editing");
  if (lyricView === "scenery" && !manual) applyLyricView();
  toast(t("Toca el kanji que quieras corregir"));
});
function endReadingEdit() {
  if (!lines.classList.contains("editing")) return;
  lines.classList.remove("editing");
  if (lyricView === "scenery" && !manual) applyLyricView();
}
function readingId() {
  return String(onlineSong()?.id || savedEntry?.target || savedEntry?.id ||
    (shown as Entry | undefined)?.target || track?.id || "");
}
const corrections = readingSync(
  localStorage,
  request => api("readings", request),
  target => {
    if (target !== readingId() || !parts) return;
    draw(true);
  },
  toast,
);
function draw(nativeChanged = false) {
  if (!parts && !phonetics) return;
  const anchor = timed && following ? waiting ?? lines.children[current] : undefined;
  const top = anchor?.getBoundingClientRect().top;
  wordEffects.reset();
  const fixes = corrections.get(readingId());
  if (nativeChanged) {
    displayReadings = correctedReadings(rows, parts, fixes);
    // A successful refinement rebuilds the schedule itself. Otherwise keep
    // the same eligibility decision as the original lyric render.
    const retimed = refine();
    if (timed && track && !retimed && !pendingTiming)
      stageTiming(rows, () => refreshPhrasing(accentsScheduled), shown?.timing);
  }
  for (const [i, { text }] of rows.entries()) {
    const node = lines.children[i];
    const spans = readingSpans(parts?.[i], phonetics?.[i]);
    if (!node || !spans.length) continue;
    const cue = node.querySelector(".interlude");
    node.replaceChildren();
    let cursor = 0;
    for (const s of spans) {
      if (s.start < cursor || !text.startsWith(s.text, s.start)) continue;
      if (s.start > cursor) node.append(text.slice(cursor, s.start));
      cursor = s.start + s.text.length;
      const ruby = document.createElement("ruby"),
        rt = document.createElement("rt");
      ruby.append(s.text, rt);
      node.append(ruby);
      if (s.token === undefined) {
        ruby.className = "phonetic";
        rt.lang = "ja";
        rt.textContent = s.reading!;
        continue;
      }
      const token = JSON.stringify([text, s.token, s.text]);
      rt.innerText = fixes[token] ?? s.reading ?? "";
      const editReading = () => {
        if (!furigana) return;
        endReadingEdit();
        const song = readingId();
        el("word").innerText = s.text;
        input("kana").value = rt.textContent || "";
        const save = (value: string) => {
          if (readingId() !== song) {
            modal.finish();
            return;
          }
          if (!corrections.edit(song, token, value || null)) {
            toast(t("No se pudo guardar la lectura"));
            return;
          }
          modal.finish();
        };
        input("kana").setCustomValidity("");
        input("kana").oninput = () => input("kana").setCustomValidity("");
        el("fix").onsubmit = (e) => {
          e.preventDefault();
          const v = hiragana(input("kana").value.trim());
          if (v && !/^[\p{Script=Hiragana}ー]+$/u.test(v)) {
            input("kana").setCustomValidity(t("Usa hiragana"));
            input("kana").reportValidity();
            return;
          }
          save(v);
        };
        click("reset", () => save(""));
        show("reading");
        input("kana").select();
      };
      let timer = 0,
        px = 0,
        py = 0;
      const stop = () => {
        clearTimeout(timer);
        ruby.classList.remove("holding");
      };
      ruby.onpointerdown = (e) => {
        if (!furigana || e.button !== 0) return;
        stop();
        px = e.clientX;
        py = e.clientY;
        ruby.classList.add("holding");
        timer = window.setTimeout(() => {
          stop();
          if (!ruby.isConnected || sheet.open) return;
          ignoreTapUntil = performance.now() + 700;
          editReading();
        }, 480);
      };
      ruby.onpointermove = (e) => {
        if (Math.hypot(e.clientX - px, e.clientY - py) > 9) stop();
      };
      ruby.onpointerup = ruby.onpointercancel = ruby.onpointerleave = stop;
      ruby.onclick = (e) => {
        if (performance.now() < ignoreTapUntil) {
          e.stopPropagation();
          return;
        }
        if (lines.classList.contains("editing") || !timed) {
          e.stopPropagation();
          editReading();
        }
      };
    }
    if (cursor < text.length) node.append(text.slice(cursor));
    trimVerseEdges(node);
    if (timed)
      accents.refresh(node, rows[i], rows[i + 1]?.ms ?? track!.duration);
    if (cue) node.append(cue);
  }
  // Adding ruby above the active row may wrap earlier verses. Preserve the
  // visible baseline instead of interrupting an in-progress scroll to center.
  if (anchor && top !== undefined && anchor.isConnected) {
    const delta = anchor.getBoundingClientRect().top - top;
    if (delta) scroller.scrollTop += delta;
  } else center();
}
function annotate(reference?: string[]) {
  const texts = reference || rows.map((l) => l.text);
  if (!texts.some(hasKanji)) return;
  if (!worker) {
    worker = new Worker(KANA_URL);
    worker.onmessage = ({ data }) => {
      if (data.id.revision !== revision) return;
      if (data.id.reference) {
        if (refining && !data.error) {
          refining.referenceReadings = spoken(data.result);
          refine();
        }
        return;
      }
      if (data.error) {
        toast(t("No se pudo leer el japonés"));
        return;
      }
      parts = data.result;
      draw(true);
    };
    worker.onerror = () => {
      worker?.terminate();
      worker = undefined;
      toast(t("No se pudo cargar el diccionario"));
    };
  }
  worker.postMessage({
    id: { revision, reference: !!reference },
    lines: texts,
  });
}
function center(smooth = false) {
  if ((!following && scrubAt === null) || !timed) return;
  const row = waiting ?? lines.children[Math.max(0, current)];
  if (!row) return;
  const height = scroller.clientHeight;
  const inset = landscapePhone.matches
    ? Math.max(0, (height - row.clientHeight) / 2)
    : height * (desktop.matches ? 0.44 : 0.35) - row.clientHeight * 0.25;
  const top =
    scroller.scrollTop +
    row.getBoundingClientRect().top -
    scroller.getBoundingClientRect().top -
    inset;
  scroller.scrollTo({
    top: Math.max(0, top),
    behavior: smooth && !reduced.matches ? "smooth" : "instant",
  });
}
function follow(value: boolean) {
  if (!value && lines.inert) return;
  following = value;
  el("follow").hidden = value || !timed;
  if (value) center(true);
}
for (const type of ["touchmove", "wheel"])
  scroller.addEventListener(type, () => follow(false), { passive: true });
click("follow", () => follow(true));
// WebKit can leave the document scrolled by the status-bar height after
// rotation. Restore only the outer page, never the user's scroll in #scroll.
const playerHost = el("player").parentElement!;
const iosApp = (navigator as Navigator & { standalone?: boolean }).standalone === true;
let rotationTimer = 0;
function fitPlayer() {
  const viewport = window.visualViewport;
  if (document.hidden || sheet.open || !viewport || viewport.height <= 0 ||
      viewport.scale !== 1 || document.activeElement?.matches(
        "input:not([type=range],[type=checkbox]), textarea, select, [contenteditable=true]",
      )) return;
  if (iosApp && !el("player").hidden && (window.scrollY || document.scrollingElement?.scrollTop))
    window.scrollTo({ top: 0, behavior: "instant" });
  if (!landscapePhone.matches) return;
  const height = viewport.height + "px";
  if (playerHost.style.getPropertyValue("--visible-height") === height) return;
  playerHost.style.setProperty("--visible-height", height);
  center();
}
function resumePlayer() {
  if (!landscapePhone.matches && !iosApp) return;
  fitPlayer();
  requestAnimationFrame(fitPlayer);
  // iOS can finish the orientation animation after the final resize event.
  if (iosApp) {
    window.clearTimeout(rotationTimer);
    rotationTimer = window.setTimeout(fitPlayer, 350);
  }
}
window.visualViewport?.addEventListener("resize", fitPlayer);
sheet.addEventListener("close", resumePlayer);
window.addEventListener("resize", () => {
  wordEffects.reset();
  fitPlayer();
  center();
});
function endJourney(fade = false) {
  album.dismiss();
  landscape?.dispose(fade);
  landscape = undefined;
}
let relabelEmpty: (() => void) | undefined;
function clearLines() {
  pendingTiming = undefined;
  relabelEmpty = undefined;
  wordEffects.reset();
  lines.inert = false;
  scroller.setAttribute("role", "region");
  scroller.tabIndex = 0;
  scroller.setAttribute("aria-label", t("Letra"));
  el("source").hidden = false;
  breaks.reset();
  accents.update(undefined, 0);
  scheduleAccents();
  waiting = undefined;
  seasons = { changes: [] };
  delete lines.dataset.season;
  shown = undefined;
  el("lyric-view").hidden = true;
  noLyrics = false;
  bookmark();
  ++revision;
  clearTimeout(alignmentTimer);
  refining = undefined;
  parts = undefined;
  displayReadings = undefined;
  wordClock = undefined;
  phonetics = undefined;
  rows = [];
  current = -1;
  timed = false;
  verseFocus.clear();
  lines.replaceChildren();
  lines.classList.remove("synced", "editing", "katakana");
  scroller.scrollTop = 0;
  follow(true);
}
function info(text: string) {
  endJourney(true);
  clearLines();
  const p = document.createElement("p");
  p.className = "info";
  p.innerText = text;
  lines.append(p);
  el("source").innerText = t("Buscar letra");
}
let ignoreTapUntil = 0;
lines.oncontextmenu = (e) => e.preventDefault();
function viewButton() {
  const button = el("lyric-view");
  button.hidden = !wideLayout() || !shown || manual;
  if (button.hidden) return;
  button.title = lyricView === "both" ? t("Ocultar el fondo")
    : lyricView === "plain" ? t("Ver solo el paisaje") : t("Volver a la letra");
  button.setAttribute("aria-label", button.title);
  button.dataset.view = lyricView;
}
function applyLyricView() {
  wordEffects.reset();
  viewButton();
  const view = lyricView === "scenery" && lines.classList.contains("editing") ? "both" : lyricView;
  const scenery = view === "scenery";
  if (view === "plain") album.dismiss();
  landscape?.lyrics(view);
  lines.inert = scenery;
  verseFocus.sync();
  el("source").hidden = scenery;
  scroller.setAttribute("role", scenery ? "button" : "region");
  scroller.setAttribute("aria-label", scenery ? t("Mostrar la letra") : t("Letra"));
  if (scenery && !following) follow(true);
}
function cycleView() {
  lyricView =
    lyricView === "both" ? "plain" : lyricView === "plain" ? "scenery" : "both";
  // Keep older on/off preferences. A train-only view is independent of
  // whether the recording itself is marked as instrumental.
  localStorage.setItem(profileKey("lyric-background"),
    lyricView === "plain" ? "off" : lyricView === "scenery" ? "scenery" : "on");
  applyLyricView();
  paint(true);
}
function canCycleView() {
  return !!landscape && !!shown && !manual && !sheet.open &&
    performance.now() >= ignoreTapUntil && !lines.classList.contains("editing");
}
lyricTap(scroller, canCycleView, cycleView);
click("lyric-view", () => { if (canCycleView()) cycleView(); });
scroller.addEventListener("keydown", (e) => {
  if (lines.inert && e.target === scroller && e.key === "Enter") {
    e.preventDefault();
    cycleView();
  }
});
type Refinement = {
  raw: string;
  reference: string;
  referenceReadings?: string[];
  matched: number;
};
let refining: Refinement | undefined;
function spoken(lines: Segment[][]) {
  return lines.map(segments => segments.map(s => s.reading ?? s.text).join(""));
}
let estimatedLabel = false;
function label(estimated: boolean) {
  estimatedLabel = estimated;
  el("source").innerText =
    sourceLabel(sourceName === "Estimada" ? "Personal" : sourceName) +
    (timed ? " · " + (estimated ? t("Aproximada") : t("Sincronizada")) : "");
}
// Stage late data against the occurrence the listener is already seeing.
// Only the latest result is kept and there is no timer to outlive the song.
let pendingTiming: (NonNullable<ReturnType<typeof timingHandoff>> & {
  apply: () => void;
}) | undefined;
function stageTiming(next: Line[], apply: () => void, timing?: Timing) {
  const handoff = scrubAt !== null ? undefined :
    timingHandoff(rows, next, current, position() + offset, shown?.timing, timing);
  pendingTiming = handoff ? { ...handoff, apply } : undefined;
  if (!handoff) apply();
}
function releaseTiming() {
  const pending = pendingTiming;
  pendingTiming = undefined;
  accents.release();
  pending?.apply();
}
function lyricTime(ms: number) {
  return Math.min(ms + offset, pendingTiming?.ceiling ?? Infinity);
}
function refreshPhrasing(enabled: boolean) {
  if (!track) return;
  wordEffects.reset();
  rebuildClock(track.title, track.duration);
  scheduleAccents(enabled ? rows : undefined);
  rows.forEach((line, i) => {
    accents.prepare(lines.children[i], line, rows[i + 1]?.ms ?? track!.duration);
  });
}
// Extra instrumental markers and repeated lyrics belong to the same song.
// Insert those paragraphs without restarting the ride, cancelling a drag,
// or losing the dictionary output already on screen.
function reshape(next: Line[], timing: Timing) {
  const targets = lyricTargets(rows, next, shown?.timing, timing);
  const indices = new Map<number, number>();
  targets.forEach((ms, i) => { if (ms !== undefined) indices.set(ms, i); });
  const oldNodes = Array.from(lines.children);
  const previous = lines.children[current];
  const top = previous?.getBoundingClientRect().top;
  const byText = new Map(rows.map((row, i) => [row.text, i]));
  const remap = (readings?: Segment[][]) => readings &&
    next.map(row => readings[byText.get(row.text) ?? -1] ?? []);
  ++revision;
  parts = remap(parts);
  displayReadings = remap(displayReadings);
  phonetics = remap(phonetics);
  wordEffects.reset();
  breaks.reset();
  waiting = undefined;
  const before = rows;
  rows = next.map((line, i) => {
    const old = indices.get(line.ms);
    const node = old === undefined ? verseNode(line) : oldNodes[old];
    if (lines.children[i] !== node) lines.insertBefore(node, lines.children[i] ?? null);
    return old === undefined ? line : before[old];
  });
  while (lines.children.length > rows.length) lines.lastElementChild!.remove();
  current = previous ? rows.indexOf(before[current]) : -1;
  for (let i = 0; i < rows.length; i++)
    lines.children[i].classList.toggle("past", i < current);
  if (top !== undefined && current >= 0 && following)
    scroller.scrollTop += previous.getBoundingClientRect().top - top;
}
function retime(p: Plan, anchors?: Line[], measured?: Lyrics) {
  stageTiming(p.rows, () => {
    if (!track) return;
    const changed = rows.length !== p.rows.length || rows.some((l, i) => l.text !== p.rows[i].text);
    if (changed && measured?.timing) reshape(p.rows, measured.timing);
    if (measured) shown = measured;
    // Keep the original nodes and the objects captured by tap-to-seek.
    p.rows.forEach(({ ms, marks, estimated }, i) => {
      Object.assign(rows[i], { ms, marks, estimated });
    });
    refreshPhrasing(!!p.matched);
    breaks.schedule(rows, track.duration, p.estimated, anchors);
    if (changed) {
      draw();
      if (!parts && furigana && typeof Worker !== "undefined") annotate();
      if (!phonetics && katakana) readKatakana();
      verseFocus.sync();
    }
    label(p.estimated);
  }, measured?.timing);
}
function refine() {
  if (!track || !refining || manual) return;
  const p = plan(refining.raw, track.duration, refining.reference, {
    ...track,
    readings: displayReadings ? spoken(displayReadings) : rows.map((l) => l.text),
    referenceReadings: refining.referenceReadings,
  });
  if (
    p.matched < refining.matched ||
    p.rows.length !== rows.length ||
    p.rows.some((l, i) => l.text !== rows[i].text)
  )
    return;
  retime(p, p.estimated ? parseLrc(refining.raw) : undefined);
  refining.matched = p.matched;
  if (!p.estimated) refining = undefined;
  return true;
}
function useReference(reference: string) {
  if (!refining || !track || !reference) return;
  refining.reference = reference;
  const texts = referenceLines(reference, track.duration).map((l) => l.text);
  refining.referenceReadings = texts;
  refine();
  if (refining && typeof Worker !== "undefined") annotate(texts);
}
async function findReferences(
  song: Song,
  token: number,
  includeInstrumentals = false,
) {
  const search = async (params: object): Promise<Lyrics[]> =>
    api("lyrics", { ...params, includeInstrumentals }).catch(() => []);
  let results = await search({ title: song.title, artist: song.artist });
  if (token !== revision) return [];
  const match = bestMatch(song, results);
  const instrumental =
    includeInstrumentals && !match && instrumentalMatch(song, results);
  if (!match?.synced && !instrumental) {
    const simple = simpleTitle(song.title);
    const more = await search(
      simple !== song.title
        ? { title: simple, artist: song.artist }
        : { q: simple },
    );
    results = [
      ...new Map([...results, ...more].map((x) => [x.id, x])).values(),
    ];
  }
  return results;
}
let alignmentTimer = 0;
function measuredTiming(song: Song, data: Lyrics, source: string, timing: Timing) {
  const p = plan(originalText(data, source), song.duration, "", { ...song, timing });
  // A new measurement may supply only onsets. Retain any close, compatible
  // word marks, but always prefer explicit marks in the new measurement.
  if (!timing.rests.length && !timing.reprises?.length && p.rows.length === rows.length)
    p.rows.forEach((line, i) => {
      const old = rows[i];
      if (line.marks || !old.marks || old.text !== line.text || Math.abs(old.ms - line.ms) > 500)
        return;
      const marks = remapMarks(old, line);
      if (marks && validMarks(marks, line.ms, line.text.length, p.rows[i + 1]?.ms ?? song.duration))
        line.marks = marks;
    });
  refining = undefined;
  const measured = { ...data, timing };
  cache.set(song.id, { ...measured, source, trackRevision });
  retime(p, undefined, measured);
}
function cloudTiming(song: Song, data: Lyrics, source: string) {
  const token = revision;
  const trackInfo = {
    target: song.id,
    title: simpleTitle(song.title),
    artist: song.artist,
    duration: song.duration,
    lines: rows.map((l) => l.text),
  };
  const current = () =>
    token === revision && !manual && track?.id === song.id && refining;
  function apply(t: Timing) {
    if (
      !current() ||
      (t.matched ?? rows.length) < (refining?.matched ?? 0) ||
      !validTiming(t, rows.length, song.duration)
    )
      return;
    if (!following || sheet.open || lines.classList.contains("editing")) {
      alignmentTimer = window.setTimeout(() => apply(t), 1800);
      return;
    }
    measuredTiming(song, data, source, t);
  }
  async function check(key?: string, attempt = 0) {
    if (!current() || attempt > 40) return;
    try {
      const result = await api("align", key ? { key } : { track: trackInfo });
      if (!current()) return;
      if (result?.timing) apply(result.timing);
      else if (result?.pending)
        alignmentTimer = window.setTimeout(
          () => void check(result.pending, attempt + 1),
          Math.min(8000, 1800 + attempt * 750),
        );
    } catch {
      // Offline, older server or no matching reference. Keep the current plan.
    }
  }
  void check();
}
async function improveTiming(song: Song, data: Lyrics, source: string, anchored: boolean) {
  const pending = refining;
  if (!pending || rows.length < 2) return;
  const token = revision;
  if (source === "Personal" || source === "Estimada" || (data as Entry).target === song.id) {
    let reference = bestReference(song, suggestions, pending.raw);
    if (!reference) {
      const results = await findReferences(song, token);
      if (token !== revision || song.id !== track?.id || pending !== refining) return;
      suggestions = results;
      reference = bestReference(song, results, pending.raw);
    }
    if (reference) useReference(reference);
  }
  // Complete local matches need no extra job. Never let a replacement
  // clock overwrite even a single timestamp supplied by the listener.
  if (!anchored && pending === refining && !manual && token === revision)
    cloudTiming(song, data, source);
}
function verseNode(line: Line) {
  const p = document.createElement("p");
  p.textContent = line.text ? line.text.trim() : "♪";
  if (timed && !isRestMarker(line.text)) {
    p.tabIndex = -1;
    p.setAttribute("role", "button");
    p.onclick = () => {
      if (
        sheet.open ||
        performance.now() < ignoreTapUntil ||
        lines.classList.contains("editing")
      )
        return;
      const start = pendingTiming?.targets[rows.indexOf(line)] ?? line.ms;
      void control("seek", Math.max(0, start - offset));
    };
    p.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        p.click();
      }
    };
  }
  if (/[\u3040-\u30ff]/u.test(line.text) || hasKanji(line.text))
    p.lang = "ja";
  return p;
}
function render(data: Lyrics, source = "LRCLIB") {
  clearLines();
  shown = data;
  sourceName = source;
  bookmark();
  const raw =
    manual && data.synced && source === "Estimada"
      ? data.synced
      : originalText(data, source);
  const parsed = parseLrc(raw);
  const aligned =
    track && !manual && track.duration && source !== "Texto libre"
      ? plan(raw, track.duration, "", { ...track, timing: data.timing })
      : null;
  timed = !!aligned?.rows.length;
  rows = aligned?.rows.length
    ? aligned.rows
    : parsed.length
      ? parsed
      : raw.split(/\r?\n/).map((text) => ({ text, ms: 0 }));
  rebuildClock(track?.title || data.title, track?.duration);
  const season = applySeason(position());
  if (track && !manual) {
    getLandscape().vocals(track.id, season);
    applyLyricView();
  } else endJourney();
  const legacyEstimate = source === "Estimada" && !data.plain && !data.timing;
  const approximate = !!aligned?.estimated || legacyEstimate;
  label(approximate);
  if (aligned?.estimated && track && timed && !data.timing) {
    refining = { raw, reference: "", matched: aligned.matched };
  }
  lines.classList.toggle("synced", timed);
  scheduleAccents(timed && !legacyEstimate && aligned?.matched !== 0 ? rows : undefined);
  for (const [index, line] of rows.entries()) {
    const p = verseNode(line);
    lines.append(p);
    if (timed) accents.prepare(p, line, rows[index + 1]?.ms ?? track!.duration);
  }
  if (timed && track)
    breaks.schedule(
      rows,
      track.duration,
      approximate,
      aligned?.estimated ? parsed : undefined,
    );
  verseFocus.sync();
  applyToggle();
  readKatakana();
  if (track && !manual) {
    cache.set(track.id, { ...data, source, trackRevision });
    if (cache.size > 16) cache.delete(cache.keys().next().value!);
    if (refining) void improveTiming(track, data, source, !!parsed.length);
  }
}
async function api(
  path: string,
  params?: object,
  signal?: AbortSignal,
  retry = true,
): Promise<any> {
  const r = await fetch(profilePath("/api/" + path), {
    method: params ? "POST" : "GET",
    headers: params ? { "Content-Type": "application/json" } : {},
    body: params ? JSON.stringify(params) : undefined,
    keepalive: path === "lyric-preferences" || path === "passport",
    signal: signal || AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (r.status === 401) location.replace("/");
  // Only retry reads and absolute set/unset operations, never a new library insert.
  if (
    retry &&
    (path === "song" || path === "instrumental" || path === "season") &&
    [502, 503, 504].includes(r.status)
  ) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return api(path, params, signal, false);
  }
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function saveEntry(data: Entry) {
  saving++;
  try {
    const saved = await api("save", data);
    if (data.target) {
      cache.delete(data.target);
      if (saved.lyricPreferences)
        preferences.receive(data.target, saved.lyricPreferences);
      if (
        data.target === onlineSong()?.id &&
        Number.isSafeInteger(saved.trackRevision)
      ) {
        trackRevision = saved.trackRevision;
        if (!preferences.get(data.target).choice) choiceChanged = false;
      }
    }
    return saved;
  } finally {
    saving--;
  }
}
function deferSync() {
  return (
    saving > 0 ||
    (sheet.open && modal.active() !== "saved") ||
    lines.classList.contains("editing")
  );
}
type TrackState = {
  saved: Entry | null;
  readings?: ReadingState;
  lyricPreferences?: LyricPreferences;
  instrumental?: boolean;
  season?: Season;
  trackRevision?: number;
};
async function load(song: Song, refresh = false, initial?: TrackState) {
  const id = ++lookup;
  stateRequest = id;
  if (!refresh) {
    trackRevision = -1;
    choiceChanged = false;
    suggestions = [];
    looking(song);
  }
  try {
    const state: TrackState | null =
      initial ??
      (await api("song", { target: song.id, withStatus: true }).catch(
        () => null,
      ));
    if (id !== lookup) return;
    if (state?.lyricPreferences)
      preferences.receive(song.id, state.lyricPreferences);
    if (stateRequest === id) stateRequest = -1;
    if (state?.readings) corrections.receive(song.id, state.readings);
    // A pending read must not replace an edit, a newer local save or a different track.
    if (
      refresh &&
      (!state || deferSync() || (!choiceChanged && (state.trackRevision ?? -1) <= trackRevision))
    )
      return;
    choiceChanged = false;
    trackRevision = state?.trackRevision ?? -1;
    suggestions = [];
    if (state?.instrumental)
      return showInstrumental(song, "personal", state.season);
    const choice = preferences.get(song.id).choice;
    const hit = cache.get(song.id);
    // A manual search can select a recording that a title search never returns.
    // Prefer its exact id, keeping any saved version as a fallback.
    if (choice) {
      if (hit?.trackRevision === trackRevision && Number(hit.id) === choice)
        return render(hit, hit.source);
      const matches: Lyrics[] = await api("lyrics", { id: choice }).catch(() => []);
      if (id !== lookup) return;
      const exact = matches.find(x => Number(x.id) === choice && !x.instrumental);
      if (exact) return render(exact);
    }
    const saved = state?.saved;
    if (saved) {
      // A background measurement increments the library revision even when
      // the user hasn't changed a single word. Treat that as a clock update.
      if (refresh && timed && shown?.id === saved.id && saved.source === sourceName &&
          originalText(saved, saved.source) === originalText(shown, sourceName) &&
          saved.timing && validTiming(saved.timing, shown.timing?.starts.length ?? rows.length, song.duration))
        measuredTiming(song, saved, saved.source, saved.timing);
      else render(saved, saved.source);
      bookmark(saved);
      return;
    }
    if (!choice && hit && hit.trackRevision === trackRevision) {
      render(hit, hit.source);
      return;
    }
    const detect = state !== null && state.instrumental !== false && !choice;
    if (detect && instrumentalVersion(song.title))
      return showInstrumental(song, "title");
    if (refresh) looking(song);
    const results = await findReferences(song, revision, detect);
    if (id !== lookup) return;
    suggestions = results.filter((x) => !x.instrumental);
    const selected =
      suggestions.find((x) => Number(x.id) === choice) ??
      bestMatch(song, suggestions);
    if (selected) render(selected);
    else if (detect && instrumentalMatch(song, results))
      showInstrumental(song, "lrclib");
    else {
      const extra = await api("alternatives", {
        title: simpleTitle(song.title),
        artist: song.artist,
        duration: song.duration,
      });
      if (id !== lookup) return;
      if (extra?.plain) render(extra, extra.source);
      else missing();
    }
  } catch {
    if (id === lookup) {
      missing();
      const description = lines.querySelector(".info");
      if (description) {
        const previous = relabelEmpty;
        relabelEmpty = () => {
          previous?.();
          if (!lines.querySelector(".returning"))
            description.textContent = t("No se pudo consultar LRCLIB");
        };
        relabelEmpty();
      }
    }
  }
}
function showPlayer(visible: boolean) {
  if (visible) record.dispose();
  el("brand").hidden = visible && !desktop.matches;
  el("welcome").hidden = visible;
  el("song").hidden = el("player").hidden = !visible;
}
function showCover(song: Song) {
  const link = el("spotify") as HTMLAnchorElement;
  const cover = el("art") as HTMLImageElement;
  const large = desktop.matches && song.imageLarge;
  link.hidden = manual || !song.image;
  link.style.removeProperty("--cover");
  cover.onerror = null;
  if (link.hidden) {
    link.removeAttribute("href");
    cover.removeAttribute("src");
    return;
  }
  link.href = "https://open.spotify.com/track/" + song.id;
  function display(url: string) {
    cover.src = url;
    if (desktop.matches)
      link.style.setProperty("--cover", "url(" + JSON.stringify(cover.src) + ")");
  }
  if (wideLayout()) {
    cover.onerror = () => {
      if (cover.getAttribute("src") !== song.image) display(song.image);
      else link.hidden = true;
    };
  }
  display(large || song.image);
}
// Keep the active verse centered as the phone's lyric area changes size.
const lyricSize = typeof ResizeObserver !== "undefined"
  ? new ResizeObserver(() => center()) : undefined;
if (iosApp) lyricSize?.observe(scroller);
function layout() {
  const wide = wideLayout();
  const song = el("song");
  drawer.reorient();
  if (desktop.matches) el("player").prepend(song);
  else if (song.parentElement === el("player")) el("brand").after(song);
  el("brand").hidden = !desktop.matches && !el("player").hidden;
  toggleTools.hidden = wide;
  tools(wide);
  viewButton();
  drawer.playback(landscapePhone.matches || (!manual && !desktop.matches));
  if (track) showCover(track);
  wordEffects.reset();
  if (landscapePhone.matches || iosApp) lyricSize?.observe(scroller);
  else lyricSize?.disconnect();
  if (!landscapePhone.matches) playerHost.style.removeProperty("--visible-height");
  resumePlayer();
  center();
}
function present(song: Song) {
  pendingTiming = undefined;
  album.leave();
  scrubber.reset();
  clearSkip();
  drawer.playback(landscapePhone.matches || (!manual && !desktop.matches));
  el("transport").hidden = manual;
  el("listen").hidden = !manual;
  updatePlay();
  el("title").textContent = el("title").title = song.title;
  el("artist").textContent = el("artist").title = song.artist;
  showCover(song);
  showPlayer(true);
  el("progress").hidden = manual;
  scrubber.update(position());
  el("duration").innerText = manual ? "" : formatTime(song.duration);
  el("elapsed").innerText = "";
  setOffset(manual ? 0 : preferences.get(song.id).offset ?? 0);
}
function home() {
  album.leave();
  scrubber.reset();
  clearSkip();
  drawer.playback(false);
  void keepScreenOn(false);
  ++lookup;
  endJourney();
  clearLines();
  track = undefined;
  seasonOverride = null;
  suggestions = [];
  showPlayer(false);
  el("initial").hidden = true;
  el("start").hidden = connected;
  el("idle").hidden = !connected;
}
function openSearch() {
  input("q").value =
    track && !manual ? simpleTitle(track.title) + " " + track.artist : "";
  const id = ++searchID;
  (el("other-search") as HTMLDetailsElement).open = false;
  searchLinks();
  modal.label("matches");
  if (suggestions.length && !manual) listResults(suggestions, track?.id);
  else if (track && !manual && preferences.get(track.id).choice) {
    const song = track;
    void findReferences(song, revision).then(results => {
      if (id !== searchID || song.id !== onlineSong()?.id) return;
      suggestions = results.filter(x => !x.instrumental);
      if (modal.active() === "search") listResults(suggestions, song.id);
    });
  }
  show("search");
  if (!input("q").value) input("q").focus();
}
for (const id of ["magnify", "source"]) click(id, openSearch);
function choose(data: Lyrics, source = "LRCLIB") {
  ++lookup;
  modal.finish();
  if (!track || manual) {
    suggestions = [];
    manual = true;
    seasonOverride = null;
    live.close();
    window.clearTimeout(pollTimer);
    request?.abort();
    request = undefined;
    track = { ...data, image: "", at: 0, position: 0, playing: false };
    present(track);
  } else if (source === "LRCLIB" && validLyricChoice(Number(data.id))) {
    choiceChanged = false;
    preferences.edit(track.id, { choice: Number(data.id) });
  }
  render(data, source);
  if (manual) listenToText(true);
}
let searchID = 0;
el("find").onsubmit = async (e) => {
  e.preventDefault();
  const id = ++searchID,
    forTrack = track?.id;
  input("q").blur();
  modal.label("matches", "Buscando…");
  try {
    const all: Lyrics[] = await api("lyrics", { q: input("q").value.trim() });
    if (searchID !== id) return;
    listResults(all, forTrack);
  } catch {
    if (searchID === id)
      modal.label("matches", "No se pudo buscar la letra. Vuelve a intentarlo.");
  }
};
input("file").onchange = async () => {
  const file = input("file").files?.[0];
  if (!file) return;
  input("file").value = "";
  if (file.size > 120000) {
    show("search");
    modal.label("matches", "El archivo supera los 120 kB");
    return;
  }
  const id = track?.id,
    text = await file.text();
  if (id !== track?.id || !text.trim()) return;
  showEntry(text, file.name.replace(/\.(txt|lrc)$/i, ""));
};
type Entry = Lyrics & { id: string; target?: string; source: string };
let shown: Lyrics | undefined,
  noLyrics = false,
  savedEntry: Entry | undefined,
  sourceName = "LRCLIB",
  suggestions: Lyrics[] = [];
function bookmark(entry?: Entry) {
  savedEntry = entry;
  el("bookmark").hidden = !shown;
  el("bookmark").setAttribute("aria-pressed", String(!!entry));
  el("bookmark").setAttribute(
    "aria-label",
    entry ? t("Ver letra guardada") : t("Guardar letra"),
  );
}
function onlineSong() {
  return manual ? undefined : track;
}
const youtubeMetadata = "[re:Yomi YouTube]\n";
function editable(data: Lyrics, source: string) {
  const raw = (source === "Personal" && data.plain) || originalText(data, source);
  return raw.startsWith(youtubeMetadata) ? raw.slice(youtubeMetadata.length) : raw;
}
function showEntry(
  text = "",
  name = "",
  existing?: Entry,
  readingClipboard = false,
) {
  const song = onlineSong();
  const compact = !!song && !existing;
  el("save").classList.toggle("compact", compact);
  el("more-entry").hidden = !compact;
  const expand = (open: boolean) => {
    el("entry-details").hidden = !open;
    el("more-entry").setAttribute("aria-expanded", String(open));
    el("paste-track").hidden = !compact || open;
    el("paste-title").textContent = input("name").value;
    el("paste-artist").textContent = input("by").value;
  };
  click("more-entry", () => expand(!!el("entry-details").hidden));
  input("name").oninvalid = () => expand(true);
  modal.label(
    el("entry").querySelector("h2")!,
    existing ? "Editar letra" : compact ? "Añadir letra" : "Nueva letra",
  );
  const selectedReference = song && sourceName !== "Estimada" && parseLrc(shown?.synced || "").length
    ? shown?.synced : "";
  // A paste may be the first time we have any text to compare. Avoid
  // scoring the whole results list on each keystroke in a long song.
  const referenceFor = (raw: string) => {
    if (!song) return "";
    if (selectedReference && (sourceName === "Personal" ||
        Number(shown?.id) === preferences.get(song.id).choice))
      return selectedReference;
    return bestReference(song, suggestions, raw) || selectedReference || "";
  };
  input("name").value = existing?.title || song?.title || name;
  input("by").value = existing?.artist || song?.artist || "";
  const body = input("body");
  body.value = text;
  modal.bind(body);
  body.placeholder = t("Pega aquí la letra");
  expand(!compact);
  el("attach").hidden = !song;
  input("bind").checked = !!song && (!existing || existing.target === song.id);
  if (song) modal.label("binding", "Vincular a {title}", { title: song.title });
  else modal.label("binding");
  modal.label("save-error");
  const auto = input("auto");
  auto.checked = existing?.source !== "Texto libre";
  let pasted = "";
  // The editable preview contains provisional timestamps. Keep the original
  // caption anchors separate so a later match can improve the other verses.
  let transcript: ReturnType<typeof transcriptImport> = null;
  let fromYouTube = !!existing?.plain?.startsWith(youtubeMetadata);
  function sourceText() {
    if (transcript?.estimated) {
      const anchored = transcriptEdits(transcript, body.value);
      if (anchored) return youtubeMetadata + anchored;
    }
    return fromYouTube && parseLrc(body.value).length ? youtubeMetadata + body.value : body.value;
  }
  el("transcript").hidden = true;
  function adaptPaste() {
    const converted = transcriptImport(body.value, song?.duration);
    if (!converted || converted.lrc.length > body.maxLength) return;
    pasted = body.value;
    body.value = converted.lrc;
    body.scrollTop = 0;
    transcript = converted;
    modal.label(
      "transcript-status",
      converted.anchors === 1 ? "1 marca de tiempo" : "{count} marcas de tiempo",
      { count: converted.anchors },
    );
    el("transcript").hidden = false;
  }
  if (!existing && text) adaptPaste();
  let reference = referenceFor(existing ? text : sourceText());
  const initial = () =>
    JSON.stringify([
      input("name").value,
      input("by").value,
      input("body").value,
      input("bind").checked,
      auto.checked,
    ]);
  const baseline = initial();
  let editedMarks = false,
    applied = false,
    marks: number[] = [];
  modal.guard(() =>
    modal.active() === "studio"
      ? marks.length > 0
      : initial() !== baseline || editedMarks || (!existing && !!text),
  );
  const preview = () => {
    const enabled =
      !!song && input("bind").checked && !!input("body").value.trim();
    modal.label("submit", compact && input("bind").checked ? "Guardar y usar" : "Guardar");
    el("sync-options").hidden = !enabled;
    if (!enabled) return;
    const body = input("body").value;
    const p = plan(sourceText(), song.duration, reference, {
      ...song,
      timing:
        existing?.target === song.id && body === text
          ? existing.timing
          : undefined,
    });
    modal.label(
      "method",
      !auto.checked
        ? "Texto libre"
        : applied
          ? "Marcas manuales"
          : transcript?.estimated && p.estimated
            ? "Tiempos de YouTube y versos interpolados"
            : !p.estimated
              ? "Tiempos de la letra"
              : p.matched
                ? p.matched === 1 ? "1 verso coincide · resto aproximado"
                  : "{count} versos coinciden · resto aproximado"
                : "Tiempos aproximados",
      { count: p.matched },
    );
    el("mark").hidden = !auto.checked;
  };
  input("body").oninput = (event) => {
    modal.label("save-error");
    const kind = (event as InputEvent).inputType;
    el("transcript").hidden = true;
    if (kind === "insertFromPaste" || !kind) {
      adaptPaste();
      reference = referenceFor(sourceText());
      if (kind === "insertFromPaste" && body.value.trim()) body.blur();
    }
    if (!body.value.trim()) {
      fromYouTube = false;
      transcript = null;
    }
    applied = false;
    preview();
  };
  click("undo-transcript", () => {
    body.value = pasted;
    body.scrollTop = 0;
    transcript = null;
    el("transcript").hidden = true;
    preview();
  });
  input("bind").onchange = auto.onchange = preview;
  preview();
  click("mark", () => {
    if (!song || onlineSong()?.id !== song.id) {
      modal.label("save-error", "Ha cambiado la canción");
      return;
    }
    const verses = plan(input("body").value, song.duration, "", song)
      .rows.map((x) => x.text)
      .filter((t) => t.trim());
    if (!verses.length) return;
    marks = [];
    function cue() {
      const n = marks.length;
      modal.label("count", "{count} de {total}", { count: n, total: verses.length });
      el("last").textContent = verses[n - 1] || "";
      if (verses[n]) {
        modal.bind(el("next"));
        el("next").textContent = verses[n];
      } else modal.label("next", "Todos los versos marcados");
      el("after").textContent = verses[n + 1] || "";
      modal.label("mark-error");
      input("beat").disabled = n === verses.length;
      input("undo").disabled = !n;
      input("done").disabled = !n;
    }
    click("studio-play", () => {
      if (onlineSong()?.id === song.id)
        void control(track?.playing ? "pause" : "play");
    });
    click("restart", () => {
      if (onlineSong()?.id === song.id) void control("seek", 0);
    });
    click("beat", () => {
      if (song.id !== onlineSong()?.id) {
        modal.label("mark-error", "Ha cambiado la canción");
        return;
      }
      if (!track?.playing) {
        modal.label("mark-error", "Reanuda la canción en Spotify");
        return;
      }
      const ms = Math.max(0, Math.round(position() + offset));
      if (ms <= (marks.at(-1) ?? -1)) {
        modal.label("mark-error", "Deshaz la marca anterior para volver atrás");
        return;
      }
      marks.push(ms);
      cue();
    });
    click("undo", () => {
      marks.pop();
      cue();
    });
    click("done", () => {
      el("transcript").hidden = true;
      transcript = null;
      fromYouTube = false;
      input("body").value = verses
        .map((line, i) => (i < marks.length ? stamp(marks[i]) : "") + line)
        .join("\n");
      applied = marks.length === verses.length;
      editedMarks = true;
      marks = [];
      preview();
      modal.back();
    });
    cue();
    show("studio");
  });
  el("save").onsubmit = async (e) => {
    e.preventDefault();
    const bind = song && input("bind").checked;
    const raw = auto.checked ? sourceText() : body.value;
    if (/^https?:\/\/\S+$/i.test(raw.trim())) {
      modal.label("save-error", "Has pegado un enlace. Copia el texto de la letra y vuelve a pegarlo.");
      return;
    }
    const sync =
      bind && auto.checked ? plan(raw, song.duration, referenceFor(raw), song) : null;
    const anchors = auto.checked ? parseLrc(raw) : [];
    const detached = !bind && anchors.length > 0 && raw.split(/\r?\n/).some(
      line => line.trim() && !/^\[[a-z]+:/i.test(line.trim()) && !parseLrc(line).length,
    );
    // A detached partial LRC still needs every verse for reading offline.
    // Its generated clock is only a preview, never used for future alignment.
    const previewLrc = detached
      ? transcript?.estimated && raw.startsWith(youtubeMetadata)
        ? body.value
        : encode(plan(raw, Math.max(existing?.duration ?? 0, anchors.at(-1)!.ms + 30000)).rows)
      : "";
    const data = {
      id: existing?.id || "",
      title: input("name").value.trim(),
      artist: input("by").value.trim(),
      album: song?.album || "",
      duration: song?.duration || 0,
      source: !auto.checked
        ? "Texto libre"
        : detached ||
            sync?.estimated ||
            (!editedMarks &&
              existing?.source === "Estimada" &&
              !existing.plain &&
              raw === text)
          ? "Estimada"
          : "Personal",
      synced: sync?.rows.length
        ? encode(sync.rows)
        : anchors.length
          ? previewLrc || raw
          : "",
      plain: detached || sync?.estimated || !anchors.length ? raw : "",
      target:
        (bind
          ? song.id
          : existing?.target === song?.id
            ? ""
            : existing?.target) || "",
    };
    if (!raw.trim() || !data.title) {
      modal.label("save-error", "Faltan el título o la letra");
      return;
    }
    if (new Blob([JSON.stringify(data)]).size > 175000) {
      modal.label("save-error", "La letra es demasiado larga");
      return;
    }
    input("submit").disabled = true;
    modal.busy(true);
    try {
      const { id, timing } = await saveEntry(data);
      modal.finish();
      if (existing?.target) cache.delete(existing.target);
      if (bind && track?.id !== song.id) {
        toast(t("Guardada para {title}", { title: song.title }));
        return;
      }
      openSaved({ ...data, id, timing }, !!bind);
      toast(t("Letra guardada"));
    } catch {
      modal.label("save-error", "No se pudo guardar la letra. Inténtalo de nuevo.");
    } finally {
      input("submit").disabled = false;
      modal.busy(false);
    }
  };
  show("entry");
  if (!text && song && !readingClipboard) input("body").focus();
}
click("resync", () => {
  if (shown) showEntry(editable(shown, sourceName), "", savedEntry);
});
function openSaved(entry: Entry, bind: boolean) {
  if (!bind) {
    manual = true;
    track = undefined;
  }
  choose(entry, entry.source);
  bookmark(entry);
}
function library() {
  show("saved");
}
let libraryRevision = -1,
  libraryRequest = 0,
  libraryTimer = 0;
// A reader browsing unlinked lyrics may have no active Spotify poll.
async function refreshLibrary() {
  clearTimeout(libraryTimer);
  const token = ++libraryRequest;
  if (modal.active() !== "saved" || !sheet.open || document.hidden) return;
  const out = el("items");
  if (libraryRevision < 0) modal.label(out, "Cargando…");
  try {
    const result = await api("library?since=" + libraryRevision);
    if (token !== libraryRequest || modal.active() !== "saved") return;
    const entries: Entry[] | null = Array.isArray(result)
      ? result
      : result.entries;
    if (!entries) return;
    libraryRevision = result.version ?? 0;
    const focused = out.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.entry
      : undefined;
    const scroll = el("panels").scrollTop;
    modal.label(out, entries.length ? undefined : "Aún no hay letras guardadas.");
    for (const entry of entries) {
      const b = document.createElement("button"),
        small = document.createElement("small");
      b.className = "row";
      b.dataset.entry = entry.id;
      b.textContent = entry.title;
      if (entry.artist) small.textContent = entry.artist;
      else modal.bind(small, () => {
        small.textContent = sourceLabel(entry.source);
      });
      b.append(small);
      b.onclick = async () => {
        try {
          const page = modal.version();
          const data = await api("song", { id: entry.id });
          if (page !== modal.version()) return;
          if (data) detail(data);
          else void refreshLibrary();
        } catch {
          modal.label(small, "No se pudo abrir. Toca para reintentar.");
        }
      };
      out.append(b);
      if (entry.id === focused) b.focus({ preventScroll: true });
    }
    el("panels").scrollTop = scroll;
  } catch {
    if (token === libraryRequest && libraryRevision < 0)
      modal.label(out, "No se pudo abrir la biblioteca. Reintentando…");
  } finally {
    if (
      token === libraryRequest &&
      modal.active() === "saved" &&
      !document.hidden
    )
      libraryTimer = window.setTimeout(refreshLibrary, 3000);
  }
}
new window.MutationObserver(refreshLibrary).observe(sheet, {
  attributes: true,
  attributeFilter: ["open", "data-page"],
});
document.addEventListener("visibilitychange", refreshLibrary);
window.addEventListener("online", refreshLibrary);
function detail(entry: Entry) {
  const song = onlineSong();
  el("savedtitle").textContent = entry.title;
  el("savedartist").textContent = entry.artist;
  el("use").hidden = !song;
  if (song) modal.label("use", "Usar con {title}", { title: song.title });
  else modal.label("use");
  click("use", async () => {
    if (!song || song.id !== onlineSong()?.id) {
      modal.finish();
      toast(t("Ha cambiado la canción"));
      return;
    }
    try {
      const updated = { ...entry, target: song.id };
      const { timing } = await saveEntry(updated);
      updated.timing = timing;
      if (entry.target) cache.delete(entry.target);
      if (!sheet.open || modal.active() !== "detail") return;
      if (onlineSong()?.id === song.id) openSaved(updated, true);
      else modal.finish();
    } catch {
      modal.label("use", "Reintentar");
    }
  });
  click("read", () => openSaved(entry, false));
  click("modify", () => showEntry(editable(entry, entry.source), "", entry));
  modal.label("delete", "Eliminar de la biblioteca");
  click("delete", () =>
    modal.confirm(
      "¿Eliminar esta letra?",
      entry.title,
      "Eliminar",
      async () => {
        modal.busy(true);
        try {
          await api("remove", { id: entry.id });
          if (entry.target) cache.delete(entry.target);
          if (savedEntry?.id === entry.id) {
            if (manual) {
              manual = false;
              home();
              void poll();
            } else if (track) void load(track);
          }
          modal.finish();
          library();
        } catch {
          modal.label("delete", "Reintentar");
        } finally {
          modal.busy(false);
        }
      },
    ),
  );
  show("detail");
}
click("library", library);
click("bookmark", async () => {
  if (savedEntry) {
    detail(savedEntry);
    return;
  }
  if (!shown || !track) return;
  const initial = track.id,
    item = {
      ...shown,
      id: "",
      source: sourceName,
      target: onlineSong()?.id || "",
      plain: shown.synced ? "" : shown.plain,
    };
  try {
    const { id } = await saveEntry(item);
    if (initial === track?.id && shown?.title === item.title) {
      if (manual) corrections.copy(readingId(), id);
      bookmark({ ...item, id });
    }
    toast(t("Letra guardada"));
  } catch {
    toast(t("No se pudo guardar la letra"));
  }
});
// Only read on the explicit paste gesture. A native paste still works if
// iOS denies access, the clipboard is empty or the API isn't available.
async function pasteLyrics() {
  showEntry("", "", undefined, true);
  const page = modal.version(),
    body = input("body");
  let text = "";
  try {
    text = (await navigator.clipboard?.readText()) || "";
  } catch {
    // The user can paste using the iOS edit menu.
  }
  if (page !== modal.version() || !body.isConnected || body.value) return;
  if (
    !text.trim() ||
    text.length > body.maxLength ||
    /^https?:\/\/\S+$/i.test(text.trim())
  ) {
    if (text.length > body.maxLength)
      modal.label("save-error", "La letra supera los 80 000 caracteres.");
    else if (text.trim())
      modal.label("save-error", "Has copiado un enlace. Copia el texto de la letra.");
    modal.bind(body, () => {
      body.placeholder = t("Mantén pulsado aquí y elige Pegar");
    });
    body.focus();
    return;
  }
  body.value = text;
  body.dispatchEvent(new window.Event("input", { bubbles: true }));
  body.scrollTop = 0;
}
click("paste", () => void pasteLyrics());
click("new", () => showEntry());
for (const id of ["import", "open-file"])
  click(id, () => input("file").click());
click("listen", () => {
  if (manual) el("back").click();
  else {
    follow(true);
    void poll();
  }
});
function webURL(query: string, keyword?: string) {
  // Google's iOS association file excludes noiga=1 from universal links.
  const word =
    keyword ??
    (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(query)
      ? "歌詞"
      : "lyrics");
  return (
    "https://www.google.com/search?noiga=1&q=" +
    encodeURIComponent(query.trim() + " " + word)
  );
}
function searchLinks() {
  const query = input("q").value.trim();
  for (const [id, keyword] of [
    ["web", undefined],
    ["jp-link", "歌詞"],
    ["lrc-link", "lrc"],
  ] as const) {
    const link = el(id) as HTMLAnchorElement;
    link.hidden =
      !query || (id === "jp-link" && webURL(query) === webURL(query, keyword));
    if (!link.hidden) link.href = webURL(query, keyword);
    else link.removeAttribute("href");
  }
}
input("q").oninput = () => {
  ++searchID;
  modal.label("matches");
  searchLinks();
};
async function setInstrumental(
  song: Song,
  instrumental: boolean,
  button: HTMLButtonElement,
  selection?: Lyrics,
) {
  if (song.id !== onlineSong()?.id) {
    modal.finish();
    toast(t("Ha cambiado la canción"));
    return;
  }
  const token = lookup;
  const fromSheet = sheet.open;
  const page = modal.version();
  button.disabled = true;
  if (fromSheet) modal.busy(true);
  saving++;
  try {
    const result = await api("instrumental", { target: song.id, instrumental });
    if (result.instrumental !== instrumental)
      throw new Error("Unexpected track state");
    cache.delete(song.id);
    if (token !== lookup || onlineSong()?.id !== song.id) return;
    if (Number.isSafeInteger(result.trackRevision))
      trackRevision = result.trackRevision;
    if (fromSheet && page === modal.version() && !selection) modal.finish();
    if (selection) choose(selection);
    else if (instrumental) {
      ++lookup;
      showInstrumental(
        song,
        "personal",
        songSeason("", rows.map((l) => l.text).join("\n")),
      );
    } else void load(song);
  } catch {
    if (fromSheet && page === modal.version()) modal.finish();
    toast(t("No se pudo guardar el cambio. Vuelve a intentarlo."));
  } finally {
    saving--;
    if (fromSheet) modal.busy(false);
    button.disabled = false;
  }
}
function getLandscape() {
  return (landscape ??= journeyView(
    scroller, reduced,
    arrival => album.capture(arrival, manual ? undefined : track),
    scrubber,
  ));
}
function applySeason(ms: number) {
  const season =
    seasonAt(seasons, lyricTime(ms), seasonOverride) ?? calendarSeason(new Date());
  if (lines.dataset.season !== season) lines.dataset.season = season;
  return season;
}
function prepareLandscape() {
  clearLines();
  scroller.tabIndex = -1;
  el("source").hidden = true;
  return getLandscape();
}
function looking(song: Song) {
  const view = prepareLandscape();
  scroller.setAttribute("aria-label", t("Buscando letra"));
  seasons.base = songSeason(song.title);
  view.search(song.id, applySeason(position()));
  paint(true);
}
function showInstrumental(
  song: Song,
  reason: "personal" | "lrclib" | "title",
  lyricSeason?: Season,
) {
  const view = prepareLandscape();
  noLyrics = true;
  scroller.setAttribute("aria-label", t("Instrumental"));
  const detail = document.createElement("span");
  detail.id = "scene-detail";
  detail.hidden = true;
  relabelEmpty = () => { detail.textContent = {
    personal: t("Has marcado esta canción como instrumental."),
    lrclib: t("LRCLIB identifica esta versión como instrumental."),
    title: t("El título indica que es una versión instrumental."),
  }[reason]; };
  relabelEmpty();
  lines.append(detail);
  seasons.base = songSeason(song.title) ?? lyricSeason;
  const season = applySeason(position());
  view.confirm(
    song.id,
    season,
    async () => {
      const result = await api(
        "tempo",
        { id: song.id },
        AbortSignal.timeout(4200),
      );
      return result.bpm;
    },
  );
  paint(true);
}
function missing() {
  info(t("No hemos encontrado la letra"));
  const song = onlineSong();
  const box = document.createElement("div");
  box.className = "empty";
  const help = document.createElement("p");
  const web = document.createElement("a");
  web.className = "primary";
  web.href = webURL(track ? simpleTitle(track.title) + " " + track.artist : "");
  web.target = "_blank";
  web.rel = "noreferrer";
  const paste = document.createElement("button");
  paste.className = "wide";
  paste.onclick = () => void pasteLyrics();
  web.onclick = () => {
    web.className = "wide";
    paste.className = "primary";
    box.classList.add("returning");
    relabelEmpty?.();
  };
  box.append(help, web, paste);
  if (suggestions.length) {
    const more = document.createElement("button");
    more.className = "versions";
    more.onclick = openSearch;
    box.append(more);
  }
  if (song) {
    const mark = document.createElement("button");
    mark.className = "mark-instrumental";
    mark.onclick = () => void setInstrumental(song, true, mark);
    box.append(mark);
  }
  lines.append(box);
  relabelEmpty = () => {
    const returning = box.classList.contains("returning");
    el("source").innerText = t("Buscar letra");
    lines.querySelector(".info")!.textContent = returning ? t("Añade la letra") : t("No hemos encontrado la letra");
    web.textContent = returning ? t("Volver a buscar ↗") : t("Buscar en la web ↗");
    paste.textContent = t("Pegar letra");
    help.textContent = returning ? t("Pega el texto y revísalo antes de guardarlo.") : t("Copia la letra de una página web y pégala aquí.");
    const mark = box.querySelector(".mark-instrumental"), more = box.querySelector(".versions");
    if (mark) mark.textContent = t("Marcar como «Sin letra»");
    if (more) more.textContent = t("Ver otras versiones");
  };
  relabelEmpty();
}
function listResults(all: Lyrics[], forTrack?: string) {
  const out = el("matches");
  modal.label(out, all.length ? undefined : "Sin resultados. Prueba solo con el título.");
  for (const item of all) {
    const b = document.createElement("button"),
      small = document.createElement("small");
    b.className = "row";
    b.textContent = item.title;
    modal.bind(small, () => {
      small.textContent = [
        item.artist,
        formatTime(item.duration),
        item.synced ? t("Sincronizada") : t("Texto"),
      ].join(" · ");
    });
    b.append(small);
    b.onclick = () => {
      if (forTrack !== track?.id) {
        openSearch();
        return;
      }
      if (noLyrics && track && !manual)
        void setInstrumental(track, false, b, item);
      else choose(item);
    };
    out.append(b);
  }
}

function updatePlay() {
  const on = track?.playing;
  void keepScreenOn(!!on && !manual);
  el("studio-play").textContent = on ? t("Pausar") : t("Reproducir");
  el("play").setAttribute("aria-label", on ? t("Pausar") : t("Reproducir"));
  el("play")
    .querySelector("path")!
    .setAttribute("d", on ? "M5 4h5v16H5zm9 0h5v16h-5z" : "M6 3v18l15-9z");
}
type Command = { action: string; position?: number };
const transport = el("transport");
let skipTimer = 0;
function clearSkip() {
  window.clearTimeout(skipTimer);
  delete transport.dataset.skip;
}
function preview({ action, position: ms }: Command) {
  if (!track || manual) return;
  if (action === "next" || action === "previous") {
    clearSkip();
    transport.dataset.skip = action;
    scrubber.reset();
    album.dismiss();
    landscape?.skip(action);
    skipTimer = window.setTimeout(() => {
      clearSkip();
      landscape?.cancelSkip();
    }, 2500);
    return;
  }
  clock = anchor(ms ?? position(), performance.now(), action === "seek");
  if (action === "play" || action === "pause")
    track.playing = action === "play";
  if (action === "seek") {
    releaseTiming();
    following = true;
    el("follow").hidden = true;
  }
  updatePlay();
  paint(true);
}
function checkpoint() {
  const saved = { track, clock, playing: track?.playing, following };
  return () => {
    clearSkip();
    if (!track || track !== saved.track || manual) return;
    landscape?.cancelSkip();
    clock = saved.clock;
    track.playing = !!saved.playing;
    following = saved.following;
    el("follow").hidden = following || !timed;
    updatePlay();
    paint(true);
  };
}
let controlling = false;
let undoRemote: (() => void) | undefined;
const live = playbackChannel<TrackState>((event) => {
  if (event.type === "cleared") return profileCleared(event.epoch);
  if (event.type === "permission") {
    eraseAfter = event.eraseAfter;
    connected = canControl = false;
    updatePermissionNotice();
    if (modal.active() === "prefs") refreshSettings();
    if (!manual) void poll();
    return;
  }
  if (event.type === "passport") {
    album.receive(event);
    return;
  }
  if (event.type === "readings") {
    corrections.receive(event.target, event.state);
    return;
  }
  if (event.type === "lyric-preferences") {
    preferences.receive(event.target, event.state);
    return;
  }
  if (manual || document.hidden || controlling) return;
  if (event.type === "preview") {
    if (track?.id !== event.id) return;
    request?.abort();
    request = undefined;
    window.clearTimeout(pollTimer);
    undoRemote = checkpoint();
    preview(event);
    // Recover even when the socket disconnects before the command finishes.
    pollTimer = window.setTimeout(poll, 5500);
    return;
  }
  if (event.type === "settled") {
    if (!event.accepted) undoRemote?.();
    undoRemote = undefined;
    scheduleAfter(event.action, event.accepted);
  } else if (event.type === "sample") void poll(event);
}, (reconnected) => {
  if (reconnected) preferences.flush();
  // Catch a discovery or a read made between initial load and live delivery.
  album.resume();
});
function scheduleAfter(action: string, accepted: boolean) {
  window.clearTimeout(pollTimer);
  const skip = action === "next" || action === "previous";
  pollTimer = window.setTimeout(poll, accepted ? (skip ? 85 : 440) : 0);
}
const queue: Command[] = [];
async function control(action: string, ms?: number) {
  if (!track || manual) return;
  const command = { action, position: ms };
  if (controlling) {
    if (transport.dataset.skip) return;
    // Keep the latest target while a previous request is in flight.
    const last = queue.at(-1);
    if (
      last &&
      ((action === "seek" && last.action === "seek") ||
        (["play", "pause"].includes(action) &&
          ["play", "pause"].includes(last.action)))
    )
      queue.pop();
    queue.push(command);
    preview(command);
    return;
  }
  controlling = true;
  undoRemote = undefined;
  const id = track.id;
  request?.abort();
  request = undefined;
  window.clearTimeout(pollTimer);
  const restore = checkpoint();
  transport.setAttribute("aria-busy", "true");
  preview(command);
  let accepted = false;
  try {
    let status: number;
    let next: Command | undefined = command;
    do {
      action = next.action;
      ({ status } = await (live.command(id, next) ??
        api("control", { id, ...next })));
      if (track?.id !== id || manual) return;
      if (status < 200 || status >= 300) break;
      next = queue.shift();
    } while (next);
    if (modal.active() === "studio" && status >= 300) {
      el("mark-error").textContent =
        status === 401
          ? t("Autoriza los controles en Ajustes o usa Spotify directamente.")
          : t("No se pudo controlar Spotify");
      return;
    }
    if (status === 401) {
      show("permission");
      return;
    }
    if (status === 403) {
      toast(
        t("Spotify no permite este control. Comprueba Premium y el dispositivo."),
      );
      return;
    }
    if (status === 429) {
      toast(t("Spotify pide esperar unos segundos"));
      return;
    }
    if (status === 409 || status === 404) {
      toast(t("Comprueba qué está sonando en Spotify"));
      return;
    }
    if (status < 200 || status >= 300) throw Error();
    accepted = true;
  } catch {
    toast(t("No se pudo confirmar el cambio en Spotify"));
  } finally {
    queue.length = 0;
    controlling = false;
    transport.removeAttribute("aria-busy");
    if (!accepted) restore();
    if (!manual) scheduleAfter(action, accepted);
  }
}
click("previous", () => control("previous"));
click("skip", () => control("next"));
function togglePlayback() {
  void control(track?.playing ? "pause" : "play");
}
click("play", togglePlayback);
document.addEventListener("keydown", (e) => {
  if (
    (e.key !== " " && e.code !== "Space") ||
    e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
    sheet.open || !onlineSong()
  ) return;
  const target = e.target === document ? document.activeElement : e.target as HTMLElement;
  if (target?.closest(
    'input:not([type="range"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], #updates, #install, #ride-peeks, #ride-ticket, #tools-toggle, #library, dialog',
  )) return;
  // A held key repeats on the body after blur. Suppress scrolling on every
  // keydown, but send only one command for the physical press.
  e.preventDefault();
  if (e.repeat) return;
  (document.activeElement as HTMLElement | null)?.blur();
  togglePlayback();
});
let scrubAt: number | null = null;
const scrubber = createScrubber(el("progress"), {
  duration: () => onlineSong()?.duration ?? 0,
  canStart: () => !transport.dataset.skip,
  position,
  preview(ms) {
    if (ms !== null && scrubAt === null) releaseTiming();
    scrubAt = ms;
    if (ms !== null) el("scrub-time").textContent = formatTime(ms);
    paint(true);
  },
  seek(ms) {
    void control("seek", ms);
  },
});
function playhead() {
  return readPlayhead(clock, !!track?.playing, performance.now());
}
function position() {
  return track ? Math.min(track.duration, playhead()) : 0;
}
let previous = 0;
function frame(time: number) {
  requestAnimationFrame(frame);
  if (manual || document.hidden) return;
  // Let the active word follow the display between the heavier canvas frames.
  if (time - previous < (sheet.open ? 60 : 32)) {
    if (timed && current >= 0 && !waiting && !lines.inert && !sheet.open &&
        track?.playing && scrubAt === null && !reduced.matches)
        accents.update(lines.children[current], lyricTime(position()));
    return;
  }
  previous = time;
  if (track) paint(false);
  else record.draw(time, reduced.matches);
}
function paint(instant: boolean) {
  if (!track || manual) return;
  const preview = scrubAt;
  const time = preview ?? playhead();
  const ms = Math.min(track.duration, time);
  scrubber.update(ms);
  // A duration change can cancel the preview and paint the actual clock
  // synchronously. Do not paint the stale drag over that corrected frame.
  if (preview !== scrubAt) return;
  if (pendingTiming && ms + offset >= pendingTiming.at) releaseTiming();
  const lyricMs = lyricTime(ms);
  const season = landscape && applySeason(ms);
  if (landscape)
    landscape.paint(
      time,
      track.duration,
      reduced.matches,
      track.playing,
      scrubAt !== null,
      drawer.moving,
      season,
      !sheet.open && album.ready(),
      noLyrics || lines.inert,
    );
  if (modal.active() === "studio") el("clock").textContent = formatTime(ms);
  const elapsed = formatTime(ms);
  if (el("elapsed").textContent !== elapsed)
    el("elapsed").textContent = elapsed;
  if (!timed) return;
  const next = active(rows, lyricMs);
  const cue = breaks.update(lyricMs);
  accents.update(cue || lines.inert ? undefined : lines.children[next], lyricMs, !reduced.matches);
  if (next !== current || cue !== waiting) {
    const before = current;
    const transition = !!waiting || !!cue;
    waiting = cue;
    for (
      let i = Math.max(0, Math.min(next, current));
      i <= Math.max(next, current);
      i++
    )
      lines.children[i]?.classList.toggle(
        "past",
        i < next || (i === next && !!cue),
      );
    lines.children[current]?.classList.remove("active");
    if (!cue) lines.children[next]?.classList.add("active");
    current = next;
    verseFocus.sync();
    center(
      !instant &&
        scrubAt === null &&
        (transition || (next === before + 1 && before >= 0)),
    );
  } else if (instant && scrubAt === null) center();
  wordEffects.update(
    cue || lines.inert || document.hidden ||
      scrubAt !== null || lines.classList.contains("editing")
      ? undefined : lines.children[next],
    rows, next, track.duration, lyricMs, reduced.matches, playbackPass, track.title, wordClock,
  );
}
let failures = 0,
  denied = false,
  networkTime = 0;
function inviteError() {
  return t("No se pudo conectar Spotify. Comprueba que usas la cuenta invitada.");
}
let silentSince: number | undefined;
function listenToText(refresh = false) {
  if (!manual || document.hidden) return;
  // A text without kanji still receives katakana and display changes.
  if (!live.listen() || refresh) {
    preferences.refreshDisplay();
    if (rows.some(row => hasKanji(row.text))) void corrections.refresh(readingId());
  }
  // A sleeping or disconnected socket has no playback loop to reopen it here.
  window.clearTimeout(pollTimer);
  pollTimer = window.setTimeout(listenToText, 30000);
}
async function poll(pushed?: { data: Snapshot; state?: TrackState }) {
  window.clearTimeout(pollTimer);
  request?.abort();
  if (document.hidden) {
    live.close();
    return;
  }
  if (manual) return listenToText(true);
  if (controlling) return;
  const ctrl = (request = new AbortController()),
    seasonAtRead = seasonWrite,
    start = performance.now();
  const timeout = setTimeout(() => ctrl.abort(), 11000);
  let delay = 2250;
  try {
    const reply = pushed ?? (await live.read(track?.id || "", ctrl.signal));
    if (ctrl.signal.aborted) return;
    const data: Snapshot =
      reply?.data ?? (await api("now", undefined, ctrl.signal));
    if (ctrl !== request || ctrl.signal.aborted || manual || document.hidden)
      return;
    undoRemote = undefined;
    if (data.displayPreferences)
      preferences.receive("display", data.displayPreferences);
    const wasConnected = connected;
    connected = data.connected;
    canControl = !!data.controls;
    if (!data.error && (eraseAfter !== (data.eraseAfter ?? 0) || wasConnected !== connected)) {
      eraseAfter = data.eraseAfter ?? 0;
      updatePermissionNotice();
      if (modal.active() === "prefs") refreshSettings();
    }
    // Spotify can grant consent before the account is on the app's allowlist.
    denied = guest && !!data.forbidden;
    if (denied) {
      installReady(false);
      home();
      el("idle").hidden = true;
      el("start").hidden = false;
      el("initial").hidden = false;
      el("initial").textContent = inviteError();
      delay = data.retry ?? 30000;
      return;
    }
    if (data.error) {
      delay = data.retry || 6000;
      throw new Error();
    }
    failures = 0;
    installReady(connected);
    const song = data.song;
    if (!song) {
      // Spotify can briefly report no active item between consecutive tracks.
      // Keep the bridge in motion through that one blank sample.
      if (
        connected &&
        landscape &&
        (track?.playing || transport.dataset.skip)
      ) {
        silentSince ??= performance.now();
        if (performance.now() - silentSince < 1300) {
          delay = 650;
          return;
        }
      }
      silentSince = undefined;
      home();
      delay = connected ? (data.nextRead ?? 3500) + (pushed ? 650 : 0) : 12000;
      return;
    }
    silentSince = undefined;
    const changed = track?.id !== song.id;
    if (data.lyricPreferences)
      preferences.receive(song.id, data.lyricPreferences);
    const carriage = ticketFor.accept(song.id, data.carriage);
    if (!changed && carriage) landscape?.adopt(song.id, carriage);
    if (changed) playbackPass++;
    const now = performance.now();
    if (!pushed)
      networkTime = Math.max(0, now - start - (data.processing ?? 0));
    const previous = position();
    const correction = reconcile(
      clock, sample(song, data.serverTime, networkTime), now, song.playing,
      changed || track?.playing !== song.playing || !!transport.dataset.skip,
      song.duration,
    );
    const measured = correction.position;
    const delta = measured - previous;
    clock = correction.clock;
    let discontinuity = correction.jumped;
    if (!changed && transport.dataset.skip && delta < -1100) {
      discontinuity = true;
      clearSkip();
      landscape?.cancelSkip();
    } else if (
      !changed &&
      (noLyrics || shown) &&
      song.playing &&
      track?.playing &&
      song.duration > 5000 &&
      measured < 1800 &&
      previous > song.duration - 1200
    ) {
      // Replay the same carriage on a natural repeat while keeping the
      // landscape in motion across the playhead wrap.
      landscape?.repeat();
      discontinuity = true;
      playbackPass++;
    }
    // An in-flight sample may predate the picker change. A new track
    // always gets its own preference, even while the last one is saving.
    const previousSeason = seasonOverride;
    if (changed || (!seasonPicker.disabled && seasonAtRead === seasonWrite))
      seasonOverride = data.seasonOverride ?? null;
    track = song;
    if (!changed && discontinuity) {
      releaseTiming();
      paint(true);
    }
    if (!changed && data.readingVersion)
      corrections.check(song.id, data.readingVersion);
    if (!changed && previousSeason !== seasonOverride) {
      refreshSeasonPulses(previousSeason);
      paint(false);
      if (modal.active() === "prefs") updateSeasonPicker();
    }
    updatePlay();
    if (changed) {
      present(song);
      void load(song, false, reply?.state);
    } else if (
      (choiceChanged || (typeof data.trackRevision === "number" && data.trackRevision > trackRevision)) &&
      stateRequest !== lookup &&
      !deferSync()
    ) {
      void load(song, true);
    }
    // A pushed sample makes this device a listener. Take over if the sender leaves.
    delay =
      (data.nextRead ?? (song.playing ? 2250 : 3000)) + (pushed ? 650 : 0);
    if (song.playing && song.duration > 0 && song.duration - measured < delay)
      delay = Math.min(delay, Math.max(550, song.duration - measured + 80));
  } catch {
    if (ctrl !== request || manual || document.hidden) return;
    void keepScreenOn(false);
    failures++;
    denied = false;
    installReady(false);
    delay = Math.max(delay, Math.min(30000, 2500 * 2 ** Math.min(4, failures)));
    if (!track) {
      home();
      el("initial").hidden = false;
      el("initial").textContent = t("No se pudo consultar Spotify. Reintentando…");
    } else if (failures === 1) toast(t("Sin conexión con Spotify. Reintentando…"));
  } finally {
    clearTimeout(timeout);
    if (ctrl === request && !manual && !document.hidden)
      pollTimer = window.setTimeout(poll, delay);
  }
}
click("back", () => {
  manual = false;
  modal.finish();
  home();
  void poll();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    preferences.flush();
    void keepScreenOn(false);
  } else {
    resumePlayer();
    preferences.resume();
    corrections.resume();
    album.resume();
  }
  void poll();
});
window.addEventListener("pagehide", () => {
  preferences.flush();
  request?.abort();
  window.clearTimeout(pollTimer);
  live.close();
  void keepScreenOn(false);
});
window.addEventListener("pageshow", (event) => {
  resumePlayer();
  if (event.persisted) void poll();
});
window.addEventListener("online", () => {
  preferences.resume();
  corrections.resume();
  album.resume();
  void poll();
});
import { watchUpdates } from "./updates";
watchUpdates(sheet);
const installReady = watchInstall();
const query = new URLSearchParams(location.search);
if (query.has("cleared")) toast(t("Se han borrado los datos de este perfil."));
if (query.has("error"))
  toast(
    guest
      ? inviteError()
      : t("No se pudo conectar. Comprueba el Client ID y la dirección de retorno."),
  );
if (location.search) history.replaceState(null, "", "/");
desktop.addEventListener("change", layout);
landscapePhone.addEventListener("change", layout);
if (wideLayout()) layout();
applyToggle();
preferences.resume();
corrections.resume();
album.resume();
requestAnimationFrame(frame);
void poll();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .catch(() => {});

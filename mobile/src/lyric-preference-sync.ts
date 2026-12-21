import { profileKey } from "./profile";
import {
  lyricPreferenceRequest, lyricPreferenceTarget, validLyricChoice,
  validLyricOffset, validLyricPreferences,
  type LyricPreferenceRequest, type LyricPreferences,
} from "./lyric-preferences";

type Edits = NonNullable<LyricPreferenceRequest["edits"]>;
type Imports = NonNullable<LyricPreferenceRequest["imports"]>;
type Local = { server: LyricPreferences; edits: Edits; imports: Imports };
const fields = ["offset", "choice", "furigana", "katakana", "effects", "mode"] as const;
const defaults = {
  offset: 0, choice: null, furigana: true, katakana: false, effects: false, mode: "some",
};
const displayKeys = {
  furigana: profileKey("furigana"),
  katakana: profileKey("katakana"),
  effects: profileKey("word-effects"),
  mode: profileKey("word-effect-mode"),
};
const prefix = profileKey("lyric-prefs:");
const offsetKey = profileKey("offset:");
const choiceKey = profileKey("version:");
const has = (values: Edits) => fields.some(key => values[key] !== undefined);
const visible = ({ server, imports, edits }: Local): LyricPreferences =>
  ({ ...imports, ...server, ...edits });

export function lyricPreferenceSync(
  storage: Storage,
  send: (request: LyricPreferenceRequest) => Promise<LyricPreferences>,
  changed: (target: string, state: LyricPreferences, prior: LyricPreferences) => void,
  failed: () => void,
) {
  // Only retain unconfirmed changes or data we couldn't write to storage.
  const pending = new Map<string, Local>();
  const busy = new Map<string, { ack: Set<keyof Edits>; again: boolean }>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  let latest: { target: string; version: number } | undefined;
  let displayVersion = -1, notified = false;

  function save(target: string, local: Local, migrate = false) {
    pending.set(target, local);
    try {
      storage.setItem(prefix + target, JSON.stringify(local));
      if (!has(local.edits) && !has(local.imports)) pending.delete(target);
      if (migrate) {
        const keys = target === "display" ? Object.values(displayKeys)
          : [offsetKey + target, choiceKey + target];
        for (const key of keys) storage.removeItem(key);
      }
    } catch { /* An unavailable store should not prevent a live edit. */ }
  }

  function legacy(target: string) {
    const values: Imports = {};
    try {
      if (target === "display") {
        for (const key of ["furigana", "katakana", "effects"] as const) {
          const value = storage.getItem(displayKeys[key]);
          if (value === "on" || value === "off") values[key] = value === "on";
        }
        const mode = storage.getItem(displayKeys.mode);
        if (mode === "some" || mode === "all") values.mode = mode;
        return values;
      }
      const offset = storage.getItem(offsetKey + target);
      const choice = storage.getItem(choiceKey + target);
      if (offset && /^-?\d+$/.test(offset) && validLyricOffset(+offset))
        values.offset = +offset;
      if (choice && /^\d+$/.test(choice) && validLyricChoice(+choice))
        values.choice = +choice;
    } catch { /* Private mode can deny reads too. */ }
    return values;
  }

  function read(target: string): Local {
    const cached = pending.get(target);
    if (cached) return cached;
    try {
      const raw = storage.getItem(prefix + target);
      if (raw) {
        const local = JSON.parse(raw);
        if (validLyricPreferences(local?.server, target) && local.edits && local.imports &&
          lyricPreferenceRequest({ target, edits: local.edits, imports: local.imports })) {
          if (has(local.edits) || has(local.imports)) pending.set(target, local);
          return local;
        }
      }
    } catch { /* Ignore a malformed copy without affecting other songs. */ }
    const local = { server: { version: 0 }, edits: {}, imports: legacy(target) };
    if (has(local.imports)) save(target, local, true);
    return local;
  }

  function accept(target: string, state: LyricPreferences, ack?: Set<keyof Edits>) {
    const local = read(target);
    if (!ack && state.version <= local.server.version) return;
    const prior = visible(local);
    if (state.version >= local.server.version) local.server = state;
    // A live broadcast can confirm a write before the HTTP reply arrives.
    // Retrying that write after a timeout could undo a newer device's edit.
    const sent = busy.get(target)?.ack;
    for (const key of fields) {
      if (local.server[key] !== undefined) delete local.imports[key];
      if (ack?.has(key) || (sent?.has(key) && state[key] === local.edits[key]))
        delete local.edits[key];
    }
    save(target, local);
    const next = visible(local);
    if (fields.some(key => (prior[key] ?? defaults[key]) !== (next[key] ?? defaults[key])))
      changed(target, next, prior);
  }

  function receive(target: string, state: LyricPreferences) {
    // Spotify samples often carry the very same preferences for minutes.
    const known = target === "display" ? displayVersion :
      latest?.target === target ? latest.version : -1;
    if (state?.version <= known || !validLyricPreferences(state, target)) return;
    if (target === "display") displayVersion = state.version;
    else latest = { target, version: state.version };
    accept(target, state);
  }

  async function sync(target: string, refresh = false) {
    clearTimeout(timers.get(target));
    timers.delete(target);
    const active = busy.get(target);
    if (active) {
      if (!refresh) active.again = true;
      return;
    }
    const local = refresh ? read(target) : pending.get(target);
    if (!local || (!refresh && !has(local.edits) && !has(local.imports))) return;
    const request: LyricPreferenceRequest = { target };
    if (has(local.edits)) request.edits = { ...local.edits };
    if (has(local.imports)) request.imports = { ...local.imports };
    const ack = new Set(fields.filter(key => local.edits[key] !== undefined));
    const flight = { ack, again: false };
    busy.set(target, flight);
    try {
      const state = await send(request);
      if (!validLyricPreferences(state, target) || fields.some(key =>
        (request.edits?.[key] !== undefined || request.imports?.[key] !== undefined) &&
        state[key] === undefined))
        throw Error("Incomplete lyric preferences");
      accept(target, state, request.edits || request.imports ? ack : undefined);
      notified = false;
    } catch {
      // Leave the request durable until a reconnect, flush or another edit.
      if (!notified && has(local.edits)) {
        notified = true;
        failed();
      }
    } finally {
      busy.delete(target);
    }
    if (flight.again && !timers.has(target)) void sync(target);
  }

  function edit(target: string, edits: Edits) {
    if (!target || !has(edits)) return;
    if (!lyricPreferenceTarget(target)) {
      // Text entries and manually opened records keep their local controls.
      try {
        if (validLyricOffset(edits.offset))
          storage.setItem(offsetKey + target, String(edits.offset));
        if (validLyricChoice(edits.choice))
          storage.setItem(choiceKey + target, String(edits.choice));
        if (edits.choice === null) storage.removeItem(choiceKey + target);
      } catch { failed(); }
      return;
    }
    if (!lyricPreferenceRequest({ target, edits })) return;
    const local = read(target);
    for (const key of fields) {
      if (edits[key] === undefined) continue;
      // Invalidate even an A → B → A edit made while the first A was in flight.
      busy.get(target)?.ack.delete(key);
      delete local.imports[key];
    }
    Object.assign(local.edits, edits);
    save(target, local);
    clearTimeout(timers.get(target));
    if (target === "display" || edits.choice !== undefined) void sync(target);
    else timers.set(target, setTimeout(() => void sync(target), 300));
  }

  function flush() {
    for (const target of pending.keys()) void sync(target);
  }

  function resume() {
    const targets = new Set(["display"]);
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        for (const start of [prefix, offsetKey, choiceKey])
          if (key?.startsWith(start)) targets.add(key.slice(start.length));
      }
    } catch { /* Flush in-memory edits even when storage is unavailable. */ }
    // Collect keys before migrating them, as removing entries changes indices.
    for (const target of targets) if (lyricPreferenceTarget(target)) read(target);
    flush();
  }

  return {
    get: (target: string): LyricPreferences => lyricPreferenceTarget(target)
      ? visible(read(target)) : { version: 0, ...legacy(target) },
    edit, receive, resume, flush,
    refreshDisplay: () => { void sync("display", true); },
  };
}

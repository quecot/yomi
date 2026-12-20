import { profileKey } from "./profile";
import { t } from "./i18n";
import {
  readingTarget, validCorrection, type Corrections, type ReadingRequest, type ReadingState,
} from "./reading-state";

type Local = ReadingState & { edits: Corrections; imports: Corrections };
const prefix = profileKey("reading-sync:");
const legacy = profileKey("readings:");

function visible(local: Local) {
  return { ...local.imports, ...local.values, ...local.edits };
}

// Keep a small outbox per recording. Send only the keys that were edited,
// never a copy of the entire, possibly stale local dictionary.
export function readingSync(
  storage: Storage,
  send: (request: ReadingRequest) => Promise<ReadingState>,
  changed: (target: string) => void,
  notify: (message: string) => void,
) {
  const busy = new Set<string>();
  const retry = new Map<string, number>();
  const memory = new Map<string, Local>();
  let latest: { target: string; version: number } | undefined;

  function persist(target: string, local: Local) {
    latest = { target, version: local.version };
    try {
      storage.setItem(prefix + target, JSON.stringify(local));
      memory.delete(target);
      storage.removeItem(legacy + target);
    } catch {
      // Still try the cloud write if the device's storage is full.
      memory.set(target, local);
    }
  }
  function read(target: string): Local {
    const cached = memory.get(target);
    if (cached) return cached;
    const local: Local = { version: 0, values: {}, imports: {}, edits: {} };
    try {
      const raw = storage.getItem(prefix + target);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.values && saved.edits && saved.imports && Number.isSafeInteger(saved.version))
          return saved;
      }
      const old = storage.getItem(legacy + target);
      if (old) {
        for (const [key, value] of Object.entries(JSON.parse(old))) {
          if (typeof value === "string" && validCorrection(key, value))
            local.imports[key] = value;
        }
        if (Object.keys(local.imports).length) persist(target, local);
      }
    } catch { /* A malformed old entry should not interrupt playback. */ }
    return local;
  }
  function receive(target: string, state: ReadingState, sent?: ReadingRequest) {
    if (!readingTarget(target) || !Number.isSafeInteger(state?.version) || !state.values) return;
    const local = read(target);
    const before = visible(local);
    if (state.version >= local.version) {
      local.version = state.version;
      local.values = state.values;
    }
    // A second correction might have been made before the request finished.
    for (const [key, value] of Object.entries(sent?.edits ?? {}))
      if (local.edits[key] === value) delete local.edits[key];
    for (const key in local.imports)
      if (key in local.values || (sent?.imports && key in state.values))
        delete local.imports[key];
    if (local.version || sent) persist(target, local);
    latest = { target, version: local.version };
    const after = visible(local);
    if (Object.keys({ ...before, ...after }).some(k => (before[k] ?? null) !== (after[k] ?? null)))
      changed(target);
  }
  async function sync(target: string, fetchCurrent = false) {
    if (!readingTarget(target) || busy.has(target)) return;
    busy.add(target);
    window.clearTimeout(retry.get(target));
    try {
      for (;;) {
        const local = read(target);
        const sent: ReadingRequest = { target };
        // Leave room for escaping and multibyte Japanese in the 100 kB request.
        let budget = 18000;
        for (const kind of ["edits", "imports"] as const) {
          for (const [key, value] of Object.entries(local[kind])) {
            if (budget <= 0) break;
            (sent[kind] ??= {})[key] = value;
            budget -= JSON.stringify(key).length + (value?.length ?? 0) + 10;
          }
        }
        if (!sent.edits && !sent.imports && !fetchCurrent) break;
        const state = await send(sent);
        if (!state?.values || !Number.isSafeInteger(state.version) ||
          Object.keys(sent.imports ?? {}).some(key => !(key in state.values)))
          throw new Error("Incomplete reading state");
        receive(target, state, sent);
        fetchCurrent = false;
      }
      retry.delete(target);
    } catch (error) {
      const local = read(target);
      const edited = Object.keys(local.edits).length > 0;
      const tooLarge = error instanceof Error && error.message === "413";
      if (edited && !retry.has(target))
        notify(memory.has(target) ? t("No se pudo guardar la lectura") :
          tooLarge ? t("La lectura solo se guardó aquí. Esta canción alcanzó el límite de correcciones.") :
          t("Lectura guardada en este dispositivo. Falta sincronizarla."));
      if (!tooLarge && (edited || Object.keys(local.imports).length))
        retry.set(target, window.setTimeout(() => void sync(target), 30000));
    } finally {
      busy.delete(target);
    }
  }
  function edit(target: string, key: string, value: string | null) {
    if (!readingTarget(target) || !validCorrection(key, value)) return false;
    const local = read(target);
    local.edits[key] = value;
    delete local.imports[key];
    persist(target, local);
    changed(target);
    void sync(target);
    return true;
  }
  function resume() {
    const targets = new Set(memory.keys());
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(legacy)) targets.add(key.slice(legacy.length));
      if (key?.startsWith(prefix)) targets.add(key.slice(prefix.length));
    }
    for (const target of targets) void sync(target);
  }
  function check(target: string, version: number) {
    if (latest?.target !== target) latest = { target, version: read(target).version };
    if (version > latest.version) void sync(target, true);
  }
  // A manually opened LRCLIB result gets a new ID when first bookmarked.
  function copy(from: string, to: string) {
    if (from === to || !readingTarget(from) || !readingTarget(to)) return;
    const local = read(to);
    const values = visible(read(from));
    if (!Object.keys(values).length) return;
    local.imports = { ...values, ...local.imports };
    persist(to, local);
    void sync(to);
  }
  return {
    get: (target: string) => visible(read(target)),
    refresh: (target: string) => sync(target, true),
    receive, check, edit, resume, copy,
  };
}

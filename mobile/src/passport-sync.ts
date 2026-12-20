import { profileKey } from "./profile";
import {
  batchSize,
  keyOf,
  validEncounter,
  validPaint,
  validPassportEdition,
  type Encounter,
  type PassportDelta,
  type PassportRequest,
} from "./passport-state";

const validDelta = (p: PassportDelta, edition: number) =>
  Number.isSafeInteger(p?.version) &&
  p.version >= 0 &&
  (p.edition === undefined
    ? edition === 0
    : validPassportEdition(p.edition) && p.edition === edition) &&
  Array.isArray(p.entries) &&
  p.entries.every(validEncounter);

export function passportSync(
  storage: Storage,
  exchange: (request: PassportRequest) => Promise<PassportDelta>,
  changed: () => void,
  edition = 0,
) {
  if (!validPassportEdition(edition))
    throw RangeError("Invalid passport edition");
  // An offline device may still have discoveries from before a reset.
  // Keep queues disjoint, even when two tabs hold the same costume.
  const prefix = profileKey(edition
    ? "yomi:passport:" + edition + ":pending:"
    : "yomi:passport:pending:");
  const tickets = new Map<string, Encounter>();
  const pending = new Map<string, Encounter>();
  let version = 0,
    running = false,
    again = false;
  let retry: number | undefined;
  let status: "loading" | "ready" | "waiting" = "loading";

  function enqueue(entry: Encounter) {
    const key = keyOf(entry),
      current = tickets.get(key);
    if (current && current.at <= entry.at) return false;
    tickets.set(key, entry);
    pending.set(key, entry);
    return true;
  }

  // The owner's permanent collection lives behind the authenticated API.
  // Locally keep only unacknowledged discoveries, one key per design so that
  // a second tab cannot replace the rest of the offline queue.
  function restore() {
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(prefix)) continue;
        try {
          const entry = JSON.parse(storage.getItem(key) || "null");
          if (validEncounter(entry) && key === prefix + keyOf(entry))
            enqueue(entry);
        } catch {
          /* Ignore an invalid entry without dropping the others. */
        }
      }
    } catch {
      /* Storage is optional while the app is open. */
    }
  }
  function accept(delta: PassportDelta) {
    for (const entry of delta.entries) {
      const key = keyOf(entry),
        local = tickets.get(key);
      if (local && local.at < entry.at) continue;
      const paint = delta.paints?.[key];
      tickets.set(key, validPaint(paint) ? { ...entry, paint } : entry);
      if (!pending.delete(key)) continue;
      try {
        const stored = JSON.parse(storage.getItem(prefix + key) || "null");
        if (validEncounter(stored) && stored.at < entry.at) enqueue(stored);
        else storage.removeItem(prefix + key);
      } catch {
        /* A duplicate after a reload is safe. */
      }
    }
  }

  async function sync(refresh = true) {
    if (running) {
      again ||= refresh;
      return;
    }
    running = true;
    window.clearTimeout(retry);
    try {
      do {
        again = false;
        const entries = Array.from(pending.values()).slice(0, batchSize);
        const request: PassportRequest = { since: version, entries };
        if (edition) request.edition = edition;
        const delta = await exchange(request);
        if (
          !validDelta(delta, edition) ||
          entries.some(
            (sent) =>
              !delta.entries.some(
                (e) => keyOf(e) === keyOf(sent) && e.at <= sent.at,
              ),
          )
        )
          throw Error("Incomplete passport");
        accept(delta);
        version = Math.max(delta.version, version);
        status = "ready";
        changed();
      } while (pending.size || again);
    } catch {
      status = "waiting";
      changed();
      if (pending.size && !document.hidden)
        retry = window.setTimeout(() => void sync(), 30000);
    } finally {
      running = false;
    }
  }

  function receive(delta: PassportDelta) {
    if (!validDelta(delta, edition) || delta.version <= version) return;
    accept(delta);
    if (delta.version === version + 1) version = delta.version;
    else void sync(); // Fill any gap since the last acknowledged revision.
    changed();
  }
  function discover(entries: Encounter[]) {
    let count = 0;
    for (const entry of entries) {
      if (
        !validEncounter(entry) ||
        tickets.has(keyOf(entry)) ||
        !enqueue(entry)
      )
        continue;
      try {
        storage.setItem(prefix + keyOf(entry), JSON.stringify(entry));
      } catch {
        /* Try the live write even if storage is full. */
      }
      count |= entry.side === "left" ? 1 : 2;
    }
    if (count) {
      changed();
      void sync(false);
    }
    return count;
  }
  function resume() {
    restore();
    if (!document.hidden) void sync();
  }
  return {
    tickets: tickets as ReadonlyMap<string, Encounter>,
    status: () => status,
    discover,
    resume,
    receive,
  };
}

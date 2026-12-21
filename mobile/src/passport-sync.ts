import { profileKey } from "./profile";
import {
  batchSize,
  keyOf,
  validEncounter,
  validPaint,
  validPassportEdition,
  validSlot,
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
  (p.unread === undefined ||
    (Array.isArray(p.unread) && p.unread.every(validSlot))) &&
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
  const base = profileKey(edition ? "yomi:passport:" + edition + ":" : "yomi:passport:");
  const prefix = base + "pending:";
  const readPrefix = base + "read:";
  const tickets = new Map<string, Encounter>();
  const pending = new Map<string, Encounter>();
  const unread = new Set<string>();
  const reads = new Set<string>();
  let version = 0,
    unreadVersion = -1,
    loaded = false,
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
    // Before the first exchange this may be a design that was already
    // read on another device. Queue it silently until we know.
    if (loaded && !current && !reads.has(key)) unread.add(key);
    return true;
  }

  // The owner's permanent collection lives behind the authenticated API.
  // Locally keep only unsent discoveries and reads, one key per design so that
  // a second tab cannot replace the rest of the offline queue.
  function restore() {
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(readPrefix)) {
          const slot = key.slice(readPrefix.length);
          if (validSlot(slot)) {
            reads.add(slot);
            unread.delete(slot);
          }
          continue;
        }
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
  function accept(delta: PassportDelta, acknowledged: string[] = []) {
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
    for (const key of acknowledged) {
      reads.delete(key);
      try { storage.removeItem(readPrefix + key); } catch { /* Idempotent. */ }
    }
    // A live event may beat an older HTTP reply. Keep the freshest snapshot,
    // even while filling a gap in the ticket history. Overlay local work so
    // that opening a ticket during its upload never flashes the dot back on.
    if (delta.unread && delta.version >= unreadVersion) {
      unreadVersion = delta.version;
      for (const key of unread) if (!pending.has(key)) unread.delete(key);
      for (const key of delta.unread) if (!reads.has(key)) unread.add(key);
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
        // An offline ticket must exist by the time its read is processed.
        const read = entries.map(keyOf).filter(key => reads.has(key));
        for (const key of reads) {
          if (read.length === batchSize) break;
          if (!pending.has(key)) read.push(key);
        }
        if (read.length) request.read = read;
        if (edition) request.edition = edition;
        const delta = await exchange(request);
        if (
          !validDelta(delta, edition) ||
          read.some(key => !delta.unread || delta.unread.includes(key)) ||
          entries.some(
            (sent) =>
              !delta.entries.some(
                (e) => keyOf(e) === keyOf(sent) && e.at <= sent.at,
              ),
          )
        )
          throw Error("Incomplete passport");
        accept(delta, read);
        version = Math.max(delta.version, version);
        loaded = true;
        status = "ready";
        changed();
      } while (pending.size || reads.size || again);
    } catch {
      status = "waiting";
      changed();
      if (!document.hidden)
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
        const key = keyOf(entry);
        const stored = storage.getItem(prefix + key);
        let earlier: unknown;
        try { earlier = stored && JSON.parse(stored); } catch { /* Replace malformed data. */ }
        if (validEncounter(earlier) && keyOf(earlier) === key && earlier.at <= entry.at)
          enqueue(earlier);
        else storage.setItem(prefix + key, JSON.stringify(entry));
        if (storage.getItem(readPrefix + key)) {
          reads.add(key);
          unread.delete(key);
        }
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
  function markRead(key: string) {
    // A ticket can be opened from the grid during a failed initial sync,
    // before we know whether it deserves a dot.
    if (!tickets.has(key) || reads.has(key) || (!unread.has(key) && !pending.has(key)))
      return false;
    unread.delete(key);
    reads.add(key);
    try { storage.setItem(readPrefix + key, "1"); } catch { /* Still send it. */ }
    void sync(false);
    return true;
  }
  return {
    tickets: tickets as ReadonlyMap<string, Encounter>,
    unread: unread as ReadonlySet<string>,
    markRead,
    loaded: () => loaded,
    status: () => status,
    discover,
    resume,
    receive,
  };
}

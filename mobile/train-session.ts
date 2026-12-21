import {
  board,
  encounterInterval,
  rarity,
  validTicket,
  type Carriage,
  type Rider,
} from "./src/boarding";
import { celebrations, costume } from "./src/passengers/calendar";
import type { Encounter } from "./src/passport-state";

type Store = {
  get<T>(key: string): T | undefined;
  put<T>(key: string, value: T): void;
  delete(key: string): unknown;
};
type Ticket = [id: string, car: Carriage];
type Session = { at: number; tickets: Ticket[] };
const key = "train-session:v1";
const limit = 128;
const idle = 2 * 60 * 60 * 1000;

type Seen = Pick<Encounter, "id" | "look" | "at" | "zone">;

// Keep the first pair on board even if a listener skips before the two
// windows first come into view. Once stamped, use the listener's passport.
function familiarDraw(
  history: readonly Seen[],
  now: number,
  previous: Carriage | undefined,
  replay: Carriage | undefined,
  random: () => number,
): Carriage | undefined {
  if (!history.length) {
    if (!previous) return;
    const { left, right } = previous;
    return { ...board(previous, random), left, right };
  }
  // A badly set clock on an old offline client must not mask a recent trip.
  const last = history.reduce<Seen | undefined>((latest, item) => {
    if (Math.abs(now - item.at) >= encounterInterval) return latest;
    return !latest || item.at > latest.at ? item : latest;
  }, undefined);
  if (!last) return;
  // Reconstruct the local civil date using the last sighting's UTC offset.
  const local = new Date(now - last.zone * 60_000);
  const active = celebrations(
    new Date(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()),
  );
  const seen = (p: Rider) =>
    history.some((e) => e.id === p.id && e.look === costume(p, active));
  if (replay && seen(replay.left) && seen(replay.right)) return replay;

  // Look 5 exists only on its calendar dates. Its underlying roll is 1.
  const seats: Rider[] = [];
  for (const entry of history) {
    const seat = {
      id: entry.id,
      look: (entry.look === 5 ? 1 : entry.look) as Rider["look"],
    };
    if (costume(seat, active) === entry.look) seats.push(seat);
  }
  const regular = seats.filter((p) => rarity(p.id) === "regular");
  // A seasonal outfit can expire at midnight before a brand-new passport
  // has two other riders. Keep the pair rather than draw two new strangers.
  if (!regular.length || !seats.some((p) => p.id !== regular[0].id))
    return previous;
  const fresh = (p: Rider) =>
    p.id !== previous?.left.id && p.id !== previous?.right.id;
  const pick = (pool: Rider[]) => {
    const other = pool.filter(fresh);
    const choices = other.length ? other : pool;
    return choices[Math.floor(random() * choices.length)];
  };
  const a = pick(regular);
  const b = pick(seats.filter((p) => p.id !== a.id));
  const [left, right] = random() < 0.5 ? [a, b] : [b, a];
  return { ...board(previous, random), left, right };
}

// The last ticket is the train on screen. Each device reads the same draw
// from the owner's object, regardless of the order in which it joined.
export function trainSession(
  store: Store,
  random: () => number = Math.random,
  loadHistory?: () => Seen[],
) {
  let recent: Ticket[] | undefined;
  let history: Seen[] | undefined;
  let seen = 0;

  function forTrack(id: string, now: number): Carriage {
    if (!recent) {
      const saved = store.get<Session>(key);
      recent = [];
      if (saved && Number.isFinite(saved.at) && Array.isArray(saved.tickets)) {
        seen = saved.at;
        for (const ticket of saved.tickets.slice(-limit)) {
          if (
            Array.isArray(ticket) &&
            typeof ticket[0] === "string" &&
            validTicket(ticket[1])
          )
            recent.push([ticket[0], ticket[1]]);
        }
      }
    }

    const previous = recent.at(-1);
    const expired = now - seen >= idle;
    const active = previous?.[0] === id ? previous[1] : undefined;
    if (active && !expired) {
      // Frequent playback samples only touch this in-memory clock.
      seen = now;
      return active;
    }

    // A long pause can retire the other tickets, never the current carriage.
    const tickets = expired ? [] : recent.slice();
    const index = tickets.findIndex(([track]) => track === id);
    const replay = index < 0 ? undefined : tickets.splice(index, 1)[0];
    const familiar =
      !active && loadHistory
        ? familiarDraw(
            (history ??= loadHistory()),
            now,
            expired ? undefined : previous?.[1],
            replay?.[1],
            random,
          )
        : undefined;
    const car =
      active ?? familiar ?? replay?.[1] ?? board(previous?.[1], random);
    if (tickets.length >= limit) tickets.shift();
    tickets.push([id, car]);
    store.put<Session>(key, { at: now, tickets });
    recent = tickets;
    seen = now;
    return car;
  }

  function clear() {
    store.delete(key);
    recent = [];
    history = undefined;
    seen = 0;
  }

  function stamped(entries: Seen[]) {
    if (!history) return;
    for (const { id, look, at, zone } of entries) {
      const i = history.findIndex((p) => p.id === id && p.look === look);
      history[i < 0 ? history.length : i] = { id, look, at, zone };
    }
  }
  return { forTrack, clear, stamped };
}

import { board, validTicket, type Carriage } from "./src/boarding";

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

// The last ticket is the train on screen. Each device reads the same draw
// from the owner's object, regardless of the order in which it joined.
export function trainSession(store: Store, random: () => number = Math.random) {
  let recent: Ticket[] | undefined;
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
    const car = active ?? replay?.[1] ?? board(previous?.[1], random);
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
    seen = 0;
  }

  return { forTrack, clear };
}

import { profileKey } from "./profile";
import { board, validTicket, type Carriage } from "./boarding";
import type { Random } from "./ink";
export { board, liveries, coats, type Carriage } from "./boarding";

// A tab can still render a train with a previous Worker or without storage.
// Once a player snapshot is available, its draw wins over a local ticket.
export function ticketBook(
  storage: Pick<Storage, "getItem" | "setItem"> | undefined,
) {
  const memory = new Map<string, Carriage>();
  function save(id: string, car: Carriage) {
    try {
      storage?.setItem(profileKey("yomi:carriage:v1:" + id), JSON.stringify(car));
    } catch {
      /* The in-memory ticket still works until this page closes. */
    }
  }
  function accept(id: string, incoming: unknown) {
    if (!id || !validTicket(incoming)) return;
    // Repeated samples contain freshly deserialized objects. Preserve identity
    // so they don't restart the encounter clock, repaint the car or flash it.
    const current = memory.get(id);
    if (
      current &&
      current.paint === incoming.paint &&
      current.coat === incoming.coat &&
      current.left.id === incoming.left.id &&
      current.left.look === incoming.left.look &&
      current.right.id === incoming.right.id &&
      current.right.look === incoming.right.look
    )
      return current;
    memory.set(id, incoming);
    save(id, incoming);
    return incoming;
  }
  const ticket = (
    id: string,
    previous?: Carriage,
    random: Random = Math.random,
  ): Carriage => {
    if (!id) return board(previous, random);
    const known = memory.get(id);
    if (known) return known;
    const key = profileKey("yomi:carriage:v1:" + id);
    let stored: unknown;
    try {
      const value = storage?.getItem(key);
      if (value) stored = JSON.parse(value);
    } catch {
      /* Corrupt or unavailable session storage. */
    }
    const car = validTicket(stored) ? stored : board(previous, random);
    memory.set(id, car);
    if (car !== stored) save(id, car);
    return car;
  };
  return Object.assign(ticket, { accept });
}

function tabStorage() {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}
export const ticketFor = ticketBook(tabStorage());

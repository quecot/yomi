// Shared by the Worker and the player. The generated list contains only IDs
// and outfit counts so that drawing code never ships in the Worker.
import { roster } from "../generated/roster";
import { liveries } from "./liveries";
export { liveries };
type Random = () => number;
export type Passenger = keyof typeof roster;

// The art uses the same pose indices as the review catalogue. Look 5 is
// resolved from the local date at display time, never stored in the draw.
export type Look = 0 | 1 | 2 | 3 | 4;
export type Rider = { id: Passenger; look: Look };
export const encounterInterval = 60_000;

export const rare = [
  "kappa",
  "oni",
  "tengu",
  "ghost",
  "dragon",
] as const satisfies readonly Passenger[];
export const special = [
  "tanuki",
  "panda",
  "hedgehog",
  "whale",
  "octopus",
  "bat",
  "koala",
  "axolotl",
  "daruma",
  "crane",
] as const satisfies readonly Passenger[];
const visitors = new Set<Passenger>([...special, ...rare]);
export const regular = (Object.keys(roster) as Passenger[]).filter(
  (id) => !visitors.has(id),
);
export function rarity(id: Passenger) {
  return !visitors.has(id)
    ? "regular"
    : rare.some((key) => key === id)
      ? "rare"
      : "special";
}

export function chooseLook(id: Passenger, roll: number): Look {
  if (roll < 0.65) return 0;
  if (roll < 0.9) return roster[id] === 4 && roll >= 0.775 ? 4 : 1;
  return roll < 0.99 ? 2 : 3;
}

export const coats = [
  ["#fff1cf", "#df773b"],
  ["#f9f6ef", "#64617b"],
  ["#ffd38a", "#b94923"],
  ["#d1d5e8", "#4c5476"],
] as const;

export type Carriage = {
  left: Rider;
  right: Rider;
  paint: number;
  coat: number;
};

// Pick the type of journey before choosing a face. Exclude both previous
// riders within each pool, so avoiding repeats never changes the 50/40/10 split.
export function board(last?: Carriage, random: Random = Math.random): Carriage {
  function seat(pool: readonly Passenger[], other?: Passenger): Rider {
    const choices = pool.filter(
      (id) => id !== other && id !== last?.left.id && id !== last?.right.id,
    );
    const id = choices[Math.floor(random() * choices.length)];
    return { id, look: chooseLook(id, random()) };
  }
  function choose(size: number, previous?: number) {
    const index = Math.floor(
      random() * (previous === undefined ? size : size - 1),
    );
    return previous !== undefined && index >= previous ? index + 1 : index;
  }
  const roll = random();
  const first = seat(regular);
  const second = seat(
    roll < 0.5 ? regular : roll < 0.9 ? special : rare,
    first.id,
  );
  const swap = random() < 0.5;
  return {
    left: swap ? second : first,
    right: swap ? first : second,
    paint: choose(liveries.length, last?.paint),
    coat: choose(coats.length, last?.coat),
  };
}

function validRider(value: unknown): value is Rider {
  if (!value || typeof value !== "object") return false;
  const { id, look } = value as Rider;
  return (
    typeof id === "string" &&
    Object.hasOwn(roster, id) &&
    Number.isInteger(look) &&
    look >= 0 &&
    look <= roster[id]
  );
}
export function validTicket(value: unknown): value is Carriage {
  if (!value || typeof value !== "object") return false;
  const { left, right, paint, coat } = value as Carriage;
  return (
    validRider(left) &&
    validRider(right) &&
    left.id !== right.id &&
    (rarity(left.id) === "regular" || rarity(right.id) === "regular") &&
    Number.isInteger(paint) &&
    paint >= 0 &&
    paint < liveries.length &&
    Number.isInteger(coat) &&
    coat >= 0 &&
    coat < coats.length
  );
}

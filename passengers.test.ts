import { expect, test } from "bun:test";
import {
  board,
  coats,
  liveries,
  ticketBook,
  type Carriage,
} from "./src/carriage";
import { cast, portraits, type Passenger } from "./src/passengers/catalogue";
import { chooseLook, rare, regular, special, rarity } from "./src/boarding";
import { celebrations, costume } from "./src/passengers/calendar";
import { finish } from "./src/passengers/render";
import { randomFrom } from "./src/ink";
import { trainTrip } from "./src/train-trip";

const local = (year: number, month: number, day: number, hour = 12) =>
  new Date(year, month - 1, day, hour);
const guests = (...args: Parameters<typeof local>) =>
  [...celebrations(local(...args))].sort();
test("the full reviewed catalogue is reachable and partitioned into 15/10/5", () => {
  expect([regular.length, special.length, rare.length]).toEqual([15, 10, 5]);
  expect(new Set([...regular, ...special, ...rare])).toEqual(
    new Set(cast.map((p) => p.id)),
  );
  expect(cast).toHaveLength(30);
  const designs = cast.flatMap((p) => [p.name, ...p.variants, p.festive]);
  expect(designs).toHaveLength(160);
  expect(new Set(designs).size).toBe(160);
  expect(portraits.kappa.variants[2]).toBe("Kappa dorado");
  for (const p of cast) {
    const counts = [0, 0, 0, 0, 0];
    for (let i = 0; i < 200; i++) counts[chooseLook(p.id, i / 200)]++;
    expect(counts).toEqual(
      p.variants.length === 4 ? [130, 25, 18, 2, 25] : [130, 50, 18, 2, 0],
    );
  }
});

test("every new carriage has two distinct guests, no repeats and a fair side", () => {
  const rand = randomFrom(687);
  let last: Carriage | undefined;
  let repeated = 0,
    invalid = 0;
  let leftSpecial = 0;
  const pairs = { regular: 0, special: 0, rare: 0 };
  const seen = new Map<Passenger, number>();
  const looks = [0, 0, 0, 0, 0];
  const n = 100000;
  for (let i = 0; i < n; i++) {
    const car = board(last, rand);
    const a = rarity(car.left.id),
      b = rarity(car.right.id);
    if (a !== "regular" && b !== "regular") invalid++;
    if (a !== "regular") leftSpecial++;
    pairs[a === "regular" ? b : a]++;
    if (
      car.paint === last?.paint ||
      car.coat === last?.coat ||
      car.left.id === car.right.id
    )
      repeated++;
    for (const r of [car.left, car.right]) {
      if (r.id === last?.left.id || r.id === last?.right.id) repeated++;
      if (r.look > portraits[r.id].variants.length) invalid++;
      seen.set(r.id, (seen.get(r.id) || 0) + 1);
      looks[r.look]++;
    }
    last = car;
  }
  expect(repeated + invalid).toBe(0);
  expect(leftSpecial / n).toBeCloseTo(0.25, 2);
  expect(pairs.regular / n).toBeCloseTo(0.5, 2);
  expect(pairs.special / n).toBeCloseTo(0.4, 2);
  expect(pairs.rare / n).toBeCloseTo(0.1, 2);
  for (const { id } of cast) {
    const share =
      rarity(id) === "regular" ? 0.1 : rarity(id) === "special" ? 0.04 : 0.02;
    expect((seen.get(id) || 0) / n).toBeCloseTo(share, 2);
  }
  expect(looks[0] / (2 * n)).toBeCloseTo(0.65, 2);
  expect((looks[1] + looks[4]) / (2 * n)).toBeCloseTo(0.25, 2);
  expect(looks[2] / (2 * n)).toBeCloseTo(0.09, 2);
  expect(looks[3] / (2 * n)).toBeCloseTo(0.01, 2);
});
test("rare and secret rolls stay independent on Christmas Day", () => {
  const rolls = [0.9, 0, 0.65, 0, 0.99, 0.7, 0, 0];
  const train = board(undefined, () => rolls.shift()!);
  expect(train.right).toEqual({ id: "kappa", look: 3 });
  expect(costume(train.right, celebrations(local(2026, 12, 25)))).toBe(3);
  expect(finish(train.right, 3)).toBe("secret");
  expect(finish({ id: "kappa", look: 0 }, 0)).toBe("rare");
  expect(finish({ id: "daruma", look: 0 }, 0)).toBe("special");
  expect(finish({ id: "fox", look: 2 }, 2)).toBe("special");
  expect(finish({ id: "fox", look: 0 }, 0)).toBe("regular");
  expect((0.1 / rare.length) * 0.01).toBeCloseTo(1 / 5000, 10);
});
test("a ticket survives A → B → A, a direct repeat, remount and page reload", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
  };
  const book = ticketBook(storage);
  const random = randomFrom(133);
  const scene = trainTrip(random, book);
  const frame = () =>
    scene.frame(3000, 100000, 400, 222, false, true, true).car!;
  scene.arrive("A");
  const first = frame();
  scene.begin(100);
  scene.arrive("B");
  const other = frame();
  expect(other).not.toEqual(first);
  scene.begin(150);
  scene.arrive("A");
  expect(frame()).toBe(first);
  scene.begin(180);
  scene.arrive("A");
  expect(frame()).toBe(first);
  expect(book("A")).toBe(first);
  expect(data.size).toBe(2);
  const replay = ticketBook(storage);
  expect(
    replay("A", undefined, () => {
      throw Error("Unexpected redraw");
    }),
  ).toEqual(first);
  expect(replay("B")).toEqual(other);
  expect(ticketBook(undefined)("A", undefined, () => 0)).not.toEqual(first);
});
test("a shared draw overrides different local tickets and duplicate snapshots never replace the live car", () => {
  let writes = 0;
  const cache = new Map<string, string>();
  const storage = {
    getItem: (key: string) => cache.get(key) ?? null,
    setItem: (key: string, value: string) => {
      cache.set(key, value);
      writes++;
    },
  };
  const phone = ticketBook(storage),
    laptop = ticketBook(undefined);
  const scene = trainTrip(randomFrom(101), phone);
  scene.arrive("A");
  const frame = () => scene.frame(24000, 140000, 400, 250, false, true, true);
  const local = frame();
  expect(laptop("A", undefined, randomFrom(115))).not.toEqual(local.car);
  const shared = board(local.car!, randomFrom(313));
  const chosen = phone.accept("A", shared)!;
  scene.adopt(chosen);
  const changed = frame();
  expect(changed.nose).toBe(local.nose);
  expect(changed.car).toBe(chosen);
  expect(laptop.accept("A", structuredClone(shared))).toEqual(chosen);
  for (let i = 0; i < 15; i++) {
    scene.adopt(phone.accept("A", structuredClone(shared))!);
    expect(frame().car).toBe(chosen);
  }
  expect(phone.accept("A", { ...shared, paint: 100 })).toBeUndefined();
  expect(phone.accept("B", undefined)).toBeUndefined();
  expect(phone("A")).toBe(chosen);
  expect(ticketBook(storage)("A")).toEqual(chosen);
  expect(writes).toBe(2);
  scene.begin(250);
  scene.arrive("A");
  expect(frame().car).toBe(chosen);
});

test("unavailable storage, corrupt tickets and injected event-only looks are safe", () => {
  const fail = () => {
    throw Error("private mode");
  };
  const memory = ticketBook({ getItem: fail, setItem: fail });
  expect(memory("A")).toBe(memory("A"));
  for (const bad of [
    "{",
    "null",
    JSON.stringify({
      left: { id: "kappa", look: 5 },
      right: { id: "frog", look: 1 },
      paint: 2,
      coat: 1,
    }),
    JSON.stringify({
      left: { id: "bee", look: 2 },
      right: { id: "bee", look: 1 },
      paint: 2,
      coat: 1,
    }),
  ]) {
    const cast = ticketBook({ getItem: () => bad, setItem: () => {} })(
      "B",
      undefined,
      () => 0,
    );
    expect(cast).toEqual(board(undefined, () => 0));
    expect(cast.paint).toBeLessThan(liveries.length);
    expect(cast.coat).toBeLessThan(coats.length);
  }
});
test("all 30 calendar variants have bounded, multi-day local windows", () => {
  const dates = new Map<Passenger, number>();
  for (
    let day = new Date(2026, 0, 1, 12);
    day.getFullYear() === 2026;
    day.setDate(day.getDate() + 1)
  ) {
    const active = celebrations(day);
    for (const { id } of cast) {
      if (active.has(id)) dates.set(id, (dates.get(id) || 0) + 1);
      for (const look of [0, 1, 2, 3, 4] as const) {
        const value = costume({ id, look }, active);
        if ((look === 1 || look === 4) && active.has(id)) {
          if (value !== 5) throw Error("Missing holiday outfit for " + id);
        } else if (value !== look)
          throw Error("Unexpected holiday outfit for " + id);
      }
    }
  }
  expect(dates.size).toBe(30);
  expect(Math.min(...dates.values())).toBeGreaterThanOrEqual(2);
  expect(Math.max(...dates.values())).toBeLessThanOrEqual(16);
});
test("Christmas and Halloween respect local midnight, overlap and expire on replay", () => {
  const ticket = { id: "kappa", look: 4 } as const;
  for (const [month, day, hour, want] of [
    [12, 19, 23, 4],
    [12, 20, 0, 5],
    [12, 26, 23, 5],
    [12, 27, 0, 4],
    [7, 20, 12, 4],
  ]) {
    const look = costume(ticket, celebrations(local(2026, month, day, hour)));
    expect(look).toBe(want);
  }
  expect(guests(2026, 12, 25)).toEqual([
    "deer",
    "kappa",
    "penguin",
    "seal",
    "sheep",
  ]);
  expect(guests(2026, 10, 24, 23)).toEqual([]);
  expect(guests(2026, 10, 25, 0)).toEqual([
    "bat",
    "fox",
    "ghost",
    "hedgehog",
    "tengu",
  ]);
  expect(guests(2026, 10, 31, 23)).toEqual([
    "bat",
    "fox",
    "ghost",
    "hedgehog",
    "squirrel",
    "tengu",
  ]);
  expect(guests(2026, 11, 1, 0)).toEqual(["squirrel"]);
  expect(guests(2026, 11, 2, 0)).toEqual([]);
  expect(guests(2027, 4, 22)).toContain("dragon");
  expect(guests(2027, 4, 24)).toContain("dragon");
  expect(guests(2027, 4, 25)).not.toContain("dragon");
  expect(guests(2027, 1, 1)).toEqual(["daruma"]);
});
test("moving feasts follow each year, even across DST and month boundaries", () => {
  for (const [year, month, day] of [
    [2024, 3, 31],
    [2025, 4, 20],
    [2026, 4, 5],
    [2027, 3, 28],
    [2028, 4, 16],
    [2038, 4, 25],
  ]) {
    for (const delta of [-3, -2, -1, 0, 1, 2]) {
      expect(guests(year, month, day + delta).includes("rabbit")).toBe(
        delta >= -2 && delta <= 1,
      );
    }
  }
  for (const [year, day] of [
    [2026, 20],
    [2027, 19],
    [2028, 17],
    [2030, 15],
  ]) {
    expect(guests(year, 7, day - 3)).not.toContain("octopus");
    expect(guests(year, 7, day - 2)).toContain("octopus");
    expect(guests(year, 7, day)).toContain("octopus");
    expect(guests(year, 7, day + 1)).not.toContain("octopus");
  }
  for (const [year, month, day] of [
    [2026, 9, 25],
    [2027, 9, 15],
    [2028, 10, 3],
    [2031, 10, 1],
  ]) {
    for (const delta of [-2, -1, 0, 1, 2])
      expect(guests(year, month, day + delta).includes("tanuki")).toBe(
        Math.abs(delta) <= 1,
      );
  }
});

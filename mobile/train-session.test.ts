import { expect, test } from "bun:test";
import { board, validTicket, type Carriage } from "./src/boarding";
import { randomFrom } from "./src/ink";
import { trainSession } from "./train-session";

const hour = 3_600_000;
const key = "train-session:v1";

function memory() {
  const data = new Map<string, unknown>();
  const io = { reads: 0, writes: 0 };
  const store = {
    get<T>(key: string) {
      io.reads++;
      return structuredClone(data.get(key)) as T | undefined;
    },
    put<T>(key: string, value: T) {
      io.writes++;
      data.set(key, structuredClone(value));
    },
    delete: (key: string) => data.delete(key),
  };
  return { data, io, store };
}

function expectFresh(next: Carriage, last: Carriage) {
  const riders = [last.left.id, last.right.id];
  expect(riders).not.toContain(next.left.id);
  expect(riders).not.toContain(next.right.id);
  expect(next.paint).not.toBe(last.paint);
  expect(next.coat).not.toBe(last.coat);
}

test("playback samples refresh activity in memory, even on a long track", () => {
  const { io, store } = memory();
  const session = trainSession(store, randomFrom(123));
  expect(io).toEqual({ reads: 0, writes: 0 });
  const first = session.forTrack("a", 0);
  const long = session.forTrack("b", 100);
  for (let ms = 1_000; ms <= 3 * hour; ms += 1_000)
    if (session.forTrack("b", ms) !== long) throw Error("Active draw changed");
  expect(io).toEqual({ reads: 1, writes: 2 });
  expect(session.forTrack("a", 3 * hour + 50)).toBe(first);
});

test("the next device restores the actual draw and excludes the last replay", () => {
  const { data, io, store } = memory();
  const original = trainSession(store, randomFrom(101));
  const a = original.forTrack("a", 1);
  const b = original.forTrack("b", 2);
  expectFresh(b, a);
  expect(original.forTrack("a", 3)).toBe(a);
  expect([...data]).toEqual([
    [
      key,
      {
        at: 3,
        tickets: [
          ["b", b],
          ["a", a],
        ],
      },
    ],
  ]);
  const restored = trainSession(store, () => {
    throw Error("Existing track was redrawn");
  });
  expect(restored.forTrack("a", 4)).toEqual(a);
  expect(io).toEqual({ reads: 2, writes: 3 });
  expect(restored.forTrack("b", 5)).toEqual(b);
  const afterReplay = trainSession(store, randomFrom(42));
  const c = afterReplay.forTrack("c", 6);
  expect(c).toEqual(board(b, randomFrom(42)));
  expectFresh(c, b);
});

test("a long pause keeps the current draw across restarts and retires other tracks", () => {
  const { io, store } = memory();
  const session = trainSession(store, randomFrom(901));
  session.forTrack("a", 1);
  const current = session.forTrack("b", 2);
  const resumed = trainSession(store, randomFrom(654));
  const now = 2 * hour + 2;
  expect(resumed.forTrack("b", now)).toEqual(current);
  expect(resumed.forTrack("b", now + 1)).toEqual(current);
  expect(io).toEqual({ reads: 2, writes: 3 });
  expect(resumed.forTrack("a", now + 2)).toEqual(
    board(current, randomFrom(654)),
  );
});

test("switching at the idle deadline redraws a previously heard song", () => {
  const { store } = memory();
  const session = trainSession(store, randomFrom(41));
  const old = session.forTrack("a", 0);
  const current = session.forTrack("b", 10);
  const fresh = session.forTrack("a", 10 + 2 * hour);
  expect(fresh).not.toBe(old);
  expectFresh(fresh, current);
});

test("the 128 most recent tracks survive, moving replays to the back", () => {
  const { store, data } = memory();
  const session = trainSession(store, randomFrom(800));
  const first = session.forTrack("0", 0);
  for (let i = 1; i < 128; i++) session.forTrack(String(i), i);
  expect(session.forTrack("0", 128)).toBe(first);
  const last = session.forTrack("128", 129);
  const saved = data.get(key) as { tickets: [string, Carriage][] };
  expect(saved.tickets).toHaveLength(128);
  expect(saved.tickets[0][0]).toBe("2");
  expect(saved.tickets.at(-2)).toEqual(["0", first]);
  const restored = trainSession(store, randomFrom(900));
  expect(restored.forTrack("1", 130)).toEqual(board(last, randomFrom(900)));
  expect(restored.forTrack("0", 131)).toEqual(first);
});

test("invalid stored outfits are ignored without losing valid draws", () => {
  const { store } = memory();
  const car = board(undefined, randomFrom(21));
  store.put(key, {
    at: 1,
    tickets: [
      ["a", car],
      ["b", { ...car, left: { ...car.left, look: 5 } }],
      null,
    ],
  });
  const restored = trainSession(store, randomFrom(45));
  const fresh = restored.forTrack("b", 2);
  expect(validTicket(fresh)).toBe(true);
  expectFresh(fresh, car);
  expect(restored.forTrack("a", 3)).toEqual(car);
});

test("clearing the session discards persisted and in-memory draws only", () => {
  const { data, store } = memory();
  const session = trainSession(store, randomFrom(651));
  data.set("other", 123);
  const before = session.forTrack("a", 1);
  session.clear();
  expect([...data]).toEqual([["other", 123]]);
  expect(session.forTrack("a", 2)).not.toBe(before);
  trainSession(store).clear();
  expect([...data]).toEqual([["other", 123]]);
});

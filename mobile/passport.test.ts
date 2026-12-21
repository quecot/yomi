import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { Window } from "happy-dom";
import { boardingHistory, createPassport, stampPassport } from "./passport-ledger";
import { cast } from "./src/passengers/catalogue";
import { celebrations } from "./src/passengers/calendar";
import { passengerWatch, type Arrival } from "./src/passengers/encounter";
import {
  keyOf,
  passportRequest,
  passportWire,
  validEncounter,
  type Encounter,
  type PassportRequest,
} from "./src/passport-state";
import { passportSync } from "./src/passport-sync";
import { ticketDetails } from "./src/passport-ticket";
import { trainTrip, type TrainFrame } from "./src/train-trip";

const first: Encounter = {
  id: "kappa",
  look: 5,
  at: Date.UTC(2026, 11, 19, 23, 34),
  zone: -60,
  side: "left",
  season: "winter",
  track: "A".repeat(22),
  title: "上を向いて歩こう",
  artist: "坂本九",
};
const second: Encounter = { ...first, id: "cat", look: 0, side: "right" };

function ledger(legacy?: Encounter) {
  const db = new Database(":memory:");
  if (legacy) {
    db.run("CREATE TABLE passport(slot TEXT PRIMARY KEY, seen INTEGER NOT NULL, ticket TEXT NOT NULL, revision INTEGER NOT NULL)");
    db.run("INSERT INTO passport VALUES (?, ?, ?, 1)", [keyOf(legacy), legacy.at, JSON.stringify(legacy)]);
  }
  const sql = {
    exec(query: string, ...params: (string | number)[]) {
      const rows = db.query(query).all(...params);
      return { toArray: () => rows, one: () => rows[0] };
    },
  } as unknown as SqlStorage;
  createPassport(sql);
  return {
    update: (request: PassportRequest, edition?: number) =>
      stampPassport(sql, request, edition),
    init: (edition?: number) => createPassport(sql, edition),
    history: (edition?: number) => boardingHistory(sql, edition),
    close: () => db.close(),
  };
}

test("the Worker whitelist covers every actual design, rejecting invalid slots and unbounded payloads", () => {
  const items = cast.flatMap((p) =>
    [0, ...p.variants.map((_, i) => i + 1), 5].map((look) => ({
      ...first,
      id: p.id,
      look,
    })),
  );
  expect(new Set(items.map(keyOf)).size).toBe(160);
  for (const item of items) expect(validEncounter(item)).toBe(true);
  expect(passportRequest({ since: 0, entries: [first, second] })).toBe(true);
  expect(passportRequest({ since: -1, entries: [] })).toBe(false);
  expect(passportRequest({ since: 0, entries: items.slice(0, 9) })).toBe(false);
  expect(passportRequest({ since: 0, entries: [first, first] })).toBe(false);
  for (const item of items)
    expect(passportRequest({ since: 1, entries: [], read: [keyOf(item)] })).toBeTrue();
  for (const read of [null, {}, "cat:0", ["cat:0", "cat:0"], ["frog:4"],
    ["cat:00"], ["cat:-0"], ["cat:0:"], ["kappa:-1"], ["__proto__:0"],
    [123], [null], items.slice(0, 9).map(keyOf)])
    expect(passportRequest({ since: 1, entries: [], read })).toBeFalse();
  for (const value of [
    null,
    {},
    [],
    ...[
      { id: "__proto__" },
      { id: "frog", look: 4 },
      { look: -1 },
      { look: 3.5 },
      { look: 6 },
      { at: NaN },
      { track: "bad" },
      { zone: 3000 },
      { side: "back" },
      { paint: -1 },
      { paint: 2.5 },
      { paint: 10 },
      { paint: "0" },
      { paint: null },
      { title: "" },
      { artist: "a".repeat(257) },
      { extra: true },
      { season: "cold" },
    ].map((change) => ({ ...first, ...change })),
  ]) {
    expect(validEncounter(value)).toBe(false);
  }
});

test("a design keeps the first carriage colour and old clients can read the same collection", () => {
  const db = ledger();
  try {
    const original = { ...first, paint: 0 };
    expect(passportRequest({ since: 0, entries: [original, second] })).toBeTrue();
    db.update({ since: 0, entries: [original, second] });
    const next = { ...first, paint: 9, at: first.at + 8000 };
    expect(db.update({ since: 1, entries: [next] }).changed).toHaveLength(0);
    const { delta } = db.update({ since: 0, entries: [] });
    const wire = passportWire(delta);
    expect(wire.entries).toContainEqual(first);
    expect(wire.entries).toContainEqual(second);
    expect(wire.paints).toEqual({ "kappa:5": 0 });
    expect(delta.entries).toContainEqual(original);
  } finally {
    db.close();
  }
});

test("the train sees only the outfit, time and zone of this passport edition", () => {
  const db = ledger();
  try {
    db.update({ since: 0, entries: [first] });
    db.init(1);
    expect(db.history(1)).toEqual([]);
    db.update({ edition: 1, since: 0, entries: [second] }, 1);
    expect(db.history(1)).toEqual([
      { id: second.id, look: second.look, at: second.at, zone: second.zone },
    ]);
    expect(db.history()).toEqual([
      { id: first.id, look: first.look, at: first.at, zone: first.zone },
    ]);
  } finally {
    db.close();
  }
});

test("a new passport edition starts empty and isolates the old tickets across restarts", () => {
  const db = ledger();
  try {
    const old = { ...first, paint: 0 };
    const current = { ...first, at: first.at + 10000, paint: 9, title: "New trip" };
    const original = db.update({ since: 0, entries: [old] }).delta;
    expect(original).toEqual({ version: 1, entries: [old], unread: [keyOf(old)] });

    db.init(1);
    const read = () => db.update({ edition: 1, since: 0, entries: [] }, 1).delta;
    expect(read()).toEqual({ edition: 1, version: 0, entries: [], unread: [] });
    const saved = db.update({ edition: 1, since: 0, entries: [current] }, 1);
    expect(saved.changed).toEqual([current]);
    expect(saved.delta).toEqual({ edition: 1, version: 1, entries: [current], unread: [keyOf(current)] });

    db.init(1);
    // An earlier sighting would replace the new ticket within one edition.
    expect(() => db.update({ since: 0, entries: [old] }, 1)).toThrow("Stale passport");
    expect(() => db.update({ edition: 0, since: 1, entries: [old] }, 1)).toThrow(
      "Stale passport",
    );
    db.init();
    db.init(1);
    expect(read()).toEqual(saved.delta);
    expect(passportWire(read()).paints).toEqual({ "kappa:5": 9 });
    expect(db.update({ since: 0, entries: [] }).delta).toEqual(original);
  } finally {
    db.close();
  }
});

test("an upgrade preserves old tickets as read and only new designs get dots", () => {
  const db = ledger(first);
  try {
    const before = db.update({ since: 0, entries: [] }).delta;
    expect(before).toEqual({ version: 1, entries: [first], unread: [] });
    const variant = { ...first, look: 3 };
    const pair = db.update({ since: 1, entries: [variant, second] });
    expect(passportWire(pair.delta).unread?.sort()).toEqual(["cat:0", "kappa:3"]);
    db.init();
    const read = db.update({ since: 2, entries: [], read: ["kappa:3"] });
    expect(read.changed).toHaveLength(0);
    expect(read.readChanged).toBeTrue();
    expect(read.delta).toEqual({ version: 3, entries: [], unread: ["cat:0"] });
    const retry = db.update({ since: 3, entries: [], read: ["kappa:3", "owl:0"] });
    expect(retry.readChanged).toBeFalse();
    expect(retry.delta).toEqual(read.delta);
    const earlier = { ...variant, at: first.at - 5000 };
    const offline = db.update({ since: 1, entries: [earlier] });
    expect(offline.delta.unread).toEqual(["cat:0"]);
    expect(offline.delta.entries).toContainEqual(earlier);
    db.init();
    const newest = db.update({ since: 4, entries: [{ ...first, look: 2 }], read: ["kappa:2"] });
    expect(newest.delta.unread).toEqual(["cat:0"]);
    expect(db.update({ since: 0, entries: [] }).delta.unread).toEqual(["cat:0"]);
  } finally { db.close(); }
});

test("SQLite keeps the first trip per costume, even after reinitialization or an out-of-order offline upload", () => {
  const db = ledger();
  try {
    const later = { ...first, title: "Different song", at: first.at + 100000 };
    const start = db.update({ since: 0, entries: [later, second] });
    expect(start.delta.version).toBe(1);
    expect(start.changed).toHaveLength(2);
    expect(db.update({ since: 1, entries: [later] }).changed).toHaveLength(0);
    const early = db.update({ since: 0, entries: [first] });
    expect(early.delta.version).toBe(2);
    expect(early.changed).toEqual([first]);
    expect(early.delta.entries).toContainEqual(second);
    db.init();
    expect(db.update({ since: 1, entries: [] }).delta.entries).toEqual([first]);
    expect(db.update({ since: 2, entries: [] }).delta.entries).toEqual([]);
    expect(db.update({ since: 2, entries: [later] }).delta.entries).toEqual([
      first,
    ]);
    expect(
      db.update({ since: 2, entries: [{ ...first, title: "Tie" }] }).changed,
    ).toEqual([]);
    const regular = { ...first, look: 1, at: first.at + 800000000 };
    db.update({ since: 2, entries: [regular] });
    const tickets = db.update({ since: 0, entries: [] }).delta.entries;
    expect(tickets).toHaveLength(3);
    expect(tickets).toContainEqual(first);
    expect(tickets).toContainEqual(regular);
  } finally {
    db.close();
  }
});

test("only the train that is fully on screen during playback stamps a ticket, including reduced motion", () => {
  const car = {
    left: { id: "kappa", look: 4 },
    right: { id: "cat", look: 0 },
    paint: 1,
    coat: 1,
  } as const;
  const frame: TrainFrame = {
    car,
    nose: 250,
    distance: 0,
    t: 12,
    time: 12,
    duration: 120,
    lean: 0,
  };
  const arrivals: Arrival[] = [];
  const watch = passengerWatch((e) => {
    arrivals.push(e);
    return 3;
  });
  const active = celebrations(new Date(2026, 11, 20));
  const tick = (
    ms: number,
    visible = true,
    nose = 250,
    still = false,
    festive = true,
  ) =>
    watch(
      first.track,
      { ...frame, nose },
      400,
      festive ? active : new Set(),
      "spring",
      ms,
      first.at + ms,
      visible,
      still,
    );
  for (let t = 0; t < 1200; t += 100) tick(t, true, 95);
  for (let t = 1200; t < 2500; t += 100) tick(t, false);
  tick(2600);
  tick(3000);
  tick(3800);
  tick(4100);
  tick(4400);
  expect(arrivals).toHaveLength(0);
  expect(tick(4700)?.sides).toBe(3);
  expect(arrivals[0].riders).toEqual([
    { side: "left", id: "kappa", look: 5 },
    { side: "right", id: "cat", look: 0 },
  ]);
  expect(arrivals[0].season).toBe("spring");
  expect(arrivals[0].paint).toBe(car.paint);
  expect(tick(5000)?.progress).toBeGreaterThan(0);
  for (let t = 5100; t < 7400; t += 100) tick(t);
  expect(tick(7480)).toBeUndefined();
  expect(arrivals).toHaveLength(1);
  for (let t = 7500; t < 9000; t += 100)
    expect(tick(t, true, 250, true, false)).toBeUndefined();
  expect(arrivals).toHaveLength(2);
  expect(arrivals[1].riders[0].look).toBe(4);
  const trip = trainTrip();
  trip.arrive("old");
  const old = trip.frame(50000, 120000, 400, 0, false, true);
  expect(trip.aboard(old.car)).toBeTrue();
  trip.begin(1);
  trip.arrive("new");
  const exit = trip.frame(0, 120000, 400, 5, false, true);
  expect(exit.car).toBe(old.car);
  expect(trip.aboard(exit.car)).toBeFalse();
});

test("souvenirs keep the original local day, motif and station after a timezone or calendar change", () => {
  const info = ticketDetails(first);
  expect(info.date).toBe("20.12.26");
  expect(info.iso).toBe("2026-12-20");
  expect(info).toEqual(ticketDetails(JSON.parse(JSON.stringify(first))));
  expect(ticketDetails(second).station).toBe(info.station);
  expect(ticketDetails({ ...first, zone: 480 }).date).toBe("19.12.26");
  expect(info.motif).toBe("christmas");
  expect(ticketDetails({ ...first, look: 3 }).motif).toBe("secret");
  expect(ticketDetails({ ...first, id: "bat" }).motif).toBe("spooky");
  expect(ticketDetails({ ...first, look: 1, season: "autumn" }).motif).toBe(
    "autumn",
  );
});

test("two devices reconcile missed messages, a lost ack and an offline first sighting after reload", async () => {
  const win = new Window();
  const saved = ["window", "document"].map((k) =>
    Object.getOwnPropertyDescriptor(globalThis, k),
  );
  const db = ledger();
  try {
    Object.defineProperty(globalThis, "window", {
      value: win,
      configurable: true,
    });
    Object.defineProperty(globalThis, "document", {
      value: win.document,
      configurable: true,
    });
    const snapshots: any[] = [];
    let offline = false,
      lose = false;
    async function send(request: PassportRequest) {
      if (offline) throw Error("offline");
      const result = db.update(request);
      if (result.changed.length)
        snapshots.push(passportWire({
          version: result.delta.version,
          entries: result.changed,
        }));
      if (lose) throw Error("ack lost");
      return passportWire(result.delta);
    }
    const create = (storage: any) => passportSync(storage, send, () => {});
    const phone = create(win.localStorage),
      mac = create(win.sessionStorage);
    phone.resume();
    mac.resume();
    await Bun.sleep(1);
    expect(phone.discover([first, second])).toBe(3);
    await Bun.sleep(1);
    mac.receive(snapshots[0]);
    expect(mac.tickets.size).toBe(2);
    expect(mac.discover([first])).toBe(0);
    expect(win.localStorage.length).toBe(0);
    offline = true;
    const third = { ...first, id: "owl" as const, look: 0, paint: 8 };
    phone.discover([third]);
    await Bun.sleep(2);
    expect(phone.status()).toBe("waiting");
    expect(win.localStorage.length).toBe(1);
    offline = false;
    mac.discover([{ ...third, paint: 2, at: third.at + 9000 }]);
    await Bun.sleep(1);
    lose = true;
    const reopened = create(win.localStorage);
    reopened.resume();
    await Bun.sleep(1);
    expect(reopened.status()).toBe("waiting");
    lose = false;
    reopened.resume();
    await Bun.sleep(1);
    expect(reopened.status()).toBe("ready");
    expect(win.localStorage.length).toBe(0);
    mac.receive(snapshots[2]);
    expect(mac.tickets.get("owl:0")).toEqual(third);
    mac.discover([{ ...second, look: 1 }]);
    await Bun.sleep(1);
    mac.discover([{ ...second, look: 2 }]);
    await Bun.sleep(1);
    reopened.receive(snapshots[4]); // version 4 missed while tab was asleep
    await Bun.sleep(2);
    expect(reopened.tickets.size).toBe(5);
    expect(reopened.tickets.get("cat:1")).toBeTruthy();
    expect(reopened.tickets.get("owl:0")).toEqual(third);
    expect(reopened.tickets.get("kappa:5")).toEqual(first);
  } finally {
    db.close();
    ["window", "document"].forEach((k, i) =>
      saved[i]
        ? Object.defineProperty(globalThis, k, saved[i]!)
        : Reflect.deleteProperty(globalThis, k),
    );
    await win.happyDOM.close();
  }
});

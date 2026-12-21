import { expect, test } from "bun:test";
import {
  passportRequest,
  passportWire,
  type Encounter,
  type PassportDelta,
  type PassportRequest,
} from "./src/passport-state";
import { passportSync } from "./src/passport-sync";

const ticket: Encounter = {
  id: "cat",
  look: 0,
  at: 1_800_000_000_000,
  zone: 0,
  side: "left",
  season: "winter",
  track: "A".repeat(22),
  title: "First ride",
  artist: "Example",
};

// Separate instances share the queue but never trigger real retry timers.
async function withStorage(run: (storage: Storage) => Promise<void>) {
  const saved = ["window", "document"].map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
    clear: () => data.clear(),
  };
  try {
    Object.defineProperties(globalThis, {
      window: {
        value: {
          clearTimeout() {},
          setTimeout() {
            return 1;
          },
        },
        configurable: true,
      },
      document: { value: { hidden: false }, configurable: true },
    });
    await run(storage);
  } finally {
    ["window", "document"].forEach((key, i) =>
      saved[i]
        ? Object.defineProperty(globalThis, key, saved[i]!)
        : Reflect.deleteProperty(globalThis, key),
    );
  }
}

test("passport editions are optional nonnegative safe integers", () => {
  const request = { since: 0, entries: [ticket] };
  expect(passportRequest(request)).toBeTrue();
  for (const edition of [0, 1, Number.MAX_SAFE_INTEGER])
    expect(passportRequest({ ...request, edition })).toBeTrue();
  for (const edition of [-1, 0.5, NaN, Infinity, 2 ** 53, null, "1", true])
    expect(passportRequest({ ...request, edition })).toBeFalse();
});

test("wire messages preserve supplied editions and omit the field for legacy data", () => {
  const delta = { version: 1, entries: [ticket] };
  expect(Object.hasOwn(passportWire(delta), "edition")).toBeFalse();
  expect(passportWire({ ...delta, edition: 0 })).toEqual({
    ...delta,
    edition: 0,
  });
  expect(passportWire({ ...delta, entries: [], edition: 5 })).toEqual({
    version: 1,
    entries: [],
    edition: 5,
  });
  const painted = { version: 1, entries: [{ ...ticket, paint: 0 }] };
  expect(Object.hasOwn(passportWire(painted), "edition")).toBeFalse();
  expect(passportWire({ ...painted, edition: 3 })).toEqual({
    ...delta,
    edition: 3,
    paints: { "cat:0": 0 },
  });
});

test("a reset never uploads or deletes tickets belonging to older offline queues", async () => {
  await withStorage(async (storage) => {
    const offline = async () => {
      throw Error("offline");
    };
    const legacy = passportSync(storage, offline, () => {});
    const previous = passportSync(storage, offline, () => {}, 1);
    legacy.discover([ticket]);
    previous.discover([{ ...ticket, title: "Previous" }]);
    await Promise.resolve();
    expect(storage.length).toBe(2);
    const sent: PassportRequest[] = [];
    const sync = passportSync(
      storage,
      async (request) => {
        sent.push(request);
        return { edition: 11, version: 1, entries: request.entries };
      },
      () => {},
      11,
    );
    sync.resume();
    await Promise.resolve();
    expect(sent[0]).toEqual({ since: 0, entries: [], edition: 11 });
    expect(sync.tickets.size).toBe(0);
    const current = { ...ticket, title: "New", paint: 2 };
    expect(sync.discover([current])).toBe(1);
    await Promise.resolve();
    expect(sent[1]).toEqual({ since: 1, entries: [current], edition: 11 });
    expect(storage.length).toBe(2);
    expect(sync.tickets.get("cat:0")).toEqual(current);
    const reopened = passportSync(
      storage,
      async (request) => {
        sent.push(request);
        return { version: 1, entries: request.entries };
      },
      () => {},
      0,
    );
    reopened.resume();
    await Promise.resolve();
    expect(sent[2]).toEqual({ since: 0, entries: [ticket] });
    expect(Object.hasOwn(sent[2], "edition")).toBeFalse();
    expect(storage.length).toBe(1);
    expect(reopened.status()).toBe("ready");
  });
});

test("a foreign acknowledgement cannot clear a pending discovery or advance its version", async () => {
  await withStorage(async (storage) => {
    const sent: PassportRequest[] = [];
    let reply: PassportDelta = { version: 50, entries: [ticket], edition: 1 };
    const exchange = async (request: PassportRequest) => {
      sent.push(request);
      return reply;
    };
    const phone = passportSync(storage, exchange, () => {}, 2);
    phone.discover([ticket]);
    await Promise.resolve();
    expect(phone.status()).toBe("waiting");
    expect(storage.length).toBe(1);
    reply = { version: 60, entries: [ticket] };
    const reopened = passportSync(storage, exchange, () => {}, 2);
    reopened.resume();
    await Promise.resolve();
    expect(reopened.status()).toBe("waiting");
    expect(storage.length).toBe(1);
    reply = { edition: 2, version: 1, entries: [ticket] };
    reopened.resume();
    await Promise.resolve();
    expect(reopened.status()).toBe("ready");
    expect(storage.length).toBe(0);
    expect(sent).toHaveLength(3);
    for (const request of sent)
      expect(request).toEqual({ edition: 2, since: 0, entries: [ticket] });
  });
});

test("pushes cannot cross editions in either direction", async () => {
  await withStorage(async (storage) => {
    const send = async () => ({ version: 0, entries: [] });
    const legacy = passportSync(storage, send, () => {});
    const current = passportSync(storage, send, () => {}, 2);
    const payload = { version: 1, entries: [ticket] };
    for (const edition of [undefined, 0, 1, 3, -1, NaN, 2 ** 53, "2", null])
      current.receive({ ...payload, edition } as PassportDelta);
    expect(current.tickets.size).toBe(0);
    legacy.receive({ ...payload, edition: 2 });
    expect(legacy.tickets.size).toBe(0);
    legacy.receive(payload);
    current.receive({ ...payload, edition: 2 });
    expect(legacy.tickets.get("cat:0")).toEqual(ticket);
    expect(current.tickets.get("cat:0")).toEqual(ticket);
    expect(() => passportSync(storage, send, () => {}, -1)).toThrow(RangeError);
  });
});

test("a read beats the discovery acknowledgement, even across a reload without a connection", async () => {
  await withStorage(async storage => {
    const delivery = Promise.withResolvers<PassportDelta>();
    const key = "cat:0";
    const requests: PassportRequest[] = [];
    const phone = passportSync(storage, async request => {
      if (!request.entries.length && !request.read)
        return { version: 0, entries: [], unread: [] };
      requests.push(request);
      if (request.entries.length) return delivery.promise;
      throw Error("offline");
    }, () => {});
    phone.resume();
    await Bun.sleep(1);
    phone.discover([ticket]);
    expect(phone.unread.has(key)).toBeTrue();
    expect(phone.markRead("cat:1")).toBeFalse();
    expect(phone.markRead(key)).toBeTrue();
    expect(phone.markRead(key)).toBeFalse();
    const issued = { version: 1, entries: [ticket], unread: [key] };
    phone.receive(issued);
    expect(phone.unread.size).toBe(0);
    delivery.resolve(issued);
    await Bun.sleep(1);
    expect(requests[1].read).toEqual([key]);
    expect(phone.unread.size).toBe(0);
    expect(storage.length).toBe(1);
    const reopened = passportSync(storage, async request => {
      requests.push(request);
      return { version: 2, entries: [ticket], unread: [] };
    }, () => {});
    reopened.resume();
    await Bun.sleep(1);
    expect(requests.at(-1)).toEqual({ since: 0, entries: [], read: [key] });
    expect(storage.length).toBe(0);
    expect(reopened.tickets.size).toBe(1);
    expect(reopened.unread.size).toBe(0);
  });
});

test("older replies and an out-of-order live stream never restore an already read dot", async () => {
  await withStorage(async storage => {
    const initial = Promise.withResolvers<PassportDelta>();
    const additional = { ...ticket, look: 2 };
    const latest = { version: 3, entries: [ticket, additional], unread: ["cat:2"] };
    let count = 0;
    const observed: string[][] = [];
    const sync = passportSync(storage, async () => ++count === 1 ? initial.promise : latest,
      () => observed.push([...sync.unread]));
    sync.resume();
    sync.receive({ ...latest, entries: [additional] });
    initial.resolve({ version: 1, entries: [ticket], unread: ["cat:0"] });
    await Bun.sleep(1);
    expect(count).toBe(2);
    expect(sync.tickets.size).toBe(2);
    expect(observed.every(keys => !keys.includes("cat:0"))).toBeTrue();
    expect([...sync.unread]).toEqual(["cat:2"]);
    sync.receive({ version: 4, entries: [], unread: [] });
    sync.receive(latest);
    expect(sync.unread.size).toBe(0);
  });
});

test("an offline read stays in the same batch as its ticket before earlier queued reads", async () => {
  await withStorage(async storage => {
    const keys = ["frog:0", "frog:1", "frog:2", "frog:3", "bear:0", "bear:1", "bear:2", "bear:3"];
    for (const key of keys) storage.setItem("yomi:passport:read:" + key, "1");
    storage.setItem("yomi:passport:pending:cat:0", JSON.stringify(ticket));
    storage.setItem("yomi:passport:read:cat:0", "1");
    const requests: PassportRequest[] = [];
    const sync = passportSync(storage, async request => {
      requests.push(request);
      return { version: requests.length, entries: request.entries, unread: [] };
    }, () => {});
    sync.resume();
    await Bun.sleep(1);
    expect(requests.length).toBe(2);
    expect(requests[0].entries).toEqual([ticket]);
    expect(requests[0].read).toContain("cat:0");
    expect(requests.every(passportRequest)).toBeTrue();
    expect(sync.unread.size).toBe(0);
    expect(storage.length).toBe(0);
  });
});

test("offline tabs preserve the first encounter instead of replacing it with a later one", async () => {
  await withStorage(async storage => {
    const offline = async (request: PassportRequest) => {
      if (request.entries.length) throw Error("offline");
      return { version: 0, entries: [], unread: [] };
    };
    const one = passportSync(storage, offline, () => {});
    const two = passportSync(storage, offline, () => {});
    one.resume();
    two.resume();
    await Bun.sleep(1);
    one.discover([ticket]);
    one.markRead("cat:0");
    two.discover([{ ...ticket, title: "Later", at: ticket.at + 500 }]);
    await Bun.sleep(1);
    expect(two.tickets.get("cat:0")).toEqual(ticket);
    expect(two.unread.size).toBe(0);
    const sent: PassportRequest[] = [];
    const next = passportSync(storage, async request => {
      sent.push(request);
      return { version: 1, entries: request.entries, unread: [] };
    }, () => {});
    next.resume();
    await Bun.sleep(1);
    expect(sent[0]).toEqual({ since: 0, entries: [ticket], read: ["cat:0"] });
    expect(storage.length).toBe(0);
  });
});

test("a failed cold start keeps discoveries provisional but remembers an explicit read before reconnecting", async () => {
  await withStorage(async storage => {
    const pending = passportSync(storage, async () => { throw Error("offline"); }, () => {});
    const other = { ...ticket, look: 2, side: "right" as const };
    pending.resume();
    await Bun.sleep(1);
    pending.discover([ticket, other]);
    expect(pending.unread.size).toBe(0);
    expect(pending.markRead("cat:0")).toBeTrue();
    await Bun.sleep(1);
    const sent: PassportRequest[] = [];
    const reopened = passportSync(storage, async request => {
      sent.push(request);
      return { version: 1, entries: request.entries, unread: ["cat:2"] };
    }, () => {});
    reopened.resume();
    await Bun.sleep(1);
    expect(sent[0].read).toEqual(["cat:0"]);
    expect([...reopened.unread]).toEqual(["cat:2"]);
    expect(storage.length).toBe(0);
  });
});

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

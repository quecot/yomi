import { expect, test } from "bun:test";
import { lyricPreferenceSync } from "./src/lyric-preference-sync";
import {
  mergeLyricPreferences,
  type LyricPreferenceRequest,
  type LyricPreferences,
} from "./src/lyric-preferences";
import { profileKey } from "./src/profile";
import { memoryStorage, withGlobals } from "./test-helpers/globals";

const track = "x".repeat(22),
  other = "y".repeat(22);
const settle = () => Bun.sleep(0);
const store = memoryStorage;

function device(
  exchange: (request: LyricPreferenceRequest) => Promise<LyricPreferences>,
  storage = store(),
) {
  const messages: LyricPreferenceRequest[] = [];
  const updates: [string, LyricPreferences, LyricPreferences][] = [];
  let failures = 0;
  const sync = lyricPreferenceSync(
    storage,
    (request) => {
      messages.push(request);
      return exchange(request);
    },
    (...event) => updates.push(event),
    () => failures++,
  );
  return {
    ...sync,
    messages,
    updates,
    storage,
    get failures() {
      return failures;
    },
  };
}

test("two devices change independent fields, exchange resets and ignore old samples", async () => {
  let server: LyricPreferences = { version: 0 };
  const exchange = async (request: LyricPreferenceRequest) =>
    (server = mergeLyricPreferences(server, request));
  const a = device(exchange),
    b = device(exchange);
  a.edit(track, { choice: 456 });
  expect(a.messages).toEqual([{ target: track, edits: { choice: 456 } }]);
  await settle();
  expect(a.updates).toEqual([]);
  const first = server;
  b.edit(track, { offset: -200 });
  b.receive(track, first);
  expect(b.updates).toEqual([
    [
      track,
      { version: 1, offset: -200, choice: 456 },
      { version: 0, offset: -200 },
    ],
  ]);
  b.flush();
  await settle();
  expect(b.messages).toEqual([{ target: track, edits: { offset: -200 } }]);
  a.receive(track, server);
  expect(a.get(track)).toEqual({ version: 2, offset: -200, choice: 456 });
  expect(a.get(other)).toEqual({ version: 0 });
  a.edit(track, { choice: null, offset: 0 });
  await settle();
  b.receive(track, server);
  b.receive(track, first);
  expect(b.get(track)).toEqual({ version: 3, offset: 0, choice: null });
  expect(b.updates).toHaveLength(2);
  expect(a.updates).toHaveLength(1);
  expect(device(exchange, b.storage).get(track)).toEqual(server);
});

test("offset taps coalesce, a choice or flush bypasses the delay", async () => {
  let now = 0;
  let nextId = 0;
  const jobs = new Map<number, { at: number; run: () => void }>();
  const fakeSetTimeout = ((run: () => void, delay = 0) => {
    const id = ++nextId;
    jobs.set(id, { at: now + delay, run });
    return id;
  }) as unknown as typeof setTimeout;
  const fakeClearTimeout = ((id: number) => {
    jobs.delete(id);
  }) as unknown as typeof clearTimeout;
  const advance = async (ms: number) => {
    now += ms;
    for (const [id, job] of Array.from(jobs)) {
      if (job.at <= now) {
        jobs.delete(id);
        job.run();
      }
    }
    await settle();
  };
  await withGlobals(
    { setTimeout: fakeSetTimeout, clearTimeout: fakeClearTimeout },
    async () => {
      const d = device(async (request) =>
        mergeLyricPreferences({ version: 0 }, request),
      );
      for (const offset of [100, 200, 300]) d.edit(track, { offset });
      expect(d.get(track).offset).toBe(300);
      expect(d.messages).toHaveLength(0);
      await advance(299);
      expect(d.messages).toHaveLength(0);
      await advance(1);
      expect(d.messages).toEqual([{ target: track, edits: { offset: 300 } }]);
      d.edit(track, { offset: 400 });
      d.edit(track, { choice: 95 });
      expect(d.messages.at(-1)).toEqual({
        target: track,
        edits: { offset: 400, choice: 95 },
      });
      d.edit(other, { offset: 0 });
      d.flush();
      await settle();
      expect(d.messages.at(-1)).toEqual({
        target: other,
        edits: { offset: 0 },
      });
      expect(d.updates).toEqual([]);
      expect(d.messages).toHaveLength(3);
    },
  );
});

test("a late reply cannot roll back a socket update or clear subsequent edits", async () => {
  const replies: ((state: LyricPreferences) => void)[] = [];
  const d = device(() => new Promise((resolve) => replies.push(resolve)));
  d.edit(track, { offset: -100, choice: 7 });
  d.edit(track, { choice: 8 });
  d.edit(track, { choice: 7 });
  d.receive(track, { version: 2, choice: 19, offset: 300 });
  expect(d.messages).toHaveLength(1);
  expect(d.get(track)).toEqual({ version: 2, choice: 7, offset: -100 });
  replies[0]({ version: 1, choice: 7, offset: -100 });
  await settle();
  expect(d.messages[1]).toEqual({ target: track, edits: { choice: 7 } });
  expect(d.get(track)).toEqual({ version: 2, choice: 7, offset: 300 });
  replies[1]({ version: 3, choice: 7, offset: 300 });
  await settle();
  expect(d.updates).toEqual([
    [
      track,
      { version: 2, choice: 7, offset: 300 },
      { version: 2, choice: 7, offset: -100 },
    ],
  ]);
  d.resume();
  expect(d.messages).toHaveLength(2);
});

test("legacy data is imported once and explicit remote resets survive migration", async () => {
  const storage = store();
  for (const id of [track, other, "98765"]) {
    storage.setItem(profileKey("offset:" + id), "-300");
    storage.setItem(profileKey("version:" + id), "457");
  }
  const d = device(
    async (request) =>
      mergeLyricPreferences(
        request.target === track
          ? { version: 3, offset: 0, choice: null }
          : { version: 1, choice: 123 },
        request,
      ),
    storage,
  );
  expect(d.get(track)).toEqual({ version: 0, offset: -300, choice: 457 });
  d.resume();
  await settle();
  expect(d.messages).toHaveLength(2);
  for (const request of d.messages)
    expect(request).toEqual({
      target: request.target,
      imports: { offset: -300, choice: 457 },
    });
  expect(d.get(track)).toEqual({ version: 3, offset: 0, choice: null });
  expect(d.get(other)).toEqual({ version: 2, offset: -300, choice: 123 });
  expect(d.updates).toHaveLength(2);
  expect(storage.getItem(profileKey("offset:" + track))).toBeNull();
  expect(storage.getItem(profileKey("version:" + other))).toBeNull();
  expect(storage.getItem(profileKey("offset:98765"))).toBe("-300");
  d.edit("98765", { offset: 200 });
  expect(d.get("98765")).toEqual({ version: 0, choice: 457, offset: 200 });
  d.resume();
  expect(d.messages).toHaveLength(2);
  expect(storage.getItem(profileKey("lyric-prefs:98765"))).toBeNull();
});

test("an edit supersedes just its own legacy value before upload", async () => {
  const storage = store();
  storage.setItem(profileKey("offset:" + track), "300");
  storage.setItem(profileKey("version:" + track), "19");
  const d = device(
    async (request) => mergeLyricPreferences({ version: 0 }, request),
    storage,
  );
  d.edit(track, { choice: null });
  await settle();
  expect(d.messages).toEqual([
    { target: track, edits: { choice: null }, imports: { offset: 300 } },
  ]);
  expect(d.get(track)).toEqual({ version: 1, offset: 300, choice: null });
  expect(d.updates).toEqual([]);
});

test("failed or incomplete replies keep an offline edit across reload without retry loops", async () => {
  const d = device(async () => {
    throw Error("offline");
  });
  d.edit(track, { choice: 81 });
  await settle();
  d.receive(track, { version: 1, choice: null, offset: 200 });
  expect(d.get(track)).toEqual({ version: 1, choice: 81, offset: 200 });
  expect(d.messages).toHaveLength(1);
  expect(d.failures).toBe(1);
  let incomplete = true;
  const next = device(
    async (request) =>
      incomplete
        ? { version: 1, offset: 200 }
        : mergeLyricPreferences(
            { version: 1, choice: null, offset: 200 },
            request,
          ),
    d.storage,
  );
  next.resume();
  await settle();
  expect(next.failures).toBe(1);
  expect(next.messages).toHaveLength(1);
  incomplete = false;
  next.resume();
  await settle();
  next.flush();
  expect(next.messages).toHaveLength(2);
  expect(next.get(track)).toEqual({ version: 2, offset: 200, choice: 81 });
  expect(next.updates).toEqual([]);
});

test("empty samples do not record listening history and unchanged values cause no refresh", () => {
  const d = device(async () => {
    throw Error("unexpected send");
  });
  for (const id of [track, other, "4567", ...Array(20).fill(track)])
    d.receive(id, { version: 0 });
  expect(d.storage.length).toBe(0);
  d.receive(track, { version: 1, choice: null, offset: 0 });
  d.receive("display", { version: 0 });
  const reads = d.storage.reads;
  for (let i = 0; i < 30; i++) {
    d.receive(track, { version: 1, choice: null, offset: 0 });
    d.receive("display", { version: 0 });
  }
  expect(d.storage.reads).toBe(reads);
  expect(d.storage.writes).toBe(1);
  expect(d.updates).toEqual([]);
  d.resume();
  expect(d.messages).toEqual([]);
});

test("opening another device loads the display settings without echoing them back", async () => {
  let server: LyricPreferences = { version: 0 };
  const exchange = async (request: LyricPreferenceRequest) =>
    (server = mergeLyricPreferences(server, request));
  const a = device(exchange),
    b = device(exchange);
  a.edit("display", {
    furigana: false,
    katakana: true,
    effects: true,
    mode: "all",
  });
  expect(a.messages).toHaveLength(1);
  a.refreshDisplay();
  await settle();
  expect(a.messages).toHaveLength(1);
  expect(a.updates).toEqual([]);
  b.resume();
  b.refreshDisplay();
  b.refreshDisplay();
  await settle();
  expect(b.messages).toEqual([{ target: "display" }]);
  expect(b.get("display")).toEqual(server);
  expect(b.updates).toEqual([["display", server, { version: 0 }]]);
  b.edit("display", { mode: "some" });
  expect(b.messages[1]).toEqual({ target: "display", edits: { mode: "some" } });
  await settle();
  a.receive("display", server);
  expect(a.get("display")).toEqual({
    version: 2,
    furigana: false,
    katakana: true,
    effects: true,
    mode: "some",
  });
  expect(a.updates).toHaveLength(1);
  expect(a.get(track)).toEqual({ version: 0 });
});

test("display migration sends only stored keys, and existing server choices win", async () => {
  const storage = store();
  storage.setItem(profileKey("furigana"), "off");
  storage.setItem(profileKey("word-effects"), "on");
  storage.setItem(profileKey("word-effect-mode"), "all");
  const d = device(
    async (request) =>
      mergeLyricPreferences(
        {
          version: 4,
          furigana: true,
          katakana: true,
          effects: false,
        },
        request,
      ),
    storage,
  );
  d.resume();
  d.refreshDisplay();
  await settle();
  expect(d.messages).toEqual([
    {
      target: "display",
      imports: { furigana: false, effects: true, mode: "all" },
    },
  ]);
  expect(d.get("display")).toEqual({
    version: 5,
    furigana: true,
    katakana: true,
    effects: false,
    mode: "all",
  });
  expect(d.updates).toHaveLength(1);
  for (const key of ["furigana", "word-effects", "word-effect-mode"])
    expect(storage.getItem(profileKey(key))).toBeNull();
  d.resume();
  expect(d.messages).toHaveLength(1);
});

test("an edit during initial fetch stays visible and is sent after the fetch", async () => {
  const replies: ((state: LyricPreferences) => void)[] = [];
  const d = device(() => new Promise((resolve) => replies.push(resolve)));
  d.refreshDisplay();
  d.edit("display", { katakana: true });
  d.edit("display", { effects: true });
  expect(d.messages).toEqual([{ target: "display" }]);
  replies[0]({ version: 3, katakana: false, effects: false, furigana: false });
  await settle();
  expect(d.messages[1]).toEqual({
    target: "display",
    edits: { katakana: true, effects: true },
  });
  expect(d.get("display")).toEqual({
    version: 3,
    katakana: true,
    effects: true,
    furigana: false,
  });
  replies[1]({ version: 4, katakana: true, effects: true, furigana: false });
  await settle();
  expect(d.updates).toHaveLength(1);
  expect(d.get("display").version).toBe(4);
});

test("invalid settings, unchanged defaults and empty reads don't trigger a redraw", async () => {
  const d = device(async () => ({ version: 0 }));
  d.refreshDisplay();
  await settle();
  expect(d.storage.length).toBe(0);
  d.receive("display", {
    version: 1,
    furigana: true,
    katakana: false,
    effects: false,
    mode: "some",
  });
  d.receive("display", { version: 2, choice: 91 });
  d.receive(track, { version: 2, effects: true });
  d.edit("display", { choice: 92 });
  d.edit(track, { effects: false });
  d.flush();
  expect(d.messages).toEqual([{ target: "display" }]);
  expect(d.updates).toEqual([]);
  expect(d.get("display").version).toBe(1);
  expect(d.get(track)).toEqual({ version: 0 });
});

test("a broadcast acknowledges an edit even when the HTTP response is lost", async () => {
  let timeout!: () => void;
  const d = device(
    () =>
      new Promise((_, reject) => {
        timeout = () => reject(Error("timeout"));
      }),
  );
  d.edit(track, { choice: 45 });
  d.receive(track, { version: 1, choice: 45 });
  expect(d.updates).toEqual([]);
  d.receive(track, { version: 2, choice: 46 });
  timeout();
  await settle();
  d.resume();
  expect(d.failures).toBe(0);
  expect(d.messages).toHaveLength(1);
  expect(d.get(track)).toEqual({ version: 2, choice: 46 });
  expect(d.updates).toHaveLength(1);
});

test("a full store leaves the original keys intact and permits live changes", async () => {
  const storage = store();
  storage.setItem(profileKey("katakana"), "on");
  storage.setItem(profileKey("word-effects"), "off");
  storage.setItem(profileKey("word-effect-mode"), "broken");
  storage.setItem(profileKey("version:" + track), "bad");
  storage.setItem(profileKey("offset:" + track), "50000");
  storage.setItem = () => {
    throw Error("quota");
  };
  let server: LyricPreferences = { version: 0 };
  const d = device(
    async (request) => (server = mergeLyricPreferences(server, request)),
    storage,
  );
  d.resume();
  await settle();
  expect(d.messages).toEqual([
    { target: "display", imports: { katakana: true, effects: false } },
  ]);
  expect(storage.getItem(profileKey("katakana"))).toBe("on");
  d.edit("display", { katakana: false });
  await settle();
  d.flush();
  expect(d.get("display")).toEqual({
    version: 2,
    katakana: false,
    effects: false,
  });
  expect(d.messages).toHaveLength(2);
});

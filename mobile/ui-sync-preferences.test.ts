import { test, expect } from "bun:test";
import type { HTMLInputElement } from "happy-dom";
import {
  concertTake,
  correct,
  deviceClock,
  displayed,
  fixture,
  libraryServer,
  openDevice,
  preferenceServer,
  readingDevice,
  readingSample,
  resume,
  saved,
  shade,
  sky,
  song,
  standardTake,
  touchProgress,
  type ReadingDevice,
} from "./test-helpers/ui-fixture";

test("two sessions share furigana, katakana, word effects and frequency without changing the song", async () => {
  const server = preferenceServer({
    ...saved,
    plain: "",
    source: "Personal",
    synced: "[00:03]Hola, corazón\n[00:14]Yo quiero volver a casa",
  });
  server.lyricPreferences.set("display", { version: 2, mode: "all" });
  const [a, b] = await Promise.all([
    openDevice(server, song),
    openDevice(server, song),
  ]);
  const frequency = (device: typeof a, mode: string) =>
    device
      .get("word-effect-modes")
      .querySelector<HTMLInputElement>(`input[value="${mode}"]`)!;
  try {
    for (const { doc } of [a, b]) {
      const create = doc.createElement.bind(doc);
      doc.createElement = ((tag: string) => {
        const node = create(tag);
        if (tag === "canvas")
          Object.defineProperty(node, "getContext", { value: () => ({}) });
        return node;
      }) as typeof doc.createElement;
    }
    expect(server.preferenceRequests).toHaveLength(0);
    expect(frequency(b, "all").checked).toBe(true);
    const first = b.get("lines").firstChild;
    a.get("ruby").click();
    a.get("settings").click();
    a.get("katakana").click();
    await Bun.sleep(10);
    expect(b.get("ruby").getAttribute("aria-pressed")).toBe("false");
    expect(b.get("lines").classList.contains("no-ruby")).toBe(true);
    expect(b.get("lines").querySelector("ruby.phonetic rt")).toBeTruthy();
    expect(b.get("lines").firstChild).toBe(first);

    b.get("settings").click();
    b.get("word-effects").click();
    await Bun.sleep(20);
    expect(a.get("word-effect-modes").hidden).toBe(false);
    expect(frequency(a, "all").checked).toBe(true);
    frequency(b, "some").click();
    await Bun.sleep(10);
    expect(frequency(a, "some").checked).toBe(true);
    expect(a.get("word-effects-note").textContent).toContain("100");
    expect(server.lyricPreferences.get("display")).toMatchObject({
      furigana: false,
      katakana: true,
      effects: true,
      mode: "some",
    });
    a.get("word-effects").click();
    await Bun.sleep(10);
    expect(b.get("word-effect-modes").hidden).toBe(true);
    expect(frequency(b, "some").checked).toBe(true);
    expect(server.lyricPreferences.get("display")?.effects).toBe(false);
    expect(server.lyricPreferences.has(song.id)).toBe(false);
    expect(server.stateReads).toBe(2);
    expect([...a.controls, ...b.controls]).toHaveLength(0);
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});

test("a library text without kanji receives live katakana without polling playback", async () => {
  const server = preferenceServer({
    ...saved,
    target: "",
    source: "Personal",
    synced: "",
    plain: "Hola, corazón\nYo quiero volver a casa",
  });
  const [a, b] = await Promise.all([openDevice(server), openDevice(server)]);
  try {
    b.get("library").click();
    await Bun.sleep(20);
    b.get("items").querySelector("button")!.click();
    await Bun.sleep(20);
    b.get("read").click();
    await Bun.sleep(20);
    const requests = b.requests.length;
    expect(b.get("lines").textContent).toContain("corazón");
    expect(b.get("lines").querySelector("ruby.phonetic rt")).toBeNull();
    a.get("settings").click();
    a.get("katakana").click();
    await Bun.sleep(20);
    expect(b.get("lines").querySelector("ruby.phonetic rt")).toBeTruthy();
    a.get("katakana").click();
    await Bun.sleep(20);
    expect(b.get("lines").querySelector("ruby.phonetic rt")).toBeNull();
    expect(b.requests.slice(requests)).not.toContain("/api/now");
    expect(b.requests).not.toContain("/api/readings");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});

test("lyric offsets move the verse on two devices, batch taps and flush when hidden", async () => {
  const server = preferenceServer({ ...saved, plain: "", source: "Personal" });
  const clock = deviceClock();
  const [a, b] = await Promise.all(
    [0, 1].map(() =>
      fixture(
        song,
        undefined,
        undefined,
        undefined,
        undefined,
        server,
        undefined,
        { clock },
      ),
    ),
  );
  const edits = () =>
    server.preferenceRequests.filter((r) => r.target === song.id && r.edits);
  const preview = (device: typeof a, at: number) => {
    const point = touchProgress(device);
    point("pointerdown", at);
    const text = device.get("lines").querySelector(".active")?.textContent;
    point("pointercancel", at);
    return text;
  };
  try {
    const first = b.get("lines").firstChild;
    expect(preview(b, 13.8)).toBe("One!");
    a.get("settings").click();
    a.get("plus").click();
    await clock.advance(200);
    a.get("plus").click();
    a.get("plus").click();
    expect(a.get("offset").innerText).toBe("+0,3 s");
    await clock.advance(240);
    expect(edits()).toHaveLength(0);
    await clock.advance(110);
    expect(edits()).toEqual([{ target: song.id, edits: { offset: 300 } }]);
    expect(b.get("offset").innerText).toBe("+0,3 s");
    expect(preview(b, 13.8)).toBe("Two");
    expect(b.get("lines").firstChild).toBe(first);
    a.get("close").click();

    b.get("settings").click();
    for (let i = 0; i < 6; i++) b.get("minus").click();
    expect(edits()).toHaveLength(1);
    Object.defineProperty(b.doc, "hidden", { value: true, configurable: true });
    await resume(b);
    expect(edits().at(-1)).toEqual({
      target: song.id,
      edits: { offset: -300 },
    });
    expect(preview(a, 14.2)).toBe("One!");

    a.get("settings").click();
    a.get("offset").click();
    await clock.advance(350);
    expect(server.lyricPreferences.get(song.id)?.offset).toBe(0);
    expect(edits()).toHaveLength(3);
    expect(b.get("offset").innerText).toBe("-0,3 s");
    Object.defineProperty(b.doc, "hidden", {
      value: false,
      configurable: true,
    });
    await resume(b);
    b.get("close").click();
    expect(b.get("offset").innerText).toBe("0,0 s");
    expect(preview(b, 14.2)).toBe("Two");
    expect(b.get("lines").firstChild).toBe(first);
    expect([...a.controls, ...b.controls]).toHaveLength(0);
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});

test("a lyric choice outside suggestions travels by ID and a later save supersedes it on replay", async () => {
  const server = preferenceServer();
  server.lyricPreferences.set(song.id, { version: 1, offset: 400 });
  const requested: number[] = [];
  const [a, b] = await Promise.all([
    fixture(
      song,
      undefined,
      async ({ q, id }) =>
        q === "Concert" || id === concertTake.id
          ? [concertTake]
          : [standardTake],
      undefined,
      undefined,
      server,
    ),
    fixture(
      song,
      undefined,
      async ({ id }) => {
        if (id === undefined) return [standardTake];
        requested.push(id);
        return [concertTake];
      },
      undefined,
      undefined,
      server,
    ),
  ]);
  const replay = async (device: typeof a) => {
    device.setSong({ ...song, id: "d".repeat(22) });
    await resume(device);
    expect(device.get("offset").innerText).toBe("0,0 s");
    expect(device.get("lines").textContent).toContain("Standard take");
    device.setSong(song);
    await resume(device);
    expect(device.get("offset").innerText).toBe("+0,4 s");
  };
  try {
    expect(b.get("lines").textContent).toContain("Standard take");
    a.get("magnify").click();
    (a.get("q") as any).value = "Concert";
    a.get("find").dispatchEvent(
      new a.win.Event("submit", { cancelable: true }),
    );
    await Bun.sleep(10);
    a.get("matches").querySelector("button")!.click();
    await Bun.sleep(20);
    expect(requested).toEqual([concertTake.id]);
    expect(a.get("lines").textContent).toContain("Concert take");
    expect(b.get("lines").textContent).toContain("Concert take");
    const chosen = server.lyricPreferences.get(song.id);
    expect(chosen).toEqual({ version: 2, offset: 400, choice: concertTake.id });
    await replay(b);
    expect(b.get("lines").textContent).toContain("Concert take");

    a.get("magnify").click();
    a.get("paste").click();
    await Bun.sleep(10);
    (a.get("body") as any).value = "[00:03]Personal take\n[00:14]Second";
    a.get("submit").click();
    await Bun.sleep(25);
    expect(server.lyricPreferences.get(song.id)).toEqual({
      version: 3,
      offset: 400,
      choice: null,
    });
    await resume(b);
    expect(b.get("lines").textContent).toContain("Personal take");
    for (const receive of server.preferencePackets)
      receive({ type: "lyric-preferences", target: song.id, state: chosen });
    await Bun.sleep(10);
    expect(b.get("lines").textContent).toContain("Personal take");
    await replay(b);
    for (const device of [a, b]) {
      expect(device.get("lines").textContent).toContain("Personal take");
      expect(device.get("bookmark").getAttribute("aria-pressed")).toBe("true");
      expect(device.get("offset").innerText).toBe("+0,4 s");
    }
    expect(server.saved?.synced).toContain("Personal take");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});

test("legacy lyric preferences import once without reviving a reset or replacing saved lyrics", async () => {
  const server = preferenceServer({ ...saved, source: "Personal", plain: "" });
  const reset = "d".repeat(22),
    other = "e".repeat(22);
  server.lyricPreferences.set(reset, { version: 3, offset: 0, choice: null });
  const storage = {
    ["version:" + song.id]: "42",
    ["offset:" + song.id]: "300",
    ["version:" + reset]: "42",
    ["offset:" + reset]: "-400",
    ["version:" + other]: "42",
    ["offset:" + other]: "-500",
  };
  const device = await fixture(
    song,
    undefined,
    async ({ id }) => (id ? [concertTake] : [standardTake]),
    undefined,
    undefined,
    server,
    undefined,
    { storage },
  );
  try {
    expect(device.get("lines").textContent).toContain("One!");
    expect(device.get("bookmark").getAttribute("aria-pressed")).toBe("true");
    expect(device.get("offset").innerText).toBe("+0,3 s");
    expect(server.lyricPreferences.get(other)).toEqual({
      version: 1,
      offset: -500,
      choice: 42,
    });
    device.setSong({ ...song, id: reset });
    await resume(device);
    expect(device.get("lines").textContent).toContain("Standard take");
    expect(device.get("offset").innerText).toBe("0,0 s");
    expect(server.lyricPreferences.get(reset)).toEqual({
      version: 3,
      offset: 0,
      choice: null,
    });
    device.setSong({ ...song, id: other });
    await resume(device);
    expect(device.get("lines").textContent).toContain("Concert take");
    expect(device.get("offset").innerText).toBe("-0,5 s");
    expect(
      server.preferenceRequests.filter((r) => r.target === other),
    ).toHaveLength(1);
  } finally {
    await device.win.happyDOM.close();
  }
});

test("an unavailable lyric choice keeps the existing library entry intact", async () => {
  const server = preferenceServer({ ...saved, source: "Personal", plain: "" });
  server.lyricPreferences.set(song.id, { version: 2, offset: 300, choice: 42 });
  const queries: number[] = [];
  const device = await fixture(
    song,
    undefined,
    async ({ id }) => {
      if (id !== undefined) queries.push(id);
      return [standardTake];
    },
    undefined,
    undefined,
    server,
  );
  try {
    expect(queries).toEqual([42]);
    expect(device.get("lines").textContent).toContain("One!");
    expect(device.get("bookmark").getAttribute("aria-pressed")).toBe("true");
    expect(device.get("offset").innerText).toBe("+0,3 s");
    expect(server.lyricPreferences.get(song.id)?.choice).toBe(42);
    expect(device.requests).not.toContain("/api/save");
  } finally {
    await device.win.happyDOM.close();
  }
});

test("furigana edits and resets travel live between devices without fetching lyrics again", async () => {
  const server = libraryServer(readingSample);
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    emit = (event: object) => this.onmessage?.({ data: JSON.stringify(event) });
    constructor() {
      server.readingPackets.add(this.emit);
    }
    close() {
      server.readingPackets.delete(this.emit);
    }
  };
  const a = await readingDevice(server),
    b = await readingDevice(server);
  try {
    const verse = b.get("lines").firstElementChild;
    expect(displayed(a)).toEqual(["そら", "いろ", "うみ"]);
    correct(a, 0, "クウ");
    await Bun.sleep(10);
    expect(displayed(b)).toEqual(["くう", "いろ", "うみ"]);
    correct(b, 1, "しき");
    await Bun.sleep(10);
    expect(displayed(a)).toEqual(["くう", "しき", "うみ"]);
    correct(a, 0, "");
    await Bun.sleep(10);
    expect(displayed(b)).toEqual(["そら", "しき", "うみ"]);
    expect(b.get("lines").firstElementChild).toBe(verse);
    expect(server.stateReads).toBe(2);
    expect(b.controls).toHaveLength(0);
    expect(server.readings.get(song.id)?.values).toEqual({
      [sky]: null,
      [shade]: "しき",
    });
  } finally {
    await a.win.happyDOM.close();
    await b.win.happyDOM.close();
  }
});

test("legacy readings migrate on launch, including inactive tracks, and cannot revive a reset", async () => {
  const server = libraryServer(readingSample);
  const other = "A".repeat(22);
  server.readings.set(song.id, { version: 3, values: { [sky]: null } });
  const a = await readingDevice(server, song, {
    [song.id]: JSON.stringify({ [sky]: "くう", [shade]: "しき" }),
    [other]: JSON.stringify({ [sky]: "から" }),
  });
  const b = await readingDevice(server);
  try {
    expect(displayed(a)).toEqual(["そら", "しき", "うみ"]);
    expect(displayed(b)).toEqual(displayed(a));
    expect(server.readings.get(other)?.values).toEqual({ [sky]: "から" });
    expect(server.readings.get(song.id)?.version).toBe(4);
  } finally {
    await a.win.happyDOM.close();
    await b.win.happyDOM.close();
  }
});

test("offline furigana retry merges distinct words and a delayed reply cannot undo a newer edit", async () => {
  const server = libraryServer(readingSample);
  const a = await readingDevice(server),
    b = await readingDevice(server);
  try {
    server.offlineReadings = true;
    correct(a, 0, "くう");
    expect(displayed(a)[0]).toBe("くう");
    await Bun.sleep(10);
    expect(a.get("notice").innerText).toContain("Falta sincronizarla");
    server.offlineReadings = false;
    correct(b, 1, "しき");
    await Bun.sleep(10);
    let unblock!: () => void;
    server.pendingReading = new Promise((resolve) => {
      unblock = resolve;
    });
    a.win.dispatchEvent(new a.win.Event("online"));
    correct(a, 0, "から");
    server.pendingReading = undefined;
    unblock();
    await Bun.sleep(40);
    await resume(b);
    expect(displayed(b)).toEqual(["から", "しき", "うみ"]);
    expect(displayed(a)).toEqual(displayed(b));
  } finally {
    await a.win.happyDOM.close();
    await b.win.happyDOM.close();
  }
});

for (const target of ["", song.id]) {
  test(
    "saved lyrics use the same readings when opened manually, target " +
      (target || "unbound"),
    async () => {
      const server = libraryServer({ ...readingSample, target });
      const a = await readingDevice(server, null);
      const b = await readingDevice(server, target ? song : null);
      const open = async ({ get }: ReadingDevice) => {
        get("library").click();
        await Bun.sleep(20);
        get("items").querySelector("button")!.click();
        await Bun.sleep(20);
        get("read").click();
        await Bun.sleep(20);
      };
      try {
        await open(a);
        correct(a, 0, "くう");
        await Bun.sleep(10);
        if (target) await resume(b);
        else await open(b);
        expect(displayed(b)).toEqual(["くう", "いろ", "うみ"]);
        expect([...server.readings.keys()]).toEqual([
          target || readingSample.id,
        ]);
      } finally {
        await a.win.happyDOM.close();
        await b.win.happyDOM.close();
      }
    },
  );
}

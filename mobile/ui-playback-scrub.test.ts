import { test, expect } from "bun:test";
import type { HTMLElement } from "happy-dom";
import { parseLrc } from "./src/timing";
import { stamp } from "./src/sync";
import {
  displayed,
  fixture,
  libraryServer,
  openDevice,
  playbackFrames,
  preferenceServer,
  resume,
  saved,
  screenLock,
  song,
  touchProgress,
} from "./test-helpers/ui-fixture";

test("scrubbing previews the clock and active verse and sends a single seek on release", async () => {
  const device = await fixture(song, {
    ...saved,
    plain: "",
    source: "Personal",
  });
  const { win, get, controls } = device;
  try {
    const point = touchProgress(device);
    const range = get("progress").querySelector("input")!;
    point("pointerdown", 16);
    expect(get("elapsed").textContent).toBe("0:16");
    expect(get("lines").querySelector(".active")?.textContent).toBe("Two");
    point("pointermove", 34);
    expect(get("scrub-time").textContent).toBe("0:34");
    expect(get("lines").querySelector(".active")?.textContent).toBe("Three");
    expect(controls).toEqual([]);
    point("pointerup", 34);
    expect(get("progress").hasAttribute("data-scrubbing")).toBe(false);
    expect(get("elapsed").textContent).toBe("0:34");
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 34000 },
    ]);
    await Bun.sleep(20);
    range.dispatchEvent(
      new win.KeyboardEvent("keydown", {
        key: "ArrowLeft",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(get("elapsed").textContent).toBe("0:29");
    expect(range.getAttribute("aria-valuetext")).toBe("0:29 de 0:45");
    expect(controls.at(-1)).toEqual({
      id: song.id,
      action: "seek",
      position: 29000,
    });
  } finally {
    await win.happyDOM.close();
  }
});

test("a new track with the same duration cancels a pending drag before the finger lifts", async () => {
  const device = await fixture(song, {
    ...saved,
    plain: "",
    source: "Personal",
  });
  const { win, get, controls, setSong } = device;
  try {
    const point = touchProgress(device);
    point("pointerdown", 22);
    expect(get("progress").hasAttribute("data-scrubbing")).toBe(true);
    setSong({ ...song, id: "x".repeat(22), title: "Next", position: 9000 });
    win.dispatchEvent(new win.Event("online"));
    await Bun.sleep(30);
    expect(get("title").textContent).toBe("Next");
    expect(get("progress").hasAttribute("data-scrubbing")).toBe(false);
    expect(get("progress").querySelector("input")?.value).toBe("9");
    point("pointerup", 31);
    expect(controls).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

test("a rejected progress tap restores the bar, elapsed time and lyric together", async () => {
  const server = libraryServer({ ...saved, plain: "", source: "Personal" });
  const reply = Promise.withResolvers<number>();
  server.control = () => reply.promise;
  const device = await openDevice(server, { ...song, position: 15000 });
  const { win, get, controls } = device;
  try {
    const point = touchProgress(device);
    const range = get("progress").querySelector("input")!;
    point("pointerdown", 33);
    point("pointerup", 33);
    expect(range.value).toBe("33");
    expect(get("lines").querySelector(".active")?.textContent).toBe("Three");
    reply.resolve(403);
    await Bun.sleep(25);
    expect(controls).toHaveLength(1);
    expect(range.value).toBe("15");
    expect(get("elapsed").textContent).toBe("0:15");
    expect(get("lines").querySelector(".active")?.textContent).toBe("Two");
  } finally {
    reply.resolve(403);
    await win.happyDOM.close();
  }
});

test("LRC padding doesn't indent lyrics beside a pause or change the saved words and timing", async () => {
  const synced =
    "[00:03] One  more   time  \n[00:08] \n[00:18]\u00a0Next line\t\n[00:22]Last";
  const { get, stored, controls, win } = await fixture(song, {
    ...saved,
    source: "Personal",
    plain: "",
    synced,
  });
  try {
    const rows = get("lines").querySelectorAll("p");
    expect(rows[0].textContent).toBe("One  more   time");
    expect(rows[1].querySelectorAll(".interlude i")).toHaveLength(3);
    expect(rows[2].textContent).toBe("Next line");
    expect(rows[3].textContent).toBe("Last");
    rows[2].click();
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 18000 },
    ]);
    expect(stored().synced).toBe(synced);
  } finally {
    await win.happyDOM.close();
  }
});

test("word cues and breaks stay in the foreground over the same train", async () => {
  const device = await fixture(song, {
    ...saved,
    source: "Personal",
    plain: "",
    synced:
      "[00:08]  <00:08>Empieza <00:09.20>el <00:10>verano<00:11>  \n[00:13]\n[00:26]Canta conmigo",
  });
  const { get, win } = device;
  try {
    const lines = get("lines");
    const backdrop = get("player").querySelector(".rail-scene.backdrop canvas");
    expect(backdrop?.getAttribute("aria-hidden")).toBe("true");
    const point = touchProgress(device);
    const singing = () =>
      lines.querySelector(".active .singing")?.textContent?.trim();
    expect(lines.dataset.season).toBe("summer");
    expect(lines.children[0].textContent).toBe("Empieza el verano");
    point("pointerdown", 8);
    expect(singing()).toBe("Empieza");
    point("pointermove", 10.2);
    expect(singing()).toBe("verano");
    point("pointermove", 9.45);
    expect(singing()).toBe("el");
    point("pointermove", 11.1);
    expect(singing()).toBeUndefined();
    point("pointermove", 15);
    expect(lines.querySelector(".interlude.counting")).toBeTruthy();
    expect(lines.querySelector("canvas")).toBeNull();
    expect(get("player").querySelector(".backdrop canvas")).toBe(backdrop);
    point("pointermove", 26);
    expect(lines.querySelector(".active")?.textContent).toBe("Canta conmigo");
  } finally {
    await win.happyDOM.close();
  }
});

test("the three dots advance during the intro and breaks and hand the highlight back on the next verse", async () => {
  const device = await fixture(song, {
    ...saved,
    source: "Personal",
    plain: "",
    synced:
      "[00:08]Uno\n[00:12]Dos\n[00:16]\n[00:26]Tres\n[00:30]Cuatro\n[00:44]Final",
  });
  const { win, get, controls } = device;
  try {
    const point = touchProgress(device);
    const lines = get("lines");
    const active = () => lines.querySelector(".active")?.textContent;
    const cue = () => lines.querySelector<HTMLElement>(".interlude.counting");
    const markers = [...lines.querySelectorAll<HTMLElement>(".interlude")];
    expect(markers).toHaveLength(3);
    for (const marker of markers) {
      expect(marker.hidden).toBe(false);
      expect(marker.children).toHaveLength(3);
    }
    point("pointerdown", 4);
    const intro = cue()!;
    expect(intro.querySelectorAll("i")).toHaveLength(3);
    expect(intro.getAttribute("aria-hidden")).toBe("true");
    expect(intro.style.getPropertyValue("--fraction")).toBe("0.5");
    expect(active()).toBeUndefined();
    point("pointermove", 6);
    expect(intro.style.getPropertyValue("--fraction")).toBe("0.75");
    point("pointermove", 8);
    expect(cue()).toBeNull();
    expect(intro).toBe(markers[0]);
    expect(intro.isConnected).toBe(true);
    expect(intro.hidden).toBe(false);
    expect(intro.style.getPropertyValue("--fraction")).toBe("");
    expect(active()).toBe("Uno");
    point("pointermove", 21);
    expect(cue()?.parentElement).toBe(lines.children[2]);
    expect(lines.children[2].hasAttribute("role")).toBe(false);
    expect(cue()?.style.getPropertyValue("--fraction")).toBe("0.5");
    expect(active()).toBeUndefined();
    point("pointermove", 26);
    expect(cue()).toBeNull();
    expect(markers[1].parentElement!.classList.contains("past")).toBe(true);
    expect(active()).toBe("Tres");
    point("pointermove", 40);
    expect(cue()?.parentElement).toBe(lines.children[5]);
    expect(lines.children[4].classList.contains("past")).toBe(true);
    point("pointermove", 44);
    expect(active()).toBe("Final");
    expect(cue()).toBeNull();
    point("pointermove", 13);
    expect(active()).toBe("Dos");
    expect(markers[1].parentElement!.classList.contains("past")).toBe(false);
    expect([...lines.querySelectorAll(".interlude")]).toEqual(markers);
    expect(lines.querySelectorAll(".past")).toHaveLength(1);
    point("pointercancel", 13);
    expect(cue()).toBe(intro);
    expect(controls).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

test("play and lyric taps paint immediately, collapse queued seeks and recover after rejection", async () => {
  const server = libraryServer({ ...saved, plain: "", source: "Personal" });
  const pending = Promise.withResolvers<number>();
  server.control = () => pending.promise;
  const { win, get, controls } = await openDevice(server, song);
  try {
    get("play").click();
    expect(get("play").getAttribute("aria-label")).toBe("Pausar");
    const verses = get("lines").children;
    verses[1].click();
    expect(verses[1].classList.contains("active")).toBe(true);
    expect(get("elapsed").textContent).toBe("0:14");
    verses[2].click();
    expect(verses[2].classList.contains("active")).toBe(true);
    expect(get("elapsed").textContent).toBe("0:30");
    expect(controls).toHaveLength(1);
    pending.resolve(204);
    await Bun.sleep(25);
    expect(controls).toEqual([
      { id: song.id, action: "play" },
      { id: song.id, action: "seek", position: 30000 },
    ]);
    const rejected = Promise.withResolvers<number>();
    server.control = () => rejected.promise;
    get("play").click();
    expect(get("play").getAttribute("aria-label")).toBe("Reproducir");
    rejected.resolve(403);
    await Bun.sleep(25);
    expect(get("notice").innerText).toContain("Spotify no permite");
    expect(get("transport").hasAttribute("aria-busy")).toBe(false);
  } finally {
    pending.resolve(204);
    await win.happyDOM.close();
  }
});
test("push previews are reversible, native snapshots load saved lyrics and hidden devices disconnect", async () => {
  const server = libraryServer({ ...saved, plain: "", source: "Personal" });
  let emit: (data: object) => void = () => {};
  let closed = false;
  const sent: string[] = [];
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    constructor(public url: string) {
      emit = (packet: object) =>
        this.onmessage?.({ data: JSON.stringify(packet) });
      queueMicrotask(() => (this.readyState = 1));
    }
    send(message: string) {
      sent.push(message);
    }
    close() {
      closed = true;
    }
  };
  const device = await openDevice(server, song);
  const { win, doc, get } = device;
  try {
    emit({ type: "preview", id: song.id, action: "play" });
    expect(get("play").getAttribute("aria-label")).toBe("Pausar");
    emit({ type: "settled", id: song.id, action: "play", accepted: false });
    expect(get("play").getAttribute("aria-label")).toBe("Reproducir");
    await Bun.sleep(20);
    expect(sent.map((s) => JSON.parse(s))).toEqual([{ seq: "1", id: song.id }]);
    emit({ type: "preview", id: song.id, action: "seek", position: 30000 });
    expect(get("lines").children[2].classList.contains("active")).toBe(true);
    emit({ seq: "1", data: { connected: true, song: null } });
    await Bun.sleep(10);
    expect(get("player").hidden).toBe(false);
    emit({ type: "settled", id: song.id, action: "seek", accepted: true });
    emit({ type: "preview", id: song.id, action: "next" });
    expect(get("transport").dataset.skip).toBe("next");
    const next = {
      ...song,
      id: "x".repeat(22),
      title: "Next song",
      playing: true,
    };
    emit({
      type: "sample",
      data: {
        connected: true,
        song: next,
        trackRevision: 1,
        serverTime: 1000,
        nextRead: 900,
      },
      state: {
        trackRevision: 1,
        saved: {
          ...saved,
          target: next.id,
          plain: "",
          source: "Personal",
          synced: "[00:01]From the other device",
        },
      },
    });
    await Bun.sleep(20);
    expect(get("title").textContent).toBe("Next song");
    expect(get("transport").dataset.skip).toBeUndefined();
    expect(get("lines").textContent).toContain("From the other device");
    expect(server.stateReads).toBe(1);
    expect(device.controls).toHaveLength(0);
    Object.defineProperty(doc, "hidden", { value: true, configurable: true });
    await resume(device);
    expect(closed).toBe(true);
    emit({ type: "sample", data: { song: null } });
    expect(get("title").textContent).toBe("Next song");
  } finally {
    await win.happyDOM.close();
  }
});
test("a skip uses the live connection once, even when its acknowledgment is lost", async () => {
  const server = libraryServer();
  let drop = () => {};
  const sent: object[] = [];
  server.socket = class {
    readyState = 0;
    onclose?: () => void;
    constructor() {
      queueMicrotask(() => (this.readyState = 1));
      drop = () => this.onclose?.();
    }
    send(packet: string) {
      sent.push(JSON.parse(packet));
    }
    close() {}
  };
  const { get, win, setSong, controls } = await openDevice(server, song);
  try {
    get("skip").click();
    expect(get("transport").dataset.skip).toBe("next");
    expect(sent).toEqual([{ seq: "1", id: song.id, action: "next" }]);
    setSong({ ...song, id: "z".repeat(22), title: "After the skip" });
    drop();
    await Bun.sleep(40);
    expect(get("title").textContent).toBe("After the skip");
    expect(controls).toHaveLength(0);
    expect(sent).toHaveLength(1);
  } finally {
    await win.happyDOM.close();
  }
});

test("the screen stays on across tracks and can sleep when paused, hidden or idle", async () => {
  const device = await fixture(song);
  const { get, win, doc, navigator, setSong } = device;
  const locks: ReturnType<typeof screenLock>[] = [];
  const types: string[] = [];
  navigator.wakeLock = {
    async request(type) {
      types.push(type);
      const lock = screenLock();
      locks.push(lock);
      return lock;
    },
  };
  try {
    await resume(device);
    expect(locks).toHaveLength(0);
    get("play").click();
    await Bun.sleep(20);
    expect(types).toEqual(["screen"]);
    setSong({ ...song, id: "d".repeat(22), playing: true });
    await resume(device);
    expect(locks).toHaveLength(1);
    expect(locks[0].released).toBe(false);
    Object.defineProperty(doc, "hidden", { value: true, configurable: true });
    await resume(device);
    expect(locks[0].released).toBe(true);
    Object.defineProperty(doc, "hidden", { value: false, configurable: true });
    await resume(device);
    expect(locks).toHaveLength(2);
    expect(locks[1].released).toBe(false);
    setSong(song);
    await resume(device);
    expect(locks[1].released).toBe(true);
    setSong({ ...song, playing: true });
    await resume(device);
    expect(locks).toHaveLength(3);
    get("play").click();
    await Bun.sleep(20);
    expect(locks[2].released).toBe(true);
    await resume(device);
    expect(locks).toHaveLength(4);
    setSong(null);
    await resume(device);
    expect(locks[3].released).toBe(true);
    expect(get("idle").hidden).toBe(false);
    setSong({ ...song, playing: true });
    await resume(device);
    await locks[4].release();
    await resume(device);
    expect(locks).toHaveLength(6);
    win.dispatchEvent(new win.Event("pagehide"));
    expect(locks[5].released).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});
test("a delayed wake lock is released after pause and denied requests do not disrupt playback", async () => {
  const device = await fixture(song);
  const { win, navigator, setSong, get } = device;
  const first = Promise.withResolvers<ReturnType<typeof screenLock>>();
  let requests = 0;
  navigator.wakeLock = {
    async request() {
      if (++requests === 1) return first.promise;
      throw new Error("NotAllowedError");
    },
  };
  try {
    setSong({ ...song, playing: true });
    await resume(device);
    await resume(device);
    expect(requests).toBe(1);
    setSong(song);
    await resume(device);
    const late = screenLock();
    first.resolve(late);
    await Bun.sleep(10);
    expect(late.released).toBe(true);
    setSong({ ...song, playing: true });
    await resume(device);
    await resume(device);
    expect(requests).toBe(2);
    expect(get("play").getAttribute("aria-label")).toBe("Pausar");
    expect(get("notice").hidden).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});

test("an active word fills in place and follows a drag in both directions", async () => {
  const device = await fixture(
    song,
    {
      ...saved,
      source: "Personal",
      plain: "",
      synced: "[00:03]Un <00:04>tren <00:05>azul<00:06>\n[00:07]En el mar",
    },
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { motion: true },
  );
  const { get, win } = device;
  try {
    const point = touchProgress(device);
    const line = get("lines").children[0];
    const train = line.querySelectorAll(".syllable")[1] as any;
    const progress = () => train.style.getPropertyValue("--sung");
    point("pointerdown", 4.25);
    expect(train.classList.contains("sweep")).toBeTrue();
    expect(progress()).toBe("25%");
    point("pointermove", 4.75);
    expect(progress()).toBe("75%");
    point("pointermove", 4.5);
    expect(progress()).toBe("50%");
    expect(line.querySelector(".singing")).toBe(train);
    expect(line.textContent).toBe("Un tren azul");
    point("pointermove", 5.1);
    expect(progress()).toBe("");
    point("pointercancel", 5.1);
    expect(device.controls).toHaveLength(0);
  } finally {
    await win.happyDOM.close();
  }
});

test("a season inside a line follows its inferred sung word in both directions", async () => {
  const { createWordClock } = await import("./src/word-clock");
  const synced =
    "[00:04]春の日\n[00:10]空を見る\n[00:14]思い出す夏の日\n[00:17]風に舞う\n[00:20]秋の日";
  const rows = parseLrc(synced);
  const summer = createWordClock(rows)(2, rows[3].ms).onset(
    rows[2].text.indexOf("夏"),
  );
  expect(summer).toBeGreaterThan(rows[2].ms);
  const device = await fixture(
    { ...song, title: "上を向いて歩こう" },
    { ...saved, source: "Personal", plain: "", synced },
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { motion: true },
  );
  try {
    const point = touchProgress(device);
    const lines = device.get("lines");
    const singing = () => lines.querySelector(".active .singing")?.textContent;
    const before = (summer - 1) / 1000;
    point("pointerdown", before);
    expect(singing()).toContain("す");
    expect(lines.dataset.season).toBe("spring");
    point("pointermove", summer / 1000);
    expect(singing()).toContain("夏");
    expect(lines.dataset.season).toBe("summer");
    point("pointermove", before);
    expect(singing()).toContain("す");
    expect(lines.dataset.season).toBe("spring");
    point("pointercancel", before);
    expect(device.controls).toHaveLength(0);
  } finally {
    await device.win.happyDOM.close();
  }
});

test("the first sample after dragging cannot replay a verse, even when the seek took 750 ms", async () => {
  const frames = playbackFrames();
  const server = libraryServer({
    ...saved,
    plain: "",
    source: "Personal",
    synced: "[00:01]One\n[00:16]Two\n[00:30.8]Three",
  });
  const ack = Promise.withResolvers<number>();
  server.control = () => ack.promise;
  const playing = { ...song, playing: true, position: 8000 };
  const device = await fixture(
    playing,
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    undefined,
    { frames },
  );
  try {
    const point = touchProgress(device);
    const verse = () =>
      device.get("lines").querySelector(".active")?.textContent;
    frames.advance(40);
    point("pointerdown", 10);
    point("pointermove", 30);
    point("pointerup", 30);
    frames.advance(750);
    expect(verse()).toBe("Two");
    ack.resolve(204);
    await Bun.sleep(0);
    frames.advance(440);
    expect(verse()).toBe("Three");
    device.setSong({ ...playing, position: 30440 });
    await resume(device);
    for (let i = 0; i < 30; i++) {
      frames.advance(40);
      expect(verse()).toBe("Three");
    }
    expect(device.controls).toEqual([
      { action: "seek", position: 30000, id: song.id },
    ]);
    device.setSong({ ...playing, position: 9000 });
    await resume(device);
    frames.advance(40);
    expect(verse()).toBe("One");
  } finally {
    ack.resolve(204);
    await device.win.happyDOM.close();
  }
});

test("a pending retime cannot follow a track change into the next song", async () => {
  const frames = playbackFrames();
  const ready = Promise.withResolvers<object>();
  const server = libraryServer(saved);
  const device = await fixture(
    { ...song, playing: true, position: 18000 },
    undefined,
    undefined,
    undefined,
    () => ready.promise,
    server,
    undefined,
    { frames },
  );
  try {
    frames.advance(40);
    const verse = () =>
      device.get("lines").querySelector(".active")?.textContent;
    expect(verse()).toBe("Two");
    ready.resolve({
      timing: {
        duration: song.duration,
        starts: [5000, 20000, 31000],
        rests: [23600],
      },
    });
    await Bun.sleep(0);
    frames.advance(40);
    expect(verse()).toBe("Two");
    const next = {
      ...song,
      id: "u".repeat(22),
      title: "Next",
      playing: true,
      position: 18000,
    };
    server.saved = {
      ...saved,
      id: "next",
      target: next.id,
      source: "Personal",
      plain: "",
      synced: "[00:01]Before\n[00:12]Now\n[00:28]After",
    };
    device.setSong(next);
    await resume(device);
    frames.advance(40);
    expect(verse()).toBe("Now");
    frames.advance(14000);
    expect(verse()).toBe("After");
    expect(device.get("lines").children.length).toBe(3);
  } finally {
    ready.resolve({});
    await device.win.happyDOM.close();
  }
});

for (const kind of ["reference", "cloud", "words", "reprise", "refresh"]) {
  test(`late ${kind} timing does not replay the active verse`, async () => {
    const playing = { ...song, duration: 18000, playing: true, position: 4000 };
    const plain =
      "At the station\nInside the train\nPast the river\nUnder the moon\nBeyond the hills\nAlong the line";
    const item = { ...saved, duration: playing.duration, plain, updated: 7 };
    const server = libraryServer(item);
    const frames = playbackFrames();
    const ready = Promise.withResolvers<void>();
    const starts = [1400, 5200, 7200, 10300, 14300, 15700];
    const lookup = async () => {
      if (kind !== "reference") return [];
      await ready.promise;
      const synced = plain
        .split("\n")
        .map((line, i) => stamp(starts[i]) + line)
        .join("\n");
      return [{ ...playing, id: 81, synced }];
    };
    const timing = {
      duration: playing.duration,
      starts,
      rests: [],
      ...(kind === "words"
        ? {
            words: [
              {
                ms: 5200,
                marks: [
                  { at: 7, ms: 5900 },
                  { at: 11, ms: 6500 },
                ],
              },
            ],
          }
        : {}),
      ...(kind === "reprise" ? { reprises: [{ index: 1, ms: 13000 }] } : {}),
    };
    const align = async () => {
      if (kind === "reference" || kind === "refresh") return {};
      await ready.promise;
      return { timing };
    };
    const device = await fixture(
      playing,
      undefined,
      lookup,
      undefined,
      align,
      server,
      undefined,
      { frames, motion: true },
    );
    const { get, win, controls } = device;
    try {
      const lines = get("lines");
      const active = () => lines.querySelector(".active");
      frames.advance(40);
      const singing = active();
      expect(singing?.textContent).toBe("Inside the train");
      if (kind === "refresh") {
        server.saved = { ...item, timing };
        server.trackVersions.set(playing.id, 1);
        device.setSong({ ...playing, position: 4040 });
        await resume(device);
        expect(server.stateReads).toBe(2);
      } else {
        ready.resolve();
        await Bun.sleep(0);
      }
      frames.advance(80);
      expect(active()?.textContent).toBe("Inside the train");
      frames.advance(1200);
      expect(active()).toBe(singing);
      if (kind === "words")
        expect(singing?.querySelector(".syllable")).toBeNull();
      frames.advance(1480);
      expect(active()).toBe(singing);
      frames.advance(520);
      expect(active()?.textContent).toBe("Past the river");
      expect(get("source").innerText).toContain("Sincronizada");
      expect(controls).toHaveLength(0);
      if (kind === "reprise") {
        frames.advance(5800);
        expect(active()?.textContent).toBe("Inside the train");
        expect(active()).not.toBe(singing);
      }
      lines.children[1].click();
      expect(controls).toEqual([
        { action: "seek", id: playing.id, position: starts[1] },
      ]);
      if (kind === "words")
        expect(active()?.querySelector(".singing")?.textContent?.trim()).toBe(
          "Inside",
        );
    } finally {
      await win.happyDOM.close();
    }
  });
}

test("a live furigana fix updates ruby without singing the previous syllable again", async () => {
  const text = "明日の春まで";
  const synced = "[00:01]" + text + "\n[00:03.60]冬を待つ\n[00:06.50]またね";
  const server = preferenceServer({
    ...saved,
    source: "Personal",
    plain: "",
    synced,
  });
  const frames = playbackFrames();
  class Tokens {
    onmessage?: (event: any) => void;
    postMessage({ id }: any) {
      const result = [
        [
          { text: "明日", reading: "あした" },
          { text: "の" },
          { text: "春", reading: "はる" },
          { text: "まで" },
        ],
        [{ text: "冬を待つ" }],
        [{ text: "またね" }],
      ];
      queueMicrotask(() => this.onmessage?.({ data: { id, result } }));
    }
  }
  const device = await fixture(
    { ...song, title: "Winter", playing: true, position: 2000 },
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    { Worker: Tokens as any, katakana: false },
    { frames, motion: true },
  );
  try {
    const lines = device.get("lines");
    const singing = () => lines.querySelector(".active .singing")?.textContent;
    frames.advance(120);
    expect(singing()).toContain("春");
    expect(lines.dataset.season).toBe("spring");
    const key = JSON.stringify([text, 0, "明日"]);
    for (const push of server.preferencePackets)
      push({
        type: "readings",
        target: song.id,
        state: { version: 1, values: { [key]: "みょうにち" } },
      });
    frames.advance(40);
    expect(displayed(device)[0]).toBe("みょうにち");
    expect(singing()).toContain("春");
    expect(lines.dataset.season).toBe("spring");
    const point = touchProgress(device);
    point("pointerdown", 1.2);
    point("pointermove", 2.12);
    expect(singing()).toBe("の");
    expect(lines.dataset.season).toBe("winter");
    point("pointermove", 2.25);
    expect(singing()).toContain("春");
    expect(lines.dataset.season).toBe("spring");
    point("pointercancel", 2.25);
    expect(device.controls).toHaveLength(0);
  } finally {
    await device.win.happyDOM.close();
  }
});

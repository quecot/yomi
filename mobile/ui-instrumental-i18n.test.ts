import { test, expect } from "bun:test";
import type { HTMLButtonElement, HTMLElement } from "happy-dom";
import { languages } from "./src/language";
import { translations } from "./src/locales/catalog";
import {
  deviceClock,
  fixture,
  instrumental,
  libraryServer,
  openDevice,
  pickSeason,
  ref,
  resume,
  saved,
  song,
  touchProgress,
} from "./test-helpers/ui-fixture";

test("season follows word timing and scrubbing, with a per-track override shared across devices", async () => {
  const current = { ...song, title: "上を向いて歩こう", position: 6200 };
  const server = libraryServer({
    ...saved,
    source: "Personal",
    plain: "",
    synced: "[00:04]はるのひ\n[00:14]<00:14>空 <00:17>なつのひ\n[00:30]秋の日",
  });
  const [a, b] = await Promise.all([
    openDevice(server, current),
    openDevice(server, current),
  ]);
  try {
    const lines = b.get("lines");
    const train = b.doc.querySelector(".rail-scene canvas");
    const first = lines.firstChild;
    expect(train).toBeTruthy();
    expect(lines.dataset.season).toBe("spring");
    a.get("settings").click();
    expect(a.get("season-setting").hidden).toBe(false);
    expect(a.get("season-note").textContent).toBe("Cambia con la letra");
    expect((a.get("season") as any).value).toBe("");
    a.get("close").click();
    const reads = server.stateReads;
    await pickSeason(a, "winter");
    expect(a.get("lines").dataset.season).toBe("winter");
    expect(server.seasons.get(song.id)).toBe("winter");
    await resume(b);
    expect(lines.dataset.season).toBe("winter");
    const point = touchProgress(b);
    point("pointerdown", 35);
    expect(lines.dataset.season).toBe("winter");
    point("pointercancel", 35);
    await pickSeason(b, "");
    expect(server.seasons.has(song.id)).toBe(false);
    expect(lines.dataset.season).toBe("spring");
    point("pointerdown", 16);
    expect(lines.dataset.season).toBe("spring");
    point("pointermove", 17);
    expect(lines.dataset.season).toBe("summer");
    point("pointermove", 34);
    expect(lines.dataset.season).toBe("autumn");
    point("pointermove", 6);
    expect(lines.dataset.season).toBe("spring");
    point("pointercancel", 6);
    expect(lines.firstChild).toBe(first);
    expect(b.doc.querySelector(".rail-scene canvas")).toBe(train);
    expect(server.stateReads).toBe(reads);
    await resume(a);
    expect(a.get("lines").dataset.season).toBe("spring");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});

test("instrumental preferences survive replay, switch tracks cleanly and roll back a failed save", async () => {
  const server = libraryServer();
  const winter = { ...song, title: "ふゆの夜" };
  const summer = { ...song, id: "d".repeat(22), title: "Verano" };
  server.flags.set(winter.id, true);
  server.flags.set(summer.id, true);
  const device = await openDevice(server, winter);
  const { win, get, setSong } = device;
  try {
    const lines = get("lines");
    expect(lines.dataset.season).toBe("winter");
    await pickSeason(device, "autumn");
    expect(lines.dataset.season).toBe("autumn");
    get("settings").click();
    setSong(summer);
    await resume(device);
    expect(lines.dataset.season).toBe("summer");
    const stale = get("season") as any;
    stale.value = "spring";
    stale.dispatchEvent(new win.Event("change"));
    expect(server.seasons.has(summer.id)).toBe(false);
    expect(server.seasons.get(winter.id)).toBe("autumn");
    setSong(winter);
    await resume(device);
    expect(lines.dataset.season).toBe("autumn");
    server.failSeason = true;
    await pickSeason(device, "spring");
    expect(get("notice").innerText).toContain("No se pudo guardar la estación");
    expect(lines.dataset.season).toBe("autumn");
    server.failSeason = false;
    await pickSeason(device, "");
    expect(lines.dataset.season).toBe("winter");
    expect(server.flags.get(winter.id)).toBe(true);
    setSong(null);
    await resume(device);
    get("settings").click();
    expect(get("season-setting").hidden).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});

for (const [language, first, second] of [
  ["Spanish", "¡Hola, corazón!", "Yo quiero volver a casa."],
  ["Catalan", "Quan la nit cau a la terra", "Vull veure la lluna amb tu."],
]) {
  test(
    language +
      " katakana preserves original verses, cues and seek handlers with furigana off",
    async () => {
      const server = libraryServer({
        ...saved,
        source: "Personal",
        plain: "",
        synced: "[00:08] " + first + "  \n[00:13]\t" + second + "\u00a0",
      });
      const { win, get, controls } = await openDevice(server, song);
      try {
        const lines = get("lines");
        const rows = [...lines.querySelectorAll("p")];
        expect(rows.map((row) => row.textContent)).toEqual([first, second]);
        const cue = rows[0].querySelector(".interlude");
        expect(cue).toBeTruthy();
        expect(lines.querySelector("ruby.phonetic")).toBeNull();
        get("tools-toggle").click();
        get("ruby").click();
        get("settings").click();
        get("katakana").click();
        await Bun.sleep(0);
        expect(server.lyricPreferences.get("display")?.katakana).toBe(true);
        expect(get("ruby").getAttribute("aria-pressed")).toBe("false");
        expect(lines.classList.contains("katakana")).toBe(true);
        expect(rows[0].querySelector(".interlude")).toBe(cue);
        for (const [i, row] of rows.entries()) {
          expect(lines.children[i]).toBe(row);
          expect(
            row.querySelector('ruby.phonetic rt[lang="ja"]')?.textContent,
          ).toMatch(/[ァ-ヶ]/);
          const plain = row.cloneNode(true);
          plain.querySelectorAll("rt").forEach((rt) => rt.remove());
          expect(plain.textContent).toBe([first, second][i]);
        }
        get("close").click();
        rows[1]
          .querySelector("rt")!
          .dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
        expect(controls).toEqual([
          { id: song.id, action: "seek", position: 13000 },
        ]);
        await Bun.sleep(20);
        get("ruby").click();
        expect(lines.querySelector("ruby.phonetic")).toBeTruthy();
        get("settings").click();
        expect(get("edit").hidden).toBe(true);
        get("katakana").click();
        get("close").click();
        await Bun.sleep(0);
        expect(server.lyricPreferences.get("display")?.katakana).toBe(false);
        expect(get("ruby").getAttribute("aria-pressed")).toBe("true");
        expect(lines.querySelector("ruby.phonetic")).toBeNull();
        expect(rows.map((row) => row.textContent)).toEqual([first, second]);
        expect(rows[0].querySelector(".interlude")).toBe(cue);
        rows[0].click();
        expect(controls.at(-1)).toEqual({
          id: song.id,
          action: "seek",
          position: 8000,
        });
      } finally {
        await win.happyDOM.close();
      }
    },
  );
}

test("Japanese and English workers render one verse together and keep independent toggles", async () => {
  const workers: Worker[] = [];
  class LocalWorker extends Worker {
    constructor(url: string) {
      super("./dist" + url);
      workers.push(this);
    }
  }
  const mixed = "君と Happy Birthday、東京！";
  const initial = {
    ...saved,
    source: "Personal",
    plain: "",
    synced:
      "[00:07] <00:07>君と <00:08>Hap<00:08.50>py <00:09>Birthday、<00:10>東<00:10.50>京！ <00:11>\n[00:12]I love you\n[00:18]朝の歌",
  };
  const { get, win, controls } = await fixture(
    song,
    initial,
    undefined,
    undefined,
    undefined,
    undefined,
    { Worker: LocalWorker, katakana: true },
  );
  try {
    const lines = get("lines");
    const rows = [...lines.querySelectorAll("p")];
    const cue = rows[0].querySelector(".interlude");
    const limit = Date.now() + 10000;
    while (
      Date.now() < limit &&
      (!rows[0].querySelector(".phonetic") ||
        !rows[0].querySelector("ruby:not(.phonetic)"))
    )
      await Bun.sleep(25);
    expect(workers).toHaveLength(2);
    expect(
      [...rows[0].querySelectorAll("rt")].map((rt) => rt.textContent),
    ).toEqual(["きみ", "ハッピー", "バースデー", "とうきょう"]);
    expect(rows[1].querySelectorAll("ruby.phonetic")).toHaveLength(3);
    expect(rows[2].querySelector("ruby.phonetic")).toBeNull();
    expect(rows[2].querySelector("ruby")).toBeTruthy();
    expect(rows[0].querySelector(".interlude")).toBe(cue);
    expect(rows[0].querySelectorAll(".syllable")).toHaveLength(4);
    expect(
      rows[0].querySelectorAll(".syllable")[3].querySelector("rt")?.textContent,
    ).toBe("とうきょう");
    get("ruby").click();
    expect(lines.classList.contains("no-ruby")).toBe(true);
    rows[0]
      .querySelector(".phonetic rt")!
      .dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 7000 }]);
    get("ruby").click();
    get("settings").click();
    get("katakana").click();
    expect(lines.querySelector(".phonetic")).toBeNull();
    expect(rows[0].querySelectorAll("rt")).toHaveLength(2);
    expect(rows[0].querySelectorAll(".syllable")).toHaveLength(5);
    expect(
      [...rows[0].querySelectorAll(".syllable")]
        .slice(1, 3)
        .map((n) => n.textContent),
    ).toEqual(["Hap", "py "]);
    const copy = rows[0].cloneNode(true);
    copy.querySelectorAll("rt").forEach((r) => r.remove());
    expect(copy.textContent).toBe(mixed);
    expect(rows[1].textContent).toBe("I love you");
  } finally {
    for (const worker of workers) worker.terminate();
    await win.happyDOM.close();
  }
}, 15000);

test("two devices receive a retried mark and manually typed lyrics on the same paused song", async () => {
  const server = libraryServer();
  const clockA = deviceClock();
  const clockB = deviceClock();
  const [a, b] = await Promise.all([
    openDevice(server, song, { clock: clockA }),
    openDevice(server, song, { clock: clockB }),
  ]);
  try {
    server.failMarks = 1;
    a.get("lines")
      .querySelector<HTMLButtonElement>(".mark-instrumental")!
      .click();
    await a.waitIdle();
    await clockA.advance(450);
    await a.waitIdle();
    expect(a.get("lines").textContent).toContain("Has marcado");
    await resume(b);
    expect(b.get("lines").textContent).toContain("Has marcado");
    b.get("magnify").click();
    b.get("paste").click();
    a.get("magnify").click();
    a.get("paste").click();
    await Promise.all([a.waitIdle(), b.waitIdle()]);
    (b.get("body") as any).value = "Mi borrador";
    (a.get("body") as any).value = "Mi primer verso\nMi segundo verso";
    a.get("submit").click();
    await a.waitIdle();
    expect(a.stored().plain).toContain("Mi primer verso");
    expect(a.stored().target).toBe(song.id);
    expect(server.flags.has(song.id)).toBe(false);
    await resume(b);
    expect(b.get("entry").hidden).toBe(false);
    expect((b.get("body") as any).value).toBe("Mi borrador");
    b.get("close").click();
    b.get("accept").click();
    await resume(b);
    expect(b.get("lines").textContent).toContain("Mi primer verso");
    expect(b.get("lines").textContent).toContain("Mi segundo verso");
    expect(b.get("bookmark").getAttribute("aria-pressed")).toBe("true");
    const reads = server.stateReads;
    const first = b.get("lines").firstChild;
    await resume(b, false);
    expect(server.stateReads).toBe(reads);
    expect(b.get("lines").firstChild).toBe(first);
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});
test("ongoing playback picks up a manual paste and a remote mark without changing tracks", async () => {
  const server = libraryServer(saved);
  const playing = { ...song, playing: true };
  const clockA = deviceClock();
  const clockB = deviceClock();
  const [a, b] = await Promise.all([
    openDevice(server, playing, { clock: clockA }),
    openDevice(server, playing, { clock: clockB }),
  ]);
  try {
    expect(b.get("lines").textContent).toContain("Three");
    a.get("magnify").click();
    a.get("paste").click();
    await a.waitIdle();
    (a.get("body") as any).value = "[00:04]Nueva letra\n[00:10]Otra línea";
    a.get("submit").click();
    await a.waitIdle();
    await clockB.advance(2300);
    await b.waitIdle();
    expect(b.get("lines").textContent).toContain("Nueva letra");
    expect(b.get("lines").textContent).not.toContain("Three");
    b.get("settings").click();
    b.get("mark-instrumental").click();
    await b.waitIdle();
    await resume(a);
    expect(a.get("lines").textContent).toContain("Has marcado");
    expect(a.get("source").hidden).toBe(true);
    a.get("settings").click();
    expect(a.get("mark-instrumental").textContent).toBe(
      "Quitar la marca «Sin letra»",
    );
    a.get("mark-instrumental").click();
    await a.waitIdle();
    await resume(b);
    expect(b.get("lines").textContent).toContain("Otra línea");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});
test("manual additions appear in an already open library without Spotify or a reload", async () => {
  const server = libraryServer();
  const clockA = deviceClock();
  const clockB = deviceClock();
  const [a, b] = await Promise.all([
    openDevice(server, undefined, { clock: clockA }),
    openDevice(server, undefined, { clock: clockB }),
  ]);
  try {
    b.get("library").click();
    await b.waitIdle();
    expect(b.get("items").textContent).toContain("Aún no hay");
    a.get("library").click();
    a.get("new").click();
    (a.get("name") as any).value = "Texto propio";
    (a.get("body") as any).value = "Primer verso\nSegundo verso";
    a.get("submit").click();
    await a.waitIdle();
    await clockB.advance(3050);
    await b.waitIdle();
    expect(b.get("items").textContent).toContain("Texto propio");
    b.get("items").querySelector("button")!.click();
    await b.waitIdle();
    b.get("read").click();
    expect(b.get("lines").textContent).toContain("Segundo verso");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});
test("a pending lookup cannot overwrite a manual choice or mark the next track", async () => {
  const pending = Promise.withResolvers<object[]>();
  const { win, doc, setSong, get, flags } = await fixture(
    song,
    undefined,
    () => pending.promise,
  );
  try {
    get("settings").click();
    expect(get("mark-instrumental").hidden).toBe(false);
    get("mark-instrumental").click();
    await Bun.sleep(20);
    pending.resolve(ref);
    await Bun.sleep(20);
    expect(get("lines").textContent).toContain("Has marcado");
    setSong({ ...song, id: "d".repeat(22) });
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("One");
    get("settings").click();
    setSong({ ...song, id: "f".repeat(22) });
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    get("mark-instrumental").click();
    await Bun.sleep(20);
    expect([...flags.entries()]).toEqual([[song.id, true]]);
    expect(get("lines").textContent).toContain("One");
  } finally {
    await win.happyDOM.close();
  }
});
test("instrumental records are distinct from missing lyrics and a correction survives replay", async () => {
  const { win, doc, get, flags, setSong, searches, alternatives } =
    await fixture(song, undefined, async () => [instrumental]);
  try {
    expect(get("lines").textContent).toContain("LRCLIB identifica");
    expect(get("bookmark").hidden).toBe(true);
    expect(get("transport").hidden).toBe(false);
    expect(searches()).toBe(1);
    expect(alternatives()).toBe(0);
    expect(flags.size).toBe(0);
    expect(get("player").querySelector(".instrumental canvas")).toBeTruthy();
    expect(get("scroll").getAttribute("aria-label")).toBe("Instrumental");
    expect(get("player").querySelector(".instrumental button")).toBeNull();
    expect(
      get("player").querySelector(".instrumental span:not([hidden])"),
    ).toBeNull();
    expect(get("source").hidden).toBe(true);
    get("settings").click();
    get("mark-instrumental").click();
    await Bun.sleep(25);
    expect(flags.get(song.id)).toBe(false);
    expect(get("scroll").getAttribute("aria-label")).toBe("Letra");
    expect(get("lines").textContent).toContain("No hemos encontrado");
    expect(alternatives()).toBe(1);
    for (const next of [null, song]) {
      setSong(next);
      doc.dispatchEvent(new win.Event("visibilitychange"));
      await Bun.sleep(25);
    }
    expect(get("lines").textContent).toContain("No hemos encontrado");
    expect(get("player").querySelector(".rail-scene")).toBeNull();
  } finally {
    await win.happyDOM.close();
  }
});
test("mark a missing lyric, skip searches on replay, then bind real lyrics", async () => {
  const { win, get, flags, stored, setSong, doc, searches } = await fixture(
    song,
    undefined,
    async () => [],
  );
  try {
    get("lines")
      .querySelector<HTMLButtonElement>(".mark-instrumental")!
      .click();
    await Bun.sleep(25);
    expect(flags.get(song.id)).toBe(true);
    expect(stored()).toBeNull();
    expect(get("lines").textContent).toContain("Has marcado");
    const other = { ...song, id: "d".repeat(22) };
    setSong(other);
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("No hemos encontrado");
    const before = searches();
    setSong(song);
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    expect(searches()).toBe(before);
    expect(get("lines").textContent).toContain("Has marcado");
    get("magnify").click();
    get("paste").click();
    (get("body") as any).value = "[00:02]New lyrics";
    get("submit").click();
    await Bun.sleep(25);
    expect(flags.has(song.id)).toBe(false);
    expect(get("lines").textContent).toContain("New lyrics");
  } finally {
    await win.happyDOM.close();
  }
});
test("a manual mark can hide and restore a saved lyric without deleting it", async () => {
  const entry = { ...saved, source: "Personal" };
  const { win, get, stored, searches } = await fixture(
    song,
    entry,
    async () => [instrumental],
  );
  try {
    expect(get("lines").textContent).toContain("One!");
    get("settings").click();
    expect(get("mark-instrumental").hidden).toBe(false);
    get("mark-instrumental").click();
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("Has marcado");
    expect(stored()).toEqual(entry);
    get("settings").click();
    get("mark-instrumental").click();
    await Bun.sleep(25);
    expect(get("source").hidden).toBe(false);
    expect(get("lines").textContent).toContain("One!");
    expect(get("bookmark").getAttribute("aria-pressed")).toBe("true");
    expect(searches()).toBe(0);
  } finally {
    await win.happyDOM.close();
  }
});
test("explicit instrumental titles skip lookup, while conflicting LRCLIB records favor text", async () => {
  const { win, doc, setSong, get, searches } = await fixture(
    { ...song, title: "Dawn - Instrumental", id: "e".repeat(22) },
    undefined,
    async () => [instrumental, ...ref],
  );
  try {
    expect(get("lines").textContent).toContain("El título indica");
    expect(searches()).toBe(0);
    setSong(song);
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("One");
    expect(get("player").querySelector(".instrumental")).toBeNull();
  } finally {
    await win.happyDOM.close();
  }
});
test("only empty lyric space toggles the landscape, including the end of each wrapped run", async () => {
  const device = await fixture(song, {
    ...saved,
    source: "Personal",
    plain: "",
  });
  const { win, get, setSong, doc, controls } = device;
  try {
    const scene = doc.querySelector(".rail-scene")!;
    const canvas = scene.querySelector("canvas");
    const lines = get("lines");
    const verse = lines.children[1];
    const tap = (x: number, y: number) =>
      verse.dispatchEvent(
        new win.MouseEvent("click", {
          bubbles: true,
          detail: 1,
          clientX: x,
          clientY: y,
        }),
      );
    const original = doc.createRange.bind(doc);
    doc.createRange = () => {
      const range = original();
      (range as any).getClientRects = () => [
        new win.DOMRect(20, 30, 280, 32),
        new win.DOMRect(20, 72, 90, 32),
      ];
      return range;
    };
    tap(245, 90);
    expect(scene.classList.contains("plain")).toBe(true);
    expect(win.localStorage.getItem("lyric-background")).toBe("off");
    get("scroll").click();
    expect(scene.matches(".scenery:not(.backdrop):not(.instrumental)")).toBe(
      true,
    );
    expect(lines.inert).toBe(true);
    expect(get("source").hidden).toBe(true);
    expect(get("scroll").getAttribute("aria-label")).toBe("Mostrar la letra");
    expect(device.flags.has(song.id)).toBe(false);
    expect(scene.querySelector("canvas")).toBe(canvas);
    get("scroll").click();
    expect(scene.matches(".backdrop:not(.plain)")).toBe(true);
    expect(get("source").hidden).toBe(false);
    expect(lines.inert).toBe(false);
    lines.click();
    const pointer = (type: string, x: number) =>
      verse.dispatchEvent(
        new win.PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          clientX: x,
          clientY: 90,
          button: 0,
        }),
      );
    pointer("pointerdown", 200);
    pointer("pointermove", 245);
    tap(245, 90);
    expect(scene.classList.contains("plain")).toBe(true);
    expect(controls).toHaveLength(0);
    tap(245, 45);
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 14000 },
    ]);
    expect(scene.querySelector("canvas")).toBe(canvas);
    await Bun.sleep(30);
    setSong({ ...song, id: "i".repeat(22), title: "Dawn - Instrumental" });
    await resume(device);
    expect(scene.classList.contains("instrumental")).toBe(true);
    expect(scene.classList.contains("backdrop")).toBe(false);
    lines.click();
    expect(win.localStorage.getItem("lyric-background")).toBe("off");
    setSong(song);
    await resume(device);
    expect(scene.matches(".plain.backdrop")).toBe(true);
    expect(scene.querySelector("canvas")).toBe(canvas);
    lines.click();
    expect(scene.classList.contains("scenery")).toBe(true);
    expect(win.localStorage.getItem("lyric-background")).toBe("scenery");
    get("scroll").dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "Enter" }),
    );
    expect(scene.matches(".backdrop:not(.plain)")).toBe(true);
    expect(controls).toHaveLength(1);
    lines.click();
    lines.click();
    setSong({ ...song, id: "h".repeat(22), title: "New song" });
    await resume(device);
    expect(lines.inert).toBe(false);
    expect(get("scroll").getAttribute("role")).toBe("region");
  } finally {
    await win.happyDOM.close();
  }
});
test("instrumentals and vocals share one canvas, with no bright flash between vocal tracks", async () => {
  const pending = Promise.withResolvers<object[]>();
  const intro = { ...song, id: "i".repeat(22), title: "Dawn - Instrumental" };
  const device = await fixture(intro, saved, () => pending.promise);
  const { win, get, setSong, controls } = device;
  try {
    const player = get("player");
    const canvas = player.querySelector(".instrumental canvas");
    expect(canvas).toBeTruthy();
    setSong(song);
    await resume(device);
    expect(player.querySelector(".backdrop canvas")).toBe(canvas);
    expect(get("scroll").contains(canvas)).toBe(false);
    expect(get("lines").children[0].textContent).toBe("One!");
    const next = { ...song, id: "v".repeat(22) };
    setSong(next);
    await resume(device);
    expect(player.querySelector(".looking.backdrop canvas")).toBe(canvas);
    pending.resolve(ref);
    await Bun.sleep(30);
    expect(player.querySelector(".backdrop:not(.looking) canvas")).toBe(canvas);
    get("lines").children[1].click();
    expect(controls).toEqual([
      { id: next.id, action: "seek", position: 20000 },
    ]);
    await Bun.sleep(10);
    setSong(intro);
    await resume(device);
    expect(player.querySelector(".instrumental:not(.backdrop) canvas")).toBe(
      canvas,
    );
    expect(player.querySelectorAll("canvas")).toHaveLength(1);
    setSong(null);
    await resume(device);
    expect(player.querySelector(".rail-scene")).toBeNull();
  } finally {
    await win.happyDOM.close();
  }
});
test("a custom lyric appears immediately, then late reference times update existing tap handlers", async () => {
  const pending = Promise.withResolvers<object[]>();
  const { win, get, controls } = await fixture(
    song,
    saved,
    () => pending.promise,
  );
  try {
    const second = get("lines").children[1];
    expect(get("source").innerText).toContain("Aproximada");
    expect(get("lines").children[0].textContent).toBe("One!");
    pending.resolve(ref);
    await Bun.sleep(25);
    expect(get("lines").children[1]).toBe(second);
    expect(get("source").innerText).toContain("Sincronizada");
    second.click();
    await Bun.sleep(10);
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 20000 },
    ]);
  } finally {
    await win.happyDOM.close();
  }
});
test("a saved measurement takes priority and the editor still contains the original paste", async () => {
  const item = {
    ...saved,
    source: "Personal",
    synced: "Dawn\n(Test)\nOne!\nTwo\n\nThree\nLyrics: Test",
    plain: "",
    timing: {
      duration: 45000,
      starts: [5000, 20000, 31000],
      rests: [25000, 40000],
    },
  };
  const { win, get, controls, searches } = await fixture(
    song,
    item,
    async () => ref,
  );
  try {
    expect(searches()).toBe(0);
    expect(get("source").innerText).toBe("Personal · Sincronizada");
    expect(get("lines").children.length).toBe(5);
    expect(get("lines").children[2].textContent).toBe("♪");
    get("lines").children[3].click();
    await Bun.sleep(10);
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 31000 },
    ]);
    get("settings").click();
    get("resync").click();
    expect((get("body") as any).value).toBe(item.synced);
  } finally {
    await win.happyDOM.close();
  }
});
test("a partially timed recording highlights only between trusted starts and preserves seeking", async () => {
  const synced =
    "the fire of the moon\nthe tiny train rolls\na missing line\nwe are here today\nthe end";
  const { win, get, controls } = await fixture(
    song,
    {
      ...saved,
      source: "Personal",
      synced,
      plain: "",
      timing: {
        duration: song.duration,
        starts: [2000, 4000, 6000, 8000, 10000],
        rests: [],
        matched: 4,
        unmatched: [2],
      },
    },
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { motion: true },
  );
  try {
    const rows = Array.from(get("lines").children);
    expect(get("source").innerText).toContain("Aproximada");
    expect(rows.map((row) => !!row.querySelector(".syllable"))).toEqual([
      true,
      false,
      false,
      true,
      false,
    ]);
    expect(rows.map((row) => row.textContent).join("\n")).toBe(synced);
    (rows[3] as HTMLElement).click();
    await Bun.sleep(10);
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 8000 }]);
  } finally {
    await win.happyDOM.close();
  }
});
test("late timing results never overwrite a replacement or its manual marks", async () => {
  const pending = Promise.withResolvers<object[]>();
  const { win, get, controls } = await fixture(
    song,
    saved,
    () => pending.promise,
  );
  try {
    get("magnify").click();
    get("paste").click();
    (get("body") as any).value = "[00:02]One!\n[00:08]Two\n[00:25]Three";
    get("submit").click();
    await Bun.sleep(25);
    pending.resolve(ref);
    await Bun.sleep(25);
    get("lines").children[1].click();
    await Bun.sleep(10);
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 8000 }]);
  } finally {
    await win.happyDOM.close();
  }
});

test("all language settings relabel the player live without touching the song, controls, saved lyrics or markup", async () => {
  const own = {
    ...saved,
    source: "Personal",
    plain: "",
    synced: "[00:02]Ajustes\n[00:06]Guardar\n[00:11]Idioma",
  };
  const device = await fixture(
    { ...song, title: "Letra", artist: "Idioma" },
    own,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { languages: ["nl-NL", "ca-ES", "ja"] },
  );
  const { win, get, doc, navigator, controls, stored } = device;
  try {
    const choose = (code: string) => {
      const picker = get("language") as any;
      picker.value = code;
      picker.dispatchEvent(new win.Event("change", { bubbles: true }));
    };
    const row = get("lines").children[0];
    const scene = doc.querySelector(".rail-scene canvas");
    expect(doc.documentElement.lang).toBe("ca");
    get("settings").click();
    const picker = get("language") as any;
    expect(picker.options.length).toBe(Object.keys(languages).length + 1);
    expect(picker.value).toBe("");
    expect(picker.options[0].textContent).toContain("Català");
    const credits = get("credits");
    expect(credits.nextElementSibling).toBe(get("disconnect"));
    expect(credits.getAttribute("href")).toBe(
      "https://www.fvila.dev/work/yomi/",
    );
    expect(credits.getAttribute("target")).toBe("_blank");
    expect(credits.getAttribute("rel")).toContain("noreferrer");
    for (const [language, catalog] of Object.entries(translations)) {
      choose(language);
      expect(credits.textContent?.trim()).toBe(catalog["Créditos"]);
      expect(doc.documentElement.lang).toBe(language);
      expect(doc.title).toBe(catalog["Yomi · Letras"]);
      expect(get("sheet-title").textContent).toBe(catalog["Ajustes"]);
      expect(get("language").getAttribute("aria-label")).toBe(
        catalog["Idioma"],
      );
      expect(get("play").getAttribute("aria-label")).toBe(
        catalog["Reproducir"],
      );
      expect(get("bookmark").getAttribute("aria-label")).toBe(
        catalog["Ver letra guardada"],
      );
      expect(get("word-effects-note").textContent).toBe(
        catalog["Algunas palabras se animan al sonar"],
      );
      expect(get("source").innerText).toBe(
        catalog["Personal"] + " · " + catalog["Sincronizada"],
      );
      expect(get("tools-toggle").getAttribute("aria-label")).toBe(
        catalog["Mostrar herramientas"],
      );
      expect(get("body").getAttribute("placeholder")).toBe(
        catalog["Pega aquí la letra"],
      );
      expect(get("setup").querySelector("p")!.textContent).toBe(
        catalog["Añade esta dirección en {link} como Redirect URI."].replace(
          "{link}",
          "Spotify Developers",
        ),
      );
      expect(get("setup").querySelectorAll("a")).toHaveLength(1);
      expect(win.localStorage.getItem("yomi:language")).toBe(language);
      expect(get("title").textContent).toBe("Letra");
      expect(get("artist").textContent).toBe("Idioma");
      expect(get("lines").children[0]).toBe(row);
      expect(get("lines").textContent).toBe("AjustesGuardarIdioma");
      expect(doc.querySelector(".rail-scene canvas")).toBe(scene);
      expect(get("close").querySelector("svg")).toBeTruthy();
    }
    choose("es");
    expect(get("sheet-title").textContent).toBe("Ajustes");
    expect(credits.textContent?.trim()).toBe("Créditos");
    navigator.languages = ["ja-JP"];
    win.dispatchEvent(new win.Event("languagechange"));
    expect(doc.documentElement.lang).toBe("es");
    expect(picker.options[0].textContent).toBe("Automático (日本語)");
    choose("");
    expect(doc.documentElement.lang).toBe("ja");
    expect(win.localStorage.getItem("yomi:language")).toBeNull();
    navigator.languages = ["zh-HK"];
    win.dispatchEvent(new win.Event("languagechange"));
    expect(doc.documentElement.lang).toBe("zh-Hant");
    expect(stored()).toEqual(own);
    expect(controls).toHaveLength(0);
    expect(device.searches()).toBe(0);
    get("close").click();
    row.click();
    expect(controls).toEqual([{ action: "seek", id: song.id, position: 2000 }]);
  } finally {
    await win.happyDOM.close();
  }
});

test("the selected language is used on startup, in seasonal clues, the library and lyric editor", async () => {
  const device = await fixture(
    song,
    { ...saved, source: "Personal", plain: "" },
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { language: "ja", languages: ["es-ES"] },
  );
  const { get, win, doc } = device;
  try {
    expect(doc.documentElement.lang).toBe("ja");
    expect(get("library").getAttribute("aria-label")).toBe(
      translations.ja["Biblioteca"],
    );
    get("library").click();
    get("open-passport").click();
    await Bun.sleep(15);
    expect(get("passport-empty").querySelector("span")?.textContent).toBe(
      translations.ja[
        "Pon una canción con el tren a la vista para descubrir pasajeros."
      ],
    );
    get("passenger-grid").children[3].click();
    get("designs").children[4].click();
    expect(get("seasonal-clue").textContent).toBe(
      translations.ja["Cuando florecen los cerezos"],
    );
    const ja = new Intl.DateTimeFormat("ja", {
      day: "numeric",
      month: "short",
    });
    expect(get("seasonal-dates").textContent).toContain(
      ja.formatRange(new Date(2026, 2, 25), new Date(2026, 3, 7)),
    );
    expect(get("design-name").textContent).toBe(
      translations.ja["Por descubrir"],
    );
    get("close").click();
    get("settings").click();
    get("resync").click();
    expect(get("sheet-title").textContent).toBe(
      translations.ja["Editar letra"],
    );
    expect(get("submit").textContent).toBe(translations.ja["Guardar"]);
    expect((get("body") as any).value).toBe(saved.synced);
    expect(get("binding").textContent).toContain(song.title);
  } finally {
    await win.happyDOM.close();
  }
});

test("the landscape-only preference survives new lyrics, a modal, an instrumental and a cold launch", async () => {
  const other = { ...song, id: "h".repeat(22) };
  const server = libraryServer({ ...saved, source: "Personal", plain: "" });
  const device = await fixture(
    song,
    undefined,
    async () => ref,
    undefined,
    undefined,
    server,
    undefined,
    { view: "scenery" },
  );
  const { get, win, doc, controls, setSong } = device;
  try {
    const canvas = doc.querySelector(".scenery canvas");
    const scenic = () => {
      expect(get("lines").inert).toBe(true);
      expect(get("scroll").tabIndex).toBe(0);
      expect(get("scroll").getAttribute("role")).toBe("button");
      expect(doc.querySelector(".scenery canvas")).toBe(canvas);
      expect(get("source").hidden).toBe(true);
    };
    scenic();
    get("settings").click();
    setSong(other);
    await resume(device);
    expect(get("sheet").hasAttribute("open")).toBeTrue();
    expect(get("lines").children.length).toBe(3);
    scenic();
    get("close").click();
    setSong({ ...song, id: "v".repeat(22), title: "Dusk - Instrumental" });
    await resume(device);
    expect(doc.querySelector(".instrumental canvas")).toBe(canvas);
    setSong(song);
    await resume(device);
    scenic();
    expect(controls).toHaveLength(0);
    expect(device.flags.size).toBe(0);
    get("scroll").dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "Enter" }),
    );
    expect(get("lines").inert).toBeFalse();
    expect(doc.querySelector(".backdrop canvas")).toBe(canvas);
    expect(win.localStorage.getItem("lyric-background")).toBe("on");
    expect(get("lines").querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  } finally {
    await win.happyDOM.close();
  }
});

test("a partial user recording chooses matching verses before cloud analysis and keeps manual offsets and word marks", async () => {
  const raw = "[00:06]One!\nTwo words!\n[00:16]Three";
  const rich = "[00:04]One\n[00:09]Two <00:10.50>words\n[00:14]Three";
  let jobs = 0;
  const device = await fixture(
    song,
    { ...saved, plain: raw },
    async () => [
      { ...song, id: 10, synced: "[00:05]Different\n[00:10]Version" },
      { ...song, id: 11, duration: song.duration + 1000, synced: rich },
    ],
    undefined,
    async () => {
      jobs++;
      return {};
    },
  );
  const { get, win, controls } = device;
  try {
    expect(device.searches()).toBe(1);
    expect(jobs).toBe(0);
    expect(get("source").innerText).toContain("Sincronizada");
    expect(get("lines").children[1].textContent).toBe("Two words!");
    expect(get("lines").children[1].querySelectorAll(".syllable")).toHaveLength(
      2,
    );
    get("lines").children[1].click();
    expect(controls).toEqual([
      { action: "seek", id: song.id, position: 11000 },
    ]);
    expect(device.stored().plain).toBe(raw);
  } finally {
    await win.happyDOM.close();
  }
});

test("a language change preserves a draft across the stacked editor, confirmation and library", async () => {
  const { win, get, navigator, controls } = await fixture(null);
  const language = (code: string) => {
    navigator.languages = [code];
    win.dispatchEvent(new win.Event("languagechange"));
  };
  try {
    get("library").click();
    await Bun.sleep(15);
    expect(get("items").textContent).toBe("Aún no hay letras guardadas.");
    get("new").click();
    const area = get("body") as any;
    area.value = "Letra\nGuardar\n君と";
    area.dispatchEvent(new win.Event("input"));
    area.focus();
    area.setSelectionRange(3, 5);
    language("fr");
    expect(get("sheet-title").textContent).toBe(translations.fr["Nueva letra"]);
    expect(get("submit").textContent).toBe(translations.fr.Guardar);
    expect([area.selectionStart, area.selectionEnd]).toEqual([3, 5]);
    get("close").click();
    language("ja");
    expect(get("sheet-title").textContent).toBe(
      translations.ja["¿Descartar los cambios?"],
    );
    expect(get("accept").textContent).toBe(translations.ja.Descartar);
    expect(get("items").textContent).toBe(
      translations.ja["Aún no hay letras guardadas."],
    );
    get("cancel").click();
    expect(get("sheet-title").textContent).toBe(translations.ja["Nueva letra"]);
    expect(area.value).toBe("Letra\nGuardar\n君と");
    expect(controls).toHaveLength(0);
  } finally {
    await win.happyDOM.close();
  }
});

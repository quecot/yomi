import { test, expect } from "bun:test";
import { Window, type HTMLElement } from "happy-dom";
const html = await Bun.file("dist/index.html").text(),
  js = await Bun.file("dist/app.js").text();
function libraryServer(initial?: object) {
  return {
    saved: (initial || null) as any,
    flags: new Map<string, boolean>(),
    seasons: new Map<string, string>(),
    failSeason: false,
    trackVersions: new Map<string, number>(),
    version: 0,
    failMarks: 0,
    stateReads: 0,
    control: undefined as undefined | (() => Promise<number>),
    socket: undefined as undefined | (new (url: string) => unknown),
  };
}
async function fixture(
  song?: object | null,
  initial?: object,
  lookup?: () => Promise<object[]>,
  readText?: () => Promise<string>,
  align?: (body: any) => Promise<object>,
  server = libraryServer(initial),
  readingOptions?: { Worker: typeof Worker; katakana: boolean },
) {
  const win = new Window({
    url: "https://yomi.example.com",
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
      disableComputedStyleRendering: true,
    },
  });
  const doc = win.document;
  if (readingOptions?.katakana) win.localStorage.setItem("katakana", "on");
  const navigator = {
    clipboard: readText ? { readText } : undefined,
    wakeLock: undefined as
      | {
          request(
            type: string,
          ): Promise<{ released: boolean; release(): Promise<void> }>;
        }
      | undefined,
  };
  doc.write(html.replace(/<script[^>]*><\/script>/g, ""));
  const get = (id: string) => doc.getElementById(id) as HTMLElement;
  const controls: object[] = [];
  const { flags, trackVersions } = server;
  const version = (id: string) => trackVersions.get(id) ?? 0;
  const bump = (id: string) => {
    trackVersions.set(id, version(id) + 1);
    return version(id);
  };
  let searches = 0;
  let alternatives = 0;
  win.fetch = (async (url: string, opts: any) => {
    let result: any = [];
    const body = JSON.parse(opts?.body ?? "{}");
    if (url === "/api/now")
      result = {
        connected: song !== undefined,
        song,
        serverTime: 1000,
        trackRevision: song ? version((song as { id: string }).id) : undefined,
        seasonOverride: song ? server.seasons.get((song as { id: string }).id) ?? null : undefined,
      };
    if (url === "/api/season") {
      if (server.failSeason) return new Response(null, { status: 500 });
      if (body.season === null) server.seasons.delete(body.target);
      else server.seasons.set(body.target, body.season);
      result = { season: body.season };
    }
    if (url === "/api/control") {
      controls.push(JSON.parse(opts.body));
      result = { status: server.control ? await server.control() : 204 };
    }
    if (url === "/api/lyrics" && lookup) {
      searches++;
      result = await lookup();
      if (!body.includeInstrumentals)
        result = result.filter((item: any) => !item.instrumental);
    }
    if (url === "/api/alternatives") alternatives++;
    if (url === "/api/instrumental") {
      if (server.failMarks > 0) {
        server.failMarks--;
        return new Response(null, { status: 502 });
      }
      flags.set(body.target, body.instrumental);
      result = {
        instrumental: body.instrumental,
        trackRevision: bump(body.target),
      };
    }
    if (url === "/api/align" && align)
      result = await align(JSON.parse(opts.body));
    if (url === "/api/save") {
      server.saved = { ...body, id: "1" };
      server.version++;
      if (body.target) flags.delete(body.target);
      result = {
        id: "1",
        trackRevision: body.target ? bump(body.target) : undefined,
      };
    }
    const { saved } = server;
    if (url.startsWith("/api/library")) {
      const since = new URL(url, win.location.href).searchParams.get("since");
      const entries = saved ? [saved] : [];
      result =
        since === null
          ? entries
          : {
              version: server.version,
              entries: Number(since) === server.version ? null : entries,
            };
    }
    if (url === "/api/song") {
      server.stateReads++;
      const instrumental = flags.get(body.target);
      result = body.withStatus
        ? {
            trackRevision: version(body.target),
            instrumental,
            saved: instrumental || saved?.target !== body.target ? null : saved,
          }
        : saved;
    }
    return new Response(JSON.stringify(result));
  }) as any;
  win.requestAnimationFrame = () => 0;
  new Function(
    "window",
    "document",
    "localStorage",
    "location",
    "navigator",
    "matchMedia",
    "requestAnimationFrame",
    "fetch",
    "history",
    "WebSocket",
    "Worker",
    js,
  )(
    win,
    doc,
    win.localStorage,
    win.location,
    navigator,
    () => ({ matches: true }),
    () => 0,
    win.fetch,
    win.history,
    server.socket,
    readingOptions?.Worker ?? globalThis.Worker,
  );
  await Bun.sleep(40);
  return {
    get,
    win,
    doc,
    navigator,
    controls,
    setSong(next: object | null) {
      song = next;
    },
    searches: () => searches,
    alternatives: () => alternatives,
    flags,
    stored: () => server.saved,
  };
}
test("idle opens Spotify and returning to Yomi picks up playback without a refresh", async () => {
  const { get, win, doc, setSong } = await fixture(null);
  try {
    expect(get("idle").hidden).toBe(false);
    expect(get("start").hidden).toBe(true);
    const link = get("idle").querySelector("a");
    expect(link?.getAttribute("href")).toBe("spotify:home");
    expect(link?.textContent.trim()).toBe("Abrir Spotify");
    expect(link?.querySelector('svg[aria-hidden="true"] path')).toBeTruthy();
    const sleeve = get("welcome").querySelector(".sleeve");
    expect(sleeve?.classList.contains("spinning")).toBe(true);
    expect(sleeve?.querySelector(".groove")).toBeNull();
    expect(get("idle").querySelector("button")).toBeNull();
    expect(get("updates").contains(get("reload"))).toBe(true);
    setSong({
      id: "a".repeat(22),
      title: "Song",
      artist: "Singer",
      duration: 240000,
      position: 43,
      playing: true,
      at: 1000,
    });
    doc.dispatchEvent(new win.Event("visibilitychange"));
    await Bun.sleep(25);
    expect(get("welcome").hidden).toBe(true);
    expect(get("player").hidden).toBe(false);
    expect(get("title").textContent).toBe("Song");
  } finally {
    await win.happyDOM.close();
  }
});
test("the track replaces the brand in the toolbar only while the reader is visible", async () => {
  const device = await fixture(null);
  const { get, win, doc, setSong } = device;
  try {
    const header = doc.querySelector("header")!;
    const buttons = [...header.querySelectorAll("nav button")];
    expect(get("brand").hidden).toBe(false);
    expect(get("song").hidden).toBe(true);
    expect(header.querySelector(".song + nav")).toBeTruthy();
    expect(get("player").firstElementChild).toBe(get("scroll"));
    const image = "https://i.scdn.co/image/test-cover";
    setSong({
      ...song,
      playing: true,
      title: "勇者",
      artist: "YOASOBI",
      image,
    });
    await resume(device);
    expect(get("brand").hidden).toBe(true);
    expect(get("song").hidden).toBe(false);
    expect(header.querySelector("#title")?.textContent).toBe("勇者");
    expect(header.querySelector("#artist")?.textContent).toBe("YOASOBI");
    expect(get("spotify").hidden).toBe(false);
    expect(get("spotify").getAttribute("href")).toBe(
      "https://open.spotify.com/track/" + song.id,
    );
    expect(get("art").getAttribute("src")).toBe(image);
    const title = "Una canción con un título muy largo para la barra superior";
    setSong({ ...song, id: "d".repeat(22), title, image: "" });
    await resume(device);
    expect(get("title").textContent).toBe(title);
    expect(get("artist").textContent).toBe(song.artist);
    expect(get("spotify").hidden).toBe(true);
    expect(get("art").hasAttribute("src")).toBe(false);
    expect(get("spotify").hasAttribute("href")).toBe(false);
    expect(buttons.every((button) => header.contains(button))).toBe(true);
    setSong(null);
    await resume(device);
    expect(get("brand").hidden).toBe(false);
    expect(get("song").hidden).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});
test("Spotify setup inside the private reader, local paste, save, reopen", async () => {
  const { get, win, doc } = await fixture();
  try {
    expect(get("start").hidden).toBe(false);
    expect(get("idle").hidden).toBe(true);
    get("link").click();
    expect(get("setup").hidden).toBe(false);
    get("close").click();
    get("library").click();
    get("new").click();
    (get("name") as any).value = "Test";
    (get("body") as any).value = "First line\nSecond line";
    get("submit").click();
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("First line");
    expect(get("brand").hidden).toBe(true);
    expect(get("song").hidden).toBe(false);
    expect(get("title").textContent).toBe("Test");
    expect(get("spotify").hidden).toBe(true);
    expect(get("bookmark").getAttribute("aria-pressed")).toBe("true");
    get("library").click();
    await Bun.sleep(20);
    expect(get("items").textContent).toContain("Test");
    expect(
      new Set([...doc.querySelectorAll("[id]")].map((x) => x.id)).size,
    ).toBe(doc.querySelectorAll("[id]").length);
  } finally {
    await win.happyDOM.close();
  }
});
test("no match provides ready-made web queries, lyrics import and paste", async () => {
  const { get, win } = await fixture({
    id: "a".repeat(22),
    title: "Song",
    artist: "Singer",
    duration: 240000,
    position: 43,
    playing: true,
    at: 1000,
  });
  try {
    expect(get("title").textContent).toBe("Song");
    const checkLink = (link: any, query: string) => {
      const url = new URL(link.href);
      expect(url.origin + url.pathname).toBe("https://www.google.com/search");
      expect(url.searchParams.getAll("noiga")).toEqual(["1"]);
      expect(url.searchParams.get("q")).toBe(query);
      expect(link.target).toBe("_blank");
      expect(link.rel).toBe("noreferrer");
    };
    expect(get("lines").querySelector(".mark-instrumental")?.textContent).toBe(
      "Marcar como «Sin letra»",
    );
    checkLink(get("lines").querySelector("a"), "Song Singer lyrics");
    get("magnify").click();
    expect((get("q") as any).value).toBe("Song Singer");
    expect(get("other-search").hasAttribute("open")).toBe(false);
    checkLink(get("web"), "Song Singer lyrics");
    checkLink(get("jp-link"), "Song Singer 歌詞");
    checkLink(get("lrc-link"), "Song Singer lrc");
    const query = "夕やけの空 坂本九 & #1";
    (get("q") as any).value = query;
    get("q").dispatchEvent(new win.Event("input"));
    checkLink(get("web"), query + " 歌詞");
    expect(get("jp-link").hidden).toBe(true);
    checkLink(get("lrc-link"), query + " lrc");
    get("paste").click();
    await Bun.sleep(10);
    expect((get("bind") as any).checked).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});
test("Back preserves edits, cancellation restores focus path, confirmed discard returns to library", async () => {
  const { get, win } = await fixture();
  try {
    get("library").click();
    get("new").click();
    (get("name") as any).value = "Demo";
    get("up").click();
    expect(get("confirm").hidden).toBe(false);
    get("cancel").click();
    expect((get("name") as any).value).toBe("Demo");
    get("up").click();
    get("accept").click();
    expect(get("saved").hidden).toBe(false);
    expect(get("up").hidden).toBe(true);
    get("close").click();
    expect((get("sheet") as any).open).toBe(false);
  } finally {
    await win.happyDOM.close();
  }
});
test("a plain paste for a playing song gets timestamps and can be edited", async () => {
  const { get, win } = await fixture({
    id: "a".repeat(22),
    title: "Song",
    artist: "Singer",
    duration: 200000,
    position: 5400,
    playing: true,
    at: 1000,
  });
  try {
    get("magnify").click();
    get("paste").click();
    (get("body") as any).value = "One\nTwo\nThree";
    get("body").dispatchEvent(new win.Event("input"));
    expect(get("sync-options").hidden).toBe(false);
    get("more-entry").click();
    expect(get("entry-details").hidden).toBe(false);
    get("mark").click();
    get("beat").click();
    get("done").click();
    expect((get("body") as any).value).toStartWith("[00:05.");
    get("submit").click();
    await Bun.sleep(30);
    expect(get("lines").classList.contains("synced")).toBe(true);
    expect(get("lines").children.length).toBe(3);
    expect(get("source").innerText).toContain("Aproximada");
  } finally {
    await win.happyDOM.close();
  }
});
test("closing a touched dialog preserves logical focus without re-enabling rings", async () => {
  const { get, win, doc } = await fixture();
  try {
    const button = get("settings");
    button.focus();
    button.click();
    const close = get("close");
    close.dispatchEvent(
      new win.PointerEvent("pointerdown", {
        pointerType: "touch",
        bubbles: true,
      }),
    );
    close.click();
    expect(doc.activeElement).toBe(button);
    expect(doc.documentElement.hasAttribute("data-pointer")).toBe(true);
    get("kana").dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(doc.documentElement.hasAttribute("data-pointer")).toBe(true);
    button.dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
    );
    expect(doc.documentElement.hasAttribute("data-pointer")).toBe(false);
  } finally {
    await win.happyDOM.close();
  }
});
test("one Tab stop per lyric, arrows skip gaps and do not seek", async () => {
  const { get, win, doc } = await fixture({
    id: "b".repeat(22),
    title: "Demo",
    artist: "Test",
    duration: 90000,
    position: 1000,
    playing: false,
    at: 1000,
  });
  try {
    get("magnify").click();
    get("paste").click();
    (get("body") as any).value =
      "[00:00]Alpha\n[00:03]\n[00:04]Beta\n[00:08]Gamma";
    get("submit").click();
    await Bun.sleep(30);
    const rows = get("lines").children;
    const stops = () => Array.from(rows).map((x) => x.tabIndex);
    expect(stops()).toEqual([0, -1, -1, -1]);
    expect(get("scroll").tabIndex).toBe(-1);
    rows[0].focus();
    const action = (key: string) =>
      doc.activeElement!.dispatchEvent(
        new win.KeyboardEvent("keydown", {
          key,
          bubbles: true,
          cancelable: true,
        }),
      );
    action("ArrowDown");
    expect(doc.activeElement).toBe(rows[2]);
    expect(stops()).toEqual([-1, -1, 0, -1]);
    action("ArrowUp");
    expect(doc.activeElement).toBe(rows[0]);
    expect(get("transport").hasAttribute("aria-busy")).toBe(false);
    action("Enter");
    expect(get("transport").getAttribute("aria-busy")).toBe("true");
    await Bun.sleep(20);
    expect(get("transport").hasAttribute("aria-busy")).toBe(false);
  } finally {
    await win.happyDOM.close();
  }
});

const song = {
  id: "c".repeat(22),
  title: "Dawn",
  artist: "Test",
  album: "Album",
  duration: 45000,
  position: 0,
  playing: false,
  at: 1000,
};
const saved = {
  ...song,
  id: "entry",
  target: song.id,
  source: "Estimada",
  plain: "One!\nTwo\nThree",
  synced: "[00:03]One!\n[00:14]Two\n[00:30]Three",
};
const ref = [{ ...song, synced: "[00:05]One\n[00:20]Two\n[00:31]Three" }];
const instrumental = { ...song, id: "instrumental", instrumental: true };
function openDevice(
  server: ReturnType<typeof libraryServer>,
  current?: object,
) {
  return fixture(current, undefined, undefined, undefined, undefined, server);
}
async function resume({ doc, win }: Awaited<ReturnType<typeof fixture>>) {
  doc.dispatchEvent(new win.Event("visibilitychange"));
  await Bun.sleep(30);
}

test("the tools caret reveals the existing actions and Escape returns focus to the caret", async () => {
  const { get, doc, win } = await fixture(song, saved);
  try {
    const toggle = get("tools-toggle");
    const tools = get("tools");
    expect(toggle.getAttribute("aria-controls")).toBe(tools.id);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(tools.hidden).toBe(true);
    toggle.click();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(tools.hidden).toBe(false);
    for (const id of ["library", "magnify", "bookmark", "ruby", "settings"]) {
      expect(tools.contains(get(id))).toBe(true);
      expect(get(id).hidden).toBe(false);
    }
    get("ruby").dispatchEvent(
      new win.PointerEvent("pointerdown", { bubbles: true }),
    );
    expect(tools.hidden).toBe(false);
    get("ruby").focus();
    get("ruby").dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(tools.hidden).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(doc.activeElement).toBe(toggle);
    toggle.click();
    get("lines").dispatchEvent(
      new win.PointerEvent("pointerdown", { bubbles: true }),
    );
    expect(tools.hidden).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});

test("folding playback keeps the song and return-to-verse button live across tracks", async () => {
  const device = await fixture(song, saved);
  const { get, win, controls, setSong } = device;
  try {
    const handle = get("controls-toggle");
    const panel = get("playback");
    const canvas = get("player").querySelector("canvas");
    expect(handle.getAttribute("aria-expanded")).toBe("true");
    handle.click();
    expect(handle.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hidden).toBe(true);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(get("player").querySelector("canvas")).toBe(canvas);
    get("scroll").dispatchEvent(new win.Event("touchmove"));
    expect(get("follow").hidden).toBe(false);
    expect(panel.contains(get("follow"))).toBe(false);
    get("follow").click();
    expect(get("follow").hidden).toBe(true);
    setSong({ ...song, id: "t".repeat(22), title: "Dawn - Instrumental" });
    await resume(device);
    expect(panel.hidden).toBe(true);
    expect(win.localStorage.getItem("playback-collapsed")).toBe("yes");
    handle.click();
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(panel.contains(get("follow"))).toBe(true);
    expect(controls).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

test("taps hint at the drawer and dragging a transport button never sends playback commands", async () => {
  const { get, win, controls } = await fixture(song, saved);
  try {
    const handle = get("controls-toggle");
    const footer = handle.parentElement!;
    const swipe = (target: HTMLElement, dy: number, cancel = false) => {
      for (const type of ["pointerdown", "pointermove", cancel ? "pointercancel" : "pointerup"]) {
        target.dispatchEvent(new win.PointerEvent(type, {
          bubbles: true,
          pointerId: 4, pointerType: "touch", isPrimary: true, button: 0,
          clientX: 195, clientY: 620 + (type === "pointerdown" ? 0 : dy),
        }));
      }
      if (!cancel) target.dispatchEvent(new win.MouseEvent("click", { detail: 1, bubbles: true }));
    };
    expect(footer.hasAttribute("data-hint")).toBe(false);
    swipe(get("elapsed"), 0);
    expect(footer.hasAttribute("data-hint")).toBe(true);
    swipe(get("transport"), 60, true);
    expect(get("playback").hidden).toBe(false);
    swipe(handle, 12);
    expect(get("playback").hidden).toBe(false);
    swipe(get("play"), 80);
    expect(get("playback").hidden).toBe(true);
    swipe(handle, -70);
    expect(get("playback").hidden).toBe(false);
    expect(controls).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

// One CSS pixel is 100 ms on the fixture's 45-second track. Driving the real
// progress control also drives the lyric clock without waiting for a frame.
function touchProgress({ get, win }: Awaited<ReturnType<typeof fixture>>) {
  const progress = get("progress");
  progress.getBoundingClientRect = () => new win.DOMRect(20, 0, 450, 44);
  return (type: string, seconds: number) =>
    progress.dispatchEvent(
      new win.PointerEvent(type, {
        pointerId: 1,
        pointerType: "touch",
        isPrimary: true,
        button: 0,
        bubbles: true,
        cancelable: true,
        clientX: 20 + seconds * 10,
      }),
    );
}

async function pickSeason(device: Awaited<ReturnType<typeof fixture>>, value: string) {
  device.get("settings").click();
  const picker = device.get("season") as any;
  picker.value = value;
  picker.dispatchEvent(new device.win.Event("change"));
  await Bun.sleep(15);
}

test("season follows word timing and scrubbing, with a per-track override shared across devices", async () => {
  const current = { ...song, title: "上を向いて歩こう", position: 6200 };
  const server = libraryServer({
    ...saved, source: "Personal", plain: "",
    synced: "[00:04]はるのひ\n[00:14]<00:14>空 <00:17>なつのひ\n[00:30]秋の日",
  });
  const [a, b] = await Promise.all([openDevice(server, current), openDevice(server, current)]);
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
    // An online refresh does not trigger the scrubber's visibility cancellation.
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
  const synced = "[00:03] One  more   time  \n[00:08] \n[00:18]\u00a0Next line\t\n[00:22]Last";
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
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 18000 }]);
    expect(stored().synced).toBe(synced);
  } finally {
    await win.happyDOM.close();
  }
});

test("word cues and breaks stay in the foreground over the same train", async ()=>{
  const device=await fixture(song,{
    ...saved,source:"Personal",plain:"",
    synced:"[00:08]  <00:08>Empieza <00:09.20>el <00:10>verano<00:11>  \n[00:13]\n[00:26]Canta conmigo",
  });
  const {get,win}=device;
  try{
    const lines=get("lines");
    const backdrop=get("player").querySelector(".rail-scene.backdrop canvas");
    expect(backdrop?.getAttribute("aria-hidden")).toBe("true");
    const point=touchProgress(device);
    const singing=()=>lines.querySelector(".active .singing")?.textContent?.trim();
    expect(lines.dataset.season).toBe("summer");
    expect(lines.children[0].textContent).toBe("Empieza el verano");
    point("pointerdown",8);
    expect(singing()).toBe("Empieza");
    point("pointermove",10.2);
    expect(singing()).toBe("verano");
    point("pointermove",9.45);
    expect(singing()).toBe("el");
    point("pointermove",11.1);
    expect(singing()).toBeUndefined();
    point("pointermove",15);
    expect(lines.querySelector(".interlude.counting")).toBeTruthy();
    expect(lines.querySelector("canvas")).toBeNull();
    expect(get("player").querySelector(".backdrop canvas")).toBe(backdrop);
    point("pointermove",26);
    expect(lines.querySelector(".active")?.textContent).toBe("Canta conmigo");
  }finally{await win.happyDOM.close();}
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
    // The last gap has no blank LRC row. Its cue belongs to the next verse.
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

test("a YouTube clipboard paste can be undone, pasted natively and saved with its timestamps on the same track", async () => {
  const copy = [
    "**27 segundos**",
    "**Era un día bueno Era un día cualquiera  Era un día bueno Pa empezar a cambiar&#xA0;**",
    "**35 segundos**",
    "**Se compró una navaja Solo pa chulear**",
    "**1 minuto y 8 segundos**",
    "**Si la abuela dice que te calles la boca**",
  ].join("\n");
  const { win, get, stored, controls } = await fixture(
    { ...song, duration: 160000 },
    undefined,
    undefined,
    async () => copy,
  );
  try {
    get("tools-toggle").click();
    get("magnify").click();
    get("paste").click();
    await Bun.sleep(15);
    const body = get("entry").querySelector("textarea")!;
    const lrc = body.value;
    expect(lrc).toStartWith("[00:27.000]Era un día bueno");
    expect(lrc).toContain("[00:35.000]Se compró una navaja");
    expect(lrc).toContain("[01:08.000]Si la abuela");
    expect(lrc).not.toMatch(/segundos|\*\*|&#xA0;/);
    expect(lrc.split("\n").length).toBeGreaterThan(3);
    expect(get("transcript").hidden).toBe(false);
    expect(get("transcript-status").textContent).toContain("3 marcas");
    expect(stored()).toBeNull();
    get("undo-transcript").click();
    expect(body.value).toBe(copy);
    expect(get("transcript").hidden).toBe(true);
    body.value = copy;
    body.dispatchEvent(
      new win.InputEvent("input", {
        inputType: "insertFromPaste",
        bubbles: true,
      }),
    );
    expect(body.value).toBe(lrc);
    expect(get("transcript").hidden).toBe(false);
    get("submit").click();
    await Bun.sleep(30);
    expect(stored().target).toBe(song.id);
    expect(stored().synced).toBe(lrc);
    expect(get("source").innerText).toContain("Aproximada");
    expect(get("lines").textContent).not.toContain("segundos");
    get("lines").querySelector<HTMLElement>("p:last-child")!.click();
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 68000 },
    ]);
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
      const { win, get, controls } = await fixture(song, {
        ...saved,
        source: "Personal",
        plain: "",
        synced: "[00:08] " + first + "  \n[00:13]\t" + second + "\u00a0",
      });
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
        expect(win.localStorage.getItem("katakana")).toBe("on");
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
        expect(win.localStorage.getItem("katakana")).toBe("off");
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
    ...saved, source: "Personal", plain: "",
    synced: "[00:07] <00:07>君と <00:08>Happy <00:09>Birthday、<00:10>東<00:10.50>京！ <00:11>\n[00:12]I love you\n[00:18]朝の歌",
  };
  const { get, win, controls } = await fixture(
    song, initial, undefined, undefined, undefined, undefined,
    { Worker: LocalWorker, katakana: true },
  );
  try {
    const lines = get("lines");
    const rows = [...lines.querySelectorAll("p")];
    const cue = rows[0].querySelector(".interlude");
    const limit = Date.now() + 10000;
    while (Date.now() < limit && (!rows[0].querySelector(".phonetic") ||
      !rows[0].querySelector("ruby:not(.phonetic)"))) await Bun.sleep(25);
    expect(workers).toHaveLength(2);
    expect([...rows[0].querySelectorAll("rt")].map((rt) => rt.textContent))
      .toEqual(["きみ", "ハッピー", "バースデー", "とうきょう"]);
    expect(rows[1].querySelectorAll("ruby.phonetic")).toHaveLength(3);
    expect(rows[2].querySelector("ruby.phonetic")).toBeNull();
    expect(rows[2].querySelector("ruby")).toBeTruthy();
    expect(rows[0].querySelector(".interlude")).toBe(cue);
    expect(rows[0].querySelectorAll(".syllable")).toHaveLength(4);
    expect(rows[0].querySelectorAll(".syllable")[3].querySelector("rt")?.textContent).toBe("とうきょう");
    get("ruby").click();
    expect(lines.classList.contains("no-ruby")).toBe(true);
    rows[0].querySelector(".phonetic rt")!.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 7000 }]);
    get("ruby").click();
    get("settings").click();
    get("katakana").click();
    expect(lines.querySelector(".phonetic")).toBeNull();
    expect(rows[0].querySelectorAll("rt")).toHaveLength(2);
    const copy = rows[0].cloneNode(true);
    copy.querySelectorAll("rt").forEach((r) => r.remove());
    expect(copy.textContent).toBe(mixed);
    expect(rows[1].textContent).toBe("I love you");
  } finally {
    for (const worker of workers) worker.terminate();
    await win.happyDOM.close();
  }
}, 15000);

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
function screenLock() {
  return {
    released: false,
    async release() {
      this.released = true;
    },
  };
}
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
test("two devices receive a retried mark and manually typed lyrics on the same paused song", async () => {
  const server = libraryServer();
  const [a, b] = await Promise.all([
    openDevice(server, song),
    openDevice(server, song),
  ]);
  try {
    server.failMarks = 1;
    a.get("lines")
      .querySelector<HTMLButtonElement>(".mark-instrumental")!
      .click();
    await Bun.sleep(550);
    expect(a.get("lines").textContent).toContain("Has marcado");
    await resume(b);
    expect(b.get("lines").textContent).toContain("Has marcado");
    b.get("magnify").click();
    b.get("paste").click();
    a.get("magnify").click();
    a.get("paste").click();
    await Bun.sleep(15);
    (b.get("body") as any).value = "Mi borrador";
    (a.get("body") as any).value = "Mi primer verso\nMi segundo verso";
    a.get("submit").click();
    await Bun.sleep(40);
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
    await resume(b);
    expect(server.stateReads).toBe(reads);
    expect(b.get("lines").firstChild).toBe(first);
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});
test("ongoing playback picks up a manual paste and a remote mark without changing tracks", async () => {
  const server = libraryServer(saved);
  const playing = { ...song, playing: true };
  const [a, b] = await Promise.all([
    openDevice(server, playing),
    openDevice(server, playing),
  ]);
  try {
    expect(b.get("lines").textContent).toContain("Three");
    a.get("magnify").click();
    a.get("paste").click();
    await Bun.sleep(15);
    (a.get("body") as any).value = "[00:04]Nueva letra\n[00:10]Otra línea";
    a.get("submit").click();
    await Bun.sleep(2400);
    expect(b.get("lines").textContent).toContain("Nueva letra");
    expect(b.get("lines").textContent).not.toContain("Three");
    b.get("settings").click();
    b.get("mark-instrumental").click();
    await Bun.sleep(30);
    await resume(a);
    expect(a.get("lines").textContent).toContain("Has marcado");
    expect(a.get("source").hidden).toBe(true);
    a.get("settings").click();
    expect(a.get("mark-instrumental").textContent).toBe(
      "Quitar la marca «Sin letra»",
    );
    a.get("mark-instrumental").click();
    await Bun.sleep(25);
    await resume(b);
    expect(b.get("lines").textContent).toContain("Otra línea");
  } finally {
    await Promise.all([a.win.happyDOM.close(), b.win.happyDOM.close()]);
  }
});
test("manual additions appear in an already open library without Spotify or a reload", async () => {
  const server = libraryServer();
  const [a, b] = await Promise.all([openDevice(server), openDevice(server)]);
  try {
    b.get("library").click();
    await Bun.sleep(40);
    expect(b.get("items").textContent).toContain("Aún no hay");
    a.get("library").click();
    a.get("new").click();
    (a.get("name") as any).value = "Texto propio";
    (a.get("body") as any).value = "Primer verso\nSegundo verso";
    a.get("submit").click();
    await Bun.sleep(3100);
    expect(b.get("items").textContent).toContain("Texto propio");
    b.get("items").querySelector("button")!.click();
    await Bun.sleep(25);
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
  const device = await fixture(song, { ...saved, source: "Personal", plain: "" });
  const { win, get, setSong, doc, controls } = device;
  try {
    const scene = doc.querySelector(".rail-scene")!;
    const canvas = scene.querySelector("canvas");
    const lines = get("lines");
    const verse = lines.children[1];
    const tap = (x: number, y: number) =>
      verse.dispatchEvent(new win.MouseEvent("click", { bubbles: true, detail: 1, clientX: x, clientY: y }));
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
    expect(scene.matches(".scenery:not(.backdrop):not(.instrumental)")).toBe(true);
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
    const pointer = (type: string, x: number) => verse.dispatchEvent(new win.PointerEvent(type, {
      bubbles: true, isPrimary: true, clientX: x, clientY: 90, button: 0,
    }));
    pointer("pointerdown", 200);
    pointer("pointermove", 245);
    tap(245, 90);
    expect(scene.classList.contains("plain")).toBe(true);
    expect(controls).toHaveLength(0);
    tap(245, 45);
    expect(controls).toEqual([{ id: song.id, action: "seek", position: 14000 }]);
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
    expect(win.localStorage.getItem("lyric-background")).toBe("on");
    get("scroll").dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter" }));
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
    expect(controls).toEqual([{ id: next.id, action: "seek", position: 20000 }]);
    await Bun.sleep(10);
    setSong(intro);
    await resume(device);
    expect(player.querySelector(".instrumental:not(.backdrop) canvas")).toBe(canvas);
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

test("missing lyrics use an explicit paste, preview and a single save for the current song", async () => {
  let reads = 0;
  const words = "Obro la porta\nArriba el dia\n\nSortim al carrer";
  const { win, get, stored } = await fixture(
    song,
    undefined,
    undefined,
    async () => {
      reads++;
      return words;
    },
  );
  try {
    expect(reads).toBe(0);
    (get("lines").querySelector(".empty button") as any).click();
    await Bun.sleep(10);
    expect(reads).toBe(1);
    expect(stored()).toBeNull();
    expect(get("paste-title").textContent).toBe(song.title);
    expect(get("paste-artist").textContent).toBe(song.artist);
    expect(get("entry-details").hidden).toBe(true);
    expect((get("body") as any).value).toBe(words);
    expect(get("submit").textContent).toBe("Guardar y usar");
    get("submit").click();
    await Bun.sleep(25);
    expect(stored().target).toBe(song.id);
    expect(stored().plain).toBe(words);
    expect(stored().synced).toContain("[00:");
    expect(get("lines").children.length).toBe(3);
    expect(get("bookmark").getAttribute("aria-pressed")).toBe("true");
  } finally {
    await win.happyDOM.close();
  }
});
test("denied clipboard and copied URLs do not save links or block native paste", async () => {
  for (const read of [
    async () => {
      throw Error("denied");
    },
    async () => "https://example.org/lyrics",
  ]) {
    const { win, get, doc, stored } = await fixture(
      song,
      undefined,
      undefined,
      read,
    );
    try {
      get("magnify").click();
      get("paste").click();
      await Bun.sleep(10);
      const body = get("body") as any;
      expect(body.value).toBe("");
      expect(doc.activeElement).toBe(body);
      body.value = "https://example.org/lyrics";
      get("submit").click();
      await Bun.sleep(5);
      expect(stored()).toBeNull();
      expect(get("save-error").textContent).toContain("enlace");
      body.value = "[00:02]First\n[00:07]Second";
      body.dispatchEvent(
        new win.InputEvent("input", { inputType: "insertFromPaste" }),
      );
      get("submit").click();
      await Bun.sleep(25);
      expect(stored().synced).toContain("[00:07.000]Second");
    } finally {
      await win.happyDOM.close();
    }
  }
});
test("a late paste cannot overwrite a newer edit", async () => {
  const pending = Promise.withResolvers<string>();
  const { win, get } = await fixture(
    song,
    undefined,
    undefined,
    () => pending.promise,
  );
  try {
    get("magnify").click();
    get("paste").click();
    const body = get("body") as any;
    body.value = "My edit";
    pending.resolve("Previous copy");
    await Bun.sleep(10);
    expect(body.value).toBe("My edit");
  } finally {
    await win.happyDOM.close();
  }
});
test("a cloud measurement for an estimated text restores reprises without altering the stored text", async () => {
  const pending = Promise.withResolvers<object>();
  const { win, get, controls, stored } = await fixture(
    song,
    saved,
    undefined,
    undefined,
    async ({ track }) => {
      expect(track.target).toBe(song.id);
      expect(track.lines).toEqual(["One!", "Two", "Three"]);
      return pending.promise;
    },
  );
  try {
    expect(get("lines").children.length).toBe(3);
    pending.resolve({
      timing: {
        duration: song.duration,
        starts: [2200, 4400, 6600],
        rests: [9000, 24000],
        reprises: [{ index: 0, ms: 18000 }],
      },
    });
    await Bun.sleep(25);
    expect(get("lines").children.length).toBe(6);
    expect(get("lines").children[4].textContent).toBe("One!");
    expect(get("source").innerText).toContain("Sincronizada");
    expect(stored()).toEqual(saved);
    get("lines").children[4].click();
    await Bun.sleep(15);
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 18000 },
    ]);
  } finally {
    await win.happyDOM.close();
  }
});
test("manual timestamps and free text never trigger cloud jobs", async () => {
  let jobs = 0;
  for (const entry of [
    { ...saved, source: "Texto libre", synced: "" },
    { ...saved, source: "Personal", plain: "" },
  ]) {
    const { win } = await fixture(
      song,
      entry,
      undefined,
      undefined,
      async () => {
        jobs++;
        return {};
      },
    );
    await win.happyDOM.close();
  }
  expect(jobs).toBe(0);
});

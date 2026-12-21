import { test, expect } from "bun:test";
import { Window, type HTMLElement, type HTMLInputElement } from "happy-dom";
import { passportRequest, type Encounter, type PassportDelta } from "./src/passport-state";
import { languages } from "./src/language";
import { passportEdition } from "./generated/site";
import { translations } from "./src/locales/catalog";
import { parseLrc } from "./src/timing";
import { stamp } from "./src/sync";
import { mergeReadings, readingRequest, type ReadingState } from "./src/reading-state";
import {
  lyricPreferenceRequest, mergeLyricPreferences, validLyricChoice,
  type LyricPreferenceRequest, type LyricPreferences,
} from "./src/lyric-preferences";
const html = await Bun.file("dist/index.html").text(),
  // Resolve the player's optional, root-relative module against the same build.
  js = (await Bun.file("dist/app.js").text()).replace(
    /import\("(\/word-effects-[a-z0-9]+\.js)"\)/,
    (_, path) => `import(${JSON.stringify(new URL("./dist" + path, import.meta.url).href)})`,
  );
function libraryServer(initial?: object) {
  return {
    saved: (initial || null) as any,
    flags: new Map<string, boolean>(),
    seasons: new Map<string, string>(),
    readings: new Map<string, ReadingState>(),
    lyricPreferences: new Map<string, LyricPreferences>(),
    preferenceRequests: [] as LyricPreferenceRequest[],
    preferencePackets: new Set<(event: object) => void>(),
    passport: { version: 0, entries: [] } as PassportDelta,
    pendingPassport: undefined as Promise<void> | undefined,
    pendingLibrary: undefined as Promise<void> | undefined,
    pendingReading: undefined as Promise<void> | undefined,
    offlineReadings: false,
    readingPackets: new Set<(event: object) => void>(),
    failSeason: false,
    disconnection: undefined as object | undefined,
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
  lookup?: (query: { id?: number; q?: string; title?: string }) => Promise<object[]>,
  readText?: () => Promise<string>,
  align?: (body: any) => Promise<object>,
  server = libraryServer(initial),
  readingOptions?: { Worker: typeof Worker; katakana: boolean; legacy?: Record<string, string> },
  options: {
    languages?: string[]; language?: string; view?: string; motion?: boolean; date?: number;
    guest?: boolean; forbidden?: boolean; storage?: Record<string, string>;
    eraseAfter?: number; epoch?: number; standalone?: boolean;
    clock?: ReturnType<typeof deviceClock>;
    frames?: ReturnType<typeof playbackFrames>;
  } = {},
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
  for (const [name, value] of Object.entries(options.storage ?? {}))
    win.localStorage.setItem(name, value);
  if (options.language) win.localStorage.setItem("yomi:language", options.language);
  if (options.view) win.localStorage.setItem("lyric-background", options.view);
  if (readingOptions?.katakana) win.localStorage.setItem("katakana", "on");
  if (readingOptions?.legacy) {
    for (const [key, value] of Object.entries(readingOptions.legacy))
      win.localStorage.setItem("readings:" + key, value);
  }
  const desktop = Object.assign(new win.EventTarget(), { matches: false, media: "" });
  const landscape = Object.assign(new win.EventTarget(), { matches: false, media: "" });
  const viewport = Object.assign(new win.EventTarget(), { height: 393, scale: 1, offsetTop: 0 });
  Object.defineProperty(win, "visualViewport", { value: viewport });
  const calendar = options.date === undefined ? Date : new Proxy(Date, {
    construct: (target, args) => Reflect.construct(target, args.length ? args : [options.date]),
  });
  const navigator = {
    standalone: options.standalone,
    languages: options.languages ?? [],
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
  if (options.guest) doc.documentElement.dataset.profile = "guest";
  if (options.epoch) doc.documentElement.dataset.epoch = String(options.epoch);
  const get = (id: string) => doc.getElementById(id) as HTMLElement;
  const controls: object[] = [];
  const requests: string[] = [];
  const { flags, trackVersions } = server;
  const version = (id: string) => trackVersions.get(id) ?? 0;
  const bump = (id: string) => {
    trackVersions.set(id, version(id) + 1);
    return version(id);
  };
  const preferences = (target: string) => server.lyricPreferences.get(target) ?? { version: 0 };
  const applyPreferences = (request: LyricPreferenceRequest, saved = false) => {
    const { target } = request;
    const previous = preferences(target);
    const protectSaved = server.saved?.target === target && previous.choice === undefined &&
      request.imports?.choice !== undefined && request.edits?.choice === undefined;
    const state = mergeLyricPreferences(previous, protectSaved
      ? { ...request, edits: { ...request.edits, choice: null } }
      : request);
    if (saved || state.version !== previous.version) {
      server.lyricPreferences.set(target, state);
      for (const receive of server.preferencePackets)
        receive({ type: "lyric-preferences", target, state });
    }
    return state;
  };
  let searches = 0;
  let alternatives = 0;
  win.fetch = (async (url: string, opts: any) => {
    requests.push(url);
    if (options.epoch) url = url.replace(/[?&]epoch=\d+$/, "");
    if (options.guest) url = url.replace(/[?&]view=guest$/, "");
    let result: any = [];
    const body = JSON.parse(opts?.body ?? "{}");
    if (url === "/api/disconnect") server.disconnection = body;
    if (url === "/api/now")
      result = {
        eraseAfter: options.eraseAfter,
        connected: song !== undefined,
        forbidden: options.forbidden,
        song,
        serverTime: 1000,
        trackRevision: song ? version((song as { id: string }).id) : undefined,
        lyricPreferences: song ? preferences((song as { id: string }).id) : undefined,
        displayPreferences: preferences("display"),
        readingVersion: song ? server.readings.get((song as { id: string }).id)?.version : undefined,
        seasonOverride: song ? server.seasons.get((song as { id: string }).id) ?? null : undefined,
      };
    if (url === "/api/passport") {
      if (!passportRequest(body)) return new Response(null, { status: 400 });
      if (server.pendingPassport) await server.pendingPassport;
      if ((body.edition ?? 0) !== passportEdition) return new Response(null, { status: 409 });
      if (body.read && server.passport.unread) {
        const unread = server.passport.unread.filter(key => !body.read!.includes(key));
        if (unread.length !== server.passport.unread.length) {
          server.passport.unread = unread;
          server.passport.version++;
        }
      }
      result = { ...server.passport, edition: passportEdition };
    }
    if (url === "/api/readings") {
      if (!readingRequest(body)) return new Response(null, { status: 400 });
      if (server.offlineReadings) throw Error("offline");
      const state = server.readings.get(body.target) ?? { version: 0, values: {} };
      result = mergeReadings(state, body);
      if (state !== result) {
        server.readings.set(body.target, result);
        for (const receive of server.readingPackets)
          receive({ type: "readings", target: body.target, state: result });
      }
      if (server.pendingReading) await server.pendingReading;
    }
    if (url === "/api/lyric-preferences") {
      if (opts.method !== "POST" || !lyricPreferenceRequest(body))
        return new Response(null, { status: 400 });
      server.preferenceRequests.push(body);
      result = applyPreferences(body);
    }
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
      if ("id" in body && !validLyricChoice(body.id))
        return new Response(null, { status: 400 });
      result = await lookup(body);
      if ("id" in body)
        result = result.filter((item: any) => item.id === body.id).slice(0, 1);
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
        lyricPreferences: body.target
          ? applyPreferences({ target: body.target, edits: { choice: null } }, true)
          : undefined,
      };
    }
    const { saved } = server;
    if (url.startsWith("/api/library")) {
      if (server.pendingLibrary) await server.pendingLibrary;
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
            lyricPreferences: preferences(body.target),
            readings: server.readings.get(body.target),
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
    "Date",
    "setTimeout",
    "clearTimeout",
    "performance",
    js,
  )(
    win,
    doc,
    win.localStorage,
    win.location,
    navigator,
    (query: string) => {
      if (query.includes("pointer: fine")) return Object.assign(desktop, { media: query });
      if (query.includes("orientation: landscape")) return Object.assign(landscape, { media: query });
      if (query === "(pointer: coarse)") return { matches: !desktop.matches };
      return { matches: !options.motion };
    },
    options.frames?.request ?? (() => 0),
    win.fetch,
    win.history,
    server.socket,
    readingOptions?.Worker ?? globalThis.Worker,
    calendar,
    options.clock?.setTimeout ?? setTimeout,
    options.clock?.clearTimeout ?? clearTimeout,
    options.frames ?? performance,
  );
  await Bun.sleep(40);
  return {
    get,
    win,
    doc,
    navigator,
    controls,
    requests,
    layoutQuery: desktop.media,
    phoneQuery: landscape.media,
    viewport,
    setLandscape(active: boolean) {
      landscape.matches = active;
      landscape.dispatchEvent(new win.Event("change"));
    },
    setDesktop(wide: boolean) {
      desktop.matches = wide;
      desktop.dispatchEvent(new win.Event("change"));
    },
    setSong(next: object | null) {
      song = next;
    },
    searches: () => searches,
    alternatives: () => alternatives,
    flags,
    stored: () => server.saved,
  };
}
test("privacy opens from both entry points without losing the current sheet", async () => {
  const { get, doc, win } = await fixture();
  try {
    const initial = doc.querySelector<HTMLAnchorElement>("#start .privacy-link")!;
    expect(initial.getAttribute("href")).toBe("/privacy");
    initial.click();
    expect(get("sheet").dataset.page).toBe("privacy");
    expect(get("privacy").hidden).toBe(false);
    expect(get("privacy").querySelectorAll("details").length).toBe(5);
    get("close").click();
    get("settings").click();
    get("prefs").querySelector<HTMLElement>(".privacy-link")!.click();
    expect(get("sheet-title").textContent).toBe("Tu privacidad");
    get("up").click();
    expect(get("sheet").dataset.page).toBe("prefs");
    expect(win.location.pathname).toBe("/");
  } finally { await win.close(); }
});

test("a disconnected profile gets a localized deadline and can reconnect without re-entering the client ID", async () => {
  const eraseAfter = Date.UTC(2027, 0, 19, 16, 32);
  for (const guest of [true, false]) {
    const { get, win, requests } = await fixture(undefined, undefined, undefined,
      undefined, undefined, undefined, undefined, { guest, eraseAfter, languages: ["ja"] });
    try {
      const cutoff = new Intl.DateTimeFormat("ja", { dateStyle: "medium", timeStyle: "short" }).format(eraseAfter);
      expect(get("start").hidden).toBe(false);
      expect(get("reconnect-deadline").hidden).toBe(false);
      expect(get("reconnect-deadline").textContent).toContain(cutoff);
      expect(get("reconnect-deadline").textContent).not.toContain("{date}");
      let submits = 0;
      get("reconnect-form").addEventListener("submit", e => { e.preventDefault(); submits++; });
      get("link").click();
      expect(submits).toBe(1);
      expect(get("setup").hidden).toBe(true);
      get("settings").click();
      expect(get("settings-deadline").textContent).toContain(cutoff);
      expect(requests.some(url => url.includes("disconnect"))).toBe(false);
    } finally { await win.close(); }
  }
});

test("erasing a profile needs confirmation and an old device cannot restore its song data", async () => {
  const id = "x".repeat(22);
  for (const guest of [false, true]) {
    const prefix = guest ? "yomi:guest:" : "";
    const other = guest ? "" : "yomi:guest:";
    const storage = {
      [prefix + "readings:" + id]: JSON.stringify({ [JSON.stringify(["二人", 0, "二人"])]: "ふたり" }),
      [prefix + "yomi:passport:1:pending:cat:0"]: "old",
      [prefix + "yomi:history:1:offset:" + id]: "500",
      [prefix + "yomi:history:2:offset:" + id]: "700",
      [prefix + "katakana"]: "on",
      [prefix + "yomi:history:1:lyric-prefs:display"]: "old",
      [other + "lyric-prefs:display"]: "keep",
      [other + "readings:" + id]: "keep",
      [other + "yomi:passport:1:pending:cat:0"]: "keep",
    };
    const server = libraryServer();
    const { get, win, requests } = await fixture(null, undefined, undefined,
      undefined, undefined, server, undefined, { guest, epoch: 2, storage });
    try {
      expect(server.readings.size).toBe(0);
      expect(win.localStorage.getItem(prefix + "readings:" + id)).toBeNull();
      expect(win.localStorage.getItem(prefix + "yomi:passport:1:pending:cat:0")).toBeNull();
      expect(win.localStorage.getItem(prefix + "yomi:history:1:offset:" + id)).toBeNull();
      expect(win.localStorage.getItem(prefix + "yomi:history:2:offset:" + id)).toBeNull();
      expect(win.localStorage.getItem(prefix + "yomi:history:2:lyric-prefs:" + id)).toBeTruthy();
      expect(server.lyricPreferences.get(id)?.offset).toBe(700);
      expect(win.localStorage.getItem(prefix + "yomi:history:1:lyric-prefs:display")).toBeNull();
      expect(win.localStorage.getItem(other + "lyric-prefs:display")).toBe("keep");
      expect(win.localStorage.getItem(other + "readings:" + id)).toBe("keep");
      expect(win.localStorage.getItem(other + "yomi:passport:1:pending:cat:0")).toBe("keep");
      expect(win.localStorage.getItem(prefix + "katakana")).toBeNull();
      expect(server.lyricPreferences.get("display")?.katakana).toBeUndefined();
      expect(requests.filter(p => p.startsWith("/api/")).every(p => p.includes("epoch=2"))).toBe(true);
      get("settings").click();
      const button = get("disconnect").querySelector("button")!;
      button.click();
      expect(get("sheet").dataset.page).toBe("confirm");
      expect(get("subject").textContent).toContain("pasaporte");
      get("cancel").click();
      expect(get("sheet").dataset.page).toBe("prefs");
      expect(requests.some(url => url.includes("disconnect"))).toBe(false);
      button.click();
      get("accept").click();
      await Bun.sleep(20);
      expect(requests.filter(url => url.includes("disconnect"))).toHaveLength(1);
      expect(server.disconnection).toEqual({ confirm: "erase-profile" });
      // The fake server returns no new profile epoch. Never claim success.
      expect(get("disconnect-error").hidden).toBe(false);
      expect(get("disconnect-error").textContent).toContain("Vuelve a intentarlo");
      expect(button.disabled).toBe(false);
      button.click();
      expect(get("disconnect-error").hidden).toBe(true);
    } finally { await win.close(); }
  }
});

test("guest signs in directly and never uploads the owner's pending edits", async () => {
  const outgoing: string[] = [];
  const server = libraryServer();
  server.socket = class {
    constructor(url: string) { outgoing.push(url); }
    close() {}
  };
  const target = "a".repeat(22);
  const key = JSON.stringify(["二人", 0, "二人"]);
  const correction = JSON.stringify({ [key]: "ふたり" });
  const { win, doc, get, requests } = await fixture(
    undefined, undefined, undefined, undefined, undefined, server, undefined, {
      guest: true, languages: ["ja"], language: "ca",
      storage: {
        ["readings:" + target]: correction, furigana: "on",
        ["yomi:guest:readings:" + "b".repeat(22)]: correction,
      },
    },
  );
  try {
    expect(doc.documentElement.lang).toBe("ja");
    expect(server.readings.has(target)).toBe(false);
    expect(server.readings.get("b".repeat(22))?.values[key]).toBe("ふたり");
    expect(win.localStorage.getItem("readings:" + target)).toBe(correction);
    expect(requests).toContain("/api/now?view=guest");
    expect(requests.filter(url => url.startsWith("/api/")).every(url => url.endsWith("view=guest"))).toBe(true);
    expect(outgoing[0]).toEndWith("/api/live?view=guest");
    expect(get("start").hidden).toBe(false);
    const form = doc.querySelector<HTMLFormElement>('form[action^="/api/connect"]')!;
    let submits = 0;
    form.addEventListener("submit", event => { event.preventDefault(); submits++; });
    get("link").click();
    get("connect").click();
    expect(submits).toBe(2);
    expect(get("setup").hidden).toBe(true);
    expect(form.action).toEndWith("/api/connect?view=guest");
    expect(get("client").hasAttribute("disabled")).toBe(true);
    expect(doc.querySelector('form[action="/logout?view=guest"]')).toBeTruthy();
    expect(get("disconnect").getAttribute("action")).toBe("/api/disconnect?view=guest");
    get("ruby").click();
    await Bun.sleep(0);
    expect(win.localStorage.getItem("yomi:guest:lyric-prefs:display")).toBeTruthy();
    expect(server.lyricPreferences.get("display")?.furigana).toBe(false);
    expect(win.localStorage.getItem("furigana")).toBe("on");
  } finally { await win.close(); }
});

test("Spotify can accept consent but refuse access to a listener missing from the allowlist", async () => {
  const { win, get } = await fixture(
    null, undefined, undefined, undefined, undefined, undefined, undefined,
    { guest: true, forbidden: true, languages: ["en"] },
  );
  try {
    expect(get("initial").textContent).toContain("invited account");
    expect(get("initial").hidden).toBe(false);
    expect(get("start").hidden).toBe(false);
    expect(get("idle").hidden).toBe(true);
  } finally { await win.close(); }
});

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
test("the first library opening reserves space while the list and passport resolve separately", async () => {
  const css = await Bun.file("dist/style.css").text();
  for (const [width, height] of [[393, 852], [1440, 900]]) {
    const list = Promise.withResolvers<void>();
    const passport = Promise.withResolvers<void>();
    const server = libraryServer({ id: "1", title: "La canción", artist: "Artista" });
    server.pendingLibrary = list.promise;
    server.pendingPassport = passport.promise;
    const { get, win, doc, setDesktop } = await fixture(null, undefined, undefined, undefined, undefined, server);
    try {
      win.happyDOM.setViewport({ width, height });
      win.happyDOM.settings.disableComputedStyleRendering = false;
      const style = doc.createElement("style");
      style.textContent = css;
      doc.head.append(style);
      setDesktop(width >= 900);
      get("library").click();
      await Bun.sleep(10);
      const measure = () => {
        const summary = win.getComputedStyle(get("passport-summary"));
        const panels = win.getComputedStyle(get("panels"));
        return {
          height: win.getComputedStyle(get("sheet")).height,
          scroll: panels.overflowY,
          gutter: panels.getPropertyValue("scrollbar-gutter"),
          summary: [summary.display, summary.minHeight],
        };
      };
      const first = measure();
      expect(first.height).toBeTruthy();
      expect(first.scroll).toBe("auto");
      expect(first.gutter).toBe("stable");
      expect(first.summary).toEqual(["block", "16px"]);
      expect(get("items").textContent).toBe("Cargando…");
      expect(get("passport-summary").textContent).toBe("");
      get("new").focus();
      list.resolve();
      await Bun.sleep(15);
      expect(get("items").textContent).toContain("La canción");
      expect(measure()).toEqual(first);
      passport.resolve();
      await Bun.sleep(15);
      expect(get("passport-summary").textContent).toBe("0 de 30 pasajeros");
      expect(measure()).toEqual(first);
      expect(doc.activeElement).toBe(get("new"));
      get("open-passport").click();
      expect(measure().height).not.toBe(first.height);
      get("up").click();
      expect(measure()).toEqual(first);
    } finally {
      list.resolve();
      passport.resolve();
      await win.happyDOM.close();
    }
  }
});
test("the passport updates live, hides unknown outfits and keeps the library navigation intact", async () => {
  const server = libraryServer();
  const sockets = new Set<(event: object) => void>();
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    emit = (event: object) => this.onmessage?.({ data: JSON.stringify(event) });
    constructor() { sockets.add(this.emit); }
    close() { sockets.delete(this.emit); }
  };
  const { get, win, controls } = await fixture(null, undefined, undefined, undefined, undefined, server,
    undefined, { date: +new Date(2026, 11, 20, 12) });
  try {
    get("library").click();
    get("open-passport").click();
    await Bun.sleep(20);
    const seats = get("passenger-grid").children;
    expect(seats.length).toBe(30);
    const note = get("passport-today");
    expect(get("passenger-grid").nextElementSibling).toBe(note);
    expect(note.hidden).toBeFalse();
    expect(note.textContent).toBe("Disponibles por tiempo limitado");
    expect(seats[0].getAttribute("aria-describedby")).toBe(note.id);
    expect(get("passenger-grid").querySelectorAll("button[data-today]")).toHaveLength(5);
    expect(get("passport-empty").hidden).toBeFalse();
    expect(note.nextElementSibling).toBe(get("passport-empty"));
    expect(get("passport-empty").querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(get("passport-empty").querySelector("span")?.textContent).toContain("tren a la vista");
    expect(get("passenger-number").textContent).toBe("0 de 30");
    expect(seats[0].getAttribute("aria-label")).not.toContain("Kappa");
    seats[0].click();
    expect(get("rail-ticket").hidden).toBeTrue();
    expect(get("sheet-title").textContent).toBe("Pasajero 01");
    const designs = get("designs").children;
    expect(designs.length).toBe(6);
    expect(designs[5].getAttribute("aria-pressed")).toBe("true");
    expect(get("seasonal-dates").textContent).toContain("Puede aparecer hoy");
    designs[5].click();
    expect(get("design-name").textContent).toBe("Por descubrir");
    expect(get("blank-ticket").hidden).toBeFalse();
    expect(get("seasonal-hint").hidden).toBeFalse();
    expect(get("seasonal-clue").textContent).toBe("Al sonar los villancicos");
    expect(get("seasonal-dates").textContent).toContain("20");
    expect(get("seasonal-dates").textContent).toContain("26");
    expect(designs[5].getAttribute("aria-describedby")).toBe("seasonal-hint");
    expect(designs[5].hasAttribute("data-seasonal")).toBeTrue();
    expect(get("passenger").textContent).not.toContain("Papá Kappa");
    designs[3].click();
    expect(get("seasonal-hint").hidden).toBeTrue();
    expect(get("blank-label").hidden).toBeFalse();
    designs[5].click();
    expect(get("seasonal-hint").hidden).toBeFalse();
    expect(sockets.size).toBeGreaterThan(0);
    server.passport = { version: 1, entries: [
      { id: "kappa", look: 5, at: Date.UTC(2026, 11, 19, 23, 34), zone: -60,
        title: "上を向いて歩こう", artist: "坂本九", side: "right", season: "winter", track: "y".repeat(22) },
    ] };
    for (const receive of sockets) receive({ type: "passport", ...server.passport, edition: passportEdition });
    expect(get("design-name").textContent).toBe("Papá Kappa");
    expect(get("seasonal-hint").hidden).toBeTrue();
    expect(designs[5].hasAttribute("data-seasonal")).toBeFalse();
    expect(designs[5].hasAttribute("aria-describedby")).toBeFalse();
    expect(get("sheet-title").textContent).toBe("Kappa");
    expect(get("design-count").textContent).toBe("1 de 6 diseños");
    expect(get("trip-title").textContent).toBe("上を向いて歩こう");
    expect(get("trip-artist").textContent).toBe("坂本九");
    expect(get("rail-ticket").textContent).not.toContain("Primer viaje");
    expect(get("rail-ticket").contains(get("ticket-grain"))).toBeTrue();
    expect(get("trip-date").getAttribute("datetime")).toBe("2026-12-20");
    expect(get("blank-ticket").hidden).toBeTrue();
    expect(get("rail-ticket").hidden).toBeFalse();
    designs[3].click();
    expect(get("passenger").textContent).not.toContain("dorado");
    expect(get("rail-ticket").hidden).toBeTrue();
    expect(get("trip-title").textContent).toBe("");
    get("up").click();
    await Bun.sleep(10);
    expect(get("passport").hidden).toBeFalse();
    expect(get("design-number").textContent).toBe("1 de 160");
    expect(get("passport-empty").hidden).toBeTrue();
    seats[0].click();
    expect(get("design-name").textContent).toBe("Papá Kappa");
    get("up").click();
    get("up").click();
    await Bun.sleep(10);
    expect(get("saved").hidden).toBeFalse();
    expect(get("passport-summary").textContent).toBe("1 de 30 pasajeros");
    expect(controls).toHaveLength(0);
    get("close").click();
  } finally {
    await win.happyDOM.close();
  }
});
test("Pasaportes retains every unseen design across reopen and prioritizes the matching portrait in either order", async () => {
  const base: Encounter = {
    id: "kappa", look: 0, at: Date.UTC(2026, 11, 19), zone: 0, title: "Snow",
    artist: "Test", side: "right", season: "winter", track: "p".repeat(22),
  };
  for (const latest of [0, 3]) {
    const server = libraryServer();
    const earlier = 3 - latest;
    server.passport = {
      version: 1, unread: ["kappa:0", "kappa:3", "cat:0"],
      entries: [{ ...base, look: earlier }, { ...base, look: latest, at: base.at + 80000 },
        { ...base, id: "cat", side: "left" }],
    };
    const device = () => fixture(null, undefined, undefined, undefined, undefined, server,
      undefined, { date: +new Date(2026, 11, 20, 12) });
    const phone = await device();
    try {
      const { get } = phone;
      expect(get("ride-unread").textContent).toBe("3 diseños por ver");
      expect(get("ride-peeks").hidden).toBeTrue();
      get("library").click();
      await Bun.sleep(8);
      expect(get("passport-summary").textContent).toBe("3 diseños por ver");
      get("open-passport").click();
      await Bun.sleep(10);
      expect(get("sheet-title").textContent).toBe("Pasaportes");
      const grid = get("passenger-grid");
      const kappa = grid.children[0];
      expect(grid.querySelectorAll("[data-new-ride]")).toHaveLength(2);
      expect(kappa.getAttribute("data-new-ride")).toBe("2");
      expect(kappa.getAttribute("data-picture")).toBe("kappa:" + latest + "+");
      expect(kappa.hasAttribute("data-today")).toBeTrue();
      expect(server.passport.unread).toHaveLength(3);
      kappa.click();
      await Bun.sleep(6);
      expect(get("designs").children[latest].getAttribute("aria-pressed")).toBe("true");
      expect(get("designs").children[earlier].hasAttribute("data-new-ride")).toBeTrue();
      expect(server.passport.unread).toHaveLength(2);
      get("up").click();
      await Bun.sleep(8);
      expect(kappa.getAttribute("data-picture")).toBe("kappa:" + earlier + "+");
      expect(kappa.getAttribute("data-new-ride")).toBe("");
    } finally { await phone.win.happyDOM.close(); }
    const reopened = await device();
    try {
      const { get } = reopened;
      expect(get("ride-unread").textContent).toBe("2 diseños por ver");
      get("library").click();
      get("open-passport").click();
      await Bun.sleep(10);
      const grid = get("passenger-grid");
      grid.children[0].click();
      expect(get("designs").children[earlier].getAttribute("aria-pressed")).toBe("true");
      get("up").click();
      await Bun.sleep(8);
      expect(grid.children[0].hasAttribute("data-new-ride")).toBeFalse();
      expect(get("ride-unread").textContent).toBe("1 diseño por ver");
      expect(get("library").getAttribute("aria-describedby")).toBe("ride-unread");
      grid.querySelector<HTMLElement>("button[data-new-ride]")!.click();
      await Bun.sleep(6);
      expect(server.passport.unread).toEqual([]);
      expect(get("library").hasAttribute("aria-describedby")).toBeFalse();
      expect(get("open-passport").hasAttribute("data-new-ride")).toBeFalse();
      expect(get("tools-toggle").closest("header")!.hasAttribute("data-new-ride")).toBeFalse();
    } finally { await reopened.win.happyDOM.close(); }
  }
});
test("closing the last unread ticket restores the song on phones and preserves both wide toolbars", async () => {
  for (const layout of ["phone", "landscape", "desktop"]) {
    const server = libraryServer();
    server.passport = {
      version: 1, unread: ["cat:0"],
      entries: [{
        id: "cat", look: 0, at: Date.UTC(2026, 3, 9), zone: 0, title: "Spring Express",
        artist: "Haru & Sora", side: "right", season: "spring", track: "p".repeat(22),
      }],
    };
    const device = await fixture(song, saved, undefined, undefined, undefined, server);
    const { get, win, doc } = device;
    try {
      const phone = layout === "phone";
      if (phone) get("tools-toggle").click();
      if (layout === "landscape") device.setLandscape(true);
      if (layout === "desktop") device.setDesktop(true);
      for (const inspect of [false, true]) {
        get("library").focus();
        get("library").click();
        get("open-passport").click();
        await Bun.sleep(8);
        const pending = get("passenger-grid").querySelector<HTMLElement>("button[data-new-ride]")!;
        if (inspect) pending.click();
        expect(get("tools").hidden).toBeFalse();
        get("close").click();
        await Bun.sleep(8);
        const folded = phone && inspect;
        expect(get("tools").hidden).toBe(folded);
        expect(get("tools-toggle").getAttribute("aria-expanded")).toBe(String(!folded));
        if (folded) expect(doc.activeElement).toBe(get("tools-toggle"));
      }
      expect(get("title").textContent).toBe(song.title);
      expect(server.passport.unread).toEqual([]);
    } finally { await win.happyDOM.close(); }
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
test("Space frees player focus and toggles playback once without seeking or scrolling", async () => {
  const device = await fixture({ ...song, position: 7000, playing: true }, {
    ...saved, source: "Personal", plain: "",
  });
  const { win, doc, get, controls } = device;
  try {
    device.setDesktop(true);
    const scroller = get("scroll");
    const verse = get("lines").children[1];
    const range = get("progress").querySelector("input")!;
    const press = (repeat = false) => doc.activeElement!.dispatchEvent(
      new win.KeyboardEvent("keydown", { key: " ", code: "Space", repeat, bubbles: true, cancelable: true }),
    );
    scroller.dispatchEvent(new win.Event("wheel"));
    scroller.scrollTop = 64;
    for (const target of [scroller, verse, range, get("skip"), get("play"), doc.body]) {
      target.focus();
      const before = controls.length;
      expect(press()).toBeFalse();
      expect(doc.activeElement).toBe(doc.body);
      expect(press(true)).toBeFalse();
      await Bun.sleep(5);
      expect(controls).toHaveLength(before + 1);
      expect(controls.at(-1)).toEqual({ id: song.id, action: before % 2 ? "play" : "pause" });
      expect(scroller.scrollTop).toBe(64);
      expect(get("follow").hidden).toBeFalse();
    }
  } finally {
    await win.happyDOM.close();
  }
});

test("Space keeps the train-only view and leaves shortcuts, composition, and dialogs alone", async () => {
  const device = await fixture(song, { ...saved, source: "Personal", plain: "" },
    undefined, undefined, undefined, undefined, undefined, { view: "scenery" });
  const { get, win, doc, controls } = device;
  try {
    const scroller = get("scroll");
    const press = (options = {}) => doc.activeElement!.dispatchEvent(
      new win.KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true, ...options }),
    );
    scroller.focus();
    for (const modifier of ["metaKey", "altKey", "ctrlKey", "shiftKey", "isComposing"])
      expect(press({ [modifier]: true })).toBeTrue();
    expect(doc.activeElement).toBe(scroller);
    expect(controls).toHaveLength(0);
    expect(press()).toBeFalse();
    expect(get("lines").inert).toBeTrue();
    expect(doc.activeElement).toBe(doc.body);
    expect(controls).toEqual([{ id: song.id, action: "play" }]);
    scroller.focus();
    expect(press({ key: "Enter" })).toBeFalse();
    expect(get("lines").inert).toBeFalse();
    get("magnify").click();
    for (const target of [get("q"), get("close")]) {
      target.focus();
      expect(press()).toBeTrue();
      expect(doc.activeElement).toBe(target);
    }
    expect(controls).toHaveLength(1);
  } finally {
    await win.happyDOM.close();
  }
});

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

// Advance only the app's timers, leaving the test runner and other devices alone.
function deviceClock() {
  let now = 0, next = 0;
  const jobs = new Map<number, { at: number; run: () => void }>();
  return {
    setTimeout(run: () => void, after = 0) {
      jobs.set(++next, { at: now + after, run });
      return next;
    },
    clearTimeout(id: number) { jobs.delete(id); },
    async advance(ms: number) {
      now += ms;
      for (const [id, job] of jobs) {
        if (job.at > now) continue;
        jobs.delete(id);
        job.run();
      }
      await Bun.sleep(0);
    },
  };
}

function preferenceServer(initial?: object) {
  const server = libraryServer(initial);
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    emit = (packet: object) => this.onmessage?.({ data: JSON.stringify(packet) });
    constructor() { server.preferencePackets.add(this.emit); }
    close() { server.preferencePackets.delete(this.emit); }
  };
  return server;
}

test("two sessions share furigana, katakana, word effects and frequency without changing the song", async () => {
  const server = preferenceServer({
    ...saved, plain: "", source: "Personal",
    synced: "[00:03]Hola, corazón\n[00:14]Yo quiero volver a casa",
  });
  server.lyricPreferences.set("display", { version: 2, mode: "all" });
  const [a, b] = await Promise.all([openDevice(server, song), openDevice(server, song)]);
  const frequency = (device: typeof a, mode: string) =>
    device.get("word-effect-modes").querySelector<HTMLInputElement>(`input[value="${mode}"]`)!;
  try {
    // happy-dom has no canvas renderer. Only the first context check runs on a paused song.
    for (const { doc } of [a, b]) {
      const create = doc.createElement.bind(doc);
      doc.createElement = ((tag: string) => {
        const node = create(tag);
        if (tag === "canvas") Object.defineProperty(node, "getContext", { value: () => ({}) });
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
      furigana: false, katakana: true, effects: true, mode: "some",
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
    ...saved, target: "", source: "Personal", synced: "",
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
  const [a, b] = await Promise.all([0, 1].map(() =>
    fixture(song, undefined, undefined, undefined, undefined, server, undefined, { clock })));
  const edits = () => server.preferenceRequests.filter(r => r.target === song.id && r.edits);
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
    expect(edits().at(-1)).toEqual({ target: song.id, edits: { offset: -300 } });
    expect(preview(a, 14.2)).toBe("One!");

    // B missed the reset over the socket. Its next snapshot has the same track revision.
    a.get("settings").click();
    a.get("offset").click();
    await clock.advance(350);
    expect(server.lyricPreferences.get(song.id)?.offset).toBe(0);
    expect(edits()).toHaveLength(3);
    expect(b.get("offset").innerText).toBe("-0,3 s");
    Object.defineProperty(b.doc, "hidden", { value: false, configurable: true });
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

const standardTake = { ...song, id: 21, synced: "[00:03]Standard take\n[00:14]Second" };
const concertTake = { ...song, id: 42, title: "Dawn (Live)", synced: "[00:04]Concert take\n[00:15]Second" };

test("a lyric choice outside suggestions travels by ID and a later save supersedes it on replay", async () => {
  const server = preferenceServer();
  server.lyricPreferences.set(song.id, { version: 1, offset: 400 });
  const requested: number[] = [];
  const [a, b] = await Promise.all([
    fixture(song, undefined, async ({ q, id }) =>
      q === "Concert" || id === concertTake.id ? [concertTake] : [standardTake],
      undefined, undefined, server),
    fixture(song, undefined, async ({ id }) => {
      if (id === undefined) return [standardTake];
      requested.push(id);
      return [concertTake];
    }, undefined, undefined, server),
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
    a.get("find").dispatchEvent(new a.win.Event("submit", { cancelable: true }));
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
    expect(server.lyricPreferences.get(song.id)).toEqual({ version: 3, offset: 400, choice: null });
    await resume(b);
    expect(b.get("lines").textContent).toContain("Personal take");
    // A delayed event for the discarded version must not displace the new library entry.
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
  const reset = "d".repeat(22), other = "e".repeat(22);
  server.lyricPreferences.set(reset, { version: 3, offset: 0, choice: null });
  const storage = {
    ["version:" + song.id]: "42", ["offset:" + song.id]: "300",
    ["version:" + reset]: "42", ["offset:" + reset]: "-400",
    ["version:" + other]: "42", ["offset:" + other]: "-500",
  };
  const device = await fixture(song, undefined,
    async ({ id }) => id ? [concertTake] : [standardTake],
    undefined, undefined, server, undefined, { storage });
  try {
    expect(device.get("lines").textContent).toContain("One!");
    expect(device.get("bookmark").getAttribute("aria-pressed")).toBe("true");
    expect(device.get("offset").innerText).toBe("+0,3 s");
    expect(server.lyricPreferences.get(other)).toEqual({ version: 1, offset: -500, choice: 42 });
    device.setSong({ ...song, id: reset });
    await resume(device);
    expect(device.get("lines").textContent).toContain("Standard take");
    expect(device.get("offset").innerText).toBe("0,0 s");
    expect(server.lyricPreferences.get(reset)).toEqual({ version: 3, offset: 0, choice: null });
    device.setSong({ ...song, id: other });
    await resume(device);
    expect(device.get("lines").textContent).toContain("Concert take");
    expect(device.get("offset").innerText).toBe("-0,5 s");
    expect(server.preferenceRequests.filter(r => r.target === other)).toHaveLength(1);
  } finally {
    await device.win.happyDOM.close();
  }
});

test("an unavailable lyric choice keeps the existing library entry intact", async () => {
  const server = preferenceServer({ ...saved, source: "Personal", plain: "" });
  server.lyricPreferences.set(song.id, { version: 2, offset: 300, choice: 42 });
  const queries: number[] = [];
  const device = await fixture(song, undefined, async ({ id }) => {
    if (id !== undefined) queries.push(id);
    return [standardTake]; // A different ID is filtered out on the exact lookup.
  }, undefined, undefined, server);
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

test("resizing into the desktop player preserves the verse, cover and mobile drawer preference", async () => {
  const image = "https://i.scdn.co/image/normal";
  const imageLarge = "https://i.scdn.co/image/large";
  const device = await fixture(
    { ...song, image, imageLarge, position: 15000 }, { ...saved, source: "Personal", plain: "" },
  );
  const { get, win, doc, setDesktop, controls } = device;
  try {
    const phone = "(orientation: landscape) and (min-width: 540px) and (max-height: 600px) and (pointer: coarse)";
    expect(device.phoneQuery).toBe(phone);
    expect(device.layoutQuery).toBe("(min-width: 900px) and (min-height: 480px) and (pointer: fine)");
    expect(await Bun.file("dist/style.css").text()).toContain(phone);
    const point = touchProgress(device);
    point("pointerdown", 16);
    point("pointercancel", 16);
    const verse = get("lines").querySelector(".active")!;
    const canvas = get("player").querySelector(".rail-scene canvas");
    const header = doc.querySelector("header")!;
    const art = get("art");
    expect(verse?.textContent).toBe("Two");
    expect(art.getAttribute("src")).toBe(image);
    expect(get("lyric-view").hidden).toBeTrue();
    get("controls-toggle").click();
    expect(get("playback").hidden).toBeTrue();
    setDesktop(true);
    expect(header.contains(get("song"))).toBeFalse();
    expect(get("player").contains(get("song"))).toBeTrue();
    expect(get("brand").hidden).toBeFalse();
    expect(get("tools-toggle").hidden).toBeTrue();
    expect(get("tools").hidden).toBeFalse();
    expect(get("controls-toggle").hidden).toBeTrue();
    expect(get("playback").hidden).toBeFalse();
    expect(art.getAttribute("src")).toBe(imageLarge);
    doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape" }));
    get("scroll").dispatchEvent(new win.PointerEvent("pointerdown", { bubbles: true }));
    expect(get("tools").hidden).toBeFalse();
    const view = get("lyric-view");
    expect(view.hidden).toBeFalse();
    expect(view.dataset.view).toBe("both");
    view.click();
    expect(view.dataset.view).toBe("plain");
    view.click();
    expect(get("lines").inert).toBeTrue();
    expect(get("source").hidden).toBeTrue();
    view.click();
    expect(get("lines").inert).toBeFalse();
    expect(get("source").hidden).toBeFalse();
    expect(get("lines").querySelector(".active")).toBe(verse);
    expect(get("player").querySelector(".rail-scene canvas")).toBe(canvas);
    setDesktop(false);
    expect(header.contains(get("song"))).toBeTrue();
    expect(get("brand").hidden).toBeTrue();
    expect(get("tools-toggle").hidden).toBeFalse();
    expect(get("tools").hidden).toBeTrue();
    expect(get("lyric-view").hidden).toBeTrue();
    expect(get("controls-toggle").hidden).toBeFalse();
    expect(get("playback").hidden).toBeTrue();
    expect(art.getAttribute("src")).toBe(image);
    expect(get("lines").querySelector(".active")).toBe(verse);
    expect(controls).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

test("desktop falls back to the small cover, then the vinyl, and hides lyric views for instrumentals", async () => {
  const image = "https://i.scdn.co/image/normal";
  const device = await fixture({ ...song, image, imageLarge: image + "-large" }, saved);
  const { get, win, setSong, setDesktop } = device;
  try {
    setDesktop(true);
    const art = get("art");
    art.dispatchEvent(new win.Event("error"));
    expect(art.getAttribute("src")).toBe(image);
    expect(get("spotify").hidden).toBeFalse();
    art.dispatchEvent(new win.Event("error"));
    expect(get("spotify").hidden).toBeTrue();
    expect(get("song").querySelector(".sleeve")).toBeTruthy();
    setSong({ ...song, id: "v".repeat(22), title: "Dawn (Instrumental)", image });
    await resume(device);
    expect(get("spotify").hidden).toBeFalse();
    expect(get("lyric-view").hidden).toBeTrue();
    expect(get("player").querySelector(".rail-scene.instrumental")).toBeTruthy();
    expect(get("playback").hidden).toBeFalse();
  } finally {
    await win.happyDOM.close();
  }
});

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

test("non-pointer activation keeps the drawer and return-to-verse button accessible across tracks", async () => {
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

function drawerGesture({ win }: Awaited<ReturnType<typeof fixture>>) {
  return (target: HTMLElement, dy = 0, dx = 0, end = "pointerup") => {
    for (const type of ["pointerdown", "pointermove", end]) {
      target.dispatchEvent(new win.PointerEvent(type, {
        bubbles: true,
        pointerId: 4, pointerType: "touch", isPrimary: true, button: 0,
        clientX: 195 + (type === "pointerdown" ? 0 : dx),
        clientY: 620 + (type === "pointerdown" ? 0 : dy),
      }));
    }
    // WebKit may send a compatibility click after a touch, even after a drag.
    if (end === "pointerup")
      target.dispatchEvent(new win.MouseEvent("click", { detail: 1, bubbles: true }));
  };
}

test("landscape keeps the cover and track in the header while the controls slide away", async () => {
  const device = await fixture(
    { ...song, image: "https://i.scdn.co/image/normal", position: 15000 },
    { ...saved, source: "Personal", plain: "" },
  );
  const { win, get, doc, controls, setLandscape } = device;
  const swipe = drawerGesture(device);
  try {
    const point = touchProgress(device);
    point("pointerdown", 16);
    point("pointercancel", 16);
    const verse = get("lines").querySelector(".active")!;
    const handle = get("controls-toggle");
    const row = get("playback");
    expect(verse?.textContent).toBe("Two");
    setLandscape(true);
    const header = doc.querySelector("header")!;
    for (const id of ["progress", "transport"])
      expect(row.contains(get(id))).toBeTrue();
    expect(header.querySelector(".sleeve")).toBeTruthy();
    expect(header.contains(get("art"))).toBeTrue();
    expect(header.contains(get("title"))).toBeTrue();
    expect(header.contains(get("artist"))).toBeTrue();
    expect(get("brand").hidden).toBeTrue();
    expect(get("tools").hidden).toBeFalse();
    expect(handle.hidden).toBeFalse();
    swipe(get("play"), 40);
    expect(row.hidden).toBeTrue();
    expect(row.hasAttribute("inert")).toBeTrue();
    expect(get("song").hidden).toBeFalse();
    expect(get("spotify").hidden).toBeFalse();
    expect(get("spotify").getAttribute("href")).toBe("https://open.spotify.com/track/" + song.id);
    expect(get("title").textContent).toBe(song.title);
    expect(get("artist").textContent).toBe(song.artist);
    expect(handle.getAttribute("aria-expanded")).toBe("false");
    expect(get("tools").hidden).toBeFalse();
    swipe(handle);
    expect(row.hidden).toBeTrue();
    swipe(handle, -48);
    expect(row.hidden).toBeFalse();
    swipe(get("elapsed"), 42);
    expect(row.hidden).toBeTrue();
    setLandscape(false);
    expect(header.contains(get("song"))).toBeTrue();
    expect(get("song").contains(get("art"))).toBeTrue();
    expect(get("song").querySelector(".sleeve")).toBeTruthy();
    expect(get("song").hidden).toBeFalse();
    setLandscape(true);
    expect(header.contains(get("art"))).toBeTrue();
    expect(header.contains(get("title"))).toBeTrue();
    expect(row.hidden).toBeTrue();
    swipe(handle, -50);
    expect(get("lines").querySelector(".active")).toBe(verse);
    expect(controls).toEqual([]);
    swipe(get("play"), 3);
    expect(controls).toEqual([{ id: song.id, action: "play" }]);
  } finally { await win.happyDOM.close(); }
});

test("landscape follows iOS height on resume and rotation without retaining portrait or zoom offsets", async () => {
  const device = await fixture(song, saved);
  const { win, get, viewport, setLandscape } = device;
  try {
    const height = () => get("player").parentElement!.style.getPropertyValue("--visible-height");
    expect(height()).toBe("");
    setLandscape(true);
    expect(height()).toBe("393px");
    viewport.height = 334;
    win.dispatchEvent(new win.Event("pageshow"));
    expect(height()).toBe("334px");
    viewport.height = -1;
    viewport.dispatchEvent(new win.Event("resize"));
    expect(height()).toBe("334px");
    viewport.scale = 2;
    viewport.height = 167;
    viewport.dispatchEvent(new win.Event("resize"));
    expect(height()).toBe("334px");
    viewport.scale = 1;
    viewport.height = 393;
    viewport.dispatchEvent(new win.Event("resize"));
    expect(height()).toBe("393px");
    setLandscape(false);
    expect(height()).toBe("");
    expect(get("player").querySelector("#song")).toBeNull();
  } finally { await win.happyDOM.close(); }
});

test("an installed phone returning to portrait clears only the stray page offset", async () => {
  const device = await fixture(song, saved, undefined, undefined, undefined, undefined, undefined,
    { standalone: true });
  const { win, get, viewport, setLandscape } = device;
  try {
    let outer = 0;
    Object.defineProperties(win, {
      scrollY: { get: () => outer },
      scrollTo: { value: ({ top }: { top: number }) => { outer = top; } },
    });
    setLandscape(true);
    const lyrics = get("scroll");
    lyrics.dispatchEvent(new win.Event("wheel"));
    lyrics.scrollTop = 421;
    outer = 59;
    viewport.height = 852;
    setLandscape(false);
    expect(outer).toBe(0);
    expect(lyrics.scrollTop).toBe(421);
    expect(get("player").parentElement!.style.getPropertyValue("--visible-height")).toBe("");
    outer = 59;
    viewport.scale = 1.5;
    viewport.dispatchEvent(new win.Event("resize"));
    expect(outer).toBe(59);
    viewport.scale = 1;
    get("settings").click();
    viewport.dispatchEvent(new win.Event("resize"));
    expect(outer).toBe(59);
    get("close").click();
    viewport.dispatchEvent(new win.Event("resize"));
    expect(outer).toBe(0);
    expect(lyrics.scrollTop).toBe(421);
  } finally { await win.happyDOM.close(); }
});

test("transport taps with small finger movements send one command and never show the handle", async () => {
  const device = await fixture(song, saved);
  const { get, win, controls } = device;
  const gesture = drawerGesture(device);
  try {
    const footer = get("controls-toggle").parentElement!;
    for (const [id, dy, dx] of [
      ["play", 0, 0], ["play", 9, 2], ["previous", -3, 9], ["skip", 2, -8],
    ] as const) {
      gesture(get(id), dy, dx);
      await Bun.sleep(10);
      expect(footer.hasAttribute("data-hint")).toBe(false);
      expect(get("playback").hidden).toBe(false);
    }
    expect(controls).toEqual(
      ["play", "pause", "previous", "next"].map((action) => ({ id: song.id, action })),
    );
    expect(win.localStorage.getItem("playback-collapsed")).toBeNull();
  } finally {
    await win.happyDOM.close();
  }
});

test("only vertical drags change the drawer, even if a click follows release", async () => {
  const device = await fixture(song, saved);
  const { get, win, controls } = device;
  const swipe = drawerGesture(device);
  try {
    const handle = get("controls-toggle");
    const footer = handle.parentElement!;
    expect(footer.hasAttribute("data-hint")).toBe(false);
    swipe(get("elapsed"));
    expect(footer.hasAttribute("data-hint")).toBe(true);
    swipe(handle);
    handle.dispatchEvent(new win.PointerEvent("click", {
      bubbles: true, detail: 0, pointerType: "touch",
    }));
    expect(get("playback").hidden).toBe(false);
    swipe(get("transport"), 60, 0, "pointercancel");
    swipe(handle, 60, 0, "lostpointercapture");
    swipe(get("previous"), 35, 70);
    expect(get("playback").hidden).toBe(false);
    swipe(handle, 27);
    expect(get("playback").hidden).toBe(false);
    swipe(get("play"), 28);
    expect(get("playback").hidden).toBe(true);
    swipe(handle);
    swipe(handle, -8);
    expect(get("playback").hidden).toBe(true);
    expect(win.localStorage.getItem("playback-collapsed")).toBe("yes");
    swipe(handle, -70);
    expect(get("playback").hidden).toBe(false);
    expect(controls).toEqual([]);
    swipe(get("skip"));
    expect(controls).toEqual([{ id: song.id, action: "next" }]);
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
    expect(stored().plain).toStartWith("[re:Yomi YouTube]\n");
    expect(parseLrc(stored().plain)).toHaveLength(3);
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
    ...saved, source: "Personal", plain: "",
    synced: "[00:07] <00:07>君と <00:08>Hap<00:08.50>py <00:09>Birthday、<00:10>東<00:10.50>京！ <00:11>\n[00:12]I love you\n[00:18]朝の歌",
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
    expect(rows[0].querySelectorAll(".syllable")).toHaveLength(5);
    expect([...rows[0].querySelectorAll(".syllable")].slice(1, 3).map(n => n.textContent))
      .toEqual(["Hap", "py "]);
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
    expect(win.localStorage.getItem("lyric-background")).toBe("scenery");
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
test("a partially timed recording highlights only between trusted starts and preserves seeking", async () => {
  const synced = "the fire of the moon\nthe tiny train rolls\na missing line\nwe are here today\nthe end";
  const { win, get, controls } = await fixture(song, {
    ...saved, source: "Personal", synced, plain: "",
    timing: { duration: song.duration, starts: [2000, 4000, 6000, 8000, 10000],
      rests: [], matched: 4, unmatched: [2] },
  }, undefined, undefined, undefined, undefined, undefined, { motion: true });
  try {
    const rows = Array.from(get("lines").children);
    expect(get("source").innerText).toContain("Aproximada");
    expect(rows.map(row => !!row.querySelector(".syllable"))).toEqual([true, false, false, true, false]);
    expect(rows.map(row => row.textContent).join("\n")).toBe(synced);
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

// Keep the production PWA, the two storage areas and the edit dialog real.
// The tokenizer here returns the same two tokens on each device.
const readingSample = {
  ...saved,
  id: "00000000-0000-4000-8000-000000000002",
  source: "Personal", plain: "", synced: "[00:03]空色\n[00:18]海",
};
const sky = JSON.stringify(["空色", 0, "空"]);
const shade = JSON.stringify(["空色", 1, "色"]);
function readingDevice(
  server: ReturnType<typeof libraryServer>,
  current: object | null = song,
  legacy?: Record<string, string>,
) {
  class Tokens {
    onmessage?: (event: any) => void;
    postMessage({ id, lines }: any) {
      const result = lines.map((line: string) => Array.from(line, text => ({
        text, reading: text === "空" ? "そら" : text === "色" ? "いろ" : "うみ",
      })));
      queueMicrotask(() => this.onmessage?.({ data: { id, result } }));
    }
  }
  return fixture(current, undefined, undefined, undefined, undefined, server,
    { Worker: Tokens as any, katakana: false, legacy });
}
type ReadingDevice = Awaited<ReturnType<typeof readingDevice>>;
function displayed(device: ReadingDevice) {
  return [...device.get("lines").querySelectorAll("rt")].map(rt => rt.textContent);
}
function correct({ get, win }: ReadingDevice, index: number, reading: string) {
  get("settings").click();
  get("edit").click();
  get("lines").querySelectorAll<HTMLElement>("ruby")[index].click();
  expect(get("reading").hidden).toBe(false);
  if (!reading) get("reset").click();
  else {
    (get("kana") as any).value = reading;
    get("fix").dispatchEvent(new win.Event("submit", { cancelable: true }));
  }
}
test("furigana edits and resets travel live between devices without fetching lyrics again", async () => {
  const server = libraryServer(readingSample);
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    emit = (event: object) => this.onmessage?.({ data: JSON.stringify(event) });
    constructor() { server.readingPackets.add(this.emit); }
    close() { server.readingPackets.delete(this.emit); }
  };
  const a = await readingDevice(server), b = await readingDevice(server);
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
    expect(server.readings.get(song.id)?.values).toEqual({ [sky]: null, [shade]: "しき" });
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
  const a = await readingDevice(server), b = await readingDevice(server);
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
    server.pendingReading = new Promise(resolve => { unblock = resolve; });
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
  test("saved lyrics use the same readings when opened manually, target " + (target || "unbound"), async () => {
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
      expect([...server.readings.keys()]).toEqual([target || readingSample.id]);
    } finally {
      await a.win.happyDOM.close();
      await b.win.happyDOM.close();
    }
  });
}

test("all language settings relabel the player live without touching the song, controls, saved lyrics or markup", async () => {
  const own = { ...saved, source: "Personal", plain: "", synced: "[00:02]Ajustes\n[00:06]Guardar\n[00:11]Idioma" };
  const device = await fixture(
    { ...song, title: "Letra", artist: "Idioma" }, own,
    undefined, undefined, undefined, undefined, undefined,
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
    expect(credits.getAttribute("href")).toBe("https://www.fvila.dev/work/yomi/");
    expect(credits.getAttribute("target")).toBe("_blank");
    expect(credits.getAttribute("rel")).toContain("noreferrer");
    for (const [language, catalog] of Object.entries(translations)) {
      choose(language);
      expect(credits.textContent?.trim()).toBe(catalog["Créditos"]);
      expect(doc.documentElement.lang).toBe(language);
      expect(doc.title).toBe(catalog["Yomi · Letras"]);
      expect(get("sheet-title").textContent).toBe(catalog["Ajustes"]);
      expect(get("language").getAttribute("aria-label")).toBe(catalog["Idioma"]);
      expect(get("play").getAttribute("aria-label")).toBe(catalog["Reproducir"]);
      expect(get("bookmark").getAttribute("aria-label")).toBe(catalog["Ver letra guardada"]);
      expect(get("word-effects-note").textContent).toBe(catalog["Algunas palabras se animan al sonar"]);
      expect(get("source").innerText).toBe(catalog["Personal"] + " · " + catalog["Sincronizada"]);
      expect(get("tools-toggle").getAttribute("aria-label")).toBe(catalog["Mostrar herramientas"]);
      expect(get("body").getAttribute("placeholder")).toBe(catalog["Pega aquí la letra"]);
      expect(get("setup").querySelector("p")!.textContent).toBe(
        catalog["Añade esta dirección en {link} como Redirect URI."].replace("{link}", "Spotify Developers"),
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
  const device = await fixture(song, { ...saved, source: "Personal", plain: "" },
    undefined, undefined, undefined, undefined, undefined,
    { language: "ja", languages: ["es-ES"] });
  const { get, win, doc } = device;
  try {
    expect(doc.documentElement.lang).toBe("ja");
    expect(get("library").getAttribute("aria-label")).toBe(translations.ja["Biblioteca"]);
    get("library").click();
    get("open-passport").click();
    await Bun.sleep(15);
    expect(get("passport-empty").querySelector("span")?.textContent).toBe(
      translations.ja["Pon una canción con el tren a la vista para descubrir pasajeros."],
    );
    get("passenger-grid").children[3].click();
    get("designs").children[4].click();
    expect(get("seasonal-clue").textContent).toBe(translations.ja["Cuando florecen los cerezos"]);
    const ja = new Intl.DateTimeFormat("ja", { day: "numeric", month: "short" });
    expect(get("seasonal-dates").textContent).toContain(
      ja.formatRange(new Date(2026, 2, 25), new Date(2026, 3, 7)),
    );
    expect(get("design-name").textContent).toBe(translations.ja["Por descubrir"]);
    get("close").click();
    get("settings").click();
    get("resync").click();
    expect(get("sheet-title").textContent).toBe(translations.ja["Editar letra"]);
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
  const device = await fixture(song, undefined, async () => ref, undefined, undefined, server,
    undefined, { view: "scenery" });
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
    get("scroll").dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter" }));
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
  const device = await fixture(song,
    { ...saved, plain: raw },
    async () => [
      { ...song, id: 10, synced: "[00:05]Different\n[00:10]Version" },
      { ...song, id: 11, duration: song.duration + 1000, synced: rich },
    ],
    undefined, async () => { jobs++; return {}; });
  const { get, win, controls } = device;
  try {
    expect(device.searches()).toBe(1);
    expect(jobs).toBe(0);
    expect(get("source").innerText).toContain("Sincronizada");
    expect(get("lines").children[1].textContent).toBe("Two words!");
    expect(get("lines").children[1].querySelectorAll(".syllable")).toHaveLength(2);
    get("lines").children[1].click();
    expect(controls).toEqual([{ action: "seek", id: song.id, position: 11000 }]);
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
    expect(get("sheet-title").textContent).toBe(translations.ja["¿Descartar los cambios?"]);
    expect(get("accept").textContent).toBe(translations.ja.Descartar);
    expect(get("items").textContent).toBe(translations.ja["Aún no hay letras guardadas."]);
    get("cancel").click();
    expect(get("sheet-title").textContent).toBe(translations.ja["Nueva letra"]);
    expect(area.value).toBe("Letra\nGuardar\n君と");
    expect(controls).toHaveLength(0);
  } finally {
    await win.happyDOM.close();
  }
});

test("an active word fills in place and follows a drag in both directions", async () => {
  const device = await fixture(song, {
    ...saved, source: "Personal", plain: "",
    synced: "[00:03]Un <00:04>tren <00:05>azul<00:06>\n[00:07]En el mar",
  }, undefined, undefined, undefined, undefined, undefined, { motion: true });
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
  const synced = "[00:04]春の日\n[00:10]空を見る\n[00:14]思い出す夏の日\n[00:17]風に舞う\n[00:20]秋の日";
  const rows = parseLrc(synced);
  const summer = createWordClock(rows)(2, rows[3].ms).onset(rows[2].text.indexOf("夏"));
  expect(summer).toBeGreaterThan(rows[2].ms);
  const device = await fixture(
    { ...song, title: "上を向いて歩こう" },
    { ...saved, source: "Personal", plain: "", synced },
    undefined, undefined, undefined, undefined, undefined, { motion: true },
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

// Drive real player frames without a seek or an extra Spotify sample.
function playbackFrames() {
  let now = 1000;
  const pending: FrameRequestCallback[] = [];
  return {
    now: () => now,
    request: (draw: FrameRequestCallback) => pending.push(draw),
    advance(ms: number) {
      now += ms;
      for (const draw of pending.splice(0)) draw(now);
    },
  };
}

test("the first sample after dragging cannot replay a verse, even when the seek took 750 ms", async () => {
  const frames = playbackFrames();
  const server = libraryServer({
    ...saved, plain: "", source: "Personal",
    synced: "[00:01]One\n[00:16]Two\n[00:30.8]Three",
  });
  const ack = Promise.withResolvers<number>();
  server.control = () => ack.promise;
  const playing = { ...song, playing: true, position: 8000 };
  const device = await fixture(
    playing, undefined, undefined, undefined, undefined, server, undefined, { frames },
  );
  try {
    const point = touchProgress(device);
    const verse = () => device.get("lines").querySelector(".active")?.textContent;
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
    expect(device.controls).toEqual([{ action: "seek", position: 30000, id: song.id }]);
    // A real seek from Spotify must still move the highlight immediately.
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
    { ...song, playing: true, position: 18000 }, undefined, undefined,
    undefined, () => ready.promise, server, undefined, { frames },
  );
  try {
    frames.advance(40);
    const verse = () => device.get("lines").querySelector(".active")?.textContent;
    expect(verse()).toBe("Two");
    ready.resolve({ timing: {
      duration: song.duration, starts: [5000, 20000, 31000], rests: [23600],
    } });
    await Bun.sleep(0);
    frames.advance(40);
    expect(verse()).toBe("Two");
    const next = { ...song, id: "u".repeat(22), title: "Next", playing: true, position: 18000 };
    server.saved = {
      ...saved, id: "next", target: next.id, source: "Personal",
      plain: "", synced: "[00:01]Before\n[00:12]Now\n[00:28]After",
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
    const plain = "At the station\nInside the train\nPast the river\nUnder the moon\nBeyond the hills\nAlong the line";
    const item = { ...saved, duration: playing.duration, plain, updated: 7 };
    const server = libraryServer(item);
    const frames = playbackFrames();
    const ready = Promise.withResolvers<void>();
    const starts = [1400, 5200, 7200, 10300, 14300, 15700];
    const lookup = async () => {
      if (kind !== "reference") return [];
      await ready.promise;
      const synced = plain.split("\n").map((line, i) => stamp(starts[i]) + line).join("\n");
      return [{ ...playing, id: 81, synced }];
    };
    const timing = {
      duration: playing.duration, starts, rests: [],
      ...(kind === "words" ? {
        words: [{ ms: 5200, marks: [{ at: 7, ms: 5900 }, { at: 11, ms: 6500 }] }],
      } : {}),
      ...(kind === "reprise" ? { reprises: [{ index: 1, ms: 13000 }] } : {}),
    };
    const align = async () => {
      if (kind === "reference" || kind === "refresh") return {};
      await ready.promise;
      return { timing };
    };
    const device = await fixture(
      playing, undefined, lookup, undefined, align, server, undefined, { frames, motion: true },
    );
    const { get, win, controls } = device;
    try {
      const lines = get("lines");
      const active = () => lines.querySelector(".active");
      frames.advance(40);
      const singing = active();
      expect(singing?.textContent).toBe("Inside the train");
      if (kind === "refresh") {
        // Another device saved a measurement without changing the lyrics.
        server.saved = { ...item, timing };
        server.trackVersions.set(playing.id, 1);
        device.setSong({ ...playing, position: 4040 });
        await resume(device);
        expect(server.stateReads).toBe(2);
      } else {
        ready.resolve();
        await Bun.sleep(0);
      }
      // The measured second line starts at 5.2s. Applying it retroactively
      // at 4s used to play the first line and then the second all over again.
      frames.advance(80);
      expect(active()?.textContent).toBe("Inside the train");
      frames.advance(1200);
      expect(active()).toBe(singing);
      if (kind === "words") expect(singing?.querySelector(".syllable")).toBeNull();
      frames.advance(1480); // 6.8s, between the old and new third verse starts.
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
      // A deliberate replay now uses the corrected start, not the estimate.
      lines.children[1].click();
      expect(controls).toEqual([{ action: "seek", id: playing.id, position: starts[1] }]);
      if (kind === "words")
        expect(active()?.querySelector(".singing")?.textContent?.trim()).toBe("Inside");
    } finally {
      await win.happyDOM.close();
    }
  });
}

test("a live furigana fix updates ruby without singing the previous syllable again", async () => {
  const text = "明日の春まで";
  const synced = "[00:01]" + text + "\n[00:03.60]冬を待つ\n[00:06.50]またね";
  const server = preferenceServer({ ...saved, source: "Personal", plain: "", synced });
  const frames = playbackFrames();
  class Tokens {
    onmessage?: (event: any) => void;
    postMessage({ id }: any) {
      const result = [
        [{ text: "明日", reading: "あした" }, { text: "の" }, { text: "春", reading: "はる" }, { text: "まで" }],
        [{ text: "冬を待つ" }], [{ text: "またね" }],
      ];
      queueMicrotask(() => this.onmessage?.({ data: { id, result } }));
    }
  }
  const device = await fixture({ ...song, title: "Winter", playing: true, position: 2000 },
    undefined, undefined, undefined, undefined, server,
    { Worker: Tokens as any, katakana: false }, { frames, motion: true });
  try {
    const lines = device.get("lines");
    const singing = () => lines.querySelector(".active .singing")?.textContent;
    // 春 starts at 2.067s with あした and 2.194s with みょうにち.
    frames.advance(120);
    expect(singing()).toContain("春");
    expect(lines.dataset.season).toBe("spring");
    const key = JSON.stringify([text, 0, "明日"]);
    for (const push of server.preferencePackets)
      push({ type: "readings", target: song.id, state: { version: 1, values: { [key]: "みょうにち" } } });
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

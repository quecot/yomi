import { expect } from "bun:test";
import { Window, type HTMLElement } from "happy-dom";
import { passportRequest, type PassportDelta } from "../src/passport-state";
import { passportEdition } from "../generated/site";
import {
  mergeReadings,
  readingRequest,
  type ReadingState,
} from "../src/reading-state";
import {
  mergeLyricPreferences,
  lyricPreferenceRequest,
  validLyricChoice,
  type LyricPreferenceRequest,
  type LyricPreferences,
} from "../src/lyric-preferences";
import { waitUntil } from "./globals";

export { waitUntil };

const html = await Bun.file(
  new URL("../dist/index.html", import.meta.url),
).text();
const js = (
  await Bun.file(new URL("../dist/app.js", import.meta.url)).text()
).replace(
  /import\("(\/word-effects-[a-z0-9]+\.js)"\)/,
  (_, path: string) =>
    `import(${JSON.stringify(new URL("../dist" + path, import.meta.url).href)})`,
);

export const song = {
  id: "c".repeat(22),
  title: "Dawn",
  artist: "Test",
  album: "Album",
  duration: 45000,
  position: 0,
  playing: false,
  at: 1000,
};

export const saved = {
  ...song,
  id: "entry",
  target: song.id,
  source: "Estimada",
  plain: "One!\nTwo\nThree",
  synced: "[00:03]One!\n[00:14]Two\n[00:30]Three",
};

export const ref = [
  { ...song, synced: "[00:05]One\n[00:20]Two\n[00:31]Three" },
];
export const instrumental = { ...song, id: "instrumental", instrumental: true };
export const standardTake = {
  ...song,
  id: 21,
  synced: "[00:03]Standard take\n[00:14]Second",
};
export const concertTake = {
  ...song,
  id: 42,
  title: "Dawn (Live)",
  synced: "[00:04]Concert take\n[00:15]Second",
};

export function libraryServer(initial?: object) {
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
    wanikani: async (_body: import("../wanikani").WaniKaniRequest) => ({
      connected: false,
      learned: null as string | null,
      refreshIn: 86400000,
    }),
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

export function preferenceServer(initial?: object) {
  const server = libraryServer(initial);
  server.socket = class {
    readyState = 0;
    onmessage?: (message: { data: string }) => void;
    emit = (packet: object) =>
      this.onmessage?.({ data: JSON.stringify(packet) });
    constructor() {
      server.preferencePackets.add(this.emit);
    }
    close() {
      server.preferencePackets.delete(this.emit);
    }
  };
  return server;
}

export function deviceClock() {
  let now = 0;
  let next = 0;
  const jobs = new Map<number, { at: number; run: () => void }>();
  return {
    setTimeout(run: () => void, after = 0) {
      jobs.set(++next, { at: now + after, run });
      return next;
    },
    clearTimeout(id: number) {
      jobs.delete(id);
    },
    async advance(ms: number) {
      now += ms;
      for (;;) {
        let readyId: number | undefined;
        let readyAt = Infinity;
        for (const [id, job] of jobs) {
          if (job.at <= now && job.at < readyAt) {
            readyId = id;
            readyAt = job.at;
          }
        }
        if (readyId === undefined) break;
        const job = jobs.get(readyId)!;
        jobs.delete(readyId);
        job.run();
        await Promise.resolve();
      }
      await Bun.sleep(0);
    },
  };
}

export function playbackFrames() {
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

export async function fixture(
  songInput?: object | null,
  initial?: object,
  lookup?: (query: {
    id?: number;
    q?: string;
    title?: string;
  }) => Promise<object[]>,
  readText?: () => Promise<string>,
  align?: (body: any) => Promise<object>,
  server = libraryServer(initial),
  readingOptions?: {
    Worker: typeof Worker;
    katakana: boolean;
    legacy?: Record<string, string>;
  },
  options: {
    languages?: string[];
    language?: string;
    view?: string;
    motion?: boolean;
    date?: number;
    guest?: boolean;
    forbidden?: boolean;
    storage?: Record<string, string>;
    eraseAfter?: number;
    epoch?: number;
    standalone?: boolean;
    clock?: ReturnType<typeof deviceClock>;
    frames?: ReturnType<typeof playbackFrames>;
  } = {},
) {
  let currentSong = songInput;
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
  if (options.language)
    win.localStorage.setItem("yomi:language", options.language);
  if (options.view) win.localStorage.setItem("lyric-background", options.view);
  if (readingOptions?.katakana) win.localStorage.setItem("katakana", "on");
  if (readingOptions?.legacy) {
    for (const [key, value] of Object.entries(readingOptions.legacy))
      win.localStorage.setItem("readings:" + key, value);
  }
  const desktop = Object.assign(new win.EventTarget(), {
    matches: false,
    media: "",
  });
  const landscape = Object.assign(new win.EventTarget(), {
    matches: false,
    media: "",
  });
  const viewport = Object.assign(new win.EventTarget(), {
    height: 393,
    scale: 1,
    offsetTop: 0,
  });
  Object.defineProperty(win, "visualViewport", { value: viewport });
  const calendar =
    options.date === undefined
      ? Date
      : new Proxy(Date, {
          construct: (target, args) =>
            Reflect.construct(target, args.length ? args : [options.date]),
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
  const preferences = (target: string) =>
    server.lyricPreferences.get(target) ?? { version: 0 };
  const applyPreferences = (
    request: LyricPreferenceRequest,
    savedEntry = false,
  ) => {
    const { target } = request;
    const previous = preferences(target);
    const protectSaved =
      server.saved?.target === target &&
      previous.choice === undefined &&
      request.imports?.choice !== undefined &&
      request.edits?.choice === undefined;
    const state = mergeLyricPreferences(
      previous,
      protectSaved
        ? { ...request, edits: { ...request.edits, choice: null } }
        : request,
    );
    if (savedEntry || state.version !== previous.version) {
      server.lyricPreferences.set(target, state);
      for (const receive of server.preferencePackets)
        receive({ type: "lyric-preferences", target, state });
    }
    return state;
  };
  let searches = 0;
  let alternatives = 0;
  let fetchActivity = 0;
  const activeTimers = new Set<ReturnType<typeof setTimeout>>();
  const trackedSetTimeout = ((
    fn: (...args: unknown[]) => void,
    delay?: number,
    ...args: unknown[]
  ) => {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      fn(...args);
    }, delay);
    activeTimers.add(id);
    return id;
  }) as typeof setTimeout;
  const trackedClearTimeout = ((id: ReturnType<typeof setTimeout>) => {
    activeTimers.delete(id);
    clearTimeout(id);
  }) as typeof clearTimeout;
  const closeWindow = win.happyDOM.close.bind(win.happyDOM);
  win.happyDOM.close = async () => {
    for (const id of activeTimers) clearTimeout(id);
    activeTimers.clear();
    await closeWindow();
  };
  win.fetch = (async (url: string, opts: any) => {
    fetchActivity++;
    try {
      requests.push(url);
      if (options.epoch) url = url.replace(/[?&]epoch=\d+$/, "");
      if (options.guest) url = url.replace(/[?&]view=guest$/, "");
      let result: any = [];
      const body = JSON.parse(opts?.body ?? "{}");
      if (url === "/api/disconnect") server.disconnection = body;
      if (url === "/api/now")
        result = {
          eraseAfter: options.eraseAfter,
          connected: currentSong !== undefined,
          forbidden: options.forbidden,
          song: currentSong,
          serverTime: 1000,
          trackRevision: currentSong
            ? version((currentSong as { id: string }).id)
            : undefined,
          lyricPreferences: currentSong
            ? preferences((currentSong as { id: string }).id)
            : undefined,
          displayPreferences: preferences("display"),
          readingVersion: currentSong
            ? server.readings.get((currentSong as { id: string }).id)?.version
            : undefined,
          seasonOverride: currentSong
            ? (server.seasons.get((currentSong as { id: string }).id) ?? null)
            : undefined,
        };
      if (url === "/api/passport") {
        if (!passportRequest(body)) return new Response(null, { status: 400 });
        if (server.pendingPassport) await server.pendingPassport;
        if ((body.edition ?? 0) !== passportEdition)
          return new Response(null, { status: 409 });
        if (body.read && server.passport.unread) {
          const unread = server.passport.unread.filter(
            (key) => !body.read!.includes(key),
          );
          if (unread.length !== server.passport.unread.length) {
            server.passport.unread = unread;
            server.passport.version++;
          }
        }
        result = { ...server.passport, edition: passportEdition };
      }
      if (url === "/api/wanikani") result = await server.wanikani(body);
      if (url === "/api/readings") {
        if (!readingRequest(body)) return new Response(null, { status: 400 });
        if (server.offlineReadings) throw Error("offline");
        const state = server.readings.get(body.target) ?? {
          version: 0,
          values: {},
        };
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
          result = result
            .filter((item: any) => item.id === body.id)
            .slice(0, 1);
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
            ? applyPreferences(
                { target: body.target, edits: { choice: null } },
                true,
              )
            : undefined,
        };
      }
      const { saved: savedEntry } = server;
      if (url.startsWith("/api/library")) {
        if (server.pendingLibrary) await server.pendingLibrary;
        const since = new URL(url, win.location.href).searchParams.get("since");
        const entries = savedEntry ? [savedEntry] : [];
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
        const instrumentalFlag = flags.get(body.target);
        result = body.withStatus
          ? {
              trackRevision: version(body.target),
              lyricPreferences: preferences(body.target),
              readings: server.readings.get(body.target),
              instrumental: instrumentalFlag,
              saved:
                instrumentalFlag || savedEntry?.target !== body.target
                  ? null
                  : savedEntry,
            }
          : savedEntry;
      }
      return new Response(JSON.stringify(result));
    } finally {
      fetchActivity++;
    }
  }) as any;
  const waitIdle = async () => {
    let quiet = 0;
    let seen = fetchActivity;
    const deadline = Date.now() + 200;
    while (quiet < 3) {
      await Bun.sleep(1);
      if (fetchActivity === seen) quiet++;
      else {
        seen = fetchActivity;
        quiet = 0;
      }
      if (Date.now() >= deadline) break;
    }
  };
  if (options.clock) {
    win.setTimeout = options.clock
      .setTimeout as unknown as typeof win.setTimeout;
    win.clearTimeout = options.clock
      .clearTimeout as unknown as typeof win.clearTimeout;
  } else {
    win.setTimeout = trackedSetTimeout as unknown as typeof win.setTimeout;
    win.clearTimeout =
      trackedClearTimeout as unknown as typeof win.clearTimeout;
  }
  win.requestAnimationFrame = (options.frames?.request ??
    (() => 0)) as typeof win.requestAnimationFrame;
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
      if (query.includes("pointer: fine"))
        return Object.assign(desktop, { media: query });
      if (query.includes("orientation: landscape"))
        return Object.assign(landscape, { media: query });
      if (query === "(pointer: coarse)") return { matches: !desktop.matches };
      return { matches: !options.motion };
    },
    options.frames?.request ?? (() => 0),
    win.fetch,
    win.history,
    server.socket,
    readingOptions?.Worker ?? globalThis.Worker,
    calendar,
    options.clock?.setTimeout ?? trackedSetTimeout,
    options.clock?.clearTimeout ?? trackedClearTimeout,
    options.frames ?? performance,
  );
  await waitUntil(() => requests.some((url) => url.startsWith("/api/now")));
  await waitIdle();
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
    waitIdle,
    setLandscape(active: boolean) {
      landscape.matches = active;
      landscape.dispatchEvent(new win.Event("change"));
    },
    setDesktop(wide: boolean) {
      desktop.matches = wide;
      desktop.dispatchEvent(new win.Event("change"));
    },
    setSong(next: object | null) {
      currentSong = next;
    },
    searches: () => searches,
    alternatives: () => alternatives,
    flags,
    stored: () => server.saved,
  };
}

export type FixtureDevice = Awaited<ReturnType<typeof fixture>>;

export function openDevice(
  server: ReturnType<typeof libraryServer>,
  current?: object,
  options: Parameters<typeof fixture>[7] = {},
) {
  return fixture(
    current,
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    undefined,
    options,
  );
}

export async function resume(device: FixtureDevice, expectRequest = true) {
  const before = device.requests.length;
  device.doc.dispatchEvent(new device.win.Event("visibilitychange"));
  if (expectRequest) {
    await waitUntil(() => device.requests.length > before).catch(
      () => undefined,
    );
  }
  await device.waitIdle();
}

export function drawerGesture({ win }: FixtureDevice) {
  return (target: HTMLElement, dy = 0, dx = 0, end = "pointerup") => {
    for (const type of ["pointerdown", "pointermove", end]) {
      target.dispatchEvent(
        new win.PointerEvent(type, {
          bubbles: true,
          pointerId: 4,
          pointerType: "touch",
          isPrimary: true,
          button: 0,
          clientX: 195 + (type === "pointerdown" ? 0 : dx),
          clientY: 620 + (type === "pointerdown" ? 0 : dy),
        }),
      );
    }
    if (end === "pointerup")
      target.dispatchEvent(
        new win.MouseEvent("click", { detail: 1, bubbles: true }),
      );
  };
}

export function touchProgress({ get, win }: FixtureDevice) {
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

export async function pickSeason(device: FixtureDevice, value: string) {
  device.get("settings").click();
  const picker = device.get("season") as any;
  picker.value = value;
  picker.dispatchEvent(new device.win.Event("change"));
  await device.waitIdle();
}

export function screenLock() {
  return {
    released: false,
    async release() {
      this.released = true;
    },
  };
}

export const readingSample = {
  ...saved,
  id: "00000000-0000-4000-8000-000000000002",
  source: "Personal",
  plain: "",
  synced: "[00:03]空色\n[00:18]海",
};
export const sky = JSON.stringify(["空色", 0, "空"]);
export const shade = JSON.stringify(["空色", 1, "色"]);

export function readingDevice(
  server: ReturnType<typeof libraryServer>,
  current: object | null = song,
  legacy?: Record<string, string>,
) {
  class Tokens {
    onmessage?: (event: any) => void;
    postMessage({ id, lines }: any) {
      const result = lines.map((line: string) =>
        Array.from(line, (text) => ({
          text,
          reading: text === "空" ? "そら" : text === "色" ? "いろ" : "うみ",
        })),
      );
      queueMicrotask(() => this.onmessage?.({ data: { id, result } }));
    }
  }
  return fixture(current, undefined, undefined, undefined, undefined, server, {
    Worker: Tokens as any,
    katakana: false,
    legacy,
  });
}

export type ReadingDevice = Awaited<ReturnType<typeof readingDevice>>;

export function displayed(device: ReadingDevice) {
  return [...device.get("lines").querySelectorAll("rt")].map(
    (rt) => rt.textContent,
  );
}

export function correct(
  { get, win }: ReadingDevice,
  index: number,
  reading: string,
) {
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

import { expect, test } from "bun:test";
import { Window, type HTMLElement } from "happy-dom";
import { watchInstall } from "./src/install";

const template = await Bun.file(
  new URL("./src/Install.astro", import.meta.url),
).text();
const ios = "Mozilla/5.0 (iPhone) Version/26.0 Mobile/15E148 Safari/604.1";
const mac =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15";
const key = "yomi:install";
type Device = {
  ua?: string;
  ipad?: boolean;
  standalone?: boolean;
  display?: string;
  login?: boolean;
  storage?: "blocked" | "quota" | "none";
  seen?: "localStorage" | "sessionStorage";
};

function fixture(device: Device = {}) {
  const win = new Window({
    url: "https://yomi.example",
    settings: { enableImageFileLoading: false },
  });
  const doc = win.document;
  doc.write(
    device.login
      ? '<form><input type="password"></form>'
      : `
    <div id="welcome" hidden><div id="initial"></div><div id="start" hidden></div></div>
    <dialog id="sheet"></dialog><input id="editor"><button id="play"></button>
    <div id="updates" hidden></div><div id="notice" hidden></div>
    ${template}`,
  );
  const get = (id: string) => doc.getElementById(id) as HTMLElement;
  let id = 0,
    prompts = 0;
  const timers = new Map<number, () => void>();
  const media = (matches: boolean) =>
    Object.assign(new win.EventTarget(), { matches });
  const queries = new Map<string, ReturnType<typeof media>>();
  if (device.seen) win[device.seen].setItem(key, "1");
  const host = {
    self: win,
    top: win,
    document: doc,
    MutationObserver: win.MutationObserver,
    HTMLElement: win.HTMLElement,
    AbortController: win.AbortController,
    addEventListener: win.addEventListener.bind(win),
    navigator: {
      userAgent: device.ua ?? "Chrome/130.0 Safari/537.36",
      platform: device.ipad ? "MacIntel" : "",
      maxTouchPoints: device.ipad ? 5 : 0,
      standalone: device.standalone,
    },
    matchMedia(query: string) {
      const item = media(query === "(display-mode: " + device.display + ")");
      queries.set(query, item);
      return item;
    },
    get localStorage() {
      if (device.storage === "quota")
        return {
          getItem: () => null,
          setItem: () => {
            throw Error("quota");
          },
        };
      if (device.storage) throw Error("blocked");
      return win.localStorage;
    },
    get sessionStorage() {
      if (device.storage === "none") throw Error("blocked");
      return win.sessionStorage;
    },
    setTimeout(callback: () => void) {
      timers.set(++id, callback);
      return id;
    },
    clearTimeout(token: number) {
      timers.delete(token);
    },
  };
  const ready = watchInstall(host as unknown as typeof window);
  return {
    ready,
    get,
    win,
    doc,
    visible: () => get("install")?.hidden === false,
    prompts: () => prompts,
    offer() {
      const event = Object.assign(
        new win.Event("beforeinstallprompt", { cancelable: true }),
        {
          prompt: async () => {
            prompts++;
            return { outcome: "dismissed" };
          },
        },
      );
      win.dispatchEvent(event);
      return event;
    },
    media(query: string, matches: boolean) {
      const item = queries.get(query)!;
      item.matches = matches;
      item.dispatchEvent(new win.Event("change"));
    },
    async tick() {
      await win.happyDOM.waitUntilComplete();
      for (const [token, callback] of Array.from(timers)) {
        timers.delete(token);
        callback();
      }
    },
    close: () => win.happyDOM.close(),
  };
}

test("a deferred native offer waits for Spotify and a gesture, then runs once", async () => {
  const f = fixture();
  try {
    expect(f.offer().defaultPrevented).toBe(true);
    await f.tick();
    expect(f.visible()).toBe(false);
    expect(f.win.localStorage.getItem(key)).toBeNull();
    f.get("play").focus();
    f.ready(true);
    expect(f.visible()).toBe(false);
    await f.tick();
    expect(f.visible()).toBe(true);
    expect(f.doc.activeElement === f.get("play")).toBe(true);
    expect(f.get("install-guide").hidden).toBe(true);
    expect(f.get("install-action").hidden).toBe(false);
    expect(f.win.localStorage.getItem(key)).toBe("1");
    expect(f.prompts()).toBe(0);
    f.get("install-action").focus();
    f.get("install-action").click();
    expect(f.doc.activeElement === f.get("play")).toBe(true);
    f.get("install-action").click();
    f.offer();
    await f.tick();
    expect(f.prompts()).toBe(1);
    expect(f.visible()).toBe(false);
  } finally {
    await f.close();
  }
});

test("unsupported browsers stay silent and Chrome can become eligible later", async () => {
  const f = fixture();
  try {
    f.ready(true);
    f.win.dispatchEvent(new f.win.Event("beforeinstallprompt"));
    await f.tick();
    expect(f.visible()).toBe(false);
    expect(f.win.localStorage.getItem(key)).toBeNull();
    f.offer();
    await f.tick();
    expect(f.visible()).toBe(true);
    f.get("install-close").click();
    f.ready(false);
    f.ready(true);
    await f.tick();
    expect(f.prompts()).toBe(0);
    expect(f.visible()).toBe(false);
  } finally {
    await f.close();
  }
});

test("iPhone and iPad guide to Home Screen, supported Mac Safari to Dock", async () => {
  for (const [device, guide] of [
    [{ ua: ios, standalone: false }, "home"],
    [{ ua: mac, ipad: true }, "home"],
    [{ ua: mac }, "dock"],
    [{ ua: mac.replace("10_15_7", "14_5").replace("26.0", "17.0") }, "dock"],
  ] as const) {
    const f = fixture(device);
    try {
      f.ready(true);
      await f.tick();
      expect(f.visible()).toBe(true);
      expect(f.get("install-action").hidden).toBe(true);
      expect(f.get("install-guide").hidden).toBe(false);
      expect(f.get("install-home").hidden).toBe(guide !== "home");
      expect(f.get("install-dock").hidden).toBe(guide !== "dock");
      f.doc.dispatchEvent(
        new f.win.KeyboardEvent("keydown", { key: "Escape" }),
      );
      expect(f.visible()).toBe(false);
    } finally {
      await f.close();
    }
  }
});

test("no guide for embedded WebViews or older Mac Safari", async () => {
  for (const ua of [
    ios + " Instagram",
    "(iPhone) Mobile/15E148",
    mac.replace("26.0", "16.5"),
  ]) {
    const f = fixture({ ua });
    try {
      f.ready(true);
      await f.tick();
      expect(f.visible()).toBe(false);
    } finally {
      await f.close();
    }
  }
});

test("login, previous invitations and installed display modes are excluded", async () => {
  const devices: Device[] = [
    { login: true },
    { standalone: true },
    { seen: "localStorage" },
    { seen: "sessionStorage" },
    ...[
      "standalone",
      "minimal-ui",
      "fullscreen",
      "window-controls-overlay",
      "tabbed",
    ].map((display) => ({ display })),
  ];
  for (const device of devices) {
    const f = fixture({ ua: ios, ...device });
    try {
      f.ready(true);
      f.offer();
      await f.tick();
      expect(f.visible()).toBe(false);
      expect(f.prompts()).toBe(0);
    } finally {
      await f.close();
    }
  }
});

test("denied storage and write failures fall back to the tab without repeated nagging", async () => {
  for (const storage of ["blocked", "quota", "none"] as const) {
    const f = fixture({ storage, ua: ios });
    try {
      f.ready(true);
      await f.tick();
      expect(f.visible()).toBe(storage !== "none");
      expect(f.win.sessionStorage.getItem(key)).toBe(
        storage === "none" ? null : "1",
      );
    } finally {
      await f.close();
    }
  }
});

test("setup, errors, typing, sheets and updates all take precedence", async () => {
  const f = fixture({ ua: ios });
  try {
    f.ready(true);
    f.get("welcome").hidden = false;
    await f.tick();
    expect(f.visible()).toBe(false);
    f.get("initial").hidden = true;
    f.get("start").hidden = false;
    await f.tick();
    expect(f.visible()).toBe(false);
    f.get("start").hidden = true;
    f.ready(false);
    await f.tick();
    expect(f.visible()).toBe(false);
    f.ready(true);
    f.get("editor").focus();
    await f.tick();
    expect(f.visible()).toBe(false);
    f.get("editor").blur();
    f.get("sheet").setAttribute("open", "");
    await f.tick();
    expect(f.visible()).toBe(false);
    f.get("sheet").removeAttribute("open");
    for (const id of ["updates", "notice"]) {
      f.get(id).hidden = false;
      await f.tick();
      expect(f.visible()).toBe(false);
      f.get(id).hidden = true;
    }
    expect(f.win.localStorage.getItem(key)).toBeNull();
    await f.tick();
    expect(f.visible()).toBe(true);
    f.get("updates").hidden = false;
    await f.tick();
    expect(f.visible()).toBe(false);
    f.get("updates").hidden = true;
    await f.tick();
    expect(f.visible()).toBe(false);
  } finally {
    await f.close();
  }
});

test("external installation or another tab cancels an invitation even during the delay", async () => {
  for (const change of ["installed", "display", "storage"]) {
    const f = fixture();
    try {
      f.offer();
      f.ready(true);
      if (change === "installed")
        f.win.dispatchEvent(new f.win.Event("appinstalled"));
      if (change === "display") f.media("(display-mode: standalone)", true);
      if (change === "storage")
        f.win.dispatchEvent(
          new f.win.StorageEvent("storage", { key, newValue: "1" }),
        );
      await f.tick();
      expect(f.visible()).toBe(false);
      expect(f.prompts()).toBe(0);
    } finally {
      await f.close();
    }
  }
});

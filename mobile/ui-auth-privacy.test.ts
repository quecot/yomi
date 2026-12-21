import { test, expect } from "bun:test";
import type { HTMLAnchorElement, HTMLFormElement } from "happy-dom";
import { fixture, libraryServer } from "./test-helpers/ui-fixture";

test("privacy opens from both entry points without losing the current sheet", async () => {
  const { get, doc, win } = await fixture();
  try {
    const initial = doc.querySelector<HTMLAnchorElement>(
      "#start .privacy-link",
    )!;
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
  } finally {
    await win.close();
  }
});

test("a disconnected profile gets a localized deadline and can reconnect without re-entering the client ID", async () => {
  const eraseAfter = Date.UTC(2027, 0, 19, 16, 32);
  for (const guest of [true, false]) {
    const { get, win, requests } = await fixture(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { guest, eraseAfter, languages: ["ja"] },
    );
    try {
      const cutoff = new Intl.DateTimeFormat("ja", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(eraseAfter);
      expect(get("start").hidden).toBe(false);
      expect(get("reconnect-deadline").hidden).toBe(false);
      expect(get("reconnect-deadline").textContent).toContain(cutoff);
      expect(get("reconnect-deadline").textContent).not.toContain("{date}");
      let submits = 0;
      get("reconnect-form").addEventListener("submit", (e) => {
        e.preventDefault();
        submits++;
      });
      get("link").click();
      expect(submits).toBe(1);
      expect(get("setup").hidden).toBe(true);
      get("settings").click();
      expect(get("settings-deadline").textContent).toContain(cutoff);
      expect(requests.some((url) => url.includes("disconnect"))).toBe(false);
    } finally {
      await win.close();
    }
  }
});

test("erasing a profile needs confirmation and an old device cannot restore its song data", async () => {
  const id = "x".repeat(22);
  for (const guest of [false, true]) {
    const prefix = guest ? "yomi:guest:" : "";
    const other = guest ? "" : "yomi:guest:";
    const storage = {
      [prefix + "readings:" + id]: JSON.stringify({
        [JSON.stringify(["二人", 0, "二人"])]: "ふたり",
      }),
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
    const { get, win, requests } = await fixture(
      null,
      undefined,
      undefined,
      undefined,
      undefined,
      server,
      undefined,
      { guest, epoch: 2, storage },
    );
    try {
      expect(server.readings.size).toBe(0);
      expect(win.localStorage.getItem(prefix + "readings:" + id)).toBeNull();
      expect(
        win.localStorage.getItem(prefix + "yomi:passport:1:pending:cat:0"),
      ).toBeNull();
      expect(
        win.localStorage.getItem(prefix + "yomi:history:1:offset:" + id),
      ).toBeNull();
      expect(
        win.localStorage.getItem(prefix + "yomi:history:2:offset:" + id),
      ).toBeNull();
      expect(
        JSON.parse(
          win.localStorage.getItem(
            prefix + "yomi:history:2:lyric-prefs:" + id,
          )!,
        ),
      ).toEqual({
        server: { version: 1, offset: 700 },
        edits: {},
        imports: {},
      });
      expect(server.lyricPreferences.get(id)?.offset).toBe(700);
      expect(
        win.localStorage.getItem(prefix + "yomi:history:1:lyric-prefs:display"),
      ).toBeNull();
      expect(win.localStorage.getItem(other + "lyric-prefs:display")).toBe(
        "keep",
      );
      expect(win.localStorage.getItem(other + "readings:" + id)).toBe("keep");
      expect(
        win.localStorage.getItem(other + "yomi:passport:1:pending:cat:0"),
      ).toBe("keep");
      expect(win.localStorage.getItem(prefix + "katakana")).toBeNull();
      expect(server.lyricPreferences.get("display")?.katakana).toBeUndefined();
      expect(
        requests
          .filter((p) => p.startsWith("/api/"))
          .every((p) => p.includes("epoch=2")),
      ).toBe(true);
      get("settings").click();
      const button = get("disconnect").querySelector("button")!;
      button.click();
      expect(get("sheet").dataset.page).toBe("confirm");
      expect(get("subject").textContent).toContain("pasaporte");
      get("cancel").click();
      expect(get("sheet").dataset.page).toBe("prefs");
      expect(requests.some((url) => url.includes("disconnect"))).toBe(false);
      button.click();
      get("accept").click();
      await Bun.sleep(20);
      expect(requests.filter((url) => url.includes("disconnect"))).toHaveLength(
        1,
      );
      expect(server.disconnection).toEqual({ confirm: "erase-profile" });
      expect(get("disconnect-error").hidden).toBe(false);
      expect(get("disconnect-error").textContent).toContain(
        "Vuelve a intentarlo",
      );
      expect(button.disabled).toBe(false);
      button.click();
      expect(get("disconnect-error").hidden).toBe(true);
    } finally {
      await win.close();
    }
  }
});

test("guest signs in directly and never uploads the owner's pending edits", async () => {
  const outgoing: string[] = [];
  const server = libraryServer();
  server.socket = class {
    constructor(url: string) {
      outgoing.push(url);
    }
    close() {}
  };
  const target = "a".repeat(22);
  const key = JSON.stringify(["二人", 0, "二人"]);
  const correction = JSON.stringify({ [key]: "ふたり" });
  const { win, doc, get, requests } = await fixture(
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    undefined,
    {
      guest: true,
      languages: ["ja"],
      language: "ca",
      storage: {
        ["readings:" + target]: correction,
        furigana: "on",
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
    expect(
      requests
        .filter((url) => url.startsWith("/api/"))
        .every((url) => url.endsWith("view=guest")),
    ).toBe(true);
    expect(outgoing[0]).toEndWith("/api/live?view=guest");
    expect(get("start").hidden).toBe(false);
    const form = doc.querySelector<HTMLFormElement>(
      'form[action^="/api/connect"]',
    )!;
    let submits = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submits++;
    });
    get("link").click();
    get("connect").click();
    expect(submits).toBe(2);
    expect(get("setup").hidden).toBe(true);
    expect(form.action).toEndWith("/api/connect?view=guest");
    expect(get("client").hasAttribute("disabled")).toBe(true);
    expect(doc.querySelector('form[action="/logout?view=guest"]')).toBeTruthy();
    expect(get("disconnect").getAttribute("action")).toBe(
      "/api/disconnect?view=guest",
    );
    get("ruby").click();
    await Bun.sleep(0);
    expect(
      JSON.parse(win.localStorage.getItem("yomi:guest:lyric-prefs:display")!),
    ).toMatchObject({
      server: { furigana: false },
      edits: {},
    });
    expect(server.lyricPreferences.get("display")?.furigana).toBe(false);
    expect(win.localStorage.getItem("furigana")).toBe("on");
  } finally {
    await win.close();
  }
});

test("Spotify can accept consent but refuse access to a listener missing from the allowlist", async () => {
  const { win, get } = await fixture(
    null,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { guest: true, forbidden: true, languages: ["en"] },
  );
  try {
    expect(get("initial").textContent).toContain("invited account");
    expect(get("initial").hidden).toBe(false);
    expect(get("start").hidden).toBe(false);
    expect(get("idle").hidden).toBe(true);
  } finally {
    await win.close();
  }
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

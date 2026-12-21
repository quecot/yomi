import { expect, test } from "bun:test";
import type { HTMLInputElement } from "happy-dom";
import {
  libraryServer,
  deviceClock,
  openDevice,
  preferenceServer,
  readingDevice,
  readingSample,
  displayed,
  fixture,
  resume,
} from "./test-helpers/ui-fixture";

test("WaniKani asks once, preserves readings and respects the global furigana control", async () => {
  const server = libraryServer(readingSample);
  let connected = false;
  let active = false;
  let submissions = 0;
  server.wanikani = async ({ enabled, token }) => {
    if (token) {
      submissions++;
      connected = token === "fixture";
    }
    if (enabled !== undefined) active = enabled;
    return {
      connected,
      learned: connected && active ? "海" : null,
      refreshIn: 86400000,
    };
  };
  const device = await readingDevice(server);
  const { get, win, waitIdle } = device;
  try {
    const toggle = get("hide-learned") as HTMLInputElement;
    const input = get("wanikani-token") as HTMLInputElement;
    const hidden = () => get("lines").querySelectorAll("ruby.learned rt");
    get("settings").click();
    expect(toggle.parentElement!.hidden).toBe(true);
    expect(get("wanikani-note").hidden).toBe(true);
    get("wanikani-open").click();
    expect(get("sheet").dataset.page).toBe("wanikani");
    expect(get("wanikani-rule").hidden).toBe(false);
    expect(get("wanikani-rule").textContent).toContain("Guru");
    expect(get("wanikani-save").textContent).toBe("Conectar");
    expect(device.doc.activeElement).not.toBe(input);
    expect(get("wanikani").querySelector(".learned")?.textContent).toBe(
      "月つき",
    );
    input.value = "cancelled";
    get("up").click();
    expect(input.value).toBe("");
    expect(toggle.checked).toBe(false);
    get("wanikani-open").click();
    input.value = "invalid";
    get("wanikani-save").click();
    await waitIdle();
    expect(get("wanikani-error").textContent).toBe("El token no es válido.");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    input.value = "fixture";
    input.dispatchEvent(new win.Event("input"));
    expect(get("wanikani-error").textContent).toBe("");
    get("wanikani-save").click();
    await waitIdle();
    expect(input.value).toBe("");
    expect(get("sheet").dataset.page).toBe("wanikani");
    expect(get("wanikani-account").hidden).toBe(false);
    expect(get("wanikani-form").hidden).toBe(true);
    expect(get("wanikani-rule").hidden).toBe(true);
    expect(get("wanikani-status").hidden).toBe(true);
    expect(get("wanikani-count").textContent).toBe("1 kanji en Guru o más");
    expect(get("wanikani-note").hidden).toBe(false);
    expect(get("wanikani").querySelector(".learned")?.textContent).toBe(
      "海うみ",
    );
    get("up").click();
    expect(get("sheet").dataset.page).toBe("prefs");
    expect(toggle.parentElement!.hidden).toBe(false);
    expect(toggle.checked).toBe(true);
    expect(win.localStorage.getItem("wanikani")).toBe("海");
    expect(hidden()).toHaveLength(1);
    expect(hidden()[0].textContent).toBe("うみ");
    expect(displayed(device)).toEqual(["そら", "いろ", "うみ"]);
    toggle.click();
    await waitIdle();
    expect(hidden()).toHaveLength(0);
    expect(get("wanikani-note").textContent).toContain("pausa");
    expect((get("wanikani-enabled") as HTMLInputElement).checked).toBe(false);
    toggle.click();
    await waitIdle();
    expect(submissions).toBe(2);
    expect(hidden()).toHaveLength(1);
    get("close").click();
    get("ruby").click();
    expect(get("lines").classList.contains("no-ruby")).toBe(true);
    get("settings").click();
    get("wanikani-open").click();
    expect(get("wanikani-status").hidden).toBe(false);
    expect(get("wanikani-status").textContent).toContain("あ");
    get("close").click();
    get("ruby").click();
    expect(hidden()).toHaveLength(1);
  } finally {
    await win.happyDOM.close();
  }
});

test("offline progress is scoped to the profile and cleared on the next epoch", async () => {
  const server = libraryServer();
  server.wanikani = async () => {
    throw Error("offline");
  };
  const key = "yomi:guest:yomi:history:2:wanikani";
  const device = await fixture(
    null,
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    undefined,
    {
      guest: true,
      epoch: 2,
      storage: { wanikani: "空", "yomi:guest:wanikani": "色", [key]: "海" },
    },
  );
  try {
    await resume(device);
    expect((device.get("hide-learned") as HTMLInputElement).checked).toBe(true);
    expect(device.win.localStorage.getItem(key)).toBe("海");
    expect(device.win.localStorage.getItem("yomi:guest:wanikani")).toBeNull();
    expect(device.win.localStorage.getItem("wanikani")).toBe("空");
    device.get("settings").click();
    device.get("wanikani-open").click();
    expect(device.get("wanikani-status").hidden).toBe(true);
    expect(device.get("wanikani-count").textContent).toBe(
      "1 kanji en Guru o más",
    );
    device.get("wanikani-enabled").click();
    await device.waitIdle();
    expect(device.get("wanikani-account-error").textContent).toBe(
      "No se ha podido guardar el cambio.",
    );
    expect((device.get("wanikani-enabled") as HTMLInputElement).checked).toBe(
      true,
    );
  } finally {
    await device.win.happyDOM.close();
  }
});

test("an open player refreshes learned kanji after 24 hours", async () => {
  const server = libraryServer();
  const clock = deviceClock();
  let calls = 0;
  server.wanikani = async () => ({
    connected: true,
    learned: ++calls === 1 ? "空海" : "空",
    refreshIn: 86400000,
  });
  const device = await openDevice(server, undefined, { clock });
  try {
    await clock.advance(86399999);
    expect(calls).toBe(1);
    expect(device.win.localStorage.getItem("wanikani")).toBe("空海");
    await clock.advance(1);
    await device.waitIdle();
    expect(calls).toBe(2);
    expect(device.win.localStorage.getItem("wanikani")).toBe("空");
  } finally {
    await device.win.happyDOM.close();
  }
});

test("a paused account can disconnect, cancel, retry and connect again without touching Spotify", async () => {
  const server = libraryServer(readingSample);
  let active = true;
  let linked = true;
  let attempts = 0;
  server.wanikani = async (change) => {
    if (change.disconnect) {
      expect(change).toEqual({ disconnect: true });
      if (++attempts === 1) throw Error("offline");
      linked = false;
    }
    if (change.token) linked = change.token === "again";
    active = change.enabled ?? active;
    return {
      connected: linked,
      learned: linked && active ? "海" : null,
      refreshIn: 86400000,
    };
  };
  const device = await readingDevice(server);
  const { get, win, waitIdle } = device;
  try {
    const open = () => get("wanikani-open").click();
    const remove = () => get("wanikani-disconnect").click();
    const page = () => get("sheet").dataset.page;
    get("settings").click();
    open();
    get("wanikani-enabled").click();
    await waitIdle();
    expect(win.localStorage.getItem("wanikani")).toBe("paused");
    expect(get("wanikani-status").hidden).toBe(true);
    expect(get("wanikani-count").textContent).toBe("En pausa");
    expect(get("lines").querySelector("ruby.learned")).toBeNull();
    get("up").click();
    expect(get("wanikani-note").textContent).toContain("pausa");
    open();
    remove();
    expect(page()).toBe("confirm");
    expect(get("subject").textContent).toBe(
      "Se borrarán el token y los kanji guardados en este perfil.",
    );
    get("cancel").click();
    expect(attempts).toBe(0);
    expect(page()).toBe("wanikani");
    remove();
    get("accept").click();
    await waitIdle();
    expect(get("wanikani-account-error").textContent).toContain("desconectar");
    expect(get("wanikani-form").hidden).toBe(true);
    expect(win.localStorage.getItem("wanikani")).toBe("paused");
    remove();
    get("accept").click();
    await waitIdle();
    expect(page()).toBe("prefs");
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    expect(server.disconnection).toBeUndefined();
    expect(get("hide-learned").parentElement!.hidden).toBe(true);
    open();
    expect(get("wanikani-form").hidden).toBe(false);
    const token = get("wanikani-token") as HTMLInputElement;
    expect(token.value).toBe("");
    token.value = "again";
    get("wanikani-save").click();
    await waitIdle();
    expect(token.value).toBe("");
    expect(get("wanikani-account").hidden).toBe(false);
    expect(get("lines").querySelectorAll("ruby.learned")).toHaveLength(1);
  } finally {
    await win.happyDOM.close();
  }
});

test("a failed connection keeps the token only in the form and handles empty progress", async () => {
  const server = libraryServer();
  let attempts = 0;
  server.wanikani = async ({ token }) => {
    if (token && ++attempts === 1) throw Error("offline");
    return {
      connected: !!token,
      learned: token ? "" : null,
      refreshIn: 86400000,
    };
  };
  const { get, win, waitIdle } = await openDevice(server);
  try {
    get("settings").click();
    get("wanikani-open").click();
    const input = get("wanikani-token") as HTMLInputElement;
    input.value = "not valid";
    get("wanikani-save").click();
    expect(attempts).toBe(0);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    input.value = "retry";
    get("wanikani-save").click();
    get("wanikani-save").click();
    await waitIdle();
    expect(attempts).toBe(1);
    expect(input.value).toBe("retry");
    expect(get("wanikani-error").textContent).toBe("No se ha podido conectar.");
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    get("wanikani-save").click();
    await waitIdle();
    expect(input.value).toBe("");
    expect(get("wanikani-count").textContent).toBe("Ningún kanji en Guru");
    expect(get("wanikani-form").hidden).toBe(true);
    expect((get("hide-learned") as HTMLInputElement).checked).toBe(true);
    expect(win.localStorage.getItem("wanikani")).toBe("");
    get("up").click();
    const language = get("language") as HTMLInputElement;
    language.value = "en";
    language.dispatchEvent(new win.Event("change"));
    expect(get("wanikani-note").textContent).toBe("No kanji at Guru");
    get("wanikani-open").click();
    expect(get("wanikani-status").hidden).toBe(true);
    expect(get("wanikani-disconnect").textContent.trim()).toBe("Disconnect");
  } finally {
    await win.happyDOM.close();
  }
});

test("another device can pause, resume and disconnect the filter while this player is open", async () => {
  const server = preferenceServer(readingSample);
  let state = {
    connected: true,
    learned: "海" as string | null,
    refreshIn: 86400000,
  };
  server.wanikani = async () => state;
  const device = await readingDevice(server);
  const { get, win, waitIdle } = device;
  const broadcast = async () => {
    expect(server.preferencePackets.size).toBeGreaterThan(0);
    for (const receive of server.preferencePackets)
      receive({ type: "wanikani" });
    await waitIdle();
  };
  try {
    get("settings").click();
    get("wanikani-open").click();
    expect(get("lines").querySelectorAll("ruby.learned")).toHaveLength(1);
    state = { ...state, learned: null };
    await broadcast();
    expect(get("wanikani-account").hidden).toBe(false);
    expect(get("wanikani-note").textContent).toContain("pausa");
    state = { ...state, learned: "海" };
    await broadcast();
    expect(win.localStorage.getItem("wanikani")).toBe("海");
    state = { ...state, connected: false, learned: null };
    await broadcast();
    expect(get("wanikani-form").hidden).toBe(false);
    expect(get("wanikani-note").hidden).toBe(true);
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    expect(get("lines").querySelector("ruby.learned")).toBeNull();
    expect(displayed(device)).toEqual(["そら", "いろ", "うみ"]);
  } finally {
    await win.happyDOM.close();
  }
});

test("a late progress response cannot restore an account after disconnection", async () => {
  const server = libraryServer();
  const slow = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  let delayed = false;
  server.wanikani = async ({ disconnect }) => {
    if (delayed && !disconnect) {
      started.resolve();
      await slow.promise;
    }
    return {
      connected: !disconnect,
      learned: disconnect ? null : "海",
      refreshIn: 86400000,
    };
  };
  const device = await openDevice(server);
  const { get, win, waitIdle } = device;
  try {
    get("settings").click();
    get("wanikani-open").click();
    get("wanikani-disconnect").click();
    delayed = true;
    const pending = resume(device);
    await started.promise;
    get("accept").click();
    await waitIdle();
    expect(get("sheet").dataset.page).toBe("prefs");
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    slow.resolve();
    await pending;
    await waitIdle();
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    expect(get("wanikani-account").hidden).toBe(true);
  } finally {
    slow.resolve();
    await win.happyDOM.close();
  }
});

test("a revoked token clears cached readings and invites reconnection", async () => {
  const server = libraryServer();
  let revoked = false;
  server.wanikani = async () => ({
    connected: !revoked,
    learned: revoked ? null : "海",
    revoked,
    refreshIn: 86400000,
  });
  const device = await readingDevice(server);
  const { get, win } = device;
  try {
    get("settings").click();
    get("wanikani-open").click();
    revoked = true;
    await resume(device);
    expect(get("wanikani-form").hidden).toBe(false);
    expect(get("wanikani-rule").hidden).toBe(false);
    expect(get("wanikani-rule").textContent).toContain("Vuelve a conectar");
    expect(get("lines").querySelector("ruby.learned")).toBeNull();
    expect(win.localStorage.getItem("wanikani")).toBeNull();
    get("up").click();
    expect(get("wanikani-note").textContent).toContain("Vuelve a conectar");
  } finally {
    await win.happyDOM.close();
  }
});

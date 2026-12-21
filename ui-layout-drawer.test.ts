import { test, expect } from "bun:test";
import {
  drawerGesture,
  fixture,
  resume,
  saved,
  song,
  touchProgress,
} from "./test-helpers/ui-fixture";

test("resizing into the desktop player preserves the verse, cover and mobile drawer preference", async () => {
  const image = "https://i.scdn.co/image/normal";
  const imageLarge = "https://i.scdn.co/image/large";
  const device = await fixture(
    { ...song, image, imageLarge, position: 15000 },
    { ...saved, source: "Personal", plain: "" },
  );
  const { get, win, doc, setDesktop, controls } = device;
  try {
    const phone =
      "(orientation: landscape) and (min-width: 540px) and (max-height: 600px) and (pointer: coarse)";
    expect(device.phoneQuery).toBe(phone);
    expect(device.layoutQuery).toBe(
      "(min-width: 900px) and (min-height: 480px) and (pointer: fine)",
    );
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
    get("scroll").dispatchEvent(
      new win.PointerEvent("pointerdown", { bubbles: true }),
    );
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
  const device = await fixture(
    { ...song, image, imageLarge: image + "-large" },
    saved,
  );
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
    setSong({
      ...song,
      id: "v".repeat(22),
      title: "Dawn (Instrumental)",
      image,
    });
    await resume(device);
    expect(get("spotify").hidden).toBeFalse();
    expect(get("lyric-view").hidden).toBeTrue();
    expect(
      get("player").querySelector(".rail-scene.instrumental"),
    ).toBeTruthy();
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
    expect(get("spotify").getAttribute("href")).toBe(
      "https://open.spotify.com/track/" + song.id,
    );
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
  } finally {
    await win.happyDOM.close();
  }
});

test("landscape follows iOS height on resume and rotation without retaining portrait or zoom offsets", async () => {
  const device = await fixture(song, saved);
  const { win, get, viewport, setLandscape } = device;
  try {
    const height = () =>
      get("player").parentElement!.style.getPropertyValue("--visible-height");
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
  } finally {
    await win.happyDOM.close();
  }
});

test("an installed phone returning to portrait clears only the stray page offset", async () => {
  const device = await fixture(
    song,
    saved,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { standalone: true },
  );
  const { win, get, viewport, setLandscape } = device;
  try {
    let outer = 0;
    Object.defineProperties(win, {
      scrollY: { get: () => outer },
      scrollTo: {
        value: ({ top }: { top: number }) => {
          outer = top;
        },
      },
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
    expect(
      get("player").parentElement!.style.getPropertyValue("--visible-height"),
    ).toBe("");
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
  } finally {
    await win.happyDOM.close();
  }
});

test("transport taps with small finger movements send one command and never show the handle", async () => {
  const device = await fixture(song, saved);
  const { get, win, controls } = device;
  const gesture = drawerGesture(device);
  try {
    const footer = get("controls-toggle").parentElement!;
    for (const [id, dy, dx] of [
      ["play", 0, 0],
      ["play", 9, 2],
      ["previous", -3, 9],
      ["skip", 2, -8],
    ] as const) {
      gesture(get(id), dy, dx);
      await Bun.sleep(10);
      expect(footer.hasAttribute("data-hint")).toBe(false);
      expect(get("playback").hidden).toBe(false);
    }
    expect(controls).toEqual(
      ["play", "pause", "previous", "next"].map((action) => ({
        id: song.id,
        action,
      })),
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
    handle.dispatchEvent(
      new win.PointerEvent("click", {
        bubbles: true,
        detail: 0,
        pointerType: "touch",
      }),
    );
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

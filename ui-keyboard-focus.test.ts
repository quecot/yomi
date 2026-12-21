import { test, expect } from "bun:test";
import { fixture, saved, song } from "./test-helpers/ui-fixture";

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

test("Space frees player focus and toggles playback once without seeking or scrolling", async () => {
  const device = await fixture(
    { ...song, position: 7000, playing: true },
    {
      ...saved,
      source: "Personal",
      plain: "",
    },
  );
  const { win, doc, get, controls } = device;
  try {
    device.setDesktop(true);
    const scroller = get("scroll");
    const verse = get("lines").children[1];
    const range = get("progress").querySelector("input")!;
    const press = (repeat = false) =>
      doc.activeElement!.dispatchEvent(
        new win.KeyboardEvent("keydown", {
          key: " ",
          code: "Space",
          repeat,
          bubbles: true,
          cancelable: true,
        }),
      );
    scroller.dispatchEvent(new win.Event("wheel"));
    scroller.scrollTop = 64;
    for (const target of [
      scroller,
      verse,
      range,
      get("skip"),
      get("play"),
      doc.body,
    ]) {
      target.focus();
      const before = controls.length;
      expect(press()).toBeFalse();
      expect(doc.activeElement).toBe(doc.body);
      expect(press(true)).toBeFalse();
      await Bun.sleep(5);
      expect(controls).toHaveLength(before + 1);
      expect(controls.at(-1)).toEqual({
        id: song.id,
        action: before % 2 ? "play" : "pause",
      });
      expect(scroller.scrollTop).toBe(64);
      expect(get("follow").hidden).toBeFalse();
    }
  } finally {
    await win.happyDOM.close();
  }
});

test("Space keeps the train-only view and leaves shortcuts, composition, and dialogs alone", async () => {
  const device = await fixture(
    song,
    { ...saved, source: "Personal", plain: "" },
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    { view: "scenery" },
  );
  const { get, win, doc, controls } = device;
  try {
    const scroller = get("scroll");
    const press = (options = {}) =>
      doc.activeElement!.dispatchEvent(
        new win.KeyboardEvent("keydown", {
          key: " ",
          bubbles: true,
          cancelable: true,
          ...options,
        }),
      );
    scroller.focus();
    for (const modifier of [
      "metaKey",
      "altKey",
      "ctrlKey",
      "shiftKey",
      "isComposing",
    ])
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

import { afterEach, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createScrubber } from "./src/scrub";
import { playbackCommand } from "./commands";

const windows: Window[] = [];
afterEach(async () => {
  await Promise.all(windows.splice(0).map((win) => win.happyDOM.close()));
});

function fixture(canStart?: () => boolean) {
  const win = new Window();
  windows.push(win);
  const doc = win.document;
  doc.body.innerHTML = `<div class="progress">
    <span id="bar"></span>
    <input type="range" min="0" max="0" value="0" step="1" aria-label="Posición de la reproducción"/>
  </div>`;
  const root = doc.querySelector("div")!;
  const bar = doc.querySelector("span")!;
  const range = doc.querySelector("input")!;
  root.getBoundingClientRect = () => new win.DOMRect(20, 0, 400, 44);
  const playback = { position: 30000, duration: 200000 };
  const previews: (number | null)[] = [];
  const commands: number[] = [];
  const scrubber = createScrubber(root as unknown as HTMLElement, {
    canStart,
    position: () => playback.position,
    duration: () => playback.duration,
    preview: (ms) => previews.push(ms),
    seek(ms) {
      commands.push(ms);
      playback.position = ms;
    },
  });
  scrubber.update(playback.position);
  function pointer(
    type: string,
    clientX: number,
    options: ConstructorParameters<typeof win.PointerEvent>[1] = {},
    outside = false,
  ) {
    const event = new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerType: "touch",
      pointerId: 21,
      isPrimary: true,
      button: 0,
      clientX,
      ...options,
    });
    (outside ? doc.body : root).dispatchEvent(event);
    return event;
  }
  function key(key: string) {
    const event = new win.KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    range.dispatchEvent(event);
    return event;
  }
  return {
    win,
    doc,
    root,
    bar,
    range,
    playback,
    previews,
    commands,
    pointer,
    key,
    ...scrubber,
  };
}

test("tap previews immediately and dispatches one seek despite the follow-up click", () => {
  const f = fixture();
  expect(f.pointer("pointerdown", 220).defaultPrevented).toBe(true);
  expect(f.root.hasPointerCapture(21)).toBe(true);
  expect(f.root.hasAttribute("data-scrubbing")).toBe(true);
  expect(f.commands).toEqual([]);
  expect(f.playback.position).toBe(30000);
  expect(f.previews).toEqual([100000]);
  expect(f.bar.style.transform).toBe("scaleX(0.5)");
  expect(f.root.style.getPropertyValue("--progress")).toBe("50%");
  f.pointer("pointerup", 220);
  f.pointer("lostpointercapture", 0);
  f.root.click();
  expect(f.commands).toEqual([100000]);
  expect(f.previews).toEqual([100000, null]);
  expect(f.root.hasPointerCapture(21)).toBe(false);
  expect(f.root.hasAttribute("data-scrubbing")).toBe(false);
});

test("a touch on the timeline cannot also activate a nearby control on iOS", () => {
  const f = fixture();
  const other = f.doc.createElement("button");
  f.doc.body.append(other);
  const touchEnd = () => new f.win.Event("touchend", {
    bubbles: true,
    cancelable: true,
  });
  f.pointer("pointerdown", 220);
  f.pointer("pointerup", 220);
  expect(f.root.dispatchEvent(touchEnd())).toBe(false);
  expect(other.dispatchEvent(touchEnd())).toBe(true);
  expect(f.commands).toEqual([100000]);
});

test("a drag resists remote samples and uses its final coordinate even outside the target", () => {
  const f = fixture();
  f.pointer("pointerdown", 220);
  f.pointer("pointermove", -20, {}, true);
  f.pointer("pointermove", 120, {}, true);
  f.pointer("pointermove", 120);
  f.playback.position = 65000;
  f.update(f.playback.position);
  expect(f.commands).toEqual([]);
  expect(f.previews).toEqual([100000, 0, 50000]);
  expect(f.range.value).toBe("50");
  expect(f.bar.style.transform).toBe("scaleX(0.25)");
  f.pointer("pointerup", 600, {}, true);
  expect(f.commands).toEqual([199999]);
  expect(
    playbackCommand("seek", f.commands[0], f.playback.duration),
  ).not.toBeNull();
  expect(f.previews.at(-1)).toBeNull();
});

test("a second finger or secondary button cannot take over a gesture", () => {
  const f = fixture();
  f.pointer("pointerdown", 160, { isPrimary: false });
  f.pointer("pointerdown", 140, { button: 2, pointerType: "mouse" });
  expect(f.previews).toEqual([]);
  f.pointer("pointerdown", 220);
  for (const type of [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointercancel",
  ])
    f.pointer(type, 120, { pointerId: 22 });
  expect(f.previews).toEqual([100000]);
  f.pointer("pointerup", 110);
  expect(f.commands).toEqual([45000]);
});

test("mouse drags still settle once when pointer capture is unavailable", () => {
  const f = fixture();
  f.root.setPointerCapture = () => {
    throw Error("capture unavailable");
  };
  f.pointer("pointerdown", 60, { pointerType: "mouse" });
  f.pointer("pointermove", 80, { pointerType: "mouse" }, true);
  f.pointer("pointerup", -10, { pointerType: "mouse" }, true);
  f.pointer("pointermove", 90, { pointerType: "mouse" }, true);
  expect(f.commands).toEqual([0]);
  expect(f.previews).toEqual([20000, 30000, 0, null]);
});

for (const interruption of [
  "pointercancel",
  "lostpointercapture",
  "reset",
  "visibilitychange",
  "Escape",
  "resize",
  "blur",
  "pagehide",
]) {
  test(
    interruption +
      " cancels a drag, restores current playback, and ignores a late release",
    () => {
      const f = fixture();
      f.pointer("pointerdown", 340);
      f.playback.position = 40000;
      if (interruption === "reset") f.reset();
      else if (interruption === "visibilitychange")
        f.doc.dispatchEvent(new f.win.Event(interruption));
      else if (interruption === "Escape") f.key("Escape");
      else if (["resize", "blur", "pagehide"].includes(interruption))
        f.win.dispatchEvent(new f.win.Event(interruption));
      else f.pointer(interruption, 0);
      f.pointer("pointerup", 390);
      expect(f.commands).toEqual([]);
      expect(f.previews).toEqual([160000, null]);
      expect(f.bar.style.transform).toBe("scaleX(0.2)");
      expect(f.root.hasAttribute("data-scrubbing")).toBe(false);
      f.pointer("pointerdown", 20);
      f.pointer("pointerup", 20);
      expect(f.commands).toEqual([0]);
    },
  );
}

test("an unavailable or replaced song cannot receive the previous song's seek", () => {
  const f = fixture();
  f.pointer("pointerdown", 160);
  f.playback.duration = 40000;
  f.pointer("pointerup", 230);
  for (const length of [0, -10, NaN, Infinity]) {
    f.playback.duration = length;
    f.update(2000);
    expect(f.range.disabled).toBe(true);
    f.pointer("pointerdown", 50);
    f.pointer("pointerup", 100);
    f.key("End");
  }
  f.playback.duration = 100000;
  f.root.hidden = true;
  f.pointer("pointerdown", 20);
  f.pointer("pointerup", 120);
  expect(f.commands).toEqual([]);
});

test("neither drag surface previews a seek while the old track is leaving", () => {
  let skipping = true;
  const f = fixture(() => !skipping);
  const down = f.pointer("pointerdown", 220);
  expect(f.root.hasPointerCapture(21)).toBe(false);
  expect(f.root.hasAttribute("data-scrubbing")).toBe(false);
  const train = f.doc.createElement("div");
  expect(f.startDrag(
    train as unknown as HTMLElement,
    down as unknown as PointerEvent,
    () => 140000,
  )).toBeUndefined();
  f.pointer("pointermove", 260);
  f.pointer("pointerup", 260);
  expect(f.previews).toEqual([]);
  expect(f.commands).toEqual([]);
  // The current clock remains visible until the next track arrives.
  f.update(40000);
  expect(f.bar.style.transform).toBe("scaleX(0.2)");
  skipping = false;
  f.pointer("pointerdown", 220);
  f.pointer("pointerup", 220);
  expect(f.commands).toEqual([100000]);
});

test("keyboard and assistive seeks leave the range in sync during a skip", () => {
  let skipping = true;
  const f = fixture(() => !skipping);
  expect(f.key("ArrowRight").defaultPrevented).toBe(true);
  for (const name of ["input", "change"]) {
    f.range.value = "72";
    f.range.dispatchEvent(new f.win.Event(name));
    expect(f.range.value).toBe("30");
  }
  expect(f.range.getAttribute("aria-valuetext")).toBe("0:30 de 3:20");
  expect(f.commands).toEqual([]);
  skipping = false;
  f.range.value = "72";
  f.range.dispatchEvent(new f.win.Event("change"));
  f.key("ArrowRight");
  expect(f.commands).toEqual([72000, 77000]);
});

test("a duration correction cannot repaint the cancelled preview for one frame", () => {
  const f = fixture();
  f.pointer("pointerdown", 220);
  f.pointer("pointermove", 340);
  expect(f.previews.at(-1)).toBe(160000);
  // A remote sample adjusts the duration between two animation frames.
  // The outer paint already read scrubAt before update cancels the drag.
  f.playback.position = 37500;
  f.playback.duration = 150000;
  f.update(150000);
  expect(f.previews.at(-1)).toBeNull();
  expect(f.bar.style.transform).toBe("scaleX(0.25)");
  expect(f.range.value).toBe("37");
  f.pointer("pointerup", 340);
  expect(f.commands).toEqual([]);
});

test("the range supports keyboard navigation and native accessibility input in seconds", () => {
  const f = fixture();
  expect(f.range.max).toBe("200");
  expect(f.range.value).toBe("30");
  expect(f.range.getAttribute("aria-valuetext")).toBe("0:30 de 3:20");
  expect(f.key("Tab").defaultPrevented).toBe(false);
  for (const key of ["ArrowRight", "ArrowDown", "Home", "PageUp", "End"])
    expect(f.key(key).defaultPrevented).toBe(true);
  f.range.value = "91";
  f.range.dispatchEvent(new f.win.Event("input"));
  f.range.dispatchEvent(new f.win.Event("change"));
  expect(f.commands).toEqual([35000, 30000, 0, 20000, 199999, 91000]);
  expect(f.range.getAttribute("aria-valuetext")).toBe("1:31 de 3:20");
  f.range.value = "89";
  f.range.dispatchEvent(new f.win.Event("change"));
  expect(f.commands.at(-1)).toBe(89000);
  f.update(f.playback.duration - 1);
  f.update(f.playback.duration);
  expect(f.range.getAttribute("aria-valuetext")).toBe("3:20 de 3:20");
  expect(f.previews).toEqual([]);
});

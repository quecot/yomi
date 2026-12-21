import { afterEach, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { lyricTap } from "./src/lyric-tap";
import { createScrubber } from "./src/scrub";
import { trainDrag } from "./src/train-drag";
import { trainTrip } from "./src/train-trip";
import { cruise, trainPosition } from "./src/daylight";

const windows: Window[] = [];
afterEach(async () => {
  await Promise.all(windows.splice(0).map((win) => win.happyDOM.close()));
});

function fixture(mode = "scenery") {
  const win = new Window();
  windows.push(win);
  const doc = win.document;
  doc.body.innerHTML = `
    <div class="rail-scene visible ${mode}"></div>
    <div id="scroll"></div>
    <footer hidden><div id="progress"><span id="bar"></span><input type="range"/></div></footer>
    <dialog id="sheet"></dialog>`;
  const scroller = doc.getElementById("scroll")! as unknown as HTMLElement;
  const box = scroller.previousElementSibling as HTMLElement;
  const root = doc.getElementById("progress")! as unknown as HTMLElement;
  const sheet = doc.querySelector("dialog")!;
  const footer = doc.querySelector("footer")!;
  root.getBoundingClientRect = () =>
    new win.DOMRect(0, 600, 400, 44) as DOMRect;
  const car = { left: 30, top: 60, rail: 400, width: 400, nose: 291, scale: 1 };
  const playback = { position: 109000, duration: 218001, taps: 0 };
  const commands: number[] = [];
  const previews: (number | null)[] = [];
  const noses: number[] = [];
  const scrubber = createScrubber(root, {
    position: () => playback.position,
    duration: () => playback.duration,
    preview: (ms) => previews.push(ms),
    seek: (ms) => commands.push(ms),
  });
  scrubber.update(playback.position);
  lyricTap(
    scroller,
    () => !sheet.open && box.classList.contains("scenery"),
    () => playback.taps++,
  );
  const gesture = trainDrag(scroller, box, scrubber, () => ({
    carriage: () => car,
    hold: (x) => noses.push(x),
  }));
  function point(
    type: string,
    x: number,
    y = 420,
    options: ConstructorParameters<typeof win.PointerEvent>[1] = {},
    target = scroller,
  ) {
    const event = new win.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerType: "touch",
      pointerId: 4,
      isPrimary: true,
      button: 0,
      clientX: x,
      clientY: y,
      ...options,
    });
    target.dispatchEvent(event as unknown as Event);
    return event;
  }
  return {
    point,
    doc,
    playback,
    commands,
    previews,
    noses,
    scrubber,
    gesture,
    car,
    root,
    box,
    scroller,
    sheet,
    footer,
  };
}

test("grabbing a window anchors the preview, moves the train, and seeks only on release", () => {
  const f = fixture();
  f.point("pointerdown", 200);
  expect(f.previews).toEqual([]);
  f.point("pointermove", 259);
  expect(f.noses).toEqual([341]);
  expect(f.previews).toEqual([159000]);
  expect(f.box.querySelector(".rail-seek")?.textContent).toBe("2:39");
  expect(f.scroller.hasPointerCapture(4)).toBe(true);
  expect(f.root.hasAttribute("data-scrubbing")).toBe(false);
  f.playback.position = 110000;
  f.scrubber.update(110000);
  expect(f.root.querySelector("input")?.value).toBe("159");
  f.point("pointermove", 141);
  expect(f.noses.at(-1)).toBe(241);
  expect(f.commands).toEqual([]);
  f.point("pointerup", 131);
  f.point("click", 131, 420, { detail: 1 });
  expect(f.playback.taps).toBe(0);
  expect(f.commands).toEqual([49000]);
  expect(f.previews.at(-1)).toBeNull();
  expect(f.box.querySelector(".rail-seek")).toBeNull();
  expect(f.scroller.hasPointerCapture(4)).toBe(false);
});

test("taps return to the lyrics, vertical pulls and touches off the train never seek", () => {
  const f = fixture();
  f.point("pointerdown", 210);
  f.point("pointermove", 215);
  f.point("pointerup", 215);
  f.point("click", 215, 420, { detail: 1 });
  expect(f.playback.taps).toBe(1);
  f.point("pointerdown", 210);
  f.point("pointermove", 213, 452);
  f.point("pointerup", 329);
  f.point("click", 329, 420, { detail: 1 });
  expect(f.playback.taps).toBe(1);
  for (const [x, y] of [
    [70, 420],
    [200, 310],
    [200, 515],
  ]) {
    f.point("pointerdown", x, y);
    f.point("pointerup", x + 40, y);
  }
  expect(f.previews).toEqual([]);
  expect(f.commands).toEqual([]);
});

test("a drag delivered only at release suppresses the compatibility click, then clears", () => {
  const f = fixture();
  f.point("pointerdown", 210);
  f.point("pointerup", 269);
  f.point("click", 269, 420, { detail: 0 });
  expect(f.commands).toEqual([159000]);
  expect(f.playback.taps).toBe(0);
  f.point("pointerdown", 210);
  f.point("pointerup", 210);
  f.point("click", 210, 420, { detail: 1 });
  expect(f.playback.taps).toBe(1);
});

test("desktop coordinates and both endpoints work with a hidden footer and no pointer capture", () => {
  const f = fixture("instrumental");
  Object.assign(f.car, {
    left: 0,
    top: 0,
    rail: 804,
    width: 1920,
    scale: 2,
    nose: 700,
  });
  f.scroller.setPointerCapture = () => {
    throw Error("unavailable");
  };
  const mouse = { pointerType: "mouse" };
  f.point("pointermove", 1300, 720, mouse);
  expect(f.scroller.hasAttribute("data-train-hover")).toBe(true);
  for (const x of [2020, -60]) {
    f.point("pointerdown", 1300, 720, mouse);
    f.point("pointermove", 1389, 725, mouse);
    expect(f.noses.at(-1)).toBe(740);
    f.point("pointerup", x, 1100, mouse, f.root);
  }
  expect(f.commands).toEqual([218000, 0]);
});

test("an uncaptured drag outside the scene cannot also bring back lyrics on a follow-up click", () => {
  const f = fixture();
  f.scroller.setPointerCapture = () => {
    throw Error("unavailable");
  };
  const mouse = { pointerType: "mouse", buttons: 1 };
  f.point("pointerdown", 200, 420, mouse);
  f.point("pointermove", 500, 410, mouse, f.root);
  f.point("pointerup", 490, 420, { ...mouse, buttons: 0 }, f.root);
  f.point("lostpointercapture", 490, 420, mouse);
  f.point("click", 200, 420, { pointerType: "mouse", detail: 1 });
  expect(f.commands).toEqual([218000]);
  expect(f.playback.taps).toBe(0);
});

test("a release on the window commits just once, and a lost mouse release cannot hijack the next click", () => {
  const f = fixture();
  const mouse = { pointerType: "mouse", buttons: 1 };
  const released = { pointerType: "mouse", buttons: 0 };
  const outside = f.doc.defaultView as unknown as HTMLElement;
  f.point("pointerdown", 200, 420, mouse);
  expect(f.scroller.hasPointerCapture(4)).toBe(true);
  f.point("pointermove", 259, 420, mouse);
  f.point("pointerup", 282, 420, released, outside);
  expect(f.commands).toEqual([182000]);
  expect(f.scroller.hasPointerCapture(4)).toBe(false);
  f.point("pointerup", 282, 420, released);
  expect(f.commands).toEqual([182000]);
  f.scroller.setPointerCapture = () => {
    throw Error("unavailable");
  };
  f.point("pointerdown", 200, 420, mouse);
  f.point("pointermove", 260, 420, mouse);
  f.point("pointermove", 280, 420, released);
  expect(f.box.querySelector(".rail-seek")?.textContent).toBeUndefined();
  f.point("pointerdown", 210, 420, mouse);
  f.point("pointerup", 210, 420, released);
  f.point("click", 210, 420, { ...released, detail: 1 });
  expect(f.playback.taps).toBe(1);
  expect(f.commands).toEqual([182000]);
});

test("Escape cancels an off-scene drag and a fresh press supersedes an orphaned drag", () => {
  const f = fixture();
  const mouse = { pointerType: "mouse", buttons: 1 };
  const released = { pointerType: "mouse", buttons: 0 };
  const view = f.doc.defaultView!;
  f.scroller.setPointerCapture = () => {
    throw Error("unavailable");
  };
  f.point("pointerdown", 200, 420, mouse);
  f.point("pointermove", 500, 415, mouse, f.root);
  f.doc.dispatchEvent(
    new view.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  f.point("pointerup", 510, 420, released, f.root);
  f.point("click", 200, 420, { ...released, detail: 1 });
  expect(f.playback.taps).toBe(0);
  expect(f.commands).toEqual([]);
  expect(f.previews).toEqual([218000, null]);
  f.point("pointerdown", 200, 420, mouse);
  f.point("pointermove", 265, 420, mouse);
  f.point("pointerdown", 210, 420, mouse);
  f.point("pointerup", 210, 420, released);
  f.point("click", 210, 420, { ...released, detail: 1 });
  expect(f.playback.taps).toBe(1);
  expect(f.commands).toEqual([]);
});

test("only an active full panorama responds, and cancelling cannot seek a replacement song", () => {
  const f = fixture();
  for (const mode of [
    "backdrop",
    "backdrop plain",
    "looking",
    "instrumental looking",
  ]) {
    f.box.className = "rail-scene visible " + mode;
    f.point("pointerdown", 200);
    f.point("pointerup", 300);
  }
  expect(f.previews).toEqual([]);
  f.box.className = "rail-scene visible instrumental";
  for (const cancel of [
    () => f.point("pointercancel", 240),
    () => f.point("lostpointercapture", 240),
    f.scrubber.reset,
    f.gesture.reset,
    f.gesture.dispose,
  ]) {
    f.point("pointerdown", 200);
    f.point("pointermove", 259);
    expect(f.previews.at(-1)).toBe(159000);
    cancel();
    f.point("pointerup", 300);
    expect(f.previews.at(-1)).toBeNull();
    expect(f.box.querySelector(".rail-seek")).toBeNull();
  }
  f.point("pointerdown", 200);
  f.point("pointerup", 300);
  expect(f.commands).toEqual([]);
});

test("a sheet blocks train gestures and cancels a release even in the same tick", () => {
  const f = fixture();
  f.sheet.showModal();
  f.point("pointerdown", 200);
  f.point("pointermove", 250);
  f.point("pointerup", 260);
  expect(f.previews).toEqual([]);
  f.sheet.close();
  f.point("pointerdown", 200);
  f.point("pointermove", 259);
  f.sheet.showModal();
  f.point("pointerup", 270);
  expect(f.commands).toEqual([]);
  expect(f.previews).toEqual([159000, null]);
  expect(f.scroller.hasPointerCapture(4)).toBe(false);
});

test("opening a sheet or moving the playback drawer clears the preview before release", async () => {
  const f = fixture("instrumental");
  for (const surface of [f.sheet, f.footer]) {
    f.point("pointerdown", 200);
    f.point("pointermove", 259);
    if (surface === f.sheet) f.sheet.showModal();
    else f.footer.dataset.moving = "";
    await f.doc.defaultView!.happyDOM.waitUntilComplete();
    expect(f.scroller.hasAttribute("data-train-drag")).toBe(false);
    expect(f.scroller.hasPointerCapture(4)).toBe(false);
    expect(f.previews.at(-1)).toBeNull();
    if (surface === f.sheet) f.sheet.close();
    else delete f.footer.dataset.moving;
    f.point("pointerup", 300);
    expect(f.commands).toEqual([]);
  }
  f.point("pointerdown", 200);
  f.point("pointerup", 259);
  expect(f.commands).toEqual([159000]);
});

test("only the first pointer can seek when the progress bar and train are touched together", () => {
  for (const trainFirst of [true, false]) {
    const f = fixture();
    f.footer.hidden = false;
    const first = trainFirst ? f.scroller : f.root;
    const second = trainFirst ? f.root : f.scroller;
    f.point("pointerdown", 200, 420, {}, first);
    f.point("pointermove", 259, 420, {}, first);
    const before = f.previews.slice();
    for (const isPrimary of [false, true]) {
      const other = {
        pointerId: 7,
        isPrimary,
        pointerType: isPrimary ? "pen" : "touch",
      };
      f.point("pointerdown", 200, 420, other, second);
      f.point("pointermove", 100, 420, other, second);
      f.point("pointerup", 10, 420, other, second);
      expect(f.previews).toEqual(before);
      expect(f.commands).toEqual([]);
    }
    f.point("pointerup", 259, 420, {}, first);
    expect(f.commands).toEqual([
      trainFirst ? 159000 : Math.round((259 / 400) * 218001),
    ]);
    expect(f.scroller.hasPointerCapture(4) || f.root.hasPointerCapture(4)).toBe(
      false,
    );
  }
});

test("the panorama stays steady through a paused drag and the carriage eases back unless motion is reduced", () => {
  for (const still of [false, true]) {
    const trip = trainTrip();
    trip.arrive();
    const initial = trip.frame(60000, 120000, 400, 0, still, false);
    trip.hold(360);
    const preview = trip.frame(96000, 120000, 400, 80, still, false, true);
    expect(preview.nose).toBe(360);
    expect(preview.time).toBe(initial.time);
    expect(preview.distance).toBe(initial.distance);
    const release = trip.frame(96000, 120000, 400, 100, still, false);
    expect(release.nose).toBe(still ? initial.nose : preview.nose);
    const settled = trip.frame(96000, 120000, 400, 500, still, false);
    expect(settled.nose).toBe(
      still ? initial.nose : trainPosition(400, 96, 120),
    );
    expect(settled.distance).toBe(initial.distance);
    expect(settled.car).toBe(initial.car);
  }
});

for (const from of ["train", "progress bar"]) {
  test(`a ${from} scrub does not rewind the scenery or restart the passengers on confirmation`, () => {
    for (const skew of [-850, 850]) {
      const trip = trainTrip();
      trip.arrive();
      const frame = (ms: number, now: number, drag = false) =>
        trip.frame(ms, 120000, 400, now, false, true, drag);
      const initial = frame(60100, 0);
      if (from === "train") trip.hold(341);
      const preview = frame(110000, 80, true);
      expect(preview.nose).toBe(
        from === "train" ? 341 : trainPosition(400, 110, 120),
      );
      expect(preview.distance).toBe(initial.distance);
      expect(preview.t).toBe(initial.t);
      const release = frame(110000, 80);
      expect(release.nose).toBe(preview.nose);
      expect(release.t).toBe(initial.t);
      const cruising = frame(110600, 680);
      expect(cruising.nose).toBeCloseTo(trainPosition(400, 110.6, 120), 6);
      const verified = frame(110633 + skew, 713);
      expect(verified.time - cruising.time).toBeCloseTo(0.033, 6);
      expect(verified.distance - cruising.distance).toBeCloseTo(
        0.033 * cruise,
        6,
      );
      expect(verified.t - cruising.t).toBeCloseTo(0.033, 6);
      expect(verified.car).toBe(initial.car);
      const settled = frame(110933 + skew, 1013);
      expect(settled.nose).toBeCloseTo(
        trainPosition(400, 110.933 + skew / 1000, 120),
        6,
      );
    }
  });
}

test("a paused seek correction near the start eases into place without moving the landscape", () => {
  const trip = trainTrip();
  trip.arrive();
  const frame = (ms: number, now: number, drag = false) =>
    trip.frame(ms, 180000, 400, now, false, false, drag);
  const initial = frame(100000, 0);
  frame(2100, 40, true);
  const release = frame(2100, 40);
  const correction = frame(1200, 580);
  expect(correction.nose).toBeCloseTo(release.nose, 6);
  const halfway = frame(1200, 700);
  const end = frame(1200, 1060);
  expect(halfway.nose).toBeLessThan(release.nose);
  expect(halfway.nose).toBeGreaterThan(end.nose);
  expect(end.nose).toBeCloseTo(trainPosition(400, 1.2, 180), 6);
  expect(end.distance).toBe(initial.distance);
  expect(end.t).toBe(initial.t);
});

test("the departure follows small drift and a corrected seek without jumping to the end", () => {
  const trip = trainTrip();
  trip.arrive();
  const frame = (ms: number, now: number, drag = false) =>
    trip.frame(ms, 180000, 400, now, false, true, drag);
  frame(31000, 0);
  frame(176000, 40, true);
  const release = frame(176000, 40);
  const drift = frame(175733, 73);
  expect(drift.nose).toBeGreaterThan(release.nose);
  expect(drift.nose - release.nose).toBeLessThan(4);
  const corrected = frame(178000, 106);
  expect(corrected.nose).toBe(drift.nose);
  expect(corrected.duration - corrected.t).toBeCloseTo(2);
  const end = frame(178500, 606);
  expect(end.nose).toBeCloseTo(trainPosition(400, 178.5, 180), 6);
  expect(end.duration - end.t).toBeCloseTo(1.5);
  expect(end.t - corrected.t).toBeCloseTo(0.5);
});

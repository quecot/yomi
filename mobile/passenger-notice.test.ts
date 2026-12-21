import { expect, test } from "bun:test";
import { withGlobals } from "./test-helpers/globals";
import { Window } from "happy-dom";
import { passportEdition } from "./generated/site";
import { encounters } from "./src/passenger-notice";
import { reflection, returnDuration } from "./src/passenger-notice-art";
import { passengerWatch, type Arrival } from "./src/passengers/encounter";
import { passport } from "./src/passport";
import { keyOf, type Encounter } from "./src/passport-state";
import { sheets } from "./src/sheets";

const now = Date.UTC(2026, 3, 10);
const gold: Encounter = {
  id: "kappa",
  look: 3,
  at: now,
  zone: 0,
  side: "right",
  season: "spring",
  track: "a".repeat(22),
  title: "金色の夜",
  artist: "Haru",
};
const cat: Encounter = { ...gold, id: "cat", side: "left", look: 0 };
function saved(...entries: Encounter[]) {
  return new Map(entries.map((p) => [keyOf(p), { ...p, at: p.at - 60000 }]));
}

test("a new passenger takes precedence over a new design, and discoveries over reunions", () => {
  const first = encounters([cat, gold], new Map(), -Infinity);
  expect(first.fresh.map((p) => p.first)).toEqual([true, true]);
  expect(first.reunion).toBeUndefined();
  const old = saved(cat, { ...gold, look: 0 });
  expect(encounters([cat, gold], old, -Infinity).fresh).toEqual([
    { entry: gold, first: false },
  ]);
  const mixed = encounters([cat, gold], saved(gold), -Infinity);
  expect(mixed.fresh).toEqual([{ entry: cat, first: true }]);
  expect(mixed.reunion).toBeUndefined();
});

test("a single special return follows the right seat, silent for ordinary passengers and skips", () => {
  const rare = { ...cat, look: 2 };
  const known = saved(rare, gold);
  const result = encounters([rare, gold], known, -Infinity);
  expect(result.reunion).toBe(gold);
  expect(result.fresh).toHaveLength(0);
  expect(encounters([rare, gold], known, now - 59999).reunion).toBeUndefined();
  expect(encounters([cat], saved(cat), -Infinity).reunion).toBeUndefined();
  const recent = new Map([[keyOf(cat), cat]]);
  expect(
    encounters(
      [{ ...gold, track: "b".repeat(22), at: now + 59_999 }],
      recent,
      -Infinity,
    ).blocked,
  ).toBeTrue();
  expect(
    encounters(
      [{ ...gold, track: "b".repeat(22), at: now + 60_000 }],
      recent,
      -Infinity,
    ).blocked,
  ).toBeFalse();
});

test("a simultaneous device can show a shared discovery once without treating a reload as a return", () => {
  const known = new Map([[keyOf(gold), gold]]);
  const local = { ...gold, at: now + 800 };
  const received = new Set([keyOf(gold)]);
  expect(encounters([local], known, -Infinity, received).fresh).toEqual([
    { entry: local, first: true },
  ]);
  const reload = encounters([local], known, -Infinity);
  expect(reload.fresh).toHaveLength(0);
  expect(reload.reunion).toBeUndefined();
  expect(
    encounters([{ ...local, at: now + 6_000 }], known, -Infinity, received)
      .fresh,
  ).toHaveLength(0);
});

test("the return animation is transient, stays still with reduced motion and never grants a new ticket", () => {
  const rider = { id: gold.id, look: gold.look, side: gold.side };
  let calls = 0;
  const watch = passengerWatch(() => {
    calls++;
    return rider;
  });
  const car = {
    left: { id: "cat", look: 0 },
    right: { id: "kappa", look: 3 },
    paint: 1,
    coat: 0,
  } as const;
  const frame = {
    car,
    nose: 250,
    distance: 0,
    t: 1,
    time: 1,
    duration: 140,
    lean: 0,
  };
  const tick = (ms: number, still = false) =>
    watch(
      gold.track,
      frame,
      400,
      new Set(),
      "spring",
      ms,
      now + ms,
      true,
      still,
    );
  for (let t = 0; t < 900; t += 100) expect(tick(t)).toBeUndefined();
  expect(tick(900)).toEqual({ sides: 0, progress: 0, reunion: rider });
  expect(tick(1000, true)?.progress).toBe(0.46);
  expect(tick(1350, true)?.progress).toBe(0.46);
  for (let t = 1500; t < 900 + returnDuration; t += 200)
    expect(tick(t)?.reunion).toBe(rider);
  expect(tick(900 + returnDuration)).toBeUndefined();
  expect(tick(5000)).toBeUndefined();
  expect(calls).toBe(1);
});

test("reunions leave large sleeves alone and keep the thumbnail spark on screen", () => {
  const gradient = { addColorStop() {} };
  let frame: number[];
  let upperEdge = Infinity;
  const pen = new Proxy(
    {
      roundRect(...bounds: number[]) {
        frame = bounds;
      },
      createLinearGradient: () => gradient,
      createRadialGradient(...args: number[]) {
        const [, , , , y, radius] = args;
        upperEdge = Math.min(upperEdge, y - radius);
        return gradient;
      },
    },
    { get: (o, k) => Reflect.get(o, k) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  for (const cover of [
    { width: 414, height: 414, radius: 23.04, top: 149.89 },
    { width: 185, height: 185, radius: 14.4, top: 78 },
    { width: 44, height: 44, radius: 10, top: 17 },
    { width: 44, height: 44, radius: 9, top: 3 },
  ]) {
    const { width, height, radius, top } = cover;
    upperEdge = Infinity;
    for (let ms = 1; ms < returnDuration; ms += 32) {
      frame = [];
      pen.globalAlpha = 1;
      reflection(pen, gold, ms / returnDuration, cover);
      if (width > 80) {
        expect(frame).toHaveLength(0);
        continue;
      }
      expect(frame).toEqual([
        -width / 2 - 1,
        -height / 2 - 1,
        width + 2,
        height + 2,
        radius + 1,
      ]);
      expect(pen.lineWidth).toBeLessThanOrEqual(2);
    }
    if (width > 80) {
      expect(upperEdge).toBe(Infinity);
      continue;
    }
    expect(upperEdge).toBeLessThan(0);
    expect(top + height / 2 + upperEdge).toBeGreaterThan(0);
  }
});

test("the two halves open their own tickets and keep the other portrait reachable until both are read", async () => {
  const win = new Window({
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
    },
  });
  try {
    await withGlobals(
      { window: win, document: win.document, localStorage: win.localStorage },
      async () => {
        const doc = win.document;
        doc.write(
          (await Bun.file("dist/index.html").text()).replace(
            /<script[^>]*><\/script>/g,
            "",
          ),
        );
        const get = (id: string) => doc.getElementById(id)!;
        const sheet = get("sheet") as unknown as HTMLDialogElement;
        const modal = sheets(sheet);
        const writes: Encounter[][] = [];
        const unseen = new Set<string>();
        let version = 0;
        let folds = 0;
        const album = passport(
          sheet,
          modal,
          { matches: true } as MediaQueryList,
          async ({ entries, read = [] }) => {
            if (entries.length) writes.push(entries);
            for (const entry of entries) unseen.add(keyOf(entry));
            for (const key of read) unseen.delete(key);
            if (entries.length || read.length) version++;
            return {
              edition: passportEdition,
              version,
              entries,
              unread: [...unseen],
            };
          },
          () => {
            folds++;
          },
        );
        album.resume();
        await Promise.resolve();
        const song = {
          ...gold,
          id: gold.track,
          playing: true,
          position: 1,
          album: "",
          image: "",
          duration: 123000,
        };
        const arrival: Arrival = {
          id: gold.track,
          paint: 2,
          at: now,
          season: "spring",
          riders: [cat, gold].map(({ id, look, side }) => ({ id, look, side })),
        };
        const card = get("ride-ticket");
        expect(album.capture(arrival, { ...song, playing: false })).toBe(0);
        expect(folds).toBe(0);
        expect(album.capture(arrival, song)).toBe(3);
        expect(folds).toBe(1);
        expect(doc.querySelector("header .song + nav")).toBeTruthy();
        expect(
          doc.querySelectorAll("nav #ride-peeks button:not([hidden])"),
        ).toHaveLength(2);
        expect(get("ride-unread").textContent).toBe("2 diseños por ver");
        expect(card.hidden).toBeFalse();
        expect(card.querySelectorAll("button")).toHaveLength(2);
        expect(card.querySelectorAll("small")[1].textContent).toBe(
          "Nuevo pasajero",
        );
        const right = card.querySelectorAll("button")[1];
        right.click();
        expect(modal.active()).toBe("passenger");
        expect(get("sheet-title").textContent).toBe("Kappa");
        expect(get("trip-title").textContent).toBe(gold.title);
        expect(get("designs").children[3].getAttribute("aria-pressed")).toBe(
          "true",
        );
        expect(get("open-passport").hasAttribute("data-new-ride")).toBeTrue();
        expect(get("ride-peek-2").hidden).toBeTrue();
        expect(get("ride-peek").hidden).toBeFalse();
        expect(card.hidden).toBeTrue();
        modal.finish();
        await Bun.sleep(5);
        expect(folds).toBe(1);
        get("ride-peek").click();
        expect(get("sheet-title").textContent).not.toBe("Kappa");
        expect(get("open-passport").hasAttribute("data-new-ride")).toBeFalse();
        expect(folds).toBe(1);
        modal.finish();
        expect(writes).toHaveLength(1);
        expect(writes[0]).toHaveLength(2);
        await Bun.sleep(2);
        expect(unseen.size).toBe(0);
        expect(folds).toBe(2);
        const next = { ...song, id: "b".repeat(22) };
        const early = {
          ...arrival,
          id: next.id,
          at: now + 5000,
          riders: [{ ...arrival.riders[0], look: 2 }, arrival.riders[1]],
        };
        expect(album.capture(early, next)).toBe(0);
        expect(writes).toHaveLength(1);
        expect(
          album.capture({ ...arrival, id: next.id, at: now + 61000 }, next),
        ).toEqual(arrival.riders[1]);
        expect(get("ride-ticket").hidden).toBeTrue();
        expect(get("ride-peek").hidden).toBeTrue();
        expect(writes).toHaveLength(1);
        expect(folds).toBe(2);
        expect(album.capture({ ...early, at: now + 121000 }, next)).toBe(1);
        expect(folds).toBe(3);
        expect(card.querySelector("small")?.textContent).toBe("Nuevo diseño");
        expect(card.querySelectorAll(".ride-stamp")).toHaveLength(1);
        album.dismiss();
        expect(
          doc.querySelector("header")?.hasAttribute("data-new-ride"),
        ).toBeTrue();
        await Bun.sleep(2);
        expect(get("ride-peek").hidden).toBeFalse();
        album.leave();
        expect(get("ride-peeks").hidden).toBeTrue();
        expect(get("open-passport").hasAttribute("data-new-ride")).toBeTrue();
        const third = { ...song, id: "c".repeat(22) };
        const fresh = [cat, gold].map((entry) => ({
          ...entry,
          track: third.id,
          look: 1,
          at: now + 193000,
        }));
        const keys = ["cat:2", ...fresh.map(keyOf)];
        album.receive({
          edition: passportEdition,
          version: ++version,
          entries: fresh,
          unread: keys,
        });
        album.capture({ ...early, at: now + 194000 }, next);
        expect(folds).toBe(3);
        expect(get("ride-peek").dataset.picture).toBe("cat:2");
        album.leave();
        const shared = {
          ...arrival,
          id: third.id,
          at: now + 194100,
          riders: fresh.map(({ id, look, side }) => ({ id, look, side })),
        };
        expect(album.capture(shared, third)).toBe(3);
        expect(get("ride-peek-2").dataset.picture).toBe("kappa:1");
        const left = get("ride-peek");
        left.dispatchEvent(
          new win.PointerEvent("pointerdown", { bubbles: true }),
        );
        album.receive({
          edition: passportEdition,
          version: ++version,
          entries: [],
          unread: ["cat:2", "kappa:1"],
        });
        left.click();
        expect(sheet.open).toBeFalse();
        expect(left.hidden).toBeTrue();
        expect(get("ride-peek-2").dataset.picture).toBe("kappa:1");
        expect(get("ride-unread").textContent).toBe("2 diseños por ver");
        album.receive({
          edition: passportEdition,
          version: ++version,
          entries: [],
          unread: ["cat:2"],
        });
        expect(get("ride-peeks").hidden).toBeTrue();
        expect(get("open-passport").hasAttribute("data-new-ride")).toBeTrue();
        album.receive({
          edition: passportEdition,
          version: ++version,
          entries: [],
          unread: [],
        });
        expect(get("open-passport").hasAttribute("data-new-ride")).toBeFalse();
        expect(folds).toBe(4);
      },
    );
  } finally {
    await win.happyDOM.close();
  }
});

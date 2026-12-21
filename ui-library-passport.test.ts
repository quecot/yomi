import { test, expect } from "bun:test";
import type { Encounter } from "./src/passport-state";
import type { HTMLElement } from "happy-dom";
import { passportEdition } from "./generated/site";
import {
  fixture,
  libraryServer,
  resume,
  saved,
  song,
} from "./test-helpers/ui-fixture";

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
  for (const [width, height] of [
    [393, 852],
    [1440, 900],
  ]) {
    const list = Promise.withResolvers<void>();
    const passport = Promise.withResolvers<void>();
    const server = libraryServer({
      id: "1",
      title: "La canción",
      artist: "Artista",
    });
    server.pendingLibrary = list.promise;
    server.pendingPassport = passport.promise;
    const { get, win, doc, setDesktop } = await fixture(
      null,
      undefined,
      undefined,
      undefined,
      undefined,
      server,
    );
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
      expect(first.height).toMatch(/^\d+(?:\.\d+)?px$/);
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
    constructor() {
      sockets.add(this.emit);
    }
    close() {
      sockets.delete(this.emit);
    }
  };
  const { get, win, controls } = await fixture(
    null,
    undefined,
    undefined,
    undefined,
    undefined,
    server,
    undefined,
    { date: +new Date(2026, 11, 20, 12) },
  );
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
    expect(
      get("passenger-grid").querySelectorAll("button[data-today]"),
    ).toHaveLength(5);
    expect(get("passport-empty").hidden).toBeFalse();
    expect(note.nextElementSibling).toBe(get("passport-empty"));
    expect(
      get("passport-empty").querySelector("svg")?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(get("passport-empty").querySelector("span")?.textContent).toContain(
      "tren a la vista",
    );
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
    server.passport = {
      version: 1,
      entries: [
        {
          id: "kappa",
          look: 5,
          at: Date.UTC(2026, 11, 19, 23, 34),
          zone: -60,
          title: "上を向いて歩こう",
          artist: "坂本九",
          side: "right",
          season: "winter",
          track: "y".repeat(22),
        },
      ],
    };
    for (const receive of sockets)
      receive({
        type: "passport",
        ...server.passport,
        edition: passportEdition,
      });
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
    id: "kappa",
    look: 0,
    at: Date.UTC(2026, 11, 19),
    zone: 0,
    title: "Snow",
    artist: "Test",
    side: "right",
    season: "winter",
    track: "p".repeat(22),
  };
  for (const latest of [0, 3]) {
    const server = libraryServer();
    const earlier = 3 - latest;
    server.passport = {
      version: 1,
      unread: ["kappa:0", "kappa:3", "cat:0"],
      entries: [
        { ...base, look: earlier },
        { ...base, look: latest, at: base.at + 80000 },
        { ...base, id: "cat", side: "left" },
      ],
    };
    const device = () =>
      fixture(
        null,
        undefined,
        undefined,
        undefined,
        undefined,
        server,
        undefined,
        { date: +new Date(2026, 11, 20, 12) },
      );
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
      expect(get("designs").children[latest].getAttribute("aria-pressed")).toBe(
        "true",
      );
      expect(
        get("designs").children[earlier].hasAttribute("data-new-ride"),
      ).toBeTrue();
      expect(server.passport.unread).toHaveLength(2);
      get("up").click();
      await Bun.sleep(8);
      expect(kappa.getAttribute("data-picture")).toBe("kappa:" + earlier + "+");
      expect(kappa.getAttribute("data-new-ride")).toBe("");
    } finally {
      await phone.win.happyDOM.close();
    }
    const reopened = await device();
    try {
      const { get } = reopened;
      expect(get("ride-unread").textContent).toBe("2 diseños por ver");
      get("library").click();
      get("open-passport").click();
      await Bun.sleep(10);
      const grid = get("passenger-grid");
      grid.children[0].click();
      expect(
        get("designs").children[earlier].getAttribute("aria-pressed"),
      ).toBe("true");
      get("up").click();
      await Bun.sleep(8);
      expect(grid.children[0].hasAttribute("data-new-ride")).toBeFalse();
      expect(get("ride-unread").textContent).toBe("1 diseño por ver");
      expect(get("library").getAttribute("aria-describedby")).toBe(
        "ride-unread",
      );
      grid.querySelector<HTMLElement>("button[data-new-ride]")!.click();
      await Bun.sleep(6);
      expect(server.passport.unread).toEqual([]);
      expect(get("library").hasAttribute("aria-describedby")).toBeFalse();
      expect(get("open-passport").hasAttribute("data-new-ride")).toBeFalse();
      expect(
        get("tools-toggle").closest("header")!.hasAttribute("data-new-ride"),
      ).toBeFalse();
    } finally {
      await reopened.win.happyDOM.close();
    }
  }
});
test("closing the last unread ticket restores the song on phones and preserves both wide toolbars", async () => {
  for (const layout of ["phone", "landscape", "desktop"]) {
    const server = libraryServer();
    server.passport = {
      version: 1,
      unread: ["cat:0"],
      entries: [
        {
          id: "cat",
          look: 0,
          at: Date.UTC(2026, 3, 9),
          zone: 0,
          title: "Spring Express",
          artist: "Haru & Sora",
          side: "right",
          season: "spring",
          track: "p".repeat(22),
        },
      ],
    };
    const device = await fixture(
      song,
      saved,
      undefined,
      undefined,
      undefined,
      server,
    );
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
        const pending = get("passenger-grid").querySelector<HTMLElement>(
          "button[data-new-ride]",
        )!;
        if (inspect) pending.click();
        expect(get("tools").hidden).toBeFalse();
        get("close").click();
        await Bun.sleep(8);
        const folded = phone && inspect;
        expect(get("tools").hidden).toBe(folded);
        expect(get("tools-toggle").getAttribute("aria-expanded")).toBe(
          String(!folded),
        );
        if (folded) expect(doc.activeElement).toBe(get("tools-toggle"));
      }
      expect(get("title").textContent).toBe(song.title);
      expect(server.passport.unread).toEqual([]);
    } finally {
      await win.happyDOM.close();
    }
  }
});

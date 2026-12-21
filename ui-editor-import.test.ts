import { test, expect } from "bun:test";
import type { HTMLElement } from "happy-dom";
import { parseLrc } from "./src/timing";
import { fixture, saved, song } from "./test-helpers/ui-fixture";

test("Spotify setup inside the private reader, local paste, save, reopen", async () => {
  const { get, win, doc } = await fixture();
  try {
    expect(get("start").hidden).toBe(false);
    expect(get("idle").hidden).toBe(true);
    get("link").click();
    expect(get("setup").hidden).toBe(false);
    get("close").click();
    get("library").click();
    get("new").click();
    (get("name") as any).value = "Test";
    (get("body") as any).value = "First line\nSecond line";
    get("submit").click();
    await Bun.sleep(25);
    expect(get("lines").textContent).toContain("First line");
    expect(get("brand").hidden).toBe(true);
    expect(get("song").hidden).toBe(false);
    expect(get("title").textContent).toBe("Test");
    expect(get("spotify").hidden).toBe(true);
    expect(get("bookmark").getAttribute("aria-pressed")).toBe("true");
    get("library").click();
    await Bun.sleep(20);
    expect(get("items").textContent).toContain("Test");
    expect(
      new Set([...doc.querySelectorAll("[id]")].map((x) => x.id)).size,
    ).toBe(doc.querySelectorAll("[id]").length);
  } finally {
    await win.happyDOM.close();
  }
});
test("no match provides ready-made web queries, lyrics import and paste", async () => {
  const { get, win } = await fixture({
    id: "a".repeat(22),
    title: "Song",
    artist: "Singer",
    duration: 240000,
    position: 43,
    playing: true,
    at: 1000,
  });
  try {
    expect(get("title").textContent).toBe("Song");
    const checkLink = (link: any, query: string) => {
      const url = new URL(link.href);
      expect(url.origin + url.pathname).toBe("https://www.google.com/search");
      expect(url.searchParams.getAll("noiga")).toEqual(["1"]);
      expect(url.searchParams.get("q")).toBe(query);
      expect(link.target).toBe("_blank");
      expect(link.rel).toBe("noreferrer");
    };
    expect(get("lines").querySelector(".mark-instrumental")?.textContent).toBe(
      "Marcar como «Sin letra»",
    );
    checkLink(get("lines").querySelector("a"), "Song Singer lyrics");
    get("magnify").click();
    expect((get("q") as any).value).toBe("Song Singer");
    expect(get("other-search").hasAttribute("open")).toBe(false);
    checkLink(get("web"), "Song Singer lyrics");
    checkLink(get("jp-link"), "Song Singer 歌詞");
    checkLink(get("lrc-link"), "Song Singer lrc");
    const query = "夕やけの空 坂本九 & #1";
    (get("q") as any).value = query;
    get("q").dispatchEvent(new win.Event("input"));
    checkLink(get("web"), query + " 歌詞");
    expect(get("jp-link").hidden).toBe(true);
    checkLink(get("lrc-link"), query + " lrc");
    get("paste").click();
    await Bun.sleep(10);
    expect((get("bind") as any).checked).toBe(true);
  } finally {
    await win.happyDOM.close();
  }
});
test("Back preserves edits, cancellation restores focus path, confirmed discard returns to library", async () => {
  const { get, win } = await fixture();
  try {
    get("library").click();
    get("new").click();
    (get("name") as any).value = "Demo";
    get("up").click();
    expect(get("confirm").hidden).toBe(false);
    get("cancel").click();
    expect((get("name") as any).value).toBe("Demo");
    get("up").click();
    get("accept").click();
    expect(get("saved").hidden).toBe(false);
    expect(get("up").hidden).toBe(true);
    get("close").click();
    expect((get("sheet") as any).open).toBe(false);
  } finally {
    await win.happyDOM.close();
  }
});
test("a plain paste for a playing song gets timestamps and can be edited", async () => {
  const { get, win } = await fixture({
    id: "a".repeat(22),
    title: "Song",
    artist: "Singer",
    duration: 200000,
    position: 5400,
    playing: true,
    at: 1000,
  });
  try {
    get("magnify").click();
    get("paste").click();
    (get("body") as any).value = "One\nTwo\nThree";
    get("body").dispatchEvent(new win.Event("input"));
    expect(get("sync-options").hidden).toBe(false);
    get("more-entry").click();
    expect(get("entry-details").hidden).toBe(false);
    get("mark").click();
    get("beat").click();
    get("done").click();
    expect((get("body") as any).value).toStartWith("[00:05.");
    get("submit").click();
    await Bun.sleep(30);
    expect(get("lines").classList.contains("synced")).toBe(true);
    expect(get("lines").children.length).toBe(3);
    expect(get("source").innerText).toContain("Aproximada");
  } finally {
    await win.happyDOM.close();
  }
});

test("a YouTube clipboard paste can be undone, pasted natively and saved with its timestamps on the same track", async () => {
  const copy = [
    "**27 segundos**",
    "**Era un día bueno Era un día cualquiera  Era un día bueno Pa empezar a cambiar&#xA0;**",
    "**35 segundos**",
    "**Se compró una navaja Solo pa chulear**",
    "**1 minuto y 8 segundos**",
    "**Si la abuela dice que te calles la boca**",
  ].join("\n");
  const { win, get, stored, controls } = await fixture(
    { ...song, duration: 160000 },
    undefined,
    undefined,
    async () => copy,
  );
  try {
    get("tools-toggle").click();
    get("magnify").click();
    get("paste").click();
    await Bun.sleep(15);
    const body = get("entry").querySelector("textarea")!;
    const lrc = body.value;
    expect(lrc).toStartWith("[00:27.000]Era un día bueno");
    expect(lrc).toContain("[00:35.000]Se compró una navaja");
    expect(lrc).toContain("[01:08.000]Si la abuela");
    expect(lrc).not.toMatch(/segundos|\*\*|&#xA0;/);
    expect(lrc.split("\n").length).toBeGreaterThan(3);
    expect(get("transcript").hidden).toBe(false);
    expect(get("transcript-status").textContent).toContain("3 marcas");
    expect(stored()).toBeNull();
    get("undo-transcript").click();
    expect(body.value).toBe(copy);
    expect(get("transcript").hidden).toBe(true);
    body.value = copy;
    body.dispatchEvent(
      new win.InputEvent("input", {
        inputType: "insertFromPaste",
        bubbles: true,
      }),
    );
    expect(body.value).toBe(lrc);
    expect(get("transcript").hidden).toBe(false);
    get("submit").click();
    await Bun.sleep(30);
    expect(stored().target).toBe(song.id);
    expect(stored().synced).toBe(lrc);
    expect(stored().plain).toStartWith("[re:Yomi YouTube]\n");
    expect(parseLrc(stored().plain)).toHaveLength(3);
    expect(get("source").innerText).toContain("Aproximada");
    expect(get("lines").textContent).not.toContain("segundos");
    get("lines").querySelector<HTMLElement>("p:last-child")!.click();
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 68000 },
    ]);
  } finally {
    await win.happyDOM.close();
  }
});

test("missing lyrics use an explicit paste, preview and a single save for the current song", async () => {
  let reads = 0;
  const words = "Obro la porta\nArriba el dia\n\nSortim al carrer";
  const { win, get, stored } = await fixture(
    song,
    undefined,
    undefined,
    async () => {
      reads++;
      return words;
    },
  );
  try {
    expect(reads).toBe(0);
    (get("lines").querySelector(".empty button") as any).click();
    await Bun.sleep(10);
    expect(reads).toBe(1);
    expect(stored()).toBeNull();
    expect(get("paste-title").textContent).toBe(song.title);
    expect(get("paste-artist").textContent).toBe(song.artist);
    expect(get("entry-details").hidden).toBe(true);
    expect((get("body") as any).value).toBe(words);
    expect(get("submit").textContent).toBe("Guardar y usar");
    get("submit").click();
    await Bun.sleep(25);
    expect(stored().target).toBe(song.id);
    expect(stored().plain).toBe(words);
    expect(stored().synced).toContain("[00:");
    expect(get("lines").children.length).toBe(3);
    expect(get("bookmark").getAttribute("aria-pressed")).toBe("true");
  } finally {
    await win.happyDOM.close();
  }
});
test("denied clipboard and copied URLs do not save links or block native paste", async () => {
  for (const read of [
    async () => {
      throw Error("denied");
    },
    async () => "https://example.org/lyrics",
  ]) {
    const { win, get, doc, stored } = await fixture(
      song,
      undefined,
      undefined,
      read,
    );
    try {
      get("magnify").click();
      get("paste").click();
      await Bun.sleep(10);
      const body = get("body") as any;
      expect(body.value).toBe("");
      expect(doc.activeElement).toBe(body);
      body.value = "https://example.org/lyrics";
      get("submit").click();
      await Bun.sleep(5);
      expect(stored()).toBeNull();
      expect(get("save-error").textContent).toContain("enlace");
      body.value = "[00:02]First\n[00:07]Second";
      body.dispatchEvent(
        new win.InputEvent("input", { inputType: "insertFromPaste" }),
      );
      get("submit").click();
      await Bun.sleep(25);
      expect(stored().synced).toContain("[00:07.000]Second");
    } finally {
      await win.happyDOM.close();
    }
  }
});
test("a late paste cannot overwrite a newer edit", async () => {
  const pending = Promise.withResolvers<string>();
  const { win, get } = await fixture(
    song,
    undefined,
    undefined,
    () => pending.promise,
  );
  try {
    get("magnify").click();
    get("paste").click();
    const body = get("body") as any;
    body.value = "My edit";
    pending.resolve("Previous copy");
    await Bun.sleep(10);
    expect(body.value).toBe("My edit");
  } finally {
    await win.happyDOM.close();
  }
});
test("a cloud measurement for an estimated text restores reprises without altering the stored text", async () => {
  const pending = Promise.withResolvers<object>();
  const { win, get, controls, stored } = await fixture(
    song,
    saved,
    undefined,
    undefined,
    async ({ track }) => {
      expect(track.target).toBe(song.id);
      expect(track.lines).toEqual(["One!", "Two", "Three"]);
      return pending.promise;
    },
  );
  try {
    expect(get("lines").children.length).toBe(3);
    pending.resolve({
      timing: {
        duration: song.duration,
        starts: [2200, 4400, 6600],
        rests: [9000, 24000],
        reprises: [{ index: 0, ms: 18000 }],
      },
    });
    await Bun.sleep(25);
    expect(get("lines").children.length).toBe(6);
    expect(get("lines").children[4].textContent).toBe("One!");
    expect(get("source").innerText).toContain("Sincronizada");
    expect(stored()).toEqual(saved);
    get("lines").children[4].click();
    await Bun.sleep(15);
    expect(controls).toEqual([
      { id: song.id, action: "seek", position: 18000 },
    ]);
  } finally {
    await win.happyDOM.close();
  }
});
test("manual timestamps and free text never trigger cloud jobs", async () => {
  let jobs = 0;
  for (const entry of [
    { ...saved, source: "Texto libre", synced: "" },
    { ...saved, source: "Personal", plain: "" },
  ]) {
    const { win } = await fixture(
      song,
      entry,
      undefined,
      undefined,
      async () => {
        jobs++;
        return {};
      },
    );
    await win.happyDOM.close();
  }
  expect(jobs).toBe(0);
});

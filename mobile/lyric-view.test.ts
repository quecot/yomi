import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { journeyView } from "./src/journey-view";

test("train-only keeps the lyric layer transparent from lookup through the next song", async () => {
  const css = await Bun.file(new URL("./style.css", import.meta.url)).text();
  const win = new Window();
  const doc = win.document;
  const style = doc.createElement("style");
  style.textContent = css;
  doc.head.append(style);
  doc.body.innerHTML = '<section id="player"><div id="scroll"><div id="lines"></div></div></section>';
  const scroll = doc.getElementById("scroll")!;
  const lines = doc.getElementById("lines")!;
  // Inspect the transitioning element itself. A transparent parent can hide
  // an opaque layer during the search, then expose it for an entire fade.
  const opacity = () => Number(win.getComputedStyle(lines).opacity || "1");
  const globals = ["window", "document"] as const;
  const prior = globals.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  try {
    Object.defineProperties(globalThis, {
      window: { configurable: true, value: win },
      document: { configurable: true, value: doc },
    });
    const view = journeyView(
      scroll as unknown as HTMLElement, { matches: false } as MediaQueryList,
    );
    for (const id of ["first", "next", "instrumental", "last"]) {
      lines.replaceChildren();
      lines.inert = false;
      view.search(id);
      expect(opacity()).toBe(0);
      if (id === "instrumental") {
        view.confirm(id, "spring", async () => null);
      } else {
        view.vocals(id);
        view.lyrics("scenery");
        lines.inert = true;
        lines.innerHTML = "<p>あの空</p>";
        expect(opacity()).toBe(0);
        lines.innerHTML = "<p>あの<ruby>空<rt>そら</rt></ruby></p>";
      }
      expect(opacity()).toBe(0);
    }
    view.lyrics("both");
    lines.inert = false;
    expect(opacity()).toBe(1);
    view.lyrics("plain");
    expect(opacity()).toBe(1);
    view.dispose(false);
  } finally {
    globals.forEach((key, i) => prior[i]
      ? Object.defineProperty(globalThis, key, prior[i]!)
      : Reflect.deleteProperty(globalThis, key));
    await win.happyDOM.close();
  }
});

import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { journeyView } from "./src/journey-view";
import { withGlobals } from "./test-helpers/globals";

test("train-only keeps the lyric layer transparent from lookup through the next song", async () => {
  const css = await Bun.file(new URL("./style.css", import.meta.url)).text();
  const win = new Window();
  const doc = win.document;
  const style = doc.createElement("style");
  style.textContent = css;
  doc.head.append(style);
  doc.body.innerHTML =
    '<section id="player"><div id="scroll"><div id="lines"></div></div></section>';
  const scroll = doc.getElementById("scroll")!;
  const lines = doc.getElementById("lines")!;
  const opacity = () => Number(win.getComputedStyle(lines).opacity || "1");
  try {
    await withGlobals({ window: win, document: doc }, () => {
      const view = journeyView(
        scroll as unknown as HTMLElement,
        { matches: false } as MediaQueryList,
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
    });
  } finally {
    await win.happyDOM.close();
  }
});

import { afterEach, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { LyricsController } from "../src/controller";
import { wordSegments, type Segment } from "../src/readings";
import { lyricsViewActive } from "../src/spotify-adapter";

const cleanups: (() => void)[] = [];
afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
});
async function settle(rounds = 6) {
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve();
  }
  await new Promise<void>((resolve) => queueMicrotask(resolve));
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  for (let i = 0; i < rounds; i++) {
    await Promise.resolve();
  }
}
async function waitFor(condition: () => boolean, timeoutMs = 1000) {
  await settle(4);
  if (condition()) return;
  const deadline = Date.now() + timeoutMs;
  while (!condition()) {
    if (Date.now() >= deadline) {
      throw new Error(`waitFor timed out after ${timeoutMs}ms`);
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 1));
  }
}
const convert = async (text: string) =>
  text.startsWith("食べる")
    ? [...wordSegments("食べる", "タベル"), { text: text.slice(3) }]
    : wordSegments(text, "ニホンゴ");

function setup(
  converter: (text: string) => Promise<Segment[]> = convert,
  modern = false,
) {
  const window = new Window();
  const document = window.document as unknown as Document;
  const rootClass = modern ? "bqldaBkacR41KxR2Z0jY" : "lyrics-lyrics-container";
  const lineClass = modern
    ? "rzOQhNuCNTsDR8rE8ss1"
    : "lyrics-lyricsContent-lyric";
  const textClass = modern
    ? "_3s1DGSMxRHUVPuxgkoss"
    : "lyrics-lyricsContent-text";
  document.body.innerHTML = `<main><div class="${rootClass}"><div class="${lineClass}"><div class="${textClass}">食べる</div></div></div></main>`;
  const line = document.querySelector<HTMLElement>(`.${textClass}`)!;
  const outer = line.parentElement!;
  let active = true;
  const errors: unknown[] = [];
  const controller = new LyricsController({
    document,
    convert: converter,
    active: () => active,
    debounceMs: 0,
    onError: (error) => errors.push(error),
  });
  cleanups.push(() => {
    controller.dispose();
    window.happyDOM.abort();
  });
  controller.setEnabled(true);
  return {
    window,
    document,
    line,
    outer,
    controller,
    errors,
    leave: () => {
      active = false;
      controller.refresh();
    },
  };
}

test("adds ruby without replacing containers, text objects or click handlers; toggle restores", async () => {
  const { line, outer, controller } = setup();
  const original = line.firstChild;
  let clicks = 0;
  outer.addEventListener("click", () => clicks++);
  await waitFor(() => line.querySelector("rt")?.textContent === "た");
  expect(line.querySelector("rt")?.textContent).toBe("た");
  expect(original?.parentNode).toBe(line);
  line.querySelector<HTMLElement>("ruby")!.click();
  expect(clicks).toBe(1);
  controller.refresh();
  await settle();
  expect(line.querySelectorAll("ruby").length).toBe(1);
  controller.setEnabled(false);
  expect(line.textContent).toBe("食べる");
  expect(line.childNodes.length).toBe(1);
  expect(line.firstChild).toBe(original);
  expect(line.hasAttribute("data-furigana-line")).toBe(false);
  controller.setEnabled(true);
  await waitFor(() => line.querySelectorAll("ruby").length === 1);
  expect(line.querySelectorAll("ruby").length).toBe(1);
});

test("supports actual Spotify 1.3.3 markup, excludes translations and sidebar", async () => {
  const { document, line, outer } = setup(convert, true);
  const translation = document.createElement("div");
  translation.className = "l6Vzbf2Fn9_6nlu6K830";
  translation.textContent = "日本語";
  outer.append(translation);
  const sidebar = document.createElement("aside");
  sidebar.innerHTML =
    '<div class="bqldaBkacR41KxR2Z0jY c2d2xLHGB3XjJBWDrlho"><div class="rzOQhNuCNTsDR8rE8ss1"><div class="_3s1DGSMxRHUVPuxgkoss">食べる</div></div></div>';
  document.body.append(sidebar);
  await waitFor(() => line.querySelector("ruby") !== null);
  expect(line.querySelector("ruby")).not.toBeNull();
  expect(translation.textContent).toBe("日本語");
  expect(sidebar.querySelector("ruby")).toBeNull();
});

test("expanded Now Playing lyrics activate on Home without annotating the sidebar", async () => {
  const { document, line, outer } = setup(convert, true);
  const root = outer.parentElement!;
  root.classList.add("c2d2xLHGB3XjJBWDrlho");
  expect(lyricsViewActive(document, "/")).toBe(false);
  expect(lyricsViewActive(document, "/lyrics")).toBe(true);
  root.parentElement!.classList.add("GaKgrG1UVbShZBzw2cCk");
  expect(lyricsViewActive(document, "/")).toBe(true);
  await waitFor(() => line.querySelector("ruby") !== null);
  expect(line.querySelector("ruby")).not.toBeNull();
  root.remove();
  expect(lyricsViewActive(document, "/")).toBe(false);
});

test("handles React updating the original Text object or replacing element contents", async () => {
  const { line, controller } = setup();
  const node = line.firstChild as Text;
  await waitFor(() => line.querySelector("ruby") !== null);
  node.data = "日本語";
  await waitFor(() => line.querySelector("rt")?.textContent === "にほんご");
  expect(line.querySelector("rt")?.textContent).toBe("にほんご");
  controller.setEnabled(false);
  expect(line.textContent).toBe("日本語");
  controller.setEnabled(true);
  await waitFor(() => line.querySelector("rt")?.textContent === "にほんご");
  line.textContent = "食べる";
  await waitFor(() => line.querySelector("rt")?.textContent === "た");
  expect(line.querySelector("rt")?.textContent).toBe("た");
  controller.setEnabled(false);
  expect(line.textContent).toBe("食べる");
});

test("handles repeated lines, nested markup and removal using React's original text node", async () => {
  const { document, line, outer, controller } = setup();
  const original = line.firstChild!;
  line.append(document.createElement("em"));
  line.lastChild!.textContent = "  Hello 🎵";
  const repeated = outer.cloneNode(true) as HTMLElement;
  outer.after(repeated);
  await waitFor(() => document.querySelectorAll("ruby").length === 2);
  expect(document.querySelectorAll("ruby").length).toBe(2);
  expect(line.querySelector("em")?.textContent).toBe("  Hello 🎵");
  line.removeChild(original);
  await waitFor(() => line.querySelector("ruby") === null);
  expect(line.querySelector("ruby")).toBeNull();
  controller.setEnabled(false);
  expect(line.textContent).toBe("  Hello 🎵");
  expect(repeated.textContent).toBe("食べる  Hello 🎵");
});

test("track change discards pending readings and processes only current content", async () => {
  let resolveOld!: (value: Segment[]) => void;
  const old = new Promise<Segment[]>((resolve) => {
    resolveOld = resolve;
  });
  const { line, controller } = setup((text) =>
    text === "食べる" ? old : convert(text),
  );
  await settle();
  line.textContent = "日本語";
  controller.trackChanged();
  await waitFor(() => line.querySelector("rt")?.textContent === "にほんご");
  resolveOld(await convert("食べる"));
  await settle();
  expect(line.querySelectorAll("ruby").length).toBe(1);
  expect(line.querySelector("rt")?.textContent).toBe("にほんご");
  controller.setEnabled(false);
  expect(line.textContent).toBe("日本語");
});

test("leaving lyrics and disabling during conversion do not apply stale results", async () => {
  let resolve!: (value: Segment[]) => void;
  const pending = new Promise<Segment[]>((r) => {
    resolve = r;
  });
  const { line, controller, leave } = setup(() => pending);
  await settle();
  controller.setEnabled(false);
  resolve(await convert("食べる"));
  await settle();
  expect(line.textContent).toBe("食べる");
  expect(line.querySelector("ruby")).toBeNull();
  controller.setEnabled(true);
  await settle();
  leave();
  await settle();
  expect(line.querySelector("ruby")).toBeNull();
});

test("failure restores original lyrics, reports once, and retries on toggle", async () => {
  let fail = true;
  const { line, controller, errors } = setup(async (text) => {
    if (fail) throw Error("dictionary unavailable");
    return convert(text);
  });
  await waitFor(() => errors.length === 1);
  expect(line.textContent).toBe("食べる");
  expect(errors.length).toBe(1);
  controller.refresh();
  await settle();
  expect(errors.length).toBe(1);
  fail = false;
  controller.setEnabled(false);
  controller.setEnabled(true);
  await waitFor(() => line.querySelector("ruby") !== null);
  expect(line.querySelector("ruby")).not.toBeNull();
});

test("conversion results cannot insert HTML or change the lyric text", async () => {
  const { line } = setup(async () => [{ text: "<img src=x>", reading: "た" }]);
  await settle();
  expect(line.textContent).toBe("食べる");
  expect(line.querySelector("img")).toBeNull();
});

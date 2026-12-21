import { afterEach, expect, test } from "bun:test";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Window } from "happy-dom";
import {
  hookMiniplayer,
  nativeLyricsCss,
  type Chunk,
  type Runtime,
  type Factory,
  type PipWindow,
} from "../src/miniplayer-adapter";
import { createMiniplayerWrapper } from "../src/miniplayer";
import { LyricsController } from "../src/controller";
import { lyricsViewActive } from "../src/spotify-adapter";
import { wordSegments } from "../src/readings";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});
async function settle(rounds = 6) {
  for (let i = 0; i < rounds; i++) await Promise.resolve();
  await new Promise<void>((resolve) => queueMicrotask(resolve));
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  for (let i = 0; i < rounds; i++) await Promise.resolve();
}
async function waitFor(condition: () => boolean, timeoutMs = 1000) {
  await settle(4);
  if (condition()) return;
  const deadline = Date.now() + timeoutMs;
  while (!condition()) {
    if (Date.now() >= deadline)
      throw new Error(`waitFor timed out after ${timeoutMs}ms`);
    await new Promise<void>((resolve) => setTimeout(resolve, 1));
  }
}

test.each(["79395", "70280"])(
  "hooks lazy native miniplayer %s once and restores its factory",
  (moduleId) => {
    const cache: Record<string, { exports: Record<string, unknown> }> = {};
    const require = ((id: string) => {
      if (cache[id]) return cache[id].exports;
      const module = { exports: {} };
      cache[id] = module;
      require.m[id]!(module, module.exports, require);
      return module.exports;
    }) as Runtime;
    require.m = {};
    const chunks = {
      push(...chunks: Chunk[]) {
        for (const [, modules, callback] of chunks) {
          Object.assign(require.m, modules);
          callback?.(require);
        }
        return 42;
      },
    };
    const initialPush = chunks.push;
    let wraps = 0;
    const Original = () => null;
    const Wrapped = () => null;
    const errors: unknown[] = [];
    const stop = hookMiniplayer(
      chunks,
      (component) => {
        expect(component).toBe(Original);
        wraps++;
        return Wrapped;
      },
      (error) => errors.push(error),
    );
    const factory: Factory = (_module, exports) => {
      exports.PiPMiniPlayer = { type: Original };
    };
    expect(chunks.push([[1328], { [moduleId]: factory }])).toBe(42);
    const memo = require(moduleId).PiPMiniPlayer;
    expect(memo.type).toBe(Wrapped);
    require(moduleId);
    expect(wraps).toBe(1);
    expect(errors).toEqual([]);
    stop();
    expect(memo.type).toBe(Original);
    expect(chunks.push).toBe(initialPush);
    expect(require.m[moduleId]).toBe(factory);
  },
);

test("copies native lyric CSS with media rules, scoped away from miniplayer controls", () => {
  const window = new Window();
  cleanups.push(async () => {
    await window.happyDOM.close();
  });
  const style = window.document.createElement("style");
  style.textContent =
    ".rzOQhNuCNTsDR8rE8ss1, .MFEBmMwUCW5Qmg8VwGim { color: var(--lyrics-color-active); } button { color: red; } @media (min-width: 200px) { .F7dK_hSTIn8Dlw3NT4dD { padding: 10px; } }";
  window.document.head.append(style);
  const css = nativeLyricsCss(window.document as unknown as Document);
  expect(css).toContain("@scope ([data-furigana-mini-lyrics])");
  expect(css).toContain("var(--lyrics-color-active)");
  expect(css).toContain("@media");
  expect(css).toContain(".F7dK_hSTIn8Dlw3NT4dD");
  expect(css).not.toContain("button");
});

test("reuses native lyrics and controls across track changes, furigana toggle, closing and reopening", async () => {
  const main = new Window();
  const pip = new Window();
  const priorWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: pip,
  });
  cleanups.push(async () => {
    if (priorWindow) Object.defineProperty(globalThis, "window", priorWindow);
    else Reflect.deleteProperty(globalThis, "window");
    await Promise.all([main.happyDOM.close(), pip.happyDOM.close()]);
  });
  const document = pip.document as unknown as Document;
  let item = { uri: "spotify:track:one", text: "食べる" };
  const subscriptions = new Set<() => void>();
  const usePlayer = (select: (state: { item: typeof item }) => unknown) => {
    const value = React.useSyncExternalStore(
      (listener) => {
        subscriptions.add(listener);
        return () => {
          subscriptions.delete(listener);
        };
      },
      () => item,
    );
    return select({ item: value });
  };
  const ScrollContext = React.createContext<any>(null);
  let seeks = 0,
    plays = 0,
    focused = 0,
    renderedItem: unknown,
    preference = false;
  function NativeLyrics({
    item,
    format,
  }: {
    item: { text: string };
    format: string;
  }) {
    expect(format).toBe("cinema");
    expect(React.useContext(ScrollContext).scrollNodeRef).toBeDefined();
    renderedItem = item;
    return React.createElement(
      "div",
      { className: "bm5I7yGVN8NXt6vH9eiC EW7K4621fZWOFX6wdnFp" },
      React.createElement(
        "div",
        { className: "MFEBmMwUCW5Qmg8VwGim", onClick: () => seeks++ },
        React.createElement(
          "div",
          { className: "tUO1WBVA3vpkKoCsTCU_" },
          item.text,
        ),
      ),
    );
  }
  const Original = () =>
    React.createElement(
      "button",
      { id: "native-play", onClick: () => plays++ },
      "Play",
    );
  const focusToken = Symbol("FocusMainWindowAPI");
  const modules: Record<number, unknown> = {
    62515: React,
    43913: { A: NativeLyrics },
    80715: { o: usePlayer },
    71949: { bi: ScrollContext },
    3074: { n: focusToken },
    14856: {
      N: (token: unknown) => {
        expect(token).toBe(focusToken);
        return {
          canFocusMainWindow: () => true,
          focusMainWindow: () => {
            focused++;
          },
        };
      },
    },
  };
  const require = ((id: number) => modules[id]) as Runtime;
  require.m = {
    43913: (_module, exports) => {
      exports["--lyrics-color-active"] = true;
    },
  };
  const controllers = new Set<LyricsController>();
  const errors: unknown[] = [];
  Object.assign(main, { documentPictureInPicture: { window: pip } });
  const Wrapped = createMiniplayerWrapper(Original, require, {
    window: main as unknown as PipWindow,
    readPreference: () => preference,
    savePreference: (value) => {
      preference = value;
    },
    attachDocument: (document) => {
      const controller = new LyricsController({
        document,
        convert: async (text) =>
          wordSegments(text, text === "食べる" ? "タベル" : "ニホンゴ"),
        active: () => lyricsViewActive(document, ""),
        debounceMs: 0,
      });
      controllers.add(controller);
      controller.setEnabled(true);
      return () => {
        controller.dispose();
        controllers.delete(controller);
      };
    },
    onError: (error) => errors.push(error),
  });
  const root = createRoot(document.body);
  cleanups.push(async () => {
    flushSync(() => root.unmount());
    await settle();
  });
  flushSync(() => root.render(React.createElement(Wrapped)));
  expect(controllers.size).toBe(1);
  expect(document.querySelector("[data-furigana-mini-lyrics]")).toBeNull();
  document
    .querySelector<HTMLButtonElement>('[aria-label="Open Spotify"]')!
    .click();
  expect(focused).toBe(1);
  expect(preference).toBe(false);
  const toggle = () =>
    flushSync(() =>
      document
        .querySelector<HTMLButtonElement>("[data-furigana-mini-toggle]")!
        .click(),
    );
  toggle();
  await waitFor(() => document.querySelector("rt")?.textContent === "た");
  expect(renderedItem).toBe(item);
  expect(document.querySelector("rt")?.textContent).toBe("た");
  document
    .querySelector<HTMLButtonElement>('[aria-label="Open Spotify"]')!
    .click();
  expect(focused).toBe(2);
  expect(document.querySelector("[data-furigana-mini-lyrics]")).not.toBeNull();
  document.querySelector<HTMLElement>("ruby")!.click();
  document.querySelector<HTMLButtonElement>("#native-play")!.click();
  expect(seeks).toBe(1);
  expect(plays).toBe(1);
  flushSync(() => {
    item = { uri: "spotify:track:two", text: "日本語" };
    controllers.forEach((c) => c.trackChanged());
    subscriptions.forEach((fn) => fn());
  });
  await waitFor(() => document.querySelector("rt")?.textContent === "にほんご");
  expect(document.querySelector("rt")?.textContent).toBe("にほんご");
  controllers.forEach((c) => c.setEnabled(false));
  expect(document.querySelector(".tUO1WBVA3vpkKoCsTCU_")!.textContent).toBe(
    "日本語",
  );
  expect(document.querySelector("ruby")).toBeNull();
  controllers.forEach((c) => c.setEnabled(true));
  await waitFor(() => document.querySelectorAll("ruby").length === 1);
  expect(document.querySelectorAll("ruby").length).toBe(1);
  toggle();
  expect(preference).toBe(false);
  expect(document.querySelector("[data-furigana-mini-lyrics]")).toBeNull();
  toggle();
  await waitFor(() => document.querySelectorAll("ruby").length === 1);
  expect(document.querySelectorAll("ruby").length).toBe(1);
  flushSync(() => root.render(null));
  expect(controllers.size).toBe(0);
  expect(subscriptions.size).toBe(0);
  expect(document.querySelector("[data-furigana-mini-style]")).toBeNull();
  flushSync(() => root.render(React.createElement(Wrapped)));
  await waitFor(() => document.querySelectorAll("ruby").length === 1);
  expect(preference).toBe(true);
  expect(document.querySelectorAll("ruby").length).toBe(1);
  expect(controllers.size).toBe(1);
  expect(errors).toEqual([]);
});

test("swallows a throwing pip.resizeTo without breaking mount or reporting an error", async () => {
  const main = new Window();
  const pip = new Window();
  const priorWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: pip,
  });
  Object.defineProperty(pip, "innerHeight", { configurable: true, value: 200 });
  Object.defineProperty(pip, "outerHeight", { configurable: true, value: 220 });
  Object.defineProperty(pip, "outerWidth", { configurable: true, value: 280 });
  let resizeAttempts = 0;
  pip.resizeTo = () => {
    resizeAttempts++;
    throw new Error("resize denied");
  };
  cleanups.push(async () => {
    if (priorWindow) Object.defineProperty(globalThis, "window", priorWindow);
    else Reflect.deleteProperty(globalThis, "window");
    await Promise.all([main.happyDOM.close(), pip.happyDOM.close()]);
  });
  const ScrollContext = React.createContext<any>(null);
  const usePlayer = () => ({ uri: "spotify:track:one", text: "食べる" });
  const NativeLyrics = () =>
    React.createElement("div", { className: "tUO1WBVA3vpkKoCsTCU_" }, "食べる");
  const Original = () =>
    React.createElement("button", { id: "native-play" }, "Play");
  const focusToken = Symbol("FocusMainWindowAPI");
  const modules: Record<number, unknown> = {
    62515: React,
    43913: { A: NativeLyrics },
    80715: { o: usePlayer },
    71949: { bi: ScrollContext },
    3074: { n: focusToken },
    14856: {
      N: () => ({ canFocusMainWindow: () => true, focusMainWindow: () => {} }),
    },
  };
  const require = ((id: number) => modules[id]) as Runtime;
  require.m = {
    43913: (_module, exports) => {
      exports["--lyrics-color-active"] = true;
    },
  };
  const errors: unknown[] = [];
  let preference = false;
  let detached = false;
  Object.assign(main, { documentPictureInPicture: { window: pip } });
  const Wrapped = createMiniplayerWrapper(Original, require, {
    window: main as unknown as PipWindow,
    readPreference: () => preference,
    savePreference: (value) => {
      preference = value;
    },
    attachDocument: () => () => {
      detached = true;
    },
    onError: (error) => errors.push(error),
  });
  const root = createRoot(pip.document.body as unknown as HTMLElement);
  cleanups.push(async () => {
    flushSync(() => root.unmount());
    await settle();
  });
  flushSync(() => root.render(React.createElement(Wrapped)));
  flushSync(() =>
    (
      pip.document.querySelector(
        "[data-furigana-mini-toggle]",
      ) as unknown as HTMLButtonElement
    ).click(),
  );
  expect(resizeAttempts).toBe(1);
  expect(preference).toBe(true);
  expect(
    pip.document.querySelector("[data-furigana-mini-lyrics]"),
  ).not.toBeNull();
  expect(errors).toEqual([]);
  expect(detached).toBe(false);
});

import type * as ReactTypes from "react";
import {
  hookMiniplayer,
  mainWindowFocusHook,
  nativeLyricsModules,
  nativeLyricsCss,
  MINI_CSS,
  type PipWindow,
  type Runtime,
} from "./miniplayer-adapter";

export interface MiniplayerOptions {
  window: PipWindow;
  readPreference: () => boolean;
  savePreference: (value: boolean) => void;
  attachDocument: (document: Document) => () => void;
  onError: (error: unknown) => void;
}

export function createMiniplayerWrapper(
  Original: ReactTypes.ComponentType<any>,
  require: Runtime,
  options: MiniplayerOptions,
): ReactTypes.ComponentType<any> {
  const { React, Lyrics, usePlayer, ScrollContext } =
    nativeLyricsModules(require);
  const h = React.createElement;
  const useFocusMainWindow = mainWindowFocusHook(require, options.window);
  class Boundary extends React.Component<
    { children?: ReactTypes.ReactNode },
    { failed: boolean }
  > {
    state = { failed: false };
    static getDerivedStateFromError() {
      return { failed: true };
    }
    componentDidCatch(error: Error) {
      options.onError(error);
    }
    render() {
      return this.state.failed
        ? h(
            "p",
            { "data-furigana-mini-error": "", role: "status" },
            "Lyrics could not open. Switch back to artwork and try again.",
          )
        : this.props.children;
    }
  }
  function NativeLyrics() {
    const item = usePlayer(
      (state) => state?.item,
      (a, b) => a?.uri === b?.uri,
    );
    return item
      ? h(Lyrics, { format: "cinema", item })
      : h("p", { role: "status" }, "Play a song to see lyrics.");
  }
  function LyricsPanel() {
    const scrollNodeRef = React.useRef<HTMLDivElement>(null);
    const scrollContext = React.useMemo(
      () => ({
        scrollNodeRef,
        scrollNodeChildRef: { current: null },
        afterTheScrollNodeRef: { current: null },
        beforeTheScrollNodeRef: { current: null },
      }),
      [],
    );
    return h(
      "div",
      {
        "data-furigana-mini-lyrics": "",
        ref: scrollNodeRef,
        role: "region",
        "aria-label": "Lyrics",
      },
      h(
        Boundary,
        null,
        h(ScrollContext.Provider, { value: scrollContext }, h(NativeLyrics)),
      ),
    );
  }
  function MiniLyrics() {
    const [visible, setVisible] = React.useState(options.readPreference);
    const focusMainWindow = useFocusMainWindow();
    React.useEffect(() => {
      const document =
        options.window.documentPictureInPicture?.window?.document;
      if (!document) return;
      const style = document.createElement("style");
      style.dataset.furiganaMiniStyle = "";
      style.textContent = nativeLyricsCss(options.window.document) + MINI_CSS;
      document.head.append(style);
      const detach = options.attachDocument(document);
      return () => {
        detach();
        style.remove();
      };
    }, []);
    const toggle = () => {
      const next = !visible;
      setVisible(next);
      options.savePreference(next);
      const pip = options.window.documentPictureInPicture?.window;
      if (next && pip && pip.innerHeight < 360) {
        try {
          pip.resizeTo(
            Math.max(pip.outerWidth, 320),
            440 + pip.outerHeight - pip.innerHeight,
          );
        } catch {}
      }
    };
    return h(
      React.Fragment,
      null,
      h(
        "div",
        { "data-furigana-mini-toolbar": "" },
        h(
          "button",
          {
            type: "button",
            "data-furigana-mini-toggle": "",
            "aria-label": "Show lyrics",
            "aria-pressed": visible,
            onClick: toggle,
          },
          "Lyrics",
        ),
        h(
          "button",
          {
            type: "button",
            "data-furigana-mini-open": "",
            "aria-label": "Open Spotify",
            title: "Open Spotify",
            onClick: focusMainWindow,
          },
          "Open Spotify",
        ),
      ),
      visible ? h(LyricsPanel) : null,
    );
  }
  return function MiniplayerWithLyrics(props) {
    return h(
      React.Fragment,
      null,
      h(Original, props),
      h(Boundary, null, h(MiniLyrics)),
    );
  };
}

export function installMiniplayer(options: MiniplayerOptions): () => void {
  if (!options.window.rspackChunk || !options.window.documentPictureInPicture)
    return () => {};
  try {
    return hookMiniplayer(
      options.window.rspackChunk,
      (original, require) =>
        createMiniplayerWrapper(original, require, options),
      options.onError,
    );
  } catch (error) {
    options.onError(error);
    return () => {};
  }
}

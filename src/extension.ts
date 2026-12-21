import { LyricsController } from "./controller";
import { createConverter } from "./readings";
import { loadTokenizer } from "./dictionary";
import { lyricsViewActive } from "./spotify-adapter";
import { installMiniplayer } from "./miniplayer";

interface MenuItem {
  isEnabled: boolean;
  register(): void;
  deregister(): void;
}
interface SpicetifyApi {
  Menu: {
    Item: new (
      name: string,
      enabled: boolean,
      callback: (item: MenuItem) => void,
    ) => MenuItem;
  };
  Player: {
    addEventListener(event: string, callback: () => void): void;
    removeEventListener(event: string, callback: () => void): void;
  };
  Platform: {
    History: {
      location: { pathname: string };
      listen(callback: () => void): () => void;
    };
  };
  LocalStorage: {
    get(key: string): string | null;
    set(key: string, value: string): void;
  };
  showNotification(message: string, error?: boolean): void;
}
declare global {
  interface Window {
    Spicetify?: SpicetifyApi;
    __spotifyFuriganaCleanup?: () => void;
  }
}

const STORAGE_KEY = "spotify-furigana:enabled";
const CSS = `
  [data-furigana-line] { line-height: 1.8 !important; overflow: visible !important; }
  [data-spotify-furigana] { white-space: inherit; }
  [data-spotify-furigana] ruby { ruby-position: over; ruby-align: center; }
  [data-spotify-furigana] rt { font-size: .48em; font-weight: 500; line-height: 1.1; color: inherit; user-select: none; }
`;

function start(): void {
  window.__spotifyFuriganaCleanup?.();
  let timer: ReturnType<typeof setTimeout>;
  let stopped = false;
  window.__spotifyFuriganaCleanup = () => {
    stopped = true;
    clearTimeout(timer);
  };
  const init = () => {
    if (stopped) return;
    const api = window.Spicetify;
    if (
      !api?.Menu?.Item ||
      !api.Player?.addEventListener ||
      !api.Platform?.History?.listen ||
      !api.LocalStorage ||
      !document.body
    ) {
      timer = setTimeout(init, 200);
      return;
    }
    let enabled = true;
    try {
      enabled = api.LocalStorage.get(STORAGE_KEY) !== "false";
    } catch {}
    const convert = createConverter(loadTokenizer);
    const controllers = new Set<LyricsController>();
    const detachDocuments = new Set<() => void>();
    const attachDocument = (target: Document) => {
      const style = target.createElement("style");
      style.dataset.spotifyFuriganaStyle = "";
      style.textContent = CSS;
      target.head.append(style);
      const controller = new LyricsController({
        document: target,
        convert,
        active: () =>
          lyricsViewActive(
            target,
            target === document ? api.Platform.History.location.pathname : "",
          ),
        onError: (error) => {
          console.error("[Spotify Furigana] Conversion failed", error);
          api.showNotification(
            "Furigana could not load. Original lyrics are preserved. Toggle Furigana off and on to retry.",
            true,
          );
        },
      });
      controllers.add(controller);
      controller.setEnabled(enabled);
      const detach = () => {
        controller.dispose();
        controllers.delete(controller);
        style.remove();
        detachDocuments.delete(detach);
        target.defaultView?.removeEventListener("pagehide", detach);
      };
      detachDocuments.add(detach);
      target.defaultView?.addEventListener("pagehide", detach, { once: true });
      return detach;
    };
    attachDocument(document);
    const uninstallMiniplayer = installMiniplayer({
      window,
      attachDocument,
      readPreference: () => {
        try {
          return (
            api.LocalStorage.get("spotify-furigana:miniplayer-lyrics") ===
            "true"
          );
        } catch {
          return false;
        }
      },
      savePreference: (value) => {
        try {
          api.LocalStorage.set(
            "spotify-furigana:miniplayer-lyrics",
            String(value),
          );
        } catch {}
      },
      onError: (error) =>
        console.error(
          "[Spotify Furigana] Miniplayer lyrics unavailable",
          error,
        ),
    });
    const menu = new api.Menu.Item("Furigana", enabled, (item) => {
      enabled = !enabled;
      item.isEnabled = enabled;
      try {
        api.LocalStorage.set(STORAGE_KEY, String(enabled));
      } catch {}
      controllers.forEach((controller) => controller.setEnabled(enabled));
    });
    menu.register();
    const onTrack = () =>
      controllers.forEach((controller) => controller.trackChanged());
    api.Player.addEventListener("songchange", onTrack);
    const unlisten = api.Platform.History.listen(() =>
      controllers.forEach((controller) => controller.refresh()),
    );
    window.__spotifyFuriganaCleanup = () => {
      stopped = true;
      uninstallMiniplayer();
      [...detachDocuments].forEach((detach) => detach());
      api.Player.removeEventListener("songchange", onTrack);
      unlisten();
      menu.deregister();
    };
    console.info(
      "[Spotify Furigana] Ready. Toggle Furigana in the profile menu.",
    );
  };
  init();
}
start();

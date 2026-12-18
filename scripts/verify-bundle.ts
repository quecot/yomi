import { Window } from "happy-dom";
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";
import { root } from "./build";

// Executes the *production* IIFE in a DOM fixture, never a browser or Spotify UI.
const window = new Window({ url: "https://spotify.invalid/lyrics" });
const document = window.document;
document.body.innerHTML = '<main class="jmMK_tQ7h5GQ5tGnPVIU"><div class="bm5I7yGVN8NXt6vH9eiC EW7K4621fZWOFX6wdnFp"><div class="MFEBmMwUCW5Qmg8VwGim"><div class="tUO1WBVA3vpkKoCsTCU_">日本語を食べる。 Hello 🎵</div></div></div></main>';
let networkCalls = 0;
const blocked = () => { networkCalls++; throw Error("Network disabled during bundle verification"); };
window.fetch = blocked;
Object.defineProperty(window, "XMLHttpRequest", { value: class { constructor() { blocked(); } } });
Object.defineProperty(window, "WebSocket", { value: class { constructor() { blocked(); } } });
const storage = new Map<string, string>();
const listeners = new Map<string, () => void>();
let registered = 0;
let menu: MenuItem;
class MenuItem {
  constructor(public name: string, public isEnabled: boolean, public onClick: (self: MenuItem) => void) { menu = this; }
  register() { registered++; }
  deregister() { registered--; }
}
const errors: string[] = [];
(window as unknown as { Spicetify: unknown }).Spicetify = {
  Menu: { Item: MenuItem },
  Player: { addEventListener: (name: string, fn: () => void) => listeners.set(name, fn), removeEventListener: (name: string) => listeners.delete(name) },
  Platform: { History: { location: { pathname: "/" }, listen: () => () => {} } },
  LocalStorage: { get: (key: string) => storage.get(key) ?? null, set: (key: string, value: string) => storage.set(key, value) },
  showNotification: (message: string) => errors.push(message),
};
const code = await Bun.file(join(root, "dist/spotify-furigana.js")).text();
const context = createContext({ window, document, console, atob, setTimeout, clearTimeout,
  fetch: blocked, XMLHttpRequest: window.XMLHttpRequest, WebSocket: window.WebSocket });
const start = performance.now();
try {
  runInContext(code, context);
  const deadline = Date.now() + 20_000;
  while (!document.querySelector("ruby") && !errors.length && Date.now() < deadline) await Bun.sleep(25);
  assert.deepEqual(errors, []);
  assert.ok(document.querySelector("ruby"), "Production bundle did not annotate Japanese lyrics");
  const readings = [...document.querySelectorAll("rt")].map(rt => rt.textContent);
  assert.ok(readings.includes("にほんご"), `Unexpected dictionary readings: ${readings}`);
  assert.ok(readings.includes("た"), "Okurigana alignment failed");
  assert.equal(networkCalls, 0);
  assert.equal(registered, 1);
  menu!.onClick(menu!);
  assert.equal(storage.get("spotify-furigana:enabled"), "false");
  assert.equal(document.querySelector(".tUO1WBVA3vpkKoCsTCU_")!.textContent, "日本語を食べる。 Hello 🎵");
  runInContext(code, context); // Extension reload cleans up the earlier instance and honors saved off state.
  await Bun.sleep(100);
  assert.equal(registered, 1);
  assert.equal(listeners.size, 1);
  assert.equal(document.querySelector("ruby"), null);
  assert.equal(menu!.isEnabled, false);
  assert.equal(networkCalls, 0);
  console.log(`Production bundle passed with network blocked (${Math.round(performance.now() - start)} ms). Readings: ${readings.join(", ")}. Toggle persistence and reload cleanup passed.`);
} finally {
  (window as unknown as { __spotifyFuriganaCleanup?: () => void }).__spotifyFuriganaCleanup?.();
  await window.happyDOM.close();
}

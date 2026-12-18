import type * as React from "react";

// The miniplayer and the main lyrics page share Spotify's module runtime.
// Keep version-specific module IDs, exports, and selectors in this adapter.
const MINI_MODULES = ["79395", "70280"]; // Spotify 1.3.3 and 1.3.9
export const MINI_ROOT = "[data-furigana-mini-lyrics]";
type Module = { exports: Record<string, unknown> };
export type Factory = (module: Module, exports: Module["exports"], require: Runtime) => void;
export interface Runtime {
  (id: string | number): any;
  m: Record<string, Factory>;
}
export type Chunk = [unknown[], Record<string, Factory>, ((require: Runtime) => unknown)?];
export type Chunks = { push(...chunks: Chunk[]): unknown };
export interface PipWindow extends Window {
  documentPictureInPicture?: { window: Window | null };
  rspackChunk?: Chunks;
}

function modernLyricsRuntime(require: Runtime): boolean {
  return !!require.m?.[43913]?.toString().includes("--lyrics-color-active");
}

export function mainWindowFocusHook(require: Runtime, mainWindow: Window): () => () => void {
  // Use the same desktop window service as Spotify's clickable miniplayer artwork.
  // window.focus is the fallback for versions without that private service.
  try {
    const modern = modernLyricsRuntime(require);
    const useService = require(modern ? 14856 : 87183).N as (token: unknown) => { canFocusMainWindow(): boolean; focusMainWindow(): void };
    const token = require(modern ? 3074 : 4046).n;
    if (typeof useService === "function" && token) return () => {
      const service = useService(token);
      return () => {
        if (service.canFocusMainWindow()) service.focusMainWindow();
        else mainWindow.focus();
      };
    };
  } catch { /* Native service unavailable in this Spotify version. */ }
  return () => () => mainWindow.focus();
}

export function nativeLyricsModules(require: Runtime) {
  const modern = modernLyricsRuntime(require);
  const React = require(62515) as typeof import("react");
  const Lyrics = require(modern ? 43913 : 23048).A as React.ComponentType<{ format: string; item: unknown }>;
  const usePlayer = require(modern ? 80715 : 53703).o as <T>(select: (state: any) => T, equal?: (a: T, b: T) => boolean) => T;
  const ScrollContext = require(modern ? 71949 : 15825).bi as React.Context<unknown>;
  if (!React?.createElement || !Lyrics || !usePlayer || !ScrollContext?.Provider) {
    throw new Error("Spotify's native lyrics components are not available in this version.");
  }
  return { React, Lyrics, usePlayer, ScrollContext };
}

/** Wrap only the native miniplayer, before its lazy module is first rendered. */
export function hookMiniplayer(
  chunks: Chunks,
  wrap: (original: React.ComponentType<any>, require: Runtime) => React.ComponentType<any>,
  onError: (error: unknown) => void,
): () => void {
  let require: Runtime | undefined;
  chunks.push([[Symbol("spotify-furigana-runtime")], {}, runtime => { require = runtime; }]);
  if (!require?.m) throw new Error("Spotify's module runtime is unavailable.");
  const runtime = require;
  let stopped = false;
  const originals = new Map<Factory, Factory>();
  const patched = new Map<{ type: React.ComponentType<any> }, React.ComponentType<any>>();
  const patch = (exports: Module["exports"], req: Runtime) => {
    const memo = exports.PiPMiniPlayer as { type: React.ComponentType<any> } | undefined;
    if (stopped || !memo || typeof memo.type !== "function" || patched.has(memo)) return;
    const original = memo.type;
    memo.type = wrap(original, req);
    patched.set(memo, original);
  };
  const intercept = (modules: Record<string, Factory>, id: string) => {
    const original = modules[id];
    if (!original || originals.has(original)) return;
    // Refuse an unrelated module if Spotify changes its module IDs.
    if (!original.toString().includes("PiPMiniPlayer")) return;
    const replacement: Factory = function(this: unknown, module, exports, req) {
      original.call(this, module, exports, req);
      try { patch(module.exports, req); } catch (error) { onError(error); }
    };
    originals.set(replacement, original);
    modules[id] = replacement;
  };
  MINI_MODULES.forEach(id => intercept(runtime.m, id));
  const previousPush = chunks.push;
  const push = function(this: Chunks, ...items: Chunk[]) {
    if (!stopped) items.forEach(item => MINI_MODULES.forEach(id => intercept(item[1], id)));
    return previousPush.apply(this, items);
  };
  chunks.push = push;
  return () => {
    stopped = true;
    if (chunks.push === push) chunks.push = previousPush;
    for (const [memo, original] of patched) memo.type = original;
    for (const id of MINI_MODULES) {
      const original = originals.get(runtime.m[id]!);
      if (original) runtime.m[id] = original;
    }
  };
}

// Copy Spotify's own lyrics CSS from the already loaded stylesheets. No fetch and
// no second lyrics renderer. Scope the rules so the miniplayer keeps its styling.
const LYRIC_CLASSES = /\.(?:bqldaBkacR41KxR2Z0jY|rzOQhNuCNTsDR8rE8ss1|_3s1DGSMxRHUVPuxgkoss|NAOY0Orzgl4rd4__VtAw|l2GQ00sPnkqe8YLHcfzL|l6Vzbf2Fn9_6nlu6K830|upDNlpL8xEkxmKWWw9IF|doZzvPCIN1NZLKKqdAgi|iQI5RLqUMlsL6Ip_spK5|_i2l4_1lRMAWBsrpi3Fo|j49x2AyNlmQCexa2qffV|XhzPTXzRwqe1ESzyPlSB|nqmjceMqTFCSMXlnquLP|bDlqrHmbHstExWu6T7Ms|Z4p1w3oyQ4DywWkVqqQX|MrgBUVp7VCOKYrn3RSUT|NorlujUt23yDzw2PPbPW|Q0exl7uW2qqjlP87L3V7|pdVvG8P5IGnhLGGnwz7X|PFXNzc1L11EOn5ahqmPw)\b/;
const LYRIC_CLASSES_139 = /\.(?:bm5I7yGVN8NXt6vH9eiC|MFEBmMwUCW5Qmg8VwGim|tUO1WBVA3vpkKoCsTCU_|F7dK_hSTIn8Dlw3NT4dD|t3jTARRdoLQZ0LowMbxg|ULuul4Syvtoi_fq4QdBs|OO5v3OMa2PK4lGko0ak6|oynDTc2WWuxgQr7bKZ9x|bcHULqwNXkqRAB5k2IjN|aRgHH3jy_GwGaSqqfqWw|D8oRLHjMGCOtt5A4kpTU|dn4wDBmqFlvyQOgaYsbK|OaXGHrbiWJI_moHj0__w|L2ypHCdLCyn18Dr7JDKJ|VsVD4We_Pvimo6lXWlSA|o54__mMFt_HC9bA5KeLQ|JNj7ttiur6OBP5D0GA0p|zEfB3aM3Dfg0yX3k2_Og|T7nBnzAR8Blizb7NfI1W|H7Ai2pM9IHurXobnSDQY)\b/;
const MINI_SETTINGS = ":is(.rzlfiIUtqnkMOlKG4j5N, .JTWpd5xL7UEdepspzdaC)";

export function nativeLyricsCss(document: Document): string {
  const collect = (rules: CSSRuleList): string => [...rules].map(rule => {
    if ("selectorText" in rule) {
      const { selectorText } = rule as CSSStyleRule;
      return LYRIC_CLASSES.test(selectorText) || LYRIC_CLASSES_139.test(selectorText) ? rule.cssText : "";
    }
    const group = rule as CSSGroupingRule;
    if ("cssRules" in group) {
      const children = collect(group.cssRules);
      return children ? `${rule.cssText.slice(0, rule.cssText.indexOf("{"))}{${children}}` : "";
    }
    return "";
  }).join("\n");
  const css = [...document.styleSheets].map(sheet => {
    try { return collect(sheet.cssRules); } catch { return ""; }
  }).join("\n");
  return `@scope (${MINI_ROOT}) {${css}}`;
}

export const MINI_CSS = `
  /* Spotify snapshots its artwork into a top-layer view transition on hover.
     Those snapshots paint above ordinary z-index layers, including the lyrics. */
  html:has(${MINI_ROOT})::view-transition { display: none !important; }
  html:has(${MINI_ROOT}) [style], html:has(${MINI_ROOT}) body * { view-transition-name: none !important; }
  body:has(${MINI_ROOT}) :is(.y1dGEHPJ9UVrwsYVu7bZ, .f5QJtWrpSuoyHxOKmpdj, [data-testid="pip-hover-element"]) { visibility: hidden !important; }
  [data-furigana-mini-toolbar] { position: fixed; top: 4px; left: 32px; right: 32px; z-index: 20; display: flex; justify-content: center; gap: 6px; pointer-events: none; }
  [data-furigana-mini-toolbar] button { border: 0; border-radius: 12px; padding: 3px 10px; background: #242424; color: #fff; font: 600 12px sans-serif; white-space: nowrap; cursor: pointer; pointer-events: auto; -webkit-app-region: no-drag; }
  [data-furigana-mini-toggle][aria-pressed="true"] { color: #1ed760; }
  [data-furigana-mini-toolbar] button:focus-visible { outline: 2px solid white; outline-offset: 2px; }
  @media (max-width: 250px) { [data-furigana-mini-toolbar] button { font-size: 11px; padding-inline: 6px; } }
  ${MINI_ROOT} { position: fixed; inset: 30px 0 96px; z-index: 4; overflow: auto; overscroll-behavior: contain; background: #121212; color: #fff; -webkit-app-region: no-drag; }
  ${MINI_ROOT} :is(.bqldaBkacR41KxR2Z0jY, .bm5I7yGVN8NXt6vH9eiC) { height: auto !important; min-height: 100%; }
  ${MINI_ROOT} :is(.NAOY0Orzgl4rd4__VtAw, .F7dK_hSTIn8Dlw3NT4dD) { margin-top: 0 !important; padding: 24px 16px 45% !important; }
  ${MINI_ROOT} :is(.l2GQ00sPnkqe8YLHcfzL, .t3jTARRdoLQZ0LowMbxg) { width: 100% !important; font-size: clamp(18px, 5vw, 28px) !important; }
  ${MINI_ROOT} :is(.iQI5RLqUMlsL6Ip_spK5, .bcHULqwNXkqRAB5k2IjN) { display: none; }
  body:has(${MINI_ROOT}):not(:has(${MINI_SETTINGS})) [data-testid="document-pip-hover-element"] { position: fixed !important; inset: auto 0 0 !important; height: 92px; margin: 0 !important; border-radius: 0 !important; background: #121212 !important; opacity: 1 !important; visibility: visible !important; z-index: 5; }
  body:has(${MINI_ROOT}) :is(.mM_WSx5yRBWqdDUmT4g4, [data-testid="document-pip-player-controls"]) { margin: 0 !important; justify-content: center !important; }
  body:has(${MINI_ROOT}) :is(.EzPoLIScjzpb5dT11zKZ, .z4sqUHOpydUxxrX0vrZG) { transform: none !important; opacity: 1 !important; }
  body:has(${MINI_SETTINGS}) :is(${MINI_ROOT}, [data-furigana-mini-toolbar]) { display: none; }
  [data-furigana-mini-error] { padding: 24px; font: 14px/1.5 sans-serif; }
`;

// Class names from Spotify 1.3.3 and 1.3.9. Keep sidebar lyrics out of
// the main-page selection while allowing the same renderer in cinema and PiP.
const lyricsViews = [
  { root: ".bqldaBkacR41KxR2Z0jY", sidebar: ".c2d2xLHGB3XjJBWDrlho", cinema: ".GaKgrG1UVbShZBzw2cCk" },
  { root: ".bm5I7yGVN8NXt6vH9eiC", sidebar: ".EW7K4621fZWOFX6wdnFp", cinema: ".jmMK_tQ7h5GQ5tGnPVIU" },
];
export const CINEMA_SELECTOR = lyricsViews.map(({ cinema, root }) => `${cinema} ${root}`).join(", ");
export const MINI_SELECTOR = lyricsViews.map(({ root }) => `[data-furigana-mini-lyrics] ${root}`).join(", ");
export const ROOT_SELECTOR = [
  ".lyrics-lyrics-container", ".lyrics-lyrics-contentContainer",
  ...lyricsViews.map(({ root, sidebar }) => `${root}:not(${sidebar})`),
  CINEMA_SELECTOR, MINI_SELECTOR,
].join(", ");

// Spotify 1.3.3 opens expanded Now Playing lyrics without changing the route.
export function lyricsViewActive(document: Document, pathname: string): boolean {
  return /^\/lyrics\/?$/.test(pathname) || document.querySelector(`${CINEMA_SELECTOR}, ${MINI_SELECTOR}`) !== null;
}
const TEXT_SELECTOR = ".lyrics-lyricsContent-text, ._3s1DGSMxRHUVPuxgkoss, .tUO1WBVA3vpkKoCsTCU_";
const LINE_SELECTOR = ".lyrics-lyricsContent-lyric, .rzOQhNuCNTsDR8rE8ss1, .MFEBmMwUCW5Qmg8VwGim";
export const OWNED_SELECTOR = "[data-spotify-furigana]";

export function lyricLines(document: Document): HTMLElement[] {
  const found = new Set<HTMLElement>();
  for (const root of document.querySelectorAll(ROOT_SELECTOR)) {
    for (const line of root.querySelectorAll<HTMLElement>(LINE_SELECTOR)) {
      const texts = line.querySelectorAll<HTMLElement>(TEXT_SELECTOR);
      if (texts.length) texts.forEach(text => found.add(text));
      else found.add(line);
    }
  }
  return [...found].filter(line => ![...found].some(other => other !== line && line.contains(other)));
}

export function textNodes(element: HTMLElement): Text[] {
  const walker = element.ownerDocument.createTreeWalker(element, 4 /* SHOW_TEXT */);
  const result: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest(`${OWNED_SELECTOR}, ruby, script, style, [aria-hidden="true"]`)) result.push(node as Text);
  }
  return result;
}

export function touchesLyrics(mutation: MutationRecord): boolean {
  const element = mutation.target.nodeType === 1 ? mutation.target as Element : mutation.target.parentElement;
  if (element?.closest(ROOT_SELECTOR)) return true;
  return [...mutation.addedNodes, ...mutation.removedNodes].some(node =>
    node.nodeType === 1 && ((node as Element).matches(ROOT_SELECTOR) || !!(node as Element).querySelector(ROOT_SELECTOR)));
}

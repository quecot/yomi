import { hiragana } from "../../../src/readings";
import { lyricLanguage } from "../katakana";
import { isRestMarker } from "../rests";
import type { Line } from "../timing";
import { createWordClock } from "../word-clock";
import type { Language } from "./art/index.js";
import { catalog, type Motif as Effect } from "./catalog";

export type Hit = { at: number; end: number; effect: Effect };
export type Cue = Hit & { start: number; until: number };

const japanese = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー]/u;
const latin = /[\p{Script=Latin}\p{M}\d]+(?:·[\p{Script=Latin}\p{M}\d]+)*/gu;
const segments = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter("ja", { granularity: "word" })
  : undefined;
// Allow "corazon" for "corazón", but distinguish "él te" from "el té"
// and "ma mare" from "mà". Apply this to every token in a phrase too.
const distinctiveAccent = /^(?:tu|te|se|el|si|de|mi|solo|ma|mon|mes|deu|sol|revolver|bebes?|nado)$/;
function fold(word: string) {
  return word.normalize("NFKC").toLowerCase()
    .replace(/[’ʼ]/g, "'")
    .replace(/[‐‑]/g, "-")
    .replace(/\s+/g, " ")
    .replace(latin, token => {
      const plain = token.normalize("NFD").replace(/([aeiou])[\u0300-\u036f]+/g, "$1").normalize("NFC");
      return distinctiveAccent.test(plain) ? token : plain;
    });
}

// Different languages can give the same word entirely different pictures,
// e.g. English "home" and Catalan "home", or "far" and the Catalan lighthouse.
const dictionary = new Map<string, Map<Language, Effect>>();
const span = new Map<string, number>();
const kana = new Map<string, Map<string, Effect>>();
for (const effect of catalog) {
  for (const language of ["es", "ca", "en", "ja"] as const) {
    for (const word of effect.words[language]) {
      if (language === "ja") {
        const key = hiragana(word.normalize("NFKC"));
        const initial = key[0];
        if (!kana.has(initial)) kana.set(initial, new Map());
        kana.get(initial)!.set(key, effect);
      } else {
        const key = fold(word);
        if (!dictionary.has(key)) dictionary.set(key, new Map());
        dictionary.get(key)!.set(language, effect);
        const tokens = Array.from(key.matchAll(latin));
        const initial = tokens[0]?.[0];
        if (initial) span.set(initial, Math.max(tokens.length, span.get(initial) ?? 0));
      }
    }
  }
}

// These also occur as particles or very common verbs in a different
// language. When the lyric gives us no clue, wait for a stronger match.
const ambiguous = /^(?:por|far|ones|pa|sea|ball|record|records|i|tu|te|se|any|so|or|son|red|era|os|vol|res)$/;

function fitsContext(text: string, at: number, end: number, key: string, language?: Language) {
  const next = text.slice(end, end + 42);
  // Do not read a victory in "won't". A possessive or plural ending can
  // follow a noun, e.g. "my mother's eyes".
  if (/^['’ʼ](?!s\b)\p{Script=Latin}/iu.test(next)) return false;
  if (language === "es") {
    if (key === "te quiero" && /^\s+(?!mujer\b|ayer\b)\p{L}+(?:ar|er|ir|ír)(?:te|me|lo|la|nos)?\b/iu.test(next)) return false;
    if (key === "solo" && /^\s+(?:quiero|sé|puedo|hay|tengo|busco|necesito|pido|fue|eres|queda|por|para|una?|tú|yo|me|te|se|nos)(?!\p{L})/iu.test(next)) return false;
    if (key === "camino" && /\byo\s+$/iu.test(text.slice(0, at))) return false;
    if (key === "rio" && /\bme\s+$/iu.test(text.slice(0, at))) return false;
  }
  if (language === "ca") {
    if (key === "sol" && /^\s+(?:cop|dia|moment|instant|segon|minut|pas|home)\b/iu.test(next)) return false;
    if (key === "nou" && /\b(?:les|dos quarts de|un quart de)\s+$/iu.test(text.slice(0, at))) return false;
    if (key === "riu" && /\b(?:com|ell|ella|sempre|també|que)\s+$/iu.test(text.slice(0, at))) return false;
    if (key === "força" && /^\s+(?:bé|bo|malament|lluny|temps|gran|gent)(?!\p{L})/iu.test(next)) return false;
    if (key === "dona" && (text.slice(at, end).toLowerCase().normalize("NFC") === "dóna" ||
      /\b(?:em|et|li|ens|us|els|es|ho)\s+$/iu.test(text.slice(0, at)))) return false;
  }
  if (language === "en" && /^(?:lie|lies|lying)$/.test(key) &&
      /^\s+(?:down|awake|still|asleep|beside|beneath|next to|in bed|on the)\b/iu.test(next)) return false;
  return true;
}

// Work in the UTF-16 coordinates of the supplied lyric. Normalization must
// never move the start of an annotation or a timestamp, even after an emoji.
function latinHits(text: string, language: Language | undefined, hits: Hit[]) {
  const tokens = Array.from(text.matchAll(latin));
  for (let i = 0; i < tokens.length; i++) {
    const at = tokens[i].index;
    const first = fold(tokens[i][0]);
    const length = span.get(first);
    if (!length) continue;
    for (let j = Math.min(tokens.length, i + length) - 1; j >= i; j--) {
      const end = tokens[j].index + tokens[j][0].length;
      const key = j === i ? first : fold(text.slice(at, end));
      const options = dictionary.get(key);
      if (!options) continue;
      if (!language && (ambiguous.test(key) ||
        new Set(options.values()).size > 1)) continue;
      const lang = language ?? options.keys().next().value;
      const effect = lang && options.get(lang);
      if (!effect || !fitsContext(text, at, end, key, lang)) continue;
      hits.push({ at, end, effect });
      i = j;
      break;
    }
  }
}

function japaneseHits(text: string, hits: Hit[]) {
  // Some Japanese lyrics have neither kanji nor spaces. Check word edges
  // instead of matching short readings inside unrelated words.
  const boundaries = new Set([0, text.length]);
  if (segments)
    for (const part of segments.segment(text)) boundaries.add(part.index);
  for (const run of text.matchAll(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー\u3099\u309a\uff9e\uff9f]+/gu)) {
    const positions: number[] = [];
    let value = "";
    for (const piece of run[0].matchAll(/.[\u3099\u309a\uff9e\uff9f]?/gu)) {
      const folded = hiragana(piece[0].normalize("NFKC"));
      for (let k = 0; k < folded.length; k++) positions.push(run.index + piece.index);
      value += folded;
    }
    positions.push(run.index + run[0].length);
    // Look ahead across particles before choosing the longest phrase.
    // In 君のむね the の belongs to 君, so のむ (drink) must not swallow むね.
    const candidates: (Hit | undefined)[] = [];
    for (let i = value.length - 1; i >= 0; i--) {
      const choices = kana.get(value[i]);
      if (!choices) continue;
      let best: Hit | undefined;
      for (const [word, effect] of choices) {
        if (!value.startsWith(word, i)) continue;
        const stop = i + word.length;
        const at = positions[i], end = positions[stop];
        if (best && best.end >= end) continue;
        if (i && /[のがをはもとにへでや]/u.test(word[0]) && (candidates[i + 1]?.end ?? 0) > end) continue;
        const possessive = word.indexOf("の", 1);
        if (possessive > 0 && (candidates[i + possessive + 1]?.end ?? 0) > end) continue;
        if (word.length === 1 && /[ぁ-ゖ]/u.test(word) && value.length !== 1) continue;
        // Numeric dates split at the digit, so 月 can look like a moon.
        if (word === "月" && (/[0-9０-９一二三四五六七八九十〇]\s*$/u.test(text.slice(0, at)) ||
          /^(?:曜|間|末|初)/u.test(value.slice(stop)))) continue;
        // Kana folding is useful for ネコ, but このまま is not ママ.
        if (word === "まま" && text.slice(at, end).normalize("NFKC") === "まま" && value.length > 2) continue;
        // In やってみた the auxiliary describes trying, not seeing.
        if (/^(?:みる|みた|くれる|くれた|あげる|あげた)$/u.test(word) &&
          /(?:て|[んい]で)$/u.test(value.slice(0, i))) continue;
        if (/^(?:本当|ほんと|ほんとう)$/u.test(word) && value[stop] === "に") continue;
        // A small kana belongs to its preceding mora, even when the
        // segmenter splits とり|ょこう at a particle in 君とりょこう.
        if (/[ゃゅょぁぃぅぇぉー]/u.test(value[stop] ?? "")) continue;
        if (i && !boundaries.has(at)) {
          const prev = value[i - 1];
          if (/\p{Script=Han}/u.test(word[0])) {
            if (/\p{Script=Han}/u.test(prev)) continue;
          } else if (!/[のがをはもとにへでやた]/u.test(prev) &&
            !(prev === "い" && /\p{Script=Han}/u.test(value[i - 2] ?? ""))) continue;
        }
        if (stop < value.length && !boundaries.has(end)) {
          if (/[\p{Script=Han}]/u.test(value[stop])) {
            if (/\p{Script=Han}$/u.test(word)) continue;
          } else if (!(word.endsWith("て") && value[stop] === "る") &&
            !/^(?:[のがをはもとにへでやだねよさ]|から|まで)/u.test(value.slice(stop))) {
            continue;
          }
        }
        best = { at, end, effect };
      }
      if (best) candidates[i] = best;
    }
    let consumed = run.index;
    for (const hit of candidates) {
      if (!hit || hit.at < consumed) continue;
      hits.push(hit);
      consumed = hit.end;
    }
  }
}

function latinLanguage(text: string, hint?: Language) {
  if (hint && hint !== "ja") return hint;
  // Catalan enclitics such as "besa'm" can resemble an English contraction.
  if (/\p{Script=Latin}{2,}['’ʼ]m\b|\b(?:tinc|tens|tenim|fa)\s+por\b|\b(?:el|un)\s+(?:so|home)\b|[ld]['’ʼ]home\b/iu.test(text)) return "ca";
  if (/\bi\s+(?:am|go|went|will|need|want|feel|know|love)\b|\bhome sweet home\b/iu.test(text)) return "en";
  // A whole dictionary phrase is a better clue than a word ending, e.g.
  // "taste" looks like a past tense in Spanish and "nació" looks Catalan.
  const key = fold(text.trim());
  const exact = dictionary.get(key);
  if (exact?.size === 1 && !ambiguous.test(key)) return exact.keys().next().value;
  return lyricLanguage([text]) ?? (hint === "ja" ? "en" : undefined);
}

export function findWords(text: string, language?: Language): Hit[] {
  if (isRestMarker(text) || /^\s*[\[【].*[\]】]\s*$/u.test(text)) return [];
  const hits: Hit[] = [];
  const hasJapanese = japanese.test(text);
  if (hasJapanese) japaneseHits(text, hits);
  if (/\p{Script=Latin}/u.test(text)) {
    const latinText = hasJapanese ? text.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー]+/gu, " ") : text;
    latinHits(text, latinLanguage(latinText, language ?? (hasJapanese ? "ja" : undefined)), hits);
  }
  return hits.sort((a, b) => a.at - b.at);
}

// In "I love you" or "君の涙" let the image fall on love or the tear.
// Keep pronouns available when they carry a line on their own.
const supporting = new Set([
  "people", "someone", "everyone", "now", "always", "never",
  "again", "everything", "nothing", "here", "there", "between", "inside", "outside",
  "know", "want", "like", "go", "come", "good", "bad", "big", "small", "hello",
]);
const modifiers = new Set([
  "see", "look", "tell", "hear", "give", "take", "red", "blue", "green", "white",
  "black", "pink", "golden",
]);

function priority({ effect: { id } }: Hit) {
  if (id === "myself" || id === "you") return 0;
  if (supporting.has(id)) return 1;
  return modifiers.has(id) ? 2 : 3;
}

function conflicts(a: Cue | undefined, b: Cue) {
  return a && b.start - a.start < (a.effect === b.effect ? 2300 : 1000);
}

// Use the same clock as the lyric pulse. Leave enough of the verse for
// a drawing to be visible without carrying it over into the next line.
export function timedCues(
  line: Line, until: number, language?: Language, onset?: (at: number) => number,
): Cue[] {
  const { text, ms } = line;
  if (until - ms < 350) return [];
  const hits = findWords(text, language);
  if (!hits.length) return [];
  const when = onset ?? createWordClock([line])(0, until).onset;
  const timed: Cue[] = [];
  for (const hit of hits) {
    const start = when(hit.at);
    if (until - start < 350) continue;
    timed.push({ ...hit, start, until: Math.min(start + hit.effect.duration, until) });
  }
  return timed;
}

export function wordCues(
  line: Line, until: number, language?: Language, onset?: (at: number) => number,
): Cue[] {
  const timed = timedCues(line, until, language, onset);
  let minimum = 0;
  for (const hit of timed) {
    minimum = Math.max(minimum, Math.min(2, priority(hit)));
  }
  // Prefer 好き over 君 in 君が好き. If two words are too close for both
  // drawings, prefer the rose in "red rose" without moving its timestamp.
  const cues: Cue[] = [];
  for (const cue of timed) {
    if (priority(cue) < minimum) continue;
    const prev = cues.at(-1);
    if (prev && conflicts(prev, cue)) {
      if (priority(prev) >= priority(cue) || conflicts(cues.at(-2), cue)) continue;
      cues.pop();
    }
    cues.push(cue);
  }
  for (let j = 1; j < cues.length; j++) {
    cues[j - 1].until = Math.min(cues[j - 1].until, cues[j].start);
  }
  return cues;
}

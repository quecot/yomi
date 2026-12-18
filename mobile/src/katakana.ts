import { hasKanji, type Segment } from "../../src/readings";
import { isRestMarker } from "./rests";

export type LyricLanguage = "es" | "ca" | "en";

const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
// Keep a contraction or a geminated Catalan l together. Leave surrounding quotes,
// punctuation, numbers and the original Unicode spelling outside the conversion.
const words =
  /['’ʼ](?:cause|til)\b|[\p{Script=Latin}\d][\p{Script=Latin}\p{M}\d]*(?:['’ʼ·][\p{Script=Latin}\d][\p{Script=Latin}\p{M}\d]*)*/giu;
const normalize = (word: string) =>
  word.normalize("NFKC").toLowerCase().replace(/[’ʼ]/g, "'");

// Count different clues across the whole track. Repeating an ambiguous chorus
// must not outweigh its verses. Avoid shared particles such as la, no, de, i.
const lexicon = (list: string) => new Set(list.trim().split(/\s+/));
const clues = {
  es: lexicon(`
    y yo tú soy eres somos estás estoy está hay tengo tienes tiene los las el en una
    por para pero sin con cuando ahora aunque donde hasta porque como qué cómo tal
    es eso esta esto aquí muy más nunca nada todo todos solo algo ella ellos mi mis
    tus sus te me ti también quieres puedo puede voy vamos ver hacer dice dices si
    sé así volver ser vez mundo cantar camino ayer hoy tiempo bueno buenos buenas
    vida amor amo cielo luz casa luna gusta gustas música bailar ojos bajo tierra
    uno dos tres gran ves palabras ligera tardes noches feliz navidad abre puerta
    canta conmigo calle cama abuela encanta concierto
  `),
  ca: lexicon(`
    jo tu som són estic està estàs tinc tens el els les una uns unes ens em et ho dels als
    pel pels meva meus meves teva seu seva per però sense quan ara com què
    fins que on en així molt més res mai també sempre tot tots tota això aquest
    aquesta allà aquí ja bé vols vaig vas vam faig diu fer estimo estimar vine cau
    avui demà ahir temps dia dies bon bona terra cor llum cel ulls somriure adeu
    adéu veure tornar deixis vespre tarda junts hola amor
  `),
  en: lexicon(`
    he she it we they them this that these those there me my our his and or for
    from of in on to at out as with without by but when why if how who what where
    is am are was were be been can could will would should have has had do did all
    so not now never always just let only go come like want need know say see feel
    song sky time day tonight dream world again baby yeah still good new morning evening
  `),
};
const distinctive = {
  es: lexicon(
    "hola quiero corazón siempre noche gracias adiós día días canción",
  ),
  ca: lexicon(
    "és amb vull puc ets sóc meu teu lluna nit estiu perquè món cançó català gràcies benvingut",
  ),
  en: lexicon(
    "hello love you your the yesterday today night beautiful goodbye heart somebody everybody one more",
  ),
};

// Neighbouring languages share many ordinary words with Spanish and Catalan.
const other = lexicon(`
  je toi nous vous une mon du est dans plus amour pour avec moi eu minha sua você não
  dois hoje mio mia sei che il sono gli della delle non perché amore
`);

export function lyricLanguage(
  lines: readonly string[],
): LyricLanguage | undefined {
  const score = { es: 0, ca: 0, en: 0 };
  const seen = new Set<string>();
  let unsupported = 0;
  for (const line of lines) {
    if (japanese.test(line)) return;
    for (const match of line.matchAll(words)) {
      const word = normalize(match[0]);
      if (seen.has(word) || /\d/.test(word)) continue;
      seen.add(word);
      const ca = word.replace(/^(?:[ldmnts]|qu)'/, "");
      if (other.has(word) || /[ãõâêîôûß]/.test(word)) unsupported += 2;
      if (clues.es.has(word)) score.es++;
      if (clues.ca.has(ca)) score.ca++;
      if (ca !== word) score.ca++;
      if (clues.en.has(word)) score.en++;
      if (
        distinctive.es.has(word) ||
        /ñ|(?:ción|ciones|iendo|aste|amos|áis|éis)$/.test(word)
      )
        score.es += 2;
      if (
        distinctive.ca.has(ca) ||
        /l·l|(?:ció|cions|eix|eixo|nyar|nyes|tge|tges|arem)$/.test(ca)
      )
        score.ca += 2;
      if (distinctive.en.has(word) || /(?:n't|'ll|'ve|'re|'m|'d)$/.test(word))
        score.en += 2;
    }
  }
  const [first, second] = (Object.keys(score) as LyricLanguage[]).sort(
    (a, b) => score[b] - score[a],
  );
  return score[first] > Math.max(1, score[second], unsupported)
    ? first
    : undefined;
}

// A short English refrain may supply only one clue, too little to classify
// a whole song. Don't read arbitrary Latin text (especially romaji) as English.
const englishHooks = lexicon(`
  baby yeah hey tonight forever together always never again somebody everybody
  everything anything nobody really sorry please thank thanks believe remember
  dream dreams wish shine shining light lights stars sky moon sun blue rain
  higher high fly away free break run stay save feel give take hold keep touch
  dance dancing sing stop wake stand fight smile cry crazy happy lonely ready
  gonna wanna gotta let's it's that's here there back home tomorrow birthday
  darling honey girl boy kiss sweet beautiful wonderful right alright alive
`);

function englishVerse(line: string) {
  const value = normalize(line).trim();
  if (!/[a-z]/.test(value) || isRestMarker(value)) return false;
  // An embedded word needs a dictionary match, not a full English sentence.
  if (japanese.test(value)) return /[a-z]{2}/.test(value);
  if (/^\[(?:verse|chorus|bridge|intro|outro|hook|pre-chorus)\b.*\]$/.test(value))
    return false;
  const language = lyricLanguage([value]);
  if (language) return language === "en";
  for (const [word] of value.matchAll(words))
    if (englishHooks.has(word)) return true;
  return false;
}

export function katakanaPlan(lines: readonly string[]) {
  if (!lines.some((line) => japanese.test(line))) {
    const language = lyricLanguage(lines);
    return language && { language, lines };
  }
  // Empty slots keep the worker's results aligned with the original verses.
  const english = lines.map((line) => (englishVerse(line) ? line : ""));
  if (english.some(Boolean)) return { language: "en" as const, lines: english };
}

// The two dictionaries can split punctuation and contractions differently.
// Use offsets into the original string, preserving Kuromoji's token indices
// for existing reading corrections. Neither dictionary depends on the other.
export function readingSpans(native?: Segment[], phonetic?: Segment[]) {
  const spans: (Segment & { start: number; token?: number })[] = [];
  let start = 0;
  for (const [token, part] of (native ?? []).entries()) {
    if (part.reading || hasKanji(part.text)) spans.push({ ...part, start, token });
    start += part.text.length;
  }
  start = 0;
  for (const part of phonetic ?? []) {
    if (part.reading) spans.push({ ...part, start });
    start += part.text.length;
  }
  return spans.sort((a, b) => a.start - b.start);
}

// A sound followed by a vowel selects one cell; consonants at a syllable
// boundary need a separate kana. Capital symbols represent individual sounds
// usually spelled with a digraph (ny/ñ, ch/tx, ll, ix).
const vowels = "aiueo";
const onset: Record<string, string[]> = {
  "": ["ア", "イ", "ウ", "エ", "オ"],
  b: ["バ", "ビ", "ブ", "ベ", "ボ"],
  p: ["パ", "ピ", "プ", "ペ", "ポ"],
  m: ["マ", "ミ", "ム", "メ", "モ"],
  t: ["タ", "ティ", "トゥ", "テ", "ト"],
  d: ["ダ", "ディ", "ドゥ", "デ", "ド"],
  n: ["ナ", "ニ", "ヌ", "ネ", "ノ"],
  k: ["カ", "キ", "ク", "ケ", "コ"],
  g: ["ガ", "ギ", "グ", "ゲ", "ゴ"],
  s: ["サ", "シ", "ス", "セ", "ソ"],
  z: ["ザ", "ジ", "ズ", "ゼ", "ゾ"],
  f: ["ファ", "フィ", "フ", "フェ", "フォ"],
  h: ["ハ", "ヒ", "フ", "ヘ", "ホ"],
  r: ["ラ", "リ", "ル", "レ", "ロ"],
  y: ["ヤ", "イ", "ユ", "イェ", "ヨ"],
  w: ["ワ", "ウィ", "ウ", "ウェ", "ウォ"],
  N: ["ニャ", "ニ", "ニュ", "ニェ", "ニョ"],
  J: ["ジャ", "ジ", "ジュ", "ジェ", "ジョ"],
  C: ["チャ", "チ", "チュ", "チェ", "チョ"],
  L: ["リャ", "リ", "リュ", "リェ", "リョ"],
  S: ["シャ", "シ", "シュ", "シェ", "ショ"],
};
const coda: Record<string, string> = {
  b: "ブ",
  p: "プ",
  t: "ト",
  d: "ド",
  n: "ン",
  m: "ン",
  g: "グ",
  k: "ク",
  f: "フ",
  h: "フ",
  s: "ス",
  z: "ズ",
  r: "ル",
  N: "ニュ",
  J: "ジュ",
  C: "チ",
  L: "リュ",
  S: "シュ",
  y: "イ",
  w: "ウ",
};
const unaccent = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "");

function spanish(word: string) {
  return unaccent(
    word
      .replace(/^(m[ée])x(?=ic)/, "$1j")
      .replace(/ch/g, "C")
      .replace(/h/g, "")
      .replace(/ñ/g, "N")
      .replace(/ll/g, "J")
      .replace(/y(?![aeiouáéíóú])/g, "i")
      .replace(/g(?=[eiéí])|j/g, "h")
      .replace(/gu(?=[eiéí])/g, "g")
      .replace(/qu(?=[eiéí])/g, "k")
      .replace(/c(?=[eiéí])|z|^x/g, "s")
      .replace(/x/g, "ks"),
  );
}

// Central Catalan reduces unstressed o/u to [u] and a/e to a neutral vowel.
// Choose stress before dropping silent final consonants (e.g. cantar, cançó).
function reduceVowels(text: string) {
  const nuclei = [...text.matchAll(/[aeiouàèéíïòóúü]/g)].filter(
    ({ index, 0: v }) =>
      !(/[iu]/.test(v) && /[aeiouàèéíòóú]/.test(text.charAt(index - 1))) &&
      !(
        /[uü]/.test(v) &&
        /[qg]/.test(text.charAt(index - 1)) &&
        /[aeiouàèéíòóú]/.test(text.charAt(index + 1))
      ),
  );
  const accent = text.search(/[àèéíòóú]/);
  const penultimate =
    /(?:[aeiouïü]s?|[ei]n)$/.test(text) && !/[aeiou][iu]s?$/.test(text);
  const stress =
    accent >= 0
      ? accent
      : nuclei.at(penultimate && nuclei.length > 1 ? -2 : -1)?.index;
  return unaccent(
    text.replace(/[eo]/g, (v, i) => (i === stress ? v : v === "e" ? "a" : "u")),
  );
}

function catalan(word: string) {
  if (word === "que") return "ka";
  if (/^(?:el|els|em|en|es|et|de|del|dels|per|pel|pels)$/.test(word))
    return word.replace("e", "a");
  const sounds = word
    .replace(/l·l/g, "l")
    .replace(/ll/g, "L")
    .replace(/ny/g, "N")
    .replace(/tx|(?<=[aeouàèéòó])ig(?=s?$)|(?<=i)g(?=s?$)/g, "C")
    .replace(/(?<=[aeouàèéòó])ix|^x|(?<=[^aeiou])x/g, "S")
    .replace(/x/g, "ks")
    .replace(/t?g(?=[eièéíï])|t?j/g, "J")
    .replace(/gu(?=[eièéíï])/g, "g")
    .replace(/qu(?=[eièéíï])/g, "k")
    .replace(/(?<=[aeiouàèéíòóú])s(?=[aeiouàèéíòóú])/g, "z")
    .replace(/(?<=[aeouàèéòóú])i(?=[aeiouàèéíòóú])/g, "y")
    .replace(/ss|ç|c(?=[eièéíï])/g, "s")
    .replace(/h/g, "");
  return reduceVowels(sounds)
    .replace(/([nl])[td](?=s?$)|m[pb](?=s?$)/g, (_, c) => c || "m")
    .replace(/([aeiou].*[aeiou])r(?=s?$)/, "$1")
    .replace(/d(?=s?$)/g, "t")
    .replace(/g(?=s?$)/g, "k")
    .replace(/b(?=s?$)/g, "p");
}

// Conventional long vowels in frequent Spanish words and names.
const spanishReadings: Record<string, string> = {
  mañana: "マニャーナ",
  niño: "ニーニョ",
  niña: "ニーニャ",
  españa: "エスパーニャ",
  guitarra: "ギターラ",
  señorita: "セニョリータ",
};

function romanceKatakana(word: string, language: "es" | "ca") {
  const ca = language === "ca";
  if (word.length > 48 || !/^[a-zàáèéíïòóúüçñ'·]+$/.test(word)) return;
  if (!ca && Object.hasOwn(spanishReadings, word)) return spanishReadings[word];
  const joined = word.replace(/'/g, "");
  const sounds = (ca ? catalan(joined) : spanish(joined))
    .replace(/v/g, "b")
    .replace(/[cq]/g, "k")
    .replace(/rr|l/g, "r");
  if (!/[aiueo]/.test(sounds)) return;
  let kana = "";
  for (let i = 0; i < sounds.length; i++) {
    const sound = sounds[i];
    const vowel = vowels.indexOf(sound);
    const next = vowels.indexOf(sounds[i + 1]);
    if (vowel !== -1) kana += onset[""][vowel];
    else if (next !== -1 && onset[sound]) {
      kana += onset[sound][next];
      i++;
    } else if (coda[sound]) {
      if (i === sounds.length - 1 && vowels.includes(sounds[i - 1])) {
        if (!ca && word.endsWith("r") && i >= 3) kana += "ー";
        if (ca && /[ptkC]/.test(sound)) kana += "ッ";
      }
      kana +=
        ca && sound === "m" && i === sounds.length - 1 ? "ム" : coda[sound];
    } else return;
  }
  return kana;
}

export function katakanaSegments(
  text: string,
  language: LyricLanguage | undefined,
  english?: (word: string) => string | undefined,
): Segment[] {
  if (!language || (language !== "en" && japanese.test(text))) return [{ text }];
  const segments: Segment[] = [];
  let cursor = 0;
  for (const { index, 0: original } of text.matchAll(words)) {
    const word = normalize(original);
    if (/\d/.test(word)) continue;
    const reading =
      language === "en" ? english?.(word) : romanceKatakana(word, language);
    if (!reading) continue;
    if (index > cursor) segments.push({ text: text.slice(cursor, index) });
    segments.push({ text: original, reading });
    cursor = index + original.length;
  }
  if (cursor < text.length || !segments.length)
    segments.push({ text: text.slice(cursor) });
  return segments;
}

import { dictionary } from "cmu-pronouncing-dictionary";

// CMUdict gives us sounds, not spelling. Stress distinguishes the sustained
// vowel in "see" from the weak ending in "city". Keep whole-word exceptions
// for alternate pronunciations and common Japanese singing conventions.
// prettier-ignore
const common: Record<string, string> = {
  "i've": "アイヴ", "you're": "ユア", "we're": "ウィア", "they're": "ゼア",
  "don't": "ドント", "can't": "キャント", "won't": "ウォント",
  "couldn't": "クドゥント", "wouldn't": "ウドゥント", "shouldn't": "シュドゥント",
  "isn't": "イズント", "wasn't": "ワズント", "didn't": "ディドゥント",
  "doesn't": "ダズント", "ain't": "エイント", "you've": "ユーヴ",
  a: "ア", of: "オブ", your: "ユア", yours: "ユアーズ", our: "アワー",
  are: "アー", or: "オア", for: "フォー", to: "トゥ", into: "イントゥ",
  as: "アズ", was: "ワズ", what: "ワット", were: "ワー", with: "ウィズ",
  without: "ウィザウト", there: "ゼア", their: "ゼア", here: "ヒア",
  who: "フー", where: "ウェア", yeah: "イェー", yes: "イエス",
  through: "スルー", today: "トゥデイ", tonight: "トゥナイト",
  tomorrow: "トゥモロー", yesterday: "イエスタデイ", together: "トゥゲザー",
  every: "エブリー", everybody: "エブリバディ", everything: "エブリシング",
  everyone: "エブリワン", somebody: "サムバディ", anything: "エニシング",
  really: "リアリー", beautiful: "ビューティフル", music: "ミュージック",
  sorry: "ソーリー", forever: "フォーエバー", memory: "メモリー",
  before: "ビフォー", because: "ビコーズ", after: "アフター",
  live: "リブ", wind: "ウィンド", tears: "ティアーズ", new: "ニュー",
  fire: "ファイア", power: "パワー", money: "マネー", heaven: "ヘブン",
  falling: "フォーリング", fall: "フォール", good: "グッド", goodbye: "グッバイ",
  wanna: "ワナ", gotta: "ガタ", gonna: "ガナ", kinda: "カインダ",
  "'cause": "コーズ", "'til": "ティル", ooh: "ウー", oh: "オー",
  london: "ロンドン", california: "カリフォルニア", america: "アメリカ",
  american: "アメリカン", hotel: "ホテル", rhythm: "リズム", piano: "ピアノ",
  melody: "メロディー", queen: "クイーン", sweet: "スイート", between: "ビトウィーン",
  happy: "ハッピー", birthday: "バースデー", woman: "ウーマン", children: "チルドレン", news: "ニュース",
  yourself: "ユアセルフ", away: "アウェイ", forgot: "フォーゴット", forget: "フォーゲット",
  from: "フロム", more: "モア", floor: "フロア", four: "フォー", door: "ドア",
  gone: "ゴーン", against: "アゲインスト", mountains: "マウンテンズ", mountain: "マウンテン",
  golden: "ゴールデン", diamond: "ダイヤモンド", diamonds: "ダイヤモンズ",
  seven: "セブン", even: "イーブン", nobody: "ノーバディ", body: "バディー",
  quiet: "クワイエット", innocent: "イノセント", reason: "リーズン",
  themselves: "ゼムセルブズ", angel: "エンジェル", special: "スペシャル",
  imagine: "イマジン", voices: "ボイシズ", forest: "フォレスト", heroine: "ヒロイン",
  true: "トゥルー", truth: "トゥルース", cruel: "クルーエル", hero: "ヒーロー",
};

// prettier-ignore
const vowels: Record<string, string> = {
  AA: "a", AE: "a", AH: "a", AO: "oー", AW: "aウ", AY: "aイ", EH: "e",
  ER: "aー", EY: "eイ", IH: "i", IY: "iー", OW: "oー", OY: "oイ", UH: "u", UW: "uー",
};

// Consonant followed by /a, i, u, e, o/, followed by its coda form.
// prettier-ignore
const syllables: Record<string, string[]> = {
  "": ["ア","イ","ウ","エ","オ"],
  B: ["バ","ビ","ブ","ベ","ボ","ブ"],
  CH: ["チャ","チ","チュ","チェ","チョ","チ"],
  D: ["ダ","ディ","ドゥ","デ","ド","ド"],
  DH: ["ザ","ディ","ズ","ゼ","ゾ","ズ"],
  F: ["ファ","フィ","フ","フェ","フォ","フ"],
  G: ["ガ","ギ","グ","ゲ","ゴ","グ"],
  HH: ["ハ","ヒ","フ","ヘ","ホ","フ"],
  JH: ["ジャ","ジ","ジュ","ジェ","ジョ","ジ"],
  K: ["カ","キ","ク","ケ","コ","ク"],
  L: ["ラ","リ","ル","レ","ロ","ル"],
  M: ["マ","ミ","ム","メ","モ","ム"],
  N: ["ナ","ニ","ヌ","ネ","ノ","ン"],
  NG: ["ンガ","ンギ","ング","ンゲ","ンゴ","ング"],
  P: ["パ","ピ","プ","ペ","ポ","プ"],
  S: ["サ","シ","ス","セ","ソ","ス"],
  SH: ["シャ","シ","シュ","シェ","ショ","シュ"],
  T: ["タ","ティ","トゥ","テ","ト","ト"],
  V: ["バ","ビ","ブ","ベ","ボ","ブ"],
  W: ["ワ","ウィ","ウ","ウェ","ウォ","ウ"],
  Y: ["ヤ","イ","ユ","イェ","ヨ","イ"],
  Z: ["ザ","ジ","ズ","ゼ","ゾ","ズ"],
};
syllables.TH = syllables.S;
syllables.R = syllables.L;
syllables.ZH = syllables.JH;

function pronounce(word: string, arpabet: string) {
  // In "around" and similar words, the r leads into the following vowel.
  const phones = arpabet
    .split(" #")[0]
    .replace(/ER(\d) (?=[AEIOU])/g, "AH$1 R ")
    .split(" ");
  const sound = (i: number) => phones[i]?.replace(/\d$/, "") || "";
  const vowel = (i: number) => vowels[sound(i)];
  let kana = "";
  for (let i = 0; i < phones.length; i++) {
    let onset = "";
    if (!vowel(i)) {
      onset = sound(i);
      const row = syllables[onset];
      if (!row) return;
      if (sound(i + 1) === "Y" && sound(i + 2) === "UW") {
        kana += row[1] + "ュー";
        i += 2;
        continue;
      }
      if (!vowel(i + 1)) {
        const next = sound(i + 1);
        const short = /^(?:IH|UH|AE|EH|AA|AH)[12]$/.test(phones[i - 1]);
        if (
          (short &&
            /^(?:K|T|P|CH|JH|G|B|D)$/.test(onset) &&
            (!next || next === "S")) ||
          (sound(i - 1) === "IH" && (onset === "SH" || onset === "K") && !next)
        )
          kana += "ッ";
        if (
          (onset === "M" && /^(?:B|P|M)$/.test(next)) ||
          (onset === "NG" && /^(?:K|G)$/.test(next))
        )
          kana += "ン";
        else if (
          (onset === "T" && next === "S") ||
          (onset === "D" && next === "Z")
        ) {
          kana += onset === "T" ? "ツ" : "ズ";
          i++;
        } else kana += row[5];
        continue;
      }
      i++;
    }
    const v = sound(i);
    const next = sound(i + 1);
    let value = vowels[v];
    if (!value) return;
    if (
      onset === "K" &&
      /^(?:IH|IY)/.test(v) &&
      /^(?:UH|AH|AE)[12]$/.test(phones[i - 2])
    )
      kana += "ッ";
    if (v === "AA" && (onset === "W" || (word.includes("o") && next !== "R")))
      value = "o";
    if (v === "AO" && (next === "NG" || next === "G" || next === "S"))
      value = "o";
    if (v === "OW" && next === "N" && /^(?:L|T)$/.test(sound(i + 2)))
      value = "o";
    if (phones[i] === "AH0" && next === "N") {
      if (onset === "SH" && /[ts]ions?$/.test(word)) value = "o";
      if (/en(?:ts?|ces?)$/.test(word)) value = "e";
    }
    if (
      phones[i] === "AH0" &&
      next === "Z" &&
      /(?:s|z|sh|ch|c|g)es$/.test(word)
    )
      value = "i";
    if (
      (v === "IY" || v === "UW") &&
      (vowel(i + 1) || (phones[i].endsWith("0") && next))
    )
      value = value[0];
    if (phones[i] === "AH0" && next === "L" && !vowel(i + 2) && onset) {
      kana += syllables[onset][5];
      continue;
    }
    if (v === "ER" && !onset && sound(i - 1) === "AY") value = "a";
    if (next === "R" && !vowel(i + 2)) {
      if (v === "EH" || v === "IH" || v === "IY" || v === "UH")
        value = value[0] + "ア";
      else if (v === "AA" || v === "AO") value = value[0] + "ー";
      i++;
    }
    if (v === "AE" && (onset === "K" || onset === "G"))
      kana += onset === "K" ? "キャ" : "ギャ";
    else kana += syllables[onset]["aiueo".indexOf(value[0])] + value.slice(1);
  }
  return kana || undefined;
}

export function englishKatakana(word: string): string | undefined {
  const key = word.normalize("NFKC").toLowerCase().replace(/[’‘ʼ]/g, "'");
  if (!/^[a-z']{1,64}$/.test(key)) return;
  if (Object.hasOwn(common, key)) return common[key];
  let phones = dictionary[key];
  if (!phones && /in'?$/.test(key)) {
    // Dropped final g in sung or informal speech, e.g. "movin’".
    const full = dictionary[key.replace(/in'?$/, "ing")];
    if (full?.endsWith(" NG")) phones = full.slice(0, -1);
  }
  if (!phones && key.endsWith("'s")) {
    const base = dictionary[key.slice(0, -2)];
    if (typeof base === "string")
      phones =
        base +
        (/ (?:S|Z|SH|ZH|CH|JH)$/.test(base)
          ? " IH0 Z"
          : / (?:P|T|K|F|TH)$/.test(base)
            ? " S"
            : " Z");
  }
  if (typeof phones === "string") return pronounce(key, phones);
}

import { hiragana } from "../../src/readings";
import type { Season } from "./daylight";
import { active, validMarks, type Line } from "./timing";

// Kana lyrics often have no spaces. Accept particles and common compounds,
// but don't read e.g. はるか, なつかしい or あきらめる as seasons.
function names(kanji: string, kana: string, latin: string) {
  const boundary =
    "(?=$|[^ぁ-ゖー]|[のがをはもとにへでやだねよさ]|から|まで|めく|らしい|いろ|ぞら|かぜ|まつり|やすみ|げしき|うた|おと|びより|きた|くる|うらら|らんまん|はる|なつ|あき|ふゆ)";
  return new RegExp(
    kanji + "|" + kana + boundary + "|\\b(?:" + latin + ")\\b",
    "gu",
  );
}

// Only explicit names can move the scene mid-song. Imagery helps pick
// a single season, without changing the weather at every snow metaphor.
const clues: Record<Season, { name: RegExp; image: RegExp; hint: RegExp }> = {
  spring: {
    name: names(
      "春(?!日部|巻|菊)",
      "はる",
      "primaveras?|primaveral|springtime|springs?(?! (?:water|in my step|to mind|into action))",
    ),
    image:
      /桜(?!井)|櫻|さくら(?!んぼ|い[さく])|花見|おはなみ|はなふぶき|\b(?:sakura|cherry blossoms?)\b/gu,
    hint: /つぼみ|新芽|菜の花|なのはな|うぐいす|\b(?:blossoms?|florecen?|cerezos?|cirerers?|pétalos?|pètals|floreix|abril|april)\b/gu,
  },
  summer: {
    name: names(
      "夏",
      "なつ",
      "summer(?:s|time|day|days)?|midsummer|veranos?|estival|estiu(?:s)?|veranieg[ao]s?",
    ),
    image: /蝉時雨|せみしぐれ|せみの(?:声|こえ)|ひまわり|向日葵/gu,
    hint: /海辺|うみべ|花火|はなび|蝉|入道雲|風鈴|ふうりん|かき氷|かきごおり|\b(?:cigarras?|cicades?|cicadas?|platges?|playas?|beach|fireflies|girasoles|agosto|agost|august)\b/gu,
  },
  autumn: {
    name: names(
      "秋(?!葉原|田|山)",
      "あき(?!はばら)",
      "otoños?|otoñal(?:es)?|tardor(?:s)?|autumn(?:s|al)?|fall (?:leaves|colors|colours|season)|(?<=in |in the )fall",
    ),
    image: /紅葉|もみじ|こうようの(?:季節|きせつ)|落ち葉|おちば/gu,
    hint: /木枯らし|こがらし|銀杏|いちょう|金木犀|きんもくせい|\b(?:octubre|october|hojas secas|fulles seques|fallen leaves|les fulles cauen|chestnuts?|castañas|castanyes)\b/gu,
  },
  winter: {
    name: names(
      "冬",
      "ふゆ",
      "winters?|wintertime|invierno(?:s)?|invernal|hiverns?",
    ),
    image:
      /雪(?!辱)|ふぶき|くりすます|師走|こなゆき|はつゆき|ゆき(?:だるま|の(?:はな|ひ|よる|ふる|降)|げしょう|が(?:ふ[るりっ]|降)|ぐに|ぞら|どけ)|^[ \t]*ゆき[ \t]*$|\b(?:christmas|navidad|nadal|snow(?:y|fall|flakes?|man|ing)?|nieve|nieva|nevando|neu|nevada)\b/gmu,
    hint: /白い息|しろいいき|氷柱|霜|こたつ|\b(?:ice|frost|hielo|gebre|diciembre|desembre|december|chimenea|bufanda|freezing|congelad[ao])\b/gu,
  },
};

const seasons = Object.keys(clues) as Season[];
export function isSeason(value: unknown): value is Season {
  return typeof value === "string" && Object.hasOwn(clues, value);
}

function normalize(text: string) {
  return hiragana(text.normalize("NFKC").toLowerCase());
}

function clean(text: string) {
  // Preserve offsets for enhanced LRC. A cherry-blossom shower is spring.
  return normalize(text)
    .replace(
      /\[(?:[a-z]+:|[0-9]+:)[^\]\n]*\]|<\d+:[^>\n]+>|\b(?:feat(?:uring)?|ft)\.?\s+[^\n)]+|\b(?:hot|cold|mineral) springs?\b|青春|思春期|夏目|名雪/gu,
      (s) => " ".repeat(s.length),
    )
    .replace(
      /^[ \t]*(?:作[詞詩曲]|編曲|歌(?:手|唱)?|唄|あーてぃすと|lyrics(?: by)?|music(?: by)?|artist|composer|written by|vocals?) *:.*$/gmu,
      (s) => " ".repeat(s.length),
    )
    .replace(/(?:さくら|桜|櫻|花)(?:吹雪|ふぶき)/gu, (s) =>
      "桜".padEnd(s.length),
    );
}

function infer(text: string): Season | undefined {
  const s = clean(text);
  // A named season beats imagery from another, as in 春の雪.
  const named = seasons.filter((season) => s.search(clues[season].name) >= 0);
  if (named.length === 1) return named[0];
  let winner: Season | undefined;
  let high = 0,
    second = 0;
  for (const season of seasons) {
    const { image, hint } = clues[season];
    const count = (re: RegExp) => new Set(s.match(re)).size;
    const strong = Number(named.includes(season)) + count(image);
    const score = Math.min(6, strong * 3) + Math.min(3, count(hint));
    if (score > high) {
      second = high;
      high = score;
      winner = season;
    } else second = Math.max(second, score);
  }
  return high >= 2 && high - second >= 2 ? winner : undefined;
}

export function songSeason(title: string, lyrics = ""): Season | undefined {
  return infer(title) ?? (lyrics ? infer(lyrics) : undefined);
}

export type SeasonPlan = {
  base?: Season;
  changes: { ms: number; season: Season }[];
};

export function planSeasons(
  title: string,
  rows: Line[],
  timed: boolean,
): SeasonPlan {
  const base = infer(title);
  if (timed) {
    const cues = new Map<number, Season | null>();
    for (const [i, row] of rows.entries()) {
      const text = clean(row.text);
      const marks =
        row.marks &&
        validMarks(row.marks, row.ms, row.text.length, rows[i + 1]?.ms)
          ? row.marks
          : undefined;
      for (const season of seasons) {
        for (const match of text.matchAll(clues[season].name)) {
          // NFKC can contract half-width kana before the named season.
          const mark = marks?.findLast((m) => {
            const at =
              text.length === row.text.length
                ? m.at
                : normalize(row.text.slice(0, m.at)).length;
            return at <= match.index;
          });
          const ms = mark?.ms ?? row.ms;
          // Two names at the same instant give no reliable change point.
          cues.set(ms, cues.has(ms) && cues.get(ms) !== season ? null : season);
        }
      }
    }
    const changes: SeasonPlan["changes"] = [];
    for (const [ms, season] of [...cues].sort(([a], [b]) => a - b)) {
      if (season && season !== changes.at(-1)?.season)
        changes.push({ ms, season });
    }
    if (changes.length >= 2) return { base, changes };
  }
  return {
    base: base ?? infer(rows.map((r) => r.text).join("\n")),
    changes: [],
  };
}

export function seasonAt(plan: SeasonPlan, ms: number): Season | undefined {
  return plan.changes[active(plan.changes, ms)]?.season ?? plan.base;
}

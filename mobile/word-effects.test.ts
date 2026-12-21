import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import type { Language } from "./src/word-effects/art/index.js";
import { catalog as artCatalog } from "./src/word-effects/art/index.js";
import { catalog, variantCount, sceneAt } from "./src/word-effects/catalog";
import { sequence } from "./src/word-effects/sequence";
import { featuredCues } from "./src/word-effects/featured";
import { findWords, wordCues } from "./src/word-effects/match";
import { anchor, pieces } from "./src/word-effects/anchor";
import { createWordEffects } from "./src/word-effects";
import { wordEffectSetting } from "./src/word-effect-setting";
import { parseLrc } from "./src/timing";

const ids = (s: string, l?: Language) =>
  findWords(s, l).map((h) => h.effect.id);
test("500 distinct concepts have 2–5 variants and are reachable through every localized alias", () => {
  expect(new Set(catalog.map((e) => e.id)).size).toBe(500);
  expect(catalog.length).toBe(500);
  for (const effect of catalog) {
    const count = variantCount(effect);
    expect(count).toBeGreaterThanOrEqual(2);
    expect(count).toBeLessThanOrEqual(5);
    const drawings = Array.from(
      { length: count },
      (_, i) => sceneAt(effect, i) ?? effect.draw,
    );
    expect(drawings.every((draw) => typeof draw === "function")).toBeTrue();
    expect(new Set(drawings).size).toBe(count);
    for (const lang of ["es", "ca", "en", "ja"] as const) {
      expect(effect.words[lang].length).toBeGreaterThan(0);
      for (const word of effect.words[lang]) {
        const found = findWords(word, lang);
        expect(found).toHaveLength(1);
        expect(found[0].effect.id).toBe(effect.id);
        expect(found[0].at).toBe(0);
        expect(found[0].end).toBe(word.length);
        const written = word
          .toUpperCase()
          .normalize("NFD")
          .replaceAll("’", "'")
          .replaceAll(" ", "  ");
        const text = "✨「" + written + "」";
        const [cue] = wordCues({ ms: 0, text }, 3500, lang);
        expect(cue?.effect.id).toBe(effect.id);
        expect(text.slice(cue.at, cue.end)).toBe(written);
      }
    }
  }
});
test("long phrases win and normalized spelling keeps the original UTF-16 positions", () => {
  const text = "  🌧️ ¡FUEGOS   ARTIFICIALES! El corazón de café  ";
  expect(findWords(text, "es").map((h) => text.slice(h.at, h.end))).toEqual([
    "FUEGOS   ARTIFICIALES",
    "corazón",
    "café",
  ]);
  expect(ids("l’amor, l’arc de Sant Martí, abraça’m i besa'm", "ca")).toEqual([
    "love",
    "rainbow",
    "hug",
    "kiss",
  ]);
  expect(ids("neon lights, ice cream, moonlight", "en")).toEqual([
    "neon",
    "icecream",
    "moon",
  ]);
  expect(ids("por si acaso, que sea así", "es")).toEqual([]);
  expect(ids("Tinc por", "ca")).toEqual(["fear"]);
  expect(ids("You won’t strain the catalog", "en")).toEqual(["you"]);
  expect(ids("[Instrumental]")).toEqual([]);
  expect(ids("[Bridge]")).toEqual([]);
  expect(ids("♪")).toEqual([]);
});
test("Japanese compounds, particles, kana and embedded English use the intended words", () => {
  expect(ids("夜の花火と風鈴と風船")).toEqual([
    "night",
    "fireworks",
    "bell",
    "balloon",
  ]);
  expect(ids("おおあめとこねこ")).toEqual(["rain", "cat"]);
  expect(ids("君とりょこうに行く")).toEqual(["you", "journey", "go"]);
  expect(ids("夢の中でＲＡＩＮＢＯＷ")).toEqual(["dream", "inside", "rainbow"]);
  expect(ids("ﾈｺが笑う")).toEqual(["cat", "smile"]);
  expect(ids("あきらめない はるか なつかしい ひとつ ありがとう 日本")).toEqual([
    "far",
    "thankyou",
  ]);
  expect(ids("夕やけの空")).toEqual(["sunset", "sky"]);
  expect(ids("ひとりぼっちの夜")).toEqual(["lonely", "night"]);
});
test("language and context disambiguate homographs, possessives and dense verses", () => {
  expect(ids("home", "ca")).toEqual(["man"]);
  expect(ids("home", "en")).toEqual(["home"]);
  expect(ids("dies", "ca")).toEqual(["day"]);
  expect(ids("dies", "en")).toEqual(["death"]);
  expect(ids("far", "ca")).toEqual(["lighthouse"]);
  expect(ids("far", "en")).toEqual(["far"]);
  expect(ids("tu casa y tú", "es")).toEqual(["home", "you"]);
  expect(ids("te quiero ver", "es")).toEqual(["want", "see"]);
  expect(ids("La abuela fuma en la cama", "es")).toEqual([
    "grandma",
    "smoke",
    "bed",
  ]);
  expect(
    wordCues({ text: "I love you", ms: 0 }, 3300, "en").map((c) => c.effect.id),
  ).toEqual(["love"]);
  expect(
    wordCues({ text: "君の涙", ms: 0 }, 3300, "ja").map((c) => c.effect.id),
  ).toEqual(["tears"]);
});

test("accents distinguish a lyric from an unrelated image, including inside phrases", () => {
  expect(ids("no se puede", "es")).toEqual([]);
  expect(ids("NO SE\u0301", "es")).toEqual(["doubt"]);
  expect(ids("él te quiere besar", "es")).toEqual(["want", "kiss"]);
  expect(ids("el té", "es")).toEqual(["tea"]);
  expect(ids("el te", "ca")).toEqual(["tea"]);
  expect(ids("el té", "ca")).toEqual([]);
  expect(ids("bebé, bebe", "es")).toEqual(["baby", "drink"]);
  expect(ids("bebés, bebes", "es")).toEqual(["baby", "drink"]);
  expect(ids("revolver el café", "es")).toEqual(["coffee"]);
  expect(ids("el revólver", "es")).toEqual(["gun"]);
  expect(ids("ma mare", "ca")).toEqual(["mother"]);
  expect(ids("em dona la mà", "ca")).toEqual(["hand"]);
  expect(ids("deu ser", "ca")).toEqual([]);
  expect(ids("Déu meu", "ca")).toEqual(["god"]);
  expect(ids("mon pare", "ca")).toEqual(["father"]);
  expect(ids("el món", "ca")).toEqual(["world"]);
  expect(ids("corazon, cafe", "es")).toEqual(["heart", "coffee"]);
});

test("context resolves misleading short words and multiword expressions", () => {
  for (const token of ["so", "or", "any", "por", "son", "i"])
    expect(ids(token)).toEqual([]);
  expect(ids("el so", "ca")).toContain("sound");
  expect(ids("yo camino", "es")).toEqual(["walk"]);
  expect(ids("el camino", "es")).toEqual(["road"]);
  expect(ids("el fin de semana", "es")).toEqual(["week"]);
  expect(ids("un rayo de luz", "es")).toEqual(["light"]);
  expect(ids("me río", "es")).toEqual(["smile"]);
  expect(ids("el río", "es")).toEqual(["river"]);
  expect(ids("solo quiero verte", "es")).not.toContain("lonely");
  expect(ids("me siento solo", "es")).toEqual(["lonely"]);
  expect(ids("te llamas Ana", "es")).not.toContain("fire");
  expect(ids("en llamas", "es")).toEqual(["fire"]);
  expect(ids("vol tornar a casa", "ca")).not.toContain("flight");
  expect(ids("un vol", "ca")).toEqual(["flight"]);
  expect(ids("les nou del matí", "ca")).not.toContain("new");
  expect(ids("un sol cop", "ca")).not.toContain("sunrise");
  expect(ids("besa’m")).toEqual(["kiss"]);
  expect(ids("tinc por")).toEqual(["fear"]);
  expect(ids("I go home")).toEqual(["myself", "go", "home"]);
  expect(ids("un home")).toEqual(["man"]);
  expect(ids("nació")).toEqual(["birth"]);
  expect(ids("taste")).toEqual(["taste"]);
  expect(ids("I lie awake", "en")).not.toContain("lie");
  expect(ids("lie to me", "en")).toEqual(["lie"]);
  expect(ids("I fall asleep", "en")).toEqual(["sleep"]);
  expect(ids("falling in love", "en")).toEqual(["love"]);
  expect(ids("falling asleep", "en")).toEqual(["sleep"]);
  expect(ids("fall down", "en")).toEqual(["fall"]);
});

test("Japanese particles, auxiliary verbs, dates and script folding keep their meaning", () => {
  expect(ids("君のむね")).toEqual(["you", "chest"]);
  expect(ids("君ときのう")).toEqual(["you", "yesterday"]);
  expect(ids("君のそばにいて")).toEqual(["you", "stay"]);
  expect(ids("１２月の夜")).toEqual(["night"]);
  expect(findWords("12月の月").map((h) => h.at)).toEqual([4]);
  expect(ids("月曜日の夜")).toEqual(["night"]);
  expect(ids("このままでいたい")).toEqual([]);
  expect(ids("ありのまま")).toEqual([]);
  expect(ids("ママの手")).toEqual(["mother", "hand"]);
  expect(ids("試してみる やってみた")).toEqual([]);
  expect(ids("この目でみる")).toEqual(["eyes", "see"]);
  expect(ids("歌ってくれた")).toEqual(["voice"]);
  expect(ids("おやすみなさい")).toEqual(["sleep"]);
  expect(ids("歌ってみた")).toEqual(["voice"]);
  expect(ids("本当にありがとう")).toEqual(["thankyou"]);
  expect(ids("今夜 mi corazón", "ja")).toEqual(["tonight", "heart"]);
  expect(ids("猫とlove you", "ja")).toEqual(["cat", "love", "you"]);
});

test("short phrases give the subject its own time without stacking drawings", () => {
  const illustrated = (text: string, language: Language) =>
    wordCues({ text, ms: 0 }, 3200, language).map((c) => c.effect.id);
  expect(illustrated("君が好き", "ja")).toEqual(["like"]);
  expect(illustrated("te quiero dar las gracias", "es")).toEqual(["thankyou"]);
  expect(illustrated("I want you", "en")).toEqual(["want"]);
  expect(illustrated("red roses", "en")).toEqual(["rose"]);
  expect(illustrated("red", "en")).toEqual(["red"]);
  expect(illustrated("君", "ja")).toEqual(["you"]);
  const text = "moon red roses";
  const cues = wordCues(
    {
      text,
      ms: 1000,
      marks: [
        { at: 5, ms: 2600 },
        { at: 9, ms: 2900 },
      ],
    },
    5200,
    "en",
  );
  expect(cues.map((c) => [c.effect.id, c.start])).toEqual([
    ["moon", 1000],
    ["rose", 2900],
  ]);
  expect(cues[0].until).toBeLessThanOrEqual(cues[1].start);
  const late = wordCues(
    { text: "you love", ms: 0, marks: [{ at: 4, ms: 1910 }] },
    2000,
    "en",
  );
  expect(late.map((c) => c.effect.id)).toEqual(["you"]);
});
test("Some selects exactly 100 concepts with the same coverage across languages and spellings", () => {
  const included = (word: string, language: Language) =>
    featuredCues([{ text: word, ms: 0 }], 4000, language, "")(0)[0]?.effect.id;
  const selected = new Set<string>();
  for (const effect of catalog) {
    const chosen = included(effect.words.ja[0], "ja");
    if (chosen) selected.add(chosen);
    for (const lang of ["ja", "es", "ca", "en"] as const) {
      for (const word of effect.words[lang])
        expect(included(word, lang)).toBe(chosen);
    }
  }
  expect(selected.size).toBe(100);
  for (const id of ["train", "bloom", "sunset", "love", "goodbye", "tears"])
    expect(selected.has(id)).toBeTrue();
  for (const id of ["myself", "you", "want"])
    expect(selected.has(id)).toBeFalse();
});
test("Some prefers the strongest word, keeps its exact sung time and boosts the title within the selection", () => {
  const rows = parseLrc("[00:00]空と<00:00.60>花火\n[00:04]君");
  const chosen = (title: string) => {
    const plan = sequence(rows, 8500, 1, "some", title);
    return rows.flatMap((_, i) => plan(i).map((c) => [c.effect.id, c.start]));
  };
  expect(chosen("君")).toEqual([["fireworks", 600]]);
  expect(chosen("空")).toEqual([["sky", 0]]);
  const all = sequence(rows, 8500, 1, "all", "花火");
  expect(all(1)[0].effect.id).toBe("you");
  expect(all(0)).toEqual(sequence(rows, 8500, 1)(0));
});
test("Some prefers the instrument in an English solo cue inside a Spanish song", () => {
  const rows = parseLrc(
    "[00:00](Epic guitar solo) - 3kg de patates\n[00:10]Estoy solo\n[00:20]Solo de piano",
  );
  const select = featuredCues(rows, 25000, "es", "");
  expect(rows.map((_, i) => select(i)[0]?.effect.id)).toEqual([
    "guitar",
    "lonely",
    "piano",
  ]);
});
test("Some reserves space across lines, with 7 s between effects and 20 s between repeats", () => {
  const rows = parseLrc(
    "[00:00]空\n[00:03]花火\n[00:10]雨\n[00:17]雪\n[00:24]雨\n[00:30]雨",
  );
  const plan = sequence(rows, 35000, 0, "some");
  const direct = sequence(rows, 35000, 0, "some");
  const last = direct(5);
  expect(
    rows.flatMap((_, i) => plan(i).map((c) => [c.effect.id, c.start])),
  ).toEqual([
    ["fireworks", 3000],
    ["rain", 10000],
    ["snow", 17000],
    ["rain", 30000],
  ]);
  expect(last).toEqual(plan(5));
  expect(direct(2)).toEqual(plan(2));
  expect(last[0].variant).not.toBe(plan(2)[0].variant);
  const titled = sequence(rows, 35000, 0, "some", "空");
  expect(titled(0)[0].effect.id).toBe("sky");
  expect(titled(1)).toEqual([]);
});
test("a chorus cycles through all drawings and keeps the same one after seeks or a redraw", () => {
  const rows = Array.from({ length: 11 }, (_, i) => ({
    text: "愛",
    ms: i * 3000,
  }));
  const direct = sequence(rows, 33000, 4);
  const last = direct(10)[0].variant;
  const linear = sequence(rows, 33000, 4);
  const choices = rows.map((_, i) => linear(i)[0].variant);
  expect(new Set(choices.slice(0, 5)).size).toBe(5);
  expect(choices.slice(5, 10)).toEqual(choices.slice(0, 5));
  expect(choices[10]).toBe(last);
  expect(direct(3)[0].variant).toBe(choices[3]);
  expect(sequence(rows, 33000, 5)(0)[0].variant).not.toBe(choices[0]);
});
test("line estimates, enhanced timestamps, repeated lyrics and seeks share one timeline", () => {
  const rows = parseLrc(
    "[00:01][00:11]   Hi <00:02.20>rain <00:04.50>moon\n[00:20]End",
  );
  for (const [i, offset] of [0, 10000].entries()) {
    const cues = wordCues(rows[i], rows[i + 1].ms, "en");
    expect(cues.map((c) => c.start)).toEqual([2200 + offset, 4500 + offset]);
    expect(cues[0].until).toBeLessThanOrEqual(cues[1].start);
    expect(cues[1].until).toBeLessThanOrEqual(rows[i + 1].ms);
  }
  const plain = { text: "   Here comes the rain", ms: 5000 };
  const [cue] = wordCues(plain, 45000, "en");
  expect(cue.start).toBeGreaterThan(plain.ms);
  expect(cue.until).toBeLessThan(10000);
  expect(
    wordCues({ ...plain, marks: [{ at: 400, ms: 21000 }] }, 45000, "en"),
  ).toEqual([cue]);
  expect(wordCues({ text: "rain rain rain", ms: 0 }, 2100, "en")).toHaveLength(
    1,
  );
  expect(wordCues({ text: "rain", ms: 0 }, 180, "en")).toHaveLength(0);
});

const settings = (
  await Bun.file(import.meta.dir + "/src/pages/index.astro").text()
).match(/<div class="row" id="word-effects-setting">[\s\S]*?<\/div>/)![0];
function setup() {
  const win = new Window({ url: "https://yomi.example.org" });
  const doc = win.document as unknown as Document;
  doc.body.innerHTML =
    settings + '<div id="scroll"><div id="lines"><p></p></div></div>';
  const row = doc.querySelector("p")!,
    input = doc.querySelector<HTMLInputElement>("#word-effects")!;
  const scroll = doc.getElementById("scroll")!;
  return { win, doc, row, input, scroll };
}

test("ruby readings, syllable wrappers and interlude dots don't shift word offsets", async () => {
  const { row, win } = setup();
  try {
    row.innerHTML =
      '<span class="syllable"><ruby>猫<rt>ねこ</rt></ruby>と</span><span class="syllable">ra</span>in<span class="interlude">…</span>';
    const line = "  猫とrain  ";
    const [cat, rain] = findWords(line);
    expect(pieces(row, line, cat)[0].ruby).toBe(row.querySelector("ruby"));
    expect(
      pieces(row, line, rain).map((p) => p.text.data.slice(p.from, p.to)),
    ).toEqual(["ra", "in"]);
    expect(pieces(row, "  犬とrain", cat)).toEqual([]);
  } finally {
    await win.happyDOM.close();
  }
});

test("opt in only, preference persistence, and switching off during a pending import", async () => {
  const { input, scroll, row, win } = setup();
  try {
    let loads = 0,
      players = 0,
      updates = 0,
      resets = 0;
    const saved: { effects?: boolean } = {};
    const deferred = Promise.withResolvers<void>();
    function attach() {
      return wordEffectSetting(
        input,
        scroll,
        async () => {
          loads++;
          await deferred.promise;
          return {
            createWordEffects() {
              players++;
              return {
                update() {
                  updates++;
                },
                reset() {
                  resets++;
                },
                setMode() {},
              };
            },
          };
        },
        (message) => {
          throw Error(message);
        },
        saved,
        (change) => Object.assign(saved, change),
      );
    }
    const prefs = attach();
    const render = () =>
      prefs.update(row, [{ text: "rain", ms: 0 }], 0, 5000, 200, false);
    expect(input.checked).toBeFalse();
    const group = input.ownerDocument.querySelector("fieldset")!;
    expect(group.hidden && group.disabled).toBeTrue();
    render();
    expect(loads).toBe(0);
    input.click();
    expect(loads).toBe(1);
    expect(group.hidden || group.disabled).toBeFalse();
    input.click();
    expect(group.hidden && group.disabled).toBeTrue();
    deferred.resolve();
    await Bun.sleep(0);
    expect(players).toBe(0);
    input.click();
    await Bun.sleep(0);
    render();
    expect(updates).toBe(1);
    expect(saved.effects).toBeTrue();
    input.click();
    expect(resets).toBe(1);
    expect(saved.effects).toBeFalse();
    prefs.apply({ effects: true });
    expect(input.checked).toBeTrue();
    expect(saved.effects).toBeFalse();
  } finally {
    await win.happyDOM.close();
  }
});

test("the inline selector precedes the switch and each label controls only its own input", async () => {
  const { doc, win, input, scroll } = setup();
  try {
    const saved: { mode?: string } = {};
    wordEffectSetting(
      input,
      scroll,
      async () => ({ createWordEffects }),
      (message) => {
        throw Error(message);
      },
      {},
      (change) => Object.assign(saved, change),
    );
    const title = doc.querySelector<HTMLLabelElement>(
      'label[for="word-effects"]',
    )!;
    const group = doc.querySelector("fieldset")!;
    expect(title.nextElementSibling).toBe(group);
    expect(group.nextElementSibling).toBe(input.closest("label"));
    title.click();
    expect(input.checked).toBeTrue();
    expect(group.hidden).toBeFalse();
    const options = group.querySelectorAll("label");
    options[1].click();
    expect(input.checked).toBeTrue();
    expect(saved.mode).toBe("all");
    options[0].click();
    expect(input.checked).toBeTrue();
    expect(saved.mode).toBe("some");
    input.closest("label")!.click();
    expect(input.checked).toBeFalse();
    expect(group.hidden).toBeTrue();
  } finally {
    await win.happyDOM.close();
  }
});
test("existing users start in Some, can change while loading and retain their choice after disabling", async () => {
  const { input, scroll, row, doc, win } = setup();
  try {
    const some = doc.querySelector<HTMLInputElement>('input[value="some"]')!;
    const all = doc.querySelector<HTMLInputElement>('input[value="all"]')!;
    const note = doc.getElementById("word-effects-note")!;
    const modes: string[] = [];
    const deferred = Promise.withResolvers<void>();
    const saved: { effects: boolean; mode?: "all" | "some" } = {
      effects: true,
    };
    const attach = () =>
      wordEffectSetting(
        input,
        scroll,
        async () => {
          await deferred.promise;
          return {
            createWordEffects(_, mode) {
              modes.push(mode!);
              return {
                update() {},
                reset() {},
                setMode(value) {
                  modes.push(value);
                },
              };
            },
          };
        },
        (message) => {
          throw Error(message);
        },
        saved,
        (change) => Object.assign(saved, change),
      );
    const prefs = attach();
    expect(some.checked && input.checked).toBeTrue();
    expect(note.textContent).toContain("100");
    prefs.update(row, [{ text: "rain", ms: 0 }], 0, 4000, 200, false);
    all.click();
    deferred.resolve();
    await Bun.sleep(0);
    expect(modes).toEqual(["all"]);
    expect(note.textContent).toContain("500");
    some.click();
    expect(modes).toEqual(["all", "some"]);
    all.click();
    input.click();
    expect(saved.mode).toBe("all");
    attach();
    expect(input.checked).toBeFalse();
    input.click();
    await Bun.sleep(0);
    expect(all.checked && !some.checked).toBeTrue();
    expect(modes).toEqual(["all", "some", "all", "all"]);
  } finally {
    await win.happyDOM.close();
  }
});
test("a failed optional download leaves lyrics available and does not retry on each tick", async () => {
  const { input, scroll, row, win } = setup();
  try {
    row.textContent = "rain";
    let attempts = 0,
      notices = 0;
    const prefs = wordEffectSetting(
      input,
      scroll,
      async () => {
        attempts++;
        throw new Error("offline");
      },
      () => {
        notices++;
      },
      {},
      () => {},
    );
    input.click();
    await Bun.sleep(0);
    prefs.update(row, [{ text: "rain", ms: 0 }], 0, 4500, 300, false);
    expect([attempts, notices]).toEqual([1, 1]);
    expect(row.textContent).toBe("rain");
    expect(input.checked).toBeFalse();
    expect(input.ownerDocument.querySelector("fieldset")!.hidden).toBeTrue();
  } finally {
    await win.happyDOM.close();
  }
});

test("only the sounding word moves, and seeking, resting and pausing restore the same nodes", async () => {
  const { win, scroll, row, doc } = setup();
  try {
    const box = new win.DOMRect(36, 180, 64, 28);
    Object.defineProperty(scroll, "clientWidth", { value: 352 });
    row.getBoundingClientRect = () =>
      new win.DOMRect(12, 160, 330, 70) as DOMRect;
    win.Range.prototype.getClientRects = () => [box] as any;
    win.getComputedStyle = () =>
      ({ fontSize: "28px", lineHeight: "46px" }) as any;
    let frames = 0;
    const context = new Proxy(
      {
        globalAlpha: 1,
        clearRect() {
          frames++;
        },
        createLinearGradient() {
          return { addColorStop() {} };
        },
        createRadialGradient() {
          return { addColorStop() {} };
        },
      },
      { get: (obj, k) => Reflect.get(obj, k) ?? (() => undefined) },
    );
    win.HTMLCanvasElement.prototype.getContext = () => context as any;

    row.innerHTML =
      '<ruby>猫<rt>ねこ</rt></ruby>と<span class="syllable">rain</span>';
    const original = row.innerHTML;
    const ruby = row.querySelector("ruby")!;
    const part = row.querySelector(".syllable")!;
    const text = part.firstChild;
    let taps = 0;
    ruby.addEventListener("click", () => taps++);
    const player = createWordEffects(scroll);
    const rows = parseLrc("[00:00]  猫と<00:02.90>rain  ");
    const tick = (ms: number, reduced = false) =>
      player.update(row, rows, 0, 6500, ms, reduced);
    tick(1050);
    expect(scroll.querySelectorAll(".word-art").length).toBe(1);
    expect(scroll.querySelector(".word-art")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(row.querySelector("ruby")).toBe(ruby);
    expect(ruby.style.position).toBe("relative");
    ruby.click();
    expect(taps).toBe(1);
    tick(1050);
    expect(frames).toBe(1);
    tick(3800);
    expect(ruby.hasAttribute("style")).toBeFalse();
    expect(part.querySelector(".word-ink")?.textContent).toBe("rain");
    expect(doc.querySelectorAll(".word-art").length).toBe(1);
    tick(1020, true);
    tick(1220, true);
    expect(frames).toBe(3);
    expect(part.firstChild).toBe(text);
    player.update(undefined, rows, 0, 6500, 2010, false);
    expect(row.innerHTML).toBe(original);
    expect(scroll.querySelector(".word-art")).toBeNull();
    tick(3200);
    player.setMode("some");
    expect(row.innerHTML).toBe(original);
    tick(1050);
    expect(scroll.querySelector(".word-art")).toBeNull();
    tick(3200);
    expect(part.querySelector(".word-ink")?.textContent).toBe("rain");
    player.setMode("all");
    tick(1050);
    expect(ruby.style.position).toBe("relative");
    player.reset();
    expect(row.innerHTML).toBe(original);
    expect(part.firstChild).toBe(text);
    expect(doc.querySelectorAll(".word-ink, .word-art").length).toBe(0);
    expect(row.querySelector(".syllable")).toBe(part);
    ruby.click();
    expect(taps).toBe(2);
  } finally {
    await win.happyDOM.close();
  }
});

test("anchor removes .word-box when layout shifts beyond tolerance", async () => {
  const { win, scroll, row } = setup();
  try {
    Object.defineProperty(scroll, "clientWidth", { value: 352 });
    Object.defineProperty(scroll, "getBoundingClientRect", {
      value: () => new win.DOMRect(0, 0, 352, 400),
    });
    win.getComputedStyle = () =>
      ({ fontSize: "28px", lineHeight: "42px" }) as any;
    const baseBox = new win.DOMRect(20, 100, 60, 28);
    win.Range.prototype.getClientRects = () => [baseBox] as any;
    let currentHeight = 70;
    let nextHeight = 70;
    let reads = 0;
    let shiftedRect = new win.DOMRect(20, 100, 60, 28);
    Object.defineProperty(row, "clientHeight", {
      configurable: true,
      get: () => {
        reads++;
        return reads === 1 ? currentHeight : nextHeight;
      },
    });
    row.getBoundingClientRect = () =>
      new win.DOMRect(10, 80, 330, currentHeight) as DOMRect;
    win.HTMLElement.prototype.getBoundingClientRect = function (
      this: HTMLElement,
    ) {
      if (this.classList.contains("word-box")) return shiftedRect as any;
      return new win.DOMRect(0, 0, 0, 0) as any;
    };

    const cases = [
      { nextHeight: 70, rect: new win.DOMRect(22, 100, 60, 28), kept: false },
      { nextHeight: 70, rect: new win.DOMRect(20, 100, 62, 28), kept: false },
      { nextHeight: 70, rect: new win.DOMRect(20, 107, 60, 28), kept: false },
      { nextHeight: 72, rect: new win.DOMRect(20, 100, 60, 28), kept: false },
      { nextHeight: 70, rect: new win.DOMRect(20, 100, 60, 28), kept: true },
    ];
    for (const item of cases) {
      row.textContent = "rain";
      const [hit] = findWords("rain", "en");
      reads = 0;
      currentHeight = 70;
      nextHeight = item.nextHeight;
      shiftedRect = item.rect;
      const mounted = anchor(scroll, row, "rain", hit);
      expect(mounted).toBeDefined();
      expect(
        row.querySelector(".word-ink")?.classList.contains("word-box"),
      ).toBe(item.kept);
      mounted?.restore();
    }
  } finally {
    await win.happyDOM.close();
  }
});

test("every art effect draws without errors, non-finite values, or scrub drift", () => {
  function recorder() {
    const ops: unknown[] = [];
    const check = (value: unknown) => {
      if (typeof value === "number" && !Number.isFinite(value)) {
        throw new Error(`Non-finite canvas value: ${value}`);
      }
    };
    const makeGradient = (kind: string, args: unknown[]) => {
      args.forEach(check);
      ops.push([kind, args]);
      return {
        addColorStop(offset: number, color: string) {
          check(offset);
          ops.push(["addColorStop", offset, color]);
        },
      };
    };
    const state: Record<string, unknown> = {
      globalAlpha: 1,
      lineWidth: 1,
      font: "",
      fillStyle: "",
      strokeStyle: "",
      textAlign: "left",
      textBaseline: "alphabetic",
      lineCap: "butt",
      lineJoin: "miter",
      shadowBlur: 0,
      shadowColor: "",
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      globalCompositeOperation: "source-over",
      filter: "none",
    };
    const ctx = new Proxy(state, {
      get(target, prop) {
        if (prop === "createLinearGradient") {
          return (...args: unknown[]) => makeGradient("linear", args);
        }
        if (prop === "createRadialGradient") {
          return (...args: unknown[]) => makeGradient("radial", args);
        }
        if (prop === "measureText") {
          return (text: string) => {
            ops.push(["measureText", text]);
            return { width: text.length * 10 };
          };
        }
        if (prop === "getTransform") {
          return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
        }
        if (prop in target) return target[prop as string];
        return (...args: unknown[]) => {
          args.forEach(check);
          ops.push([String(prop), args]);
        };
      },
      set(target, prop, value) {
        check(value);
        target[prop as string] = value;
        ops.push(["set", String(prop), value]);
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
    return { ctx, ops };
  }

  expect(artCatalog.length).toBeGreaterThan(0);
  for (const effect of artCatalog) {
    const run = (t: number) => {
      const { ctx, ops } = recorder();
      const styles: unknown[] = [];
      effect.draw({
        ctx,
        t,
        w: 220,
        h: 140,
        em: 28,
        ruby: false,
        accent: "#d9fe75",
        count: 4,
        ink: (style) => styles.push(["ink", style]),
        glyph: (index, style) => styles.push(["glyph", index, style]),
      });
      return JSON.stringify({ ops, styles });
    };
    run(0);
    const firstMid = run(0.5);
    run(1);
    const secondMid = run(0.5);
    expect(secondMid).toBe(firstMid);
  }
});

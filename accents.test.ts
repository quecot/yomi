import { expect, test } from "bun:test";
import { songSeason } from "./src/song-season";
import { daylight } from "./src/daylight";
import { encode, plan, validTiming } from "./src/sync";
import { parseLrc } from "./src/timing";

test("a clear title takes priority over the lyrics, in Japanese, Spanish, Catalan and English", () => {
  for (const [title, season] of [
    ["桜吹雪", "spring"],
    ["春の唄", "spring"],
    ["真夏の夜", "summer"],
    ["紅葉の道", "autumn"],
    ["初雪", "winter"],
    ["One Summer’s Day (Instrumental)", "summer"],
    ["Tardor a casa", "autumn"],
    ["Nit d’estiu", "summer"],
    ["Primavera", "spring"],
    ["Vuelve el otoño", "autumn"],
    ["Let it snow!", "winter"],
  ]) {
    expect(songSeason(title, "Llegó el invierno")).toBe(season);
  }
  expect(songSeason("夜明け", "[00:12]蝉と花火")).toBe("summer");
  expect(
    songSeason("Llum", "[00:11.20]Cauen les fulles seques a l’octubre"),
  ).toBe("autumn");
  expect(songSeason("Luz", "Los cerezos florecen")).toBe("spring");
  expect(songSeason("Here", "The ice in December")).toBe("winter");
});

test("common words, ambiguous seasons, credits and repeated weak clues do not change the calendar", () => {
  for (const title of [
    "Fall in Love",
    "Springsteen",
    "Hot Springs",
    "青春の光",
    "秋葉原",
    "春夏秋冬",
    "Summer and Winter",
    "Moon (feat. Donna Summer)",
  ]) {
    expect(
      songSeason(title, "[ar:Summer]\n[00:01]Beach\nBeach\nBeach"),
    ).toBeUndefined();
  }
  const date = new Date(2026, 11, 15, 16, 30);
  const winter = daylight(date),
    summer = daylight(date, songSeason("Noche de verano"));
  expect(winter.season).toBe("winter");
  expect(summer.season).toBe("summer");
  expect(summer.sunX).toBe(winter.sunX);
  expect(summer.light).toBe(winter.light);
});

test("enhanced LRC round-trips accents, blank cues, spaces, offsets and repeated words on a second chorus", () => {
  const raw =
    "[offset:+75]\n[00:10.00][00:23.00]  <00:10.00>花<00:10.9>びら <00:11.20>🌸 en flor<00:13.000>  \n[00:17]";
  const result = plan(raw, 40000);
  expect(result.rows.map((l) => l.text)).toEqual([
    "  花びら 🌸 en flor  ",
    "",
    "  花びら 🌸 en flor  ",
  ]);
  expect(result.rows[0].marks?.map((m) => m.at)).toEqual([2, 3, 6, 16]);
  expect(result.rows[2].marks?.map((m) => m.ms)).toEqual([
    22925, 23825, 24125, 25925,
  ]);
  expect(parseLrc(encode(result.rows))).toEqual(result.rows);
  const mixed = plan(
    "[00:03]Before <00:04>sunrise\nOne more\n[00:16]Hello",
    30000,
  );
  expect(mixed.rows[0].marks).toEqual([{ at: 7, ms: 4000 }]);
  expect(mixed.rows.map((l) => l.text)).toEqual([
    "Before sunrise",
    "One more",
    "Hello",
  ]);
  expect(parseLrc("[00:02]<00:03>Two <00:01>words")[0]).toEqual({
    ms: 2000,
    text: "Two words",
  });
});

test("punctuation changes can inherit word times, substitutions cannot", () => {
  const lrc =
    "[00:01]  Un <00:02>camí\n[00:06]La <00:07>llum\n[00:10]Fins <00:11>demà";
  const original = plan("Un camí\nLa llum!\nFins demà", 40000, lrc);
  expect(original.rows[0].marks).toEqual([{ at: 3, ms: 2000 }]);
  expect(original.rows[1].marks).toEqual([{ at: 3, ms: 7000 }]);
  expect(original.rows[2].marks).toEqual([{ at: 5, ms: 11000 }]);
  const changed = plan("Un camí\nLa nit!\nFins demà", 40000, lrc);
  expect(changed.rows[1].marks).toBeUndefined();
  expect(
    validTiming(
      {
        duration: 40000,
        starts: [1000],
        rests: [],
        words: [{ ms: 1000, marks: [{ ms: 1200, at: -4 }] }],
      },
      1,
      40000,
    ),
  ).toBe(false);
});

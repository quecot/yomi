import { test, expect } from "bun:test";
import {
  parseLrc,
  active,
  sample,
  bestMatch,
  instrumentalMatch,
  instrumentalVersion,
} from "./src/timing";
import { lrclibLrc } from "./sources";

test("LRCLIB strips timestamp padding without losing pauses, spacing or reading keys", () => {
  const raw = "[offset:+50]\r\n[01:35.40] Left  aligned \r\n[01:41.32] \r\n[01:52.13][02:01.00]\u00a0Next line\t\r\n[02:10.00] 東京";
  const cleaned = lrclibLrc(raw)!;
  expect(parseLrc(cleaned).map((row) => row.text)).toEqual([
    "Left  aligned", "", "Next line", "Next line", " 東京",
  ]);
  expect(parseLrc(cleaned).map((row) => row.ms)).toEqual(
    parseLrc(raw).map((row) => row.ms),
  );
  expect(lrclibLrc(cleaned)).toBe(cleaned);
  expect(lrclibLrc(null)).toBeNull();
});

test("timestamps, offset, repeated lines, seek and pause", () => {
  const lines = parseLrc(
    "[offset:+50]\n[00:01.2][01:03.012]東京!\n[00:02.88]  A\n[00:03.00]",
  );
  expect(lines.map((l) => l.ms)).toEqual([1150, 2830, 2950, 62962]);
  expect(lines[1].text).toBe("  A");
  expect(active(lines, 600)).toBe(-1);
  expect(active(lines, 62962)).toBe(3);
  expect(active(lines, 1150)).toBe(0);
  const song = {
    id: "1",
    artist: "A",
    album: "a",
    title: "t",
    image: "",
    at: 800,
    position: 300,
    duration: 5000,
    playing: true,
  };
  expect(sample(song, 1000, 100)).toBe(550);
  expect(sample({ ...song, playing: false }, 1000, 100)).toBe(300);
});
test("prefer synced results without substituting covers or different recordings", () => {
  const a = {
    id: "1",
    artist: "A",
    album: "a",
    title: "夜へ",
    duration: 220000,
    plain: "x",
  };
  const b = { ...a, id: "2", synced: "[00:00]x", duration: 221000 };
  expect(bestMatch(a, [a, b])).toEqual(b);
  expect(
    bestMatch(a, [
      { ...b, artist: "B" },
      { ...b, duration: 180000 },
    ]),
  ).toBeUndefined();
});
test("an instrumental needs explicit evidence for the same recording", () => {
  const song = {
    id: "1",
    title: "夜へ",
    artist: "A",
    album: "B",
    duration: 210400,
  };
  const match = { ...song, duration: 210000, instrumental: true };
  expect(instrumentalMatch(song, [match])).toBe(true);
  expect(
    instrumentalMatch({ ...song, title: "One Summer’s Day" }, [
      { ...match, title: "one summers day" },
    ]),
  ).toBe(true);
  expect(bestMatch(song, [match])).toBeUndefined();
  for (const different of [
    { title: "夜へ (Live)" },
    { artist: "Cover" },
    { album: "Remix" },
    { duration: 230000 },
    { instrumental: false },
    { plain: "Verse" },
  ]) {
    expect(instrumentalMatch(song, [{ ...match, ...different }])).toBe(false);
  }
  expect(instrumentalMatch(song, [])).toBe(false);
  for (const title of [
    "Song - Instrumental",
    "Song [Off Vocal Ver.]",
    "夜へ（オリジナル・カラオケ）",
    "夜へ -Instrumental-",
  ])
    expect(instrumentalVersion(title)).toBe(true);
  for (const title of [
    "An Instrumental Story",
    "Instrumental",
    "Song (Live)",
    "Karaoke Night",
  ])
    expect(instrumentalVersion(title)).toBe(false);
});
test("production dictionary, punctuation and mixed lyrics without network", async () => {
  // A previous build's hashed dictionary can still be present in dist.
  const app = await Bun.file("dist/app.js").text();
  const dictionary = app.match(/\/kana-[a-z0-9]+\.js\b/)?.[0];
  if (!dictionary) throw new Error("No Japanese dictionary in the production app");
  const w = new Worker("./dist" + dictionary);
  try {
    const lines = [
      "東京で食べる。",
      "今日は、Hello 世界！",
      "音楽",
      "君の名は",
      "♪",
    ];
    const result = await new Promise<any[]>((resolve, reject) => {
      w.onmessage = (e) => resolve(e.data.result);
      w.onerror = reject;
      w.postMessage({ id: 1, lines });
    });
    expect(result.map((line) => line.map((s: any) => s.text).join(""))).toEqual(
      lines,
    );
    expect(result[0]).toContainEqual({ text: "食", reading: "た" });
    expect(result[0]).toContainEqual({ text: "東京", reading: "とうきょう" });
    expect(result[2]).toContainEqual({ text: "音楽", reading: "おんがく" });
  } finally {
    w.terminate();
  }
}, 20000);
import { encode, plan } from "./src/sync";
import { playbackCommand } from "./commands";
import { bandcampURL } from "./sources";
test("copied lyrics keep their words and match repeated choruses", () => {
  const ref = "[00:03]光\n[00:10]大好き\n[00:15]光\n[00:24]最後";
  const result = plan("光！\n大好き\n光\n最後", 30000, ref);
  expect(result.rows.map((l) => l.ms)).toEqual([3000, 10000, 15000, 24000]);
  expect(result.estimated).toBe(false);
  expect(parseLrc(encode(result.rows))).toEqual(result.rows);
  expect(result.rows[0].text).toBe("光！");
});
test("partial and approximate timing keep explicit anchors", () => {
  const partial = plan("[00:04]One\nTwo\n[00:14]Three\nFour", 22000);
  expect(partial.estimated).toBe(true);
  expect(partial.rows.map((l) => l.ms)).toEqual([4000, 9000, 14000, 17816]);
  const estimated = plan("One\nTwo\nThree", 20000);
  expect(estimated.matched).toBe(0);
  expect(estimated.rows[2].ms).toBeLessThan(20000);
  expect(estimated.rows[0].ms).toBeGreaterThan(0);
});
test("only allowed Spotify commands and valid timestamps", () => {
  expect(playbackCommand("play", 0, 10)?.method).toBe("PUT");
  expect(playbackCommand("previous", 0, 10)?.method).toBe("POST");
  expect(playbackCommand("seek", 45.5, 100)?.path).toBe("seek?position_ms=45");
  expect(playbackCommand("seek", 100, 100)).toBeNull();
  expect(playbackCommand("/me", 1, 2)).toBeNull();
});
test("public HTML lookup only uses a fixed Bandcamp host and song path", () => {
  expect(bandcampURL("Car Seat Headrest", "Sober to Death")).toBe(
    "https://carseatheadrest.bandcamp.com/track/sober-to-death",
  );
  expect(bandcampURL("YOASOBI", "歌")).toBeNull();
  expect(bandcampURL("https://example.org", "abc")).toMatch(
    /^https:\/\/[a-z]+\.bandcamp\.com\/track\/abc$/,
  );
});
test("Bandcamp extraction verifies the artist and duration and reads line breaks", async () => {
  const original = globalThis.fetch;
  const { bandcamp } = await import("./sources");
  const html =
    '<script type="application/ld+json">' +
    JSON.stringify({
      name: "Song",
      byArtist: { name: "Singer" },
      duration: "P00H03M10S",
    }) +
    '</script><div class="tralbumData lyricsText">One &amp; two<br>Three</div>';
  try {
    globalThis.fetch = (async () =>
      new Response(html, { headers: { "Content-Type": "text/html" } })) as any;
    expect((await bandcamp("Singer", "Song", 190000))?.plain).toBe(
      "One & two\nThree",
    );
    expect(await bandcamp("Other", "Song", 190000)).toBeNull();
    expect(await bandcamp("Singer", "Song", 235000)).toBeNull();
  } finally {
    globalThis.fetch = original;
  }
});
import { validTiming, originalText } from "./src/sync";

test("playback skips pasted credits but does not discard sung titles or timed lines", () => {
  const raw =
    "夕焼けの空\n(坂本 九)\n朝\n夕焼けの空\n\n夜\n<夕焼けの空>\n作詞：作者\n作曲:音楽家\n歌:歌手";
  const p = plan(raw, 60000, "", {
    title: "夕やけの空",
    artist: "Kyu Sakamoto",
  });
  expect(p.rows.map((l) => l.text)).toEqual(["朝", "夕焼けの空", "夜"]);
  expect(
    plan("Title\nSome verse\nTitle", 20000, "", { title: "Title" }).rows.length,
  ).toBe(3);
  expect(
    plan("[00:00]Title\n[00:07]Artist\n[00:12]歌:歌手", 20000, "", {
      title: "Title",
      artist: "Artist",
    }).rows.length,
  ).toBe(3);
});

test("separate recording cues preserve every word, add rests and reject another edition", () => {
  const timing = {
    duration: 61000,
    starts: [3000, 9000, 34000],
    rests: [15100, 42000],
  };
  const words = "One!\nTwo\n\nThree";
  const p = plan(words, 61000, "", { timing });
  expect(p.estimated).toBe(false);
  expect(p.rows.map((l) => l.ms)).toEqual([3000, 9000, 15100, 34000, 42000]);
  expect(p.rows[active(p.rows, 45000)].text).toBe("");
  expect(p.rows.filter((l) => l.text).map((l) => l.text)).toEqual([
    "One!",
    "Two",
    "Three",
  ]);
  expect(plan(words, 63000, "", { timing }).estimated).toBe(true);
  expect(
    plan("[00:01]One!\nTwo\nThree", 61000, "", { timing }).rows[0].ms,
  ).toBe(1000);
  for (const starts of [
    [3000, 2000, 34000],
    [1, 2, 61000],
    [1, 15100, 50000],
    [1, 2],
    [0, 1, 2.3],
  ]) {
    expect(validTiming({ ...timing, starts }, 3, 61000)).toBe(false);
  }
});

test("split verses get interpolation and joins keep the first time of each phrase", () => {
  const ref = "[00:08]始まる\n[00:14]街の光\n[00:24]街の光\n[00:34]帰る";
  const split = plan("始まる\n街の\n光\n街の光\n帰る", 45000, ref);
  expect(split.matched).toBe(4);
  expect(split.estimated).toBe(true);
  expect(split.rows[1].ms).toBe(14000);
  expect(split.rows[2].ms).toBeGreaterThan(14000);
  expect(split.rows[2].ms).toBeLessThan(24000);
  expect(split.rows[3].ms).toBe(24000);
  expect(
    plan("始まる街の光\n街の光\n帰る", 45000, ref).rows.map((l) => l.ms),
  ).toEqual([8000, 24000, 34000]);
  expect(plan("Free\nText\n街の光\nHere", 45000, ref).matched).toBe(0);
});

test("phonetic references align kana variants without changing kanji", () => {
  const p = plan(
    "東京！\n夢を見る",
    25000,
    "[00:03]とうきょう\n[00:12]ユメヲミル",
    {
      readings: ["とうきょう！", "ゆめをみる"],
      referenceReadings: ["とうきょう", "ユメヲミル"],
    },
  );
  expect(p.rows).toEqual([
    { text: "東京！", ms: 3000 },
    { text: "夢を見る", ms: 12000 },
  ]);
  expect(p.estimated).toBe(false);
});

test("estimates account for pronunciation, stanza breaks and partial anchors", () => {
  const text = "湖\n空\n空\n空";
  const simple = plan(text, 50000);
  const spoken = plan(text, 50000, "", {
    readings: ["みずうみ", "そら", "そら", "そら"],
  });
  expect(spoken.rows[1].ms).toBeGreaterThan(simple.rows[1].ms);
  const spaced = plan(text.replace("空\n空", "空\n\n空"), 50000);
  expect(spaced.rows[2].ms).toBeGreaterThan(simple.rows[2].ms);
  expect(plan("[00:08]First\n[00:10]Second\nLast", 30000).rows[0].ms).toBe(
    8000,
  );
  expect(
    plan("[offset:+100]\n[00:08]First\nOther\n[00:12]Last", 30000).rows[0].ms,
  ).toBe(7900);
  const entry = {
    id: "test",
    title: "Song",
    album: "",
    artist: "A",
    duration: 50000,
    synced: "[00:03]Old",
    plain: text,
  };
  expect(originalText(entry, "Estimada")).toBe(text);
  expect(originalText(entry, "Personal")).toBe(entry.synced);
});

test("only compensate once for time spent waiting for Spotify", () => {
  const song = {
    id: "1",
    artist: "A",
    album: "",
    title: "X",
    image: "",
    duration: 30000,
    position: 5000,
    at: 800,
    playing: true,
  };
  expect(sample(song, 1000, 500, 400)).toBe(5250);
  expect(sample(song, 1000, 350, 400)).toBe(5200);
  expect(sample({ ...song, playing: false }, 1000, 500, 400)).toBe(5000);
});

test("Cançons i lletres uses catalogue labels and verifies artist, title and page before extracting text", async () => {
  const { cancons } = await import("./sources");
  const original = globalThis.fetch;
  const label = "L'etern retorn";
  const category = [{ term: label }];
  const url = "https://noesuntimo.blogspot.com/2013/03/sample.html";
  const page = {
    title: { $t: "La cançó" },
    category,
    link: [{ rel: "alternate", href: url }],
    content: {
      $t: '<iframe src="https://example.org"></iframe><br />\nUn &amp; dos<br/>\nSegon<br /><br />\nTercer',
    },
  };
  const requests: string[] = [];
  let entry = [page];
  try {
    globalThis.fetch = (async (input: any) => {
      requests.push(String(input));
      return Response.json({
        feed: requests.length === 1 ? { category } : { entry },
      });
    }) as any;
    expect(await cancons("Missing", "Private query")).toBeNull();
    expect(requests.length).toBe(1);
    expect(await cancons("L’Etern Retorn", "LA CANÇÓ")).toEqual({
      source: "Cançons i lletres",
      plain: "Un & dos\nSegon\n\nTercer",
    });
    expect(await cancons(label, "Other")).toBeNull();
    entry = [{ ...page, category: [{ term: "Another" }] }];
    expect(await cancons(label, "La cançó")).toBeNull();
    entry = [
      {
        ...page,
        link: [{ rel: "alternate", href: "https://example.org/post.html" }],
      },
    ];
    expect(await cancons(label, "La cançó")).toBeNull();
    entry = [page, page];
    expect(await cancons(label, "La cançó")).toBeNull();
    expect(
      requests.every(
        (url) =>
          url.startsWith(
            "https://noesuntimo.blogspot.com/feeds/posts/default",
          ) && !url.includes("q="),
      ),
    ).toBe(true);
  } finally {
    globalThis.fetch = original;
  }
});

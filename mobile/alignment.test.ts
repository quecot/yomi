import { expect, test } from "bun:test";
import { fromAudio, fromLrc, validTrack, type RequestTrack } from "./alignment";
import { analyze, bandcampAudio } from "./references";
import { plan, validTiming } from "./src/sync";

const lines = [
  "Un camí verd",
  "Passa pel barri",
  "Dins de les cases",
  "Sonen els passos",
  "S'acosta el dia",
  "Arriben els trens",
];
const track: RequestTrack = {
  title: "Llum",
  artist: "L'Arc",
  target: "Y".repeat(22),
  duration: 60000,
  lines,
};
const starts = [2, 5, 8, 20, 23, 26];
function transcript(text = lines, times = starts) {
  return {
    transcription_info: { duration: 60.01 },
    segments: text.map((line, i) => ({
      words: line.split(" ").map((word, j) => ({
        word,
        start: times[i] + j * 0.35,
        end: times[i] + (j + 1) * 0.35,
      })),
      start: times[i],
      end: times[i] + 2,
      text: line,
    })),
  };
}

test("audio uses real entrances, silences and repeated verses omitted from the paste", () => {
  const t = transcript(
    [...lines, ...lines.slice(0, 4)],
    [...starts, 35, 38, 41, 44],
  );
  const cues = fromAudio(track, t)!;
  expect(cues.starts).toEqual(starts.map((x) => x * 1000));
  expect(cues.reprises?.map((r) => r.index)).toEqual([0, 1, 2, 3]);
  expect(cues.rests.at(-1)).toBeLessThan(50000);
  expect(cues.rests[0]).toBeLessThan(12000);
  const result = plan(lines.join("\n"), 60000, "", { timing: cues });
  expect(result.rows.filter((l) => l.text).map((l) => l.text)).toEqual([
    ...lines,
    ...lines.slice(0, 4),
  ]);
  expect(
    plan("[00:01]First\n[00:03]Last", 60000, "", { timing: cues }).rows[0].ms,
  ).toBe(1000);
});
test("reject other recordings, hallucinations, malformed repeat cues and oversized jobs", () => {
  expect(fromAudio({ ...track, duration: 100000 }, transcript())).toBeNull();
  expect(fromAudio(track, transcript(lines.map(() => "Thank you")))).toBeNull();
  expect(fromAudio(track, { segments: [] })).toBeNull();
  expect(validTrack(track)).toBe(true);
  expect(validTrack({ ...track, lines: ["one", "two\nthree"] })).toBe(false);
  expect(validTrack({ ...track, lines: Array(501).fill("ok") })).toBe(false);
  const t = fromAudio(track, transcript())!;
  expect(
    validTiming({ ...t, reprises: [{ index: 6, ms: 58000 }] }, 6, 60000),
  ).toBe(false);
  expect(
    validTiming({ ...t, reprises: [{ index: 2, ms: 1200 }] }, 6, 60000),
  ).toBe(false);
});
test("a missing phrase stays approximate between recognized verses", () => {
  const words = [...lines];
  words[1] = "ZZZZZZZ";
  const cues = fromAudio(track, transcript(words))!;
  expect(cues.matched).toBe(5);
  expect(cues.unmatched).toEqual([1]);
  expect(cues.starts[1]).toBeGreaterThan(2000);
  expect(cues.starts[1]).toBeLessThan(8000);
  expect(plan(lines.join("\n"), 60000, "", { timing: cues }).estimated).toBe(
    true,
  );
  expect(fromLrc(track, "[00:01]Nonsense\n[00:11]Un camí verd")).toBeNull();
});
test("partial reference clocks carry only the missing indices, including across inserted rests", () => {
  const words = [...lines];
  words[2] = "another phrase";
  const timed = words.map((word, i) => "[00:" + String(starts[i]).padStart(2, "0") + "]" + word);
  timed.splice(3, 0, "[00:15]");
  const timing = fromLrc(track, timed.join("\n"))!;
  expect(timing.unmatched).toEqual([2]);
  const play = (clock: typeof timing) => plan(lines.join("\n"), track.duration, "", { timing: clock });
  expect(play(timing).rows.map(row => !!row.estimated))
    .toEqual([false, false, true, false, false, false, false]);
  // Legacy partial clocks only carried a count. Their real word marks
  // still work, but a guessed boundary is never treated as authoritative.
  const legacy = play({ ...timing, unmatched: undefined });
  expect(legacy.rows.filter(row => row.text).every(row => row.estimated)).toBeTrue();
  for (const unmatched of [[], [6], [-1], [1.5], [2, 2]])
    expect(validTiming({ ...timing, unmatched }, 6, track.duration)).toBeFalse();
  expect(validTiming({ ...timing, matched: 4, unmatched: [3, 2] }, 6, track.duration)).toBeFalse();
});
test("only fully matched audio words and measured reprises carry internal marks", () => {
  const t = transcript(
    [...lines, ...lines.slice(0, 4)],
    [...starts, 35, 38, 41, 44],
  );
  t.segments[1].words = [];
  t.segments[2].words[1].word = "XXX";
  const cues = fromAudio(track, t)!;
  const result = plan(lines.join("\n"), 60000, "", { timing: cues });
  const byStart = (ms: number) => result.rows.find((row) => row.ms === ms);
  expect(byStart(2000)?.marks).toEqual([
    { at: 0, ms: 2000 },
    { at: 3, ms: 2350 },
    { at: 8, ms: 2700 },
    { at: 12, ms: 3050 },
  ]);
  expect(byStart(5000)?.marks).toBeUndefined();
  expect(byStart(8000)?.marks).toBeUndefined();
  expect(byStart(35000)?.marks?.[1]).toEqual({ at: 3, ms: 35350 });
  expect(JSON.stringify(cues)).not.toContain("camí");
});
test("a matching public LRC avoids model use and never sends custom lines to providers", async () => {
  const original = globalThis.fetch,
    urls: string[] = [];
  try {
    const content = Buffer.from(
      lines
        .map(
          (line, i) => "[00:" + String(starts[i]).padStart(2, "0") + "]" + line,
        )
        .join("\n"),
    ).toString("base64");
    globalThis.fetch = (async (url: string) => {
      urls.push(url);
      return url.includes("/search?")
        ? Response.json({
            candidates: [
              {
                id: "1",
                singer: "Cover",
                song: "Llum",
                duration: 60000,
                accesskey: "a",
              },
              {
                id: "2",
                singer: "L’Arc",
                song: "Llum",
                duration: 67000,
                accesskey: "b",
              },
              {
                id: "3",
                singer: "L’Arc",
                song: "Llum",
                duration: 60000,
                accesskey: "c",
              },
            ],
          })
        : Response.json({ content });
    }) as any;
    const result = await analyze(track, {} as any, () => {
      throw Error("Unexpected ASR");
    });
    expect(result?.matched).toBe(lines.length);
    expect(urls.length).toBe(2);
    expect(urls[1]).toContain("id=3&");
    expect(urls[0]).not.toContain("barri");
    expect(urls[0]).toContain("keyword=Llum%20L%27Arc");
  } finally {
    globalThis.fetch = original;
  }
});
test("audio uses a verified public host and respects the inference budget", async () => {
  const orig = globalThis.fetch;
  let calls = 0;
  let url = "https://example.com/foreign.mp3";
  const fake = {
    run: async (model: string, input: any) => {
      calls++;
      expect(model).toContain("whisper");
      expect(input.audio).toBe("AQIDBA==");
      return transcript();
    },
  };
  try {
    globalThis.fetch = (async (u: string) => {
      if (u.includes("lyrics.kugou.com"))
        return Response.json({ candidates: [] });
      if (u.includes("bandcamp.com")) {
        const data = {
          artist: track.artist,
          trackinfo: [
            { title: track.title, duration: 60, file: { "mp3-128": url } },
          ],
        };
        return new Response(
          '<div data-tralbum="' +
            JSON.stringify(data).replaceAll('"', "&quot;") +
            '"></div>',
          { headers: { "content-type": "text/html" } },
        );
      }
      expect(u).toBe("https://t4.bcbits.com/audio.mp3");
      return new Response(Uint8Array.from([1, 2, 3, 4]), {
        headers: { "content-type": "audio/mpeg" },
      });
    }) as any;
    expect(await bandcampAudio(track)).toBeNull();
    url = "https://t4.bcbits.com/audio.mp3";
    expect(await bandcampAudio({ ...track, duration: 150000 })).toBeNull();
    expect(await analyze(track, fake as any, () => false)).toBeNull();
    expect(calls).toBe(0);
    expect((await analyze(track, fake as any, () => true))?.matched).toBe(6);
    expect(calls).toBe(1);
  } finally {
    globalThis.fetch = orig;
  }
});

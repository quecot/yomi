import { expect, test } from "bun:test";
import { parseLrc } from "./src/timing";
import { parseTranscript, transcriptInfo } from "./src/transcript";

test("joined YouTube clocks and Spanish labels retain every anchor and word", () => {
  const markers = [
    "0:2727 segundos",
    "0:3535 segundos",
    "0:4242 segundos",
    "0:5252 segundos",
    "1:081 minuto y 8 segundos",
    "1:181 minuto y 18 segundos",
    "1:281 minuto y 28 segundos",
    "1:381 minuto y 38 segundos",
    "1:501 minuto y 50 segundos",
    "1:581 minuto y 58 segundos",
    "2:082 minutos y 8 segundos",
  ];
  const times = [27, 35, 42, 52, 68, 78, 88, 98, 110, 118, 128];
  const lyrics = [
    "Era un día bueno Era un día cualquiera  Era un día bueno Pa empezar a cambiar",
    "Se compró una guitarra Solo para tocar Se bajó a la playa A practicar",
    "Dos vidas nuevas Y un cartón de Pall-Mall Y si nadie llama Toca a la puerta",
    "Una canción para la playa Con un cantante de trap",
    "Si la luna te dice que te vayas a casa Si la luna te mira te vas a callar",
    "Si la noche te pide que sigas mirando Tú la miras y vuelves a empezar",
    "Y si nadie llama Toca a la puerta Una canción para la playa Con un cantante de trap",
    "Y si nadie llama Toca a la puerta Una canción para la playa Con un cantante de trap",
    "(Disbauxa de la forta)",
    "(Epic guitar solo) - 3kg de patates",
    "- 1 massa de pizza del consum - yogur griego Una frase más para terminar",
  ];
  const joined = markers.map((ts, i) => ts + lyrics[i]).join("\n");
  const result = transcriptInfo(joined, 145500)!;
  expect(result.anchors).toBe(11);
  expect(result.estimated).toBe(true);
  const rows = parseLrc(result.lrc);
  for (const [i, seconds] of times.entries()) {
    const cue = rows.filter(
      (row) =>
        row.ms >= seconds * 1000 && row.ms < (times[i + 1] ?? 145.5) * 1000,
    );
    expect(cue[0].ms).toBe(seconds * 1000);
    expect(cue.map((r) => r.text).join(" ")).toBe(
      lyrics[i].replace(/\s+/g, " "),
    );
  }
  expect(rows.every((r, i) => r.ms > (rows[i - 1]?.ms ?? -1))).toBe(true);
  expect(rows.at(-1)!.ms).toBeLessThan(145500);
  expect(rows[0].text).toBe("Era un día bueno");
  expect(rows.some((r) => r.text === "Y un cartón de Pall-Mall")).toBe(true);
  expect(rows.filter((r) => r.text === "Toca a la puerta")).toHaveLength(3);
  expect(parseTranscript(result.lrc)).toBeNull();
});

test("quoted Markdown, HTML formatting, NBSP and ordinary line breaks agree", () => {
  const pasted = [
    '"',
    "**27 segundos**",
    "**Era un día&#xA0; bueno **",
    "**1 minuto y 8 segundos**",
    "**Si&nbsp; tú&#160;quieres**",
    '"',
  ].join("\r\n");
  const html =
    "<b>0:27</b><span>27 segundos</span><span>Era un día bueno</span><br/>" +
    "<strong>1:08</strong>1 minuto y 8 segundosSi tú quieres";
  const expected = "[00:27.000]Era un día bueno\n[01:08.000]Si tú quieres";
  expect(transcriptInfo(pasted)).toEqual({
    lrc: expected,
    estimated: false,
    anchors: 2,
  });
  expect(parseTranscript(html)).toBe(expected);
  expect(
    parseTranscript("0:27\n27 segundos\nEra un día bueno\n1:08 Si tú quieres"),
  ).toBe(expected);
  expect(
    parseTranscript(
      "0:27\n27 segundosEra un día bueno\n1:08\n1 minuto y 8 segundosSi tú quieres",
    ),
  ).toBe(expected);
});

test("discard the trailing YouTube control only after a complete final caption", () => {
  const tail = [
    "**1 minuto y 58 segundos**",
    "**(Epic guitar solo) - 3kg de patates**",
    "**2 minutos y 8 segundos**",
    "**- 1 massa de pizza del consum - yogur griego Cari porfa respondeme el niño tambien es mio y lo quiero ver tengo derecho perdon x lo ke ise**",
  ].join("\n");
  const expected = transcriptInfo(tail, 145500)!;
  expect(expected.anchors).toBe(2);
  expect(expected.lrc.endsWith("perdon x lo ke ise")).toBe(true);
  for (const footer of [
    "**Sincronizar con el tiempo del vídeo**",
    "Sincronizar con el tiempo del video",
    "<b>Sincronizar con el tiempo del&nbsp;vídeo</b>",
  ]) {
    expect(transcriptInfo(tail + "\n\n" + footer + "\n", 145500)).toEqual(
      expected,
    );
    expect(parseTranscript(footer)).toBeNull();
  }
  const label = "Sincronizar con el tiempo del vídeo";
  const legitimate = [
    "0:01 Intro",
    label,
    "0:04 " + label,
    "0:08 " + label + " y volver",
  ].join("\n");
  expect(
    parseLrc(parseTranscript(legitimate)!).map((line) => line.text),
  ).toEqual(["Intro", label, label, label + " y volver"]);
  expect(parseTranscript("0:01 Intro\n0:04\n" + label)).toEndWith(label);
});

test("a lyric's leading S isn't part of a singular time label", () => {
  const raw =
    "0:011 segundoSi vienes\n1:001 minutoSiempre\n1:011 minuto y 1 segundosigo";
  expect(parseLrc(parseTranscript(raw)!)).toEqual([
    { ms: 1000, text: "Si vienes" },
    { ms: 60000, text: "Siempre" },
    { ms: 61000, text: "sigo" },
  ]);
});

test("timestamps with hours, fractional seconds, other locales and repeated lines", () => {
  const result = parseTranscript(
    "0:00.125\t空\n0:03,5 空\n1 minute and 5 seconds\n東京\n" +
      "2 minuts i 10 segons\nMar\n1:02:03\nHora\n1 hora, 2 minutos y 4 segundos\nFin",
  );
  expect(parseLrc(result!)).toEqual([
    { ms: 125, text: "空" },
    { ms: 3500, text: "空" },
    { ms: 65000, text: "東京" },
    { ms: 130000, text: "Mar" },
    { ms: 3723000, text: "Hora" },
    { ms: 3724000, text: "Fin" },
  ]);
});

test("long breaks do not stretch verses, including at the end of a song", () => {
  const result = transcriptInfo(
    "0:00\nUno dos\nTres más\n0:03\nUno dos\nTres más\n0:06\nUno dos\nTres más\n0:30\nUno dos\nTres más",
    100000,
  )!;
  expect(parseLrc(result.lrc).map((r) => r.ms)).toEqual([
    0, 1385, 3000, 4385, 6000, 7385, 30000, 31385,
  ]);
  expect(parseLrc(parseTranscript("0:01\nA\nB\n0:02\nC\nD", 2002)!)).toEqual([
    { ms: 1000, text: "A" },
    { ms: 1500, text: "B" },
    { ms: 2000, text: "C" },
    { ms: 2001, text: "D" },
  ]);
});

test("leave untimed, LRC, ambiguous, malformed and incomplete copies alone", () => {
  for (const raw of [
    "",
    "Hoy llueve\nMañana será otro día",
    "[00:01]Uno\n[00:02]Dos",
    "[00:01.220]Uno\n3 segundos\nDos\n5 segundos\nTres",
    "0:00 A\n[offset:230]\n0:03 B",
    "Tengo 2 minutos\n5 segundos de suerte\n10 segundos de vida",
    "5 segundos de vida\n10 segundos de amor",
    "A las 10:15\nA las 10:20",
    "5 segundos\nSolo una marca",
    "Título\n0:15 Uno\n0:20 Dos",
    "0:15 Uno\n0:20",
    "0:15\n0:20 Dos",
    "0:15 Uno\n0:15 Dos",
    "0:35 Uno\n0:15 Dos",
    "0:00 Uno\n0:68 Dos\n0:59 Fin",
    "0:2725 segundosError\n0:30 Fin",
    "00:00:01.550 --> 00:00:03.000\nA\n0:09 B",
    "0:00 A\n16:40:00 B",
  ])
    expect(parseTranscript(raw)).toBeNull();
  expect(parseTranscript("0:00 A\n0:12 B", 12000)).toBeNull();
});

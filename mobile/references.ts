import { bandcampURL } from "./sources";
import { fold, fromAudio, fromLrc, type RequestTrack } from "./alignment";
import type { Timing } from "./src/timing";
import { providerHeaders as headers } from "./generated/site";

async function request(url: string, timeout = 4800) {
  return fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeout),
    redirect: "manual",
  });
}
async function bounded(r: Response, max: number) {
  if (!r.ok || !r.body || Number(r.headers.get("content-length")) > max)
    return null;
  const reader = r.body.getReader();
  let size = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const data = new Uint8Array(size);
  let i = 0;
  for (const chunk of chunks) {
    data.set(chunk, i);
    i += chunk.length;
  }
  return data;
}
async function json<T>(url: string): Promise<T | null> {
  const bytes = await bounded(await request(url), 800000);
  return bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null;
}

type Candidate = {
  song: string;
  singer: string;
  duration: number;
  id: string;
  accesskey: string;
};
export async function timedLyrics(t: RequestTrack): Promise<Timing | null> {
  const params = new URLSearchParams({
    ver: "1",
    man: "yes",
    client: "pc",
    keyword: t.title + " " + t.artist,
    duration: String(t.duration),
  });
  const site = "https://lyrics.kugou.com/";
  const data = await json<{ candidates?: Candidate[] }>(
    // This endpoint interprets + as a literal character on some edges.
    site + "search?" + params.toString().replaceAll("+", "%20"),
  );
  const candidates =
    data?.candidates
      ?.filter(
        (c) =>
          c.song &&
          c.singer &&
          fold(c.song) === fold(t.title) &&
          fold(c.singer) === fold(t.artist) &&
          Math.abs(c.duration - t.duration) < 2400 &&
          c.id &&
          c.accesskey,
      )
      .sort(
        (a, b) =>
          Math.abs(a.duration - t.duration) - Math.abs(b.duration - t.duration),
      ) || [];
  for (const c of candidates.slice(0, 2)) {
    const p = new URLSearchParams({
      ver: "1",
      client: "pc",
      id: c.id,
      accesskey: c.accesskey,
      fmt: "lrc",
      charset: "utf8",
    });
    const content = (await json<{ content?: string }>(site + "download?" + p))
      ?.content;
    if (!content || content.length > 150000) continue;
    const lrc = new TextDecoder().decode(
      Uint8Array.from(atob(content), (x) => x.charCodeAt(0)),
    );
    const timing = fromLrc(t, lrc);
    if (timing) return timing;
  }
  return null;
}

// Only accept an audio file published by a matching artist on its track
// page. Never follow a client-supplied URL, redirect, preview or partial file.
export async function bandcampAudio(t: RequestTrack) {
  const url = bandcampURL(t.artist, t.title);
  if (!url) return null;
  const page = await request(url);
  if (!page.ok || !page.headers.get("content-type")?.includes("text/html"))
    return null;
  let album = "";
  const doc = new HTMLRewriter()
    .on("[data-tralbum]", {
      element(el) {
        album = el.getAttribute("data-tralbum") || "";
      },
    })
    .transform(page);
  await doc.body?.pipeTo(new WritableStream());
  if (!album || album.length > 500000) return null;
  const data = JSON.parse(
    album
      .replaceAll("&quot;", '"')
      .replaceAll("&amp;", "&")
      .replaceAll("&#39;", "'"),
  );
  const items = data.trackinfo?.filter(
    (x: { title: string; duration: number }) =>
      x.title &&
      fold(x.title) === fold(t.title) &&
      Math.abs(x.duration * 1000 - t.duration) < 1600,
  );
  if (
    !data.artist ||
    fold(data.artist) !== fold(t.artist) ||
    items?.length !== 1
  )
    return null;
  const file = items[0].file?.["mp3-128"];
  if (!file) return null;
  const src = new URL(file);
  if (
    src.protocol !== "https:" ||
    src.username ||
    src.password ||
    src.port ||
    !/^t\d+\.bcbits\.com$/.test(src.hostname)
  )
    return null;
  return getAudio(src.href);
}

async function getAudio(url: string) {
  const r = await request(url, 14000);
  if (
    r.status !== 200 ||
    !/^audio\/(mpeg|mp3)/i.test(r.headers.get("content-type") || "")
  )
    return null;
  return bounded(r, 10_000_000);
}

// Internet Archive's search may include unofficial uploads. Require a
// matching creator, album track metadata and a public reuse licence.
export async function archiveAudio(t: RequestTrack) {
  const field = (x: string) => x.replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  const params = new URLSearchParams({
    q:
      'mediatype:audio AND creator:"' +
      field(t.artist) +
      '" AND title:"' +
      field(t.title) +
      '" AND licenseurl:*',
    output: "json",
    rows: "3",
    "fl[]": "identifier",
  });
  const catalog = await json<{ response: { docs: { identifier: string }[] } }>(
    "https://archive.org/advancedsearch.php?" + params,
  );
  for (const { identifier } of catalog?.response?.docs ?? []) {
    if (!/^[\w.-]{2,150}$/.test(identifier) || identifier === "..") continue;
    const record = await json<{
      metadata: { creator?: string; title?: string; licenseurl?: string };
      files: { name: string; length?: string; size?: string; title?: string }[];
    }>("https://archive.org/metadata/" + identifier);
    const m = record?.metadata;
    if (
      !m ||
      typeof m.creator !== "string" ||
      fold(m.creator) !== fold(t.artist) ||
      fold(m.title || "") !== fold(t.title) ||
      !/^https?:\/\/creativecommons\.org\/(publicdomain\/|licenses\/by(-sa)?\/)/.test(
        m.licenseurl ?? "",
      )
    )
      continue;
    const mp3 = record.files.filter(
      (f) =>
        /\.mp3$/i.test(f.name) &&
        !f.name.includes("/") &&
        (!f.title || fold(f.title) === fold(t.title)) &&
        Number(f.size) <= 10_000_000 &&
        Math.abs(Number(f.length) * 1000 - t.duration) < 1600,
    );
    if (!mp3.length) continue;
    const url =
      "https://archive.org/download/" +
      identifier +
      "/" +
      encodeURIComponent(mp3[0].name);
    const head = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      headers,
      signal: AbortSignal.timeout(4000),
    });
    const src = new URL(head.headers.get("location") || url, url);
    if (
      src.protocol === "https:" &&
      !src.username &&
      !src.password &&
      !src.port &&
      /(^|\.)archive\.org$/.test(src.hostname)
    )
      return getAudio(src.href);
  }
  return null;
}

function base64(data: Uint8Array) {
  // Encode whole groups of three so intermediate chunks contain no padding.
  const chunks = [];
  for (let i = 0; i < data.length; i += 24576)
    chunks.push(btoa(String.fromCharCode(...data.subarray(i, i + 24576))));
  return chunks.join("");
}

export async function analyze(t: RequestTrack, ai: Ai, reserve: () => boolean | Promise<boolean>) {
  const timed = await timedLyrics(t).catch(() => null);
  if (timed) return { ...timed, provider: "lrc" as const };
  if (t.duration > 600000 || t.lines.length < 4) return null;
  const data =
    (await bandcampAudio(t).catch(() => null)) ??
    (await archiveAudio(t).catch(() => null));
  if (!data || !data.length || !(await reserve())) return null;
  const lyric = t.lines.join(" ");
  const language = /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(lyric)
    ? "ja"
    : /[·çèò]|\b(amb|aquest|aquesta|però|teua|també|meva)\b/iu.test(lyric) &&
        /\b(amb|els|les|que|sóc|dels|però|una)\b/iu.test(lyric)
      ? "ca"
      : undefined;
  const transcript = await ai.run("@cf/openai/whisper-large-v3-turbo", {
    audio: base64(data),
    language,
    condition_on_previous_text: false,
    vad_filter: false,
  });
  const timing = fromAudio(t, transcript);
  return timing ? { ...timing, provider: "audio" as const } : null;
}

import { hasKanji } from "../src/readings";
import { providerHeaders as headers } from "./generated/site";
import { withWordSync } from "./lyricsfile";

// LRCLIB commonly separates the time and the verse with a space. Strip it
// at the provider boundary, including for clients still running an older UI.
// Kanji correction keys include the original line and its token positions,
// so the player trims those lines only when drawing them.
export function lrclibLrc(raw: string | null, lyricsfile?: unknown) {
  if (!raw) return raw;
  const clean = raw.replace(
    /^((?:\[\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?\])+)(.+)$/gm,
    (line, stamps: string, text: string) =>
      hasKanji(text) ? line : stamps + text.trim(),
  );
  return withWordSync(clean, lyricsfile);
}

// Only receive song metadata. No token, lyric draft or arbitrary URL is forwarded.
const norm = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{Z}]/gu, "");
const slug = (s: string) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(/\p{M}|['’]/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function bandcampURL(artist: string, title: string) {
  const name = slug(artist).replaceAll("-", ""),
    song = slug(title);
  return name &&
    name.length <= 63 &&
    song &&
    !/[^\p{Script=Latin}\s\d\p{P}]/u.test(artist + title)
    ? "https://" + name + ".bandcamp.com/track/" + song
    : null;
}
export async function bandcamp(
  artist: string,
  title: string,
  duration: number,
  report = (status: number) => {},
) {
  const url = bandcampURL(artist, title);
  if (!url) return null;
  const r = await fetch(url, {
    headers,
    redirect: "manual",
    signal: AbortSignal.timeout(4300),
  });
  report(r.status);
  if (!r.ok || !r.headers.get("content-type")?.includes("text/html"))
    return null;
  let metadata = "",
    raw = "";
  const parsed = new HTMLRewriter()
    .on('script[type="application/ld+json"]', {
      text(c) {
        if (metadata.length < 500000) metadata += c.text;
      },
    })
    .on("div.lyricsText", {
      text(c) {
        if (raw.length < 80000) raw += c.text;
      },
    })
    .on("div.lyricsText br", {
      element() {
        raw += "\n";
      },
    })
    .transform(r);
  await parsed.body?.pipeTo(new WritableStream());
  if (!raw.trim() || raw.length > 80000) return null;
  const data = JSON.parse(metadata);
  if (
    norm(data.name) !== norm(title) ||
    norm(data.byArtist.name) !== norm(artist)
  )
    return null;
  const span = data.duration?.match(/^PT?(?:(\d+)H)?(?:(\d+)M)?(\d+)S$/);
  if (
    span &&
    duration &&
    Math.abs(
      duration -
        ((Number(span[1] || 0) * 60 + Number(span[2] || 0)) * 60 +
          Number(span[3])) *
          1000,
    ) > 4500
  )
    return null;
  return {
    source: "Bandcamp",
    plain: raw
      .replace(/\r?\n\s*\n/g, "\n")
      .trim()
      .replace(
        /&(?:amp|lt|gt|quot|#39);/g,
        (m) =>
          ({
            "&amp;": "&",
            "&lt;": "<",
            "&gt;": ">",
            "&quot;": '"',
            "&#39;": "'",
          })[m] || m,
      ),
  };
}
async function ovh(
  artist: string,
  title: string,
  report: (status: number) => void,
) {
  if ([artist, title].some((v) => /^\.{1,2}$/.test(v))) return null;
  const r = await fetch(
    "https://api.lyrics.ovh/v1/" +
      encodeURIComponent(artist) +
      "/" +
      encodeURIComponent(title),
    { headers, redirect: "manual", signal: AbortSignal.timeout(5500) },
  );
  report(r.status);
  if (!r.ok) return null;
  const text = (await r.json<{ lyrics: string }>()).lyrics?.trim();
  return text && text.length < 80000
    ? { source: "Lyrics.ovh", plain: text }
    : null;
}
type BlogEntry = {
  title?: { $t: string };
  category?: { term: string }[];
  content?: { $t: string };
  link?: { rel: string; href: string }[];
};
type BlogFeed = { category?: BlogEntry["category"]; entry?: BlogEntry[] };
const catalogue = "https://noesuntimo.blogspot.com/feeds/posts/default";
let authors: { expires: number; names: Map<string, string> } | undefined;
async function feed(suffix: string, signal: AbortSignal) {
  const response = await fetch(catalogue + suffix, {
    headers,
    redirect: "manual",
    signal,
  });
  if (!response.ok) return;
  const data = await response.json<{ feed?: BlogFeed }>();
  return data.feed;
}

// Resolve a public artist label before requesting any entries. The blog never
// receives a user's search string, Spotify id, paste, or arbitrary URL.
export async function cancons(artist: string, title: string) {
  if (!/[\p{Script=Latin}]/u.test(artist) || !norm(title)) return null;
  const signal = AbortSignal.timeout(4500);
  if (!authors || authors.expires < Date.now()) {
    const index = await feed("?alt=json&max-results=0", signal);
    if (!index?.category?.length) return null;
    const names = new Map<string, string>();
    for (const { term } of index.category) {
      const key = norm(term);
      if (key && term.length <= 170) names.set(key, names.has(key) ? "" : term);
    }
    authors = { expires: Date.now() + 3600000, names };
  }
  const label = authors.names.get(norm(artist));
  if (!label) return null;
  const posts = await feed(
    "/-/" + encodeURIComponent(label) + "?alt=json&max-results=50",
    signal,
  );
  const matches = posts?.entry?.filter(
    (post) =>
      norm(post.title?.$t || "") === norm(title) &&
      post.category?.some((c) => c.term === label) &&
      post.link?.some(
        (l) =>
          l.rel === "alternate" &&
          /^https:\/\/noesuntimo\.blogspot\.com\/\d{4}\/\d{2}\/[^/]+\.html$/.test(
            l.href,
          ),
      ),
  );
  if (matches?.length !== 1) return null;
  const html = matches[0].content?.$t;
  if (!html || html.length > 120000) return null;
  let text = "";
  const doc = new HTMLRewriter()
    .on("body", {
      text(chunk) {
        text += chunk.text;
      },
    })
    .on("br, p, div", {
      element() {
        text += "\n";
      },
    })
    .on("script, style, iframe", {
      element(e) {
        e.remove();
      },
    })
    .transform(
      new Response(
        "<body>" + html.replace(/<br\s*\/?>[ \t]*\r?\n/gi, "<br>") + "</body>",
        { headers: { "content-type": "text/html;charset=utf-8" } },
      ),
    );
  await doc.body?.pipeTo(new WritableStream());
  const plain = text
    .replace(
      /&(?:amp|lt|gt|quot|nbsp|#39|#8217);/g,
      (m) =>
        ({
          "&amp;": "&",
          "&lt;": "<",
          "&gt;": ">",
          "&quot;": '"',
          "&nbsp;": " ",
          "&#39;": "'",
          "&#8217;": "’",
        })[m] || m,
    )
    .trim()
    .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n");
  if (
    plain.length > 80000 ||
    plain.split("\n").filter((l) => l.trim()).length < 3
  )
    return null;
  return { source: "Cançons i lletres", plain };
}

export async function alternatives(req: Request) {
  const body = await req.json<{
    artist: string;
    title: string;
    duration: number;
  }>();
  const title = String(body.title || "")
      .trim()
      .slice(0, 170),
    artist = String(body.artist || "")
      .trim()
      .slice(0, 170);
  if (!title || !artist) return Response.json(null);
  const duration = Number(body.duration) || 0;
  const stats = [0, 0];
  const sources = [
    cancons(artist, title),
    bandcamp(artist, title, duration, (status) => (stats[0] = status)),
    ovh(artist, title, (status) => (stats[1] = status)),
  ];
  const match = await Promise.any(
    sources.map(async (job) => {
      const hit = await job;
      if (!hit) throw new Error("missing");
      return hit;
    }),
  ).catch(() => null);
  return Response.json(
    match
      ? {
          ...match,
          id: match.source + ":" + title,
          artist,
          title,
          album: "",
          duration,
        }
      : null,
    { headers: { "X-Provider-Status": stats.join(",") } },
  );
}

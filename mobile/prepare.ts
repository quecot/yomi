import { build as buildDesktop, embeddedDictionary } from "../scripts/build";
import { englishDictionary, englishNotices } from "./scripts/english";
import sharp from "sharp";
import { mkdir, unlink } from "node:fs/promises";

// Build the UI and the Worker from the same trusted custom domain. Never
// derive the OAuth callback or the origin check from an incoming Host header.
const local = Bun.file("wrangler.jsonc");
const config = Bun.JSONC.parse(
  await (await local.exists() ? local : Bun.file("wrangler.example.jsonc")).text(),
);
const host = config.routes?.find((r: { custom_domain?: boolean }) => r.custom_domain)?.pattern;
if (typeof host !== "string" || !/^[a-z0-9.-]+$/.test(host) ||
    new URL("https://" + host).hostname !== host)
  throw new Error("Set a custom domain in mobile/wrangler.jsonc.");
const origin = "https://" + host;
await mkdir("generated", { recursive: true });
await Bun.write(
  "generated/site.ts",
  `// Generated from the Wrangler route by prepare.ts.\nexport const origin = ${JSON.stringify(origin)};\nexport const providerHeaders = { "User-Agent": "Yomi/1.0 (" + origin + ")" };\n`,
);
await mkdir("public", { recursive: true });
await Bun.write("public/LICENSE.txt", Bun.file("../LICENSE"));
if (!(await Bun.file("../dist/THIRD_PARTY_NOTICES.txt").exists()))
  await buildDesktop();
const icon = Buffer.from(await Bun.file("icon.svg").text());
for (const size of [180, 192, 512])
  await sharp(icon)
    .resize(size, size)
    .png()
    .toFile("public/icon-" + size + ".png");
const bundle = await Bun.build({
  entrypoints: ["./src/reading-worker.ts"],
  plugins: [embeddedDictionary],
  target: "browser",
  format: "iife",
  minify: true,
});
if (!bundle.success) throw new AggregateError(bundle.logs);
const file = bundle.outputs[0];
const filename = "kana-" + file.hash + ".js";
await Bun.write("public/" + filename, file);
const english = await Bun.build({
  entrypoints: ["./src/english-worker.ts"],
  plugins: [englishDictionary],
  target: "browser",
  format: "iife",
  minify: true,
});
if (!english.success) throw new AggregateError(english.logs);
const phonetics = "kana-en-" + english.outputs[0].hash + ".js";
await Bun.write("public/" + phonetics, english.outputs[0]);
// Astro copies public/ verbatim. Exclude stale generated English bundles.
for await (const name of new Bun.Glob("kana-en-*.js").scan("public"))
  if (name !== phonetics && /^kana-en-[a-z0-9]+\.js$/.test(name))
    await unlink("public/" + name);
await Bun.write(
  "public/THIRD_PARTY_NOTICES.txt",
  (await Bun.file("../dist/THIRD_PARTY_NOTICES.txt").text()) +
    (await englishNotices()),
);
await Bun.write(
  "public/manifest.webmanifest",
  JSON.stringify({
    name: "Yomi · Letras",
    short_name: "Yomi",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#111315",
    background_color: "#111315",
    lang: "es",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
      purpose: "any maskable",
    })),
  }),
);
const app = await Bun.build({
  entrypoints: ["./src/app.ts"],
  target: "browser",
  format: "iife",
  minify: true,
  define: {
    KANA_URL: JSON.stringify("/" + filename),
    ENGLISH_URL: JSON.stringify("/" + phonetics),
  },
});
if (!app.success) throw new AggregateError(app.logs);
await Bun.write("public/app.js", app.outputs[0]);
const hash = new Bun.CryptoHasher("sha256");
hash.update(origin);
hash.update(await app.outputs[0].arrayBuffer());
for (const path of [
  "worker.ts",
  "src/sync.ts",
  "src/timing.ts",
  "sources.ts",
  "alignment.ts",
  "references.ts",
  "commands.ts",
  "tempo.ts",
  "style.css",
  "sw.js",
  "src/Layout.astro",
  "src/pages/index.astro",
  "src/Sleeve.astro",
  "public/manifest.webmanifest",
])
  hash.update(await Bun.file(path).arrayBuffer());
const version = hash.digest("hex").slice(0, 16);
await Bun.write("public/version.json", JSON.stringify({ version }));
await Bun.write(
  "public/sw.js",
  "/* " + version + " */\n" + (await Bun.file("sw.js").text()),
);
await Bun.write("public/style.css", Bun.file("style.css"));

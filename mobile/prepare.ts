import { build as buildDesktop, embeddedDictionary } from "../scripts/build";
import { englishDictionary, englishNotices } from "./scripts/english";
import { cast } from "./src/passengers/catalogue";
import { translations } from "./src/locales/catalog";
import { privacyKeys } from "./src/privacy-content";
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
// Optional public contact page for this installation. Never use a private email
// or a deployment secret as the fallback for a self-hosted copy.
const privacyContact = config.vars?.PRIVACY_CONTACT ?? "";
if (privacyContact) {
  const url = new URL(privacyContact);
  if (url.protocol !== "https:" || url.username || url.password)
    throw new Error("PRIVACY_CONTACT must be a public HTTPS link.");
}
// A private installation can start a fresh collection without erasing the old
// one. Leave this unset on existing installations to keep their passports.
const passportEdition = config.vars?.PASSPORT_EDITION ?? 0;
if (!Number.isSafeInteger(passportEdition) || passportEdition < 0)
  throw new Error("PASSPORT_EDITION must be a non-negative integer.");
await mkdir("generated", { recursive: true });
// The Worker validates the same catalogue as the player, without importing
// the canvas artwork into the server bundle.
const looks = Object.fromEntries(cast.map(p => [p.id, p.variants.length]));
await Bun.write("generated/roster.ts", `export const roster = ${JSON.stringify(looks)} as const;\n`);
await Bun.write(
  "generated/site.ts",
  `// Generated from the Wrangler route by prepare.ts.
export const origin = ${JSON.stringify(origin)};
export const passportEdition: number = ${passportEdition};
export const privacyContact: string = ${JSON.stringify(privacyContact)};
export const providerHeaders = { "User-Agent": "Yomi/1.0 (" + origin + ")" };
`,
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
    name: "Yomi",
    short_name: "Yomi",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#111315",
    background_color: "#111315",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
      purpose: "any maskable",
    })),
  }),
);
// Public pages share the same locale selection without exposing the player.
const accessKeys = ["Yomi · Letras", "Contraseña", "Contraseña incorrecta", "Entrar",
  "Sin conexión", "Reintentar", "Cerrar", ...privacyKeys] as const;
const accessStrings = Object.fromEntries(Object.entries(translations).map(([code, values]) =>
  [code, Object.fromEntries(accessKeys.map(key => [key, values[key]]))]));
const access = await Bun.build({
  entrypoints: ["./src/access.ts"],
  target: "browser",
  format: "iife",
  minify: true,
  define: { ACCESS_STRINGS: JSON.stringify(accessStrings) },
});
if (!access.success) throw new AggregateError(access.logs);
const accessScript = await access.outputs[0].text();
await Bun.write("public/access.js", accessScript);
// Only load the illustrations when opted in. The module's hash also
// changes app.js so existing Home Screen installations get the prompt.
const effects = await Bun.build({
  entrypoints: ["./src/word-effects/index.ts"],
  target: "browser",
  format: "esm",
  minify: true,
});
if (!effects.success) throw new AggregateError(effects.logs);
const illustrations = "word-effects-" + effects.outputs[0].hash + ".js";
await Bun.write("public/" + illustrations, effects.outputs[0]);
for await (const name of new Bun.Glob("word-effects-*.js").scan("public"))
  if (name !== illustrations && /^word-effects-[a-z0-9]+\.js$/.test(name))
    await unlink("public/" + name);
const app = await Bun.build({
  entrypoints: ["./src/app.ts"],
  external: ["/" + illustrations],
  target: "browser",
  format: "iife",
  minify: true,
  define: {
    KANA_URL: JSON.stringify("/" + filename),
    ENGLISH_URL: JSON.stringify("/" + phonetics),
    WORD_EFFECTS_URL: JSON.stringify("/" + illustrations),
  },
});
if (!app.success) throw new AggregateError(app.logs);
await Bun.write("public/app.js", app.outputs[0]);
const hash = new Bun.CryptoHasher("sha256");
hash.update(await Bun.file("generated/site.ts").arrayBuffer());
hash.update(accessScript);
hash.update(await app.outputs[0].arrayBuffer());
for (const path of [
  "worker.ts",
  "profile-lifetime.ts",
  "train-session.ts",
  "src/sync.ts",
  "src/reading-state.ts",
  "passport-ledger.ts",
  "src/passport-state.ts",
  "src/timing.ts",
  "sources.ts",
  "lyricsfile.ts",
  "alignment.ts",
  "references.ts",
  "commands.ts",
  "tempo.ts",
  "style.css",
  "desktop.css",
  "passport.css",
  "install.css",
  "privacy.css",
  "sw.js",
  "src/Layout.astro",
  "src/pages/index.astro",
  "src/pages/login.astro",
  "src/pages/privacy.astro",
  "src/Privacy.astro",
  "src/PrivacyLink.astro",
  "src/privacy-content.ts",
  "src/Sleeve.astro",
  "src/TicketIcon.astro",
  "src/Install.astro",
  "public/manifest.webmanifest",
])
  hash.update(await Bun.file(path).arrayBuffer());
const version = hash.digest("hex").slice(0, 16);
await Bun.write("public/version.json", JSON.stringify({ version }));
await Bun.write(
  "public/sw.js",
  "/* " + version + " */\nconst accessScript=" + JSON.stringify(accessScript) +
    ";\n" + (await Bun.file("sw.js").text()),
);
const styles = await Promise.all(["style.css", "desktop.css", "passport.css", "install.css", "privacy.css"].map(path => Bun.file(path).text()));
await Bun.write("public/style.css", styles.join("\n"));

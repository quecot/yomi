import { expect, test } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { unzipSync } from "fflate";

const packageScript = resolve(import.meta.dir, "../scripts/package.ts");
const rootNodeModules = resolve(import.meta.dir, "../node_modules");

test("package script bundles only the extension, notices, and README", () => {
  const dir = mkdtempSync(join(tmpdir(), "yomi-package-"));
  try {
    const scriptsDir = join(dir, "scripts");
    const distDir = join(dir, "dist");
    const mobileDir = join(dir, "mobile/dist");
    mkdirSync(scriptsDir, { recursive: true });
    mkdirSync(distDir, { recursive: true });
    mkdirSync(mobileDir, { recursive: true });
    symlinkSync(rootNodeModules, join(dir, "node_modules"), "dir");
    const source = readFileSync(packageScript, "utf8");
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({ name: "yomi-test", version: "9.9.9" }),
    );
    writeFileSync(
      join(scriptsDir, "build.ts"),
      `export const root = ${JSON.stringify(dir)};\n`,
    );
    writeFileSync(join(scriptsDir, "package.ts"), source);
    writeFileSync(join(distDir, "spotify-furigana.js"), "console.log('ext');");
    writeFileSync(join(distDir, "THIRD_PARTY_NOTICES.txt"), "MIT License");
    writeFileSync(join(mobileDir, "app.js"), "secret pwa bundle");
    writeFileSync(join(mobileDir, "index.html"), "<html>pwa</html>");

    const run = Bun.spawnSync(["bun", join(scriptsDir, "package.ts")], {
      cwd: dir,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(run.exitCode).toBe(0);

    const zipBytes = readFileSync(
      join(dir, "releases/yomi-spicetify-9.9.9.zip"),
    );
    const entries = unzipSync(zipBytes);
    expect(Object.keys(entries).sort()).toEqual([
      "README.txt",
      "spotify-furigana-NOTICES.txt",
      "spotify-furigana.js",
    ]);
    expect(new TextDecoder().decode(entries["spotify-furigana.js"])).toBe(
      "console.log('ext');",
    );
    expect(
      new TextDecoder().decode(entries["spotify-furigana-NOTICES.txt"]),
    ).toBe("MIT License");
    const shaFile = readFileSync(
      join(dir, "releases/yomi-spicetify-9.9.9.zip.sha256"),
      "utf8",
    );
    const digest = new Bun.CryptoHasher("sha256")
      .update(zipBytes)
      .digest("hex");
    expect(shaFile).toBe(`${digest}  yomi-spicetify-9.9.9.zip\n`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

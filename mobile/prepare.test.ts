import { expect, test } from "bun:test";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pruneStaleEnglishBundles, syncLicense } from "./prepare";

const prepareScript = resolve(import.meta.dir, "prepare.ts");

function runPrepareWithConfig(config: object) {
  const dir = mkdtempSync(join(tmpdir(), "yomi-prepare-"));
  try {
    writeFileSync(join(dir, "wrangler.jsonc"), JSON.stringify(config));
    return Bun.spawnSync(["bun", prepareScript], {
      cwd: dir,
      stdout: "pipe",
      stderr: "pipe",
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("prepare rejects missing or invalid custom domains", () => {
  for (const routes of [
    [],
    [{ pattern: "HTTPS://yomi.example.com", custom_domain: true }],
    [{ pattern: "yomi.example.com/sub", custom_domain: true }],
    [{ pattern: "bad_host.example.com", custom_domain: true }],
  ]) {
    const res = runPrepareWithConfig({ routes });
    expect(res.exitCode).not.toBe(0);
    expect(res.stderr.toString()).toContain("Set a custom domain");
  }
});

test("prepare rejects non-HTTPS or credentialed PRIVACY_CONTACT links", () => {
  for (const contact of [
    "http://example.com/privacy",
    "https://user:pass@example.com/privacy",
    "https://user@example.com/privacy",
  ]) {
    const res = runPrepareWithConfig({
      routes: [{ pattern: "yomi.example.com", custom_domain: true }],
      vars: { PRIVACY_CONTACT: contact },
    });
    expect(res.exitCode).not.toBe(0);
    expect(res.stderr.toString()).toContain("PRIVACY_CONTACT");
  }
});

test("prepare rejects negative or non-integer PASSPORT_EDITION values", () => {
  for (const edition of [-1, 1.5, "1"]) {
    const res = runPrepareWithConfig({
      routes: [{ pattern: "yomi.example.com", custom_domain: true }],
      vars: { PASSPORT_EDITION: edition },
    });
    expect(res.exitCode).not.toBe(0);
    expect(res.stderr.toString()).toContain("PASSPORT_EDITION");
  }
});

test("pruneStaleEnglishBundles removes only stale hashed bundles and syncLicense copies root LICENSE", async () => {
  const pubDir = mkdtempSync(join(tmpdir(), "yomi-prepare-pub-"));
  try {
    writeFileSync(join(pubDir, "kana-en-deadbeef.js"), "stale");
    writeFileSync(join(pubDir, "kana-en-01234567.js"), "current");
    writeFileSync(join(pubDir, "word-effects-1234.js"), "unrelated");
    writeFileSync(join(pubDir, "kana-en-not-a-hash.js"), "keep");

    await pruneStaleEnglishBundles(pubDir, "kana-en-01234567.js");
    expect(readdirSync(pubDir).sort()).toEqual([
      "kana-en-01234567.js",
      "kana-en-not-a-hash.js",
      "word-effects-1234.js",
    ]);

    const licenseSrc = resolve(import.meta.dir, "../LICENSE");
    await syncLicense(licenseSrc, pubDir);
    expect(existsSync(join(pubDir, "LICENSE.txt"))).toBe(true);
    expect(readFileSync(join(pubDir, "LICENSE.txt"), "utf8")).toBe(
      readFileSync(licenseSrc, "utf8"),
    );
  } finally {
    rmSync(pubDir, { recursive: true, force: true });
  }
});

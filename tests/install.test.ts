import { expect, test } from "bun:test";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const installScript = resolve(import.meta.dir, "../scripts/install.ts");
const hasSpotify = existsSync("/Applications/Spotify.app/Contents/Resources");

function createInstallSandbox(initialConfig: string, failApply = false) {
  const dir = mkdtempSync(join(tmpdir(), "yomi-install-"));
  const scriptsDir = join(dir, "scripts");
  const distDir = join(dir, "dist");
  const binDir = join(dir, "bin");
  const configDir = join(dir, "config");
  const extensionsDir = join(configDir, "Extensions");
  const configPath = join(configDir, "config-xpui.ini");
  const logPath = join(dir, "spicetify.log");

  mkdirSync(scriptsDir, { recursive: true });
  mkdirSync(distDir, { recursive: true });
  mkdirSync(binDir, { recursive: true });
  mkdirSync(extensionsDir, { recursive: true });

  writeFileSync(
    join(scriptsDir, "install.ts"),
    readFileSync(installScript, "utf8"),
  );
  writeFileSync(
    join(scriptsDir, "build.ts"),
    `import { writeFileSync } from "node:fs";
import { join } from "node:path";
export const root = ${JSON.stringify(dir)};
export async function build() {
  writeFileSync(join(root, "dist/spotify-furigana.js"), "console.log('installed');");
  writeFileSync(join(root, "dist/THIRD_PARTY_NOTICES.txt"), "MIT");
}
`,
  );
  writeFileSync(configPath, initialConfig);

  const fakeSpicetify = `#!/usr/bin/env bash
set -euo pipefail
echo "$*" >> ${JSON.stringify(logPath)}
if [[ "\${1:-}" == "-c" ]]; then
  echo ${JSON.stringify(configPath)}
  exit 0
fi
if [[ "\${1:-}" == "apply" && ${JSON.stringify(failApply)} == "true" ]]; then
  echo "apply failed" >&2
  exit 1
fi
echo "ok: $*"
`;
  const spicetifyPath = join(binDir, "spicetify");
  writeFileSync(spicetifyPath, fakeSpicetify);
  chmodSync(spicetifyPath, 0o755);

  const run = (args: string[] = []) =>
    Bun.spawnSync(["bun", join(scriptsDir, "install.ts"), ...args], {
      cwd: dir,
      env: {
        ...process.env,
        HOME: dir,
        PATH: `${binDir}:${process.env.PATH ?? ""}`,
      },
      stdout: "pipe",
      stderr: "pipe",
    });

  const log = () =>
    existsSync(logPath)
      ? readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean)
      : [];

  return {
    dir,
    configPath,
    extensionsDir,
    run,
    log,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

test.skipIf(!hasSpotify)(
  "install preserves an existing .before-furigana backup",
  () => {
    const box = createInstallSandbox(
      "[Setting]\nversion = 1.2.3\nextensions = other.js\n",
    );
    try {
      const backup = `${box.configPath}.before-furigana`;
      writeFileSync(backup, "original backup sentinel");
      const result = box.run();
      expect(result.exitCode).toBe(0);
      expect(readFileSync(backup, "utf8")).toBe("original backup sentinel");
      expect(box.log().some((line) => line === "backup")).toBe(false);
      expect(
        readFileSync(join(box.extensionsDir, "spotify-furigana.js"), "utf8"),
      ).toBe("console.log('installed');");
    } finally {
      box.cleanup();
    }
  },
);

test.skipIf(!hasSpotify)(
  "install runs spicetify backup only when config has no version",
  () => {
    const withoutVersion = createInstallSandbox(
      "[Setting]\nextensions = other.js\n",
    );
    const withVersion = createInstallSandbox(
      "[Setting]\nversion = 1.2.3\nextensions = other.js\n",
    );
    try {
      expect(withoutVersion.run().exitCode).toBe(0);
      expect(withoutVersion.log()).toContain("backup");
      expect(withVersion.run().exitCode).toBe(0);
      expect(withVersion.log()).not.toContain("backup");
    } finally {
      withoutVersion.cleanup();
      withVersion.cleanup();
    }
  },
);

test("uninstall runs spicetify apply before removing extension files", () => {
  const box = createInstallSandbox(
    "[Setting]\nversion = 1.2.3\nextensions = spotify-furigana.js\n",
    true,
  );
  try {
    const ext = join(box.extensionsDir, "spotify-furigana.js");
    const notices = join(box.extensionsDir, "spotify-furigana-NOTICES.txt");
    writeFileSync(ext, "installed extension");
    writeFileSync(notices, "MIT");
    const result = box.run(["--remove"]);
    expect(result.exitCode).not.toBe(0);
    expect(box.log()).toContain("apply");
    expect(existsSync(ext)).toBe(true);
    expect(existsSync(notices)).toBe(true);
  } finally {
    box.cleanup();
  }
});

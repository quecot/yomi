import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.CI) {
  process.exit(0);
}

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));

if (!existsSync(join(rootDir, ".git"))) {
  process.exit(0);
}

const binName = process.platform === "win32" ? "lefthook.cmd" : "lefthook";
const lefthookBin = join(rootDir, "node_modules", ".bin", binName);

if (!existsSync(lefthookBin)) {
  process.exit(0);
}

const result = spawnSync(lefthookBin, ["install"], {
  cwd: rootDir,
  stdio: "inherit",
});

if (result.error) {
  const code = result.error.code;
  if (
    code === "EPERM" ||
    code === "EROFS" ||
    code === "ENOENT" ||
    code === "EACCES"
  ) {
    process.exit(0);
  }
  console.warn(`Skipping git hook installation: ${result.error.message}`);
  process.exit(0);
}

if (result.status !== 0) {
  console.warn(
    "Skipping git hook installation: lefthook install exited non-zero.",
  );
  process.exit(0);
}

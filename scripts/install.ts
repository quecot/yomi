import { constants } from "node:fs";
import { copyFile, mkdir, readFile, rm, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { root, build } from "./build";

const filename = "spotify-furigana.js";
const removing = process.argv.includes("--remove");

async function command(args: string[]): Promise<string> {
  const child = Bun.spawn(args, { stdout: "pipe", stderr: "inherit" });
  const output = await new Response(child.stdout).text();
  if ((await child.exited) !== 0) throw new Error(`Failed: ${args.join(" ")}`);
  return output.trim();
}

if (!Bun.which("spicetify"))
  throw new Error("Install Spicetify first: brew install spicetify-cli");
const configPath = await command(["spicetify", "-c"]);
const configDir = dirname(configPath);
let config: string;
try {
  config = await readFile(configPath, "utf8");
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "ENOENT" || removing)
    throw error;
  console.log(
    await command([
      "spicetify",
      "config",
      "spotify_path",
      "/Applications/Spotify.app/Contents/Resources",
      "home_config",
      "0",
      "experimental_features",
      "0",
    ]),
  );
  config = await readFile(configPath, "utf8");
}
const destination = join(configDir, "Extensions", filename);

if (removing) {
  console.log(
    await command(["spicetify", "config", "extensions", `${filename}-`]),
  );
  console.log(await command(["spicetify", "apply"]));
  await rm(destination, { force: true });
  await rm(join(configDir, "Extensions/spotify-furigana-NOTICES.txt"), {
    force: true,
  });
  console.log(
    "Removed Spotify Furigana. Other extensions and preferences are preserved.",
  );
} else {
  await access("/Applications/Spotify.app/Contents/Resources");
  await build();
  await mkdir(join(configDir, "Extensions"), { recursive: true });
  const backup = `${configPath}.before-furigana`;
  try {
    await copyFile(configPath, backup, constants.COPYFILE_EXCL);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  console.log(
    await command([
      "spicetify",
      "config",
      "spotify_path",
      "/Applications/Spotify.app/Contents/Resources",
    ]),
  );
  if (!/^version\s*=\s*\S+/m.test(config))
    console.log(await command(["spicetify", "backup"]));
  await copyFile(join(root, "dist", filename), destination);
  await copyFile(
    join(root, "dist/THIRD_PARTY_NOTICES.txt"),
    join(configDir, "Extensions/spotify-furigana-NOTICES.txt"),
  );
  const existing =
    /^extensions\s*=\s*(.*)$/m.exec(config)?.[1]?.trim().split("|") ?? [];
  if (!existing.includes(filename))
    console.log(await command(["spicetify", "config", "extensions", filename]));
  console.log(await command(["spicetify", "apply"]));
  console.log(
    `Installed ${destination}\nOpen Spotify's main lyrics page. Furigana is enabled by default; toggle it in your profile menu.`,
  );
}

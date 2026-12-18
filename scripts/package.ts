import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { strToU8, zipSync } from "fflate";
import { version } from "../package.json";
import { root } from "./build";

// Only the self-contained extension can be shared as a prebuilt binary.
// The PWA build is bound to the owner's domain and must stay local.
const extension = "spotify-furigana.js";
const notices = "spotify-furigana-NOTICES.txt";
const instructions = `Yomi for Spotify on macOS · ${version}

Install Spicetify and make sure it has a backup of your original Spotify app.
https://spicetify.app/docs/getting-started

Run "spicetify -c" to find the folder containing config-xpui.ini.
Copy ${extension} and ${notices} into its Extensions folder.
Run these two commands in Terminal. Spotify will restart.

    spicetify config extensions ${extension}
    spicetify apply

Open Japanese lyrics and toggle Furigana in your profile menu.
To remove the extension, run the two commands below, then delete the copies.

    spicetify config extensions ${extension}-
    spicetify apply
`;

const archive = zipSync({
  [extension]: await Bun.file(join(root, "dist", extension)).bytes(),
  [notices]: await Bun.file(join(root, "dist", "THIRD_PARTY_NOTICES.txt")).bytes(),
  "README.txt": strToU8(instructions),
}, { level: 6, mtime: new Date(2000, 0, 1) });

const output = join(root, "releases");
const name = `yomi-spicetify-${version}.zip`;
await mkdir(output, { recursive: true });
await Bun.write(join(output, name), archive);
const digest = new Bun.CryptoHasher("sha256").update(archive).digest("hex");
await Bun.write(join(output, name + ".sha256"), `${digest}  ${name}\n`);
console.log(`Packaged releases/${name} and its SHA-256 checksum.`);

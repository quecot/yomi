import { mkdir, readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { BunPlugin } from "bun";
import { version } from "../package.json";

export const root = resolve(import.meta.dir, "..");
export const embeddedDictionary: BunPlugin = {
  name: "embedded-ipadic",
  setup(build) {
    build.onResolve({ filter: /^embedded:dictionary$/ }, () => ({
      path: "dictionary",
      namespace: "ipadic",
    }));
    build.onLoad({ filter: /.*/, namespace: "ipadic" }, async () => {
      const directory = join(root, "node_modules/kuromoji/dict");
      const files: Record<string, string> = {};
      for (const name of (await readdir(directory)).sort()) {
        if (name.endsWith(".dat.gz"))
          files[name.replace(".dat.gz", "")] = (
            await readFile(join(directory, name))
          ).toString("base64");
      }
      if (Object.keys(files).length !== 12)
        throw new Error("Expected the complete 12-file IPADIC dictionary");
      return {
        contents: `export default ${JSON.stringify(files)};`,
        loader: "js",
      };
    });
  },
};

export async function build(): Promise<void> {
  await mkdir(join(root, "dist"), { recursive: true });
  const result = await Bun.build({
    entrypoints: [join(root, "src/extension.ts")],
    outdir: join(root, "dist"),
    naming: "spotify-furigana.js",
    format: "iife",
    target: "browser",
    minify: true,
    plugins: [embeddedDictionary],
  });
  if (!result.success) throw new AggregateError(result.logs, "Build failed");
  const license = await readFile(join(root, "LICENSE"), "utf8");
  const licenses = [
    ["Kuromoji (Apache-2.0)", "kuromoji/LICENSE-2.0.txt"],
    ["IPADIC dictionary notice", "kuromoji/NOTICE.md"],
    ["doublearray (MIT)", "doublearray/LICENSE.txt"],
    ["fflate (MIT)", "fflate/LICENSE"],
  ];
  const notices: string[] = [];
  for (const [title, file] of licenses)
    notices.push(
      `${title}\n${"=".repeat(title!.length)}\n${await readFile(join(root, "node_modules", file!), "utf8")}`,
    );
  const notice = notices.join("\n\n");
  await Bun.write(join(root, "dist/THIRD_PARTY_NOTICES.txt"), notice);
  const output = result.outputs[0]!;
  await Bun.write(
    output.path,
    `/*! Spotify Furigana ${version}\n${license}\n${notice.replaceAll("*/", "* /")}\n*/\n${await output.text()}`,
  );
  console.log(
    `Built dist/spotify-furigana.js (${(Bun.file(output.path).size / 1024 / 1024).toFixed(1)} MiB, dictionary included)`,
  );
}

if (import.meta.main) await build();

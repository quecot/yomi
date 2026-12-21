import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { BunPlugin } from "bun";

const root = resolve(import.meta.dir, "..");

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

export async function japaneseNotices(): Promise<string> {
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
  return notices.join("\n\n");
}

import type { BunPlugin } from "bun";

export async function englishNotices() {
  const license = await Bun.file(
    new URL("license", import.meta.resolve("cmu-pronouncing-dictionary")),
  ).text();
  return `\n\ncmu-pronouncing-dictionary (ISC)
================================
${license.trim()}

CMU Pronouncing Dictionary
==========================
Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
   The contents of this file are deemed to be source code.

2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in
   the documentation and/or other materials provided with the
   distribution.

This work was supported in part by funding from the Defense Advanced
Research Projects Agency, the Office of Naval Research and the National
Science Foundation of the United States of America, and by member
companies of the Carnegie Mellon Sphinx Speech Consortium. We acknowledge
the contributions of many volunteers to the expansion and improvement of
this dictionary.

THIS SOFTWARE IS PROVIDED BY CARNEGIE MELLON UNIVERSITY \`\`AS IS'' AND
ANY EXPRESSED OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO,
THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL CARNEGIE MELLON UNIVERSITY
NOR ITS EMPLOYEES BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
`;
}

// Split by three-letter prefix. WebKit only has to materialize ~4,600
// short pages, not an object with 135,000 individual string properties.
// Each stress-marked phoneme occupies one ASCII character. All lookups
// are local, and Bun tests can use the original dictionary unmodified.
export const englishDictionary: BunPlugin = {
  name: "compact-cmudict",
  setup(build) {
    build.onLoad(
      { filter: /\/cmu-pronouncing-dictionary\/index\.js$/ },
      async () => {
        const { dictionary } = await import("cmu-pronouncing-dictionary");
        const alphabet =
          "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-?+!*/()";
        const symbols = new Map<string, string>();
        const pages: Record<string, string> = Object.create(null);
        for (const [word, transcription] of Object.entries(dictionary)) {
          // The default pronunciation is the entry without a variant suffix.
          if (!/^[a-z']+$/.test(word)) continue;
          const key = word.slice(0, 3);
          let encoded = "";
          for (const phone of transcription
            .split(" #")[0]
            .trim()
            .split(/\s+/)) {
            if (!symbols.has(phone)) {
              const symbol = alphabet[symbols.size];
              if (!symbol) throw Error("Unknown CMUdict phoneme inventory");
              symbols.set(phone, symbol);
            }
            encoded += symbols.get(phone);
          }
          pages[key] =
            (pages[key] || ",") + word.slice(3) + ":" + encoded + ",";
        }
        const decode = Object.fromEntries([...symbols].map(([p, s]) => [s, p]));
        return {
          loader: "js",
          contents: `
          const pages = ${JSON.stringify(pages)};
          const phones = ${JSON.stringify(decode)};
          export const dictionary = new Proxy(Object.create(null), {
            get(_, word) {
              if (typeof word !== "string") return;
              const page = pages[word.slice(0, 3)];
              if (!page) return;
              const needle = "," + word.slice(3) + ":";
              const index = page.indexOf(needle);
              if (index < 0) return;
              const start = index + needle.length;
              const codes = page.slice(start, page.indexOf(",", start));
              return Array.from(codes, code => phones[code]).join(" ");
            }
          });
        `,
        };
      },
    );
  },
};

import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  checkSource,
  isAllowedComment,
  scanAstro,
  scanCss,
} from "../scripts/check-comments.mjs";

const checkerPath = resolve(import.meta.dir, "../scripts/check-comments.mjs");

function withTempGitRepo(run: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), "yomi-check-comments-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    execFileSync("git", ["config", "user.email", "test@example.com"], {
      cwd: dir,
    });
    execFileSync("git", ["config", "user.name", "Test"], { cwd: dir });
    run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("isAllowedComment", () => {
  test("allows documented directives", () => {
    expect(isAllowedComment('/// <reference types="bun" />', ".ts")).toBe(true);
    expect(isAllowedComment('/// <reference path="./env.d.ts" />', ".ts")).toBe(
      true,
    );
    expect(
      isAllowedComment("// @ts-expect-error legacy browser API", ".ts"),
    ).toBe(true);
    expect(
      isAllowedComment(
        "// eslint-disable-next-line no-console -- CLI output",
        ".ts",
      ),
    ).toBe(true);
    expect(
      isAllowedComment(
        "// oxlint-disable-next-line no-explicit-any -- fixture cast",
        ".ts",
      ),
    ).toBe(true);
    expect(
      isAllowedComment(
        "// bun-lint-disable-next-line no-empty -- intentional swallow",
        ".ts",
      ),
    ).toBe(true);
    expect(
      isAllowedComment(
        "/* eslint-disable no-console -- intentional logging */",
        ".ts",
      ),
    ).toBe(true);
    expect(isAllowedComment("/* eslint-enable no-console */", ".ts")).toBe(
      true,
    );
    expect(isAllowedComment("/* eslint-enable */", ".ts")).toBe(true);
    expect(isAllowedComment("/** @type {string} */", ".js")).toBe(true);
    expect(isAllowedComment("/** @type {string} */", "foo.js")).toBe(true);
    expect(isAllowedComment("/** @type {{ a: { b: number } }} */", ".js")).toBe(
      true,
    );
    expect(
      isAllowedComment("/** @type {Record<string, number>} */", ".mjs"),
    ).toBe(true);
    expect(isAllowedComment("// prettier-ignore", ".ts")).toBe(true);
    expect(isAllowedComment("// oxfmt-ignore", ".ts")).toBe(true);
    expect(isAllowedComment("// bun-fmt-ignore", ".ts")).toBe(true);
    expect(isAllowedComment("/* @vite-ignore */", ".ts")).toBe(true);
    expect(isAllowedComment("/* #__PURE__ */", ".ts")).toBe(true);
  });

  test("rejects bypasses, prose, missing reasons, and @type in TypeScript", () => {
    expect(
      isAllowedComment("// eslint-disable-next-line -- foo -- bar", ".ts"),
    ).toBe(false);
    expect(
      isAllowedComment("// eslint-disable-next-line --foo -- bar", ".ts"),
    ).toBe(false);
    expect(
      isAllowedComment(
        "// eslint-disable-next-line this is prose -- reason",
        ".ts",
      ),
    ).toBe(false);
    expect(isAllowedComment("/* eslint-disable -- foo -- bar */", ".ts")).toBe(
      false,
    );
    expect(isAllowedComment("/* eslint-disable --foo -- bar */", ".ts")).toBe(
      false,
    );
    expect(
      isAllowedComment("/* eslint-disable this is prose -- reason */", ".ts"),
    ).toBe(false);
    expect(isAllowedComment("/* eslint-enable some prose here */", ".ts")).toBe(
      false,
    );
    expect(
      isAllowedComment("/* eslint-enable no-console -- prose */", ".ts"),
    ).toBe(false);
    expect(isAllowedComment("/** foo @type {string} */", ".js")).toBe(false);
    expect(isAllowedComment("/** @type {string} extra */", ".js")).toBe(false);
    expect(
      isAllowedComment("/** @type {string} extra prose { ignored } */", ".js"),
    ).toBe(false);
    expect(isAllowedComment("/** @type {string} */", ".ts")).toBe(false);
    expect(isAllowedComment("// prettier-ignore -- reason", ".ts")).toBe(false);
    expect(isAllowedComment("// prettier-ignore prose", ".ts")).toBe(false);
    expect(isAllowedComment("// @ts-expect-error", ".ts")).toBe(false);
    expect(isAllowedComment("// @ts-expect-error   ", ".ts")).toBe(false);
    expect(
      isAllowedComment("// eslint-disable-next-line no-console", ".ts"),
    ).toBe(false);
    expect(
      isAllowedComment("// eslint-disable-next-line no-console --   ", ".ts"),
    ).toBe(false);
    expect(isAllowedComment("/* eslint-disable no-console */", ".ts")).toBe(
      false,
    );
    expect(isAllowedComment("// normal comment", ".ts")).toBe(false);
  });
});

describe("scanner lexer edge cases", () => {
  test("ignores comment-like tokens inside strings, templates, regexes, and division", () => {
    const source = [
      'const a = "video/*";',
      'const b = "image/*";',
      'const c = "//";',
      "const d = `${a}//${b}`;",
      "const e = obj.default / 2;",
      "const f = /<script[^>]*><\\/script>/gi;",
      "const g = 10 / 2 / 5;",
    ].join("\n");
    expect(checkSource(source, "sample.ts")).toEqual([]);
  });

  test("handles script tags inside template literals vs JSON script tags in Astro", () => {
    const astro = [
      "---",
      "const tpl = `<script>const x = 1;</script>`;",
      "---",
      '<script type="application/json; charset=utf-8">{"url":"https://example.com//a"}</script>',
      "<style>",
      "  .bg { background: url(https://example.com/a.png); }",
      "</style>",
    ].join("\n");
    expect(checkSource(astro, "page.astro")).toEqual([]);
  });

  test("detects HTML, frontmatter, and style comments in Astro files", () => {
    const astro = [
      "---",
      "// bad frontmatter",
      "const ok = 1;",
      "---",
      "<!-- bad html -->",
      "<style>/* bad css */ .a { color: red; }</style>",
    ].join("\n");
    const found = scanAstro(astro);
    expect(found.map((item) => item.text)).toEqual([
      "// bad frontmatter",
      "<!-- bad html -->",
      "/* bad css */",
    ]);
    expect(checkSource(astro, "page.astro")).toHaveLength(3);
  });

  test("detects JSX expression comments, dashes inside frontmatter templates, and dynamic script tags", () => {
    expect(
      scanAstro("<div>{/* jsx comment */}</div>").map((item) => item.text),
    ).toEqual(["/* jsx comment */"]);
    expect(
      scanAstro("<div>{\n  // jsx line\n  name\n}</div>").map(
        (item) => item.text,
      ),
    ).toEqual(["// jsx line"]);
    expect(
      scanAstro(
        "---\nconst s = `\n---\n`;\n// after dashes\n---\n<div></div>",
      ).map((item) => item.text),
    ).toEqual(["// after dashes"]);
    expect(
      checkSource(
        'const h = `<script type="${t}">// hidden</script>`;',
        "sample.ts",
      ).map((item) => item.text),
    ).toEqual(["// hidden"]);
  });

  test("ignores URLs in CSS while flagging block comments", () => {
    expect(
      scanCss(".a { background: url(https://example.com/x.png); }"),
    ).toEqual([]);
    expect(
      scanCss('.a { background: url("https://example.com/*x*/"); }'),
    ).toEqual([]);
    expect(scanCss("/* bad */ .a { color: red; }")).toEqual([
      { text: "/* bad */", line: 1, col: 1 },
    ]);
  });
});

describe("check-comments CLI", () => {
  test("reads staged index blobs instead of working tree in --staged mode", () => {
    withTempGitRepo((dir) => {
      const file = join(dir, "index.ts");
      writeFileSync(file, "export const x = 1;\n");
      execFileSync("git", ["add", "index.ts"], { cwd: dir });
      writeFileSync(file, "// unstaged comment\nexport const x = 1;\n");
      const out = execFileSync("bun", [checkerPath, "--staged"], {
        cwd: dir,
        encoding: "utf8",
      });
      expect(out).toContain("0 disallowed comments");

      writeFileSync(file, "// staged bad comment\nexport const x = 1;\n");
      execFileSync("git", ["add", "index.ts"], { cwd: dir });
      writeFileSync(file, "export const x = 1;\n");
      const res = Bun.spawnSync(["bun", checkerPath, "--staged"], {
        cwd: dir,
        stdout: "pipe",
        stderr: "pipe",
      });
      expect(res.exitCode).toBe(1);
      expect(res.stderr.toString()).toContain("staged bad comment");
    });
  });

  test("skips deleted tracked files without throwing ENOENT", () => {
    withTempGitRepo((dir) => {
      const keep = join(dir, "keep.ts");
      const gone = join(dir, "gone.ts");
      writeFileSync(keep, "export const ok = true;\n");
      writeFileSync(gone, "export const removed = true;\n");
      execFileSync("git", ["add", "keep.ts", "gone.ts"], { cwd: dir });
      execFileSync("git", ["commit", "-qm", "initial"], { cwd: dir });
      unlinkSync(gone);
      const out = execFileSync("bun", [checkerPath], {
        cwd: dir,
        encoding: "utf8",
      });
      expect(out).toContain("Checked 1 files: 0 disallowed comments.");
    });
  });
});

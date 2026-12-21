# Contributing to Yomi

Thanks for contributing. Keep pull requests small, focused, and easy to review.

## Workflow

- **One focused change per PR.** Avoid mixing refactors, formatting sweeps, and feature changes.
- **Discuss open decisions first.** Open an issue before starting work on new product behavior, layout changes, or large architectural shifts.
- **Write clear PR descriptions.** Summarize what changed and why in concise English. Attach before/after screenshots for UI or visual changes.

## Tooling and Environment

- **Bun 1.5.0** is pinned via `packageManager` in the root `package.json`, with **Node.js 24** used for Wrangler and profile integration tests.
- Install dependencies in both packages:

```sh
bun install --frozen-lockfile
cd mobile && bun install --frozen-lockfile
```

- Running `bun install` activates **Lefthook** pre-commit hooks (`bun fmt`, `bun run lint:code`, and `bun scripts/check-comments.mjs --staged`).
- Before opening or merging a PR, run the full check suite from the repository root (with `mobile/wrangler.jsonc` created from `mobile/wrangler.example.jsonc` if needed):

```sh
bun run release:check
```

## No Code Comments Policy

Code comments are disallowed in `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`, `.css`, and `.astro` files, enforced by `bun run lint:comments` (`scripts/check-comments.mjs`). Express intent through clear names, types, tests, and documentation instead.

Only these directive forms are permitted:

- Triple-slash type references: `/// <reference ... />`
- TypeScript suppression with a mandatory reason: `// @ts-expect-error <reason>`
- Single-line lint disable with rule name(s) and mandatory reason: `// oxlint-disable-next-line <rule> -- <reason>` (also `eslint-` or `bun-lint-`)
- Block lint disable with rule name(s) and mandatory reason: `/* oxlint-disable <rule> -- <reason> */` (also `eslint-` or `bun-lint-`)
- Block lint enable with optional rule names only: `/* oxlint-enable [rule, ...] */` (also `eslint-` or `bun-lint-`)
- JSDoc `@type` annotations in `.js`, `.mjs`, and `.cjs` files only: `/** @type {Type} */`
- Formatter ignore directives (bare only): `// prettier-ignore`, `// oxfmt-ignore`, or `// bun-fmt-ignore`
- Bundler directives: `/* @vite-ignore */` and `/* #__PURE__ */`

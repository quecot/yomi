# Agent Guide for Yomi

## Repository Layout

Self-hosted Astro + Cloudflare Worker + Durable Object PWA for Spotify lyrics with furigana, katakana, seasonal trains, and word effects:

- **`worker.ts`**: Worker HTTP/WebSocket routes, auth/sessions, and Durable Object (`Player`).
- **`prepare.ts`**: Build-time config, Japanese/English dictionary & asset packaging, `public/LICENSE.txt`, and `public/THIRD_PARTY_NOTICES.txt`.
- **`src/`**: Frontend UI, Japanese reading/dictionary workers (`src/readings.ts`, `src/dictionary.ts`), lyric/word timing, seasonal trains, passengers, and word effects.
- **`scripts/`**: Dictionary build plugins (`scripts/japanese.ts`, `scripts/english.ts`), guardrails (`scripts/check-comments.mjs`, `scripts/install-hooks.mjs`), local timing benchmarks, and `scripts/test-profiles.mjs`.
- **`*.test.ts`, `tests/`, `test-helpers/`**: Unit and UI test suites.
- **`docs/`**: Release checklist (`docs/RELEASING.md`) and demo media.

## Commands (Bun 1.5.0)

- `bun run build` — `bun prepare.ts && ASTRO_TELEMETRY_DISABLED=1 astro build`
- `bun run typecheck` — `wrangler types && bun check --no-script && bun check --no-script -p tsconfig.worker.json`
- `bun test` — unit and UI test suites
- `bun run test:profiles` — local two-profile SQLite/Worker test (run after `bun run build`)
- `bun run lint` — `bun run lint:comments && bun run lint:code`
- `bun run lint:comments` — runs `scripts/check-comments.mjs`
- `bun run format` / `bun run format:check` — `bun fmt --no-script`
- `bun run check` — build, typecheck, test, lint, and format:check
- `bun run release:check` — `check`, `test:profiles`, and `wrangler deploy --dry-run`

Always pass `--no-script` when invoking `bun check`, `bun lint`, or `bun fmt` inside `package.json` scripts.

## Guardrails and Rules

- **No code comments.** Enforced on `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`, `.css`, and `.astro` files by `scripts/check-comments.mjs`. See `CONTRIBUTING.md` for the exact allowed directive forms. Do not add comments to `scripts/check-comments.mjs` or `scripts/install-hooks.mjs`.
- **Never commit lyrics or private config.** Do not commit `wrangler.jsonc`, `.env*`, `.dev.vars*`, `*.jsonl`, benchmark corpora, real account data, or deployment hostnames.
- **Do not run `wrangler deploy`** unless explicitly asked.

# Agent Guide for Yomi

## Repository Layout

- **Root (`src/`, `scripts/`, `tests/`)**: macOS Spotify Spicetify desktop extension.
  - `src/readings.ts` and `src/dictionary.ts` are shared with the mobile web app.
  - `src/spotify-adapter.ts` and `src/miniplayer-adapter.ts` isolate Spotify desktop webpack module IDs and CSS selectors.
- **`mobile/`**: Self-hosted Astro + Cloudflare Worker + Durable Object PWA.
  - `mobile/worker.ts`: Worker HTTP/WebSocket routes, auth/sessions, and Durable Object (`Player`).
  - `mobile/prepare.ts`: Build-time config, dictionary/asset packaging, and `THIRD_PARTY_NOTICES.txt`.
  - `mobile/src/`: Frontend UI, lyric/word timing, seasonal trains, passengers, and word effects.
  - `mobile/scripts/`: Local timing benchmarks and `test-profiles.mjs` integration suite.
- **`docs/`**: Desktop extension guide (`docs/desktop.md`), release checklist (`docs/RELEASING.md`), and demo media.

## Commands (Bun 1.5.0)

From the repository root:

- `bun run typecheck` — `bun check --no-script`
- `bun run test` — `bun test ./tests`
- `bun run build` — builds `dist/spotify-furigana.js` and notices
- `bun run verify:bundle` — offline verification of the desktop bundle
- `bun run lint` — `bun run lint:comments && bun run lint:code`
- `bun run lint:comments` — runs `scripts/check-comments.mjs`
- `bun run format` / `bun run format:check` — `bun fmt --no-script`
- `bun run check` — typecheck, test, build, verify:bundle, lint, and format:check
- `bun run release:check` — root `check` plus `mobile/` release verification

From `mobile/`:

- `bun run build` — `bun prepare.ts && astro build`
- `bun run check` — `wrangler types && bun check --no-script && bun check --no-script -p tsconfig.worker.json`
- `bun test` — mobile unit tests
- `bun run test:profiles` — local two-profile SQLite/Worker test (run after `bun run build`)
- `bun run release:check` — build, check, test, test:profiles, and `wrangler deploy --dry-run`

Always pass `--no-script` when invoking `bun check`, `bun lint`, or `bun fmt` inside `package.json` scripts.

## Guardrails and Rules

- **No code comments.** Enforced on `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`, `.css`, and `.astro` files by `scripts/check-comments.mjs`. See `CONTRIBUTING.md` for the exact allowed directive forms. Do not add comments to `scripts/check-comments.mjs` or `scripts/install-hooks.mjs`.
- **Never commit lyrics or private config.** Do not commit `mobile/wrangler.jsonc`, `.env*`, `.dev.vars*`, `*.jsonl`, benchmark corpora, real account data, or deployment hostnames.
- **Keep shared modules compatible.** Changes to `src/readings.ts` or `src/dictionary.ts` affect both the desktop extension and `mobile/`.
- **Do not run `wrangler deploy` or modify live Spotify installations** unless explicitly asked.

# Preparing a Yomi release

Yomi is in private preview. The commands below run locally. They do not publish a tag, deploy a Worker or modify Spotify.

## Check a fresh checkout

Use Bun and Node.js. The initial build used Bun 1.3.14 and Node.js 24. From the repository root, run the following.

```sh
bun install --frozen-lockfile
(cd mobile && bun install --frozen-lockfile)
test -f mobile/wrangler.jsonc || cp mobile/wrangler.example.jsonc mobile/wrangler.jsonc
bun run release:check
```

The placeholder domain is sufficient for checks. The command checks both TypeScript targets, runs the desktop and mobile tests, verifies the production extension with network access blocked, builds the Astro app and runs a Wrangler dry run. Wrangler may briefly bind a local port to generate Worker types.

## Build a candidate

1. Choose the desktop version in the root `package.json`. The extension banner and archive name use the same value.
2. Run `bun run release:pack`. It rebuilds the extension, runs the offline verifier and writes the ZIP and SHA-256 checksum under `releases/`.
3. From that directory, run `shasum -a 256 -c yomi-spicetify-<version>.zip.sha256` with the version substituted. Check the ZIP for `spotify-furigana.js`, `spotify-furigana-NOTICES.txt` and `README.txt`.
4. Distribute the web app as source. Its compiled files contain the configured hostname. Each owner should follow the [private setup guide](../mobile/README.md) and set a separate Worker password.

## Before publishing

- [ ] Record the commit, supported Spotify and Spicetify versions, and any migration or reauthorization steps. Keep the previous build available.
- [ ] On macOS, test a Japanese song in the main lyrics view and miniplayer. Check highlighting, seek, toggle, restart and removal with another extension enabled.
- [ ] On an installed iPhone PWA, test the three views on a wrapped verse. Check that tapping a reading seeks and an empty space only switches views. Pause, skip, resume and test the reload prompt.
- [ ] Save a manual lyric and an instrumental flag on one device. Confirm both reach another signed-in device. Test a track with no matching lyric.
- [ ] Review the data sent to lyric, timing and audio providers. Confirm the intended use and redistribution rights for music, artwork, lyrics, branding and dependencies. Decide on a project license before a public release.
- [ ] Check the staged files and archives for secrets, personal domains, real account data, local Wrangler state and private recordings. Keep all of these out of the release.
- [ ] Once approved, tag the verified commit, attach the ZIP and checksum, and link the setup guides. Review repository visibility separately.

## Demo assets

| Asset | Format | Use |
| --- | --- | --- |
| [Sing along in Japanese](media/yomi.mp4) | 22 s · 1080 × 1350 · 30 fps | Portrait launch clip |
| [Four seasons](media/four-seasons.mp4) | 18 s · 1440 × 1080 · 30 fps | Landscape follow-up |
| [Cover](media/yomi.jpg) | 2000 × 1000 | Repository and social card |
| [Lyrics](media/lyrics.jpg) · [Plain](media/plain.jpg) · [Scenery](media/scene.jpg) | 1000 × 2174 each | Same moment in all three views |
| [Animated panorama](media/seasonal-train.webp) | 900 × 368 | Silent loop for the README |

Both MP4s include original stereo music. The demo track, **風の切符** by **Yomi Express**, is fictional. The footage shows the app with simulated playback and uses Yomi’s own landscape renderer. Keep the private instance and its credentials out of any post.

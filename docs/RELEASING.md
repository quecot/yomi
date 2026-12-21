# Preparing a Yomi release

The commands below run locally. They do not publish a tag, deploy a Worker or modify Spotify.

## Check a fresh checkout

Use Bun 1.5.0 and Node.js 24. From the repository root, run the following.

```sh
bun install --frozen-lockfile
(cd mobile && bun install --frozen-lockfile)
test -f mobile/wrangler.jsonc || cp mobile/wrangler.example.jsonc mobile/wrangler.jsonc
bun run release:check
```

The placeholder domain is sufficient for checks. `bun run release:check` runs typechecking, unit tests, the production extension build and offline bundle verifier, comment and code linting, formatting checks, the Astro build, `test:profiles`, and a Wrangler dry run. Wrangler may briefly bind a local port to generate Worker types.

## Build a candidate

1. Choose the desktop version in the root `package.json`. The extension banner and archive name use the same value.
2. Run `bun run release:pack`. It rebuilds the extension, runs the offline verifier and writes the ZIP and SHA-256 checksum under `releases/`.
3. From that directory, run `shasum -a 256 -c yomi-spicetify-<version>.zip.sha256` with the version substituted. Check the ZIP for `spotify-furigana.js`, `spotify-furigana-NOTICES.txt` and `README.txt`.
4. Distribute the web app as source. Its compiled files contain the configured hostname. Each owner should follow the [self-hosting guide](../mobile/README.md#set-up-a-self-hosted-instance) and set a separate Worker password.

## Before publishing

- [ ] Record the commit, supported Spotify and Spicetify versions, and any migration or reauthorization steps. Keep the previous build available.
- [ ] On macOS, test a Japanese song in the main lyrics view and miniplayer. Check highlighting, seek, toggle, restart and removal with another extension enabled.
- [ ] On an installed iPhone PWA, test the three views on a wrapped verse. Check that tapping a reading seeks and an empty space only switches views. Pause, skip, resume and test the reload prompt.
- [ ] Save a manual lyric and an instrumental flag on one device. Confirm both reach another signed-in device. Test a track with no matching lyric.
- [ ] Review the data sent to lyric, timing and audio providers. Confirm the intended use and redistribution rights for music, artwork, lyrics, branding and dependencies. Check that both builds include the [MIT license](../LICENSE) and the third-party notices.
- [ ] Check the staged files and archives for secrets, private deployment hostnames, real account data, local Wrangler state, timing datasets and private recordings. The public portfolio link in Credits is intentional.
- [ ] Once approved, tag the verified commit, attach the ZIP and checksum, and link the setup guides. Review repository visibility separately.

## Demo assets

| Asset                                                                                 | Format                                  | Use                                                          |
| ------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| [Sing along with kana](media/yomi.mp4)                                                | 24 s · 1080 × 1350 · 30 fps             | Portrait launch clip with vocals                             |
| [Spring Express](media/spring-express.mp3) · [Timed lyrics](media/spring-express.lrc) | 26.376 s · 48 kHz stereo · Enhanced LRC | Full demo song with 9 lines and 29 vocal cues                |
| [Katakana](media/katakana.jpg)                                                        | 1920 × 490                              | English, Spanish and Catalan chorus cards                    |
| [Four seasons](media/four-seasons.mp4)                                                | 18 s · 1440 × 1080 · 30 fps             | Landscape follow-up                                          |
| [Cover](media/yomi.jpg)                                                               | 2000 × 1000                             | Repository and social card                                   |
| [Lyrics](media/lyrics.jpg) · [Plain](media/plain.jpg) · [Scenery](media/scene.jpg)    | 1000 × 2174 each                        | Same moment in all three views                               |
| [Animated panorama](media/seasonal-train.webp)                                        | 900 × 368                               | Silent loop for the README                                   |
| [Lyric effects](media/lyric-effects.webp) · [Still](media/lyric-effects-still.webp)   | 1120 × 312                              | Three illustrated readings with a reduced-motion alternative |
| [First ticket](media/first-ticket.webp)                                               | 1600 × 510                              | The spring chick and a sample ticket for _Spring Express_    |

The illustrated readings use Yomi’s artwork for 星, 夢 and 音楽. The passenger and ticket are a sample composition with a fictional journey. Use demo data for new passport images.

_Spring Express_ uses original lyrics, with vocals and music generated by Google Lyria 4. The LRC timings were set by ear against the full MP3. The portrait video skips the first 2.376 seconds of the intro. Subtract that offset if you edit the film against the LRC. _Four seasons_ has its own instrumental score.

The phone footage uses simulated playback in the iOS Simulator. The chorus cards use Yomi’s landscape renderer and the readings for each language separately. The web app currently supports katakana for English, Spanish and Catalan. Within Japanese verses it recognizes English words. Keep the private instance and its credentials out of any post.

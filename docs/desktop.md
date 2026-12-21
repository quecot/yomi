# Yomi for Spotify on Mac

Yomi adds hiragana readings above kanji in Spotify’s lyrics page, expanded Now Playing view and miniplayer. It runs as a Spicetify extension and works independently of the [phone app](../mobile/README.md).

## Install

Start with the official Spotify app at `/Applications/Spotify.app`. Open it and sign in once so it creates its preferences. Install [Bun](https://bun.sh/) and [Homebrew](https://brew.sh/), then run these commands from the repository root.

```sh
brew install spicetify-cli
bun install --frozen-lockfile
bun run install:spotify
```

**Spotify restarts during installation.** The installer builds the extension, sets the macOS path, creates a Spicetify backup if needed and takes a one-time snapshot of `config-xpui.ini`. It copies the bundle and notices into Spicetify’s Extensions directory, enables the extension once and keeps other customizations.

## Read along

- Open Japanese lyrics and look for **Furigana** in the profile menu. It’s on by default. Switching it off restores the original text in both windows.
- In the miniplayer, click **Lyrics** to switch between artwork and Spotify’s own lyrics component. **Open Spotify** brings the main app forward. The miniplayer remembers your choice.
- The embedded dictionary loads on the first Japanese lyric. Original lyrics remain visible while it loads. Conversion stays on the Mac. Spotify supplies the lyrics and handles playback, highlighting, seeking and scrolling.

Artist-specific pronunciations and unusual names can differ from the dictionary. Unknown readings stay unmarked. When the converter cannot separate kanji from the kana around them, it places one reading over the word.

## After an update

If the menu disappears, quit Spotify completely with **⌘Q**, reopen it and check again. To reapply an existing setup, run `spicetify apply`.

After Spotify installs a fresh, unmodified version, check [Spicetify compatibility](https://github.com/spicetify/cli/releases) before rebuilding the backup.

```sh
brew upgrade spicetify-cli
spicetify backup apply
```

If Spicetify warns that it cannot back up modified files, keep the original backup. Follow the [Spicetify setup and recovery guide](https://spicetify.app/docs/getting-started) before trying again. Re-run `bun run install:spotify` after updating the extension source.

The first supported combination was Spotify 1.3.3.264 and Spicetify 2.45.3 on macOS. Spotify can change its markup or private React modules. Those integrations live in [spotify-adapter.ts](../src/spotify-adapter.ts) and [miniplayer-adapter.ts](../src/miniplayer-adapter.ts).

### Maintainer notes: Spotify 1.3.3 and 1.3.9 internals

- **Miniplayer webpack modules**: The adapter wraps `PiPMiniPlayer` lazily via module IDs `"79395"` (1.3.3) and `"70280"` (1.3.9), verifying that the module source contains `"PiPMiniPlayer"` before intercepting.
- **Native lyrics runtime**: Checks whether module `43913` contains `"--lyrics-color-active"` to distinguish the modern (1.3.9) runtime from legacy (1.3.3). Shared React is module `62515`; lyrics component, player hook, and scroll context use `43913`/`80715`/`71949` (modern) or `23048`/`53703`/`15825` (legacy).
- **Main window focus service (`FocusMainWindowAPI`)**: Reuses Spotify's internal window focus service via modules `14856` (hook `.N`) and `3074` (token `.n`) in modern builds, or `87183` and `4046` in legacy builds. Falls back to `mainWindow.focus()` when unavailable.
- **Class-name assumptions**: Both `spotify-adapter.ts` and `miniplayer-adapter.ts` match hashed CSS module class names for the lyrics root, sidebar exclusion, cinema/expanded Now Playing container, individual lines, and miniplayer chrome across 1.3.3 (e.g., `.bqldaBkacR41KxR2Z0jY`, `.rzOQhNuCNTsDR8rE8ss1`, `._3s1DGSMxRHUVPuxgkoss`) and 1.3.9 (e.g., `.bm5I7yGVN8NXt6vH9eiC`, `.MFEBmMwUCW5Qmg8VwGim`, `.tUO1WBVA3vpkKoCsTCU_`). Legacy semantic selectors (`.lyrics-lyrics-container`, `.lyrics-lyrics-contentContainer`, `.lyrics-lyricsContent-lyric`, `.lyrics-lyricsContent-text`) remain included.

## Remove

Run `bun run remove:spotify` to disable and remove this extension only. To roll back **all** Spicetify customizations, run `spicetify restore`.

## Verify a build

```sh
bun run typecheck
bun run test
bun run build
bun run verify:bundle
```

The verifier loads `dist/spotify-furigana.js` with network APIs blocked, checks real readings, toggles the extension and checks cleanup. The DOM fixtures cover repeated rendering, text reuse, playback handlers and miniplayer integration. See [release checks](RELEASING.md) for the live playback checks.

## Licenses

The bundle includes [Kuromoji](https://github.com/takuyaa/kuromoji.js) (Apache 2.0), IPADIC notices, doublearray (MIT) and fflate (MIT). Their full texts are embedded in the JavaScript and written to `dist/THIRD_PARTY_NOTICES.txt`. The installer copies the notices alongside the extension.

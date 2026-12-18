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

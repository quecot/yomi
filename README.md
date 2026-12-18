[![Yomi — Furigana for Spotify. A miniature train circles a vinyl record beside two iPhones showing Japanese lyrics and a sunset over Mount Fuji.](docs/media/yomi.jpg)](docs/media/yomi.mp4)

# Yomi

I built Yomi to sing along to Japanese songs without looking up kanji halfway through a verse. It follows what’s playing on Spotify and puts small hiragana readings above the words. In 食べる, for example, only 食 needs the reading た.

**[Watch the 22-second demo ↗](docs/media/yomi.mp4)** · [Four seasons in 18 seconds](docs/media/four-seasons.mp4) · [Set up the PWA](mobile/README.md) · [Install on Mac](docs/desktop.md)

## One song, three views

Tap beside the words to cycle from **lyrics over the landscape** to **lyrics only** to **just the train**. Tap the scenery to bring the lyrics back at the current verse.

<p align="center">
  <a href="docs/media/lyrics.jpg"><img src="docs/media/lyrics.jpg" width="32%" alt="Japanese lyrics with furigana over a faint spring landscape"></a>
  <a href="docs/media/plain.jpg"><img src="docs/media/plain.jpg" width="32%" alt="The same verse on a plain dark background"></a>
  <a href="docs/media/scene.jpg"><img src="docs/media/scene.jpg" width="32%" alt="The spring train, with the lyrics hidden and playback still at 1:01"></a>
</p>

- **Tap a word or its reading** to jump to that verse. On a wrapped verse, the empty space at the end of each line still switches views.
- **Hold a kanji** to fix a reading when the singer pronounces it differently. Optional katakana covers English, Spanish and Catalan, including English inside Japanese lines.
- **Bring your own lyrics.** Paste text, a timestamped transcript or an LRC file. Yomi can find matching timings, estimate missing lines or let you mark each verse as you listen.
- **Follow the beat.** Three dots breathe through long breaks. When the lyrics include word timings, the highlight moves through the verse.

## When the lyrics say spring

[![An animated train passes cherry blossoms, a summer lake, autumn leaves and snow. Watch the full film.](docs/media/seasonal-train.webp)](docs/media/four-seasons.mp4)

Cherry blossoms appear. When the lyrics move on to 夏, the view turns to summer. You can also pick a season for a track. The sky follows the time of day, and the train slows when you pause and picks up speed when you press play.

## Two ways to use Yomi

| | [Phone and tablet](mobile/README.md) | [Spotify for Mac](docs/desktop.md) |
| --- | --- | --- |
| Where it runs | A private, installable web app on Cloudflare | A Spicetify extension inside Spotify |
| Where lyrics come from | Your library, LRCLIB and other lyric sources | Spotify’s existing lyrics and miniplayer |
| What you need | A Spotify developer app and your own Worker | Spotify, Homebrew and Spicetify |
| Readings | On the device, with manual corrections | On the Mac, with an embedded dictionary |

Both use [Kuromoji](https://github.com/takuyaa/kuromoji.js) and IPADIC. You can use the phone app with the Mac switched off. Playback stays in Spotify.

## Before you install

Yomi is a personal project in private preview. Each web deployment has **one shared library and one Spotify connection**. Keep its password private. Readings and automatic timings can be wrong, especially for names and live recordings.

The films use original lyrics, artwork and instrumental music. The phone footage comes from the iOS Simulator with simulated playback. The app interface is in Spanish.

[Build and release checklist](docs/RELEASING.md) · [Desktop dependency notices](docs/desktop.md#licenses) · [Web app data and licenses](mobile/README.md#data-and-licenses)

Yomi is independent of Spotify.

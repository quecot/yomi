# Yomi on your phone

Yomi is a single-user web app. It follows your Spotify account across devices, so you can play music on a speaker and read the lyrics on your phone. The phone app works independently of the [Mac extension](../docs/desktop.md).

Each deployment has one password, one library and one Spotify connection. Anyone with the password can read saved lyrics and control playback. Give each listener a separate deployment.

## Set up a private instance

You’ll need Bun, Node.js, a Cloudflare account with a domain, Workers, Durable Objects and Workers AI, and an app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard). The interface is in Spanish.

1. From the repository root, install both sets of dependencies. The web app shares the dictionary and reading code with the extension.

   ```sh
   bun install --frozen-lockfile
   cd mobile
   bun install --frozen-lockfile
   test -f wrangler.jsonc || cp wrangler.example.jsonc wrangler.jsonc
   ```

2. In `mobile/wrangler.jsonc`, set a unique Worker `name` and replace `yomi.example.com` with your hostname. Use a bare domain like `music.example.org`, without a protocol or path. The build uses this hostname for the Spotify callback, origin checks and the app’s connection to the Worker. Git ignores this local file.

3. Enable the Web API for your Spotify app. Register the exact redirect URI, for example `https://music.example.org/callback`. Yomi uses [authorization code with PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow). It only needs your public Client ID.

4. From `mobile/`, sign in to the target Cloudflare account, build and deploy.

   ```sh
   bunx wrangler login
   bunx wrangler whoami
   bun run deploy
   bunx wrangler secret put PASSWORD
   ```

   At the prompt, enter a unique random password of at least 16 characters. A new deployment returns HTTP 503 until the secret is set. Keep the password out of the source and command history. Changing it invalidates existing sessions.

5. Open your domain, sign in and tap **Conectar Spotify**. Paste the Client ID and authorize playback access. On iPhone, open the site in Safari and choose **Share → Add to Home Screen**. If authorization finishes in Safari, return to the installed app.

The requested scopes are `user-read-currently-playing` and `user-modify-playback-state`. [Spotify playback controls](https://developer.spotify.com/documentation/web-api/reference/start-a-users-playback) require Premium and an available playback device. The app needs an internet connection.

## While listening

| Gesture | Result |
| --- | --- |
| Tap empty space between verses or beside any line | Cycle through lyrics with scenery, plain lyrics and the full train scene. Tap the scene to return to the current verse. |
| Tap a word or the reading above it | Seek to the start of that timed verse. |
| Hold a kanji | Edit the reading on this device. |
| Scroll, then tap **Volver al verso** | Read ahead, then resume following playback. |
| Tap or drag the progress bar | Preview the time and seek on release. |
| Pull the controls down or tap the bottom edge | Hide or restore the player controls. |
| Open the header arrow | Find the library, search, bookmark, reading toggle and settings. |

The default view shows lyrics over a dim landscape. Yomi remembers plain lyrics on this device. The full scene lasts until you tap it or the song changes. It leaves your saved lyrics and instrumental flag untouched.

In **Ajustes → Estación**, choose a season for the current song or return to automatic detection. With automatic detection, the title and lyrics can set the season. A timed lyric that names several seasons can change the scene as you sing. The local date supplies the fallback.

## Lyrics and timing

- **Save a song.** Use the bookmark to keep the displayed version. To add missing lyrics, paste text or a timestamped YouTube transcript, or import a TXT or LRC file. **Guardar y usar** links the lyrics to the current recording. **Biblioteca** keeps previous versions.
- **Fix the timing.** Your timestamps take priority. For untimed text, Yomi looks for matching recordings and estimates missing cues. **Aproximada** marks estimates. For a manual pass, choose **Ajustes → Sincronizar letra → Marcar versos al escuchar**, tap **Marcar ahora** at each entrance, then apply and save.
- **Mark instrumental tracks.** **Marcar como «Sin letra»** saves the choice for that recording across devices. You can reverse it later.
- **Read along.** The **あ** control toggles furigana. The first Japanese song loads the bundled dictionary, about 23 MiB, into a worker on your device. Enable **Katakana para otros idiomas** for Spanish, Catalan and English. Unusual pronunciations may need correction.

## Data and licenses

- **Spotify** supplies playback state and receives controls. One Cloudflare Durable Object stores the shared authorization, saved lyrics, timing data and track preferences. It shares playback updates over WebSockets while Yomi is open. Local playback clocks fill the gaps between Spotify requests.
- **On your device**, Yomi stores reading corrections, display preferences and timing offsets. Signing out clears this device’s session. Disconnecting Spotify removes the shared connection and keeps the library.
- **Lyric lookup** starts with your linked version. The Worker can send track metadata to [LRCLIB](https://lrclib.net/docs), Lyrics.ovh, Bandcamp and Cançons i lletres. ReccoBeats can receive the track ID for a tempo lookup.
- **Timing lookup** compares lines with published timings from LRCLIB and KuGou. When needed, the Worker can look for a matching public recording on Bandcamp or Internet Archive and submit that reference to [Whisper on Workers AI](https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/). It never records your microphone or captures Spotify audio. The alignment queue temporarily holds lyric text. Yomi caches timings and a fingerprint, and discards reference audio and transcripts.
- **Usage limits** cap audio alignment at 10 minutes per track and 60 minutes per UTC day per deployment. Published timings remain available when this cap is reached. Check [Workers AI usage](https://developers.cloudflare.com/workers-ai/platform/pricing/) for your account.
- **Notices** ship in `dist/THIRD_PARTY_NOTICES.txt`, including Kuromoji, IPADIC, doublearray, fflate and the CMU Pronouncing Dictionary. Use lyrics and recordings you have permission to use.

## Updates

Run `bun run deploy` from `mobile/` with the same Worker name and configuration. The app checks for updates when you return and offers to reload. You can keep the Home Screen icon. For local verification and a dry run, see the [release checklist](../docs/RELEASING.md).

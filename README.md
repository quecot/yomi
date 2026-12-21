[![Yomi · Sing along with kana. A tiny train circles a record beside two phones showing lyrics and a sunset over Mount Fuji.](docs/media/yomi.jpg)](#one-chorus-in-four-languages)

# Yomi

I kept pausing Spotify to look up kanji. Yomi puts the reading (_furigana_) above the words so I can sing <ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>歌<rt>うた</rt></ruby>おう (“let’s sing together”) without missing the next line.

Yomi is a **PWA you can host yourself**. Play music on your speakers and follow the lyrics on your phone or computer.

[Self-host Yomi](#set-up-a-self-hosted-instance) · [Playback controls](#while-listening) · [Lyrics and timing](#lyrics-and-timing) · [WaniKani](#furigana-with-wanikani) · [Contributing](CONTRIBUTING.md)

## One chorus in four languages

**Sound on** · [Spring Express](docs/media/yomi.mp4) (24 seconds)

https://github.com/user-attachments/assets/d872ad41-bd4a-4d54-903e-5807a6120de7

For Japanese speakers learning other languages, I did it the other way round. Yomi adds katakana to English, Spanish and Catalan lyrics, even to “Sing with me” inside a Japanese verse.

![Sing with me, Canta conmigo and Canta amb mi, with katakana above each word.](docs/media/katakana.jpg)

Hold a kanji to save the singer’s pronunciation for that song. Your corrections, [lyrics](#lyrics-and-timing) and timing adjustments sync across devices.

## Word by word

Tap a line to hear it again. Yomi highlights words and syllables as you sing. If a song only has line timings, Yomi estimates word starts where the rhythm is clear and highlights the whole line elsewhere.

Turn on **Settings → Lyric effects** and a star might skate past when you sing 星. Choose **Some** for 100 handpicked words or **All** for all 500.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/lyric-effects-still.webp">
  <img src="docs/media/lyric-effects.webp" alt="星 (star), 夢 (dream) and 音楽 (music) light up in turn above a skateboarding star, a dreaming cat and a boombox.">
</picture>

## The train is the seek bar

When the singer gets to 夏 (summer), the cherry blossoms give way to green leaves. Tap beside a verse to hide the scenery, then tap again for just the train. Drag it back to replay the chorus.

[![The train passes cherry blossoms, a summer lake, autumn leaves and snow.](docs/media/seasonal-train.webp)](docs/media/four-seasons.mp4)

There are **30 passengers and 160 looks** to spot. Tap a new passenger’s ticket to see the song you met them on. You’ll find it again in **Library → Passports**. The chick with dango only rides during cherry blossom season.

![A chick with dango peers out of a train window beside a ticket for Spring Express stamped in Kyoto.](docs/media/first-ticket.webp)

[Watch all four seasons](docs/media/four-seasons.mp4) · [Demo music and credits](docs/RELEASING.md#demo-assets) · [MIT license](LICENSE)

---

## Set up a self-hosted instance

Each installation starts with one private profile. You can [invite one other listener](#invite-one-other-listener) with a separate password. Each profile has its own Spotify connection, library, corrections, track settings, trains and passport. The person hosting Yomi manages both profiles’ data in their Cloudflare account. Anyone with a profile’s password can access its data and control playback.

You’ll need Bun, Node.js, a Cloudflare account with a domain, Workers, Durable Objects and Workers AI, and an app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard).

1. From the repository root, install dependencies and create your local Wrangler configuration.

   ```sh
   bun install --frozen-lockfile
   test -f wrangler.jsonc || cp wrangler.example.jsonc wrangler.jsonc
   ```

2. In `wrangler.jsonc`, set a unique Worker `name` and replace `yomi.example.com` with your hostname. Use a bare domain like `music.example.org`, without a protocol or path. The build uses this hostname for the Spotify callback, origin checks and the app’s connection to the Worker. Git ignores this local file. To add a contact link to the privacy notice, set `vars.PRIVACY_CONTACT` to your public HTTPS contact page. Anyone can read the notice at `/privacy` before signing in.

3. Enable the Web API for your Spotify app. Register the exact redirect URI, for example `https://music.example.org/callback`. Yomi uses [authorization code with PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow). It only needs your public Client ID.

4. Sign in to the target Cloudflare account, build and deploy.

   ```sh
   bun x wrangler login
   bun x wrangler whoami
   bun run deploy
   bun x wrangler secret put PASSWORD
   ```

   At the prompt, enter a unique random password of at least 16 characters. A new deployment returns HTTP 503 until the secret is set. Keep the password out of the source and command history. Changing it invalidates existing sessions.

5. Open your domain, sign in and tap **Connect Spotify**. Paste the Client ID and authorize playback access. If authorization finishes in Safari, return to the installed app.

Once Spotify connects, supported browsers offer to install Yomi once per browser profile. On iPhone, you can also choose **Share → Add to Home Screen** in Safari at any time. The installed app skips the invitation.

The requested scopes are `user-read-currently-playing` and `user-modify-playback-state`. [Spotify playback controls](https://developer.spotify.com/documentation/web-api/reference/start-a-users-playback) require Premium and an available playback device. The app needs an internet connection.

## Invite one other listener

1. Connect the first account. Both profiles share that single public Spotify Client ID so you only register one app.
2. In the same Spotify app, open [User Management](https://developer.spotify.com/documentation/web-api/concepts/user-management) and add the listener’s full name and Spotify email. Check [Spotify’s developer policy](https://developer.spotify.com/policy), particularly sections III.5–6 on external lyrics and synchronized visuals, before sharing.
3. Run `bun x wrangler secret put GUEST_PASSWORD`. Enter a different random password of 16–200 characters. If `GUEST_PASSWORD` matches `PASSWORD` or falls outside 16–200 characters, guest sign-in is silently disabled. Share the Yomi URL and the new password privately.
4. The guest opens the same URL, signs in and selects **Connect Spotify**. They should verify which Spotify account is shown before approving. On iPhone, start in Safari before adding the app to the Home Screen. If Safari asks for the Yomi password again, use the same one.

Both profiles use the same address. Use separate browser profiles on a shared computer. Only one Yomi login can be active in a given browser profile at a time, and local copies of corrections and preferences persist between sign-ins.

To disable guest sign-in, run `bun x wrangler secret delete GUEST_PASSWORD`. Changing or removing the password does not erase the profile. Ask the guest to disconnect Spotify and confirm deletion before retiring their access.

## While listening

Yomi follows your device’s language preferences. Under **Settings → Language**, choose one of 11 options for this device (Brazilian Portuguese, Catalan, English, French, German, Italian, Japanese, Korean, Spanish, Simplified Chinese or Traditional Chinese).

On a phone in landscape, the cover, title and artist stay in the header. Lyrics fill the width and grow when you hide the controls. On a wide desktop window, the player sits beside the lyrics and moves to the bottom for the full train scene. Both layouts keep the toolbar open. Use the view button next to **あ** to switch between lyrics with scenery, plain lyrics and the full train scene.

| Gesture                                                 | Result                                                                                                                  |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Tap empty space between verses or beside any line       | Cycle through lyrics with scenery, plain lyrics and the full train scene. Tap the scene to return to the current verse. |
| Tap a word or the reading above it                      | Seek to the start of that timed verse.                                                                                  |
| Hold a kanji                                            | Correct its reading for this song on all your devices, or tap **Use dictionary** to reset it.                           |
| Scroll, then tap **Back to line**                       | Read ahead, then resume following playback.                                                                             |
| Tap or drag the progress bar                            | Preview the time and seek on release.                                                                                   |
| Drag the train left or right while lyrics are hidden    | Preview the time and release to seek. This also works on instrumental tracks.                                           |
| Drag the controls down or swipe up from the bottom edge | On phones, hide or restore playback controls. Tapping the handle only reveals the hint.                                 |
| Open the header arrow                                   | Find the library, search, bookmark, reading toggle and settings.                                                        |
| Press **Space** while following the lyrics              | Pause or resume Spotify playback.                                                                                       |
| Open **Library → Passports**                            | Tap a passenger to see their outfits and the song you first heard them on.                                              |

The default view shows lyrics over a dim landscape. Yomi remembers your chosen view on this device across songs, including the full train scene. Switching views leaves your saved lyrics and instrumental flag untouched.

In **Settings → Season**, choose a season for the current song or return to automatic detection. The title and lyrics can set the season. If the song names several seasons, each transition starts on the word itself, even midway through a line. The scene follows the same word timings as the highlight, including estimates when only line times are available. Without a seasonal clue, Yomi uses the local date.

The same song gets the same train, seats and passengers on all connected devices. When you spot a new passenger or outfit, tap the ticket to open it. If two arrive together, tap either half. On phones, the arrow keeps a dot until you’ve seen all your new tickets. Open it for this song’s passengers or go to **Library → Passports** for earlier ones. Reading a ticket clears its dot across devices.

Seasonal outfits follow the local calendar. A lime calendar marks limited-time outfits available today. Tap a marked passenger to see the outfit or a silhouette with a clue and the event dates. Each ticket remembers the train color from the first encounter. Older tickets without a recorded color use classic red.

## Lyrics and timing

Your profile syncs the lyric version and timing offset for each song. Furigana, katakana, lyric effects and their frequency also follow you across devices. Each device keeps its own layout.

- **Save a song.** Use the bookmark to keep the displayed version. To add missing lyrics, paste text or a timestamped YouTube transcript, or import a TXT or LRC file. **Save and use** links the lyrics to the current recording. **Library** keeps previous versions.
- **Fix the timing.** Keep any timestamps you have. Yomi fills gaps from a compatible timed version when available and estimates the rest. **Approximate** flags estimated line times. To mark lines yourself, choose **Settings → Sync lyrics → Mark lines as you listen**, tap **Mark now** at each entrance, then apply and save.
- **Follow each word.** Yomi uses published word and syllable times first. It can borrow the timing of matching words from another chorus when the rhythm agrees. Japanese readings, including your corrections, help estimate how long each sound lasts. If a pause or held note makes the timing uncertain, the whole line lights up. Estimates stay in memory and leave saved timestamps intact.
- **Mark instrumental tracks.** **Mark as “No lyrics”** saves the choice for that recording across devices. You can reverse it later.
- **Read along.** The **あ** control toggles furigana. The first Japanese song loads the bundled dictionary, about 23 MiB, into a worker on your device. Enable **Katakana for other languages** for Spanish, Catalan and English. Unusual pronunciations may need correction.
- **Correct a reading.** When you open the updated app, it imports older corrections from that device. An existing shared correction or reset takes priority. If the connection drops, Yomi keeps your edit on the device and retries when it reconnects.
- **Animate words.** Turn on **Settings → Lyric effects** for illustrations in Japanese, Spanish, Catalan and English. **Some** starts with 100 selected concepts, favors words from the song title and leaves at least seven seconds between drawings. **All** uses all 500 concepts at the original pace. Effects are off by default. Each concept has two to five illustrations. Seeking back restores the same drawing. With Reduce Motion enabled, drawings stay still.

### Furigana with WaniKani

Yomi hides furigana once every kanji in a word is Guru or higher in WaniKani. If only 音 is at Guru, you’ll see <ruby>音楽<rt>おんがく</rt></ruby>. Once 楽 catches up, you’ll see 音楽.

- **Connect.** Open **Settings → Furigana with WaniKani**. [Create a read-only token](https://www.wanikani.com/settings/personal_access_tokens), paste it into Yomi and tap **Connect**.
- **Pause.** Turn off **Hide known readings** to pause syncing and keep your token. Use **あ** to show or hide all furigana.
- **Disconnect.** Tap **Furigana with WaniKani**, choose **Disconnect** and confirm. This removes the token and saved kanji from this Yomi profile. Your WaniKani progress and Spotify connection stay intact.

## Data and licenses

- **Spotify** supplies playback state and receives controls. Each profile has its own Cloudflare Durable Object for Spotify authorization, saved lyrics, timing data and track preferences. It shares playback updates over WebSockets while Yomi is open. Local playback clocks fill the gaps between Spotify requests.
- **WaniKani** is optional for each profile. The Worker stores your token and learned kanji, checks your progress daily while you use the filter and sends no lyrics to WaniKani. Each device caches your learned kanji for offline use.
- **Trains** use the existing playback connection. The Worker remembers up to 128 recent Spotify track IDs and their train assignments. After two hours of inactivity, it starts a fresh session while retaining the current train. Disconnecting Spotify clears this history.
- **Passports** hold one ticket per passenger design you spot while the train is visible during playback. The Worker keeps the first song’s ID, title, artist, time, local offset, season, seat, train color and whether you’ve opened the ticket. Devices queue discoveries and reads locally and sync them on reconnect. Holiday designs stay in the collection after the event. Moon-viewing dates for 2020–2050 follow the [NAOJ lunar calendar table](https://eco.mtk.nao.ac.jp/koyomi/wiki/C3E6BDA9A4CECCBEB7EEA4C8A4CF.html). Self-hosters can start a separate collection by assigning a new positive integer to `vars.PASSPORT_EDITION` in `wrangler.jsonc` and rebuilding. Keeping the same number preserves progress. The original collection uses edition zero.
- **Reading corrections** sync through the same Worker. Each correction identifies the recording or saved text, the verse and the word within it. Yomi keeps a local copy, along with display preferences and timing offsets. Signing out ends this browser’s session and keeps the library.
- **Lyric lookup** tries the LRCLIB version you picked by ID. If it is unavailable, Yomi falls back to your linked lyrics or the usual search. Saving lyrics for the song makes them the active version. The Worker can send track metadata to [LRCLIB](https://lrclib.net/docs), Lyrics.ovh, Bandcamp and Cançons i lletres. ReccoBeats can receive the track ID for a tempo lookup.
- **Timing lookup** compares lines with published timings from LRCLIB and KuGou. When needed, the Worker can look for a matching public recording on Bandcamp or Internet Archive and submit that reference to [Whisper on Workers AI](https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/). It never records your microphone or captures Spotify audio. The alignment queue temporarily holds lyric text. Yomi caches timings and a fingerprint, and discards reference audio and transcripts.
- **Usage limits** intentionally enforce a deployment-wide Workers AI allowance across both profiles (10 minutes per track and 60 minutes per UTC day). Published timings remain available when this cap is reached. Check [Workers AI usage](https://developers.cloudflare.com/workers-ai/platform/pricing/) for your account.
- **Notices** ship in `dist/THIRD_PARTY_NOTICES.txt`, including Kuromoji, IPADIC, doublearray, fflate and the CMU Pronouncing Dictionary. The Spotify mark icon is used via Simple Icons. Use lyrics and recordings you have permission to use.

## Privacy and deletion

The sign-in screen and Settings link to the same privacy notice. Review it before inviting someone.

- When you [disconnect WaniKani](#furigana-with-wanikani), offline devices clear their saved kanji the next time you open that profile online. You can also [revoke the token in WaniKani](https://www.wanikani.com/settings/personal_access_tokens).
- **Settings → Disconnect Spotify** asks for confirmation, then immediately removes this profile’s Spotify and WaniKani connections, library, corrections, track settings, trains and passport from active storage. This also clears retired passport editions. The other listener keeps their data.
- If Spotify reports that the grant has expired or been revoked, Yomi shows a deadline in the app. Reconnect within four days of detection to keep the profile’s data. Otherwise Yomi deletes it automatically. Signing in alone does not reset the deadline.
- A connected profile checks its authorization every 12 hours while idle. This does not read playback. Temporary errors trigger a retry. The warning appears in Yomi when you open it, with no email or push notification.
- A device that was offline clears its saved song data when it next opens that profile online. Clear site data in the browser to remove local preferences and cached files too. Cloudflare can keep [recovery copies](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/#point-in-time-recovery-api) for up to 30 days.

## Updates and benchmarks

After building, run `bun run test:profiles` to exercise both logins with local SQLite storage and simulated Spotify and WaniKani responses. It needs Node.js 24 (22.18+) and opens a local test server using only test credentials.

To evaluate line or word timing locally, run `bun scripts/benchmark-lines.ts <songs.jsonl> [planner.ts] [baseline.ts] [--plain]` or `bun scripts/benchmark-words.ts <corpus.json> <baseline.ts> [candidate.ts] [--partial] [--json out]`. Keep input corpora outside the repository and never commit source lyrics (`*.jsonl` is ignored in `.gitignore`).

Run `bun run deploy` with the same Worker name and configuration. The app checks for updates when you return and offers to reload. You can keep the Home Screen icon. For local verification and a dry run, see the [release checklist](docs/RELEASING.md).

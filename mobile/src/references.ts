import { plan, referenceLines } from "./sync";
import { bestMatch, type Lyrics, type Track } from "./timing";

// For a user's own lyrics we can compare the actual verses. Keep the same
// recording filters as normal playback, and use metadata to break ties.
export function bestReference(song: Track, results: Lyrics[], raw: string) {
  const candidates = results.filter(
    (item) => item.synced?.trim() && bestMatch(song, [item]),
  );
  const preferred = bestMatch(song, candidates)?.synced;
  if (!preferred) return "";
  const unique = new Set([
    preferred,
    ...candidates.map((item) => item.synced!),
  ]);
  const winners = new Set<string>();
  let mostLines = -1;
  let mostMarked = -1;
  for (const lrc of unique) {
    const timed = referenceLines(lrc, song.duration);
    if (!timed.length || (timed.length > 1 && timed[0].ms === timed.at(-1)!.ms))
      continue;
    // In the common single-result case the caller will run the alignment.
    if (unique.size === 1 || (lrc === preferred && !raw.trim())) return lrc;
    const { matched, rows } = plan(raw, song.duration, lrc, {
      title: song.title,
      artist: song.artist,
    });
    if (matched < mostLines) continue;
    // Count verses with internal cues, not tags at the start/end of a verse.
    const marked = rows.filter(({ text, ms, marks }) =>
      marks?.some(
        (m) =>
          m.ms > ms &&
          /[\p{L}\p{N}]/u.test(text.slice(0, m.at)) &&
          /[\p{L}\p{N}]/u.test(text.slice(m.at)),
      ),
    ).length;
    // Avoid aligning every copy of a popular song on the main thread
    // when the preferred recording already has the best possible coverage.
    if (
      lrc === preferred &&
      matched === rows.length &&
      (marked === rows.length ||
        !candidates.some((item) => /<\d{1,3}:\d{2}/.test(item.synced!)))
    )
      return lrc;
    if (matched === mostLines && marked < mostMarked) continue;
    if (matched > mostLines || marked > mostMarked) winners.clear();
    mostLines = matched;
    mostMarked = marked;
    winners.add(lrc);
  }
  // Zero written matches can still become matches after kana annotation.
  return (
    bestMatch(
      song,
      candidates.filter((x) => winners.has(x.synced!)),
    )?.synced ?? ""
  );
}

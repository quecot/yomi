import { plan, referenceLines } from "./sync";
import { bestMatch, type Lyrics, type Track } from "./timing";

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
    if (unique.size === 1 || (lrc === preferred && !raw.trim())) return lrc;
    const { matched, rows } = plan(raw, song.duration, lrc, {
      title: song.title,
      artist: song.artist,
    });
    if (matched < mostLines) continue;
    const marked = rows.filter(({ text, ms, marks }) =>
      marks?.some(
        (m) =>
          m.ms > ms &&
          /[\p{L}\p{N}]/u.test(text.slice(0, m.at)) &&
          /[\p{L}\p{N}]/u.test(text.slice(m.at)),
      ),
    ).length;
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
  return (
    bestMatch(
      song,
      candidates.filter((x) => winners.has(x.synced!)),
    )?.synced ?? ""
  );
}

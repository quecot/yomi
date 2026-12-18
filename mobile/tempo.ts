// Public recording metadata only. No Spotify token, audio or account data.
const cache = new Map<string, { bpm: number | null; expires: number }>();
let retryAt = 0;

export async function recordingTempo(id: string): Promise<number | null> {
  if (!/^[a-zA-Z0-9]{22}$/.test(id)) return null;
  const now = Date.now();
  const hit = cache.get(id);
  if (hit && now < hit.expires) return hit.bpm;
  if (now < retryAt) return null;
  try {
    const response = await fetch(
      "https://api.reccobeats.com/v1/audio-features?ids=" + id,
      { redirect: "manual", signal: AbortSignal.timeout(2800) },
    );
    if (response.status === 429) {
      const after = response.headers.get("Retry-After") || "60";
      const next = /^\d+$/.test(after)
        ? now + Number(after) * 1000
        : Date.parse(after);
      retryAt = Number.isFinite(next)
        ? Math.max(now + 1000, next)
        : now + 60000;
      return null;
    }
    if (!response.ok && response.status !== 404) return null;
    const data = response.ok
      ? await response.json<{ content?: { href: string; tempo: number }[] }>()
      : {};
    const value = data.content?.find(
      (track) => track.href === "https://open.spotify.com/track/" + id,
    )?.tempo;
    const bpm =
      typeof value === "number" && value >= 30 && value <= 260 ? value : null;
    // Keep a small, temporary cache on this Worker, never a listening history.
    if (cache.size >= 128) cache.delete(cache.keys().next().value!);
    cache.set(id, { bpm, expires: now + (bpm ? 86400000 : 3600000) });
    return bpm;
  } catch {
    return null;
  }
}

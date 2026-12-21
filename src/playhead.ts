export function anchor(ms: number, at: number, seeking = false) {
  return { ms, at, drift: 0, seeking };
}
type Playhead = ReturnType<typeof anchor>;

export function readPlayhead(clock: Playhead, playing: boolean, now: number) {
  if (!playing) return clock.ms;
  const elapsed = Math.max(0, now - clock.at);
  const t = Math.min(1, elapsed / Math.max(450, Math.abs(clock.drift) * 2.5));
  return clock.ms + elapsed + clock.drift * t * (2 - t);
}

export function reconcile(
  clock: Playhead,
  measured: number,
  now: number,
  playing: boolean,
  reset: boolean,
  duration: number,
) {
  const elapsed = playing ? Math.max(0, now - clock.at) : 0;
  const current = readPlayhead(clock, playing, now);
  const visible = Math.min(duration, current);
  const target = Math.min(duration, clock.ms + elapsed + clock.drift);
  const outside =
    measured < Math.min(visible, target) - 420 ||
    measured > Math.max(visible, target) + 420;
  const confirming =
    clock.seeking &&
    playing &&
    elapsed <= 3500 &&
    measured >= clock.ms - 100 &&
    measured <= visible;
  const jumped = !reset && outside && !confirming;
  return {
    clock:
      reset || jumped || !playing
        ? anchor(measured, now)
        : { ms: current, at: now, drift: measured - visible, seeking: false },
    position: measured,
    jumped,
  };
}

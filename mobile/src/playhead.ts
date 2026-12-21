// All anchors use performance.now(). Replacing an anchor rather than mutating
// it also lets a rejected command restore its exact pre-command trajectory.
export function anchor(ms: number, at: number, seeking = false) {
  return { ms, at, drift: 0, seeking };
}
type Playhead = ReturnType<typeof anchor>;

export function readPlayhead(clock: Playhead, playing: boolean, now: number) {
  if (!playing) return clock.ms;
  const elapsed = Math.max(0, now - clock.at);
  // Ease out to the measured trajectory, then resume at exactly 1x. Even
  // for a late seek confirmation the slope stays positive (at least 0.2x).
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
  // Compare against both timelines. A second sample confirming a correction
  // still in progress is not another seek.
  const target = Math.min(duration, clock.ms + elapsed + clock.drift);
  const outside =
    measured < Math.min(visible, target) - 420 ||
    measured > Math.max(visible, target) + 420;
  // A seek starts locally on release. Spotify starts counting at the later
  // acknowledgement. Only the first sample can be late for this reason,
  // and it must lie between the requested point and the local projection.
  const confirming =
    clock.seeking && playing && elapsed <= 3500 &&
    measured >= clock.ms - 100 && measured <= visible;
  const jumped = !reset && outside && !confirming;
  return {
    clock: reset || jumped || !playing
      ? anchor(measured, now)
      : { ms: current, at: now, drift: measured - visible, seeking: false },
    position: measured,
    jumped,
  };
}

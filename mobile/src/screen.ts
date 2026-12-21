let lock: WakeLockSentinel | undefined;
let wanted = false;
let pending = false;
let retryAt = 0;

export async function keepScreenOn(playing: boolean) {
  wanted = playing && !document.hidden;
  if (!wanted) {
    retryAt = 0;
    const previous = lock;
    lock = undefined;
    if (previous && !previous.released)
      await previous.release().catch(() => {});
    return;
  }
  if (
    pending ||
    (lock && !lock.released) ||
    Date.now() < retryAt ||
    !navigator.wakeLock ||
    !matchMedia("(pointer: coarse)").matches
  )
    return;

  pending = true;
  try {
    const next = await navigator.wakeLock.request("screen");
    if (wanted && !document.hidden) lock = next;
    else await next.release();
  } catch {
    if (wanted) retryAt = Date.now() + 60_000;
  } finally {
    pending = false;
  }
}

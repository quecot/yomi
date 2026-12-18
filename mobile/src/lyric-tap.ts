// A verse can wrap. Its element spans the whole row, but a Range gives
// us the individual runs of text, including ruby and word highlights.
function blank(target: Element, event: MouseEvent) {
  if (target.id === "scroll" || target.id === "lines") return true;
  if (!event.detail || target.closest("ruby, .interlude")) return false;
  const row = target.closest("p");
  if (!row) return false;
  const range = target.ownerDocument.createRange();
  range.selectNodeContents(row);
  const rects = Array.from(range.getClientRects());
  // Keep a small touch margin. If layout isn't available, preserve seeking.
  return (
    rects.length > 0 &&
    !rects.some(
      (r) =>
        event.clientX >= r.left - 4 &&
        event.clientX <= r.right + 4 &&
        event.clientY >= r.top - 3 &&
        event.clientY <= r.bottom + 3,
    )
  );
}

export function lyricTap(
  scroller: HTMLElement,
  enabled: () => boolean,
  toggle: () => void,
) {
  let press: { x: number; y: number; time: number } | undefined;
  function cancel() {
    if (press) press.time = -Infinity;
  }
  scroller.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return cancel();
      press = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    },
    { passive: true },
  );
  scroller.addEventListener(
    "pointermove",
    (e) => {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9)
        cancel();
    },
    { passive: true },
  );
  scroller.addEventListener("pointercancel", cancel, { passive: true });
  // Capture before a paragraph can turn a tap beside its words into a seek.
  scroller.addEventListener(
    "click",
    (e) => {
      const start = press;
      press = undefined;
      if (!enabled() || e.defaultPrevented || e.button !== 0) return;
      if (e.detail && start && e.timeStamp - start.time > 480) {
        e.stopPropagation();
        return;
      }
      if (!blank(e.target as Element, e)) return;
      e.stopPropagation();
      toggle();
    },
    true,
  );
}

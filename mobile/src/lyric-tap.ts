function blank(target: Element, event: MouseEvent) {
  if (target.id === "scroll" || target.id === "lines") return true;
  if (!event.detail || target.closest("ruby, .interlude")) return false;
  const row = target.closest("p");
  if (!row) return false;
  const range = target.ownerDocument.createRange();
  range.selectNodeContents(row);
  const rects = Array.from(range.getClientRects());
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
  let press: { id: number; x: number; y: number; time: number } | undefined;
  function cancel() {
    if (press) press.time = -Infinity;
  }
  scroller.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return cancel();
      press = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        time: e.timeStamp,
      };
    },
    { passive: true },
  );
  const view = scroller.ownerDocument.defaultView ?? window;
  function moved(e: PointerEvent) {
    if (!press || e.pointerId !== press.id || press.time === -Infinity) return;
    if (
      e.type === "pointercancel" ||
      Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9
    )
      cancel();
  }
  for (const type of ["pointermove", "pointerup", "pointercancel"] as const)
    view.addEventListener(type, moved, { capture: true, passive: true });
  scroller.addEventListener(
    "click",
    (e) => {
      const start = press;
      press = undefined;
      if (!enabled() || e.defaultPrevented || e.button !== 0) return;
      const pointer = e.detail || ("pointerType" in e && e.pointerType);
      if (pointer && start && e.timeStamp - start.time > 480) {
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

// A swipe can start anywhere in the controls except on the seek bar.
// While folded the bottom edge remains tappable after the hint fades.
export function playbackDrawer(
  handle: HTMLElement,
  reduced: MediaQueryList,
  onResize: () => void,
) {
  const footer = handle.parentElement!;
  const doc = handle.ownerDocument;
  const panel = doc.getElementById("playback")!;
  const follow = doc.getElementById("follow")!;
  const source = doc.getElementById("source")!;
  const key = "playback-collapsed";
  let expanded = localStorage.getItem(key) !== "yes";
  let animation: Animation | undefined;
  let suppressClick = false;
  let hintTimer = 0;
  let drag: {
    id: number;
    x: number;
    y: number;
    height: number;
    vertical: boolean;
  } | undefined;

  function hint() {
    window.clearTimeout(hintTimer);
    footer.dataset.hint = "";
    hintTimer = window.setTimeout(() => delete footer.dataset.hint, 2400);
  }

  function reflect() {
    handle.setAttribute("aria-expanded", String(expanded));
    const label = expanded
      ? "Ocultar controles de reproducción"
      : "Mostrar controles de reproducción";
    handle.setAttribute("aria-label", label);
    handle.title = label;
    // The one way back to the current verse must stay reachable in either mode.
    if (expanded && !panel.contains(follow)) source.before(follow);
    if (!expanded && panel.contains(follow)) footer.append(follow);
    if (!expanded && panel.contains(doc.activeElement))
      handle.focus({ preventScroll: true });
    panel.toggleAttribute("inert", !expanded);
  }

  function finish() {
    animation?.cancel();
    animation = undefined;
    panel.hidden = !expanded;
    panel.style.removeProperty("height");
    panel.style.removeProperty("opacity");
    delete footer.dataset.moving;
  }

  function setExpanded(open: boolean) {
    hint();
    const start = panel.getBoundingClientRect().height;
    finish();
    panel.hidden = false;
    if (open !== expanded) {
      expanded = open;
      localStorage.setItem(key, open ? "no" : "yes");
      reflect();
    }
    const height = panel.scrollHeight;
    const end = open ? height : 0;
    if (reduced.matches || !panel.animate || !height || Math.abs(start - end) < 1) {
      finish();
      onResize();
      return;
    }
    footer.dataset.moving = "";
    animation = panel.animate(
      [
        { height: start + "px", opacity: start / height },
        { height: end + "px", opacity: Number(open) },
      ],
      { duration: 260, easing: "cubic-bezier(.22,.8,.3,1)", fill: "both" },
    );
    animation.onfinish = (event) => {
      if (event.target !== animation) return;
      finish();
      onResize();
    };
  }

  // A swipe starting on play or skip must not trigger the button on release.
  footer.addEventListener("click", (event) => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  handle.addEventListener("click", () => {
    if (!drag && !handle.hidden) setExpanded(!expanded);
  });
  footer.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || drag || handle.hidden) return;
    suppressClick = false;
    const target = event.target as Element;
    if (target.closest("#progress, #follow")) return;
    hint();
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      height: 0,
      vertical: false,
    };
    try {
      (target.closest("button") ?? footer).setPointerCapture?.(event.pointerId);
    } catch {}
  });
  footer.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dy = event.clientY - drag.y;
    if (!drag.vertical) {
      if (Math.max(Math.abs(dy), Math.abs(event.clientX - drag.x)) < 7) return;
      suppressClick = true;
      if (Math.abs(event.clientX - drag.x) > Math.abs(dy)) {
        drag = undefined;
        return;
      }
      drag.vertical = true;
      if (reduced.matches) return;
      finish();
      panel.hidden = false;
      footer.dataset.moving = "";
      drag.height = panel.scrollHeight;
    }
    if (reduced.matches || !drag.height) return;
    const height = Math.max(
      0,
      Math.min(drag.height, (expanded ? drag.height : 0) - dy),
    );
    panel.style.height = height + "px";
    panel.style.opacity = String(height / drag.height);
  });
  function release(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const { y, vertical } = drag;
    drag = undefined;
    if (!vertical) return;
    const dy = event.clientY - y;
    setExpanded(event.type === "pointerup" && Math.abs(dy) >= 28 ? dy < 0 : expanded);
  }
  footer.addEventListener("pointerup", release);
  footer.addEventListener("pointercancel", release);
  footer.addEventListener("lostpointercapture", release);
  function reset() {
    drag = undefined;
    suppressClick = false;
    window.clearTimeout(hintTimer);
    delete footer.dataset.hint;
    finish();
  }
  window.addEventListener("pagehide", reset);
  window.addEventListener("blur", reset);
  reflect();
  finish();
  if (!expanded) hint();
  return {
    get moving() {
      return footer.hasAttribute("data-moving");
    },
    playback(enabled: boolean) {
      if (handle.hidden === !enabled) return;
      reset();
      handle.hidden = !enabled;
      expanded = !enabled || localStorage.getItem(key) !== "yes";
      reflect();
      finish();
      if (!expanded) hint();
    },
  };
}

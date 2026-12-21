import { profileKey } from "./profile";
import { t } from "./i18n";
// Ignore finger jitter before taking over a tap. A longer vertical pull
// commits the change even if it starts on a playback button.
const dragStart = 12;
const toggleDistance = 28;

function pointerClick(event: MouseEvent) {
  return event.detail > 0 || ("pointerType" in event && !!event.pointerType);
}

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
  const key = profileKey("playback-collapsed");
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
    hintOnTap: boolean;
    stop: AbortController;
  } | undefined;

  function hint() {
    window.clearTimeout(hintTimer);
    footer.dataset.hint = "";
    hintTimer = window.setTimeout(() => delete footer.dataset.hint, 2400);
  }

  function reflect() {
    handle.setAttribute("aria-expanded", String(expanded));
    const label = expanded
      ? t("Ocultar controles de reproducción")
      : t("Mostrar controles de reproducción");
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
    if (!suppressClick || !pointerClick(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  handle.addEventListener("click", (event) => {
    // Keep the native button action for keyboard and assistive activation.
    if (!pointerClick(event) && !drag && !handle.hidden) setExpanded(!expanded);
  });
  footer.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || drag || handle.hidden) return;
    suppressClick = false;
    const target = event.target as Element;
    if (target.closest("#progress, #follow")) return;
    // WebKit can drop the button's click if we reveal the handle or move
    // pointer capture off its icon between touch down and touch up.
    const stop = new AbortController();
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      height: 0,
      vertical: false,
      hintOnTap: !target.closest("#playback button"),
      stop,
    };
    const options = { capture: true, signal: stop.signal };
    doc.addEventListener("pointermove", move, options);
    doc.addEventListener("pointerup", release, options);
    doc.addEventListener("pointercancel", release, options);
    footer.addEventListener("lostpointercapture", release, options);
  });
  function stopTracking() {
    drag?.stop.abort();
    drag = undefined;
  }
  function move(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const dy = event.clientY - drag.y;
    if (!drag.vertical) {
      const dx = Math.abs(event.clientX - drag.x);
      if (Math.max(Math.abs(dy), dx) < dragStart) return;
      suppressClick = true;
      if (dx >= Math.abs(dy) || (expanded ? dy < 0 : dy > 0))
        return stopTracking();
      drag.vertical = true;
      hint();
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
  }
  function release(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const { y, vertical, hintOnTap } = drag;
    stopTracking();
    if (!vertical) {
      if (hintOnTap && event.type === "pointerup") hint();
      return;
    }
    const dy = event.clientY - y;
    setExpanded(event.type === "pointerup" && Math.abs(dy) >= toggleDistance ? dy < 0 : expanded);
  }
  function reset() {
    stopTracking();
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
    reorient() {
      reset();
      if (!expanded) hint();
    },
    relabel: reflect,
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

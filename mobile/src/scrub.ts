import { formatTime } from "./timing";
import { t } from "./i18n";

type Playback = {
  canStart?(): boolean;
  duration(): number;
  position(): number;
  preview(ms: number | null): void;
  seek(ms: number): void;
};

// A surface can wait for a deliberate movement (undefined), decline a
// gesture (null), or preview a position. Only a release commits the seek.
type Sample = (
  event: PointerEvent,
  position: number,
  duration: number,
) => number | undefined | null;

// Touch uses the full width of the visible track. The native range remains
// available for VoiceOver and keyboard navigation, in whole seconds.
export function createScrubber(root: HTMLElement, playback: Playback) {
  const doc = root.ownerDocument;
  const input = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  const bar = root.querySelector<HTMLElement>("#bar")!;
  let drag: {
    id: number;
    duration: number;
    stop: AbortController;
    surface: HTMLElement;
    ms?: number;
  } | undefined;
  let lastMs = -1,
    lastDuration = -1,
    lastSecond = -1;

  function duration() {
    const ms = playback.duration();
    return !root.hidden && Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
  }

  function draw(position: number, total: number) {
    const ms = Math.min(total, Math.max(0, Math.round(position) || 0));
    if (ms === lastMs && total === lastDuration) return;
    const fraction = total ? ms / total : 0;
    bar.style.transform = "scaleX(" + fraction + ")";
    root.style.setProperty("--progress", fraction * 100 + "%");
    const second =
      ms >= total - 1 ? Math.ceil(total / 1000) : Math.floor(ms / 1000);
    if (total !== lastDuration) {
      input.disabled = !total;
      input.max = String(Math.ceil(total / 1000));
    }
    if (second !== lastSecond || total !== lastDuration || ms === total) {
      input.value = String(second);
      input.setAttribute(
        "aria-valuetext",
        t("{count} de {total}", { count: formatTime(ms), total: formatTime(total) }),
      );
    }
    lastMs = ms;
    lastSecond = second;
    lastDuration = total;
  }

  function finish(target?: number) {
    if (!drag) return;
    const { id, stop, surface, ms } = drag;
    drag = undefined;
    stop.abort();
    if (surface.hasPointerCapture?.(id)) surface.releasePointerCapture(id);
    if (ms === undefined) return;
    delete root.dataset.scrubbing;
    if (target === undefined) draw(playback.position(), duration());
    else playback.seek(target);
    playback.preview(null);
  }

  function reset() {
    finish();
  }

  function update(ms: number) {
    const total = duration();
    if (drag && total !== drag.duration) {
      // Cancelling an active preview redraws the live clock. The caller's
      // frame still carries the old target, even after preview(null).
      const previewing = drag.ms !== undefined;
      reset();
      if (previewing) return;
    }
    if (drag?.ms === undefined) draw(ms, total);
  }

  // WebKit can send a compatibility click to the nearby lyrics button
  // even after pointerdown was cancelled. The pointer handlers own this
  // gesture, so suppress only the extra click from touches on the bar.
  root.addEventListener("touchend", (event) => event.preventDefault(), {
    passive: false,
  });

  function startDrag(
    surface: HTMLElement,
    event: PointerEvent,
    sample: Sample,
    release?: () => void,
  ) {
    const total = duration();
    if (drag || !event.isPrimary || event.button !== 0 || !total) return;
    if (playback.canStart?.() === false) return;
    const position = playback.position();
    const id = event.pointerId;
    const stop = new AbortController();
    drag = { id, duration: total, stop, surface };
    if (release) stop.signal.addEventListener("abort", release);
    // Capture the mouse before it can leave the window. Touch still waits
    // for a horizontal drag so a tap or native scroll can go through.
    const mouse = event.pointerType === "mouse";
    const capture = () => {
      try {
        surface.setPointerCapture?.(id);
      } catch {}
    };
    if (mouse) capture();
    const view = doc.defaultView ?? window;
    const options = { signal: stop.signal, capture: true };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      // Touch can transfer implicit capture from a child to this surface.
      if (e.type === "pointercancel" || e.target === surface) reset();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id || !drag) return;
      if (duration() !== total) return reset();
      // With capture unavailable, a mouse released outside the browser
      // can re-enter without a pointerup. Never seek from that stale drag.
      if (
        mouse && e.type === "pointermove" &&
        (event.buttons & 1) && !(e.buttons & 1)
      )
        return reset();
      const value = sample(e, position, total);
      if (value === undefined) {
        if (e.type === "pointerup") reset();
        return;
      }
      if (value === null || !Number.isFinite(value)) return reset();
      e.preventDefault();
      if (drag.ms === undefined) {
        if (surface === root) root.dataset.scrubbing = "";
        if (!mouse) capture();
      }
      // The Spotify command accepts positions strictly below the duration.
      const ms = Math.max(0, Math.min(total - 1, Math.round(value)));
      if (ms !== drag.ms) {
        drag.ms = ms;
        draw(ms, total);
        playback.preview(ms);
      }
      if (e.type === "pointerup") finish(ms);
    };
    // Track releases beyond the original surface, even without capture.
    if (mouse) view.addEventListener("pointerdown", (e) => {
      if (e.pointerId === id && e.button === 0 && e !== event) reset();
    }, options);
    view.addEventListener("pointermove", move, options);
    view.addEventListener("pointerup", move, options);
    view.addEventListener("pointercancel", cancel, options);
    surface.addEventListener("lostpointercapture", cancel, options);
    doc.addEventListener("visibilitychange", reset, options);
    doc.defaultView?.addEventListener("pagehide", reset, options);
    doc.defaultView?.addEventListener("blur", reset, { signal: stop.signal });
    doc.defaultView?.addEventListener("resize", reset, options);
    doc.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") reset();
      },
      options,
    );
    move(event);
    return () => {
      if (drag?.stop === stop) reset();
    };
  }

  root.addEventListener("pointerdown", (event) => {
    const { left, width } = root.getBoundingClientRect();
    if (!width) return;
    startDrag(root, event, (e, _, total) => ((e.clientX - left) / width) * total);
  });

  function seek(ms: number) {
    const total = duration();
    if (!total || drag || !Number.isFinite(ms)) return;
    if (playback.canStart?.() === false) {
      // Assistive input changes the range before dispatching its event.
      // Keep the outgoing track's clock until the next one is ready.
      input.value = String(lastSecond);
      return;
    }
    const target = Math.max(0, Math.min(total - 1, Math.round(ms)));
    draw(target, total);
    playback.seek(target);
  }

  // Some assistive technologies send only change, others send both events.
  function nativeSeek() {
    if (input.valueAsNumber !== lastSecond) seek(input.valueAsNumber * 1000);
  }
  input.addEventListener("input", nativeSeek);
  input.addEventListener("change", nativeSeek);
  input.addEventListener("keydown", (event) => {
    const total = duration();
    if (event.altKey || event.ctrlKey || event.metaKey || !total || drag)
      return;
    const now = playback.position();
    const targets: Record<string, number> = {
      ArrowLeft: now - 5000,
      ArrowDown: now - 5000,
      ArrowRight: now + 5000,
      ArrowUp: now + 5000,
      PageDown: now - total / 10,
      PageUp: now + total / 10,
      Home: 0,
      End: total - 1,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    seek(targets[event.key]);
  });

  return { reset, update, startDrag, relabel() {
    lastSecond = lastMs = -1;
    update(playback.position());
  } };
}

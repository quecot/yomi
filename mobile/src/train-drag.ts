import { carriageWidth } from "./daylight";
import type { journey } from "./journey";
import type { createScrubber } from "./scrub";
import { formatTime } from "./timing";

type Train = Pick<ReturnType<typeof journey>, "carriage" | "hold">;
export type Scrubber = Pick<ReturnType<typeof createScrubber>, "startDrag">;

export function trainDrag(
  scroller: HTMLElement,
  box: HTMLElement,
  scrubber: Scrubber,
  current: () => Train | undefined,
) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const doc = box.ownerDocument;
  const sheet = doc.querySelector<HTMLDialogElement>("#sheet");
  const footer = scroller.parentElement?.querySelector("footer");
  const blocked = () => sheet?.open || footer?.hasAttribute("data-moving");
  const view = doc.defaultView ?? window;
  const interrupt = new view.MutationObserver(reset);
  const clock = doc.createElement("span");
  clock.className = "rail-seek";
  clock.setAttribute("aria-hidden", "true");
  let cancel: (() => void) | undefined;

  function hit(e: PointerEvent) {
    if (
      blocked() ||
      !box.matches(".visible:is(.instrumental, .scenery):not(.looking)")
    )
      return;
    const train = current();
    const car = train?.carriage();
    if (!train || !car || !car.scale) return;
    const x = e.clientX - car.left;
    const y = e.clientY - car.top - car.rail;
    const front = car.nose * car.scale;
    const rear = front - carriageWidth * car.scale;
    const padding = e.pointerType === "touch" ? 9 : 2;
    const aboveCab = x > rear + 68 * car.scale && x < rear + 106 * car.scale;
    const roof = (aboveCab ? 99 : 80) * car.scale;
    if (
      rear >= car.width ||
      front <= 0 ||
      x < rear - padding ||
      x > front + padding ||
      y < -roof - padding ||
      y > padding
    )
      return;
    return { train, car, x, front, rear };
  }

  scroller.addEventListener(
    "pointermove",
    (e) => {
      if (!cancel && e.pointerType === "mouse")
        scroller.toggleAttribute("data-train-hover", !!hit(e));
    },
    options,
  );
  scroller.addEventListener(
    "pointerleave",
    () => {
      delete scroller.dataset.trainHover;
    },
    options,
  );

  scroller.addEventListener(
    "pointerdown",
    (e) => {
      if (cancel || !e.isPrimary || e.button !== 0) return;
      const start = hit(e);
      if (!start) return;
      const { train, car, x, rear, front } = start;
      // Anchor to the grabbed window, not to the centre. Both song endpoints
      // remain reachable even during the entrance or with reduced motion.
      const slop = 9;
      const reach = (finger: number, train: number) =>
        Math.max(1, Math.min(finger - slop - 6, Math.max(44, train)));
      const left = reach(x, rear);
      const right = reach(car.width - x, car.width - front);
      let moving = false;
      cancel = scrubber.startDrag(
        scroller,
        e,
        (event, position, total) => {
          // Captured pointer events can still arrive under an open dialog,
          // including a release before the observer has run.
          if (blocked()) return null;
          const dx = event.clientX - e.clientX;
          if (!moving) {
            const dy = Math.abs(event.clientY - e.clientY);
            if (Math.max(Math.abs(dx), dy) <= slop) return;
            if (dy >= Math.abs(dx)) return null;
            moving = true;
            scroller.dataset.trainDrag = "";
            clock.style.top =
              Math.max(38, car.rail - 100 * car.scale - 10) + "px";
            box.append(clock);
          }
          const delta = Math.sign(dx) * Math.max(0, Math.abs(dx) - slop);
          const travel = Math.max(-left, Math.min(right, delta));
          const origin = Math.min(total - 1, position);
          const ms = Math.round(
            origin +
              (travel < 0
                ? (origin * travel) / left
                : ((total - 1 - origin) * travel) / right),
          );
          train.hold(car.nose + travel / car.scale);
          const center = (front + rear) / 2 + travel;
          clock.style.left = `clamp(calc(42px + env(safe-area-inset-left, 0px)), ${center}px, calc(100% - 42px - env(safe-area-inset-right, 0px)))`;
          clock.textContent = formatTime(ms);
          return ms;
        },
        () => {
          interrupt.disconnect();
          cancel = undefined;
          delete scroller.dataset.trainDrag;
          delete scroller.dataset.trainHover;
          clock.remove();
        },
      );
      if (!cancel) return;
      // Clear the preview even if the finger stays still while a sheet opens
      // or the playback drawer changes the geometry of the canvas.
      if (sheet)
        interrupt.observe(sheet, {
          attributes: true,
          attributeFilter: ["open"],
        });
      if (footer)
        interrupt.observe(footer, {
          attributes: true,
          attributeFilter: ["data-moving"],
        });
    },
    options,
  );

  function reset() {
    cancel?.();
    delete scroller.dataset.trainHover;
  }
  return {
    reset,
    dispose() {
      reset();
      interrupt.disconnect();
      events.abort();
    },
  };
}

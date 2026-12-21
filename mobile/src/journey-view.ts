import { t } from "./i18n";
import { journey } from "./journey";
import { smooth, type Season } from "./daylight";
import type { Direction } from "./train-trip";
import type { Carriage } from "./boarding";
import type { Stamp } from "./passengers/encounter";
import { seatWindows } from "./passengers/render";
import { trainDrag, type Scrubber } from "./train-drag";

type Trip = ReturnType<typeof journey>;
type Frame = Parameters<Trip["paint"]>;
export type LyricView = "both" | "plain" | "scenery";

let dismiss: (() => void) | undefined;

// Only the glass comes into focus through the dark, blurred backdrop. Sample
// the finished drawing so the lights track every lean and season transition.
function windowLights(scene: HTMLElement, source: HTMLCanvasElement) {
  const lights = new Map<number, HTMLCanvasElement>();
  return (frame?: ReturnType<Trip["paint"]>) => {
    if (!frame) {
      if (!lights.size) return;
      for (const pane of lights.values()) pane.remove();
      lights.clear();
      return;
    }
    const { windows, cue } = frame;
    const { progress, reunion, sides } = cue;
    const fade = smooth(progress / 0.18) * smooth((1 - progress) / 0.28);
    const width = Math.round(62 * windows.a), height = Math.round(52 * windows.d);
    for (const side of ["left", "right"] as const) {
      const seat = seatWindows[side];
      const { bit } = seat;
      if (reunion ? reunion.side !== side : !(sides & bit)) {
        lights.get(bit)?.remove();
        lights.delete(bit);
        continue;
      }
      let pane = lights.get(bit);
      if (!pane) {
        pane = document.createElement("canvas");
        pane.className = "lit-window";
        pane.setAttribute("aria-hidden", "true");
        lights.set(bit, pane);
        scene.append(pane);
      }
      const center = windows.transformPoint(seat);
      const x = center.x - width / 2, y = center.y - height / 2;
      if (pane.width !== width) pane.width = width;
      if (pane.height !== height) pane.height = height;
      const pen = pane.getContext("2d");
      pen?.drawImage(source, x, y, width, height, 0, 0, width, height);
      // The canvas can resize between two paints. Project its crop in
      // relative coordinates so even a parked train keeps its light.
      pane.style.left = 100 * x / source.width + "%";
      pane.style.width = 100 * width / source.width + "%";
      pane.style.setProperty("--pane-y", String(y / source.height));
      pane.style.setProperty("--pane-height", String(height / source.height));
      pane.style.opacity = String(fade);
    }
  };
}

// One canvas stays behind the scrolling text for the entire listening session.
export function journeyView(
  scroller: HTMLElement,
  reduced: MediaQueryList,
  stamp?: Stamp,
  scrubber?: Scrubber,
) {
  dismiss?.();
  const box = document.createElement("div");
  box.className = "rail-scene";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const status = document.createElement("div");
  status.className = "rail-status";
  status.setAttribute("role", "status");
  status.textContent = t("Buscando letra");
  for (let i = 0; i < 3; i++) status.append(document.createElement("i"));
  box.append(canvas, status);
  const light = windowLights(box, canvas);
  scroller.before(box);

  let trip: Trip | undefined;
  const gesture = scrubber && trainDrag(scroller, box, scrubber, () => trip);
  let delay = 0;
  let last: Frame | undefined;
  let nextPaint = 0;
  let backdrop = false;
  let plain = false;

  function lyrics(mode: LyricView) {
    gesture?.reset();
    light();
    plain = mode === "plain";
    backdrop = mode !== "scenery";
    box.classList.toggle("plain", plain);
    box.classList.toggle("backdrop", backdrop);
    box.classList.toggle("scenery", !backdrop);
    nextPaint = 0;
  }

  function reveal(id: string, season?: Season, tempo?: () => Promise<number | null>) {
    gesture?.reset();
    window.clearTimeout(delay);
    status.setAttribute("aria-hidden", "true");
    box.classList.remove("looking");
    box.classList.remove("scenery", "plain");
    plain = false;
    box.classList.toggle("instrumental", !!tempo);
    backdrop = !tempo;
    box.classList.toggle("backdrop", backdrop);
    box.classList.add("visible");
    nextPaint = 0;
    trip ??= journey(canvas, id, undefined, season, stamp);
    trip.confirm(id, tempo, season);
  }

  return {
    adopt(id: string, car: Carriage) {
      trip?.adopt(id, car);
    },
    relabel() {
      status.firstChild!.nodeValue = t("Buscando letra");
    },
    search(id: string, season?: Season) {
      gesture?.reset();
      light();
      window.clearTimeout(delay);
      box.classList.remove("instrumental", "scenery");
      box.classList.add("looking");
      status.removeAttribute("aria-hidden");
      box.classList.toggle("continuing", !!trip);
      if (trip) {
        trip.begin(id, season);
        // A quick lyrics-to-lyrics handoff must never flash the full panorama.
        if (backdrop)
          delay = window.setTimeout(() => {
            backdrop = false;
            box.classList.remove("backdrop");
          }, 720);
      } else {
        delay = window.setTimeout(() => {
          trip = journey(canvas, id, undefined, season, stamp);
          box.classList.add("visible");
          if (last) trip.paint(...last);
        }, 180);
      }
    },
    confirm(id: string, season: Season | undefined, tempo: () => Promise<number | null>) {
      reveal(id, season, tempo);
    },
    vocals(id: string, season?: Season) {
      reveal(id, season);
    },
    lyrics,
    skip(direction: Direction) {
      gesture?.reset();
      if (!reduced.matches) trip?.skip(direction);
    },
    cancelSkip() {
      trip?.cancelSkip();
    },
    repeat() {
      gesture?.reset();
      trip?.repeat();
    },
    paint(...frame: Frame) {
      last = frame;
      if (backdrop && plain) return;
      // Only the very faint background runs at half rate. Text and scrubbing
      // continue on the player's original clock.
      if (backdrop && frame[3] && !frame[4]) {
        const now = performance.now();
        if (now < nextPaint) return;
        nextPaint = now + 55;
      }
      const notice = trip?.paint(...frame);
      // Match the thumbnail's frame rate while the glass is in focus.
      if (notice && !reduced.matches) nextPaint = 0;
      light(notice);
    },
    dispose(fade: boolean) {
      gesture?.dispose();
      light();
      window.clearTimeout(delay);
      trip?.dispose();
      status.setAttribute("aria-hidden", "true");
      box.classList.remove("looking");
      if (!fade || !trip || reduced.matches || document.hidden || !box.animate) {
        box.remove();
        return;
      }
      // A failed lookup still fades gently into the missing-lyrics actions.
      const animation = box.animate([{ opacity: 0 }], {
        duration: 340,
        easing: "ease-out",
        fill: "forwards",
      });
      const finish = () => {
        if (dismiss !== finish) return;
        dismiss = undefined;
        box.remove();
      };
      dismiss = finish;
      animation.onfinish = animation.oncancel = finish;
    },
  };
}

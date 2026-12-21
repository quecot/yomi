import { daylight, mix, type Daylight } from "./daylight";
import { box, path, ramp, sparkle, type Pen } from "./ink";
import { liveries } from "./liveries";
import { drawSeat, windowGlass, windowTrim } from "./passengers/render";
import type { Encounter, PassengerId } from "./passport-state";

const ink = "#231e3d";
const unpainted = ["#515868", "#333743", "#676e7b", "#303346"];

function panel(c: Pen, trip?: Encounter, sky?: Daylight) {
  // Keep the original enamel on every device. Old tickets have no paint
  // information, so they use the classic red train.
  const [paint, shade, band, roof] = trip
    ? liveries[trip.paint ?? 0]
    : unpainted;
  box(c, -40, -18, 80, 40, 0, ink);
  box(c, -40, -17, 80, 37.4, 0, shade);
  box(c, -40, -17, 80, 35.8, 0, paint);
  box(c, -40, -16, 80, 29.9, 0, band);
  box(c, -40, -16, 80, 3.3, 0, "#28184038");
  box(c, -40, -20.5, 80, 5.6, 0, ink);
  box(
    c,
    -40,
    -19.4,
    80,
    3.2,
    0,
    ramp(c, -19.4, -16, mix(roof, "#d2e6ff", 0.56), roof),
  );
  if (sky?.season === "winter") {
    box(c, -40, -21.1, 80, 2.3, 1, sky.p.snow);
    for (const x of [-27, -24.5, 14])
      box(c, x, -20, 1.65, 2.3, 0.82, sky.p.snow);
  }
  for (const x of [-24.5, 23.7]) {
    box(c, x, -14.9, 0.78, 35.3, 0.35, "#28184045");
    box(c, x + 0.78, -14.9, 0.5, 34, 0.25, "#ffffff57");
  }
  box(c, -40, 14, 80, 0.55, 0, "#fffce686");
  if (trip) sparkle(c, 0, 17.1, 2.34, "#fff1c3");
}

function pane(
  c: Pen,
  id: PassengerId,
  look: number,
  unlocked: boolean,
  time: number,
  sky?: Daylight,
) {
  if (unlocked) {
    box(c, -17.5, -13.5, 35, 27, 8, windowGlass(c, sky?.light ?? 1), ink, 2.7);
    drawSeat(c, id, look, time);
    if (sky) {
      path(c, "#ffffff60", [-13.1, -9.4, -10, -11.5, -4.4, -11.5, -10, -8]);
      path(c, "#ffffff44", [-9, -8, -3.5, -11.5, -1.5, -11.5, -7.4, -8]);
    }
    windowTrim(c, { id }, look, time);
  } else {
    // Isolate source-in inside the pane so it cannot tint the bodywork.
    box(c, -17.5, -13.5, 35, 27, 8, "#14161b", "#14161b", 2.7);
    c.save();
    c.beginPath();
    c.roundRect(-16.15, -12.15, 32.3, 24.3, 6.7);
    c.clip();
    c.clearRect(-20, -16, 40, 32);
    drawSeat(c, id, look, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#1b1e24";
    c.fillRect(-20, -16, 40, 32);
    c.globalCompositeOperation = "destination-over";
    c.fillStyle = ramp(c, -14, 14, "#49505b", "#373b42");
    c.fillRect(-20, -16, 40, 32);
    c.restore();
    c.fillStyle = "#c5ccd3";
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = "700 11px -apple-system, sans-serif";
    c.fillText("?", 0, 1);
  }
}

export function drawPortrait(
  canvas: HTMLCanvasElement,
  id: PassengerId,
  look: number,
  unlocked: boolean,
  time = 0,
  viewportWidth = 40,
) {
  const c = canvas.getContext("2d");
  if (!c) return;
  c.save();
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.translate(canvas.width / 2, canvas.height / 2);
  const scale = canvas.width / viewportWidth;
  c.scale(scale, scale);
  c.lineJoin = c.lineCap = "round";
  pane(c, id, look, unlocked, time);
  c.restore();
}

// Only the detail view shows the carriage. Freeze the light at the time of
// the first trip even if the viewer is currently in another time zone.
export function carriagePortrait(
  canvas: HTMLCanvasElement,
  id: PassengerId,
  look: number,
  trip?: Encounter,
) {
  const c = canvas.getContext("2d");
  const local = trip && new Date(trip.at - trip.zone * 60000);
  const sky =
    local &&
    daylight(
      new Date(
        local.getUTCFullYear(),
        local.getUTCMonth(),
        local.getUTCDate(),
        local.getUTCHours(),
        local.getUTCMinutes(),
      ),
      trip.season,
    );
  return (time = 0) => {
    if (!c) return;
    c.save();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.translate(canvas.width / 2, canvas.height / 2);
    const scale = canvas.width / 80;
    c.scale(scale, scale);
    c.lineJoin = c.lineCap = "round";
    panel(c, trip, sky);
    c.save();
    c.scale(0.94, 0.94);
    pane(c, id, look, !!trip, time, sky);
    c.restore();
    const edges = c.createLinearGradient(-40, 0, 40, 0);
    edges.addColorStop(0, "#0000");
    edges.addColorStop(0.06, "#0001");
    edges.addColorStop(0.18, "#000d");
    edges.addColorStop(0.25, "#000");
    edges.addColorStop(0.75, "#000");
    edges.addColorStop(0.82, "#000d");
    edges.addColorStop(0.94, "#0001");
    edges.addColorStop(1, "#0000");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = edges;
    c.fillRect(-40, -22, 80, 44);
    c.restore();
  };
}

import { dot, glow, ramp, sparkle, type Pen } from "../ink";
import { mix } from "../daylight";
import type { Carriage } from "../carriage";
import { costume } from "./calendar";
import { portraits, type Rider, type Passenger } from "./catalogue";
import { rarity } from "../boarding";
import type { Discovery } from "./encounter";

const trims = {
  special: ["#40d5ee", "#c7ffff"],
  rare: ["#ab7afa", "#f8d7ff"],
  secret: ["#ffad28", "#fff592"],
  winter: ["#41cb99", "#ff696c"],
  spooky: ["#ff8937", "#c597ff"],
  festival: ["#ff7694", "#ffe7ac"],
} as const;

export function finish(rider: Pick<Rider, "id">, look: number) {
  if (look === 3) return "secret";
  if (look === 5) {
    if (["deer", "penguin", "kappa", "seal", "sheep"].includes(rider.id))
      return "winter";
    if (["bat", "fox", "ghost", "hedgehog", "tengu"].includes(rider.id))
      return "spooky";
    return "festival";
  }
  if (look === 2) return "special";
  return rarity(rider.id);
}

// A moving highlight cut into the enamel around the pane, not across the
// face. Every light follows the playhead, including pause, seek and replay.
export function windowTrim(c: Pen, rider: Pick<Rider, "id">, look: number, t: number) {
  const style = finish(rider, look);
  if (style === "regular") return;
  const [base, light] = trims[style];
  const gold = style === "secret",
    holiday = look === 5;
  const pulse = (Math.sin(t * 2.6) + 1) / 2;
  c.save();
  c.beginPath();
  c.roundRect(-16.55, -12.55, 33.1, 25.1, 7);
  c.strokeStyle = base;
  c.lineWidth = gold ? 1.85 : 1.3;
  c.stroke();
  c.save();
  c.setLineDash([gold ? 16 : 10, gold ? 36 : 42]);
  c.lineDashOffset = -t * (gold ? 23 : 15);
  c.lineWidth = gold ? 1.55 : 1.12;
  c.strokeStyle = light;
  c.stroke();
  c.restore();
  if (holiday) {
    // Tiny bulbs on the metal lip, clear of ears and headdresses.
    for (let j = -2; j <= 2; j++) {
      const x = j * 5.8,
        y = -12.95 + (Math.abs(j) === 2 ? 0.36 : 0);
      const color = j % 2 ? base : light;
      dot(c, x, y, 1.73, "#2a2144");
      const phase = 0.5 + 0.5 * Math.cos(t * 2.5 + j * 1.21);
      dot(c, x, y, 1.3, color);
      dot(c, x - 0.18, y - 0.17, 0.32 + 0.53 * phase, "#fffcec");
    }
  } else {
    const strong = gold || look === 2 || style === "rare";
    const intensity = gold ? 1.32 : strong ? 1.05 : 0.78;
    const x = 14.48,
      y = -10.45;
    glow(c, x, y, 6.5 * intensity, light + "a5");
    sparkle(c, x, y, (2.85 + 1.9 * pulse) * intensity, base);
    sparkle(c, x, y, (2.12 + 1.64 * pulse) * intensity, "#fffff2");
    if (strong) {
      sparkle(c, -14.25, 10.47, (3.95 - 1.8 * pulse) * intensity, light);
      sparkle(c, -14.25, 10.47, (2.68 - 1.28 * pulse) * intensity, "#ffffff");
    }
    if (gold) {
      glow(c, -13, 9.6, 7.7, "#ffb82b82");
      for (let i = 0; i < (rider.id === "kappa" ? 4 : 2); i++) {
        const u = (t * 0.53 + i * 0.38) % 1;
        const px = (i % 2 ? 1 : -1) * (10.45 + Math.sin(u * 4.4 + i) * 1.4);
        const py = -11.5 - 9 * u;
        const r = Math.sin(u * Math.PI) * 2.9;
        sparkle(c, px, py, r, "#ffc13c");
        sparkle(c, px, py, r * 0.62, "#ffffcc");
      }
    }
  }
  c.restore();
}

export function windowGlass(c: Pen, light: number, center = 0) {
  return ramp(
    c, center - 14.5, center + 14.5,
    mix("#dc824c", "#3e82b3", light),
    mix("#ffca71", "#95dee7", light),
    mix("#ffecae", "#e0f7da", light),
  );
}

export function drawSeat(c: Pen, id: Passenger, look: number, t: number) {
  c.save();
  c.beginPath();
  c.roundRect(-16.15, -12.15, 32.3, 24.3, 6.7);
  c.clip();
  c.translate(0, 4.1);
  portraits[id].draw(c, look, t);
  c.restore();
}

// A single lime glint runs over the rim when a new ticket is stamped.
function firstRide(c: Pen, progress: number) {
  c.save();
  c.globalAlpha *= Math.sin(Math.PI * progress);
  c.beginPath();
  c.roundRect(-17.5, -13.55, 35, 27.1, 8);
  c.lineWidth = 1.9;
  c.strokeStyle = "#dcff83";
  c.setLineDash([26, 84.5]);
  c.lineDashOffset = 26 - progress * 139;
  c.stroke();
  for (const [x, y, delay] of [[-13, -14, 0], [12, -13, .2], [16, 7, .42]]) {
    const p = (progress - delay) / .55;
    if (p <= 0 || p >= 1) continue;
    const r = 5.8 * Math.sin(Math.PI * p);
    sparkle(c, x, y - p * 4, r, "#d9fe75");
    sparkle(c, x, y - p * 4, r * .64, "#fffff2");
  }
  c.restore();
}

// Carriage coordinates shared by the passengers, the return stamp and the
// small clear patches in the lyric backdrop.
export const seatWindows = {
  left: { x: 54.5, y: -44.5, bit: 1 },
  right: { x: 94.5, y: -44.5, bit: 2 },
} as const;

export function drawPassengers(
  c: Pen,
  car: Carriage,
  active: ReadonlySet<Passenger>,
  t: number,
  discovery?: Discovery,
) {
  for (const side of ["left", "right"] as const) {
    const rider = car[side];
    const look = costume(rider, active);
    const age = t + (side === "left" ? 0 : 0.83);
    const { x, y, bit } = seatWindows[side];
    c.save();
    c.translate(x, y);
    drawSeat(c, rider.id, look, age);
    windowTrim(c, rider, look, age);
    if (discovery && (discovery.sides & bit))
      firstRide(c, discovery.progress);
    c.restore();
  }
}

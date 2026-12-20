import { board, coats, liveries, type Carriage } from "./carriage";
import { costume } from "./passengers/calendar";
import { portraits, type Passenger } from "./passengers/catalogue";
import { windowTrim } from "./passengers/render";
import { conductor } from "./railway";
import { clamp, lerp, mix, smooth } from "./daylight";
import { box, dot, glow, oval, path, ramp, tau, type Pen } from "./ink";

// World coordinates are in the plane of the record. Distance follows two
// tangent approaches and a full lap, so the wheels never slide in a bend.
export const pitch = 0.455;
const up = Math.sqrt(1 - pitch * pitch);
export const radius = 140;
const turn = 0.735;
export const junction = radius * turn;
const approach = junction + 68;
const easingRadius = 96;
export const circuit = 18;
export const loopLength = radius * tau;
const stop = -48;
const ink = "#211c37";

export function rail(at: number, out = 0): { x: number; z: number } {
  // The same switch is visited twice. Unwrap the distance so each axle
  // follows its own route through it, even when the car straddles the joint.
  if (at >= -junction && at <= loopLength + junction) {
    const angle = at / radius;
    return {
      x: (radius + out) * Math.sin(angle),
      z: (radius + out) * Math.cos(angle),
    };
  }
  return spur(at < 0 ? at : at - loopLength, out);
}

function spur(at: number, out: number): { x: number; z: number } {
  // Return to horizontal beyond the record, including on wide displays.
  if (Math.abs(at) > approach) {
    const rest = Math.abs(at) - approach;
    const bend = Math.max(0, turn - rest / easingRadius);
    const edge = spur(approach, out);
    return {
      x:
        Math.sign(at) *
        (edge.x +
          (easingRadius - out) * (Math.sin(turn) - Math.sin(bend)) +
          Math.max(0, rest - turn * easingRadius)),
      z: edge.z + (easingRadius - out) * (Math.cos(turn) - Math.cos(bend)),
    };
  }
  const angle = Math.sign(at) * turn;
  const extra = at - angle * radius;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  return {
    x: (radius + out) * sin + cos * extra,
    z: (radius + out) * cos - sin * extra,
  };
}

// The idle record has no Spotify track. Give it the same odds on every
// entrance, keeping the cast fixed throughout a lap, even during a resize.
let lastLap: number | undefined;
let idleCar: Carriage | undefined;
const noHolidays = new Set<Passenger>();
function lapTicket(lap: number) {
  if (!idleCar || lastLap !== lap) {
    idleCar = board(idleCar);
    lastLap = lap;
  }
  return idleCar;
}

function bump(t: number, when: number, duration: number) {
  const d = (t - when) / duration;
  return Math.abs(d) < 1 ? (1 + Math.cos(d * Math.PI)) / 2 : 0;
}

export function toyMotion(
  elapsed: number,
  halfWidth: number,
  active: ReadonlySet<Passenger> = noHolidays,
) {
  const lap = Math.floor(elapsed / circuit);
  const t = elapsed - lap * circuit;
  const straight = approach + turn * easingRadius;
  const nominalHalfWidth = 201;
  const limit = straight + nominalHalfWidth + 67 - spur(straight, 0).x;
  const extra = Math.max(0, halfWidth - nominalHalfWidth);
  const u = clamp(t / 2.48);
  const run = u * (0.91 + u * (1.18 - 1.09 * u));
  const delay = Math.max(0, t - 2.48);
  // Slightly overshoot the stop, settle on the springs, rock back to set off.
  const settle =
    (1 + 6.5 * delay) * Math.exp(-6.5 * delay) * Math.cos(6.6 * delay);
  // Integrated smoothstep accelerates from rest to a steady rolling speed.
  // Wider screens lengthen the approaches, never the trip around the record.
  const depart = 5.54,
    accelerate = 1.22;
  const leave = Math.max(0, t - depart);
  const ramp = clamp(leave / accelerate);
  const cruise = Math.max(0, leave - accelerate);
  const travel = Math.min(
    1,
    (accelerate * ramp ** 3 * (1 - ramp / 2) + cruise) /
      (16.62 - depart - accelerate / 2),
  );
  const distance =
    lerp(-limit, stop, run) +
    4.4 * settle * run -
    3.1 * smooth((t - 5.14) / 0.4) +
    (loopLength + limit - stop + 3.1) * travel;
  const extend = (d: number) =>
    extra * smooth((d - junction) / (limit - junction));
  const at = distance + extend(distance - loopLength) - extend(-distance);
  const rolling = 1 - smooth((t - 1.97) / 0.56) + smooth((t - 5.54) / 0.86);
  const joint = (axle: number) =>
    bump(at + axle, -approach, 20) + bump(at + axle, loopLength + approach, 20);
  const lean =
    0.027 * (joint(29) - joint(-29)) -
    0.072 * bump(t, 2.42, 0.34) +
    0.041 * bump(t, 2.77, 0.23) -
    0.017 * bump(t, 3.01, 0.15) +
    0.046 * bump(t, 5.75, 0.35) -
    0.013 * bump(t, 6.13, 0.23);
  const bounce =
    rolling * (0.48 * Math.sin(at * 0.16) + 0.19 * Math.sin(at * 0.45)) +
    1.25 * (joint(29) + joint(-29)) -
    1.4 * bump(t, 2.51, 0.18) +
    0.9 * bump(t, 2.73, 0.17) -
    1.2 * bump(t, 5.47, 0.19);
  const wave = smooth((t - 3.06) / 0.28) * (1 - smooth((t - 4.61) / 0.26));
  return { t, at, lean, bounce, wave, car: lapTicket(lap), active };
}

type Motion = ReturnType<typeof toyMotion>;

// Local length, width and height axes after steering and suspension pitch.
// All three faces use the same projected corners, including the curved roof.
function pose(m: Motion) {
  const rear = rail(m.at - 29),
    front = rail(m.at + 29);
  const a = Math.atan2(rear.z - front.z, front.x - rear.x);
  const ca = Math.cos(a),
    sa = Math.sin(a);
  const ct = Math.cos(m.lean),
    st = Math.sin(m.lean);
  const x = (front.x + rear.x) * 0.5;
  const y = (front.z + rear.z) * 0.5 * pitch;
  const ux = ca * ct,
    uy = -sa * pitch * ct - up * st;
  const vx = sa,
    vy = ca * pitch;
  const hx = -ca * st,
    hy = sa * pitch * st - up * ct;
  const ox = x - 19 * hx,
    oy = y - (19 + m.bounce) * up - 19 * hy;
  return {
    x,
    y,
    ca,
    sa,
    hornX: ox + 33 * ux + 4 * vx + 51 * hx,
    hornY: oy + 33 * uy + 4 * vy + 51 * hy,
    side(c: Pen, width: number) {
      c.transform(ux, uy, -hx, -hy, ox + width * vx, oy + width * vy);
    },
    end(c: Pen, length: number) {
      c.transform(vx, vy, -hx, -hy, ox + length * ux, oy + length * uy);
    },
    top(c: Pen, height: number) {
      c.transform(ux, uy, vx, vy, ox + height * hx, oy + height * hy);
    },
  };
}

type Pose = ReturnType<typeof pose>;

function runningGear(c: Pen, p: Pose, at: number) {
  c.save();
  c.transform(p.ca, -p.sa * pitch, p.sa, p.ca * pitch, p.x, p.y);
  oval(c, 1, 4, 58, 22, "#09082060");
  oval(c, 0, 2, 51, 17, "#080716a6");
  box(c, -41, -12, 82, 24, 7, "#17162c");
  c.restore();
  for (const axle of [-29, 29]) {
    const front = rail(at + axle + 1),
      rear = rail(at + axle - 1);
    const a = Math.atan2(rear.z - front.z, front.x - rear.x);
    const center = rail(at + axle, Math.cos(a) > 0 ? 10 : -10);
    c.save();
    c.transform(
      Math.cos(a),
      -Math.sin(a) * pitch,
      0,
      up,
      center.x,
      center.z * pitch,
    );
    box(c, -12, -13, 24, 8, 3, ink);
    for (const x of [-6.3, 6.3]) {
      dot(c, x, -5.4, 5.8, "#16152b");
      dot(c, x, -5.4, 4, "#75708d");
      dot(c, x, -5.4, 2.9, "#36314c");
      dot(c, x, -5.4, 1.35, "#f8bc65");
      const phase = at / 5.4;
      dot(
        c,
        x + 2.8 * Math.cos(phase),
        -5.4 + 2.8 * Math.sin(phase),
        0.73,
        "#fff1db",
      );
    }
    c.restore();
  }
}

// Swept, rounded enamel sections. Small overlaps hide seams on Retina displays.
function shell(
  c: Pen,
  p: Pose,
  length: number,
  width: number,
  r: number,
  bottom: number,
  top: number,
  color: string,
  lid = color,
) {
  const gradient = c.createLinearGradient(p.x - 54, 0, p.x + 54, 0);
  gradient.addColorStop(0, mix(color, "#211648", 0.28));
  gradient.addColorStop(0.15, mix(color, "#fff4d7", 0.13));
  gradient.addColorStop(0.64, color);
  gradient.addColorStop(0.94, mix(color, "#411538", 0.24));
  gradient.addColorStop(1, mix(color, "#211648", 0.4));
  // Gradients follow the local plane. A few projected slices suffice because
  // each one overlaps the previous one by almost the full depth of the car.
  const slices = Math.max(1, Math.ceil((top - bottom) / 1.35));
  for (let step = 0; step <= slices; step++) {
    c.save();
    p.top(c, lerp(bottom, top, step / slices));
    c.beginPath();
    c.roundRect(-length, -width, 2 * length, 2 * width, r);
    c.restore();
    c.fillStyle = step === slices ? lid : gradient;
    c.fill();
  }
}

function friends(c: Pen, m: Motion) {
  const { t, car, wave } = m;
  const glass = ramp(c, -35, -15, "#332d54", "#586599", "#99ccdd");
  for (let i = 0; i < 3; i++) {
    const x = [-27.5, -2.5, 25.5][i];
    const width = i === 2 ? 26.6 : 21;
    const rider = i === 0 ? car.left : car.right;
    const look = costume(rider, m.active);
    const age = t + i * 0.83;
    box(c, x - width / 2, -34.8, width, 18.5, 5.2, glass, ink, 1.65);
    c.save();
    c.clip();
    const hop = 2.2 * bump(t, 2.61 + i * 0.09, 0.22);
    c.translate(x, -23.4 + 0.45 * Math.cos(t * 3 + i) + m.lean * 18 - hop);
    if (i === 2) {
      c.translate(-1, -1.2 * wave);
      c.scale(0.67, 0.67);
      c.rotate(-0.093 * wave + m.lean);
      conductor(c, car);
      for (const dir of [-1, 1]) {
        if (bump(t, 2.54, 0.115) || (bump(t, 4.12, 0.15) && dir === 1))
          path(c, ink, [dir * 5 - 1.6, 0, dir * 5 + 1.6, 0], 1.5);
        else oval(c, dir * 5, 0, 1.38, 1.8, ink);
      }
    } else {
      c.scale(0.66, 0.66);
      c.rotate(m.lean * 2.8 + 0.085 * Math.sin(t * 2.7 + i));
      portraits[rider.id].draw(c, look, age);
    }
    c.restore();
    if (i !== 2) {
      c.save();
      c.translate(x, -25.55);
      c.scale(width / 35, 18.5 / 27);
      windowTrim(c, rider, look, age);
      c.restore();
    }
    box(c, x - width * 0.37, -33.7, width * 0.68, 1, 0.5, "#fff9e543");
  }
  c.save();
  c.translate(33.9 + wave * Math.sin(10.8 * t) * 1.9, -17.5 - wave * 5);
  c.rotate(wave * Math.sin(10.8 * t) * 0.53);
  box(c, -2.9, -3.25, 5.8, 6.8, 2.8, coats[car.coat][0], ink, 0.94);
  dot(c, 0, 0.35, 1.22, "#f79183");
  c.restore();
}

function cab(c: Pen, p: Pose, m: Motion) {
  const [paint, shade, band, roof] = liveries[m.car.paint];
  shell(c, p, 48, 14.5, 6, 5.7, 9, ink);
  shell(c, p, 50, 16, 6.8, 8, 12, shade);
  shell(c, p, 50, 16, 6.8, 11, 16, paint);
  shell(c, p, 50, 16, 6.8, 14.5, 37.8, band);
  shell(c, p, 50, 16, 6.8, 36.8, 40, paint);
  if (Math.abs(p.ca) > 0.01) {
    c.save();
    p.side(c, p.ca > 0 ? 16.06 : -16.06);
    box(c, -40, -38.5, 80, 1.1, 0.54, "#ffffff66");
    box(c, -37, -13, 74, 1.1, 0.55, "#fff4ba80");
    friends(c, m);
    c.restore();
  }
  if (Math.abs(p.sa) > 0.012) {
    c.save();
    p.end(c, p.sa < 0 ? 50.1 : -50.1);
    box(
      c,
      -11.4,
      -35,
      22.8,
      17.5,
      4.8,
      ramp(c, -35, -18, "#29284a", "#92bacf"),
      ink,
      1.45,
    );
    path(c, "#fff9d763", [-8, -20, 2, -33, 7, -33, -3, -20]);
    path(c, ink, [0, -34, 0, -18], 1.3);
    for (const side of [-8, 8]) {
      dot(c, side, -12.8, 2.88, ink);
      dot(c, side, -12.8, 2.05, p.sa < 0 ? "#fff5ab" : "#ff7965");
    }
    box(c, -6, -41, 12, 5, 2, ink);
    box(c, -4, -39.6, 8, 2.2, 1.1, "#ffc04e");
    c.restore();
  }
  shell(c, p, 50.5, 16.7, 7.5, 39.4, 41, ink);
  shell(c, p, 50, 16.6, 7.5, 41, 43, roof, mix(roof, "#cbcbea", 0.47));
  c.save();
  p.top(c, 43.15);
  box(
    c,
    -47.8,
    -14.6,
    95.6,
    29.2,
    6.8,
    ramp(c, -15, 15, "#ede9fe", "#b7bad9", "#8188af"),
  );
  box(c, -44, -13.3, 88, 1.55, 0.7, "#fffffa");
  box(c, -36, -7, 29, 17, 3, "#44456d7a");
  box(c, -37.5, -9.5, 29, 16, 3.4, "#f1edff");
  for (let x = -34; x < -11; x += 4) box(c, x, -6, 1.8, 9.2, 0.8, "#7e82a8");
  for (const z of [-7, 5]) box(c, 6, z, 22, 1.45, 0.7, "#6f70978c");
  c.restore();
  c.save();
  c.translate(p.hornX, p.hornY + 8 * up);
  const toot = bump(m.t, 3.28, 0.12) + bump(m.t, 3.71, 0.12);
  c.scale(1, up * (1 + toot * 0.26));
  box(c, -2.4, -6, 5, 6, 1.7, "#ba5331");
  box(c, -3, -7.5, 6.3, 5.2, 2.2, "#ffb53b");
  dot(c, -0.7, -6.25, 1.05, "#fff9ae");
  c.restore();
  if (p.sa < -0.18) {
    c.save();
    p.end(c, 50.6);
    glow(c, 7.9, -12.7, 10, "#ffd56983");
    c.restore();
  }
}

export function note(
  c: Pen,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  oval(c, -3.8, 4.1, 3.55, 2.85, color, -0.3);
  box(c, -2.4, -7.5, 2.05, 11.7, 0.92, color);
  path(c, color, [-2.35, -7.3, 4.6, -5.3, 4.3, -1.2, -2.35, -3.25]);
  c.restore();
}

export function miniature(c: Pen, m: Motion, halfWidth: number) {
  if (Math.abs(rail(m.at).x) > halfWidth + 62) return;
  const p = pose(m);
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  runningGear(c, p, m.at);
  cab(c, p, m);
  for (const [start, direction] of [
    [3.28, -1],
    [3.71, 1],
  ]) {
    const u = (m.t - start) / 1.32;
    if (u <= 0 || u >= 1) continue;
    c.save();
    c.translate(
      p.hornX - (direction === 1 ? 32 : 65) * u - 5 * Math.sin(u * tau),
      p.hornY - 63 * u * (1.55 - 0.55 * u),
    );
    c.rotate(direction * 0.24 + 0.26 * Math.sin(u * tau));
    c.globalAlpha = 1 - smooth((u - 0.65) / 0.35);
    const s =
      (direction === 1 ? 0.88 : 0.73) *
      (smooth(u * 6) + 0.18 * bump(u, 0.17, 0.12));
    note(c, 0, 1, s * 1.22, ink);
    note(c, 0, 0, s, direction === 1 ? "#ffb9d5" : "#ffdf62");
    c.restore();
  }
  c.restore();
}

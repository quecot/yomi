import type { Portrait } from "./types";
import { box, dot, oval, path, taper, type Pen } from "../ink";

const ink = "#231e3d",
  milk = "#fff5d3";
const { sin, cos, PI } = Math;

function pair(c: Pen, draw: (side: number) => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(side);
    c.restore();
  }
}

function fill(c: Pen, color: string) {
  c.fillStyle = color;
  c.fill();
}

function stroke(c: Pen, color: string, size: number) {
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = size;
  c.strokeStyle = color;
  c.stroke();
}

// All eyes face in the same direction even when the cheek is mirrored.
function cheek(
  c: Pen,
  x: number,
  y: number,
  side: number,
  t: number,
  mood: "alert" | "wink" | "smile" | "dream" = "alert",
  blush = "#ff907e",
  gaze = 0,
) {
  oval(c, x + 2.24, y + 2.45, 2, 1.08, blush);
  if (mood === "dream" || mood === "smile" || (mood === "wink" && side > 0)) {
    const bend = mood === "dream" ? 1 : -1;
    taper(
      c,
      ink,
      x - 1.62,
      y - 0.2 * bend,
      x,
      y + 1.9 * bend,
      x + 1.62,
      y - 0.2 * bend,
      0.57,
      0.57,
    );
  } else {
    const open = 1 - 0.87 * Math.max(0, (sin(1.7 * t - 1) - 0.987) / 0.013);
    oval(c, x + gaze * side, y, 1.44, 1.82 * open, ink);
    if (open > 0.4)
      dot(c, x + gaze * side - 0.42, y - 0.62 * open, 0.46 * open, "#fff");
  }
}

function nose(c: Pen, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x - r, y);
  c.bezierCurveTo(x - r, y - r * 0.87, x + r, y - r * 0.87, x + r, y);
  c.bezierCurveTo(
    x + r,
    y + r * 0.42,
    x + r * 0.42,
    y + r * 0.96,
    x,
    y + r * 0.96,
  );
  c.bezierCurveTo(x - r * 0.42, y + r * 0.96, x - r, y + r * 0.42, x - r, y);
  fill(c, ink);
}

function ranger(c: Pen, t: number) {
  c.save();
  c.rotate(-0.075 + 0.036 * sin(2.8 * t));
  oval(c, 0, -7, 11.9, 2.13, "#11533d");
  c.beginPath();
  c.moveTo(-8.2, -7.6);
  c.lineTo(-6, -13.45);
  c.bezierCurveTo(-4.8, -16.7, -2.1, -14.2, 0, -14.2);
  c.bezierCurveTo(2.5, -14.2, 4.6, -16.5, 6.05, -13.4);
  c.lineTo(8.2, -7.6);
  fill(c, "#30845b");
  path(c, "#ffbe48", [-7.1, -10.6, 7.1, -10.6, 7.9, -8.2, -7.9, -8.2]);
  oval(c, 0, -7.96, 12.65, 1.32, "#52ac67");
  dot(c, 0, -10.44, 2.76, "#ffe08a");
  path(c, "#166246", [0, -12.42, -1.75, -9.4, 1.75, -9.4]);
  box(c, -0.39, -9.5, 0.78, 1.1, 0.15, "#166246");
  c.restore();
}

function honey(c: Pen, t: number) {
  // Honey runs over the crown, just short of the bear's eyes.
  const drop = 0.53 * sin(2 * t);
  c.beginPath();
  c.moveTo(-10.5, -4.1);
  c.bezierCurveTo(-6, -13.8, 7, -13.7, 10.4, -4.1);
  c.bezierCurveTo(10.65, -0.3, 7.22, 0.1, 7.25, -3.35);
  c.bezierCurveTo(7, -6.6, 4.95, -5, 3.27, -5.7);
  c.bezierCurveTo(0.4, -6.8, 2.95, -2.5 + drop, -0.12, -2.5 + drop);
  c.bezierCurveTo(-2.79, -2.5 + drop, -0.3, -6.4, -3.1, -6.24);
  c.bezierCurveTo(-6.94, -5.98, -5.2, -4.84, -7.65, -4.99);
  c.quadraticCurveTo(-9, -5.3, -10.5, -4.1);
  fill(c, "#ffbd19");
  taper(c, "#fff098", -6.13, -7.5, -3.86, -9.43, -1.86, -9.27, 0.53, 0.54);
  dot(c, -0.48, -3.91 + drop, 0.57, "#fff6af");
  dot(c, 8.61, -2.8, 0.58, "#fff6af");

  c.save();
  c.translate(3.92 + 1.45 * sin(t * 1.84), -10.88 + 0.61 * sin(4 * t));
  c.rotate(-0.3 + 0.16 * cos(3 * t));
  const flap = 0.52 + 0.28 * sin(15 * t);
  pair(c, () => oval(c, 0.97, -1.86, 1.14, 1.87, "#f4fffb", flap));
  oval(c, 0, 0, 2.88, 1.98, "#ffe13f");
  oval(c, 1.74, 0, 1.11, 1.62, ink);
  oval(c, -0.18, 0, 0.66, 1.98, ink);
  dot(c, -1.64, -0.23, 0.49, ink);
  c.restore();
}

function salmon(c: Pen, t: number) {
  c.save();
  c.translate(0.25, -9.31 + 0.33 * sin(t * 2.9));
  c.rotate(0.08 * cos(t * 2.9));
  c.save();
  c.translate(-6.64, 0);
  c.rotate(0.24 * sin(t * 6.4));
  c.beginPath();
  c.moveTo(0.62, 0);
  c.bezierCurveTo(-5.2, -5.7, -7.4, -4.6, -5.76, 0.17);
  c.bezierCurveTo(-7.4, 4.87, -5.2, 5.85, 0.62, 0);
  fill(c, "#f64f48");
  c.restore();
  taper(c, "#e84447", -0.31, -2.74, -1, -5.6, -4.1, -4.75, 1.72, 0.44);
  oval(c, 1.35, 0, 10.32, 4.34, "#ff7661");
  c.beginPath();
  c.moveTo(-8.83, 0.19);
  c.quadraticCurveTo(0.48, 2.89, 11.58, 0.28);
  c.bezierCurveTo(10.4, 5.76, -6.25, 5.84, -8.83, 0.19);
  fill(c, "#ffe7b3");
  for (const x of [-4.5, -1.6, 1.3])
    oval(c, x, -2.47, 0.65, 1.58, "#db364e", 0.25);
  taper(c, "#cb3650", 1.6, 0.68, 0.25, 0.47, -1.89, 1.92, 0.87, 0.51);
  dot(c, 7.3, -0.72, 1.1, ink);
  dot(c, 7.01, -1.11, 0.33, milk);
  c.restore();
}

function corn(c: Pen, t: number, fur: string) {
  c.save();
  c.translate(0.3 * sin(t * 5), 5.83 + 0.42 * cos(t * 5));
  c.rotate(-0.055 * cos(t * 3.8));
  oval(c, 0, 0.5, 10.62, 3.96, "#e67c18");
  for (let row = 0; row < 3; row++) {
    for (let k = -3; k <= 3; k++) {
      const x = k * 2.4;
      box(
        c,
        x - 1.13,
        -3 + row * 2.11 + 0.055 * k * k,
        2.26,
        1.98,
        0.68,
        row === 0 ? "#ffe862" : (row + k) % 2 ? "#ffc12d" : "#ffdb3d",
      );
    }
  }
  pair(c, () => {
    taper(c, "#45933d", 7.65, 2.42, 9.6, -0.9, 11.6, -3.54, 2.8, 0.36);
    taper(c, "#9dd632", 8.65, 2.42, 5.9, 1.38, 4.34, -0.98, 2.02, 0.19);
    oval(c, 10.4, 1.56, 2.73, 3.83, fur, 0.44);
  });
  c.restore();
}

function bonfire(c: Pen, t: number) {
  // A hand-held fountain of sparks and a little solstice-fire crest.
  const wind = 0.66 * sin(t * 5.3) + 0.23 * cos(t * 8);
  c.save();
  c.translate(-1, -5.71);
  c.beginPath();
  c.moveTo(-5.5, 0);
  c.quadraticCurveTo(-7.11, -2, -5.29 + wind, -6.4);
  c.quadraticCurveTo(-5.16, -4.28, -3.36, -3.96);
  c.bezierCurveTo(-1.36, -5.43, -3.33, -7.98, -2.32 + wind, -9.49);
  c.quadraticCurveTo(2.43, -7.53, 2.76, -4.08);
  c.quadraticCurveTo(4.52, -4.55, 4.69 + wind, -6.19);
  c.quadraticCurveTo(7.21, -2.71, 5.07, 0);
  fill(c, "#fb4422");
  c.beginPath();
  c.moveTo(-3.85, 0);
  c.quadraticCurveTo(-4.46, -1.87, -2.05, -3.4);
  c.lineTo(-1.07, -2.56);
  c.quadraticCurveTo(0.45, -4.31, -0.48 + wind * 0.47, -6.27);
  c.quadraticCurveTo(4.09, -3.62, 3.38, 0);
  fill(c, "#ffcf23");
  oval(c, 0, -0.96, 1.62, 1.99, "#fff19a", 0.22 * wind);
  box(c, -8.8, -0.8, 17.6, 1.94, 0.97, "#aa2832");
  box(c, -8.3, -0.54, 16.6, 0.72, 0.36, "#ffd161");
  c.restore();

  c.save();
  c.translate(9.83, 5.83);
  c.rotate(0.031 + 0.073 * sin(t * 2.8));
  box(c, -0.39, -12, 0.78, 13, 0.38, "#613546");
  oval(c, 0, 0, 2.43, 3.05, "#e09862", 0.3);
  c.translate(0, -12);
  const halo = c.createRadialGradient(0, 0, 1, 0, 0, 5.36);
  halo.addColorStop(0, "#fff093");
  halo.addColorStop(1, "#ff9b0000");
  dot(c, 0, 0, 5.36, halo);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.2 * PI + 0.07 * sin(5.8 * t);
    const reach = 3.53 + 0.87 * sin(10 * t + i * 2.19);
    taper(
      c,
      i % 2 ? "#fffef3" : "#ffbd24",
      1.25 * cos(a),
      1.25 * sin(a),
      2 * cos(a),
      2 * sin(a),
      reach * cos(a),
      reach * sin(a),
      0.45,
      0.18,
    );
  }
  dot(c, 0, 0, 1.4 + 0.24 * cos(8 * t), "#fff");
  c.restore();
}

function bear(c: Pen, look: number, t: number) {
  const guard = look === 1,
    sweet = look === 2,
    fish = look === 3,
    nibble = look === 4;
  const solstice = look === 5;
  const fur = fish
    ? "#fff9e7"
    : sweet
      ? "#e39847"
      : nibble
        ? "#b36640"
        : solstice
          ? "#df8345"
          : "#c37a49";
  const dark = fish ? "#dae0eb" : sweet ? "#bb6332" : "#894236";
  c.translate(0, 0.21 * sin(t * 2.5) - (nibble ? 1 : 0));
  c.rotate((sweet ? -0.074 : 0) + 0.022 * sin(t * 2));
  pair(c, (side) => {
    const wiggle = 0.24 * sin(t * 3.3 + side);
    dot(c, 9, -7.15 + wiggle, 4.4, fur);
    dot(c, 9, -7.15 + wiggle, 2.47, dark);
  });
  oval(c, 0, 1.14, 12.25, 11.2, fur);
  pair(c, (side) => {
    if (!sweet) oval(c, 4.97, -3.52, 1.4, 0.61, dark, -0.16);
    cheek(
      c,
      5.48,
      0.03,
      side,
      t,
      sweet ? "dream" : guard ? "wink" : solstice ? "smile" : "alert",
      fish ? "#ffa4a1" : "#ff9384",
    );
  });
  oval(c, 0, 3.33, 4.67, 3.96, fish ? "#cddce9" : "#ffe7b9");
  nose(c, 0, nibble ? 1.04 : 1.6, 1.97);
  if (sweet) {
    oval(c, 1.82, 5.18, 1.29, 1.6 + 0.27 * sin(4 * t), "#f44d65", -0.52);
  }
  if (fish) oval(c, 0, 5.38, 1.08, 1.2, ink);
  else if (!nibble) {
    c.beginPath();
    c.moveTo(0, 2.4);
    c.lineTo(0, 4.12);
    c.moveTo(-2.1, 4.99);
    c.quadraticCurveTo(-1.3, 5.07, 0, 4.12);
    c.quadraticCurveTo(1.3, 5.07, 2.1, 4.99);
    stroke(c, ink, 0.76);
  }
  if (guard) {
    pair(c, () => oval(c, 6.31, 8.24, 6.56, 1.95, "#ec4546", -0.27));
    dot(c, 0, 8.45, 2.3, "#ffc33a");
    ranger(c, t);
  }
  if (sweet) honey(c, t);
  if (fish) salmon(c, t);
  if (nibble) corn(c, t, fur);
  if (solstice) bonfire(c, t);
}

function maple(c: Pen, t: number) {
  c.save();
  c.translate(-4.3, -7.33);
  c.rotate(-0.47 + 0.14 * sin(t * 3.7));
  const red = "#ec353a";
  taper(c, red, 0, -0.6, 0.22, 2.95, 1.16, 4.78, 0.44, 0.34);
  path(
    c,
    red,
    [
      0, 2.14, -5.22, 2.3, -3.27, 0.8, -6.71, -1.49, -3.53, -1.5, -4.46, -5.43,
      -1.58, -3.19, 0, -7.93, 1.58, -3.19, 4.46, -5.43, 3.53, -1.5, 6.71, -1.49,
      3.27, 0.8, 5.22, 2.3,
    ],
  );
  taper(c, "#ffb634", 0, 1.29, 0, -1.16, 0, -5.28, 0.43, 0.05);
  pair(c, () =>
    taper(c, "#ff9b35", 0.12, 1.15, 1.73, 0.49, 4.31, -0.71, 0.31, 0.05),
  );
  c.restore();
}

function sakura(c: Pen, x: number, y: number, scale: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  for (let i = 0; i < 5; i++) {
    c.rotate(0.4 * PI);
    c.beginPath();
    c.moveTo(0, 0.3);
    c.bezierCurveTo(-2.43, -0.75, -2.24, -3.32, -0.58, -3.6);
    c.lineTo(0, -2.97);
    c.lineTo(0.58, -3.6);
    c.bezierCurveTo(2.24, -3.32, 2.43, -0.75, 0, 0.3);
    fill(c, "#fff5ee");
    oval(c, 0, -1, 0.7, 1, "#ff8ca8");
  }
  dot(c, 0, 0, 1.06, "#ffcb49");
  c.restore();
}

function firefly(c: Pen, x: number, y: number, t: number, scale: number) {
  c.save();
  c.translate(x + 0.87 * cos(t * 2.25), y + 0.79 * sin(t * 3));
  c.scale(scale, scale);
  c.rotate(0.52 * cos(t * 1.5));
  const pulse = 0.5 + 0.5 * sin(4 * t);
  const glow = c.createRadialGradient(0, 0, 0.2, 0, 0, 3.56 + pulse);
  glow.addColorStop(0, "#fff687");
  glow.addColorStop(1, "#fff26900");
  dot(c, 0, 0, 4.6, glow);
  dot(c, 0, -1.07, 0.99, ink);
  pair(c, () =>
    oval(c, 1.33, -1, 0.81, 1.5, "#d9f9ff", 0.89 + 0.36 * sin(18 * t)),
  );
  dot(c, 0, 0.31, 1.25 + 0.32 * pulse, "#fcff6f");
  dot(c, 0, 0.31, 0.54 + 0.54 * pulse, "#ffffed");
  c.restore();
}

function sleighBells(c: Pen, t: number) {
  pair(c, (side) => {
    c.save();
    c.translate(6.45, -10.25);
    c.rotate(0.33 * sin(4.8 * t + side * 0.7));
    box(c, -0.39, 0, 0.78, 2.51, 0.38, "#763b24");
    dot(c, 0, 2.63, 2.53, "#ad5e25");
    dot(c, -0.02, 2.45, 2.36, "#ffc51d");
    oval(c, -0.76, 1.49, 0.96, 0.58, "#fff4b3", -0.45);
    dot(c, 0, 3.09, 0.7, "#7c3928");
    box(c, -0.33, 3.09, 0.66, 1.95, 0.25, "#7c3928");
    c.restore();
    oval(c, 8.41, -10.33, 2.55, 1.6, "#178353", -0.12);
    oval(c, 4.56, -10.75, 2.13, 1.64, "#36a856", 0.22);
    dot(c, 6.46, -10.36, 1.29, "#f92940");
    oval(c, 5.66, 8.57, 6.17, 1.58, "#208751", -0.29);
  });
  const glow = 0.5 + 0.5 * sin(3.2 * t);
  const halo = c.createRadialGradient(0, 2, 1.8, 0, 2, 4.32 + glow);
  halo.addColorStop(0, "#ff4828ac");
  halo.addColorStop(1, "#ff673700");
  dot(c, 0, 2, 5.43, halo);
  oval(c, 0, 1.91, 2.61, 2.26, "#bf243a");
  oval(c, -0.04, 1.61, 2.5, 2.02, "#ff2d34");
  oval(c, -0.27, 1.42, 0.93 + glow, 1 + glow * 0.5, "#ff6744");
  oval(c, -0.8, 0.92, 0.88, 0.54, "#fff9dd", -0.31);
}

function deer(c: Pen, look: number, t: number) {
  const autumn = look === 1,
    blossom = look === 2,
    evening = look === 3;
  const winter = look === 5;
  const fur = autumn
    ? "#ee9140"
    : blossom
      ? "#f39791"
      : evening
        ? "#6875cb"
        : winter
          ? "#ca7751"
          : "#db8d51";
  const velvet = evening ? "#ffe284" : blossom ? "#8b3c51" : "#793b34";
  const cream = evening ? "#b3f0f5" : "#fff2ce";
  c.rotate(0.045 * sin(1.78 * t) + (blossom ? -0.056 : 0));
  c.translate(0, 0.22 * cos(t * 2.64));
  pair(c, (side) => {
    // Two short, rounded branches of velvet.
    c.beginPath();
    c.moveTo(3.34, -6.47);
    c.quadraticCurveTo(5.39, -9.83, 5.92, -13.94);
    c.moveTo(5.07, -10.56);
    c.quadraticCurveTo(8.12, -10.35, 9.22, -12.96);
    stroke(c, velvet, 2.46);
    c.save();
    c.translate(8.08, -4.19);
    c.rotate(0.09 * sin(3 * t + 0.86 * side));
    c.beginPath();
    c.moveTo(-2.04, 0.22);
    c.quadraticCurveTo(-1.4, -4.38, 5.41, -4.2);
    c.quadraticCurveTo(7.06, -4.26, 6.43, -2.25);
    c.quadraticCurveTo(5.32, 3.44, 0.25, 2.34);
    fill(c, fur);
    oval(c, 2.95, -0.91, 2.89, 1.39, evening ? "#3e3979" : "#974840", -0.57);
    c.restore();
  });
  oval(c, 0, 1.63, 10.8, 11.42, fur);
  pair(c, (side) => {
    oval(c, 7.24, 6.18, 4.27, 6.26, cream, -0.19);
    dot(c, 3.04, -5.62, 1.04, cream);
    dot(c, 5.51, -4.08, 0.81, cream);
    cheek(
      c,
      4.4,
      0.17,
      side,
      t,
      blossom ? "smile" : autumn ? "wink" : "alert",
      evening ? "#eb93c8" : "#ff836f",
    );
  });
  dot(c, 0, -4.22, 1.15, cream);
  oval(c, 0, 5.81, 5.06, 4.21, cream);
  if (winter) sleighBells(c, t);
  else nose(c, 0, 2.19, 1.59);
  if (blossom) {
    oval(c, 0, 5.18, 1.41, 1.34, ink);
    oval(c, 0, 5.73, 0.93, 0.61, "#ff7985");
  } else taper(c, ink, -1.21, 4.86, 0, 6.4, 1.21, 4.86, 0.38, 0.38);
  if (autumn) {
    pair(c, () => oval(c, 5.41, 8, 6.65, 1.95, "#148181", -0.24));
    maple(c, t);
  }
  if (blossom) {
    sakura(c, -8.79, -9.91, 0.78, 0.23 * sin(t * 2));
    sakura(c, 8.19, -9.4, 1.21, -0.35 + 0.14 * sin(t * 1.5));
    sakura(c, 4.1, -6.94, 0.68, 0.3 + 0.08 * sin(t * 3));
  }
  if (evening) {
    firefly(c, 0, -11.88, t, 1.05);
    firefly(c, 11.84, -10.65, t + 2.3, 0.69);
    firefly(c, -11, -1.86, t + 3.97, 1.05);
  }
}

function mushroom(
  c: Pen,
  x: number,
  y: number,
  s: number,
  a: number,
  cap: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  box(c, -1.73, -0.84, 3.46, 4.57, 1.16, milk);
  c.beginPath();
  c.moveTo(-5.92, -0.8);
  c.bezierCurveTo(-5.76, -4.2, -2.72, -6.5, 0, -6.5);
  c.bezierCurveTo(2.72, -6.5, 5.76, -4.2, 5.92, -0.8);
  c.bezierCurveTo(6.19, 1.4, -6.19, 1.4, -5.92, -0.8);
  fill(c, cap);
  dot(c, -3.51, -1.56, 1.08, milk);
  dot(c, -0.8, -4.47, 1.31, milk);
  dot(c, 2.49, -2.06, 1.48, milk);
  c.restore();
}

function quills(
  c: Pen,
  xRadius: number,
  yRadius: number,
  color: string,
  offset: number,
) {
  const step = PI / 8;
  c.beginPath();
  c.moveTo(0, 1.37);
  for (let i = -5; i <= 5; i++) {
    const a = i * step + offset;
    const r = i % 2 ? 0.96 : 1;
    c.lineTo(
      0.8 * xRadius * sin(a - step * 0.5),
      1.37 - 0.79 * yRadius * cos(a - step * 0.5),
    );
    c.quadraticCurveTo(
      1.06 * r * xRadius * sin(a),
      1.37 - 1.06 * r * yRadius * cos(a),
      r * xRadius * sin(a + 0.065),
      1.37 - r * yRadius * cos(a + 0.065),
    );
    c.lineTo(
      0.8 * xRadius * sin(a + step * 0.5),
      1.37 - 0.79 * yRadius * cos(a + step * 0.5),
    );
  }
  c.lineTo(9.8, 11);
  c.lineTo(-9.8, 11);
  fill(c, color);
}

function citrus(c: Pen, t: number) {
  c.save();
  c.translate(0, 0.81);
  c.rotate(-0.056 + 0.04 * sin(t * 2.23));
  box(c, -5.68, -9.43, 11.36, 2.82, 1.41, "#c5e8f0");
  box(c, -5.49, -10.86, 10.98, 2.69, 1.35, "#fffdf2");
  oval(c, 0.06, -11.52, 3.42, 3.02, "#ffb41b");
  oval(c, -0.2, -11.89, 3.04, 2.43, "#ffde2e");
  oval(c, -1.44, -12.71, 0.98, 0.52, "#fffbaa", -0.46);
  dot(c, 0.88, -11.36, 0.3, "#e58a1e");
  dot(c, 1.62, -11.81, 0.32, "#e58a1e");
  oval(c, 2.87, -14.09, 2.43, 1.13, "#369650", -0.37 + 0.1 * sin(t * 2));
  c.restore();
  c.save();
  c.globalAlpha *= 0.8;
  pair(c, (side) => {
    const wobble = 0.8 * sin(3 * t + side);
    taper(c, "#f5ffff", 10, -7.8, 8 + wobble, -9.4, 9.52, -12.83, 0.86, 0.25);
  });
  c.restore();
}

function electrodes(c: Pen, t: number) {
  const zap = Math.pow(0.5 + 0.5 * cos(t * 4.4), 4);
  pair(c, (side) => {
    c.save();
    c.translate(9.35, -5.64);
    c.rotate(-0.48 + 0.093 * sin(4.4 * t + side));
    box(c, -0.78, -1.55, 5.05, 3.09, 0.56, "#8ba3bf");
    box(c, 0, -1.29, 4.36, 0.72, 0.26, "#ecffff");
    box(c, 3.04, -3.02, 2.19, 6.04, 0.68, "#cbe7eb");
    box(c, 3.16, -2.61, 0.64, 4.83, 0.3, "#fffdf5");
    box(c, 4.08, -1.25, 1.15, 2.41, 0.33, "#627591");
    c.restore();
  });
  c.save();
  c.translate(0.47 * sin(t * 4.4), -10.28);
  c.scale(0.84 + 0.16 * zap, 0.89 + 0.11 * zap);
  path(
    c,
    "#ffdb2a",
    [
      0.28, -4.95, 3.28, -4.95, 1.13, -1.24, 4.04, -1.24, -1.64, 4.73, -0.34,
      0.71, -3.59, 0.71,
    ],
  );
  path(
    c,
    "#fff6ae",
    [
      0.81, -4.32, 2.07, -4.32, -0.37, -0.46, 1.58, -0.46, 0.03, 0.38, -2.21,
      0.38,
    ],
  );
  c.globalAlpha *= 0.25 + 0.75 * zap;
  pair(c, () =>
    taper(c, "#ecff66", 4.46, -0.27, 5.52, -1.13, 6.61, -2.09, 0.58, 0.13),
  );
  c.restore();
  // Off-centre seams leave the snout and both eyes clear.
  c.save();
  c.translate(-3.54, -2.76);
  c.rotate(0.29);
  box(c, -3.19, -0.31, 6.38, 0.62, 0.3, "#375341");
  for (const x of [-1.92, 0, 1.92]) {
    taper(c, ink, x + 0.17, -0.97, x, 0, x - 0.17, 0.97, 0.32, 0.32);
  }
  c.restore();
  c.beginPath();
  c.moveTo(-3.26, 5.27);
  c.quadraticCurveTo(0, 6.83, 3.26, 5.27);
  stroke(c, ink, 0.69);
  pair(c, () => taper(c, ink, 1.32, 5, 1.51, 5.91, 1.71, 6.66, 0.34, 0.34));
}

function hedgehog(c: Pen, look: number, t: number) {
  const fungi = look === 1,
    bath = look === 2,
    sunflower = look === 3;
  const monster = look === 5;
  const shell = bath
    ? "#52465d"
    : fungi
      ? "#594039"
      : monster
        ? "#362153"
        : "#6c3d34";
  const spines = bath
    ? "#847489"
    : fungi
      ? "#895349"
      : monster
        ? "#7941a4"
        : "#a36245";
  const fur = bath
    ? "#fff3d8"
    : sunflower
      ? "#ffdd91"
      : monster
        ? "#9bea77"
        : "#ffedc2";
  const bob = sin(t * 2.85);
  c.translate(0, (bath ? 0.53 : 0.3) * bob);
  c.rotate(fungi ? -0.079 + 0.049 * sin(t * 1.95) : 0.03 * sin(t * 2.4));
  if (sunflower) {
    for (let n = -6; n <= 6; n++) {
      const angle = (n * PI) / 8 + 0.045 * sin(n * 1.2 + t * 3);
      oval(
        c,
        10.36 * sin(angle),
        1.4 - 10.99 * cos(angle),
        2.89,
        5.05,
        n % 2 ? "#ffbe16" : "#ffe432",
        angle,
      );
    }
    quills(c, 11.98, 12.64, shell, 0.015);
  } else {
    quills(c, 14.78, 14.85 + 0.42 * bob, shell, 0.008);
    quills(c, 12.99, 12.23, spines, 0.177);
  }
  pair(c, () => {
    dot(c, 7.27, -4.07, 2.27, fur);
    dot(c, 7.27, -4.07, 1.34, monster ? "#32985c" : "#e88d6d");
  });
  c.beginPath();
  c.moveTo(0, -2.87);
  c.bezierCurveTo(-4.29, -9.61, -10.08, -3.59, -10.08, 2.49);
  c.bezierCurveTo(-10.08, 13.89, 10.08, 13.89, 10.08, 2.49);
  c.bezierCurveTo(10.08, -3.59, 4.29, -9.61, 0, -2.87);
  fill(c, fur);
  pair(c, (side) =>
    cheek(
      c,
      4.31,
      0.48,
      side,
      t,
      bath ? "dream" : fungi ? "wink" : "alert",
      "#ff9680",
      fungi ? -0.33 : 0,
    ),
  );
  oval(c, 0, 2.8, 2.33, 1.85, ink);
  oval(c, -0.72, 2.14, 0.72, 0.43, "#fff9e6", -0.25);
  if (monster) electrodes(c, t);
  if (sunflower) {
    oval(c, 0, 5.42, 1.24, 1.2, ink);
    oval(c, 0, 5.92, 0.91, 0.61, "#ff7282");
    pair(c, (side) => {
      c.save();
      c.translate(9.35, 6.48);
      c.rotate(0.075 * sin(2.8 * t + side));
      taper(c, "#258554", -3.44, 3.97, 0.73, -2.38, 5.94, -3.18, 3.25, 0.2);
      taper(c, "#7fc643", -4.58, 3.32, -1.69, -0.59, 3.9, -1.94, 1.79, 0.18);
      c.restore();
    });
  }
  if (fungi) {
    mushroom(c, 3.41, -8.46, 0.78, 0.41 + 0.058 * sin(t * 2.1), "#ffad29");
    mushroom(c, -3.31, -8.81, 1.03, -0.27 + 0.068 * sin(t * 2.1), "#f34940");
  }
  if (bath) {
    citrus(c, t);
    box(c, -15, 6.17 - 0.33 * bob, 30, 7, 3.46, "#54d3dd");
    oval(c, 0, 6.68 - 0.33 * bob, 6.53, 0.83, "#dbffff");
  }
  if (!sunflower) {
    pair(c, (side) => {
      const y = 7.69 - 0.63 * sin(3.42 * t + side);
      oval(c, 6.86, y, 2.68, 2.42, monster ? "#32985c" : "#e9a46e", -0.38);
      oval(
        c,
        6.53,
        y - 0.38,
        2.33,
        2.08,
        monster ? "#87d563" : "#ffd39d",
        -0.38,
      );
    });
  }
}

function squirrelTail(
  c: Pen,
  t: number,
  fur: string,
  stripe: string,
  cream: string,
) {
  c.save();
  c.translate(8.54, 5);
  c.rotate(0.053 * sin(t * 3.7));
  c.translate(-9, -5);
  c.beginPath();
  c.moveTo(5, 10);
  c.bezierCurveTo(13.8, 9.5, 17.2, 0.3, 14.7, -9.45);
  c.bezierCurveTo(13.02, -16.02, 3.3, -16.02, 2.65, -9.38);
  c.bezierCurveTo(1.93, -2.21, 11.47, -3.04, 8.67, -0.51);
  c.lineTo(3, 5.92);
  fill(c, stripe);
  c.beginPath();
  c.moveTo(7.95, 7.84);
  c.bezierCurveTo(13.55, 4.54, 16.13, -6.04, 12.28, -10.24);
  c.bezierCurveTo(9.78, -13.2, 4.53, -12.04, 5.27, -8.46);
  c.quadraticCurveTo(6.12, -5.13, 10.08, -6.9);
  c.quadraticCurveTo(12.26, -1.36, 5.47, 1.78);
  fill(c, fur);
  c.beginPath();
  c.moveTo(7.46, -8.41);
  c.bezierCurveTo(8.09, -9.93, 10.9, -9.7, 11.6, -6.72);
  c.quadraticCurveTo(12.86, -1.46, 9.06, 3.06);
  stroke(c, cream, 1.74);
  c.restore();
}

function acorn(c: Pen, t: number) {
  c.save();
  c.translate(-2.77, -7.34);
  c.rotate(-0.26 + 0.064 * sin(t * 3.04));
  taper(c, "#6b362b", 0, -4.38, 0.05, -6.76, 1.62, -7.46, 0.66, 0.69);
  oval(c, 4.91, -5.05, 3.76, 1.53, "#65b739", 0.12);
  taper(c, "#328544", 0.44, -4.89, 2.7, -4.43, 6.26, -4.75, 0.25, 0.1);
  c.beginPath();
  c.moveTo(-7, 0.38);
  c.bezierCurveTo(-7.21, -7, 6.69, -8.51, 7, 0.38);
  fill(c, "#743830");
  for (const x of [-4, 0, 4])
    taper(c, "#aa5341", x - 1.05, -2.27, x, -1.33, x + 1.05, -2.27, 0.38, 0.38);
  box(c, -7.52, -0.55, 15.04, 2.4, 1.2, "#994438");
  c.restore();
  c.save();
  c.translate(9.12, 5.55 + 0.38 * sin(3 * t));
  c.scale(0.93, 0.93);
  c.rotate(0.37);
  oval(c, 0, 0.04, 3.78, 4.63, "#db7837");
  oval(c, -1.71, 0.5, 0.72, 1.46, "#ffb863", -0.17);
  taper(c, "#602d29", 0, -3.8, 0.2, -5.38, 1.47, -6.01, 0.53, 0.49);
  oval(c, 0, -2.2, 4.36, 2.29, "#773333");
  oval(c, 0, -2.99, 3.91, 1.8, "#9c4831");
  oval(c, 3.6, 2.09, 2.29, 2.83, "#ffbc7a", 0.74);
  c.restore();
}

function binoculars(c: Pen, t: number) {
  c.save();
  c.translate(0.36 * sin(t * 2), -0.82 + 0.39 * sin(t * 2.42));
  c.rotate(0.074 * sin(t * 2));
  box(c, -2.87, -1.55, 5.74, 2.47, 1.22, ink);
  pair(c, (side) => {
    dot(c, 5.02, 0, 4.48, ink);
    dot(c, 5.02, 0, 3.58, "#48b8d9");
    dot(c, 5.02, -0.21, 2.8, "#254a78");
    dot(c, 4.86 + side * 0.67 * sin(t * 2), 0.13, 1.82, ink);
    dot(c, 3.92, -1.29, 1.08, "#ecfffc");
    dot(c, 6.48, 1.61, 0.48, "#a0efff");
    oval(c, 9.22, 2.49, 2.11, 3.45, "#ffe4b5", 0.27);
  });
  c.restore();
}

function grapes(c: Pen, t: number) {
  c.save();
  c.translate(0, 0.38 * sin(t * 3.4));
  taper(c, "#447d40", -0.6, -10, -1.81, -12.76, 1.97, -14.79, 0.57, 0.64);
  function fruit(x: number, y: number, r: number, skin: string) {
    dot(c, x, y, r, "#552773");
    dot(c, x, y - 0.29, r * 0.93, skin);
    oval(c, x - 0.84, y - r * 0.51, r * 0.35, r * 0.21, "#f5c4ff", -0.47);
  }
  fruit(-3.79, -10.77, 3.17, "#ad57de");
  fruit(1.06, -10.41, 3.11, "#8751d3");
  fruit(6.49, -8.41, 3.65, "#a041c6");
  fruit(-7.9, -8.44, 3.35, "#8345bf");
  fruit(-4.37, -6.64, 3.13, "#d05ad8");
  fruit(0.62, -6.71, 3.4, "#ab4cd8");
  c.save();
  c.translate(0.57, -10.46);
  c.rotate(0.094 * sin(2.4 * t));
  path(
    c,
    "#85d640",
    [
      0, 0, 1.84, -3.64, 3.06, -2.59, 5.4, -4.56, 5.56, -2.94, 9.12, -3.06,
      7.24, -0.04, 8.83, 0.66, 5.25, 1.61, 5.46, 3.09,
    ],
  );
  taper(c, "#358640", 0.1, -0.2, 3.9, -0.31, 6.68, -2.02, 0.33, 0.07);
  c.restore();
  c.restore();
}

function chestnuts(c: Pen, t: number) {
  // A knotted headscarf and a warm paper cone.
  const cloth = "#db3046";
  c.beginPath();
  c.moveTo(-11.48, 0.85);
  c.bezierCurveTo(-13.69, -7.19, -9.42, -13.24, 0, -13.24);
  c.bezierCurveTo(8.78, -13.24, 12.81, -6.82, 11.18, 1);
  c.bezierCurveTo(8.57, -9.09, -7.78, -9.67, -11.48, 0.85);
  fill(c, cloth);
  pair(c, () => {
    dot(c, 2.69, -10.23, 0.84, "#fff6df");
    dot(c, 7.21, -8.05, 0.81, "#fff6df");
    dot(c, 9.67, -5.29, 0.74, "#fff6df");
  });
  c.save();
  c.translate(-6.48, -9.28);
  c.rotate(0.09 * sin(t * 3));
  taper(c, "#ac1938", -1, -0.13, -4.79, -0.11, -5.66, -2.62, 1.56, 0.65);
  taper(c, "#fa5266", -0.7, -0.52, -2.24, -3.53, 0.07, -5.51, 1.58, 0.41);
  dot(c, 0, 0, 1.99, "#ff6678");
  dot(c, -0.4, -0.34, 0.72, "#fff5cb");
  c.restore();
  c.save();
  c.translate(9.54, 4.84 + 0.36 * sin(t * 3.8));
  c.rotate(0.07 * sin(t * 3.8));
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 2.42 : -1.6;
    const y = sign === 1 ? -3.08 : -1.38;
    c.save();
    c.translate(x, y);
    c.rotate(sign * 0.16);
    c.beginPath();
    c.moveTo(0, -3.46);
    c.bezierCurveTo(1.17, -2.06, 3.17, -1.72, 3.17, 0.64);
    c.bezierCurveTo(3.17, 4.56, -3.17, 4.56, -3.17, 0.64);
    c.quadraticCurveTo(-3.16, -1.51, 0, -3.46);
    fill(c, sign === 1 ? "#803423" : "#a84528");
    oval(c, 0, 1.01, 2.64, 1.27, "#df8f48");
    pair(c, () =>
      taper(c, "#ffdb81", -1.13, 0.2, 0, -0.62, 1.13, -1.44, 0.27, 0.24),
    );
    c.restore();
  }
  path(c, "#edb461", [-5.36, 0.08, 5.54, -1.78, 2.74, 6.38, -2.06, 6.8]);
  path(c, "#fff0bb", [-5.36, 0.08, 5.54, -1.78, -2.21, 6.85]);
  oval(c, 2.52, 2.91, 2.79, 2.11, "#ffbf72", -0.62);
  for (let i = 0; i < 2; i++) {
    const x = 1.94 + i * 2.57;
    const sway = sin(t * 3 + i);
    taper(
      c,
      "#fff",
      x,
      -7.48,
      x + 1.47 * sway,
      -8.79,
      x + 0.24 * sway,
      -11.88 + i,
      0.61,
      0.13,
    );
  }
  c.restore();
}

function squirrel(c: Pen, look: number, t: number) {
  const nut = look === 1,
    scout = look === 2,
    grape = look === 3;
  const roast = look === 5;
  const coat = scout
    ? "#99adbf"
    : grape
      ? "#e890d8"
      : nut
        ? "#e58432"
        : roast
          ? "#e89243"
          : "#ed7834";
  const dark = scout ? "#415274" : grape ? "#702d87" : "#9f4130";
  const cream = grape ? "#ffebf2" : "#ffedbd";
  squirrelTail(c, t, coat, dark, cream);
  c.translate(-2.13, 0.2 * sin(3.68 * t));
  c.rotate(0.037 * sin(2.54 * t) + (nut ? -0.06 : 0));
  pair(c, (side) => {
    c.save();
    c.translate(6.88, -6.15);
    c.rotate(0.068 * sin(t * 3 + side));
    taper(c, coat, 0.48, 0.1, 2.72, -1.34, 2.19, -7.27, 3.34, 0.49);
    oval(c, 0.84, -2.27, 1.45, 2.74, dark, 0.32);
    c.restore();
  });
  oval(c, 0, 0.63, 10.44, 10.65, coat);
  taper(c, dark, 0, -9.03, 0, -6.01, 0, -2.99, 1.19, 0.48);
  pair(c, (side) => {
    taper(c, cream, 3.38, -8.64, 2.94, -5.26, 2.13, -3.29, 0.96, 0.51);
    oval(c, 6.31, 4.39, 5.33, 5.69, cream, -0.44);
    if (!scout)
      cheek(
        c,
        4.79,
        -0.43,
        side,
        t,
        grape ? "smile" : roast ? "dream" : "alert",
        "#ff9780",
        nut ? 0.65 : 0,
      );
  });
  oval(c, 0, 4.62, 4.54, 3.73, cream);
  nose(c, 0, 1.65, 1.25);
  if (grape) {
    oval(c, 0, 4.43, 2.02, 1.98, ink);
    oval(c, 0, 5.22, 1.29, 0.84, "#f77893");
  } else {
    box(c, -1.57, 3.42, 3.14, 2.77, 0.64, "#fffdf6");
    box(c, -0.18, 3.62, 0.36, 2.6, 0.18, "#deb987");
  }
  pair(c, () => taper(c, ink, 0, 2.39, 0.95, 4.47, 2.21, 3.07, 0.38, 0.41));
  if (nut) acorn(c, t);
  if (scout) {
    oval(c, 0, 8.66, 8.9, 1.86, "#f54335");
    binoculars(c, t);
  }
  if (grape) grapes(c, t);
  if (roast) chestnuts(c, t);
}

export const batch = [
  {
    id: "bear",
    name: "Oso",
    variants: [
      "Guardabosques",
      "Ladrón de miel",
      "Salto del salmón",
      "Maíz a la brasa",
    ],
    festive: "Chispas de Sant Joan",
    draw: bear,
  },
  {
    id: "deer",
    name: "Ciervo",
    variants: ["Brisa de arce", "Primavera en Nara", "Luciérnagas de junio"],
    festive: "Cascabeles de nieve",
    draw: deer,
  },
  {
    id: "hedgehog",
    name: "Erizo",
    variants: ["Setas de lunares", "Onsen del solsticio", "Girasol de agosto"],
    festive: "Púas de alto voltaje",
    draw: hedgehog,
  },
  {
    id: "squirrel",
    name: "Ardilla",
    variants: ["La última bellota", "Veo, veo", "Fiesta de la vendimia"],
    festive: "La castañera",
    draw: squirrel,
  },
] as const satisfies readonly Portrait[];

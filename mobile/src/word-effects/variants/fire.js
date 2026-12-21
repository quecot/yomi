const { sin, cos, PI } = Math;
const turn = 2 * PI;
const dark = "#30203f",
  cream = "#fff3cb",
  pink = "#ff7494";
const sides = [-1, 1];
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function beat(t, a, b, d) {
  return ease(t, a, b) - ease(t, b, d);
}
function pose(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function path(c, fill, edge, width, start, ...points) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke();
  }
}
const shape = (c, color, ...p) => path(c, color, null, 0, ...p);
const rim = (c, color, ...p) => path(c, color, dark, 2.5, ...p);
const line = (c, color, size, ...p) => path(c, null, color, size, ...p);
function oval(c, color, x, y, rx, ry = rx, a = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, turn);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r) {
  path(
    c,
    color,
    null,
    0,
    [x + r, y],
    [x + w - r, y],
    [x + w, y, x + w, y + r],
    [x + w, y + h - r],
    [x + w, y + h, x + w - r, y + h],
    [x + r, y + h],
    [x, y + h, x, y + h - r],
    [x, y + r],
    [x, y, x + r, y],
  );
}
function wink(c, x, y, r) {
  oval(c, dark, x, y, r, r * 1.22);
  oval(c, "#fff", x - r * 0.25, y - r * 0.47, r * 0.37);
}

function lighter({ c, t, ink }) {
  const open =
    ease(t, 0.06, 0.25) +
    0.045 * beat(t, 0.205, 0.26, 0.36) -
    ease(t, 0.72, 0.88);
  const click = beat(t, 0.18, 0.26, 0.33) + beat(t, 0.8, 0.88, 0.96);
  const burn = ease(t, 0.23, 0.32) - ease(t, 0.72, 0.79);
  ink({ y: -0.05 * click, rotate: 0.023 * open });
  pose(c, 7, 4 + 1.4 * click, 0.045 * click);
  box(c, dark, -18, -11, 36, 36, 6);
  box(c, "#f25d47", -16, -9, 32, 32, 5);
  box(c, "#ff9f69", -13, -8, 5, 28, 2);
  line(c, "#a83644", 3, [13, -7], [13, 16], [12, 20, 8, 20]);
  box(c, "#553748", -16, -11, 32, 6, 2);
  box(c, "#b1cbe4", -13, -11 - 8 * open, 18, 10, 2);
  for (let j = 0; j < 3; j++)
    oval(c, "#3d4166", -9 + 5 * j, -6 - 8 * open, 1.6);
  oval(c, dark, 10, -5 - 8 * open, 6);
  oval(c, "#d7dfed", 10, -5 - 8 * open, 3.4);
  for (let i = 0; i < 3; i++) {
    const p = ease(t, 0.19 + i * 0.019, 0.33 + i * 0.055);
    const x = 5 + p * (9 + i * 6),
      y = -15 - p * (14 - 5 * i);
    if (p > 0 && p < 1)
      line(
        c,
        i === 1 ? "#fffca0" : "#ffb841",
        3.2 * sin(PI * p),
        [x, y],
        [x + 5, y - 2 + i * 2],
      );
  }
  if (burn > 0) {
    pose(c, -4, -18, 0, burn * 1.29, burn * (0.92 + 0.075 * sin(38 * t)));
    const bend = 3 * sin(32 * t);
    shape(
      c,
      "#ff833a",
      [-7, 0],
      [-10, -8, bend, -9, bend + 2, -16],
      [3, -9, 13, -3, 5, 1],
      [1, 4, -6, 3, -7, 0],
    );
    oval(c, "#fff884", 0, -2, 4, 5, 0.17 * bend);
    c.restore();
  }
  pose(c, -17, -10, -2.52 * open, 1 - 0.36 * sin(PI * Math.min(open, 1)) ** 2);
  box(c, dark, -2, -17, 37, 18, 5);
  box(c, "#ff7952", 0, -15, 33, 14, 4);
  line(c, "#ffe1a1", 3, [4, -11], [18, -11]);
  line(c, "#a53945", 3, [2, -2], [31, -2]);
  c.restore();
  oval(c, dark, -16, -10, 4);
  oval(c, cream, -16, -10, 2);
  c.restore();
}

function flambe({ c, t, ink }) {
  const toss = beat(t, 0.16, 0.45, 0.75),
    snap = beat(t, 0.1, 0.25, 0.38) - beat(t, 0.67, 0.74, 0.86);
  ink({ rotate: -0.041 * snap, y: -0.052 * toss });
  pose(c, -8, 9 - 3 * snap, 0.09 * snap, 0.96);
  for (let i = -1; i <= 1; i++) {
    const height = 20 + (i === 0 ? 20 : 10) * toss + 2 * sin(t * 32 + i * 2);
    const whip = 6 * sin(t * 17 + i);
    pose(c, 16 * i, 3, 0, 1, height / 34);
    shape(
      c,
      "#ff4638",
      [-11, 0],
      [-18, -14, whip, -20, whip - 3, -34],
      [5, -31, 4, -19, 8, -18],
      [12, -22],
      [16, -12, 16, -2, 8, 0],
    );
    shape(
      c,
      "#ffbc38",
      [-8, 1],
      [-13, -9, whip, -15, whip, -25],
      [1, -13, 16, -5, 7, 0],
    );
    oval(c, cream, 0, -3, 5, 8, 0.3);
    c.restore();
  }
  for (let i = -1; i <= 1; i++) {
    const spark = (t * 2 + 0.3 * i + 1) % 1;
    oval(
      c,
      cream,
      i * (22 + 9 * spark),
      -12 - 21 * spark,
      2.2 * sin(spark * PI),
      4.5 * sin(spark * PI),
      0.45 * i,
    );
  }
  line(c, "#e6ecff", 5, [24, 5], [39, 0]);
  line(c, "#cc7847", 9, [36, 0], [56, -8]);
  line(c, "#ffbf76", 3, [36, -2], [54, -9]);
  rim(c, "#526798", [-31, 0], [31, 0], [24, 23, -25, 23, -31, 0]);
  line(c, "#b1e4ff", 3, [-31, 0], [31, 0]);
  line(c, "#8cbcea", 3, [-22, 5], [-18, 11, -8, 12]);
  c.restore();
}

function hearth({ c, t, ink }) {
  const catchFire = ease(t, 0.1, 0.35) - 0.7 * ease(t, 0.72, 0.95);
  const gust = beat(t, 0.27, 0.44, 0.62);
  ink({ scaleY: 1 + 0.041 * gust, y: -0.018 * catchFire });
  box(c, "#834248", -37, -23, 74, 48, 4);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 4; i++) {
      box(
        c,
        (row + i) % 3 ? "#d4684d" : "#ee8655",
        -35 + 18 * i,
        -20 + row * 11,
        16,
        9,
        2,
      );
    }
  }
  path(
    c,
    "#371e35",
    "#ffa868",
    3,
    [-24, 24],
    [-24, 1],
    [-24, -23, 24, -23, 24, 1],
    [24, 24],
  );
  box(c, "#fcac63", -43, -26, 86, 7, 2);
  box(c, "#ffe29c", -43, -27, 86, 3, 2);
  box(c, "#90433e", -42, 21, 84, 7, 3);
  box(c, "#df8060", -42, 20, 84, 4, 2);
  const draft = sin(16 * t - 1.3) * catchFire;
  oval(c, "#ff6c3044", 3 * draft, 6, 20 * catchFire, 13 + 5 * gust);
  for (let i = -1; i <= 1; i++) {
    const flick = sin(24 * t + 2 * i);
    const h =
      (i === 0 ? 21 + 5 * gust : 14) * catchFire + 3 + 5 * flick * catchFire;
    pose(c, 11 * i, 15, 0.35 * draft + 0.15 * flick, 1 + 0.2 * flick, h / 26);
    shape(
      c,
      "#ff4c39",
      [-8, 0],
      [-15, -12, 2, -14, -4, -26],
      [7, -20, 1, -12, 7, -15],
      [14, -8, 8, 5, -8, 0],
    );
    shape(
      c,
      "#ffd04a",
      [-6, 0],
      [-11, -8, 3, -10, 2, -19],
      [6, -10, 10, 1, 0, 1],
    );
    oval(c, cream, 0, -3, 3, 6);
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    const a = (t * 2.65 + i * 0.25) % 1;
    const x = 11 * (i % 2 ? 1 : -1) + 5 * sin(10 * a + i),
      y = 9 - 23 * a;
    const r = 2.3 * sin(PI * a) * catchFire;
    oval(c, i < 2 ? "#fffcb6" : "#ffa33f", x, y, r, 1.65 * r, 0.5 * draft);
  }
  for (const side of sides) {
    pose(c, 0, 15, side * (0.22 - 0.115 * gust), side, 1);
    line(c, "#81322e", 7, [-16, 0], [16, 0]);
    oval(c, "#ffbd7a", 15, 0, 4);
    oval(c, "#ae5738", 15, 0, 2);
    c.restore();
  }
}

function flashlight({ c, t, ink }) {
  const tilt = 0.14 * cos(12 * t),
    flap = 0.5 + 0.5 * sin(25 * t);
  const lit = ease(t, 0.09, 0.22) - ease(t, 0.76, 0.9);
  const spread = ease(t, 0.21, 0.4) - ease(t, 0.66, 0.85);
  ink({ y: -0.048 * spread * flap, rotate: tilt * 0.2 });
  pose(c, -34, 0, tilt);
  c.save();
  c.globalAlpha *= lit;
  shape(c, "#ffea8d80", [8, -7], [78, -20], [92, 0, 78, 20], [8, 7]);
  shape(c, "#ffe79da0", [8, -4], [75, -11], [84, 0, 75, 11], [8, 4]);
  c.restore();
  box(c, "#44729a", -20, -7, 29, 14, 4);
  box(c, "#86d6ff", -18, -5, 23, 4, 2);
  box(c, "#ff8668", -12, -10, 9, 4, 1);
  rim(c, "#4895c5", [-4, -7], [6, -13], [11, -13], [11, 13], [6, 13], [-4, 7]);
  box(c, cream, 7, -12, 5, 24, 2);
  c.restore();
  pose(c, 21, 3 * spread * sin(25 * t), -0.07 * cos(18 * t), 0.83 + 0.17 * lit);
  for (const side of sides) {
    pose(
      c,
      7 * side,
      1,
      -side * (0.6 * flap - 0.3),
      side * (0.21 + 0.79 * spread),
      1,
    );
    path(
      c,
      "#61518c",
      "#b699ef",
      2,
      [0, 0],
      [10, -12, 17, -17, 26, -13],
      [21, -9, 22, -3, 24, 1],
      [14, -1, 12, 5, 13, 8],
      [6, 6, 4, 10, 3, 14],
      [-3, 6],
    );
    line(c, "#ab7ddc", 2, [1, 1], [10, -7, 14, -6, 13, 4]);
    c.restore();
  }
  rim(
    c,
    "#514372",
    [-12, -4],
    [-11, -17],
    [-4, -9],
    [4, -9],
    [11, -17],
    [12, -2],
    [18, 23, -17, 23, -12, -4],
  );
  for (const side of sides) {
    oval(c, cream, side * 5, -1, 3 + 2 * lit, 4 + 2 * lit);
    oval(c, dark, side * 5 - 1, -1, 1.6, 2.9);
    line(c, "#d2a6ff", 2, [side * 3, -9], [side * 8, -7]);
    oval(
      c,
      "#8cede7",
      side * (14 + 4 * spread),
      -9 + 9 * flap,
      2.3 * spread,
      4 * spread,
      -side * 0.5,
    );
  }
  oval(c, dark, 0, 9, 4, 2 + 4 * lit);
  oval(c, pink, 0, 10 + 2 * lit, 2.7, 2);
  for (const side of sides)
    shape(c, cream, [side, 5], [side * 4, 5], [side * 2, 9]);
  c.restore();
}

function spider({ c, t, ink, fran }) {
  const plunge =
    ease(t, 0.05, 0.32) +
    0.2 * beat(t, 0.23, 0.345, 0.45) -
    0.12 * beat(t, 0.35, 0.46, 0.64) -
    ease(t, 0.75, 1);
  const swing = sin(13 * t) * 0.31;
  const y = -8 + 14 * plunge;
  ink({ y: 0.065 * beat(t, 0.24, 0.35, 0.55), rotate: -0.07 * swing });
  const recoil = beat(t, 0.12, 0.37, 1);
  const shake = sin(t * 67) * recoil;
  fran(
    -25 - 10 * recoil + 1.8 * shake,
    5 - 9 * recoil,
    0.98,
    -0.26 * recoil,
    t > 0.2 && t < 0.82 ? "surprise" : "think",
  );
  for (const s of sides) {
    pose(
      c,
      -25 - 10 * recoil + 1.8 * shake + s * 15,
      16 - 18 * recoil,
      0.24 * s,
      1,
    );
    line(c, "#98b1e3", 7, [0, 0], [2 * s, 4 + 12 * recoil]);
    oval(c, "#ffbf94", 0, -1, 4, 5);
    c.restore();
  }
  c.save();
  c.globalAlpha *= recoil;
  line(c, "#ffbf53", 3, [-51, -15], [-59, -20]);
  line(c, "#ffbf53", 3, [-52, -6], [-62, -5]);
  c.restore();
  line(c, "#bfddff", 2.3, [25, -30], [25 + swing * 22, y]);
  pose(c, 25 + swing * 22, y, -swing * 0.47, 0.7);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const kick = sin(18 * t + 2 * i + s) * 3;
      const knee = s * (24 + 7 * sin(i * 1.04));
      const toe = s * (32 + 9 * sin(i * 1.04));
      const ky = -14 + i * 7 + kick;
      const leg = [
        [10 * s, -6 + i * 4],
        [knee, ky],
        [toe, ky + 8],
      ];
      line(c, "#453366", 5.3, ...leg);
      line(c, "#bb97ff", 2.7, ...leg);
      oval(c, "#ffb98b", toe, ky + 8, 2.4);
    }
  }
  oval(c, dark, 0, -1, 20, 16);
  oval(c, "#8562c4", 0, -2, 18, 15);
  oval(c, "#ba98ff", -4, -12, 8, 2.8, -0.18);
  for (const s of sides) {
    oval(c, cream, s * 7, -2, 6, 7);
    wink(c, s * 7 + 2 * cos(12 * t), -1, 3);
    shape(c, cream, [s * 2, 7], [s * 7, 6], [s * 4, 13]);
  }
  c.restore();
}

function scaredCat({ c, t, ink }) {
  const scare = ease(t, 0.17, 0.32) - ease(t, 0.61, 0.88);
  const jump = beat(t, 0.22, 0.35, 0.51);
  const shiver = sin(60 * t) * scare;
  ink({ x: 0.024 * shiver, y: -0.064 * jump });
  oval(c, "#5e4868", 0, 24, 34, 3);
  pose(c, shiver, 2 - 6 * jump, 0.0, 0.94);
  pose(
    c,
    20,
    3,
    0.71 - 0.69 * scare + 0.07 * sin(21 * t),
    1,
    0.72 + 0.26 * scare,
  );
  rim(
    c,
    "#8889bc",
    [0, 6],
    [8, -1, 8, -14],
    [4, -17],
    [10, -17],
    [11, -28, 26, -25, 24, -14],
    [28, -15],
    [23, -10],
    [26, -7],
    [21, -6],
    [20, 8, 4, 9, 0, 6],
  );
  shape(
    c,
    "#cbc1ff",
    [9, -18],
    [12, -28, 25, -25, 24, -14],
    [21, -16],
    [15, -12],
    [16, -17],
  );
  c.restore();
  for (const x of [-17, -9, 11, 21]) {
    const foot = x + Math.sign(x) * 5 * scare;
    line(c, "#9394c7", 8, [x, 4], [foot, 19]);
    oval(c, cream, foot - 2, 20, 6, 3.5);
  }
  const h = -7 - 11 * scare;
  rim(
    c,
    "#9394c7",
    [-23, 9],
    [-21, -3, -15, h, -7, h],
    [-5, h - 4 * scare],
    [0, h],
    [5, h - 3 * scare],
    [8, h],
    [24, h + 2, 31, 3, 24, 10],
    [17, 16, 9, -1 + (2 * h) / 3, -10, 9],
    [-16, 14, -20, 12, -23, 9],
  );
  pose(c, -27, 0, -0.1 * scare);
  rim(
    c,
    "#bdb2f2",
    [-14, -4],
    [-13, -18],
    [-4, -11],
    [5, -11],
    [14, -18],
    [14, -3],
    [22, 18, -22, 20, -14, -4],
  );
  for (const s of sides) {
    oval(c, "#ffe464", s * 6, -1, 5, 3 + 3 * scare);
    oval(c, dark, s * 6 - 1, -1, 2.2 - scare, 3 + scare);
    line(c, cream, 1.7, [s * 10, 5], [s * 19, 3]);
  }
  oval(c, "#622446", 0, 7, 2.6, 1 + 2.1 * scare);
  c.restore();
  c.restore();
}

function spy({ c, t, ink }) {
  const look =
    -ease(t, 0.12, 0.26) + 2 * ease(t, 0.37, 0.47) - ease(t, 0.61, 0.75);
  const open =
    0.15 +
    0.85 *
      (ease(t, 0.04, 0.19) - beat(t, 0.51, 0.56, 0.6) - ease(t, 0.83, 0.95));
  ink({ x: 0.055 * look, scaleY: 0.93 + 0.07 * open });
  box(c, "#8e5058", -30, -27, 60, 56, 14);
  box(c, "#f4a84e", -30, -28, 60, 54, 14);
  box(c, "#ffe69a", -26, -25, 52, 47, 11);
  box(c, "#e7a052", -24, -22, 48, 44, 10);
  for (const s of sides) {
    oval(c, "#99494b", 18 * s, 15, 3);
    line(c, "#ffeeb7", 1.5, [18 * s - 1, 16], [18 * s + 1, 14]);
  }
  shape(
    c,
    "#2c203a",
    [-7, 4],
    [-22, -3, -15, -21, 0, -21],
    [15, -21, 22, -3, 7, 4],
    [11, 18],
    [-11, 18],
  );
  pose(c, 0, -7, 0, 1, open);
  shape(c, cream, [-14, 0], [-7, -12, 7, -12, 14, 0], [7, 12, -7, 12, -14, 0]);
  oval(c, "#2cbbae", 5 * look, 0, 7, 8);
  wink(c, 5 * look, 0, 4.5);
  c.restore();
}

function hush({ c, t, ink }) {
  const quiet = ease(t, 0.12, 0.4) - ease(t, 0.7, 0.91);
  const talk = (1 - quiet) * (4 + 3 * sin(turn * t * 5));
  ink({ scaleX: 1 - 0.036 * quiet, y: 0.02 * quiet });
  pose(c, 0, -6, 0, 1, talk / 25 + 1);
  rim(
    c,
    "#f5547f",
    [-31, 0],
    [-22, 0, -13, -19, 0, -10],
    [13, -19, 22, 0, 31, 0],
    [18, 20, -18, 20, -31, 0],
  );
  shape(
    c,
    "#751e49",
    [-27, 0],
    [-16, 2, -7, -4, 0, -1],
    [7, -4, 16, 2, 27, 0],
    [13, 1 + talk, -13, 1 + talk, -27, 0],
  );
  line(c, "#ffabc3", 3, [-17, 6], [-11, 10, -5, 9]);
  for (const s of sides) {
    line(c, "#ffe684", 3, [s * 37, -3], [s * (38 + talk), -7]);
    line(c, "#ffe684", 3, [s * 37, 4], [s * (38 + talk), 7]);
  }
  c.restore();
  pose(
    c,
    3 * sin(t * 20) * quiet,
    26,
    0.19 * (1 - quiet),
    1,
    0.15 + 0.85 * quiet,
  );
  rim(
    c,
    "#ffb481",
    [-8, 0],
    [-8, -42],
    [-8, -54, 6, -54, 6, -42],
    [6, -15],
    [18, -17, 20, -6, 18, 0],
  );
  line(c, "#ffe4b5", 3, [-4, -41], [-4, -20]);
  box(c, "#ff818b", -5, -46, 8, 10, 4);
  line(c, "#c76c61", 2, [7, -12], [7, -5]);
  c.restore();
}

function daisies({ c, t, ink }) {
  const grow = ease(t, 0.14, 0.58),
    breeze = sin(12 * t);
  ink({ y: -0.04 * grow, rotate: -0.022 * breeze });
  oval(c, "#579ca9", -1, 25, 43, 3.5);
  pose(c, 31 + 4 * breeze, -15 + 2 * cos(13 * t));
  for (let i = 0; i < 4; i++) {
    const p = (t * 3.1 + i * 0.28) % 1;
    const x = -12 + 8 * i - 7 * p;
    const y = 6 + 19 * p;
    oval(c, "#75dbff", x, y, 2.1 * sin(PI * p), 4.4 * sin(PI * p), 0.39);
  }
  for (const [x, y, r] of [
    [-12, 0, 7],
    [-3, -4, 10],
    [7, -3, 8],
    [14, 0, 6],
  ])
    oval(c, "#c8eafe", x, y, r);
  box(c, "#86c9ed", -17, 0, 35, 7, 3.5);
  oval(c, "#f1fcff", -6, -7, 5, 2, -0.5);
  c.restore();
  const blooms = [
    [-34, -9, 0.11, "#ff82ad"],
    [-17, -19, 0.18, cream],
    [0, -9, 0.24, "#fe715f"],
  ];
  for (const [x, y, start, color] of blooms) {
    const pop = beat(t, start + 0.13, start + 0.25, start + 0.35);
    const size = 0.11 + 0.89 * ease(t, start, start + 0.24);
    const tip = x + 2.6 * breeze,
      top = 3 + (y - 3) * size;
    line(c, "#50b775", 3.5, [-17, 5], [(tip - 22) / 2, -1, tip, top]);
    pose(c, -17, 4, 0.45 + x * 0.026, 1, size);
    shape(
      c,
      "#9ade68",
      [0, 0],
      [-13, -3, -14, -8, -13, -13],
      [-4, -11, 0, -7, 0, 0],
    );
    c.restore();
    pose(c, tip, top, 0.22 * breeze + 0.9 * (1 - size), size + 0.13 * pop);
    for (let j = 0; j < 6; j++) {
      c.rotate(turn / 6);
      oval(c, color, 0, -5.7, 3.6, 4.8);
    }
    oval(c, "#ee7e31", 0, 0, 5);
    oval(c, "#ffe04e", 0, -0.6, 4.4);
    oval(c, cream, -1.6, -2, 1.8);
    c.restore();
  }
  rim(
    c,
    "#ffbe36",
    [-29, 1],
    [-4, 1],
    [-4, 9],
    [0, 14, 26, 4, 26, 21],
    [26, 24],
    [-29, 24],
  );
  line(c, "#ffed84", 3, [-23, 7], [-23, 15]);
  line(c, "#ffe881", 3, [9, 14], [19, 13, 20, 17]);
  box(c, "#139b9b", -32, 0, 31, 6, 2);
  box(c, "#67e8ce", -31, 0, 29, 2, 1);
  box(c, "#096277", -31, 21, 59, 6, 3);
  line(c, "#77e2cc", 2, [-28, 22], [25, 22]);
}

function pollinate({ c, t, ink }) {
  const visit = ease(t, 0.07, 0.44) - ease(t, 0.57, 0.88);
  const dip = beat(t, 0.35, 0.49, 0.66);
  ink({ y: 0.046 * dip, rotate: -0.028 * visit });
  pose(c, -47, 21, 0.045 * dip);
  line(c, "#ae6a52", 6, [0, 0], [29, -17, 59, 1, 91, -11]);
  line(c, "#ffc18b", 2, [3, -2], [25, -13, 52, -3, 67, -8]);
  line(c, "#b56c53", 4, [23, -7], [29, -10, 32, -24]);
  for (const [x, y, a] of [
    [10, -5, -0.6],
    [34, -11, 0.2],
    [56, -7, 2.1],
    [82, -9, 0.6],
  ]) {
    pose(c, x, y, a + 0.12 * sin(t * 11 + x));
    shape(
      c,
      "#70cf83",
      [0, 0],
      [-12, -8, -4, -15, 2, -19],
      [10, -8, 10, -4, 0, 0],
    );
    line(c, "#278e70", 1.9, [0, -1], [1, -12]);
    c.restore();
  }
  for (const [x, y, r] of [
    [18, -11, 0.78],
    [32, -25, 0.93],
    [72, -9, 0.86],
    [91, -13, 0.63],
  ]) {
    pose(
      c,
      x,
      y,
      0.23 * sin(t * 9 + x),
      r * (0.27 + 0.73 * ease(t, x * 0.002, x * 0.002 + 0.22)),
    );
    for (let i = 0; i < 5; i++) {
      c.rotate(turn / 5);
      oval(c, i % 2 ? "#ff94bb" : "#ffc2cf", 0, -8, 6, 8);
      oval(c, "#ff6c94", 0, -5, 2, 4);
    }
    oval(c, "#ffe072", 0, 0, 5);
    c.restore();
  }
  c.restore();
  pose(
    c,
    40 - 20 * visit - 43 * ease(t, 0.59, 0.96),
    -10 - 6 * sin(t * 11) * (1 - visit) + 5 * dip,
    0.2 * cos(t * 12),
    0.91,
  );
  for (const s of sides)
    oval(c, "#d2faff", s * 5, -9, 5, 7 + 3 * cos(70 * t), s * 0.67);
  shape(c, cream, [9, -4], [21, 0], [9, 4]);
  rim(
    c,
    "#ffd953",
    [-16, 0],
    [-16, -14, 15, -14, 15, 0],
    [15, 14, -16, 14, -16, 0],
  );
  for (const x of [0, 8]) line(c, dark, 4, [x - 1, -8], [x + 3, 0, x - 1, 8]);
  wink(c, -9, 0, 2.7);
  c.restore();
}

function kennel({ c, t, ink }) {
  const step =
    ease(t, 0.14, 0.36) + 0.11 * beat(t, 0.31, 0.4, 0.51) - ease(t, 0.81, 1);
  const tilt = beat(t, 0.4, 0.57, 0.78);
  ink({ rotate: tilt * 0.036, y: -0.04 * beat(t, 0.21, 0.37, 0.51) });
  oval(c, "#5a684d", 0, 24, 45, 4);
  rim(c, "#f29c61", [-32, -6], [0, -22], [32, -6], [32, 24], [-32, 24]);
  for (let y = 3; y <= 20; y += 8) line(c, "#c35d4c", 2, [-31, y], [31, y]);
  line(c, dark, 12, [-37, -4], [0, -24], [37, -4]);
  line(c, "#ff6562", 8, [-37, -4], [0, -24], [37, -4]);
  line(c, "#ffaf80", 2, [-37, -7], [0, -26], [37, -7]);
  shape(
    c,
    "#512b43",
    [-21, 24],
    [-21, 8],
    [-21, -15, 21, -15, 21, 8],
    [21, 24],
  );
  line(c, cream, 5, [-7, -13], [7, -13]);
  for (const s of sides)
    for (const h of [-15, -11]) oval(c, cream, 8 * s, h, 2.7);
  pose(c, 0, 20 - 12 * step, 0.22 * tilt, 0.32 + 0.66 * step);
  for (const s of sides)
    oval(c, "#9d523c", s * 14, 0, 6, 12, -s * (0.3 + 0.19 * sin(20 * t)));
  oval(c, "#ffcc82", 0, 1, 16, 14);
  oval(c, "#bc7547", 7, -1, 7, 9);
  for (const s of sides) wink(c, 6 * s, -1, 2.8);
  oval(c, pink, 0, 10, 4, 4 + 1.4 * cos(t * 29));
  for (const s of sides) oval(c, cream, 3 * s, 6, 5.5, 4);
  oval(c, dark, 0, 4, 4, 2.9);
  c.restore();
  for (const s of sides) oval(c, cream, s * 11, 22, 7 * step, 4 * step);
}

function houseKeys({ c, t, ink }) {
  const swing = 0.44 * sin(12 * t) * (0.98 - 0.42 * t);
  const flash = beat(t, 0.25, 0.46, 0.68);
  ink({ rotate: -0.085 * swing, y: -0.035 * flash });
  pose(c, 0, -18 + 2 * cos(12 * t), swing);
  c.beginPath();
  c.arc(0, 0, 9, 0, turn);
  c.lineWidth = 5;
  c.strokeStyle = "#7896c4";
  c.stroke();
  line(c, "#e2f5ff", 3, [-8, -3], [-3, -13, 7, -6]);
  pose(c, 7, 5, -0.48 + 0.29 * sin(15 * t));
  oval(c, dark, 0, 4, 11);
  oval(c, "#f7ad39", 0, 4, 9.5);
  box(c, "#fcb844", -4, 9, 8, 28, 2);
  box(c, "#ffb646", 0, 27, 10, 5, 1);
  box(c, "#ffb646", 0, 34, 12, 5, 1);
  line(c, "#fff4a1", 3, [-2, 15], [-2, 35]);
  oval(c, "#7d4c49", 0, 4, 4.8);
  line(c, "#ffed94", 2.8, [-7, 3], [-6, -4, 1, -3]);
  line(c, "#d4eeff", 3, [0, -5], [2, 3]);
  c.restore();
  pose(c, -6, 6, 0.32 - 0.18 * cos(13 * t), 0.94);
  line(c, "#c0e6ff", 4, [0, 0], [0, 11]);
  rim(c, "#ffda83", [-17, 19], [0, 6], [17, 19], [17, 37], [-17, 37]);
  box(c, "#ce5146", -14, 8, 7, 12, 1);
  line(c, dark, 9, [-20, 21], [0, 5], [20, 21]);
  line(c, "#ff6056", 6, [-20, 21], [0, 5], [20, 21]);
  line(c, "#ff996c", 2, [-19, 19], [0, 4]);
  oval(c, "#9d4449", 0, 10, 3.4);
  oval(c, "#e9f4ff", 0, 9, 2);
  box(c, "#308895", -13, 22, 11, 15, 2);
  oval(c, cream, -5.3, 30, 1.6);
  box(c, "#883d50", 2, 22, 12, 12, 1);
  box(c, "#ff9548", 4, 24, 8, 8, 1);
  oval(c, "#ffffb9", 8, 28, 5 * flash);
  line(c, "#9c5845", 1.6, [8, 23], [8, 33]);
  line(c, "#9c5845", 1.6, [3, 28], [13, 28]);
  c.restore();
  c.restore();
}

function sofa({ c, t, ink }) {
  const stretch = beat(t, 0.13, 0.51, 0.79),
    snooze = sin(17 * t);
  ink({ scaleX: 1 + 0.044 * stretch, y: 0.017 * snooze });
  for (const s of sides) box(c, "#ba8869", s * 34 - 4, 15, 8, 12, 3);
  box(c, dark, -43, -23, 86, 44, 15);
  box(c, "#6483c4", -41, -21, 82, 40, 13);
  for (const x of [-38, 1]) {
    box(c, "#91c4e3", x, -19, 37, 27, 10);
    oval(c, "#6388c7", x + 19, -12, 2);
  }
  box(c, "#5979ad", -42, 2, 84, 20, 7);
  box(c, "#c1f5ee", -37, 5, 74, 9, 5);
  for (const s of sides) {
    box(c, "#6795d2", s * 41 - 9, -7, 18, 27, 8);
    oval(c, "#8bdcd6", s * 41, 0, 9, 9);
    oval(c, "#6599c8", s * 41, 0, 4);
  }
  pose(c, 0, 1, 0, 0.91 + 0.1 * stretch, 1);
  line(
    c,
    "#ec934c",
    7,
    [19, 1],
    [36, 2, 24, 26, 42 + 6 * sin(10 * t), 15 - 9 * stretch],
  );
  oval(c, "#ffbf63", 7, 0, 20 + stretch, 10 + snooze);
  for (let x = 4; x <= 16; x += 6) line(c, "#e27a3c", 3, [x, -8], [x + 1, -4]);
  oval(c, cream, -17 - stretch * 13, 6, 8, 3.5);
  oval(c, "#ffe1a0", -10 - stretch * 13, 10, 7, 3.3);
  pose(
    c,
    -13 - 6 * stretch,
    -1 + 2 * snooze - 3 * stretch,
    -0.12 - 0.22 * stretch,
    1 + 0.08 * stretch,
  );
  rim(
    c,
    "#ffbd65",
    [-12, -2],
    [-11, -14],
    [-4, -8],
    [4, -8],
    [11, -14],
    [12, 0],
    [14, 14, -14, 14, -12, -2],
  );
  for (const s of sides) line(c, dark, 2, [s * 8, 0], [s * 6, 3, s * 3, 0]);
  const yawn = beat(t, 0.23, 0.45, 0.63);
  oval(c, "#742147", 0, 4, 2 + 1.7 * yawn, 1.4 + 3 * yawn);
  oval(c, pink, 0, 6, 2.3 * yawn, 1.5 * yawn);
  c.restore();
  c.restore();
}

function hideout({ c, t, ink }) {
  const open = ease(t, 0.16, 0.42) - ease(t, 0.75, 0.96);
  const send = ease(t, 0.41, 0.91),
    ladder = ease(t, 0.08, 0.39);
  ink({ y: -0.032 * open, rotate: 0.025 * sin(t * 9) * ladder });
  rim(
    c,
    "#986548",
    [-18, 27],
    [-8, 7, -15, -8, -24, -17],
    [-8, -10],
    [-4, 0],
    [8, -12],
    [3, 7, 4, 20, 10, 27],
  );
  for (const [x, y, r] of [
    [-36, 0, 11],
    [-30, -11, 14],
    [-14, -13, 13],
    [6, -17, 11],
    [23, -7, 14],
    [36, 0, 10],
  ]) {
    pose(c, x + 1.5 * sin(t * 10 + x), y);
    oval(c, "#308569", 0, 0, r);
    oval(c, "#75c868", -2, -3, r * 0.89);
    oval(c, "#a8ec72", -5, -7, 5, 3, -0.6);
    c.restore();
  }
  rim(c, "#ffbb69", [-23, 8], [-23, -11], [0, -23], [22, -11], [22, 8]);
  line(c, "#b4464d", 6, [-26, -10], [0, -25], [26, -10]);
  line(c, "#ff8477", 3, [-26, -12], [0, -27], [26, -12]);
  box(c, dark, -9, -11, 18, 16, 2);
  box(c, "#ffe787", -7, -9, 14, 12, 1);
  for (const s of sides)
    box(c, "#a5553a", s * (3.7 + 7 * open) - 3.5, -9, 7, 12, 1);
  line(c, "#875339", 5, [-32, 9], [31, 9]);
  pose(c, 20, 11, 0.22 * sin(t * 10) * ladder, 1, 0.05 + 0.94 * ladder);
  for (const s of sides) line(c, "#f9c489", 2.5, [s * 6, 0], [s * 6, 18]);
  for (let y = 5; y <= 17; y += 6) line(c, "#ffd998", 2.6, [-6, y], [6, y]);
  c.restore();
  pose(
    c,
    50 * send,
    -2 - 14 * sin(PI * send),
    -0.47 * cos(PI * send),
    ease(t, 0.39, 0.52),
  );
  shape(c, cream, [-11, -6], [13, 0], [-8, 6], [-4, 0]);
  shape(c, "#8fbcec", [-4, 0], [13, 0], [-5, 4]);
  c.restore();
}

function pawprint({ c, t, ink }) {
  const thud = beat(t, 0.1, 0.24, 0.35);
  const lift = ease(t, 0.24, 0.47);
  ink({ y: 0.052 * thud, scaleY: 1 - 0.081 * thud });
  pose(c, 0, 3 + 3 * thud, -0.09, 0.94 + 0.09 * thud, 0.97 - 0.08 * thud);
  oval(c, "#985047", 0, 4, 43, 22);
  oval(c, "#f3aa6a", 0, 0, 43, 23);
  oval(c, "#db835b", 0, 0, 37, 20);
  pose(c, 0, -1, 0, 0.07 + 0.93 * ease(t, 0.13, 0.27));
  const pad = [
    [-12, 14],
    [-21, 11, -11, 5, -8, 0],
    [-3, -5, 4, -5, 8, 0],
    [11, 5, 21, 11, 12, 14],
    [7, 17, 3, 11, 0, 12],
    [-4, 12, -9, 16, -12, 14],
  ];
  path(c, "#582d3a", "#ffcd83", 2.8, ...pad);
  for (const s of sides) {
    oval(c, "#ffcd83", 18 * s, -3, 6.8, 8, -s * 0.42);
    oval(c, "#ffcd83", 7 * s, -11, 6.8, 8.8, -s * 0.18);
    oval(c, "#582d3a", 18 * s, -4, 5.4, 6.7, -s * 0.42);
    oval(c, "#582d3a", 7 * s, -12, 5.4, 7.4, -s * 0.18);
  }
  c.restore();
  c.restore();
  if (lift < 1) {
    pose(
      c,
      8 + 9 * lift,
      -15 + 11 * thud - 13 * lift,
      0.27 + 0.28 * lift,
      (1 - lift) * (1 + 0.2 * thud),
    );
    rim(
      c,
      "#ff9b43",
      [-13, -10],
      [-9, -14],
      [10, -14],
      [16, 7],
      [24, 11, 24, 23, 15, 23],
      [-15, 23],
      [-27, 15, -15, 5, -13, -10],
    );
    line(c, "#c65538", 4, [-11, -7], [2, -6]);
    line(c, "#c65538", 4, [-12, 0], [-3, 1]);
    for (let i = -1; i <= 1; i++)
      oval(c, cream, i * 12, 15 - Math.abs(i) * 2, 9, 9);
    c.restore();
  }
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      const p = ease(t, 0.21, 0.66 + i * 0.09);
      const y = 10 - 4 * i - 30 * sin(PI * p) * (1 - 0.16 * i);
      oval(
        c,
        i === 1 ? "#fff0a0" : "#fdac6e",
        s * (31 + 7 * i + 14 * p),
        y,
        4.6 * sin(PI * p),
        3.6 * sin(PI * p),
        p * 9,
      );
    }
}

function uchiwa({ c, t, ink }) {
  const swish = sin(turn * (t * 2 + 0.28));
  ink({ x: 0.045 * swish, rotate: -0.042 * swish });
  for (const s of sides) {
    pose(c, s * 31, 3, 0, s, 1);
    c.globalAlpha *= 0.45 + 0.44 * swish * s;
    line(
      c,
      "#a3edff",
      3,
      [-8, 1],
      [12 + swish * s * 5, 1],
      [28, 0, 22, -16, 14, -8],
    );
    line(c, "#80b7f7", 2, [1, 9], [13, 9]);
    c.restore();
  }
  pose(c, 0, 0, 0.68 * swish, 0.6 + 0.43 * swish ** 2, 1);
  line(c, "#cf8046", 6, [0, 3], [0, 26]);
  line(c, "#ffdc95", 2, [-1, 5], [-1, 25]);
  path(
    c,
    "#ffefcb",
    "#ff886e",
    3,
    [-3, 13],
    [-38, 17, -32, -27, 0, -27],
    [32, -27, 38, 17, 3, 13],
  );
  for (let i = -2; i <= 2; i++) line(c, "#efa86d", 1.6, [0, 13], [i * 8, 2]);
  const tail = 4 * sin(24 * t);
  shape(
    c,
    "#ff8653",
    [5, -8],
    [18, -17, 21, -14 + tail],
    [17, -7],
    [21, 1 + tail],
    [12, 0, 5, -8],
  );
  oval(c, "#e84749", -5, -8, 13, 8, -0.19);
  oval(c, cream, -11, -9, 3.5);
  oval(c, dark, -12, -9, 2);
  shape(c, "#f99952", [-5, -5], [5, -8], [1, 0]);
  oval(c, "#70bedb", -19, -14, 2);
  oval(c, "#70bedb", -15, -19, 2.4);
  c.restore();
}

function portrait({ c, t, ink }) {
  const release = ease(t, 0.13, 0.47) - ease(t, 0.74, 0.93);
  const drift = sin(15 * t);
  const tip = 0.24 * release + 0.09 * sin(t * 30) * beat(t, 0.26, 0.5, 0.9);
  ink({ rotate: -0.18 * tip, y: 0.022 * drift });
  pose(c, -14, 0, tip);
  box(c, "#a05045", -23, -23, 46, 48, 5);
  box(c, "#ffbb54", -22, -23, 44, 46, 4);
  box(c, "#ffe8a0", -19, -20, 38, 40, 3);
  box(c, "#392958", -16, -17, 32, 34, 2);
  oval(c, "#653e87", 0, 0, 13, 16);
  for (const x of [-18, 18])
    for (const y of [-19, 19]) oval(c, "#c76946", x, y, 2);
  c.restore();
  pose(
    c,
    -14 + 32 * release,
    -2 + 3 * drift * release,
    0,
    0.68 + 0.32 * release,
  );
  path(
    c,
    "#adf2ff",
    "#6e93d8",
    2,
    [18, 2],
    [17, 23, -8, 27, -13 - 31 * release, 8 + 4 * drift],
    [-8, 15, -16, 1, -15, -5],
    [-13, -27, 19, -25, 18, 2],
  );
  shape(
    c,
    "#f4ffff",
    [-13, -2],
    [-11, -26, 19, -22, 16, 1],
    [13, 17, 2, 17, -9, 13],
    [-4, 6, -14, 5, -13, -2],
  );
  pose(c, 6 * release, -1);
  for (const s of sides) oval(c, "#694684", s * 6, -3, 2.4, 4.3);
  oval(c, "#693478", 0, 5, 3, 2 + 4 * release);
  c.restore();
  c.restore();
  for (const s of sides) {
    pose(c, 39 + 6 * s, 7 * s + 4 * drift, 0, release * 0.82);
    shape(
      c,
      "#a88bfa",
      [0, -10],
      [2, -2, 7, -2, 6, 3],
      [6, 11, -7, 11, -7, 3],
      [-6, -4, 0, -4, 0, -10],
    );
    oval(c, "#bcf9ff", 0, 4, 3.5, 4);
    c.restore();
  }
}

function professor({ c, t, ink }) {
  const focus =
    ease(t, 0.14, 0.34) +
    0.11 * beat(t, 0.29, 0.38, 0.47) -
    0.84 * ease(t, 0.71, 0.91);
  const glance =
    ease(t, 0.26, 0.4) - 2 * ease(t, 0.49, 0.62) + ease(t, 0.68, 0.84);
  const blink = 1 - 0.94 * beat(t, 0.62, 0.68, 0.74);
  ink({ scale: 1 + 0.044 * focus, rotate: 0.022 * glance });
  pose(c, 0, -2, 0.076 * glance);
  rim(
    c,
    "#c58759",
    [-29, -2],
    [-31, -13, -33, -23],
    [-19, -21, -14, -17],
    [0, -21, 14, -17],
    [18, -21, 33, -23],
    [30, -14, 29, -1],
    [33, 32, -31, 32, -29, -2],
  );
  for (const s of sides) {
    oval(c, "#f9c587", s * 13, 0, 16, 17);
    oval(c, cream, s * 13, 0, 13, 13);
    pose(c, 13 * s + glance * 4, 0, 0, 1, blink);
    wink(c, 0, 0, 5 + 3 * focus);
    c.restore();
  }
  shape(c, "#ff9933", [-6, 9], [0, 5], [6, 9], [0, 17]);
  pose(c, 0, 10 * (1 - focus), 0);
  line(c, "#52324c", 4, [-6, 0], [0, -7, 6, 0]);
  for (const s of sides) {
    line(c, "#563357", 5, [28 * s, 0], [37 * s, -6]);
    c.beginPath();
    c.arc(16 * s, 0, 15, 0, turn);
    c.fillStyle = "#79eaf932";
    c.fill();
    c.strokeStyle = "#43325a";
    c.lineWidth = 5;
    c.stroke();
    c.strokeStyle = "#86f6ec";
    c.lineWidth = 2.6;
    c.stroke();
    line(c, "#fff", 2.5, [s * 16 - 10, -4], [s * 16 - 8, -9, s * 16 - 5, -10]);
  }
  c.restore();
  oval(c, "#ba704a", -32, 17 - 5 * focus, 8, 13, 0.42);
  line(c, "#f3a05b", 3, [-33, 18 - 6 * focus], [-29, 11 - 6 * focus]);
  c.restore();
}

export default {
  fire: [lighter, flambe, hearth],
  fear: [flashlight, spider, scaredCat],
  secret: [spy, hush],
  spring: [daisies, pollinate],
  home: [kennel, houseKeys, sofa, hideout],
  footprints: [pawprint],
  fan: [uchiwa],
  ghost: [portrait],
  glasses: [professor],
};

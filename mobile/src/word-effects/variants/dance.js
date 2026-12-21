const { PI, sin, cos, abs, min, max } = Math;
const tau = 2 * PI;
const plum = "#432747",
  navy = "#21305b",
  cream = "#fff6df",
  gold = "#ffce56";
const step = (t, a, b) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const peak = (t, a, w) => 1 - step(abs(t - a), 0, w);

function paint(c, fill, edge, w) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
function path(c, fill, edge, w, [x, y], ...p) {
  c.beginPath();
  c.moveTo(x, y);
  for (const a of p) {
    if (a.length === 2) c.lineTo(...a);
    else if (a.length === 4) c.quadraticCurveTo(...a);
    else c.bezierCurveTo(...a);
  }
  if (fill) c.closePath();
  paint(c, fill, edge, w);
}
function line(c, edge, w, ...p) {
  path(c, null, edge, w, ...p);
}
function oval(c, fill, x, y, rx, ry = rx, a = 0, edge, w = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, tau);
  paint(c, fill, edge, w);
}
function box(c, fill, x, y, width, height, r, edge, w = 2) {
  c.beginPath();
  c.roundRect(x, y, width, height, r);
  paint(c, fill, edge, w);
}
function at(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function glint(c, x, y, r, fill) {
  path(
    c,
    fill,
    null,
    0,
    [x, y - r],
    [x + r * 0.12, y - r * 0.12, x + 0.85 * r, y],
    [x + 0.12 * r, y + r * 0.12, x, y + r],
    [x - r * 0.12, y + r * 0.12, x - 0.85 * r, y],
    [x - 0.12 * r, y - r * 0.12, x, y - r],
  );
}

function mirrorBall({ c, t, ink }) {
  const beat = (1 - cos(tau * t * 5)) / 2;
  const sway = sin(7 * t) * (1 - 0.36 * t);
  const y = -4 - 4 * (1 - step(t, 0, 0.21)) + 1.6 * peak(t, 0.23, 0.09);
  const x = 6 * sway;
  ink({ rotate: 0.026 * sway, scale: 1 + 0.031 * beat });
  line(c, "#b7c2fc", 2.8, [0, -28], [x, y]);
  const palette = [
    "#88f9ff",
    "#5c88ff",
    "#d2adff",
    "#ff81cf",
    "#ffde78",
    "#bdfbff",
  ];
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const a = tau * (1.63 * t + 0.33 * j + 0.15 * s);
      const dx = s * (37 + 11 * sin(a));
      const dy =
        j === 1 ? -17 + 5 * cos(a) : j === 2 ? 2 + 6 * cos(a) : 22 + 2 * cos(a);
      const light = palette[j + (s > 0 ? 3 : 0)];
      c.save();
      c.globalAlpha *= 0.18 + 0.2 * beat;
      path(
        c,
        light,
        null,
        0,
        [x, y],
        [dx - s * 6, dy + 4],
        [dx + s * 5, dy - 4],
      );
      c.restore();
      oval(c, light, dx, dy, 5 + 2 * beat, 1.7, -0.22 * s);
    }
  }
  at(c, x, y, -0.24 * sway);
  oval(c, navy, 0, 0, 19.8, 19.8, 0, navy, 2.6);
  c.save();
  c.clip();
  const radius = 19.6,
    hop = PI / 8,
    turn = 9.5 * t;
  for (let i = -4; i < 4; i++) {
    const y0 = radius * sin(i * hop),
      y1 = radius * sin((i + 1) * hop);
    const r0 = radius * cos(i * hop),
      r1 = radius * cos((i + 1) * hop);
    for (let j = -29; j <= 4; j++) {
      const a = j * hop + turn;
      if (a > PI / 2 || a + hop < -PI / 2) continue;
      const l = sin(max(-PI / 2, a)),
        r = sin(min(PI / 2, a + hop));
      const id = (i * 7 + j * 5 + 198) % 6;
      const flash = sin(j * 11 + i * 4 + 12 * t) > 0.86;
      const color = flash ? "#ffffff" : palette[id];
      path(
        c,
        color,
        "#424582",
        1.05,
        [l * r0, y0],
        [r * r0, y0],
        [r * r1, y1],
        [l * r1, y1],
      );
    }
  }
  path(
    c,
    "#34238255",
    null,
    0,
    [-22, 1],
    [-8, 19, 17, 12, 17, -12],
    [25, -10],
    [25, 23],
    [-22, 23],
  );
  c.restore();
  oval(c, null, 0, 0, 19, 19, 0, "#d4edff", 1.4);
  glint(c, -11, -8, 4 + 6 * peak(t, 0.45, 0.15), "#ffffff");
  glint(c, 15, 9, 2 + 6 * peak(t, 0.63, 0.17), "#ffffdf");
  c.restore();
  for (let i = -2; i <= 2; i++) {
    oval(c, palette[i + 2], 13 * i, 23 + 2 * cos(i + 19 * t), 4.8 + beat, 1.6);
  }
}

function samba({ c, t, ink }) {
  const rhythm = tau * (3.43 * t - 0.12);
  const swing = sin(rhythm),
    bounce = swing * swing;
  const jump = peak(t, 0.49, 0.14);
  const x = 8 * swing,
    y = 3 - 4 * bounce - 5 * jump;
  const edge = "#732646",
    pink = "#ff657d",
    peach = "#ffac86";
  ink({ x: 0.046 * swing, y: -0.039 * jump, rotate: 0.03 * swing });
  oval(c, "#a481ce60", x, 25, 23 - 7 * jump, 2.7);
  at(c, x, y, 0.11 * swing);
  for (const s of [-1, 1]) {
    const kick = 0.5 + 0.5 * s * swing;
    for (let i = 0; i < 3; i++) {
      const end = s * (6 + 10 * i + 4 * kick);
      const toe = 18 - 3 * i - (5 + 2 * i) * kick + 2 * sin(rhythm + i * 1.6);
      const leg = [
        [s * (1 + 4 * i), 5],
        [s * (2 + 6 * i), 21 - i * 2, end, toe + 7, end, toe],
      ];
      line(c, edge, 10.4, ...leg);
      line(c, i === 1 ? "#f05277" : pink, 6.4, ...leg);
      oval(c, peach, end, toe, 2.1);
    }
    const shake = sin(2 * rhythm + s);
    const hx = s * (25 + 4 * kick),
      hy = -1 - 8 * kick + 2 * shake;
    const arm = [
      [s * 12, 4],
      [s * 22, 12 - 6 * kick, hx, hy],
    ];
    line(c, edge, 10.5, ...arm);
    line(c, pink, 6.8, ...arm);
    at(c, hx, hy, s * (0.55 + 0.45 * shake));
    line(c, plum, 5.6, [0, 3], [0, -8]);
    line(c, "#ffe59f", 2.8, [0, 2], [0, -8]);
    oval(c, gold, 0, -10, 5.9, 7.1, 0, plum, 2);
    path(
      c,
      s > 0 ? "#31debf" : "#91e357",
      null,
      0,
      [-5, -13],
      [5, -13],
      [5, -9],
      [0, -6, -5, -9],
    );
    oval(c, cream, -2, -14, 2, 1.2, -0.5);
    c.restore();
  }
  oval(c, pink, 0, -2, 18.5, 16.4, 0, edge, 2.4);
  path(
    c,
    "#44dec3",
    edge,
    1.7,
    [-17.8, -9],
    [-5, -14, 16, -11],
    [18, -6],
    [0, -9, -18.5, -4],
  );
  for (let i = -1; i <= 1; i++) oval(c, cream, i * 9, -9 + (i - 0.3) ** 2, 1.4);
  for (const s of [-1, 1]) {
    line(c, plum, 2.5, [s * 5, 0], [s * 7, -4.8, s * 9, 0]);
    oval(c, "#ffbd98", 12 * s, 3, 3, 1.8);
  }
  oval(c, "#ffb991", 0, 4, 5.4, 4.2, 0, edge, 1.7);
  oval(c, edge, 0, 4, 2.6, 1.3 + 1.4 * bounce);
  c.restore();
}

function pirouette({ c, t, ink }) {
  const spin = tau * (step(t, 0.085, 0.46) + step(t, 0.55, 0.93));
  const front = cos(spin),
    side = sin(spin);
  const float = 0.5 - 0.5 * cos(t * 4 * PI);
  const wobble = sin(t * 19) * peak(t, 0.49, 0.21);
  ink({ rotate: 0.035 * side });
  const tan = "#ffc384",
    brown = "#713b46",
    pink = "#ff71af";
  at(c, 0, 0, -0.03 * wobble);
  line(c, gold, 3.7, [22, 20], [30, 20]);
  for (const s of [-1, 1]) {
    oval(
      c,
      null,
      32,
      20 + s * 4.4 * cos(tau * t * 2),
      4.7,
      1.1 + 3 * abs(cos(tau * t * 2)),
      0,
      gold,
      2.5,
    );
  }
  box(c, "#b55ba1", -24, 15, 48, 12, 4, plum, 2.3);
  box(c, "#ffa3ca", -21, 17, 37, 7, 2);
  oval(c, "#ffe095", 0, 15, 24, 4.4, 0, plum, 2);
  oval(c, "#cb597e", 0, 15, 17, 2.2);
  for (let i = -1; i <= 1; i++) glint(c, 13 * i, 22, 3.6, cream);
  line(c, brown, 5.5, [0, 14], [0, 4]);
  line(c, tan, 2.4, [0, 14], [0, 4]);
  line(c, brown, 6, [0, 6], [16 * front, 8 - float * 4]);
  line(c, tan, 3, [0, 6], [16 * front, 8 - float * 4]);
  at(c, 0, -0.9 * float, -0.08 * side);
  for (const s of [-1, 1]) {
    const arm = [
      [s * 4, -3],
      [s * 14, -1, s * (18 + 3 * front), -9 - 5 * front],
    ];
    line(c, brown, 6.8, ...arm);
    line(c, tan, 3.5, ...arm);
    oval(c, tan, 8.6 * s, -19, 4.9, 4.5, 0, brown, 1.8);
    oval(c, "#ff928a", 8.6 * s, -19, 2.5);
  }
  oval(c, pink, 0, -1, 6.7, 9.6, 0, plum, 1.8);
  oval(c, tan, 0, -13, 11.8, 10.1, 0, brown, 2.1);
  if (front > -0.6) {
    c.save();
    c.clip();
    c.globalAlpha *= step(front, -0.6, -0.1);
    oval(c, cream, side * 10, -10.5, 5.1, 3.6);
    oval(c, brown, side * 10, -11.5, 2.1, 1.5);
    for (const s of [-1, 1]) {
      oval(c, plum, s * 5.6 + side * 9, -14, 1.4, 1.8);
      oval(c, "#ff8290", s * 7 + side * 9, -10, 2.1, 1.4);
    }
    c.restore();
  }
  if (front < 0.15) {
    c.save();
    c.globalAlpha *= step(front, 0.15, -0.55);
    for (const s of [-1, 1]) {
      oval(c, pink, s * 4 - side * 9, -10, 5, 3.9, s * 0.3, plum, 1.5);
    }
    oval(c, cream, -side * 9, -10, 2.6, 2.8, 0, plum, 1.3);
    c.restore();
  }
  path(
    c,
    gold,
    brown,
    1.6,
    [-5, -21],
    [-6, -26],
    [-2.5, -24],
    [0, -27],
    [3, -24],
    [6, -26],
    [5, -21],
  );
  const skirt = 15 + 5 * abs(side);
  path(
    c,
    "#ffadd9",
    plum,
    1.8,
    [-5, 0],
    [-skirt, 4],
    [-skirt, 10, -7, 7],
    [-3.5, 11, 2, 7.5],
    [8, 11, 11, 7],
    [skirt, 9, skirt, 4],
    [5, 0],
  );
  for (let i = -1; i <= 1; i++)
    line(c, "#fff5eb", 2, [i * 4, 2], [i * 10 + 3 * side, 5]);
  c.restore();
  c.restore();
  for (const s of [-1, 1]) {
    at(c, s * 32, -7, s * 0.12);
    line(
      c,
      s > 0 ? "#73e7ed" : "#ffa2d4",
      2.6,
      [s * 8, -4 - 3 * front],
      [s * 13, 4, 0, 10],
    );
    glint(c, s * 2, -9, 3 + 3 * float, gold);
    c.restore();
  }
}

function puffer({ c, t, ink }) {
  const puff =
    step(t, 0.16, 0.39) - step(t, 0.59, 0.83) + 0.08 * peak(t, 0.4, 0.065);
  const twitch = sin(27 * t) * peak(t, 0.23, 0.16);
  const x = -7 + 7 * sin(6 * t) - 3 * puff,
    y = 2 * cos(7 * t);
  const edge = "#713142",
    sun = "#ffcd50";
  ink({ scaleX: 1 + 0.037 * puff, y: -0.05 * puff });
  at(c, x, y, -0.07 + 0.09 * twitch);
  const rx = 21 + 5 * puff,
    ry = 12 + 8 * puff;
  at(c, 3 - rx, 0, 0.25 * sin(26 * t), 0.85 + 0.17 * cos(26 * t), 1);
  path(
    c,
    "#ff7554",
    edge,
    2.2,
    [2, -2],
    [-8, -10, -14, -10],
    [-19, -1, -14, 10],
    [-6, 9, 2, 2],
  );
  for (const s of [-1, 1]) line(c, "#ffcf72", 2, [-5, 0], [-12, 5 * s]);
  c.restore();
  for (let i = 0; i < 13; i++) {
    const a = ((i + 0.75) * tau) / 14.5;
    if (a < 0.74 || a > 5.56 || abs(a - PI) < 0.27) continue;
    const point = (b, z) => [(rx + z) * cos(b), (ry + z) * sin(b)];
    path(
      c,
      "#ff9949",
      edge,
      1.9,
      point(a - 0.17, -2),
      point(a + 0.14 * (1 - puff), 1 + 4.1 * puff),
      point(a + 0.17, -2),
    );
  }
  oval(c, sun, 0, 0, rx, ry, 0, edge, 2.2);
  c.save();
  c.clip();
  path(
    c,
    "#fff2bf",
    null,
    0,
    [-28, 7],
    [-11, 12, 3, -1, 29, 3],
    [29, 24],
    [-28, 24],
  );
  for (const [u, v, r] of [
    [-0.69, -0.34, 2.3],
    [-0.37, -0.56, 2.7],
    [-0.1, -0.31, 2.5],
    [0.09, -0.68, 1.8],
    [-0.47, 0.05, 1.7],
  ]) {
    oval(c, "#e4773d", u * rx, v * ry, r);
  }
  oval(c, "#ffed93", -6, 3 - ry, 5.5, 1.5, -0.17);
  c.restore();
  at(c, -4, 3, -0.55 + 0.48 * sin(32 * t));
  path(
    c,
    "#ff8d48",
    edge,
    1.8,
    [1, 0],
    [-5, -8, -15, -4],
    [-16, 5, -9, 10, 1, 0],
  );
  line(c, gold, 1.8, [-6, 0], [-11, 0]);
  c.restore();
  const blink = peak(t, 0.14, 0.039) + peak(t, 0.78, 0.044);
  at(c, rx - 10.2, -3, 0, 1, 1 - 0.9 * blink);
  oval(c, "#ffffff", 0, 0, 6.2, 6.8, 0, edge, 1.9);
  oval(c, navy, 1.4, 0.2, 3.8, 4.6);
  oval(c, "#ffffff", 2.7, -1.7, 1.6);
  c.restore();
  oval(c, "#ff8d80", rx - 14, 5, 4, 2);
  oval(c, "#fa716b", rx, 2, 4, 3.6 + puff, -0.1, edge, 1.8);
  oval(c, edge, rx + 1, 2, 1.4, 1 + puff);
  c.restore();
  for (const [when, r] of [
    [0.19, 4.4],
    [0.56, 5.8],
    [0.65, 3.5],
    [0.75, 4.7],
  ]) {
    const v = step(t, when, when + 0.34);
    if (!v || v === 1) continue;
    const scale = min(1, 5 * v, 6 * (1 - v));
    at(c, x + rx + 4 + 20 * v + 2 * sin(7 * v), y - 23 * v * v, 0, scale);
    oval(c, "#74deff62", 0, 0, r, r, 0, "#7ddffa", 2);
    oval(c, "#f0ffff", -1.4, -1.5, r * 0.32);
    c.restore();
  }
}

function surpriseBag({ c, t, ink }) {
  const rustle = sin(t * 44) * peak(t, 0.19, 0.18);
  const pop = step(t, 0.24, 0.44) - step(t, 0.77, 0.98);
  const hop = peak(t, 0.43, 0.095) + 0.6 * peak(t, 0.67, 0.075);
  const x = 2.6 * rustle + 2 * sin(t * 12) * pop;
  const berry = "#8a3459",
    paper = "#ff83a0",
    fur = "#ffe4ae";
  ink({ rotate: 0.035 * rustle, y: -0.06 * hop });
  oval(c, "#743e8855", 0, 26, 28, 2.5);
  at(c, x, 0, 0.066 * rustle);
  path(
    c,
    "#be4d77",
    plum,
    2.3,
    [-24, -2],
    [-19, -9],
    [25, -9],
    [22, 18],
    [17, 24],
    [-20, 24],
  );
  line(c, plum, 5, [-9, -6], [-11, -32, 13, -32, 13, -6]);
  line(c, gold, 2.7, [-9, -6], [-11, -32, 13, -32, 13, -6]);
  for (const s of [-1, 1]) {
    at(c, s * 14, -1, s * (0.2 + 0.34 * pop) + 0.12 * rustle, s, 1);
    path(
      c,
      "#66efcf",
      "#356070",
      1.9,
      [-8, 6],
      [-10, -13],
      [-4, -10],
      [0, -18],
      [5, -12],
      [14, -14],
      [9, 4],
    );
    path(c, "#36beac", null, 0, [2, 3], [0, -14], [6, -7], [12, -11]);
    c.restore();
  }
  c.save();
  c.beginPath();
  c.rect(-24, -32, 48, 35);
  c.clip();
  at(c, 0, 18 - 27 * pop - 1.6 * hop, 0.16 * sin(12 * t));
  for (const s of [-1, 1]) {
    at(c, s * 9, -5, 0, s, 1);
    path(c, fur, plum, 2.2, [-6, -2], [4, -10], [6, -11, 6, -8], [6, 3]);
    path(c, paper, null, 0, [0, -3], [4, -7], [4, -1]);
    c.restore();
  }
  oval(c, fur, 0, 0, 16.2, 10.7, 0, plum, 2.1);
  path(
    c,
    "#f59662",
    null,
    0,
    [-6, -9],
    [-2, -10.5, 2, -9.4],
    [1, -4, -3, -4],
    [-4, -7],
  );
  for (const s of [-1, 1]) {
    if (peak(t, 0.63, 0.052) > 0.57)
      line(c, plum, 2.2, [s * 5, 1], [s * 7, -2, s * 9, 1]);
    else oval(c, plum, 7 * s, -0.3, 1.9, 2.5);
    oval(c, "#ff9993", s * 10, 3.3, 3.2, 1.6);
    line(c, plum, 1.6, [0, 3], [s * 1.7, 5.7, s * 3.3, 3.2]);
  }
  oval(c, berry, 0, 1.8, 1.8, 1.2);
  c.restore();
  c.restore();
  path(c, paper, plum, 2.2, [-24, -2], [20, -2], [17, 24], [-21, 24]);
  path(c, "#e65382", null, 0, [12, 0], [19, 0], [16, 23], [10, 23]);
  for (let i = -2; i <= 2; i++) {
    line(c, "#ffb6be", 3, [-2 + 8 * i, 2], [-2 + 7 * i, 21]);
  }
  line(c, berry, 4.6, [-12, 2], [-12, 19, 9, 19, 9, 2]);
  line(c, cream, 2.5, [-12, 2], [-12, 19, 9, 19, 9, 2]);
  at(c, 11, 9, -0.2 + 0.26 * sin(22 * t) * (hop + 0.27));
  path(
    c,
    gold,
    berry,
    1.6,
    [0, 8],
    [-17, -3, -5, -10, 0, -4],
    [5, -11, 16, -3, 0, 8],
  );
  oval(c, cream, -4, -2.5, 2, 1.2, -0.6);
  c.restore();
  for (const s of [-1, 1]) {
    if (pop > 0.55) {
      const size = step(pop, 0.55, 1);
      oval(c, fur, s * 12, -0.5, 4.5 * size, 3.7 * size, 0, plum, 1.7);
    }
    const burst = peak(t, 0.47, 0.22);
    if (burst > 0) {
      at(c, s * (32 + 6 * pop), -14 + 7 * sin(t * 8 + s), s * 0.7, burst);
      box(c, s > 0 ? gold : paper, -2.3, -5.6, 4.6, 11.2, 1.4);
      oval(c, "#60ebcf", 0, 16, 3);
      c.restore();
    }
  }
  c.restore();
}

function whistleTune({ c, t, ink }) {
  const starts = [0.06, 0.32, 0.6];
  const trill = starts.reduce((v, start) => v + peak(t, start + 0.13, 0.13), 0);
  const skin = "#ffc28c",
    hair = "#643858",
    tilt = -0.045 - 0.12 * trill;
  ink({ scaleX: 1 - 0.033 * trill, y: -0.04 * trill });
  at(c, -20, 1 + 2 * sin(12 * t), tilt);
  oval(c, hair, -3, -3, 24, 21, -0.13, plum, 2.1);
  path(
    c,
    skin,
    plum,
    2.5,
    [-19, -3],
    [-16, -17, 13, -24, 19, -8],
    [21, -4, 19, -3, 22, -1],
    [27, 1, 27, 5, 21, 6],
    [23, 16, 14, 22, 4, 21],
    [-18, 21, -23, 6, -19, -3],
  );
  path(
    c,
    hair,
    null,
    0,
    [-21, 3],
    [-23, -13, -6, -27, 18, -16],
    [20, -11, 13, -8, 7, -7],
    [9, -10],
    [-1, -7, -5, -10, -10, -7],
    [-15, 0],
    [-16, 8],
  );
  line(c, "#ab6280", 2.4, [-13, -17], [-8, -22, 1, -20]);
  line(c, navy, 7, [-25, 1], [-28, -18, -17, -24, -9, -24]);
  line(c, "#6ddce6", 3.9, [-25, 1], [-28, -18, -17, -24, -9, -24]);
  oval(c, "#45bdc8", -21, 5, 9.5, 13, -0.19, navy, 2.3);
  oval(c, "#a4fff0", -22, 5, 5.1, 8.5, -0.19);
  line(c, plum, 2.9, [-3, -3], [1, 1, 5, -3]);
  line(c, plum, 2.6, [11, -4], [14, -1, 17, -5]);
  oval(c, "#ff8677", 1 - 1.5 * trill, 8, 6 + 3.3 * trill, 4.7 + 3.1 * trill);
  line(c, "#ffd1af", 2, [-4, 6], [-2, 4, 1, 5]);
  at(c, 20 + 2 * trill, 8, -0.11, 1 + 0.23 * trill, 1 - 0.09 * trill);
  path(
    c,
    "#f2606e",
    plum,
    2,
    [-5, -1],
    [-1, -5, 4, -6, 7, -3],
    [9, -1, 9, 3, 6, 4],
    [2, 7, -2, 4, -5, 1],
  );
  oval(c, plum, 6, 0, 2.5, 3.4);
  c.restore();
  c.restore();
  if (trill > 0.01) {
    for (const s of [-1, 1]) {
      line(c, "#a8f6ff", 1.9, [11, 6 + 3 * s], [16 + 11 * trill, 2 + 7 * s]);
    }
  }
  for (let i = 0; i < starts.length; i++) {
    const u = (t - starts[i]) / 0.405;
    if (u <= 0 || u >= 1) continue;
    const size = min(1, u * 5, (1 - u) * 5);
    const color = ["#73f5df", "#ff96bc", "#86d9ff"][i];
    at(
      c,
      13 + 39 * u,
      3 - 19 * u + 5 * sin(u * tau + 0.4),
      0.31 * cos(9 * u),
      size,
    );
    if (i === 1) {
      line(c, color, 4, [-5, 5], [-5, -7], [7, -10], [7, 2]);
      oval(c, color, -8, 5, 5.2, 3.7, -0.42);
      oval(c, color, 4, 2, 5.2, 3.7, -0.42);
    } else {
      oval(c, color, -3, 4, 5.8, 4.1, -0.38);
      line(c, color, 3.5, [1, 4], [1, -9], [3, -4, 9, -7, 8, -1]);
    }
    c.restore();
  }
}

function tinyEarth({ c, t, ink }) {
  const drift = sin(tau * (t - 0.27)),
    rise = step(t, 0.1, 0.48) - step(t, 0.67, 1);
  const spin = -1.02 + 2 * step(t, 0, 1);
  const horizon = 5.7 + 1.2 * cos(tau * t);
  ink({ rotate: 0.026 * drift, y: -0.032 * rise });
  at(c, -26 + 8 * drift, 7 - 16 * rise, 0.5 * t, 0.75 + 0.25 * rise);
  for (let i = 0; i < 9; i++) {
    c.rotate(tau / 9);
    line(c, "#ffb74f", 3.2, [0, 12], [0, 15 + 1.6 * sin(15 * t)]);
  }
  oval(c, gold, 0, 0, 9.6, 9.6, 0, "#ff8e5c", 2);
  oval(c, "#fff4b9", -3, -4, 4.1, 2, -0.42);
  c.restore();
  at(c, 2.5, horizon, spin);
  at(c, -6, -19, -0.27);
  box(c, "#ffdda0", -6, -9, 12, 11, 1.4, plum, 1.8);
  box(c, "#95486d", -2.4, -5, 5, 7, 1.3);
  path(c, "#ff6580", plum, 1.8, [-8, -8], [0, -14], [8, -8]);
  c.restore();
  for (let j = 0; j < 2; j++) {
    at(c, 0, 0, 0.54 + j * 0.52);
    line(c, "#66464a", 3.4, [0, -18], [0, -25]);
    oval(
      c,
      j ? "#c5e86b" : "#5ddd91",
      0,
      -26,
      4.5 - 0.9 * j,
      6 - j,
      0.08 * sin(19 * t),
      "#24546a",
      1.8,
    );
    c.restore();
  }
  oval(c, "#398cf4", 0, 0, 21, 21, 0, navy, 2.6);
  c.save();
  c.clip();
  oval(c, "#55d2fc", -5, -5, 21);
  path(
    c,
    "#83f695",
    "#218f98",
    1.5,
    [-22, -10],
    [-14, -18],
    [-10, -13],
    [-3, -14],
    [2, -10, -7, -4, -3, -2],
    [2, 0, 6, 3, 4, 6],
    [1, 8],
    [-4, 18, -8, 16],
    [-7, 8, -9, 4],
    [-14, 3],
    [-18, -4],
    [-24, -3],
  );
  path(
    c,
    "#a1ef76",
    "#228d93",
    1.5,
    [7, -19],
    [10, -13],
    [7, -10],
    [12, -7],
    [7, -3, 10, 1, 15, 1],
    [17, 8],
    [24, 4],
    [23, -17],
  );
  oval(c, "#9ff488", 10, 11, 3, 1.8, -0.56);
  line(c, "#b2f8ff", 2, [-17, -6], [-15, -13, -7, -16]);
  c.restore();
  oval(c, null, 0, 0, 20, 20, 0, "#c6ffff", 1.6);
  c.restore();
  for (const s of [-1, 1]) {
    const px = s * (34 + 6.5 * sin(6 * t + s)),
      py = s > 0 ? -11 + 3 * drift : 11 - 4 * drift;
    at(c, px, py, 0, s > 0 ? 0.95 : 0.72);
    path(
      c,
      "#eeffff",
      "#5caacc",
      1.8,
      [-10, 4],
      [-17, 3, -15, -4, -8, -4],
      [-6, -13, 6, -10, 6, -4],
      [13, -6, 17, 4, 10, 4],
    );
    line(c, "#b4dffa", 2, [-8, 1.5], [5, 1.5]);
    c.restore();
  }
}

function snapChain({ c, t, ink }) {
  const strain = step(t, 0.05, 0.36);
  const snap = step(t, 0.365, 0.5);
  const bounce = peak(t, 0.49, 0.12);
  const gap = 6 * snap + 3 * bounce;
  const shake = sin(64 * t) * peak(t, 0.315, 0.13);
  const d = 6 * (1 - strain) + 3 * sin(17 * t) * snap;
  ink({ scaleX: 1 + 0.05 * strain - 0.057 * bounce, y: -0.054 * bounce });
  at(c, 0, 0, -0.18 + 0.032 * shake);
  for (const s of [-1, 1]) {
    at(c, s * (28 + gap - 4 * (1 - strain)), 0, 0, s, 1);
    const tilt = 0.22 * (1 - strain) + 0.31 * snap + 0.33 * bounce;
    at(c, -12, 0, -tilt);
    for (const [color, w] of [
      [navy, 10],
      ["#8291cc", 6.4],
      ["#d9edff", 3],
    ]) {
      line(c, color, w, [-3, 3], [-17, 6, -18, d - 6, -4, -3], [0, -2]);
    }
    c.restore();
    at(c, -1, 0, tilt);
    for (const [color, w] of [
      [navy, 10],
      ["#abbdf3", 6],
      ["#efffff", 2.2],
    ]) {
      oval(c, null, 1, 0, 11.8, 14.4, 0, color, w);
    }
    box(c, "#8895cf", -17, -8, 11, 16, 3, navy, 2);
    oval(c, navy, -11.5, -2, 2.3);
    line(c, navy, 2.4, [-11.5, -1], [-11.5, 3]);
    c.restore();
    c.restore();
  }
  if (snap < 0.55) {
    oval(c, null, 0, d, 8, 4, 0, plum, 9);
    oval(c, null, 0, d, 8, 4, 0, gold, 5);
  }
  const flash = peak(t, 0.46, 0.13);
  if (flash) {
    at(c, 0, 0, 0.12, flash);
    path(
      c,
      gold,
      "#ef683f",
      2,
      [-2, -22],
      [4, -8],
      [14, -15],
      [9, -1],
      [16, 8],
      [5, 6],
      [2, 23],
      [-5, 7],
      [-13, 13],
      [-9, 0],
      [-15, -9],
      [-5, -6],
    );
    glint(c, 0, 0, 14, cream);
    c.restore();
  }
  for (let i = 0; i < 6; i++) {
    const u = step(t, 0.38 + i * 0.011, 0.83);
    if (u <= 0 || u >= 1) continue;
    const angle = ((i % 3) - 1) * 0.87 + (i < 3 ? -0.5 : 0.5) * PI;
    const r = 6 + 21 * u;
    at(c, r * cos(angle), r * sin(angle), angle + 4 * u, sin(PI * u));
    box(c, i % 2 ? "#ffa668" : gold, -2.1, -4.4, 4.2, 8.8, 1.6);
    c.restore();
  }
  c.restore();
}

function dashOut({ c, t, ink }) {
  const open = step(t, 0.04, 0.25) - step(t, 0.62, 0.77);
  const dash = step(t, 0.19, 0.85);
  const hop = sin(dash * PI);
  const slam = peak(t, 0.79, 0.1);
  const x = -23 + 59 * dash;
  const stride = sin(27 * t);
  const scale = 0.55 + 0.45 * step(t, 0.21, 0.47);
  ink({ x: 0.053 * hop, rotate: -0.03 * slam });
  oval(c, "#847dc25c", -22, 25, 24, 2.5);
  at(c, -23 + 1.6 * slam * sin(76 * t), 0);
  box(c, "#ffe975", -15, -23, 30, 47, 3, navy, 3);
  box(c, "#fff6bc", -12, -20, 24, 42, 1);
  path(c, "#ffe5786b", null, 0, [10, 10], [28 + 19 * open, 23], [-10, 23]);
  at(c, -14, 0, 0, 1 - 1.47 * open, 1);
  path(
    c,
    "#8867d9",
    navy,
    2.4,
    [0, -22],
    [28, -22 - 4 * open],
    [28, 23 + 3 * open],
    [0, 23],
  );
  box(c, "#b8a1ff", 4, -17, 20, 14, 1.4);
  box(c, "#6948b3", 4, 2, 20, 16, 1.4);
  oval(c, gold, 23, 0, 3.4, 3.4, 0, navy, 1.7);
  c.restore();
  c.restore();
  if (open || dash) {
    oval(c, "#8e7fc269", x, 23, 12 - 5 * hop, 2.6);
    at(c, x, 5 - 11 * hop + 1.6 * abs(stride), 0.15 + 0.17 * hop, scale);
    for (const s of [-1, 1]) {
      const gait = s * stride;
      const limb = [
        [0, 8],
        [4 + 11 * gait, 10 - 3 * gait],
        [12 * gait, 16 - 4 * abs(gait)],
      ];
      line(c, navy, 7, ...limb);
      line(c, "#55649c", 3.3, ...limb);
      const hand = [
        [1, 3],
        [-12 * gait, 6],
        [-14 * gait, -1 + 4 * gait],
      ];
      line(c, navy, 6.4, ...hand);
      oval(c, "#ffcb91", -14 * gait, -1 + 4 * gait, 3.4, 3.4, 0, navy, 1.8);
    }
    oval(c, "#415286", 0, 4, 8, 8.8, 0, navy, 2.2);
    const w = 11 + 15 * hop;
    path(
      c,
      "#ff485b",
      plum,
      1.6,
      [-5, -1],
      [-15, -8, -w + 6, 11 * stride, -w, 4 * stride],
      [-w + 5, 5 + 3 * stride],
      [-w, 10 + 2 * stride],
      [-13, 6 * stride, -9, 8, -5, 3],
    );
    oval(c, "#394273", 3, -8, 13.5, 11.9, 0, navy, 2.6);
    line(c, "#727fc1", 2.4, [-6, -13], [-3, -17, 1, -17]);
    box(c, "#ffd3a3", -2, -12, 17, 8, 4, navy, 1.6);
    for (const px of [5, 12]) oval(c, navy, px, -8, 1.45, 2.25);
    line(c, "#ff5368", 4, [-6, 1], [3, 5, 10, 1]);
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const v = step(t, 0.44 + i * 0.065, 0.85 + i * 0.064);
    if (v > 0 && v < 1) {
      const size = sin(PI * v);
      oval(
        c,
        "#fff6dd",
        -5 + i * 8 - 7 * v,
        19 - 7 * v,
        6 * size,
        4 * size,
        0.1,
        "#b2afe1",
        1.5,
      );
    }
  }
}

function sundae({ c, t, ink }) {
  const wobble = peak(t, 0.49, 0.18) * sin(42 * t);
  const land = step(t, 0.2, 0.47),
    drip = step(t, 0.46, 0.86);
  const cocoa = "#613044",
    glass = "#78d8f1";
  ink({ y: 0.027 * wobble, scaleX: 1 + 0.034 * wobble });
  oval(c, "#98689866", 1, 25, 23, 2.5);
  box(c, glass, -4, 12, 8, 11, 2, navy, 2);
  oval(c, glass, 0, 23, 16, 3.3, 0, navy, 2.2);
  line(c, "#f5ffff", 1.9, [-11, 22], [2, 22]);
  at(c, 0, 0, 0.03 * wobble);
  at(c, 23, -6, 0.82 + 0.06 * sin(12 * t));
  box(c, "#ffcc73", -4.4, -25, 8.8, 30, 2.8, cocoa, 2);
  for (let i = 0; i < 4; i++)
    line(c, "#b65c3f", 2.6, [-3, -19 + i * 6], [3, -22 + i * 6]);
  c.restore();
  oval(c, "#5da4cf", 0, 3, 31, 5.6, 0, navy, 2);
  for (const s of [-1, 1]) {
    const scoop = step(t, 0.02 + 0.055 * s, 0.27 + 0.05 * s);
    at(
      c,
      13 * s + 8 * (1 - scoop) * s,
      2 - 4 * scoop,
      0,
      0.66 + 0.34 * scoop,
      0.5 + 0.5 * scoop,
    );
    oval(c, s < 0 ? "#ff88a8" : "#6df2c1", 0, 0, 14.2, 13.3, 0, cocoa, 2.2);
    oval(c, s < 0 ? "#ffc5cd" : "#c1ffdb", -5, -7, 5.6, 2, -0.62);
    for (const [x, y, a] of [
      [-6, 1, 0.7],
      [6, -5, -0.5],
      [3, 2, -0.3],
    ]) {
      oval(c, s < 0 ? "#ef426d" : cocoa, x, y, 2.4, 1.55, a);
    }
    c.restore();
  }
  at(
    c,
    0,
    2 + 1.7 * wobble,
    0,
    1 + 0.05 * wobble,
    0.76 + 0.24 * step(t, 0.1, 0.32),
  );
  path(
    c,
    cream,
    cocoa,
    2,
    [-14, 2],
    [-16, -2, -15, -7, -9, -8],
    [-13, -14, -1, -13, -3, -20],
    [5, -20, 9, -16, 8, -12],
    [14, -11, 14, -6, 11, -5],
    [18, -3, 14, 5, 9, 5],
    [-11, 5],
  );
  line(c, "#eba982", 2, [-8, -8], [-2, -7, 7, -11]);
  c.restore();
  path(
    c,
    "#b3f4ff",
    navy,
    2.3,
    [-31, 3],
    [-25, 23, 25, 23, 31, 3],
    [15, 7, -15, 7, -31, 3],
  );
  path(
    c,
    glass,
    null,
    0,
    [-22, 9],
    [-8, 15, 15, 12, 25, 7],
    [17, 20, -13, 19, -22, 9],
  );
  line(c, cream, 2.1, [-22, 8], [-17, 12, -12, 12]);
  line(c, cocoa, 3.7, [-17, 4], [-21, -2, -9, 1, -6, 4]);
  line(c, cocoa, 4, [-14, 3], [-14, 5 + 5 * drip]);
  at(
    c,
    -15 + 16 * land,
    -21 + 3.5 * land + 1.3 * wobble,
    -0.54 + 0.62 * land + 0.3 * wobble,
    0.37 + 0.63 * land,
  );
  line(c, "#476b41", 2, [0, -3], [3, -11, 10, -10]);
  oval(c, "#8ee67a", 9, -8, 4.2, 1.9, 0.52);
  oval(c, "#ff355b", 0, 0, 6.1, 5.9, 0, cocoa, 2);
  oval(c, "#ffd2ae", -2, -2, 2.1, 1.2, -0.5);
  c.restore();
  c.restore();
}

function blossom(c, size, angle, color) {
  at(c, 0, 0, angle, size);
  for (let j = 0; j < 5; j++) {
    c.rotate(tau / 5);
    oval(c, color, 0, -4, 3.4, 4.4, 0.1, "#a64e82", 1);
  }
  oval(c, gold, 0, 0, 3.2);
  oval(c, cream, -1, -1, 1.2);
  c.restore();
}

function floralFlacon({ c, t, ink }) {
  const lift = step(t, 0.09, 0.33) - step(t, 0.76, 0.97);
  const tilt = 0.12 * sin(17 * t) * peak(t, 0.2, 0.17);
  const x = -10,
    edge = "#552b68",
    lilac = "#c792ff";
  ink({ rotate: tilt * 0.28, y: -0.034 * lift });
  oval(c, "#ae85ef55", x, 25, 26, 2.6);
  at(c, x, 0, tilt);
  box(c, "#efddff", -6, -12, 12, 12, 2, edge, 2);
  at(c, -22 * lift, -14 - 1.7 * lift, -0.95 * lift);
  box(c, gold, -5, -2, 10, 8, 1.6, edge, 1.8);
  path(
    c,
    lilac,
    edge,
    2.1,
    [-5, 0],
    [-12, -7],
    [-7, -12],
    [7, -12],
    [12, -7],
    [5, 0],
  );
  path(
    c,
    "#fff4fc",
    null,
    0,
    [-9, -7],
    [-6, -10],
    [-2, -10],
    [-4, -7],
    [0, -1],
  );
  path(c, "#8650ce", null, 0, [1, -1], [5, -7], [10, -7], [5, -1]);
  c.restore();
  const shape = [
    [-10, -6],
    [-21, 1],
    [-18, 19],
    [-12, 24],
    [12, 24],
    [18, 19],
    [21, 1],
    [10, -6],
  ];
  path(c, "#ecd5ff", edge, 2.6, ...shape);
  path(
    c,
    "#b876ef",
    null,
    0,
    [-18, 4],
    [-6, 1 + 3 * lift, 6, 9 - 4 * lift, 18, 4],
    [15, 18],
    [11, 21],
    [-11, 21],
    [-15, 18],
  );
  path(c, "#7246c4", null, 0, [12, 7], [18, 4], [15, 18], [11, 21], [8, 18]);
  line(c, "#fff9f1", 2.5, [-10, -3], [-16, 2], [-13, 13]);
  box(c, gold, -9, -11, 18, 6, 1.5, edge, 1.8);
  line(c, cream, 1.6, [-6, -9], [0, -9]);
  at(c, 0, 10);
  oval(c, "#ffdea2", 0, 0, 9.4, 9.4, 0, edge, 1.7);
  blossom(c, 0.89, 0, "#fa79ac");
  c.restore();
  c.restore();
  if (lift > 0) {
    c.save();
    c.globalAlpha *= lift;
    line(
      c,
      "#f9bee8",
      2.2,
      [-10, -12],
      [0, -32, 18, 9, 32, -6],
      [41, -16, 26, -23, 23, -13],
    );
    for (let i = 0; i < 4; i++) {
      const v = step(t, 0.185 + i * 0.135, 0.64 + i * 0.135);
      if (v <= 0 || v >= 1) continue;
      const size = sin(PI * v);
      at(
        c,
        -9 + 57 * v,
        -12 + (i % 2 ? 23 : -7) * sin(PI * v) + 7 * v,
        0.8 * cos(8 * v),
        size,
      );
      oval(c, "#7de4b9", 6, 5, 6, 2.7, 0.5);
      blossom(c, 1.06, 2.7 * v, i % 2 ? "#ff87bb" : "#ffc4d2");
      c.restore();
    }
    c.restore();
  }
}

function crownTag({ c, t, ink }) {
  const blast = step(t, 0.06, 0.31) + 0.13 * peak(t, 0.315, 0.1);
  const punch = peak(t, 0.42, 0.12);
  const yellow = "#ffe64d",
    hot = "#ff4488",
    mint = "#48fbd5";
  ink({ scale: 1 + 0.04 * punch, rotate: -0.024 * blast });
  for (let j = -1; j <= 1; j++) {
    for (let i = 0; i < 3; i++) {
      const x = 27 * (i - 1) + j * 7;
      box(
        c,
        j === i - 1 ? "#764267" : "#50365f",
        x - 12.5,
        j * 13 - 5,
        25,
        11,
        2.1,
      );
      line(c, "#a7537e", 1.6, [x - 10, j * 13 - 3], [x, j * 13 - 3]);
    }
  }
  if (!blast) return;
  at(c, 0, 1, -0.15, blast, blast * 0.92);
  for (let i = 0; i < 12; i++) {
    const angle = (tau * i) / 12;
    const a = angle + 0.16 * sin(i * 47);
    const r = 28 + 7 * cos(i * 27);
    const q = i % 2 ? hot : mint;
    const x = 1.22 * r * cos(a),
      y = 0.58 * r * sin(a);
    line(c, q, 6 + 3 * sin(i), [0, 0], [x, y]);
    oval(c, q, x * 1.22, y * 1.22, 1.7 + 0.6 * (i % 3));
  }
  for (const [x, h, q] of [
    [-28, 12, hot],
    [-15, 17, mint],
    [14, 20, hot],
    [24, 16, mint],
  ]) {
    const drip = step(t, 0.31 + 0.005 * x, 0.86 + 0.003 * x);
    const end = 5 + h * drip;
    line(c, q, 3.5, [x, 2], [x, end]);
    oval(c, q, x, end, 2.4, 3.2);
  }
  oval(c, hot, 2, 3, 22, 19, 0, plum, 2.7);
  oval(c, yellow, -2, 1, 20, 18, 0, plum, 3.4);
  line(c, "#fff8cd", 2.3, [-18, -2], [-15, -10, -9, -11]);
  line(c, plum, 3.6, [-10, -5], [-5, 1]);
  line(c, plum, 3.6, [-5, -5], [-10, 1]);
  oval(c, plum, 5, -2, 2.7, 4.7, 0.24);
  line(c, plum, 3.2, [-12, 5], [-6, 14 + punch * 3, 6, 13, 10, 4]);
  line(c, plum, 2.4, [7, 3], [12, 5]);
  const crown = step(t, 0.24, 0.41) + 0.1 * punch;
  if (crown) {
    at(c, 11, -13, 0.47 - 0.15 * punch, crown);
    path(
      c,
      mint,
      plum,
      2.6,
      [-10, 1],
      [-13, -10],
      [-5, -6],
      [-1, -14],
      [4, -6],
      [12, -10],
      [9, 1],
    );
    line(c, "#fffcd6", 1.7, [-7, -2], [5, -2]);
    c.restore();
  }
  c.restore();
}

export default {
  dance: [mirrorBall, samba, pirouette],
  fish: [puffer],
  gift: [surpriseBag],
  whistle: [whistleTune],
  planet: [tinyEarth],
  escape: [snapChain, dashOut],
  icecream: [sundae],
  perfume: [floralFlacon],
  graffiti: [crownTag],
};

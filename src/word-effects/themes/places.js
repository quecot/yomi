const { PI, sin, cos, abs, min, max } = Math;
const turn = 2 * PI;
const navy = "#243158",
  plum = "#582b50",
  cream = "#fff5d8",
  gold = "#ffd05c";
const pink = "#ff668b",
  red = "#f24d51",
  cyan = "#82f1ff",
  blue = "#4c9eec";
const mint = "#63e2bc",
  green = "#269c87",
  orange = "#ff9948",
  violet = "#ab8cfc";
const ramp = (t, a, b) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const peak = (t, a, r) => 1 - ramp(abs(t - a), 0, r);
const hold = (t, a = 0.08, b = 0.4, d = 0.73, e = 0.96) =>
  ramp(t, a, b) - ramp(t, d, e);

function at(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function paint(c, color, stroke, width) {
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function shape(c, color, edge, width, [x, y], ...parts) {
  c.beginPath();
  c.moveTo(x, y);
  for (const p of parts) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (color) c.closePath();
  paint(c, color, edge, width);
}
function line(c, color, width, ...p) {
  shape(c, null, color, width, ...p);
}
function fill(c, color, ...p) {
  shape(c, color, null, 0, ...p);
}
function oval(c, color, x, y, w, h = w, angle = 0, edge, width = 2) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, turn);
  paint(c, color, edge, width);
}
function box(c, color, x, y, w, h, r = 1, edge, width = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, color, edge, width);
}
function spark(c, x, y, r, color = gold) {
  fill(
    c,
    color,
    [x, y - r],
    [x + r * 0.18, y - r * 0.15, x + 0.91 * r, y],
    [x + r * 0.15, y + r * 0.15, x, y + r],
    [x - 0.15 * r, y + 0.15 * r, x - 0.91 * r, y],
    [x - 0.15 * r, y - 0.15 * r, x, y - r],
  );
}
function heart(c, x, y, r, color = pink, angle = 0) {
  at(c, x, y, angle, r / 10);
  fill(c, color, [0, 9], [-20, -3, -7, -15, 0, -6], [7, -15, 20, -3, 0, 9]);
  oval(c, "#ffffffa6", -5, -5, 2, 1.2, -0.55);
  c.restore();
}
function puff(c, x, y, r, color = cream) {
  at(c, x, y, 0, r);
  fill(
    c,
    color,
    [-10, 3],
    [-16, 3, -15, -4, -7, -4],
    [-6, -11, 5, -11, 6, -4],
    [15, -6, 17, 3, 10, 3],
  );
  c.restore();
}
function pine(c, x, y, k, color = green, snow = false) {
  at(c, x, y, 0, k);
  line(c, "#914c53", 4, [0, 0], [0, -9]);
  for (let i = 0; i < 3; i++) {
    const r = 11 - 2 * i,
      h = -4 - 6 * i;
    shape(c, color, navy, 1.4, [-r, h], [0, h - r - 4], [r, h], [0, h + 3]);
    if (snow)
      fill(
        c,
        "#ebffff",
        [-0.77 * r, h - 4],
        [0, h - r - 4],
        [0.77 * r, h - 4],
        [0, h - 7],
      );
  }
  c.restore();
}
function gull(c, x, y, r, phase, color = cream) {
  const f = r * (0.4 + 0.42 * cos(phase));
  line(
    c,
    color,
    2.2,
    [x - r, y - f],
    [x - 0.5 * r, y - f - 2, x, y],
    [x + 0.5 * r, y - f - 2, x + r, y - f],
  );
}
function eyes(c, x, y, gap, blink, color = navy) {
  for (const s of [-1, 1]) {
    if (blink > 0.65)
      line(
        c,
        color,
        1.9,
        [x + s * gap - 1.9, y],
        [x + s * gap, y - 2.6, x + s * gap + 1.9, y],
      );
    else oval(c, color, x + s * gap, y, 1.65, 2.2 - 1.8 * blink);
  }
}
function ripples(c, x, y, t, color, radius, height = 5) {
  for (let i = 0; i < 2; i++) {
    const u = (1.8 * t + i * 0.5) % 1;
    c.save();
    c.globalAlpha *= sin(PI * u);
    oval(
      c,
      null,
      x,
      y,
      radius * (0.32 + 0.68 * u),
      height * (0.32 + 0.68 * u),
      0,
      color,
      2.4,
    );
    c.restore();
  }
}

function stargazer({ c, t, ink }) {
  const extend = hold(t, 0.07, 0.45, 0.79, 1);
  const angle = -0.28 - 0.13 * extend + 0.055 * sin(9 * t);
  ink({ rotate: 0.024 * sin(9 * t) });
  oval(c, "#8b84dc4d", -10, 24, 24, 2.7);
  for (const i of [-1, 0, 1]) {
    line(c, navy, 6, [-10, 0], [-10 + 18 * i, 23]);
    line(c, i ? "#c9926a" : "#875783", 3, [-10, 0], [-10 + 18 * i, 23]);
  }
  at(c, -10, -1, angle);
  box(c, gold, -29, -4, 29, 8, 2, plum);
  box(c, "#b8c4ea", -34, -7, 7, 14, 2, navy);
  box(c, gold, 1, -8, 17 + 15 * extend, 16, 2, plum);
  box(c, "#ff9f47", -17, -9, 25, 18, 3, plum);
  line(c, cream, 2.6, [-14, -5], [4, -5]);
  const end = 14 + 15 * extend;
  box(c, "#7584cc", end - 5, -11, 8, 22, 2, navy);
  oval(c, cyan, end + 3, 0, 4, 10, 0, navy);
  oval(c, "#ffffff", end + 3, -3, 1.6, 4);
  oval(c, "#5662a1", 0, 6, 5.7, 5.7, 0, navy);
  oval(c, gold, 0, 6, 2.5);
  c.restore();
  at(c, 40, -14 + 3 * cos(8 * t), 0.3);
  fill(c, cream, [5, -10], [-12, -9, -5, 8, 7, 6], [-10, 17, -20, -9, 5, -10]);
  c.restore();
  spark(c, 48, -18, 4 + 3 * extend);
  spark(c, 31, 4, 3 + 2 * cos(12 * t), cyan);
}
function lastCarriage({ c, t }) {
  const u = ramp(t, 0, 1),
    size = 1 - 0.73 * u,
    y = 23 - 31 * u;
  oval(c, "#ff945b", 28, -12, 11);
  fill(
    c,
    "#7c7ebb",
    [-52, -7],
    [-31, -25],
    [-11, -8],
    [7, -20],
    [35, -8],
    [52, -12],
    [52, -5],
    [-52, -5],
  );
  fill(
    c,
    "#d7ffff",
    [-41, -17],
    [-31, -25],
    [-21, -17],
    [-28, -19],
    [-31, -15],
    [-35, -19],
  );
  fill(c, "#447778", [-53, -6], [52, -8], [37, 16], [0, 25], [-37, 16]);
  fill(c, "#bb864e", [-7, -8], [6, -8], [35, 26], [-35, 26]);
  for (let j = 0; j < 6; j++) {
    const d = (((j + 3 * t) % 6) / 6) ** 2;
    line(
      c,
      "#573654",
      1.2 + 3 * d,
      [-6 - 29 * d, -8 + 35 * d],
      [6 + 29 * d, -8 + 35 * d],
    );
  }
  for (const s of [-1, 1]) {
    line(c, "#d5e3ee", 2.3, [s * 4, -8], [s * 24, 26]);
    pine(c, s * 40, 10, 0.82);
  }
  at(c, 0, y, 0.027 * sin(28 * t), size);
  box(c, navy, -21, -39, 42, 38, 8, navy);
  box(c, "#ffd798", -20, -37, 40, 28, 7);
  box(c, red, -20, -18, 40, 13, 3);
  for (const s of [-1, 1]) {
    box(c, "#4178a6", -7 + 9 * s, -33, 14, 12, 3);
    line(c, cyan, 2, [-4 + 9 * s, -25], [0 + 9 * s, -30]);
    oval(c, "#ffbba4", s * 13, -11, 3.4, 3.4, 0, plum);
    oval(c, cream, s * 13, -11, 1.9 + sin(15 * t) * 0.5);
    box(c, navy, s * 13 - 3, -4, 6, 5, 1);
  }
  line(c, cream, 2.4, [-6, -16], [6, -16]);
  c.restore();
  puff(c, -12 + 16 * t, -20, 0.57);
}
function islandLetter({ c, t, ink }) {
  const u = ramp(t, 0.03, 0.93),
    x = 74 * u - 37,
    y = 4 - 21 * sin(PI * u);
  ink({ x: 0.03 * sin(t * turn) });
  for (let i = 0; i < 4; i++) {
    const a = (i % 2 ? -1 : 1) * 4 * sin(10 * t + i);
    line(
      c,
      i % 2 ? cyan : blue,
      3.4,
      [-43 + a, 10 + i * 4],
      [36 + a - i * 3, 10 + i * 4],
    );
  }
  for (const s of [-1, 1]) {
    at(c, s * 36, 8, 0.035 * sin(7 * t + s), s, 1);
    oval(c, gold, 0, 0, 17, 5, 0, "#ad5941");
    line(c, "#a76443", 4, [6, -1], [10, -10, 3, -19]);
    for (let i = -1; i <= 1; i++) {
      const bend = 3 * sin(9 * t + i);
      line(
        c,
        i === 0 ? "#baf582" : mint,
        4,
        [3, -18],
        [4 + 9 * i, -23 + bend, 3 + 12 * i, i === 0 ? -24 : -15 + bend],
      );
    }
    c.restore();
  }
  for (let i = 1; i < 7; i++) {
    const q = u - i * 0.071;
    if (q > 0)
      oval(c, "#fff7bf", q * 74 - 37, 4 - 21 * sin(q * PI), 2.1 - 0.19 * i);
  }
  at(c, x, y, -0.45 * cos(PI * u), 0.77 + 0.28 * sin(PI * u));
  box(c, cream, -12, -7.5, 24, 15, 2, plum);
  line(c, "#c76e79", 1.8, [-11, -6], [0, 2], [11, -6]);
  heart(c, 0, 1.6, 4.2, red);
  c.restore();
}
function binoculars({ c, t }) {
  const distance = ramp(t, 0.13, 0.77),
    pan = sin(7 * t) * 5;
  at(c, 0, 0, 0.073 * sin(7 * t));
  box(c, "#6478ae", -22, -12, 44, 24, 6, navy);
  for (const s of [-1, 1]) {
    const x = 20 * s;
    oval(c, "#68739a", x, 0, 24, 24, 0, navy, 2.8);
    oval(c, "#68c5f3", x, 0, 19.5, 19.5, 0, navy, 2);
    c.save();
    c.clip();
    puff(c, x + pan - 10, -8, 0.64);
    fill(
      c,
      "#6599bc",
      [x - 20, 8],
      [x - 10, -4],
      [x, 4],
      [x + 8, -2],
      [x + 20, 7],
      [x + 20, 18],
      [x - 20, 18],
    );
    oval(c, green, x, 17, 27, 10);
    at(c, x + pan - 1.5 * s, 11 - 3 * distance, 0.02, 1.08 - 0.63 * distance);
    for (const i of [-1, 0, 1]) {
      at(c, 10 * i, abs(i) * 5);
      box(c, cream, -5, -17, 10, 20, 1, plum, 1.4);
      shape(c, red, plum, 1.5, [-7, -17], [0, -26], [7, -17]);
      box(c, navy, -1.5, -14, 3, 5);
      c.restore();
    }
    oval(c, green, 0, 8, 37, 10);
    c.restore();
    line(c, "#ffffffbf", 2.5, [x - 16, -4], [x - 13, -13, x - 7, -14]);
    c.restore();
  }
  box(c, gold, -4, -4, 8, 9, 2, navy);
  c.restore();
}

function attraction({ c, t, ink }) {
  const close = hold(t, 0.08, 0.46, 0.66, 0.95);
  const gap = 16 - 12 * close + 2 * peak(t, 0.54, 0.09);
  ink({ scaleX: 1 - 0.04 * close });
  for (const s of [-1, 1]) {
    at(c, s * gap, 0, s * (0.18 - 0.17 * close), s, 1);
    const u = [
      [2, -13],
      [19, -13],
      [35, -13, 35, 13, 19, 13],
      [2, 13],
    ];
    line(c, navy, 15, ...u);
    line(c, s > 0 ? blue : red, 10.4, ...u);
    line(c, "#ffffff99", 2.2, [15, -16], [25, -17, 28, -8]);
    for (const j of [-1, 1])
      box(c, "#dceeff", -2, 13 * j - 6.7, 12, 13.4, 1.7, navy);
    c.restore();
    const f = peak(t, 0.42, 0.21) + peak(t, 0.71, 0.16);
    if (f) {
      at(c, 0, s * 20, 0, s * f, s * f);
      fill(c, gold, [-8, 2], [1, -4], [-1, 0], [8, -2], [-2, 8], [0, 3]);
      c.restore();
    }
  }
  heart(c, 0, 0, 3 + 5 * close);
}
function noseBump({ c, t }) {
  const meet = hold(t, 0.08, 0.44, 0.73, 0.98),
    lift = peak(t, 0.49, 0.16);
  for (const s of [-1, 1]) {
    at(
      c,
      s * (39 - 22 * meet),
      5 + 1.8 * sin(t * 12) * (1 - meet) - 2 * lift,
      -0.08 * s * meet,
      s,
      1,
    );
    const fur = s === 1 ? "#ffa977" : cream;
    oval(c, "#79599660", 1, 17, 18, 2.9);
    for (const i of [-1, 1]) {
      const a = i * 0.2 + 0.13 * sin(t * 13 + i);
      oval(c, fur, 4 + i * 6, -16, 5.8, 13, a, plum);
      oval(c, "#ff94ad", 4 + i * 6, -17, 2.8, 8, a);
    }
    oval(c, fur, 0, 2, 16.8, 14.2, 0, plum, 2.2);
    oval(c, pink, 1, 6, 4, 2);
    if (meet > 0.95) line(c, plum, 2.3, [-9, 1], [-6, -3, -3, 1]);
    else oval(c, navy, -6, 0, 2.2, 2.8);
    oval(c, plum, -15, 3, 2.4, 1.8);
    oval(c, fur, 6, 14, 5.5, 3.6, 0.1, plum, 1.7);
    c.restore();
  }
  if (lift) {
    line(c, gold, 2.7, [0, -3], [0, -4 - 8 * lift]);
    for (const s of [-1, 1])
      line(c, cream, 2.4, [3 * s, -2], [s * (3 + 3 * lift), -2 - 6 * lift]);
  }
}
function closeUp({ c, t, ink }) {
  const advance = hold(t, 0.04, 0.45, 0.75, 0.98),
    sniff = peak(t, 0.51, 0.12) + peak(t, 0.71, 0.09);
  const x = -26 + 26 * advance,
    y = 14 - 17 * advance - 2 * abs(sin(t * 25)) * (1 - advance);
  const k = 0.44 + 0.55 * advance;
  ink({ scale: 1 + 0.048 * advance, y: 0.018 * sniff });
  oval(c, "#63456597", x, 23, 14 + 21 * advance, 3.4);
  at(c, x, y, 0.14 * sin(t * 13) * (1 - 0.65 * advance), k);
  const fur = "#ffae5b",
    ear = "#bc6449";
  for (const s of [-1, 1]) {
    oval(c, cream, s * 18, 25, 8, 5, 0, plum);
    oval(c, ear, s * 25, -2, 10, 18, s * (0.4 + 0.29 * sin(18 * t)), plum, 2.6);
  }
  oval(c, fur, 0, 0, 24, 22, 0, plum, 2.5);
  fill(
    c,
    cream,
    [-6, -21],
    [0, -23, 6, -21],
    [4, -10, 9, 0],
    [11, 12],
    [-12, 12],
    [-8, -1, -4, -10, -6, -21],
  );
  for (const s of [-1, 1]) {
    oval(c, navy, s * 13, -6, 4, 5.4 - 3 * sniff);
    oval(c, cream, s * 13 + 1, -8 + sniff, 1.6);
    oval(c, pink, s * 18, 2, 4.3, 2);
  }
  oval(c, pink, 0, 20, 5, 6 + 2 * abs(sin(23 * t)), 0, plum);
  at(c, 0, 11 - sniff, 0, 1 + 0.37 * advance + 0.1 * sniff);
  for (const s of [-1, 1]) oval(c, cream, s * 5, 1, 9.5, 6.7, 0, plum, 1.8);
  oval(c, cream, 0, 0, 10, 5.8);
  const n = 1 + 0.56 * advance + 0.22 * sniff;
  oval(c, navy, 0, -2, 6.6 * n, 4.8 * n);
  oval(c, "#839ed0", -1.8 * n, -4 * n, 2.8 * n, 1.2 * n, -0.2);
  for (const s of [-1, 1])
    oval(c, "#141833", s * 3.3 * n, -0.6 * n, 1.3 * n, 1.7 * n, 0.44 * s);
  c.restore();
  c.restore();
  for (const s of [-1, 1]) {
    const u = peak(t, 0.53, 0.13) + peak(t, 0.74, 0.105);
    if (u > 0) line(c, cream, 2.8, [s * 34, 9], [s * (36 + 7 * u), 12]);
  }
}

function savedPin({ c, t, ink }) {
  const grow = ramp(t, 0.02, 0.29),
    drop = ramp(t, 0.21, 0.47),
    hit = peak(t, 0.48, 0.095);
  ink({ y: 0.044 * hit, scaleY: 1 - 0.06 * hit });
  oval(c, green, 0, 15, 49, 12);
  oval(c, "#93e096", 0, 12, 48, 11);
  fill(
    c,
    "#ffdb99",
    [-38, 6],
    [-27, 4],
    [-2, 9],
    [25, 5],
    [34, 8],
    [4, 13],
    [17, 22],
    [5, 23],
    [-7, 14],
  );
  for (const s of [-1, 1]) {
    const y = s === 1 ? 12 : 14;
    pine(c, s * 39, y + 1, 0.56 * grow);
    at(c, s * 25, y, 0, 0.88, 0.03 + grow * 0.87);
    box(c, cream, -11, -17, 22, 17, 1.5, plum);
    shape(c, s < 0 ? orange : blue, navy, 2, [-15, -16], [0, -29], [15, -16]);
    box(c, plum, -4, -10, 8, 10, 2);
    oval(c, gold, 1.8, -5, 1.1);
    c.restore();
  }
  if (t > 0.42) {
    const wave = ramp(t, 0.42, 0.9);
    c.save();
    c.globalAlpha *= sin(PI * wave);
    oval(c, null, 0, 11, 5 + 16 * wave, 2 + 5 * wave, 0, cream, 2.5);
    c.restore();
  }
  at(
    c,
    0,
    10 - 16 * (1 - drop) + 3 * hit,
    0.13 * sin(13 * t) * (1 - drop),
    0.53 + 0.44 * drop,
    0.58 + 0.42 * drop - 0.14 * hit,
  );
  shape(
    c,
    red,
    plum,
    2.4,
    [0, 0],
    [-6, -9, -16, -15, -15, -23],
    [-14, -42, 14, -42, 15, -23],
    [16, -15, 6, -9, 0, 0],
  );
  oval(c, cream, 0, -23, 7.2, 7.2, 0, plum, 2);
  oval(c, "#fff9eb99", -9, -30, 3.3, 1.6, -0.76);
  c.restore();
}
function cornerCafe({ c, t }) {
  const open = hold(t, 0.06, 0.34, 0.8, 0.96),
    route = ramp(t, 0.03, 0.56);
  oval(c, "#74af86", 1, 21, 53, 6);
  at(c, 13, 0, 0.03 * (1 - open), 0.87);
  box(c, "#ffca78", -29, -14, 56, 37, 3, plum);
  box(c, "#558baa", -23, -5, 25, 20, 2, navy);
  box(c, "#8fe8f8", 8, -6, 13, 29, 2, navy);
  box(c, "#ab5c52", -26, 14, 31, 4, 1, plum);
  line(c, cream, 3, [-9, 7], [0, 4, -2, 10, -8, 10]);
  box(c, cream, -18, 5, 11, 8, 2);
  for (const s of [-1, 1]) {
    const q = (1.8 * t + 0.5 * s + 0.5) % 1;
    line(
      c,
      "#fff6d6ba",
      1.7,
      [-12 + s * 2, 4 - 5 * q],
      [-12 + 3 * s, 1 - 5 * q, -14 + s * 2, -5 * q],
    );
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 9 - 1,
      y = -7 + 5 * open + sin(10 * t + i) * 0.8;
    const color = i % 2 ? cream : red;
    shape(
      c,
      color,
      plum,
      1.5,
      [x - 3.9, -21],
      [x + 3.9, -21],
      [x + 4.6, y],
      [x, y + 6, x - 4.6, y],
    );
  }
  at(c, 30, 18);
  box(c, "#d17151", -4, -3, 11, 10, 2, plum);
  for (let i = -1; i <= 1; i++)
    oval(
      c,
      i ? mint : green,
      1 + 6 * i,
      -7,
      4,
      9,
      0.6 * i + 0.11 * sin(13 * t),
      navy,
      1.4,
    );
  c.restore();
  c.restore();
  for (let i = 0; i < 5; i++) {
    const u = ramp(route, 0.16 * i, 0.16 * i + 0.15);
    if (u)
      oval(
        c,
        cream,
        -39 + 14 * i,
        21 + 2 * cos(i * 3),
        3.2 * u,
        1.75 * u,
        -0.2,
      );
  }
  const land = ramp(t, 0.18, 0.45),
    tap = peak(t, 0.46, 0.095);
  at(
    c,
    -30,
    13 * land + 2 * tap,
    0.13 * sin(13 * t),
    0.77 + 0.22 * land,
    0.89 + 0.1 * land - 0.1 * tap,
  );
  shape(
    c,
    pink,
    plum,
    2.4,
    [0, 4],
    [-7, -3, -15, -10, -15, -18],
    [-15, -36, 15, -36, 15, -18],
    [15, -10, 7, -3, 0, 4],
  );
  heart(c, 0, -17, 9, cream);
  c.restore();
}
function fairground({ c, t, ink }) {
  const pop = ramp(t, 0.04, 0.36),
    bounce = peak(t, 0.36, 0.11),
    ping = peak(t, 0.56, 0.17);
  ink({ y: -0.036 * bounce });
  at(c, -29, 0, -0.135 + 0.064 * pop);
  box(c, "#8895be", -21, -27, 42, 55, 7, navy, 2.4);
  box(c, "#b7e38e", -17, -23, 34, 46, 4, navy, 1.6);
  c.save();
  c.clip();
  const offset = 12 * (1 - pop);
  at(c, offset, 0);
  line(c, "#419fe9", 8, [-6, 26], [-26, 10, -11, 2, -12, -26]);
  line(c, cream, 4, [-39, -1], [-12, 2], [3, 12], [23, 9]);
  line(c, cream, 4, [-11, 24], [3, 12], [12, -26]);
  line(c, cream, 4, [-24, -17], [8, -6], [23, -10]);
  oval(c, "#4687ee", 3, 12, 5 + ping, 5 + ping, 0, cream, 2);
  if (pop > 0.92) ripples(c, 3, 12, t, "#2b67dc", 12, 10);
  at(c, 3, 11 - 5 * (1 - pop), 0, 0.85 + 0.15 * pop);
  shape(
    c,
    red,
    plum,
    1.7,
    [0, 0],
    [-3, -5, -11, -9, -11, -16],
    [-11, -31, 11, -31, 11, -16],
    [11, -9, 3, -5, 0, 0],
  );
  oval(c, cream, 0, -16, 4.8);
  c.restore();
  c.restore();
  c.restore();
  line(c, navy, 2.4, [-4, -24], [4, -24]);
  c.restore();
  at(c, -13 + offset, 5, 0, 0.6 + 0.39 * pop + 0.05 * bounce);
  shape(
    c,
    "#ffedc1",
    plum,
    2.4,
    [0, 0],
    [12, -12],
    [12, -22],
    [12, -31, 21, -31],
    [55, -31],
    [64, -31, 64, -22],
    [64, 9],
    [64, 18, 55, 18],
    [21, 18],
    [12, 18, 12, 9],
    [12, 2],
  );
  line(c, navy, 3, [29, 14], [38, -9], [47, 14]);
  line(c, navy, 3, [25, 14], [51, 14]);
  oval(c, null, 38, -9, 14.4, 14.4, 0, plum, 2.4);
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3 + t * 2.7,
      x = 38 + 14.4 * cos(a),
      y = -9 + 14.4 * sin(a);
    line(c, "#b9614b", 1.8, [38, -9], [x, y]);
    box(c, [pink, blue, orange][j % 3], x - 4.3, y - 2, 8.6, 7.8, 3, plum, 1.6);
  }
  oval(c, gold, 38, -9, 4, 4, 0, plum, 2);
  c.restore();
}

function islandPin({ c, t, ink }) {
  const land = ramp(t, 0.13, 0.45),
    bounce = peak(t, 0.46, 0.1),
    lift = peak(t, 0.61, 0.12);
  ink({ y: 0.035 * bounce, scaleY: 1 - 0.045 * bounce });
  oval(c, "#318ec8", 0, 21, 44, 7);
  oval(c, "#62e4eb", 0, 19, 42, 6);
  ripples(c, 0, 19, t, cream, 36, 6);
  for (const s of [-1, 1]) {
    gull(
      c,
      (44 - 5 * sin(PI * t)) * s,
      -8 + 6 * s + 3 * sin(8 * t),
      7,
      17 * t + s,
    );
    gull(c, (31 + 5 * t) * s, 4 + 5 * s, 4.6, 17 * t + s + 0.6, cyan);
  }
  at(
    c,
    0,
    18 - 8 * (1 - land) + 3 * bounce - 1 * lift,
    0.14 * sin(11 * t) * (1 - land),
    0.78 + 0.22 * land + 0.07 * bounce,
    0.76 + 0.23 * land - 0.1 * bounce,
  );
  shape(
    c,
    "#ff5675",
    plum,
    2.4,
    [0, 2],
    [-6, -6, -23, -17, -23, -27],
    [-23, -55, 23, -55, 23, -27],
    [23, -17, 6, -6, 0, 2],
  );
  oval(c, cyan, 0, -27, 16.4, 16.4, 0, cream, 2.4);
  c.save();
  c.clip();
  oval(c, gold, 8, -30, 5.5);
  box(c, "#4494d4", -17, -24, 34, 15);
  oval(c, "#ffde89", -2, -14, 17, 7);
  line(c, "#8a5340", 3.6, [0, -18], [-2, -26, -6, -30]);
  at(c, -6, -30, 0.15 * sin(t * 13));
  for (const a of [-1.15, -0.17, 0.9, 1.9, 3]) {
    at(c, 0, 0, a);
    fill(c, "#106f65", [0, 0], [5, -7, 11, 1], [7, -1, 0, 2]);
    c.restore();
  }
  c.restore();
  c.restore();
  c.restore();
}

function present({ c, t, fran, ink }) {
  const bend = hold(t, 0.1, 0.34, 0.81, 1),
    point = peak(t, 0.41, 0.115) + peak(t, 0.68, 0.12);
  const skin = "#ffc390",
    drop = 3.4 * point;
  ink({ y: 0.04 * point });
  oval(c, "#338266", 0, 24, 43, 5);
  oval(c, "#9edb68", 0, 22, 42, 4);
  for (const s of [-1, 1]) {
    at(c, 0, 0, 0, s, 1);
    fill(
      c,
      green,
      [31, 22],
      [26, 16],
      [32, 19],
      [34, 12],
      [35, 19],
      [41, 16],
      [38, 22],
    );
    line(c, navy, 8, [5, 9], [7, 19]);
    box(c, orange, 2, 15 - 1.3 * point, 14, 8, 3.5, plum, 1.8);
    line(c, cream, 2.4, [4, 22 - 1.3 * point], [15, 22 - 1.3 * point]);
    c.restore();
  }
  fran(
    0,
    -9 + 0.6 * bend + drop * 0.55,
    0.9,
    -0.06 + 0.09 * sin(t * 14),
    bend > 0.72 ? "laugh" : "smile",
  );
  for (const s of [-1, 1]) {
    at(c, 0, 0, 0, s, 1);
    const x = 31 - 8 * bend,
      y = 1 + 6 * bend + drop;
    const arm = [
      [9, 3],
      [21, -5 - 4 * bend, 30, -4, x, y],
    ];
    line(c, navy, 10, ...arm);
    line(c, "#849fea", 6.2, ...arm);
    at(c, x, y, 0.13 + 0.8 * (1 - bend));
    shape(
      c,
      skin,
      plum,
      1.8,
      [-6, -1],
      [-5, -7, 3, -7, 6, -2],
      [8, 4, 3, 5],
      [-1, 5],
      [-1, 10],
      [-1, 14, -6, 14, -6, 10],
      [-6, 4],
      [-10, 5, -10, 1, -6, -1],
    );
    line(c, "#d98669", 1.4, [0, 1], [0, 4]);
    c.restore();
    if (point > 0.01)
      line(c, gold, 2.3, [25, 16], [26 + 4 * point, 16 - 4 * point]);
    c.restore();
  }
}
function tapPoint({ c, t, ink }) {
  const press = peak(t, 0.34, 0.145) + peak(t, 0.65, 0.15);
  const reach = hold(t, 0.06, 0.3, 0.76, 0.98);
  ink({ y: 0.045 * press });
  at(c, -12, 2 + 1.5 * press, -0.075);
  for (let j = 0; j < 3; j++) {
    const x = -41 + 27 * j,
      h = j % 2 ? -1 : 1;
    const corners = [
      [x, -18 + h * 4],
      [x + 27, -18 - h * 4],
      [x + 27, 18 - h * 4],
      [x, 18 + h * 4],
    ];
    shape(c, j === 1 ? "#8cceb0" : "#bde78a", cream, 3.3, ...corners);
    c.save();
    c.clip();
    line(
      c,
      "#43b9ed",
      8,
      [-46, -9],
      [-20, 5, -15, -23, -9, -7],
      [-4, 11, 13, 9, 18, 25],
    );
    line(c, cream, 4, [-43, 17], [-26, 6], [-1, 1], [15, -10], [45, 3]);
    line(c, cream, 4, [-17, -19], [11, 20]);
    line(c, "#589d8555", 2.2, [x + 26, -30], [x + 26, 30]);
    c.restore();
  }
  for (const [x, y] of [
    [-31, 6],
    [25, 11],
  ]) {
    box(c, cream, x - 5, y - 7, 10, 8, 0.6, plum, 1.6);
    shape(c, red, plum, 1.6, [x - 7, y - 6], [x, y - 13], [x + 7, y - 6]);
    box(c, navy, x - 1, y - 3, 3, 4);
  }
  oval(c, red, -1, 1, 6 - press, 6 - press, 0, cream, 2.5);
  for (const a of [0.32, 0.63]) {
    const u = ramp(t, a, a + 0.29);
    if (u > 0 && u < 1) {
      c.save();
      c.globalAlpha *= 1 - u * u;
      oval(c, null, -1, 1, 6 + 10 * u, 6 + 10 * u, 0, red, 2.6);
      c.restore();
    }
  }
  c.restore();
  at(
    c,
    -7 + 10 * (1 - reach) - 5 * press,
    -1 - 6 * (1 - reach) + 5 * press,
    -0.19 - 0.15 * reach,
  );
  shape(
    c,
    "#ffcb9a",
    plum,
    2.4,
    [49, -7],
    [36, -7],
    [28, -15, 14, -13, 13, -6],
    [3, -5],
    [-5, -5, -5, 5, 3, 5],
    [16, 5],
    [12, 10, 16, 14, 23, 13],
    [32, 15, 39, 9, 41, 8],
    [49, 8],
  );
  line(c, "#d57b64", 2, [16, 5], [26, 5], [29, 10]);
  line(c, "#d57b64", 2, [13, -6], [23, -6]);
  box(c, violet, 43, -10, 13, 22, 3, navy, 2.1);
  oval(c, gold, 49, 6, 2.1);
  c.restore();
}
function planted({ c, t, ink }) {
  const drop = ramp(t, 0.09, 0.39),
    hit = peak(t, 0.41, 0.115),
    wind = sin(t * 15);
  const stride = ramp(t, 0.03, 0.34);
  fill(
    c,
    "#865168",
    [-48, 23],
    [-36, 11],
    [-16, 9],
    [12, 9],
    [31, 14],
    [46, 23],
    [20, 27],
    [-23, 26],
  );
  fill(
    c,
    "#d78758",
    [-45, 22],
    [-31, 11],
    [9, 9],
    [34, 19],
    [-1, 14],
    [-23, 23],
  );
  for (let i = 0; i < 4; i++)
    oval(
      c,
      "#ffdfa1",
      -36 + i * 9,
      21 - 2 * i + 1.6 * cos(i * 3),
      3.4,
      1.6,
      -0.4,
    );
  oval(c, plum, 4, 13, 9, 3);
  oval(c, gold, 4, 12, 6, 2.2);
  at(
    c,
    4,
    4 + 9 * drop + hit,
    0.17 * (1 - drop) + 0.04 * wind * hit,
    0.8 + 0.2 * drop,
  );
  line(c, navy, 5, [0, 1], [0, -36]);
  line(c, cream, 2.2, [0, 1], [0, -36]);
  oval(c, gold, 0, -36, 3.1, 3.1, 0, plum, 1.5);
  shape(
    c,
    red,
    plum,
    2,
    [1, -33],
    [15, -39 + wind * 2, 26, -25, 40, -32 + 4 * wind],
    [34, -20 + wind * 4],
    [40, -13 + 4 * wind],
    [27, -8, 17, -22 + wind * 2, 1, -15],
  );
  at(c, 16, -24 + wind * 1.5);
  fill(c, cream, [0, 7], [-15, -10, 14, -10, 0, 7]);
  oval(c, plum, 0, -2, 2.1);
  c.restore();
  c.restore();
  at(c, -27 + 11 * stride, 9 + hit - 3 * sin(PI * stride));
  box(c, "#d36455", -14, -13, 9, 15, 2, plum);
  for (const s of [-1, 1]) box(c, navy, s * 5 - 4, -4, 8, 8, 3);
  box(c, blue, -8, -15, 16, 14, 4, navy);
  line(c, navy, 7, [5, -8], [31 - 11 * stride, -16 + 9 * drop]);
  line(c, cyan, 3.8, [5, -8], [31 - 11 * stride, -16 + 9 * drop]);
  oval(c, "#fec495", 31 - 11 * stride, -16 + 9 * drop, 4.6, 4, 0, plum, 1.6);
  oval(c, "#fec495", 0, -20, 12, 11, 0, plum);
  eyes(c, 2, -19, 5, hit);
  line(c, plum, 1.8, [-1, -15], [2, -12, 5, -15]);
  shape(
    c,
    gold,
    plum,
    2,
    [-12, -23],
    [-11, -37, 9, -37, 11, -24],
    [13, -23],
    [-12, -23],
  );
  line(c, orange, 3, [-11, -24], [14, -24]);
  c.restore();
  for (const s of [-1, 1]) {
    const q = ramp(t, 0.31, 0.73);
    puff(
      c,
      4 + s * (7 + 17 * q),
      13 - 6 * sin(PI * q),
      0.58 * sin(PI * q),
      "#ffdcaa",
    );
  }
  ink({ y: 0.042 * hit });
}
function overThere({ c, t, fran }) {
  const look = hold(t, 0.09, 0.38, 0.76, 0.98),
    rise = peak(t, 0.47, 0.12);
  fill(
    c,
    "#55b7a5",
    [-9, 15],
    [3, -1, 25, 4],
    [43, -8, 53, 15],
    [45, 19],
    [1, 19],
  );
  fill(c, "#bbe68a", [0, 17], [18, 1, 54, 15], [48, 20], [4, 20]);
  pine(c, 46, 8, 0.64);
  at(c, 28, 6 - rise * 3, 0, 0.73 + look * 0.27);
  box(c, "#ffe0a1", -10, -13, 20, 16, 2, plum);
  shape(c, red, plum, 1.7, [-14, -12], [0, -23], [14, -12]);
  box(c, "#b96552", -4, -6, 7, 8);
  c.restore();
  spark(c, 37, -20, 3 + 4 * look, gold);
  fran(-31, 1, 1, 0.13 * look, "wink");
  at(c, -20, 12, -0.08 - 0.29 * look, 0.55 + 0.45 * look, 1);
  line(c, navy, 10, [0, 1], [16, 0]);
  line(c, "#8b74ec", 6.6, [0, 1], [16, 0]);
  oval(c, "#ffce99", 21, 0, 6.6, 5.3, 0, plum);
  line(c, "#ffce99", 4.3, [23, -3], [33, -3]);
  c.restore();
}
function otherBank({ c, t }) {
  const point = hold(t, 0.04, 0.34, 0.79, 0.98),
    answer = hold(t, 0.24, 0.46, 0.8, 0.97);
  const fox = (up, blink) => {
    for (const s of [-1, 1]) {
      shape(c, orange, plum, 1.9, [s * 3, -6], [s * 13, -17], [s * 15, 0]);
      fill(c, cream, [s * 8, -6], [s * 12, -11], [s * 12, -4]);
    }
    oval(c, orange, 0, 11, 12, 11, 0, plum);
    oval(c, cream, 1, 14, 7, 8);
    oval(c, "#fc8b43", 0, 1, 16, 12, 0, plum);
    fill(
      c,
      cream,
      [-15, 0],
      [-5, 1, 0, 7],
      [7, 1, 15, 0],
      [9, 14, -9, 14, -15, 0],
    );
    eyes(c, up, -0.4, 6, blink);
    oval(c, navy, up, 5, 3.1, 2);
  };
  oval(c, "#489dca", 1, 18, 55, 7);
  for (let i = 0; i < 3; i++) {
    const x = 6 + 3 * sin(11 * t + i);
    line(
      c,
      cyan,
      2.3,
      [x - 8 + 3 * i, 15 + 4 * i],
      [x + 8 + 3 * i, 15 + 4 * i],
    );
  }
  pine(c, 45, 3, 0.89);
  oval(c, green, 33, 5, 20, 5);
  c.save();
  c.beginPath();
  c.rect(0, -32, 58, 39);
  c.clip();
  at(c, 30, 17 - 26 * answer, -0.09 * answer, 0.7);
  fox(-2, peak(t, 0.53, 0.11));
  at(c, -10, 13, -0.55 + 0.45 * sin(t * 24));
  line(c, plum, 9, [0, 0], [0, -15]);
  line(c, orange, 5.5, [0, 0], [0, -15]);
  oval(c, cream, 0, -17, 5, 5.9, 0, plum, 1.5);
  c.restore();
  c.restore();
  c.restore();
  oval(c, "#98da72", 33, 7, 21, 4);
  at(c, -32, 3, 0.08 * point);
  fox(2, peak(t, 0.25, 0.06));
  at(c, 8, 14, -0.09 - 0.51 * point, 1 + 0.3 * point, 1);
  line(c, plum, 10, [0, 0], [18, 0]);
  line(c, orange, 6, [0, 0], [18, 0]);
  oval(c, cream, 21, 0, 5.1, 4.3, 0, plum, 1.7);
  line(c, cream, 3.5, [23, -1], [28, -1]);
  c.restore();
  c.restore();
  oval(c, green, -31, 23, 24, 5);
  oval(c, "#9ee57c", -33, 21, 21, 3);
}

function duckParade({ c, t }) {
  for (let i = 0; i < 3; i++) {
    const beat = sin(t * 21 - i * 1.4),
      size = i === 2 ? 1 : 0.64;
    at(
      c,
      -36 + i * 27 + t * 11,
      8 - abs(beat) * 4 - (i === 2 ? 4 : 0),
      0.08 * beat,
      size,
    );
    for (const s of [-1, 1]) {
      const x = 4 * s + 5 * s * beat;
      line(
        c,
        orange,
        4,
        [4 * s, 8],
        [x, 17 - 4 * max(0, beat * s)],
        [x + 4, 17 - 4 * max(0, beat * s)],
      );
    }
    shape(
      c,
      gold,
      plum,
      2.3,
      [-11, -5],
      [-21, -10],
      [-19, 4, -14, 12, -1, 12],
      [10, 12, 15, 4, 9, -4],
    );
    oval(c, "#ffe983", -6, 2, 8, 5, 0.29 * beat, "#c97e40", 1.6);
    oval(c, "#ffe96a", 4, -8, 12, 11, 0, plum, 2.1);
    oval(c, orange, 15, -5, 6.6, 3.6, 0, plum, 1.6);
    oval(c, navy, 9, -9, 2.1, 2.7);
    if (i === 2) {
      box(c, "#e94768", -7, -26, 20, 11, 2, navy);
      line(c, navy, 3.5, [-7, -15], [17, -15]);
      spark(c, 4, -21, 4, cream);
      at(c, 14, 4, 0.48 * beat + 0.2);
      line(c, navy, 3, [0, 11], [0, -11]);
      oval(c, pink, 0, -12, 3.8, 3.8, 0, plum, 1.5);
      c.restore();
    }
    c.restore();
  }
}
function headlights({ c, t, ink }) {
  const u = ramp(t, 0, 0.56),
    jolt = peak(t, 0.58, 0.08);
  ink({ scale: 1 + 0.033 * jolt });
  fill(c, "#47466b", [-56, 25], [-36, -9], [36, -9], [56, 25]);
  for (const s of [-1, 1]) {
    const lead = 1 - u;
    at(
      c,
      s * (37 - 7 * lead),
      -7 + 5 * lead + 1.2 * sin(18 * t + s),
      -0.04 * s,
      0.8 + 0.2 * lead,
    );
    for (const i of [-1, 1]) box(c, navy, i * 10 - 3, 2, 6, 10, 2);
    shape(
      c,
      s < 0 ? gold : mint,
      navy,
      2.2,
      [-15, 6],
      [-15, -1],
      [-11, -3],
      [-7, -12],
      [7, -12],
      [11, -3],
      [15, -1],
      [15, 6],
    );
    fill(c, "#598cbd", [-8, -3], [-5, -9], [5, -9], [8, -3]);
    for (const i of [-1, 1]) oval(c, cream, 9 * i, 2, 2.4, 2);
    line(c, navy, 2.4, [-4, 3], [4, 3]);
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const z = (t * 3 + i / 3) % 1;
    for (const s of [-1, 1])
      line(
        c,
        gold,
        2.5,
        [s * (14 + 24 * z), -5 + 29 * z],
        [s * (17 + 24 * z), -1 + 29 * z],
      );
  }
  at(c, 0, -2 + 7 * u, 0.04 * (1 - u), 0.45 + 0.46 * u);
  for (const s of [-1, 1]) {
    box(c, navy, s * 20 - 6, 7, 12, 16, 4);
    box(c, red, s * 25 - 5, -11, 10, 7, 3, navy);
  }
  at(c, 0, 3 * jolt);
  shape(
    c,
    red,
    plum,
    2.5,
    [-27, 14],
    [-28, 2, -24, -4],
    [-18, -20, -15, -21],
    [15, -21],
    [19, -20, 24, -4],
    [28, 2, 27, 14],
    [16, 17],
    [-16, 17],
  );
  shape(c, "#65b1d5", navy, 1.8, [-19, -5], [-14, -17], [14, -17], [19, -5]);
  line(c, cyan, 3, [-10, -8], [-6, -14]);
  box(c, navy, -12, 8, 24, 7, 3);
  line(c, cream, 1.5, [-8, 11], [8, 11]);
  for (const s of [-1, 1]) {
    const lamp = 0.54 + 0.46 * sin(20 * t);
    fill(
      c,
      "#fff4a45c",
      [19 * s, 1],
      [s * (34 + 10 * lamp), 11],
      [s * (31 + 9 * lamp), 20],
      [18 * s, 6],
    );
    oval(c, cream, 18 * s, 3, 6, 5, 0, navy);
    spark(c, 18 * s, 3, 4 + 3 * lamp, "#fffbd2");
  }
  c.restore();
  c.restore();
}

function forTwo({ c, t }) {
  const together = hold(t, 0.1, 0.37, 0.75, 0.98);
  for (const s of [-1, 1]) {
    at(c, s * (26 - 9 * together), 6, 0.06 * s * cos(10 * t), s, 1);
    oval(c, "#cc83ae", 0, 12, 20, 4, 0, plum);
    oval(c, null, 15, 0, 8, 7, 0, cream, 4.2);
    shape(
      c,
      s > 0 ? pink : cyan,
      navy,
      2.3,
      [-15, -7],
      [15, -7],
      [14, 12, 6, 12],
      [-6, 12],
      [-14, 12, -15, -7],
    );
    oval(c, "#823f45", 0, -7, 15, 4.4, 0, cream, 2.2);
    oval(c, "#cc7554", 2, -7, 8, 2);
    line(c, cream, 2, [-10, -1], [-9, 4, -7, 5]);
    line(
      c,
      "#fff3dbbb",
      2.2,
      [0, -14],
      [-7 + sin(12 * t) * 4, -20, 6, -20, 0, -28 + 3 * sin(8 * t)],
    );
    c.restore();
  }
  heart(c, 0, -13 - 5 * together, 3 + 6 * together);
}
function woollyPair({ c, t }) {
  const huddle = hold(t, 0.04, 0.43, 0.72, 1);
  for (const s of [-1, 1]) {
    const fur = s > 0 ? "#fff2d2" : "#d7cef8";
    at(
      c,
      s * (23 - 7 * huddle),
      1 + 1.5 * sin(9 * t + s),
      -0.19 * s * huddle,
      s,
      1,
    );
    for (const j of [-1, 1]) line(c, navy, 4.8, [7 * j, 6], [8 * j, 19]);
    for (let j = 0; j < 9; j++) {
      const a = (j * turn) / 9;
      oval(c, fur, 12 * cos(a), 11 * sin(a), 8, 7, 0, navy, 1.5);
    }
    oval(c, fur, 0, 0, 16, 14);
    for (const j of [-1, 1])
      oval(c, "#675173", j * 12, -5, 6, 3, j * 0.47, navy, 1.4);
    oval(c, "#5d4869", -1, -1, 11, 10);
    eyes(c, -2, -2, 4, peak(t, 0.55, 0.1), cream);
    line(c, pink, 2, [-4, 4], [-2, 6, 0, 4]);
    oval(c, fur, -1, -10, 8, 4);
    c.restore();
  }
  const x = 23 - 7 * huddle;
  line(
    c,
    plum,
    9,
    [-x - 10, 10],
    [-x, 17, -6, 10, 0, 11],
    [6, 10, x, 17, x + 10, 10],
  );
  line(
    c,
    red,
    6,
    [-x - 10, 10],
    [-x, 17, -6, 10, 0, 11],
    [6, 10, x, 17, x + 10, 10],
  );
  line(c, red, 6, [1, 12], [5, 17, 3 + 5 * sin(11 * t), 24]);
  for (let i = -1; i <= 1; i++) oval(c, gold, i * x, i ? 13 : 11, 2.3);
}
function sitBeside({ c, t, fran }) {
  const leap = ramp(t, 0.1, 0.46),
    hop = sin(PI * leap),
    land = peak(t, 0.46, 0.08);
  const lean = hold(t, 0.44, 0.65, 0.83, 1);
  for (const s of [-1, 1]) box(c, "#a36152", s * 27 - 3, 18, 6, 10, 2, plum);
  box(c, "#f0a25d", -39, 15, 78, 8, 3, plum);
  line(c, "#ffde8a", 2, [-35, 17], [35, 17]);
  fran(-15 + 2 * lean, -3, 0.98, 0.14 * lean, lean > 0.6 ? "laugh" : "smile");
  at(
    c,
    41 - 23 * leap - 3 * lean,
    9 - 9 * leap - 11 * hop + 2 * land,
    -0.14 * lean + 0.16 * hop,
    0.88 + 0.09 * land,
    0.88 - 0.11 * land,
  );
  const wag = sin(15 * t);
  line(c, plum, 9, [7, 13], [24, 17, 19, -2 + 5 * wag]);
  line(c, orange, 5.5, [7, 13], [24, 17, 19, -2 + 5 * wag]);
  oval(c, orange, 0, 8, 13, 12, 0, plum);
  shape(
    c,
    "#ffc178",
    plum,
    2.2,
    [-14, -6],
    [-13, -20],
    [-4, -13],
    [5, -13],
    [13, -19],
    [15, -5],
    [22, 11, -18, 13, -14, -6],
  );
  eyes(c, -1, -5, 6, lean);
  oval(c, plum, -1, -1, 2, 1.5);
  line(c, plum, 1.7, [-5, 0], [-3, 4, -1, 0], [1, 4, 3, 0]);
  for (const s of [-1, 1]) {
    oval(c, pink, 10 * s, -1, 2.4, 1.4);
    oval(c, cream, s * 6, 16, 4.3, 3.3, 0, plum, 1.5);
  }
  line(c, pink, 4, [-10, 7], [0, 11, 10, 7]);
  oval(c, gold, 0, 10, 2.5);
  c.restore();
}
function jamSandwich({ c, t, ink }) {
  const press = hold(t, 0.03, 0.38, 0.75, 1),
    squish = peak(t, 0.39, 0.1);
  ink({ scaleY: 1 - 0.039 * squish });
  for (const s of [1, -1]) {
    at(
      c,
      -s * 6 * (1 - press),
      s * (18 - 8 * press - 2 * squish),
      s * 0.11 * (1 - press),
      1,
      s,
    );
    shape(
      c,
      "#e69047",
      "#793c4a",
      2.2,
      [-30, -4],
      [30, -4],
      [33, 2, 29, 6],
      [23, 9, -26, 9],
      [-33, 8, -30, -4],
    );
    fill(c, cream, [-28, -3], [28, -3], [26, 1, -27, 1]);
    for (let j = -1; j <= 1; j++)
      oval(c, "#f9be6b", j * 17, 4, 4, 1.5, 0.15 * j);
    c.restore();
  }
  at(c, 0, 0, 0, 0.8 + 0.2 * press + 0.07 * squish, 1.3 - 0.3 * press);
  box(c, "#ff4577", -32, -6, 64, 13, 6, plum);
  line(c, "#ff9aa7", 2.1, [-26, -2], [-16, -2]);
  const drip = 8 * ramp(t, 0.4, 0.79);
  line(c, "#e72c69", 6, [20, 2], [20, 5 + drip]);
  oval(c, "#ff7595", 20, 5 + drip, 2);
  eyes(c, 0, 0, 6, squish);
  line(c, plum, 1.6, [-2, 1], [0, 3, 2, 1]);
  c.restore();
}
function squeezeIn({ c, t, ink }) {
  const open = hold(t, 0.07, 0.36, 0.78, 1),
    up = hold(t, 0.17, 0.42, 0.74, 0.92);
  const bounce = peak(t, 0.4, 0.12),
    y = 22 - 20 * up - 4 * bounce;
  ink({ scaleX: 1 + 0.044 * open, y: -0.024 * bounce });
  const kitten = (fur, mark, blink, gaze) => {
    shape(
      c,
      fur,
      plum,
      2.2,
      [-16, -2],
      [-14, -18],
      [-5, -12],
      [5, -12],
      [14, -18],
      [16, -1],
      [21, 19, -21, 19, -16, -2],
    );
    for (const s of [-1, 1]) {
      fill(c, pink, [s * 12, -13], [s * 8, -9], [s * 13, -7]);
      oval(c, mark, s * 11, 5, 3, 1.8);
      line(c, plum, 1.6, [s * 14, 3], [s * 20, 1]);
    }
    for (let j = -1; j <= 1; j++)
      line(c, mark, 2.6, [4 * j, -10], [4 * j, -6 - abs(j)]);
    eyes(c, gaze, -0.5, 6, blink, plum);
    oval(c, plum, 0, 3, 2, 1.3);
    line(c, plum, 1.6, [-4, 5], [-2, 8, 0, 4], [2, 8, 4, 5]);
  };
  c.save();
  c.beginPath();
  c.rect(-48, -27, 96, 46);
  c.clip();
  at(c, 0, y, 0.1 * sin(t * 14), 0.73 + 0.07 * bounce);
  kitten(gold, orange, peak(t, 0.54, 0.1), 0);
  c.restore();
  c.restore();
  for (const s of [-1, 1]) {
    at(
      c,
      s * (17 + 12 * open),
      -1 + sin(11 * t + s),
      s * (0.06 + 0.22 * open - 0.17 * up),
    );
    kitten(
      s < 0 ? "#a2dbf4" : "#dbbffa",
      s < 0 ? "#5591cd" : "#a37dce",
      peak(t, 0.32 + 0.025 * s, 0.05),
      -2 * s,
    );
    c.restore();
  }
  box(c, "#cd6e43", -49, 13, 98, 10, 5, plum, 2);
  line(c, "#ffcd86", 3, [-44, 16], [44, 16]);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      oval(
        c,
        s < 0 ? "#a2dbf4" : "#dbbffa",
        s * (17 + 12 * open) + k * 8,
        13,
        5,
        4,
        0,
        plum,
        1.7,
      );
    if (up > 0.54)
      oval(c, gold, 6 * s, 14 + 6 * (1 - up), 4, 3.6, 0, plum, 1.6);
  }
}
function chess({ c, t }) {
  for (let i = 0; i < 8; i++) {
    const x = -44 + i * 11;
    box(c, i % 2 ? "#5c5a96" : cream, x, 15, 11, 8, 0);
    box(c, i % 2 ? cream : "#5c5a96", x, 23, 11, 4, 0);
  }
  for (const s of [-1, 1]) {
    const u = ramp(t, s < 0 ? 0.04 : 0.25, s < 0 ? 0.39 : 0.59),
      leap = sin(PI * u);
    const color = s > 0 ? "#7164ae" : cream,
      shade = s > 0 ? "#51427f" : "#dba063";
    at(c, s * (29 - 9 * u), 13 - 5 * leap, s * 0.14 * leap, s, 1);
    shape(
      c,
      color,
      navy,
      2.3,
      [-12, -4],
      [-1, -15],
      [-6, -18],
      [-15, -13],
      [-18, -19],
      [-11, -27],
      [-10, -34],
      [-3, -31],
      [1, -33],
      [18, -24, 9, -12, 13, -4],
    );
    line(c, shade, 3.5, [5, -27], [13, -22, 8, -15, 10, -8]);
    oval(c, navy, -7, -23, 2.1);
    box(c, shade, -15, -6, 30, 7, 2, navy);
    c.restore();
  }
  spark(c, 0, -2, 2 + 5 * peak(t, 0.58, 0.15));
}
function hotAndCold({ c, t, ink }) {
  const meet = hold(t, 0.07, 0.47, 0.59, 0.93),
    hit = peak(t, 0.49, 0.13);
  ink({ scaleX: 1 - 0.047 * hit });
  const gap = 34 - 16 * meet;
  oval(c, "#375076", 0, 21, 44, 4);
  at(c, -gap, 3, 0.07 + 0.13 * meet);
  box(c, "#59aae8", -17, -16, 34, 33, 7, "#abdffe", 2.5);
  fill(c, "#a1eeff", [-14, -7], [-9, -15], [10, -14], [-10, 11]);
  line(c, cream, 3, [-12, -7], [-11, -12, -6, -12]);
  eyes(c, 3, 0, 6, hit);
  oval(c, navy, 6, 7, 2, 3);
  c.restore();
  const flick = sin(19 * t);
  at(c, gap, 5, -0.1 - 0.1 * meet);
  shape(
    c,
    "#fa6545",
    plum,
    2,
    [0, 16],
    [-20, 16, -21, 1, -12, -12],
    [-10, -3, -5, -13, -6 + 5 * flick, -26],
    [7, -20, 9, -13, 10, -6],
    [15, -10, 15, -15],
    [23, 8, 13, 16, 0, 16],
  );
  fill(
    c,
    gold,
    [-13, 3],
    [-7, 3, -8, -6, -2, -10],
    [1, -5, 10, -3, 10, 6],
    [9, 19, -11, 17, -13, 3],
  );
  eyes(c, -3, 0, 5, hit);
  line(c, navy, 2, [-8, 6], [-4, 10, 0, 6]);
  c.restore();
  for (let i = 0; i < 3; i++) {
    const a = ramp(t, 0.39 + i * 0.08, 0.66 + i * 0.09);
    if (a > 0 && a < 1) {
      c.save();
      c.globalAlpha *= sin(PI * a);
      puff(c, 3 * sin(a * 6 + i), 1 - 25 * a, 0.32 + 0.25 * a);
      c.restore();
    }
  }
}

function starDoor({ c, t }) {
  const glow = hold(t),
    drift = sin(t * 10);
  at(c, 18, -4);
  shape(
    c,
    "#514b9a",
    navy,
    2.4,
    [-16, 13],
    [-16, -7],
    [-16, -29, 16, -29, 16, -7],
    [16, 13],
  );
  shape(
    c,
    "#85cdf8",
    "#ffde93",
    2.2,
    [-12, 13],
    [-12, -6],
    [-12, -24, 12, -24, 12, -6],
    [12, 13],
  );
  fill(c, "#f6c6e9", [-12, 4], [0, -9, 12, -2], [12, 12], [-12, 12]);
  spark(c, 1, -6, 4 + 5 * glow, cream);
  c.restore();
  for (let j = 0; j < 4; j++) {
    const x = 3 - 12 * j,
      y = 5 + 5 * j;
    box(c, "#8a6fce", x, y, 32, 7, 1.6, navy, 1.7);
    box(c, "#f8eddb", x, y, 32, 3, 1);
  }
  puff(c, 36 + 5 * drift, 16, 0.98);
  puff(c, -38 + 6 * t, 21, 0.74);
  const u = ramp(t, 0.02, 0.74),
    through = ramp(t, 0.66, 0.93),
    step = sin(u * PI * 4);
  const x = -30 + 48 * u,
    y = 20 - 15 * u - 3 * abs(step) - 7 * through;
  at(c, x, y, 0.09 * step, 1 - 0.17 * u - 0.54 * through);
  for (const s of [-1, 1]) {
    line(c, navy, 5, [0, -9], [s * (3 + 4 * step), -2]);
    line(
      c,
      cream,
      2.7,
      [s * (3 + 4 * step) - 1, -2],
      [s * (3 + 4 * step) + 3, -2],
    );
  }
  box(c, gold, -6, -20, 12, 12, 3, plum, 1.9);
  box(c, mint, -11, -20, 7, 13, 2, navy, 1.7);
  line(
    c,
    red,
    4,
    [-3, -17],
    [-12, -16 + 3 * sin(19 * t), -17, -18 + 3 * sin(17 * t)],
  );
  oval(c, "#ffd2a1", 0, -24, 9.8, 9.1, 0, plum, 2);
  fill(c, plum, [-9, -21], [-1, -24, 2, -31], [-9, -30]);
  oval(c, navy, 5, -23, 1.7, 2.1);
  line(c, plum, 1.6, [4, -19], [6, -17, 8, -19]);
  shape(
    c,
    red,
    plum,
    1.9,
    [-10, -28],
    [-9, -39, 7, -39, 10, -28],
    [14, -28],
    [14, -27],
    [-10, -27],
  );
  line(c, gold, 4, [3, -14], [7, -9 - 3 * step]);
  oval(c, "#ffd2a1", 8, -9 - 3 * step, 3, 3, 0, plum, 1.5);
  c.restore();
  spark(c, -36, -13 + 2 * drift, 3 + 2 * sin(11 * t), cyan);
}
function pastThePlanet({ c, t, ink }) {
  const u = ramp(t, 0.02, 0.84),
    x = -25 + 67 * u,
    y = 5 - 23 * u - 2 * sin(PI * u);
  ink({ x: 0.037 * sin(PI * u) });
  for (const [x, y] of [
    [-41, -14],
    [31, 12],
    [47, -6],
    [2, -21],
  ])
    spark(c, x, y, 3 + 0.9 * sin(18 * t + x), cream);
  oval(c, "#3774c7", -21, 6, 20, 20, 0, navy, 2.6);
  oval(c, "#5dd5e7", -23, 3, 17.6);
  c.save();
  c.clip();
  fill(
    c,
    "#7de197",
    [-45, 2],
    [-34, -7],
    [-23, -8],
    [-18, -3],
    [-24, 4],
    [-22, 14],
    [-29, 8],
    [-30, 3],
  );
  fill(
    c,
    "#b0f88e",
    [-13, -16],
    [-9, -11],
    [-16, -2],
    [-10, 3],
    [-3, 2],
    [-4, -16],
  );
  c.restore();
  if (u > 0.03)
    line(c, "#fff4b699", 2.1, [-25, 5], [-25 + 33 * u, 5 - 15 * u, x, y]);
  at(c, 10 - 5 * u, 8 + 3 * u, -0.41 * t);
  oval(c, "#a69eca", 0, 0, 12.6, 12.6, 0, navy, 2);
  oval(c, "#fff4dd", -1.8, -1.6, 10.6, 10);
  for (const [x, y, r] of [
    [-5, -4, 3],
    [2, 5, 3.2],
    [5, -5, 2],
  ])
    oval(c, "#bfb2be", x, y, r);
  c.restore();
  at(c, x, y, -0.58 + 0.3 * u, 0.62 + 0.3 * sin(PI * u));
  const jet = 6 + 8 * sin(PI * u) + 2 * cos(t * 49);
  fill(c, orange, [-7, -5], [-11 - jet, 0], [-7, 5]);
  fill(c, gold, [-8, -3], [-10 - 0.67 * jet, 0], [-8, 3]);
  for (const s of [-1, 1])
    shape(c, red, plum, 1.8, [-8, 2 * s], [-11, s * 12], [3, s * 6]);
  shape(
    c,
    cream,
    navy,
    2.2,
    [-9, -7],
    [4, -10, 14, -5, 18, 0],
    [13, 6, 4, 10, -9, 7],
  );
  fill(c, red, [10, -5], [17, 0], [10, 5]);
  oval(c, cyan, 2, 0, 4.6, 4.6, 0, navy);
  c.restore();
}
function beeCircle({ c, t }) {
  const a = turn * (1.34 * t - 0.12);
  const bee = (angle) => {
    const z = sin(angle);
    at(
      c,
      37 * cos(angle),
      14 * z,
      0.23 * cos(angle),
      (0.8 + 0.2 * z) * (z > 0 ? -1 : 1),
      0.8 + 0.2 * z,
    );
    for (const s of [-1, 1])
      oval(
        c,
        "#b8efff",
        s * 4,
        -8,
        4.8,
        6 + 1.8 * sin(48 * t),
        s * 0.55,
        navy,
        1.6,
      );
    oval(c, gold, 0, 0, 11, 7.7, 0, navy, 2);
    line(c, navy, 3.3, [-5, -6], [-6, 0, -5, 6]);
    line(c, navy, 3.1, [1, -7], [0, 0, 1, 7]);
    oval(c, navy, 6, -1, 1.8, 2);
    c.restore();
  };
  for (let i = 0; i < 20; i++)
    oval(
      c,
      "#fff5cc93",
      37 * cos((turn * i) / 20),
      14 * sin((turn * i) / 20),
      1.2,
    );
  for (const b of [a, a + PI]) if (sin(b) < 0) bee(b);
  line(c, green, 4, [0, 21], [0, 5]);
  oval(c, mint, 8, 17, 9, 4, -0.46, navy, 1.6);
  at(c, 0, -5, 0.24 * sin(t * 7));
  for (let i = 0; i < 7; i++) {
    c.rotate(turn / 7);
    oval(c, i % 2 ? pink : "#ff96ac", 0, -13, 6.5, 8, 0, plum, 1.7);
  }
  oval(c, gold, 0, 0, 10, 10, 0, plum);
  eyes(c, 0, -1, 4, peak(t, 0.44, 0.045));
  line(c, plum, 1.7, [-2, 3], [0, 5, 2, 3]);
  c.restore();
  for (const b of [a, a + PI]) if (sin(b) >= 0) bee(b);
}
function hulaHoop({ c, t, ink }) {
  const a = t * turn * 3.5,
    x = 6 * sin(a),
    y = 10 + 2 * cos(a);
  ink({ x: 0.03 * sin(a), rotate: 0.033 * cos(a) });
  at(c, x, 0, -0.11 * sin(a));
  line(c, navy, 13, [7, 13], [20, 13, 25, 7, 22, -1]);
  line(c, "#a3a2bd", 9, [7, 13], [20, 13, 25, 7, 22, -1]);
  line(c, navy, 5, [17, 8], [20, 15]);
  line(c, navy, 4.5, [18, 3], [25, 5]);
  for (const s of [-1, 1]) {
    oval(c, navy, s * 8, 21, 7, 4);
    line(c, navy, 6.5, [s * 6, 5], [s * 20, -1 + s * 4 * sin(a)]);
    oval(c, "#9eaac9", s * 11, -17, 6.5, 7, 0, navy);
  }
  oval(c, "#9eaac9", 0, 9, 12, 12, 0, navy);
  oval(c, cream, 0, 9, 8, 9);
  oval(c, "#bdc8da", 0, -8, 17, 13, 0, navy, 2);
  for (const s of [-1, 1]) {
    oval(c, navy, s * 7, -8, 8, 5, 0.34 * s);
    oval(c, cream, s * 6, -8, 1.9, 2.3);
  }
  oval(c, cream, 0, -2, 7, 4);
  oval(c, navy, 0, -4, 3.4, 2.4);
  c.restore();
  at(c, 12 * sin(a), y, 0.14 * cos(a));
  for (const [color, w] of [
    [plum, 6],
    [pink, 3.3],
  ]) {
    line(c, color, w, [-32, 0], [-32, 11, 32, 11, 32, 0]);
    for (const s of [-1, 1])
      line(c, color, w, [32 * s, 0], [32 * s, -4, 22 * s, -6]);
  }
  oval(c, gold, 25 * cos(a), 7 * abs(sin(a)), 3);
  c.restore();
}

function fishbowl({ c, t }) {
  const x = 14 * sin(7 * t),
    a = sin(15 * t);
  shape(
    c,
    "#bdf3ff99",
    "#a4eaff",
    3,
    [-23, -20],
    [-19, -15],
    [-39, -2, -23, 22, -15, 23],
    [16, 23],
    [23, 22, 39, -2, 19, -15],
    [23, -20],
  );
  c.save();
  c.clip();
  fill(
    c,
    "#438ad5",
    [-30, -9],
    [-6, -4 + 6 * a, 1, -15 - 4 * a, 29, -7],
    [33, 24],
    [-34, 24],
  );
  fill(c, "#f4c477", [-25, 18], [3, 12, 24, 18], [23, 24], [-25, 24]);
  for (let j = 0; j < 3; j++)
    line(
      c,
      mint,
      3,
      [-18 + 4 * j, 17],
      [-15 + 2 * j, 11, -23 + 3 * j, 7, -17 + 4 * j, 2 + 3 * j],
    );
  for (let i = 0; i < 3; i++) {
    const q = (t * 1.7 + i / 3) % 1;
    oval(
      c,
      null,
      13 + 4 * sin(7 * q),
      14 - 22 * q,
      1.7 + q,
      1.7 + q,
      0,
      cyan,
      1.3,
    );
  }
  at(c, x, 3 + 2 * a, 0.15 * a, cos(7 * t) > 0 ? 1 : -1, 1);
  shape(
    c,
    orange,
    plum,
    1.8,
    [-5, 0],
    [-15, -6 + a * 2],
    [-13, 0],
    [-15, 6 + a * 2],
  );
  oval(c, "#ff8b37", 0, 0, 10, 6.9, 0, plum);
  oval(c, cream, -2, 0, 2.1, 5.8, 0.06);
  oval(c, navy, 5, -1, 1.8);
  c.restore();
  c.restore();
  line(c, "#ffffffda", 2.5, [-24, -4], [-27, 1, -24, 6]);
  box(c, "#bdeefa", -25, -23, 50, 5, 2, navy, 1.7);
  box(c, "#9bdaec", -19, 21, 38, 5, 2, navy);
}
function nesting({ c, t }) {
  const open = hold(t, 0.08, 0.47, 0.72, 0.98),
    x = -13 * open;
  function face(x, y, r, color) {
    at(c, x, y, 0, r);
    oval(c, "#ffdfa7", 0, 0, 14, 10, 0, plum, 1.8);
    fill(
      c,
      "#8e4c44",
      [-12, -4],
      [-6, -12, 7, -12, 12, -4],
      [4, -4, 1, -7],
      [-5, -2, -12, -4],
    );
    eyes(c, 0, 0, 5, peak(t, 0.6, 0.04));
    line(c, plum, 1.6, [-2, 4], [0, 6, 2, 4]);
    for (const s of [-1, 1]) oval(c, color, s * 9, 3, 2.3, 1.6);
    c.restore();
  }
  oval(c, "#722849", x, 4, 20, 5, 0, plum);
  at(c, x, 6 - 12 * open, 0.08 * sin(13 * t), 0.58 + 0.42 * open);
  oval(c, mint, 0, 1, 14, 15, 0, navy);
  face(0, -2, 0.79, pink);
  c.restore();
  shape(
    c,
    red,
    plum,
    2,
    [x - 21, 4],
    [x - 24, 11, x - 20, 23, x - 13, 24],
    [x + 13, 24],
    [x + 21, 23, x + 23, 13, x + 21, 4],
  );
  line(c, gold, 3, [x - 20, 6], [x + 20, 6]);
  heart(c, x, 15, 6, cream);
  at(c, 26 * open, 4 - 4 * sin(PI * open), 0.35 * open);
  shape(
    c,
    "#ff607c",
    plum,
    2.2,
    [-21, 0],
    [-15, -6, -20, -28, 0, -28],
    [20, -28, 15, -6, 21, 0],
  );
  face(0, -14, 1, red);
  line(c, gold, 3, [-18, -2], [18, -2]);
  c.restore();
}

function breezyWindow({ c, t }) {
  const u = hold(t, 0.01, 0.39, 0.74, 0.98),
    x = -13 + 27 * t,
    y = -9 + 3 * cos(10 * t);
  box(c, "#6cb9f5", -27, -23, 54, 46, 3, navy, 2.5);
  puff(c, -12 + 8 * t, -7, 0.8);
  fill(
    c,
    mint,
    [-26, 14],
    [-14, 4, 6, 12],
    [16, 2, 26, 12],
    [26, 22],
    [-26, 22],
  );
  line(c, cream, 1.6, [x, y + 3], [x + 11, 7, -16, 1, -13, 21]);
  at(c, x, y, 0.32 * sin(11 * t));
  shape(c, red, plum, 1.7, [0, -10], [10, -2], [0, 13], [-10, -2]);
  fill(c, gold, [-9, -2], [0, 11], [0, -9], [9, -2]);
  c.restore();
  for (const s of [-1, 1]) {
    at(c, 27 * s, 0, 0, s * (1 - 1.6 * u) * -1, 1);
    box(c, "#c8704e", 0, -23, 27, 46, 2, plum);
    for (let i = -2; i <= 2; i++)
      box(c, "#ffc572", 4, 8 * i - 2, 19, 4, 1, plum, 1.3);
    c.restore();
  }
  box(c, "#ffd89a", -34, 21, 68, 5, 2, plum);
}
function hike({ c, t, fran }) {
  const progress = ramp(t, 0.01, 0.93),
    step = progress * turn * 2;
  const x = -18 + 37 * progress,
    y = 2 - 5 * progress - 2.5 * abs(sin(step));
  oval(c, gold, 24 - 7 * progress, -12, 10);
  gull(c, 1 - 23 * progress, -20 + 3 * cos(8 * t), 6, 18 * t);
  pine(c, -34 - 3 * progress, 14, 1.24);
  pine(c, 40 - 4 * progress, 11, 1.06, "#51c39c");
  fill(
    c,
    "#40907f",
    [-51, 16],
    [-26, 8, 19, 16, 50, 8],
    [43, 26, -37, 34, -51, 16],
  );
  fill(
    c,
    "#8be0a1",
    [-47, 16],
    [-22, 10, 23, 16, 46, 10],
    [20, 19, -38, 19, -47, 16],
  );
  oval(c, "#21575c", x, 22 - 5 * progress, 16, 3);
  at(c, x, y, 0.04 * sin(step));
  for (const s of [-1, 1]) {
    const foot = s * (5 + 4 * sin(step)),
      lift = 3 * max(0, s * cos(step));
    line(c, navy, 6, [s * 4, 11], [foot, 18 - lift]);
    box(c, orange, foot - 4, 16 - lift, 10, 5, 2, plum, 1.6);
  }
  box(c, orange, -19, -5, 14, 20, 4, plum);
  box(c, red, -22, -6, 17, 8, 4, plum);
  fran(0, -4, 0.91, 0.08 * cos(step), progress > 0.74 ? "laugh" : "smile");
  line(c, gold, 3, [-10, 3], [-8, 11]);
  const pole = 18 + 4 * cos(step);
  line(c, "#ffc689", 3, [pole - 2, -2], [pole + 2, 20 - 2 * max(0, sin(step))]);
  line(c, navy, 6, [9, 7], [pole, 3]);
  oval(c, "#ffbd87", pole, 3, 4, 4, 0, plum, 1.4);
  c.restore();
}

function waterline({ c, t, ink }) {
  const set = ramp(t, 0, 1);
  ink({ y: 0.031 * set });
  oval(c, "#ff985f", -6, -9 + 16 * set, 19);
  oval(c, "#ffdb7a", -6, -9 + 16 * set, 15);
  for (const s of [-1, 1]) {
    puff(c, s * 30 - 7 * t, -10 + s * 6, 0.84, "#ffc3b6");
    gull(c, 16 * s + 14 * t, -17 + 3 * sin(7 * t + s), 6, 16 * t + s, navy);
  }
  fill(c, "#5467b6", [-51, 4], [51, 4], [28, 23], [0, 27], [-28, 23]);
  line(c, "#fff4bc", 2.7, [-51, 4], [51, 4]);
  for (let i = 0; i < 5; i++) {
    const r = 15 - i * 2.5 + (2 + sin(i * 9 + t * 18)),
      x = -6 + 4 * sin(t * 13 + i * 4);
    line(c, i % 2 ? orange : gold, 2.5, [x - r, 8 + 4 * i], [x + r, 8 + 4 * i]);
    if (i < 3)
      line(c, "#97dbff", 2, [x + 24, 10 + 4 * i], [x + 35 - 2 * i, 10 + 4 * i]);
  }
}
function skylineRidge({ c, t }) {
  const pan = sin(t * 5),
    sail = sin(PI * ramp(t, 0, 0.92));
  oval(c, "#ffa360", 4 + 3 * pan, -1 - 4 * sail, 16);
  oval(c, "#ffe596", 4 + 3 * pan, -1 - 4 * sail, 12);
  for (const s of [-1, 1]) {
    at(c, 0, 0, 0, s, 1);
    fill(c, "#a391d1", [13, 1], [29, -12], [33, -9], [40, -16], [54, 1]);
    fill(c, "#ede3ff", [33, -9], [40, -16], [46, -9], [39, -11], [37, -8]);
    fill(c, "#5668ab", [8, 2], [21, -5], [24, -2], [36, -7], [53, 1]);
    c.restore();
  }
  fill(c, "#3e8c85", [-54, 1], [54, 1], [34, 24], [-34, 24]);
  fill(c, "#81ca82", [-52, 2], [-4, 2], [-24, 11], [-43, 14]);
  fill(c, "#81ca82", [52, 2], [4, 2], [31, 22], [44, 12]);
  fill(c, "#70618d", [-1, 1], [1, 1], [30, 25], [-30, 25]);
  for (let i = 0; i < 4; i++) {
    const z = (1.7 * t + i * 0.25) % 1,
      r = 2 + 20 * z * z,
      y = 2 + 21 * z * z;
    line(c, "#c79272", 1 + 2 * z, [-r, y], [r, y]);
  }
  for (const s of [-1, 1]) {
    line(c, "#ffefce", 2.3, [s, 2], [s * 19, 24]);
    pine(c, 36 * s, 17, 0.49 + 0.08 * s, "#334965");
  }
  line(c, "#ffcd8d", 2.8, [-53, 1], [53, 1]);
  puff(c, -18 + 9 * t, -17, 0.64, "#ffd3ae");
  for (const s of [-1, 1])
    gull(c, 19 * s + 8 * t, -20 + 2 * pan, 6, 16 * t + s, cream);
}

function globe(c, t) {
  oval(c, "#427cc9", 0, 0, 24.5, 24.5, 0, navy, 2.1);
  oval(c, "#67c8ee", -1, -1, 23.5, 23.5);
  c.save();
  c.clip();
  at(c, 5 - 10 * t, 0);
  fill(
    c,
    "#81de78",
    [-25, -11],
    [-16, -20],
    [-5, -18],
    [-1, -14],
    [-6, -8],
    [-12, -5],
    [-12, 0],
    [-3, 3],
    [-2, 8],
    [-7, 16],
    [-11, 17],
    [-12, 10],
    [-17, 6],
    [-15, 1],
    [-19, -2],
  );
  fill(
    c,
    "#9de56f",
    [3, -10],
    [12, -18],
    [28, -15],
    [29, -5],
    [20, 1],
    [10, -4],
    [16, 1],
    [10, 11],
    [8, 13],
    [4, 4],
    [-1, 2],
    [1, -4],
    [7, -7],
  );
  oval(c, "#97e582", 22, 10, 6, 4, -0.35);
  c.restore();
  for (const s of [-1, 1])
    fill(
      c,
      "#eaffff",
      [-20, 18 * s],
      [-7, 14 * s],
      [0, 17 * s],
      [9, 15 * s],
      [18, 19 * s],
      [12, 28 * s],
      [-13, 28 * s],
    );
  line(c, "#fff7d980", 1.7, [-26, -2], [0, 4, 26, -2]);
  c.restore();
}
function poleStar({ c, t }) {
  for (let i = 0; i < 3; i++) {
    const y = -13 + 6 * i + 4 * sin(t * 7 + i * 0.6);
    line(
      c,
      [mint, cyan, violet][i],
      5 - i * 0.55,
      [-45, y + 10],
      [3 - 30 * t, y - 28, 8 + 24 * t, y + 25, 45, y - 3],
    );
  }
  fill(
    c,
    "#8cb4ec",
    [-49, 13],
    [-23, 3],
    [-4, 12],
    [16, 2],
    [49, 13],
    [28, 22],
    [-22, 22],
  );
  oval(c, "#edffff", 0, 20, 44, 5);
  for (const [x, k] of [
    [-32, 1.32],
    [-19, 0.85],
    [28, 0.94],
    [39, 1.19],
  ])
    pine(c, x, 19, k, "#3b6d95", true);
  at(c, 3, -12 + sin(9 * t), 0.11 * sin(8 * t));
  at(c, 0, 0, PI / 4);
  spark(c, 0, 0, 9 + 2 * sin(15 * t), gold);
  c.restore();
  spark(c, 0, 0, 12 + 3 * cos(12 * t), cream);
  c.restore();
}
function polarBear({ c, t, ink }) {
  const turn = ramp(t, 0.02, 0.4),
    lock = peak(t, 0.4, 0.11);
  const angle = -1.26 * (1 - turn) + 0.17 * lock - 0.08 * peak(t, 0.54, 0.09);
  ink({ y: -0.043 * lock });
  at(c, -26, 4);
  oval(c, gold, 0, 0, 24, 24, 0, plum, 2.5);
  oval(c, "#fff3ce", 0, 0, 19, 19, 0, navy, 2);
  for (let i = 0; i < 8; i++) {
    at(c, 0, 0, (i * PI) / 4);
    line(c, navy, 2, [0, -17], [0, i % 2 ? -15 : -13]);
    c.restore();
  }
  at(c, 0, 0, angle);
  shape(c, blue, navy, 1.4, [-5, 0], [5, 0], [0, 15]);
  const tip = -22 - 3 * lock - 1.2 * sin(15 * t);
  shape(
    c,
    red,
    plum,
    1.6,
    [-5, 0],
    [-5, -9],
    [-10, -9],
    [0, tip],
    [10, -9],
    [5, -9],
    [5, 0],
  );
  oval(c, navy, 0, 0, 4.5);
  oval(c, cream, 0, 0, 2.3);
  c.restore();
  c.restore();
  spark(c, -26, -26, 4 + 2 * lock, cream);
  for (const s of [-1, 1]) {
    const h = 2 * cos(10 * t + s);
    line(
      c,
      s < 0 ? mint : cyan,
      3.7,
      [5, -18 + 7 * s],
      [21, -26, 39, -16 + h, 53, -22 + h],
    );
  }
  oval(c, "#90dcff", 28, 21, 27, 6.4);
  oval(c, cream, 28, 18, 27, 5);
  at(c, 26, 4 + 0.9 * sin(t * 11), -0.16 + 0.12 * sin(t * 8));
  for (const s of [-1, 1]) {
    oval(c, cream, 13 * s, -9, 5.6, 5.6, 0, navy);
    oval(c, "#ed9da1", 13 * s, -9, 2.8);
  }
  oval(c, cream, 0, 0, 18, 13.8, 0, navy, 2.3);
  eyes(c, -3, -3, 7, peak(t, 0.68, 0.07));
  oval(c, "#efcfb3", -4, 5, 9, 5.5);
  oval(c, navy, -5, 2, 4.4, 3);
  c.restore();
  for (const s of [-1, 1])
    oval(c, cream, 27 + 13 * s, 16 + 1.8 * sin(11 * t + s), 6.3, 4.6, 0, navy);
}
function iceSlide({ c, t }) {
  const u = ramp(t, 0.06, 0.94),
    x = -29 + 57 * u,
    hop = peak(t, 0.46, 0.21);
  shape(
    c,
    "#96ddff",
    navy,
    2,
    [-53, 2],
    [-28, 12, -7, 3],
    [17, 15, 52, 12],
    [43, 23],
    [-34, 24],
  );
  line(c, cream, 4, [-52, 1], [-28, 11, -7, 3], [17, 15, 52, 12]);
  at(c, x, -2 + 9 * u - 8 * hop, 0.14 + 0.24 * sin(t * 9) * hop);
  for (const j of [-1, 1])
    oval(
      c,
      orange,
      -15,
      3 + j * 3,
      7,
      3,
      0.18 * j + 0.3 * sin(22 * t),
      plum,
      1.7,
    );
  oval(c, navy, -2, 0, 18, 11);
  oval(c, cream, 0, 4, 15, 7);
  oval(c, navy, 10, -7, 11, 11);
  oval(c, cream, 14, -6, 7, 7);
  oval(c, navy, 16, -8, 1.7, 2.4);
  shape(c, orange, plum, 1.5, [19, -7], [26, -4], [18, -2]);
  line(c, red, 4, [4, -13], [7, -3]);
  line(c, pink, 4, [5, -12], [-7, -14 + 3 * sin(17 * t), -13, -11]);
  oval(c, "#3b527a", -6, -2, 11, 5, 0.3 * sin(14 * t), navy);
  c.restore();
  for (let i = 0; i < 5; i++) {
    const q = (t * 2.4 + i / 5) % 1;
    oval(
      c,
      "#e5faff",
      max(-52, x - 18 - 21 * q),
      6 + 8 * u - 16 * sin(PI * q),
      3 * sin(PI * q),
    );
  }
}
function flySouth({ c, t, ink }) {
  const dive = ramp(t, 0.03, 0.45),
    touch = peak(t, 0.46, 0.11),
    nod = peak(t, 0.71, 0.12);
  ink({ y: 0.043 * touch });
  at(c, -14, -2);
  globe(c, t);
  c.restore();
  const y = 7 + 18 * dive - 3 * peak(t, 0.6, 0.11) + 2 * nod;
  const shaft = [
    [-31, -24],
    [-51, -19, -49, y - 15, -43, y - 9],
  ];
  line(c, plum, 11.5, ...shaft);
  line(c, "#ff5b54", 7, ...shaft);
  shape(c, "#ff5b54", plum, 2.2, [-34, y - 16], [-29, y + 2], [-49, y - 4]);
  line(c, "#ff5b54", 7, [-43, y - 10], [-38, y - 6]);
  oval(c, gold, -15, 20, 5 + touch, 4.5 + touch, 0, plum, 1.8);
  if (dive > 0.8) ripples(c, -15, 20, t, cream, 12, 8);
  shape(c, "#8fdaff", navy, 2, [8, 17], [51, 17], [45, 26], [16, 26]);
  oval(c, cream, 29, 17, 22, 4);
  const step = sin(18 * t);
  at(c, 36 - 9 * dive, -1 - 1.5 * abs(step), -0.09 + 0.14 * step);
  for (const s of [-1, 1]) {
    oval(c, orange, 6 * s, 17 + step * s, 6.4, 3.3, -0.17 * s, plum, 1.4);
    oval(
      c,
      "#495785",
      s * 13,
      4,
      4.5,
      10,
      -s * (0.49 + 0.32 * sin(11 * t)),
      navy,
      1.8,
    );
  }
  oval(c, navy, 0, -1, 14, 19);
  oval(c, cream, -1, 5, 10, 10.5);
  for (const s of [-1, 1]) oval(c, cream, -3 + 5 * s, -6, 6.2, 7);
  eyes(c, -4, -7, 5, peak(t, 0.61, 0.08));
  fill(c, orange, [-11, -3], [-1, -3], [-6, 1]);
  c.restore();
}
function bearing(c, t, side) {
  const lock = ramp(t, 0.04, 0.44),
    wobble = 0.35 * peak(t, 0.43, 0.1) - 0.21 * peak(t, 0.57, 0.088);
  at(c, -35 * side, 4 + 1.3 * sin(9 * t));
  oval(c, null, 0, -19, 4.7, 4.7, 0, gold, 3);
  oval(c, gold, 0, 0, 19, 19, 0, plum, 2.1);
  oval(c, "#fdf2d2", 0, 0, 15.5, 15.5, 0, plum, 1.6);
  for (let j = 0; j < 8; j++) {
    c.rotate(PI / 4);
    line(c, navy, 1.6, [0, -13.7], [0, -12]);
  }
  c.rotate(side * (-0.52 + 2.09 * lock + wobble));
  shape(c, blue, navy, 1.6, [-4, 0], [0, 12], [4, 0]);
  shape(c, red, plum, 1.7, [-4, 0], [0, -14], [4, 0]);
  oval(c, navy, 0, 0, 2.4);
  c.restore();
}
function tumbleweed({ c, t }) {
  const roll = ramp(t, 0, 1),
    x = 42 - 67 * roll;
  oval(c, "#da803c", -2, 21, 50, 6);
  oval(c, "#ffc65b", 28, -12, 12);
  at(c, -23, 19, 0.055 * sin(8 * t));
  for (const [stroke, w] of [
    [navy, 14],
    [green, 10],
    [mint, 3],
  ]) {
    line(c, stroke, w, [0, 0], [0, -32]);
    for (const s of [-1, 1])
      line(
        c,
        stroke,
        w,
        [0, -12],
        [17 * s, -10, 16 * s, -19],
        [16 * s, -21 + 5 * s],
      );
  }
  at(c, 0, -35, 0.14 * sin(t * 14));
  shape(
    c,
    "#d68447",
    plum,
    2,
    [-11, 0],
    [-10, -11, -6, -11],
    [2, -9],
    [7, -12, 9, -9],
    [12, 0],
  );
  line(c, plum, 3, [-10, -3], [10, -3]);
  shape(
    c,
    gold,
    plum,
    2,
    [-20, -3],
    [-7, 0, 5, 0, 20, -3],
    [16, 6, -16, 6, -20, -3],
  );
  c.restore();
  c.restore();
  at(c, x, 13 - 6 * abs(sin(12 * t)), -9 * roll);
  oval(c, "#d28543", 0, 0, 10, 10, 0, plum);
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 4);
    line(c, "#ffdc83", 2.2, [-9, -6], [4, -6, 11, 3, 7, 11]);
  }
  c.restore();
}
function mesas({ c, t }) {
  const dusk = ramp(t, 0.02, 0.97);
  at(c, -16, 2, 0, 0.76, 0.9);
  oval(c, "#fa7d55", 7 - 14 * dusk, -9 + 15 * dusk, 18);
  for (const i of [-1, 1]) {
    at(c, 0, 0, 0, i, 1);
    fill(
      c,
      "#ca5846",
      [14, 13],
      [23, -1],
      [25, -15],
      [38, -15],
      [41, -1],
      [52, 14],
    );
    fill(
      c,
      "#994367",
      [32, -15],
      [38, -15],
      [41, -1],
      [52, 14],
      [25, 14],
      [31, 2],
    );
    line(c, gold, 2, [25, -15], [38, -15]);
    c.restore();
  }
  fill(
    c,
    "#793852",
    [-52, 12],
    [-23, 7, 9, 13],
    [47, 8],
    [51, 17],
    [23, 24],
    [-29, 22],
  );
  fill(
    c,
    "#e27e48",
    [-8, 12],
    [-25, 20, 19, 13, 3, 24],
    [25, 24],
    [35, 14, -13, 16, 4, 12],
  );
  at(c, 34 - 64 * t, -12 + 4 * sin(6 * t), 0.1 * sin(7 * t));
  const f = 7 * sin(t * 13);
  for (const s of [-1, 1])
    fill(
      c,
      navy,
      [0, 0],
      [s * 9, -8 + f, s * 16, -4 + f],
      [s * 10, -3 + f, s * 4, 4],
      [0, 3],
    );
  oval(c, cream, -2, 1, 3.6, 2.6);
  c.restore();
  c.restore();
  bearing(c, t, -1);
}
function fuji({ c, t }) {
  const sun = ramp(t, 0.02, 0.7);
  oval(c, "#ff5565", 12, 1 - 15 * sun, 14);
  fill(c, "#4c71b4", [-44, 13], [-11, -7, -7, -14], [3, -14], [16, 4, 43, 13]);
  fill(c, "#91bdef", [-43, 13], [-7, -13], [-9, 0], [-17, 12]);
  fill(
    c,
    "#fff6e9",
    [-21, -2],
    [-7, -14],
    [3, -14],
    [14, -2],
    [5, -6],
    [0, -1],
    [-5, -7],
    [-9, -3],
    [-13, -6],
  );
  oval(c, "#69cde5", 1, 17, 46, 6);
  line(c, cream, 2, [-13, 18], [4 + 7 * sin(11 * t), 18]);
  at(c, -30, 17);
  for (let j = 0; j < 3; j++) {
    const r = 13 - 2 * j,
      y = -8 - 9 * j;
    box(c, red, -0.52 * r, y, r * 1.04, 8, 1, plum, 1.5);
    box(c, gold, -2, y + 2, 4, 6);
    shape(
      c,
      navy,
      plum,
      1.4,
      [-r, y],
      [0, y - 6],
      [r, y],
      [r - 2, y + 2],
      [-r + 2, y + 2],
    );
  }
  line(c, gold, 1.8, [0, -32], [0, -40]);
  c.restore();
  for (let j = 0; j < 4; j++) {
    const q = (t + 0.25 * j) % 1;
    oval(
      c,
      "#ffabc1",
      46 - 38 * q,
      -23 + 43 * q + 3 * sin(13 * q + j),
      3.5,
      1.9,
      8 * q + j,
    );
  }
}
function eastWind({ c, t, ink }) {
  const rise = ramp(t, 0.08, 0.7),
    rock = 0.07 * sin(t * 12);
  ink({ rotate: rock * 0.4 });
  at(c, 16, 1, 0, 0.76, 0.94);
  oval(c, "#ff8062", 26, 8 - 20 * rise, 15);
  puff(c, 33 + 5 * t, -1, 0.72, "#ffd49a");
  at(c, -16 + 18 * t, 11 + 1.8 * sin(12 * t), rock);
  shape(
    c,
    "#a85248",
    plum,
    2,
    [-33, -6],
    [-19, -1, 22, -1, 35, -9],
    [29, 7],
    [20, 11],
    [-24, 11],
  );
  line(c, gold, 2.4, [-29, 0], [4, 5, 29, -3]);
  for (const i of [0, 1]) {
    const billow =
      3 + 6 * ramp(t, 0.07 + 0.13 * i, 0.42 + 0.14 * i) + 1.5 * cos(12 * t + i);
    at(c, -14 + i * 25, -1, 0, i ? 0.74 : 1);
    line(c, "#a8754d", 2.6, [0, 3], [0, -35]);
    shape(
      c,
      i ? orange : red,
      plum,
      1.7,
      [-9, -6],
      [-4, -19, -8, -29, -9, -31],
      [2, -37, 11, -32, 13, -31],
      [11 + billow, -17, 13, -7],
      [1, -11, -9, -6],
    );
    for (let j = 0; j < 3; j++) {
      const y = -13 - 7 * j;
      line(c, "#ffce90", 1.9, [-6, y], [5, y - 2, 12 + billow * 0.4, y]);
    }
    c.restore();
  }
  c.restore();
  for (let i = 0; i < 4; i++) {
    const x = -36 + i * 24 + 4 * cos(12 * t + i);
    line(c, i % 2 ? cyan : blue, 3, [x - 12, 20], [x, 28, x + 12, 20]);
  }
  c.restore();
  bearing(c, t, 1);
}

function cableCrossing({ c, t, ink }) {
  const progress = ramp(t, 0, 1),
    x = -36 + 72 * progress,
    sag = 7 * (1 - (x / 51) ** 2);
  const tilt = 0.12 * sin(11 * t) * (0.64 + 0.36 * cos(turn * t));
  ink({ x: 0.03 * sin(turn * t), rotate: 0.24 * tilt });
  for (const s of [-1, 1]) {
    at(c, 0, 0, 0, s, 1);
    fill(c, "#586799", [13, 24], [42, -8], [54, 5], [54, 23]);
    fill(c, "#d4eeff", [32, 3], [42, -8], [53, 4], [46, 1], [42, 6], [39, 1]);
    pine(c, 42, 25, 0.61);
    c.restore();
  }
  line(c, "#99a9cb", 3, [-51, -22], [0, -8, 51, -22]);
  at(c, x, -22 + sag, tilt);
  oval(c, navy, 0, 0, 5, 5, 0, cream, 2);
  line(c, gold, 3, [0, 3], [0, 29]);
  const kick = 4 * sin(16 * t);
  line(c, navy, 6, [-7, 31], [4, 37], [13, 31 + kick]);
  line(c, blue, 6, [-5, 32], [3, 33], [11, 26 + kick]);
  line(c, cream, 4, [11, 26 + kick], [16, 28 + kick]);
  line(c, orange, 9, [-6, 21], [-8, 31]);
  line(c, pink, 4, [-10, 19], [-20, 24, -18, 17 + kick, -23, 20 + kick]);
  oval(c, "#ffcd92", -9, 13, 9, 9, 0, plum, 2);
  shape(
    c,
    gold,
    plum,
    2,
    [-19, 14],
    [-23, 0, -4, -3, 0, 8],
    [2, 10],
    [-16, 13],
  );
  line(c, cream, 2, [-15, 7], [-12, 4, -9, 5]);
  oval(c, navy, -4, 14, 1.65, 2);
  line(c, navy, 3.5, [-11, 29], [0, 30]);
  line(c, orange, 5, [-9, 24], [-2, 22], [1, 13]);
  oval(c, "#ffcd92", 1, 12, 3.5, 3.5, 0, plum, 1.5);
  c.restore();
}
function lilyLeap({ c, t, ink }) {
  const q = ramp(t, 0.12, 0.81),
    hop = sin(q * PI),
    crouch = peak(t, 0.18, 0.12) + peak(t, 0.81, 0.1);
  ink({ y: -0.068 * hop });
  for (const s of [-1, 1]) {
    const y = 16 + 3 * crouch * (s < 0 ? 1 - q : q);
    ripples(c, 31 * s, y + 1, t, cyan, 24);
    oval(c, "#7cda78", 30 * s, y, 19, 5.8, 0, navy, 1.7);
    fill(c, green, [30 * s, y], [45 * s, y - 3], [48 * s, y + 2]);
  }
  at(
    c,
    -30 + 60 * q,
    7 - 21 * hop + 3 * crouch,
    -0.3 * cos(PI * q) * hop,
    1 + 0.08 * crouch,
    1 - 0.22 * crouch,
  );
  for (const s of [-1, 1]) {
    const k = 10 + 9 * hop;
    line(
      c,
      navy,
      6.4,
      [7 * s, 4],
      [k * s, 7 - 4 * hop],
      [s * (k + 4), 8 - hop * 2],
    );
    line(
      c,
      "#67dd76",
      3.3,
      [7 * s, 4],
      [k * s, 7 - 4 * hop],
      [s * (k + 4), 8 - hop * 2],
    );
  }
  oval(c, "#6ee079", 0, 0, 14.6, 9.4, 0, navy);
  for (const s of [-1, 1]) {
    oval(c, "#79e579", 7 * s, -7, 6.9, 6.7, 0, navy);
    oval(c, cream, 7 * s, -7, 4.9);
    oval(c, navy, 7 * s + 1.4, -7, 2.2, 2.7);
    oval(c, pink, 10 * s, 2, 2.7, 1.5);
  }
  line(c, navy, 1.8, [-6, 2], [0, 6 + 3 * hop, 6, 2]);
  c.restore();
}

function dropAnchor({ c, t, ink }) {
  const fall = ramp(t, 0.05, 0.51),
    hit = peak(t, 0.55, 0.105);
  ink({ y: 0.054 * hit });
  oval(c, "#da9b65", 0, 21, 46, 6);
  oval(c, "#ffdf92", -3, 19, 42, 4);
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const x = 34 * s + i * 5;
      line(
        c,
        i % 2 ? green : mint,
        3.7,
        [x, 19],
        [x + 7 * sin(12 * t + s), 12, x + 2, 2 + i * 5],
      );
    }
  }
  const y = -8 + 11 * fall + 1.4 * hit;
  line(c, "#d6af89", 3.6, [-4, -27], [4, -27, 0, y - 13]);
  at(c, 0, y, 0.2 * sin(11 * t) * (1 - fall));
  for (const [stroke, w] of [
    [navy, 9],
    ["#a6c3e8", 4.8],
  ]) {
    oval(c, null, 0, -12, 5, 5, 0, stroke, w * 0.71);
    line(c, stroke, w, [0, -6], [0, 14]);
    line(c, stroke, w, [-12, -4], [12, -4]);
    line(c, stroke, w, [-19, 6], [-12, 21, 12, 21, 19, 6]);
  }
  for (const s of [-1, 1])
    shape(c, "#a6c3e8", navy, 2, [s * 11, 5], [s * 22, 0], [s * 23, 12]);
  c.restore();
  for (let i = -3; i <= 3; i++) {
    const u = ramp(t, 0.45, 0.83 + 0.03 * i);
    oval(
      c,
      "#ffe5a1",
      i * (4 + 7 * u),
      19 - (11 + 4 * cos(i)) * sin(PI * u),
      2.7 * sin(PI * u),
    );
  }
}
function marbleJar({ c, t, ink }) {
  const hit = peak(t, 0.39, 0.09) + peak(t, 0.63, 0.08);
  ink({ y: 0.046 * hit, scaleY: 1 - 0.06 * hit });
  oval(c, "#815870", -4, 25, 51, 4.2);
  at(c, -7, 0);
  shape(
    c,
    "#305276",
    cyan,
    2.5,
    [-27, -22],
    [27, -22],
    [27, -16],
    [35, -12, 35, -6],
    [35, 17],
    [35, 24, 27, 24],
    [-27, 24],
    [-35, 24, -35, 17],
    [-35, -6],
    [-35, -12, -27, -16],
  );
  oval(c, "#91d0ea", 0, 18, 33, 4);
  box(c, "#74b9df", -30, -26, 60, 6, 3, "#dbfaff", 2);
  line(c, "#e4ffff", 3, [-28, -8], [-30, -5, -30, 2]);
  line(c, cyan, 2, [28, -8], [30, -5, 30, -3]);
  for (const [j, color] of [mint, pink, gold].entries()) {
    const start = j * 0.23 - 0.14,
      d = ramp(t, start, start + 0.31);
    const rise = peak(t, start + 0.39, 0.081),
      roll = ramp(t, start + 0.25, start + 0.57);
    const x = (j - 1) * (16 + 3 * roll),
      y = -19 + 29 * d - 6 * rise;
    at(c, x, y, 0.75 * (j - 1) * roll);
    oval(c, color, 0, 0, 8.7, 8.7, 0, navy, 1.8);
    fill(c, "#fff7e799", [-8, 0], [3, -7, -3, 5, 8, 0], [0, 9, -1, -2, -8, 0]);
    oval(c, cream, -3, -4, 2.4, 1.6, -0.36);
    c.restore();
  }
  line(c, "#f3ffff", 3, [-28, 22], [28, 22]);
  c.restore();
  const press = peak(t, 0.43, 0.1) + peak(t, 0.72, 0.1),
    follow = ramp(t, 0.03, 0.42);
  at(c, 34 - 4 * press, -8 + 26 * follow, -0.09 + 0.09 * follow, 0.95);
  shape(
    c,
    "#ffbf89",
    plum,
    2,
    [23, -8],
    [17, -8],
    [10, -14, 8, -13, 6, -5],
    [-1, -5],
    [-8, -5, -8, 4, -1, 4],
    [8, 4],
    [9, 11, 11, 11, 20, 9],
    [23, 9],
  );
  line(c, "#d57963", 1.8, [8, 4], [15, 4]);
  box(c, violet, 19, -11, 8, 22, 2, navy, 1.8);
  c.restore();
  if (press > 0.1)
    for (const s of [-1, 1])
      line(c, gold, 2, [31, 18 + s * 7], [33 + press * 3, 18 + s * 10]);
}
function bathyscaphe({ c, t }) {
  const u = ramp(t, 0.04, 0.74),
    y = -6 + 16 * u,
    x = -21 + 10 * u;
  fill(
    c,
    "#28658cce",
    [-51, -19],
    [51, -19],
    [43, 14],
    [29, 26],
    [-35, 26],
    [-46, 16],
  );
  for (let j = -2; j <= 2; j++) {
    const x = 18 * j;
    fill(
      c,
      "#6ae8fb39",
      [x - 4, -19],
      [x + 3, -19],
      [x - 9 + 5 * sin(9 * t + j), 11 - 14 * u],
    );
    line(
      c,
      cyan,
      2.4,
      [x - 9, -19],
      [x, -14 + 3 * sin(14 * t + j), x + 9, -19],
    );
  }
  at(c, 20 + 14 * t, -19 + 0.6 * sin(14 * t), 0.08 * sin(9 * t), 0.91);
  shape(c, red, plum, 1.4, [-10, -4], [10, -4], [6, 2], [-6, 2]);
  fill(c, cream, [-5, -4], [0, -12], [0, -4]);
  fill(c, gold, [2, -4], [2, -11], [7, -4]);
  c.restore();
  for (let j = 0; j < 5; j++) {
    const q = (t * 1.4 + j * 0.2) % 1;
    oval(
      c,
      null,
      -44 + 5 * sin(6 * q + j),
      20 - 41 * q,
      1 + 2 * q,
      1 + 2 * q,
      0,
      cyan,
      1.8,
    );
  }
  at(c, x, y, 0.09 * cos(t * 11), 0.9);
  fill(c, "#85efeb54", [17, -4], [56, -15], [56, 15], [17, 3]);
  line(c, navy, 7, [-5, -8], [-5, -16], [2, -16]);
  line(c, gold, 3.4, [-5, -8], [-5, -16], [2, -16]);
  line(c, "#b6d2de", 3, [-18, 0], [-26, 0]);
  oval(c, pink, -25, 0, 3, 4 + 6 * abs(cos(27 * t)), 0, navy);
  box(c, cream, 15, -5, 8, 10, 2, navy);
  oval(c, "#ffaf34", 0, 0, 21, 13.5, 0, navy, 2.5);
  oval(c, gold, -2, -3, 16, 9);
  box(c, navy, -15, -3, 6, 6, 1.5);
  oval(c, blue, 6, -1, 9, 9, 0, navy, 2.2);
  oval(c, cyan, 4, -3, 5.5);
  oval(c, cream, 2, -5, 2);
  c.restore();
  at(c, 32 + 3 * sin(8 * t), 7 + 4 * cos(8 * t), 0.2 * sin(11 * t), 0.89);
  for (let i = -1; i <= 1; i++)
    line(
      c,
      "#c8a8ff",
      3,
      [i * 6, 3],
      [i * 8 + 5 * sin(17 * t + i), 11, i * 6 - 2, 14],
    );
  shape(
    c,
    "#c282ee",
    navy,
    2,
    [-11, 4],
    [-12, -4, -5, -10, 0, -16],
    [9, -9, 12, -2, 11, 4],
  );
  eyes(c, 0, -1, 5, peak(t, 0.46, 0.05));
  oval(c, "#fce1ff", -3, -8, 3, 1.7, -0.68);
  c.restore();
}
function wishingWell({ c, t, ink }) {
  const drop = ramp(t, 0.06, 0.75);
  const y = -17 + 33 * drop;
  ink({ y: 0.045 * drop });
  oval(c, "#2e335c", 0, 0, 40, 26, 0, "#b5a1bc", 3);
  for (let j = 0; j < 3; j++) {
    const r = 33 - j * 7;
    oval(
      c,
      null,
      0,
      j * 3,
      r,
      r * 0.57,
      0,
      ["#9088b0", "#626697", "#454b78"][j],
      3,
    );
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * turn) / 12;
    line(
      c,
      "#564766",
      2,
      [39 * cos(a), 25 * sin(a)],
      [34 * cos(a), 19 * sin(a)],
    );
  }
  oval(c, "#4fadd2", 0, 10, 15, 7);
  if (drop > 0.66) ripples(c, 0, 10, t - 0.4, cyan, 17);
  if (drop < 0.91) {
    const k = 1 - 0.65 * drop;
    at(c, 7 * sin(PI * drop), y, 0.31 * sin(18 * t), k);
    const r = 3 + 8 * abs(cos(17 * t));
    oval(c, gold, 0, 0, r, 10, 0, "#8c5052", 2.3);
    oval(c, "#ffab36", 0, 0, r * 0.72, 7);
    spark(c, 0, 0, r * 0.68, cream);
    c.restore();
  }
  for (let i = -2; i <= 2; i++) {
    const v = ramp(t, 0.57, 0.94);
    oval(
      c,
      cyan,
      i * (2 + 5 * v),
      9 - (14 + 4 * cos(i)) * sin(PI * v),
      2.8 * sin(PI * v),
    );
  }
}

function windsock({ c, t, ink }) {
  const gust = hold(t, 0.03, 0.37, 0.68, 0.97),
    wave = sin(14 * t);
  ink({ x: 0.033 * gust, rotate: 0.019 * wave });
  oval(c, "#458b70", -34, 23, 17, 4);
  box(c, "#a5bcce", -37, -19, 6, 43, 2, navy, 2);
  oval(c, gold, -34, -20, 5, 5, 0, plum);
  const top = [],
    bottom = [];
  for (let j = 0; j <= 6; j++) {
    const p = j / 6,
      x = -21 + (54 + 13 * gust) * p;
    const y = -8 + p * ((1 - gust) * 21 + 6 * sin(t * 13 - p * 4));
    const h = 13 - 7 * p;
    top.push([x, y - h]);
    bottom.push([x, y + h]);
  }
  for (const [x, y] of [top[0], bottom[0]])
    line(c, cream, 1.9, [-34, -13], [x, y]);
  for (let j = 0; j < 6; j++)
    shape(
      c,
      j % 2 ? cream : orange,
      plum,
      1.4,
      top[j],
      top[j + 1],
      bottom[j + 1],
      bottom[j],
    );
  oval(c, plum, -21, -8, 5, 13, 0, cream, 2.5);
  for (const s of [-1, 1]) {
    const q = (2 * t + 0.32 * s + 1) % 1;
    c.save();
    c.globalAlpha *= sin(PI * q);
    const x = 27 * q - 5,
      y = s < 0 ? -24 : 17;
    line(
      c,
      cyan,
      2.5,
      [x, y],
      [x + 19, y],
      [x + 25, y + s * 4, x + 20, y + s * 6],
    );
    c.restore();
  }
}
function pocketCompass({ c, t, ink }) {
  const lock = ramp(t, 0.05, 0.45),
    sway = sin(15 * t),
    dial = 0.14 * sway;
  const needle =
    -1.84 +
    2.61 * lock +
    0.33 * peak(t, 0.43, 0.09) -
    0.21 * peak(t, 0.58, 0.1) +
    0.07 * peak(t, 0.72, 0.12);
  ink({ rotate: 0.028 * sway });
  line(
    c,
    "#7b413f",
    6,
    [-20, -12],
    [-34, -25, -56, -9, -47, 9],
    [-42, 19, -33 + 6 * sway, 9, -31, 20],
  );
  line(
    c,
    "#fa9560",
    3.5,
    [-20, -12],
    [-34, -25, -56, -9, -47, 9],
    [-42, 19, -33 + 6 * sway, 9, -31, 20],
  );
  at(c, 3, 1, dial);
  oval(c, null, -24, -14, 7, 7, 0, gold, 4.7);
  oval(c, "#cc7044", 0, 1, 26.5, 26, 0, plum, 2.5);
  oval(c, gold, 0, -1, 26, 26, 0, plum, 2.1);
  oval(c, "#fff1c9", 0, -1, 21.5, 21.5, 0, "#98584d", 2.3);
  at(c, 0, -1);
  for (let i = 0; i < 16; i++) {
    c.rotate(PI / 8);
    if (i % 4 === 3) fill(c, navy, [-2.8, -14], [0, -20], [2.8, -14]);
    else line(c, "#a47860", 1.6, [0, -18], [0, -16]);
  }
  c.rotate(needle - dial);
  shape(c, blue, navy, 2, [-5, 0], [0, 18], [5, 0]);
  shape(c, red, plum, 2, [-5, 0], [0, -19], [5, 0]);
  fill(c, "#ffac88", [0, -15], [0, 0], [-4, 0]);
  oval(c, gold, 0, 0, 4.2, 4.2, 0, plum, 2.1);
  c.restore();
  line(c, "#fffff6", 2.7, [-23, -5], [-21, -17, -11, -21]);
  c.restore();
  const glow = peak(t, 0.52, 0.25);
  at(c, 40, -15, 0.18, 1 + 0.26 * glow);
  for (const a of [0, PI / 4]) {
    c.rotate(a);
    spark(c, 0, 0, a ? 5 : 9, a ? cream : gold);
  }
  c.restore();
}

export default [
  {
    id: "far",
    color: "#9ac9ff",
    duration: 2490,
    words: {
      es: ["lejos", "lejano", "lejana", "lejanía", "distante", "distancia"],
      ca: ["lluny", "llunyà", "llunyana", "llunyania", "distant", "distància"],
      en: ["far", "far away", "faraway", "distant", "distance", "miles away"],
      ja: [
        "遠い",
        "とおい",
        "遠く",
        "とおく",
        "遠ざかる",
        "とおざかる",
        "遥か",
        "はるか",
      ],
    },
    scenes: [stargazer, lastCarriage, islandLetter, binoculars],
  },
  {
    id: "near",
    color: "#ff9eae",
    duration: 2170,
    words: {
      es: ["cerca", "cerquita", "más cerca", "de cerca", "cercano", "cercana"],
      ca: [
        "a prop",
        "ben a prop",
        "més a prop",
        "de prop",
        "a la vora",
        "a prop teu",
        "a prop meu",
      ],
      en: [
        "near",
        "nearby",
        "nearer",
        "closer",
        "close to me",
        "close to you",
        "close to us",
        "close by",
      ],
      ja: [
        "近い",
        "近く",
        "ちかく",
        "近づく",
        "ちかづく",
        "近づいて",
        "ちかづいて",
        "そばまで",
        "近づいた",
        "ちかづいた",
      ],
    },
    scenes: [attraction, noseBump, closeUp],
  },
  {
    id: "place",
    color: "#62e6ba",
    duration: 2320,
    words: {
      es: ["lugar", "lugares", "sitio", "sitios", "paraje"],
      ca: ["lloc", "llocs", "indret", "indrets", "paratge"],
      en: ["place", "places", "someplace", "somewhere"],
      ja: ["場所", "ばしょ", "居場所", "いばしょ", "どこか", "何処か"],
    },
    scenes: [savedPin, cornerCafe, fairground, islandPin],
  },
  {
    id: "here",
    color: "#ffcb65",
    duration: 2130,
    words: {
      es: ["aquí", "acá", "por aquí", "aquí mismo", "aquí estoy"],
      ca: ["aquí", "ací", "per aquí", "aquí mateix", "soc aquí"],
      en: ["here", "right here", "over here", "here I am"],
      ja: ["ここ", "此処", "ここに", "ここで", "ここだよ", "ここにいる"],
    },
    scenes: [present, tapPoint, planted],
  },
  {
    id: "there",
    color: "#91efc0",
    duration: 2280,
    words: {
      es: ["allí", "ahí", "allá", "por ahí", "por allá"],
      ca: ["allà", "allí", "allà mateix", "per allà"],
      en: [
        "over there",
        "out there",
        "right there",
        "there you are",
        "there I was",
        "up there",
        "down there",
        "back there",
      ],
      ja: [
        "あそこ",
        "そこに",
        "そこで",
        "そこだよ",
        "あそこに",
        "そっち",
        "そこへ",
        "あそこへ",
      ],
    },
    scenes: [overThere, otherBank],
  },
  {
    id: "front",
    color: "#ffd074",
    duration: 2080,
    words: {
      es: [
        "delante",
        "al frente",
        "por delante",
        "frente a mí",
        "frente a ti",
        "delante de mí",
        "delante de ti",
      ],
      ca: [
        "davant",
        "al davant",
        "per davant",
        "davant meu",
        "davant teu",
        "davant de mi",
        "davant de tu",
      ],
      en: [
        "in front",
        "up front",
        "in front of me",
        "in front of you",
        "out front",
        "at the front",
      ],
      ja: ["目の前", "めのまえ", "真ん前", "まんまえ", "前方", "ぜんぽう"],
    },
    scenes: [duckParade, headlights],
  },
  {
    id: "beside",
    color: "#ff8da7",
    duration: 2270,
    words: {
      es: [
        "a mi lado",
        "a tu lado",
        "a su lado",
        "al lado",
        "junto a mí",
        "junto a ti",
      ],
      ca: [
        "al meu costat",
        "al teu costat",
        "al seu costat",
        "al costat",
        "vora meu",
        "vora teu",
      ],
      en: ["beside", "by my side", "by your side", "next to me", "next to you"],
      ja: [
        "隣",
        "となり",
        "そばに",
        "側に",
        "傍に",
        "そばで",
        "隣に",
        "となりに",
        "君のそば",
        "きみのそば",
        "隣で",
        "となりで",
      ],
    },
    scenes: [forTwo, woollyPair, sitBeside],
  },
  {
    id: "between",
    color: "#ffba77",
    duration: 2280,
    words: {
      es: [
        "entre tú y yo",
        "entre los dos",
        "entre nosotros",
        "entre nosotras",
        "en medio",
        "en medio de",
        "entre las dos",
      ],
      ca: [
        "entre tu i jo",
        "entre tots dos",
        "entre nosaltres",
        "enmig",
        "entremig",
        "al mig",
        "entre els dos",
        "entre totes dues",
        "entre nosaltres dues",
      ],
      en: [
        "between",
        "in between",
        "between us",
        "between you and me",
        "in the middle",
      ],
      ja: [
        "間に",
        "あいだに",
        "二人の間",
        "ふたりのあいだ",
        "真ん中",
        "まんなか",
      ],
    },
    scenes: [jamSandwich, squeezeIn],
  },
  {
    id: "opposite",
    color: "#ff9f96",
    duration: 1990,
    words: {
      es: [
        "opuesto",
        "opuesta",
        "opuestos",
        "enfrente",
        "frente a frente",
        "cara a cara",
        "opuestas",
      ],
      ca: [
        "oposat",
        "oposada",
        "oposats",
        "enfront",
        "cara a cara",
        "l’un davant de l’altre",
        "oposades",
      ],
      en: [
        "opposite",
        "opposites",
        "face to face",
        "facing each other",
        "opposite sides",
      ],
      ja: [
        "反対",
        "はんたい",
        "正反対",
        "せいはんたい",
        "向かい合う",
        "むかいあう",
      ],
    },
    scenes: [chess, hotAndCold],
  },
  {
    id: "beyond",
    color: "#b7a0ff",
    duration: 2490,
    words: {
      es: ["más allá", "mucho más allá", "más allá de", "más lejos"],
      ca: ["més enllà", "més enllà de", "molt més enllà", "més lluny"],
      en: [
        "beyond",
        "far beyond",
        "way beyond",
        "further than",
        "farther than",
      ],
      ja: [
        "その先",
        "そのさき",
        "向こうへ",
        "むこうへ",
        "彼方",
        "かなた",
        "その向こう",
        "そのむこう",
      ],
    },
    scenes: [starDoor, pastThePlanet],
  },
  {
    id: "around",
    color: "#ffd959",
    duration: 2400,
    words: {
      es: [
        "alrededor",
        "a mi alrededor",
        "a tu alrededor",
        "a su alrededor",
        "en torno a",
        "a nuestro alrededor",
      ],
      ca: [
        "al voltant",
        "al meu voltant",
        "al teu voltant",
        "al seu voltant",
        "al nostre voltant",
        "al vostre voltant",
      ],
      en: [
        "all around",
        "around me",
        "around you",
        "around us",
        "round and round",
        "going around",
      ],
      ja: [
        "周り",
        "まわり",
        "周りに",
        "まわりに",
        "ぐるぐる",
        "取り巻く",
        "とりまく",
      ],
    },
    scenes: [beeCircle, hulaHoop],
  },
  {
    id: "inside",
    color: "#9ddcfc",
    duration: 2350,
    words: {
      es: ["dentro", "adentro", "por dentro", "dentro de mí", "dentro de ti"],
      ca: ["dins", "a dins", "endins", "per dins", "dins meu", "dins teu"],
      en: ["inside", "inside me", "inside you", "deep inside", "on the inside"],
      ja: [
        "中に",
        "なかに",
        "中で",
        "内側",
        "うちがわ",
        "心の中",
        "こころのなか",
        "なかで",
      ],
    },
    scenes: [fishbowl, nesting],
  },
  {
    id: "outside",
    color: "#ffc479",
    duration: 2280,
    words: {
      es: [
        "afuera",
        "ahí fuera",
        "ahí afuera",
        "por fuera",
        "allá afuera",
        "hacia fuera",
      ],
      ca: ["a fora", "allà fora", "per fora", "cap a fora", "a l’exterior"],
      en: [
        "outside",
        "outdoors",
        "on the outside",
        "go outside",
        "step outside",
      ],
      ja: [
        "外に",
        "そとに",
        "外へ",
        "そとへ",
        "外で",
        "そとで",
        "外側",
        "そとがわ",
      ],
    },
    scenes: [breezyWindow, hike],
  },
  {
    id: "horizon",
    color: "#ffb18a",
    duration: 2560,
    words: {
      es: ["horizonte", "horizontes", "en el horizonte"],
      ca: ["horitzó", "horitzons", "a l’horitzó"],
      en: ["horizon", "horizons", "on the horizon"],
      ja: ["地平線", "ちへいせん", "水平線", "すいへいせん"],
    },
    scenes: [waterline, skylineRidge],
  },
  {
    id: "north",
    color: "#a6f6ff",
    duration: 2460,
    words: {
      es: ["norte", "al norte", "hacia el norte", "polo norte"],
      ca: ["nord", "al nord", "cap al nord", "pol nord"],
      en: ["north", "northern", "northward", "up north", "north pole"],
      ja: [
        "北",
        "北へ",
        "きたへ",
        "北の空",
        "きたのそら",
        "北極",
        "ほっきょく",
      ],
    },
    scenes: [poleStar, polarBear],
  },
  {
    id: "south",
    color: "#ffc677",
    duration: 2410,
    words: {
      es: ["sur", "al sur", "hacia el sur", "polo sur"],
      ca: ["sud", "al sud", "cap al sud", "pol sud"],
      en: ["south", "southern", "southward", "down south", "south pole"],
      ja: ["南", "みなみ", "南へ", "みなみへ", "南極", "なんきょく"],
    },
    scenes: [iceSlide, flySouth],
  },
  {
    id: "west",
    color: "#ffa45d",
    duration: 2480,
    words: {
      es: ["oeste", "al oeste", "hacia el oeste", "poniente", "occidente"],
      ca: ["oest", "a l’oest", "cap a l’oest", "ponent", "occident"],
      en: ["west", "western", "westward", "out west", "west coast"],
      ja: [
        "西",
        "西へ",
        "にしへ",
        "西の空",
        "にしのそら",
        "西の風",
        "にしのかぜ",
      ],
    },
    scenes: [tumbleweed, mesas],
  },
  {
    id: "east",
    color: "#ff808e",
    duration: 2370,
    words: {
      es: ["el este", "al este", "del este", "hacia el este", "oriente"],
      ca: ["l’est", "a l’est", "de l’est", "cap a l’est", "orient", "llevant"],
      en: ["east", "eastern", "eastward", "back east", "east coast"],
      ja: ["東", "ひがし", "東へ", "ひがしへ", "東の空", "ひがしのそら"],
    },
    scenes: [fuji, eastWind],
  },
  {
    id: "across",
    color: "#9aee8b",
    duration: 2240,
    words: {
      es: [
        "al otro lado",
        "del otro lado",
        "de lado a lado",
        "de orilla a orilla",
        "a la otra orilla",
      ],
      ca: [
        "a l’altra banda",
        "a l’altre costat",
        "de banda a banda",
        "de riba a riba",
        "a l’altra riba",
      ],
      en: [
        "across",
        "across from",
        "on the other side",
        "to the other side",
        "from side to side",
      ],
      ja: [
        "向こう側",
        "むこうがわ",
        "向こう岸",
        "むこうぎし",
        "対岸",
        "たいがん",
        "向こうに",
        "むこうに",
      ],
    },
    scenes: [cableCrossing, lilyLeap],
  },
  {
    id: "bottom",
    color: "#78d4fb",
    duration: 2120,
    words: {
      es: [
        "al fondo",
        "en el fondo",
        "hasta el fondo",
        "desde el fondo",
        "lo más bajo",
      ],
      ca: ["al fons", "en el fons", "fins al fons", "des del fons"],
      en: [
        "bottom",
        "at the bottom",
        "from the bottom",
        "to the bottom",
        "rock bottom",
      ],
      ja: [
        "底",
        "底に",
        "底から",
        "底まで",
        "どん底",
        "どんぞこ",
        "海底",
        "かいてい",
      ],
    },
    scenes: [dropAnchor, marbleJar],
  },
  {
    id: "deep",
    color: "#8eacff",
    duration: 2420,
    words: {
      es: [
        "profundo",
        "profunda",
        "profundos",
        "profundas",
        "profundidad",
        "profundamente",
      ],
      ca: [
        "profund",
        "profunda",
        "profunds",
        "profundes",
        "profunditat",
        "profundament",
      ],
      en: ["deep", "deeper", "deepest", "deeply", "depth", "depths"],
      ja: [
        "深い",
        "ふかい",
        "深く",
        "ふかく",
        "深み",
        "ふかみ",
        "深さ",
        "ふかさ",
      ],
    },
    scenes: [bathyscaphe, wishingWell],
  },
  {
    id: "direction",
    color: "#ffce59",
    duration: 2230,
    words: {
      es: ["dirección", "direcciones", "rumbo", "hacia dónde", "brújula"],
      ca: ["direcció", "direccions", "rumb", "cap on", "brúixola", "cap a on"],
      en: [
        "direction",
        "directions",
        "which way",
        "where to",
        "compass",
        "heading for",
      ],
      ja: [
        "方向",
        "ほうこう",
        "方角",
        "ほうがく",
        "どっちへ",
        "羅針盤",
        "らしんばん",
        "コンパス",
        "どちらへ",
        "どこへ向かう",
      ],
    },
    scenes: [windsock, pocketCompass],
  },
];

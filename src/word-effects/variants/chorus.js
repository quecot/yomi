const { sin, cos, PI, min, max, abs } = Math;
const tau = PI * 2;
const navy = "#263255",
  plum = "#5f2f47",
  cream = "#fff3d6",
  honey = "#ffd360";
const pink = "#ff6f8b",
  red = "#f34d62",
  mint = "#6fe7bf",
  ice = "#9aeeff";
const step = (t, a, b) => {
  const u = max(0, min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, a, w) => 1 - step(abs(t - a), 0, w);
function at(c, x, y, a = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(sx, sy);
}
function paint(c, color, edge, w) {
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
function form(c, color, edge, w, [x, y], ...parts) {
  c.beginPath();
  c.moveTo(x, y);
  for (const p of parts) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (color) c.closePath();
  paint(c, color, edge, w);
}
function line(c, color, w, ...p) {
  form(c, null, color, w, ...p);
}
function dot(c, color, x, y, r, h = r, a = 0, edge, w = 2) {
  c.beginPath();
  c.ellipse(x, y, r, h, a, 0, tau);
  paint(c, color, edge, w);
}
function bar(c, color, x, y, w, h, r, edge, width = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, color, edge, width);
}
function gleam(c, x, y, r, color) {
  form(
    c,
    color,
    null,
    0,
    [x, y - r],
    [x + 0.16 * r, y - 0.11 * r, x + 0.78 * r, y],
    [x + 0.16 * r, y + 0.11 * r, x, y + r],
    [x - 0.16 * r, y + 0.11 * r, x - 0.78 * r, y],
    [x - 0.16 * r, y - 0.11 * r, x, y - r],
  );
}

function emptySwing({ c, t, ink }) {
  const sigh = step(t, 0.24, 0.62);
  const seat = (side, angle) => {
    const x = 19 * side;
    for (const s of [-1, 1]) {
      line(
        c,
        "#93b4d2",
        2.3,
        [x + 10 * s, -22],
        [
          x + 11 * s * cos(angle) - 36 * sin(angle),
          -22 + 11 * s * sin(angle) + 36 * cos(angle),
        ],
      );
      dot(c, honey, x + s * 10, -22, 2.7, 2.7, 0, navy, 1.4);
    }
    at(c, x, -22, angle);
    bar(c, side > 0 ? "#d4906a" : pink, -14, 34, 28, 5.5, 2, navy, 1.9);
  };
  const occupied = 0.102 * sin(8 * t),
    empty = 0.39 * cos(12 * t) * (1 - 0.56 * t);
  ink({ y: 0.034 * sigh, rotate: 0.023 * empty });
  dot(c, "#6f9eca66", 0, 24, 47, 3.5);
  for (const s of [-1, 1]) {
    line(c, navy, 7, [39 * s, -22], [49 * s, 22]);
    line(c, "#7799cd", 3.5, [39 * s, -22], [49 * s, 22]);
    bar(c, "#80bde2", s * 48 - 5, 19, 10, 5, 2, navy, 1.6);
  }
  line(c, navy, 7.2, [-43, -23], [43, -23]);
  line(c, "#9dcbef", 3.5, [-43, -24], [43, -24]);
  seat(1, empty);
  c.restore();
  seat(-1, occupied);
  at(c, 0, 27, 0.095 * sigh);
  dot(c, "#8176c0", 0, 0, 10.4, 8.8, 0, navy, 1.9);
  for (const s of [-1, 1]) {
    dot(c, "#b0acfa", s * 6, 10, 4.9, 4.1, 0.25 * s, navy, 1.7);
    dot(c, navy, s * 6, 10, 1.2, 1.7);
    dot(c, ice, s * 8, -17 + 3 * sigh, 4, 5, s * 0.44, navy, 1.8);
  }
  at(c, 1, -10 + 3 * sigh, 0.18 * sigh);
  dot(c, "#adabf0", 0, 0, 13, 10.3, 0, navy, 2.1);
  for (const s of [-1, 1]) {
    dot(c, navy, 2 + s * 5, 1, 1.75, 2.3 - 1.8 * pulse(t, 0.38, 0.053));
    line(c, navy, 1.6, [2 + s * 3, -3], [2 + s * 7, -1]);
  }
  line(c, navy, 1.7, [0, 6], [2, 3, 4, 6]);
  const tear = step(t, 0.47, 0.86);
  dot(c, ice, 8, 4 + 9 * tear, 1.9 * sin(PI * tear), 3 * sin(PI * tear));
  c.restore();
  c.restore();
  c.restore();
  const flight = step(t, 0.09, 0.94);
  at(c, 48 - 47 * flight, -12 + 30 * flight + 4 * sin(8 * flight), 7 * flight);
  form(c, "#ffab58", plum, 1.3, [-6, 0], [0, -8, 6, 0], [0, 7, -6, 0]);
  line(c, "#af583e", 1.1, [-7, 0], [3, 0]);
  c.restore();
}

function hairpin({ c, t, ink }) {
  const radius = 15.5,
    straight = 60,
    arc = PI * radius;
  const length = straight * 2 + arc;
  function route(d) {
    if (d < straight) return [-41 + d, -radius, 0];
    if (d > straight + arc) return [19 - (d - straight - arc), radius, PI];
    const a = (d - straight) / radius;
    return [19 + radius * sin(a), -radius * cos(a), a];
  }
  const progress = 0.036 + 0.928 * (0.46 * t + 0.54 * step(t, 0, 1));
  const [x, y, angle] = route(progress * length);
  ink({ rotate: 0.037 * sin(angle), x: 0.041 * cos(angle) });
  bar(c, "#608c76", -49, -24, 95, 48, 21, navy, 1.8);
  const turns = Array.from({ length: 35 }, (_, i) =>
    route((length * i) / 34).slice(0, 2),
  );
  line(c, cream, 19, ...turns);
  line(c, "#45495d", 15, ...turns);
  for (let i = 0; i < 13; i++) {
    const d = (length * (i + 0.5)) / 13;
    line(c, honey, 2.2, route(d - 3).slice(0, 2), route(d + 3).slice(0, 2));
  }
  for (const [px, py, r] of [
    [-34, 0, 5],
    [-22, 0, 6],
    [12, -1, 5.5],
    [42, -12, 6],
    [45, -1, 8],
  ]) {
    dot(c, "#287561", px, py, r, r, 0, navy, 1.5);
    dot(c, "#92e178", px - 1, py - 1.5, r * 0.72);
  }
  for (let i = 0; i < 4; i++) {
    const d = length * progress - 12 - 3 * i;
    if (d > 0) {
      const [px, py] = route(d);
      dot(c, "#fff5d49c", px, py, 1.8 - i * 0.3);
    }
  }
  at(c, x, y, angle);
  for (const s of [-1, 1]) {
    bar(c, navy, -8, 5.6 * s - 1.6, 5, 3.2, 1);
    bar(c, navy, 4, 5.6 * s - 1.6, 5, 3.2, 1);
  }
  bar(c, red, -12, -6.6, 24, 13.2, 4, plum, 1.9);
  form(c, ice, navy, 1.4, [3, -5], [7, -4], [7, 4], [3, 5]);
  bar(c, "#80d0eb", -8, -4.6, 3.5, 9.2, 1.2, navy, 1.4);
  line(c, "#ffab85", 1.7, [-3, -4], [2, -4]);
  for (const s of [-1, 1]) dot(c, cream, 10, s * 3.4, 1.5, 2);
  c.restore();
}

function bonVoyage({ c, t, fran, ink }) {
  const travel = step(t, 0.07, 0.96),
    wave = sin(23 * t),
    rise = sin(PI * travel);
  ink({ y: -0.042 * rise, rotate: 0.021 * wave });
  at(c, 41 - 7 * t, 6 + 6 * travel, 0, 0.74);
  form(
    c,
    "#b3eafa",
    null,
    0,
    [-13, 4],
    [-18, -1, -10, -6, -7, -3],
    [-5, -13, 7, -12, 7, -4],
    [16, -6, 18, 4, 11, 4],
  );
  c.restore();
  dot(c, "#3c9179", -29, 24, 27, 5);
  dot(c, "#95d878", -31, 22, 24, 4);
  at(c, -39, 11 + sin(10 * t), 0.04 * wave);
  bar(c, "#bb5690", -10, -2, 20, 15, 5, plum);
  dot(c, "#ffc092", 0, -6, 11.5, 11, 0, plum, 2);
  form(
    c,
    "#764252",
    plum,
    1.7,
    [8, -11],
    [-12, -27, -21, -6, -9, 1],
    [-7, -6],
    [-4, -3],
    [0, -9],
    [7, -8],
  );
  dot(c, navy, 6, -7, 1.9, 2.4);
  line(c, plum, 1.8, [4, -2], [6, 1, 9, -2]);
  dot(c, pink, 0, -3, 3, 1.7);
  at(c, 10, 6, 0.4 + 0.28 * wave);
  line(c, plum, 8, [0, 1], [5, -9]);
  line(c, pink, 4.8, [0, 1], [5, -9]);
  form(
    c,
    "#fbfff7",
    "#87a4cb",
    1.7,
    [4, -10],
    [-4, -17, 2, -22, 1, -30],
    [6, -27 + 3 * wave, 12, -30, 17, -26],
    [14, -21, 19, -18, 14, -15],
    [10, -17, 6, -14, 4, -10],
  );
  line(c, "#a7defb", 2.4, [8, -16], [10, -21, 8, -23]);
  dot(c, "#ffc092", 5, -10, 4.3, 4.8, 0, plum, 1.6);
  c.restore();
  c.restore();
  at(
    c,
    12 + 27 * travel,
    5 - 17 * travel,
    0.06 * sin(10 * t),
    0.96 + 0.022 * rise - 0.43 * travel,
  );
  for (const s of [-1, 1]) {
    line(c, "#eda56c", 2.2, [s * 14, -13], [s * 11, 14]);
  }
  fran(0, 2, 0.72, -0.09 * wave, t < 0.7 ? "wink" : "smile");
  at(c, -10, 6, -0.34 - 0.47 * wave, -1, 1);
  line(c, navy, 7, [0, 0], [6, -6]);
  line(c, "#8770df", 4, [0, 0], [6, -6]);
  dot(c, "#ffcfa4", 7, -10, 5.1, 6, 0, plum, 1.6);
  for (const i of [-1, 0, 1])
    line(c, "#ffcfa4", 2.5, [7 + i * 2, -12], [7 + 2.7 * i, -16 + abs(i)]);
  c.restore();
  form(c, "#e38a48", plum, 2.1, [-14, 11], [14, 11], [11, 24], [-11, 24]);
  line(c, honey, 3, [-14, 12], [14, 12]);
  for (let i = -1; i <= 1; i++)
    line(c, "#ffbe69", 2, [i * 7 - 2, 16], [i * 7 + 2, 21]);
  form(
    c,
    red,
    plum,
    2,
    [-16, -12],
    [-45, -25, -12, -33, 0, -33],
    [12, -33, 45, -25, 16, -12],
  );
  form(
    c,
    cream,
    null,
    0,
    [-12, -13],
    [-25, -26, -5, -32, 0, -32],
    [5, -32, 25, -26, 12, -13],
  );
  form(c, red, null, 0, [-4, -13], [-9, -23, 0, -32], [8, -23, 4, -13]);
  bar(c, honey, -17, -16, 34, 5, 2, plum, 1.6);
  c.restore();
}

function bloodhound({ c, t, ink }) {
  const reach =
    step(t, 0.03, 0.51) -
    0.36 * step(t, 0.54, 0.69) +
    0.8 * step(t, 0.69, 0.98);
  const lift = pulse(t, 0.635, 0.115) + 0.52 * pulse(t, 0.245, 0.094),
    sniff = 0.5 + 0.5 * cos(40 * t);
  const stride = sin(8 * PI * reach),
    x = -21 + 20 * reach;
  ink({ x: 0.05 * (reach - 0.5), y: -0.04 * lift });
  const orange = "#f49848",
    brown = "#a45241";
  for (let i = 0; i < 7; i++) {
    const px = 4 + i * 15 - 29 * reach;
    if (px < 4 || px > 55) continue;
    const py = 17 - 7 * (i % 2) - 0.008 * (px - 17) ** 2;
    c.save();
    c.globalAlpha *= step(px, 4, 18) * (1 - step(px, 49, 55));
    at(c, px, py, 1.47 - 0.018 * (px - 10), 1.25);
    dot(c, "#ee986a", 0, 1, 3.7, 3.2);
    for (const j of [-1, 0, 1])
      dot(c, "#ffd696", 3.2 * j, -4 + abs(j) * 1.6, 1.6);
    c.restore();
    c.restore();
  }
  at(c, x, -1 + 1.3 * abs(stride));
  at(c, -13, -3, 0.47 * sin(23 * t));
  line(c, plum, 9, [-1, 0], [-12, 1, -15, -9]);
  line(c, orange, 5.7, [-1, 0], [-12, 1, -15, -9]);
  line(c, cream, 5.2, [-13, -5], [-15, -10]);
  c.restore();
  for (const s of [-1, 1]) {
    const foot = s * (9 + stride * 5),
      y = 18 - 3 * Math.max(0, s * cos(8 * PI * reach));
    line(c, plum, 8, [s * 9, 4], [foot, y], [foot + 3, y]);
    line(c, orange, 4.4, [s * 9, 4], [foot, y], [foot + 3, y]);
  }
  dot(c, orange, -3, 0, 16, 10.6, 0, plum, 2);
  dot(c, brown, -8, -4, 6, 5);
  line(c, "#29bdb3", 5, [4, -9], [6, 6]);
  at(
    c,
    13,
    1 + 3 * sniff - 10 * lift,
    (0.45 + 0.32 * sniff) * (1 - lift) - 0.22 * lift,
  );
  dot(c, orange, 0, -3, 13, 13, 0, plum, 2.2);
  dot(c, cream, 9, 2, 11, 7, 0.04, plum, 1.8);
  dot(c, navy, 18, 0, 5.1 + sniff, 4);
  dot(c, cream, 17, -1, 1.5);
  dot(c, navy, 6, -6, 2.6, 3);
  dot(c, cream, 6.5, -7, 1);
  line(c, plum, 2.4, [4, -12], [9, -10]);
  at(c, -8, -10, 0.37 + 0.21 * stride + 0.83 * lift);
  form(
    c,
    brown,
    plum,
    2.1,
    [0, -1],
    [-6, -1, -13, 16, -5, 19],
    [8, 24, 11, 1, 0, -1],
  );
  line(c, "#db8450", 2.1, [-3, 5], [-6, 12, -3, 14]);
  c.restore();
  for (const s of [-1, 1]) {
    const d = 31 - 5 * sniff;
    line(c, ice, 2, [d + 2, 6 * s], [d - 1, 5 * s, d - 1, 2 * s]);
  }
  c.restore();
  c.restore();
}

function firstLight({ c, t, ink }) {
  const rise = step(t, 0.04, 0.57),
    petals = step(t, 0.14, 0.49);
  const turn = sin(8 * t),
    stretch = pulse(t, 0.53, 0.115);
  const x = 21 + 6 * rise,
    y = 7 - 18 * rise;
  ink({ y: -0.047 * rise, scale: 1 + 0.024 * stretch });
  at(c, x, y, t * 0.57, 0.68 + 0.32 * rise);
  for (let i = 0; i < 10; i++) {
    c.rotate(tau / 10);
    line(
      c,
      i % 2 ? honey : "#ff995a",
      2.7,
      [0, 13],
      [0, 15 + 1.5 * cos(16 * t)],
    );
  }
  dot(c, "#ff8d4e", 0, 0, 11.6);
  dot(c, honey, 0, -1, 10.3);
  dot(c, cream, -4, -5, 4, 1.9, -0.57);
  c.restore();
  form(
    c,
    "#4a9f88",
    null,
    0,
    [-47, 18],
    [-29, -1, -4, 11],
    [25, -3, 47, 15],
    [22, 23],
    [-22, 22],
  );
  form(
    c,
    "#95d77b",
    null,
    0,
    [-40, 19],
    [-16, 6, 12, 19],
    [37, 15],
    [24, 24],
    [-21, 24],
  );
  const headX = -17 + 5 * petals + 1.4 * turn,
    headY = 1 - 8 * petals;
  line(c, navy, 6.5, [-17, 22], [-24, 9, headX, headY]);
  line(c, "#4ec269", 3.5, [-17, 22], [-24, 9, headX, headY]);
  for (const s of [-1, 1]) {
    at(c, -18, 16, 0.16 * turn * s, s, 1);
    form(
      c,
      mint,
      navy,
      1.9,
      [0, 0],
      [6, -9, 15, -9, 22, -10],
      [20, 3, 9, 6, 0, 0],
    );
    line(c, "#2a9e7b", 1.9, [2, 0], [14, -5]);
    c.restore();
  }
  const dew = step(t, 0.49, 0.88);
  dot(
    c,
    ice,
    -35 - 2 * dew,
    4 + 17 * dew * dew,
    2.7 * (1 - dew),
    3.6 * (1 - dew),
  );
  at(
    c,
    headX,
    headY,
    0.1 * turn + 0.2 * petals,
    0.63 + 0.37 * petals + 0.06 * stretch,
  );
  for (let j = 0; j < 12; j++) {
    c.rotate(tau / 12);
    const r = 4 + 3 * petals;
    dot(
      c,
      j % 2 ? honey : "#ffa631",
      0,
      -8 - 4 * petals,
      4.7,
      r,
      0.16,
      plum,
      1.4,
    );
    line(c, "#fff6a8", 1.6, [0, -11], [0, -8 - r * 0.77]);
  }
  dot(c, "#8a463d", 0, 0, 9.5, 9.5, 0, plum, 2.2);
  for (let i = 0; i < 8; i++)
    dot(c, "#d28750", 5.6 * cos((tau * i) / 8), 5.6 * sin((tau * i) / 8), 1.3);
  dot(c, "#efaf5e", 0, 0, 2.3);
  c.restore();
}

function reef({ c, t, ink }) {
  const stroke = tau * 2.06 * t,
    drift = sin(stroke);
  const x = -13 + 25 * step(t, 0, 1),
    y = -0.7 + 3.3 * cos(stroke);
  ink({ rotate: 0.021 * drift, y: 0.024 * cos(stroke) });
  for (const s of [-1, 1]) {
    at(c, s * 40, 19, 0, s, 1);
    const sway = 2.4 * sin(9 * t + s);
    line(c, pink, 4.4, [0, 4], [sway, -13], [0, -20]);
    line(c, pink, 4.4, [sway, -7], [-9, -5, -9 + sway, -15]);
    line(c, "#ffac80", 4.1, [1, -2], [10, -2, 9 + sway, -12]);
    dot(c, "#388d9f", 0, 3, 13, 4.7);
    dot(c, "#52e3cd", 5, 0, 6, 3, 0.26);
    c.restore();
    for (let j = 0; j < 3; j++) {
      const u = (t * 1.29 + 0.33 * j + 0.19 * s + 1) % 1;
      const r = (2.1 + j * 0.57) * sin(u * PI);
      if (r > 0.5)
        dot(c, null, s * (40 + 5 * sin(u * 8)), 6 - 30 * u, r, r, 0, ice, 1.5);
    }
  }
  at(c, x, y, 0.08 * drift - 0.03);
  for (const s of [-1, 1]) {
    const lift = sin(stroke + 0.62 * s);
    at(c, 8, s * 5, s * (0.75 + 0.52 * lift), 0.79, s * 0.79);
    form(
      c,
      "#52c49d",
      navy,
      2.1,
      [-3, -2],
      [5, -5, 19, 5, 21, 10],
      [14, 12, -3, 10, -3, -2],
    );
    line(c, mint, 2, [5, 2], [13, 6]);
    c.restore();
    dot(
      c,
      "#79daa7",
      -17,
      s * 8,
      9,
      4.7,
      s * (-0.37 - 0.29 * drift),
      navy,
      1.7,
    );
  }
  at(c, 20, 0, 0.11 * sin(stroke + 0.4));
  dot(c, "#91df91", 4, 0, 10, 9, 0, navy, 2.1);
  dot(c, "#d3ef97", 8, 2, 4.3, 5.4);
  for (const s of [-1, 1]) dot(c, navy, 7, s * 4, 2.1, 1.8);
  c.restore();
  dot(c, "#f1ce72", -2, 0, 21, 14.6, 0, navy, 2.4);
  dot(c, "#2d916c", -2, 0, 18.6, 12.6);
  for (const s of [-1, 1]) {
    line(c, "#abe47e", 1.7, [s * 10 - 2, 0], [s * 17 - 2, 0]);
    for (const j of [-1, 1])
      line(c, "#abe47e", 1.7, [s * 6 - 2, j * 6], [s * 10 - 2, j * 10]);
  }
  form(
    c,
    "#65b96d",
    "#c9ee84",
    1.8,
    [-12, 0],
    [-8, -6],
    [4, -6],
    [8, 0],
    [4, 6],
    [-8, 6],
  );
  dot(c, "#abdb76", -5, -2, 4, 1.5, -0.38);
  c.restore();
}

function bearHug({ c, t, ink }) {
  const reach = step(t, 0.07, 0.42) - 0.52 * step(t, 0.76, 1);
  const squeeze = pulse(t, 0.46, 0.13) + 0.68 * pulse(t, 0.68, 0.11);
  const rock = sin(13 * t) * reach;
  ink({ scaleX: 1 - 0.045 * squeeze, rotate: 0.029 * rock });
  dot(c, "#ac7fbb56", 0, 24, 28, 3.8);
  at(c, -2, 0, 0.07 * rock);
  const fur = "#e59d62",
    creamFur = "#ffd29d";
  dot(c, fur, 0, 10, 19, 15, 0, plum, 2.4);
  dot(c, creamFur, 0, 10, 13, 12);
  for (const s of [-1, 1]) {
    dot(c, fur, 16 * s, 17, 8, 9, -0.23 * s, plum, 2.1);
    dot(c, creamFur, 17 * s, 18, 5, 5.4);
    dot(c, "#cd7f61", 17 * s, 20, 2.7, 2.3);
  }
  at(c, -3 * reach, -8 + 2 * squeeze, -0.13 * reach);
  for (const s of [-1, 1]) {
    dot(c, fur, s * 14, -10, 7.4, 7.4, 0, plum, 2);
    dot(c, "#ffab92", s * 14, -10, 4.2);
  }
  dot(c, fur, 0, 0, 18.7, 14.3, 0, plum, 2.3);
  for (const s of [-1, 1]) {
    if (reach > 0.72) line(c, plum, 2.3, [5 * s, -1], [8 * s, 2, 11 * s, -1]);
    else dot(c, navy, s * 8, -1, 2.2, 2.6);
    dot(c, pink, s * 13, 4, 3, 1.7);
  }
  dot(c, creamFur, 0, 5, 8, 6);
  dot(c, plum, 0, 3, 3.5, 2);
  line(c, plum, 1.5, [0, 4], [0, 7], [2, 8, 3, 7]);
  c.restore();
  at(
    c,
    18 - 13 * reach,
    14 - 4 * reach + 1.2 * squeeze,
    -0.23 + 0.42 * reach,
    0.84 + 0.12 * reach - 0.08 * squeeze,
  );
  for (const s of [-1, 1]) {
    const flop = 0.39 + 0.19 * s * rock + 0.22 * squeeze;
    dot(c, cream, 6 * s, -11, 3.9, 8.7, s * flop, plum, 1.8);
    dot(c, "#ffacbe", 6 * s, -11, 1.8, 5.8, s * flop);
  }
  dot(c, "#97dcf2", 0, 8, 9, 7, 0, navy);
  dot(c, cream, 0, -2, 11.5, 8.6, 0, plum, 1.9);
  for (const s of [-1, 1]) dot(c, navy, s * 5, -2, 1.6, 1.8);
  dot(c, pink, 0, 0.6, 2, 1.2);
  line(c, plum, 1.3, [-2, 2], [0, 3.4, 2, 2]);
  c.restore();
  for (const s of [-1, 1]) {
    const x = s * (21 - 14 * reach - 2 * squeeze) + 3,
      y = 11 + 2 * reach;
    const arm = [
      [s * 16, 6],
      [s * 22, 12, s * 18, 15, x, y],
    ];
    line(c, plum, 11.8, ...arm);
    line(c, fur, 8.3, ...arm);
    dot(c, creamFur, x, y, 3.3, 3);
  }
  c.restore();
  for (const s of [-1, 1]) {
    const r = step(t, 0.18 + 0.08 * s, 0.97);
    if (r > 0 && r < 1) {
      at(c, s * (27 + 11 * r), 7 - 26 * r, -0.18 * s, sin(PI * r));
      form(
        c,
        pink,
        plum,
        1.3,
        [0, 7],
        [-17, -4, -6, -11, 0, -5],
        [6, -11, 17, -4, 0, 7],
      );
      dot(c, "#ffc7d1", -4, -4, 1.8, 1.2, -0.48);
      c.restore();
    }
  }
}

export default {
  lonely: [emptySwing],
  road: [hairpin],
  goodbye: [bonVoyage],
  search: [bloodhound],
  sunrise: [firstLight],
  ocean: [reef],
  hug: [bearHug],
};

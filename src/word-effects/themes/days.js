const { sin, cos, abs, max, min, PI } = Math;
const turn = 2 * PI;
const D = "#302644",
  W = "#fff8df",
  Y = "#ffd154",
  R = "#fa526b",
  A = "#f28a3c",
  B = "#57c9ed",
  T = "#52e1ca",
  G = "#84d666",
  V = "#8b80ef",
  N = "#414176",
  S = "#ffbb84";
function e(t, a, b) {
  const u = max(0, min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, a, b, d) => e(t, a, b) - e(t, b, d);
const pulse = (t, m, r) => beat(t, m - r, m, m + r);
function g(c, x, y, r = 0, s = 1, h = s) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s, h);
}
function paint(c, f, d, w) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (d) {
    c.strokeStyle = d;
    c.lineWidth = w;
    c.stroke();
  }
}
function p(c, f, d, w, pt, ...segs) {
  c.beginPath();
  c.moveTo(...pt);
  for (const a of segs) {
    if (a.length === 2) c.lineTo(...a);
    else if (a.length === 4) c.quadraticCurveTo(...a);
    else c.bezierCurveTo(...a);
  }
  if (f) c.closePath();
  paint(c, f, d, w);
}
function l(c, d, w, ...pts) {
  p(c, null, d, w, ...pts);
}
function o(c, x, y, a, b, f, d = null, w = 2, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, turn);
  paint(c, f, d, w);
}
function box(c, x, y, w, h, r, f, d = D, b = 2.3) {
  p(
    c,
    f,
    d,
    b,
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
function arc(c, x, y, r, a, b, col, w) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  paint(c, null, col, w);
}
function glint(c, x, y, r, col = W) {
  if (r < 0.2) return;
  p(
    c,
    col,
    null,
    0,
    [x, y - r],
    [x + 0.13 * r, y - 0.12 * r, x + 0.78 * r, y],
    [x + 0.12 * r, y + 0.16 * r, x, y + r],
    [x - 0.12 * r, y + 0.16 * r, x - 0.78 * r, y],
    [x - 0.13 * r, y - 0.12 * r, x, y - r],
  );
}
function rays(c, x, y, n, r, len, color, w = 2.5, angle = 0) {
  for (let i = 0; i < n; i++) {
    const a = (turn * i) / n + angle;
    l(
      c,
      color,
      w,
      [x + cos(a) * r, y + sin(a) * r],
      [x + cos(a) * (r + len), y + sin(a) * (r + len)],
    );
  }
}
function heart(c, x, y, size, col = R, angle = 0) {
  g(c, x, y, angle, size / 10);
  p(
    c,
    col,
    D,
    1.8,
    [0, 10],
    [-20, -2, -7, -15, 0, -7],
    [7, -15, 20, -2, 0, 10],
  );
  l(c, "#ffdacf", 2, [-7, -3], [-6, -6, -4, -6]);
  c.restore();
}
function sun(c, x, y, r, t) {
  rays(c, x, y, 8, r * 0.79, r * 0.21, Y, max(1.8, r * 0.19), 0.84 * t);
  o(c, x, y, r * 0.64, r * 0.64, Y, "#dd6334", max(1.4, r * 0.12));
  o(c, x - 0.22 * r, y - 0.24 * r, r * 0.19, r * 0.11, W, null, 0, -0.55);
}
function moon(c, x, y, r, a = 0) {
  g(c, x, y, a, r / 10);
  p(
    c,
    Y,
    "#ab593d",
    1.5,
    [0, -10],
    [-5, -3, 1, 4, 10, 3],
    [5, 15, -11, 10, -10, -1],
    [-9, -7, -4, -10, 0, -10],
  );
  l(c, W, 1.8, [-6, -4], [-8, 0, -5, 4]);
  c.restore();
}
function cloud(c, x, y, size = 1, f = W) {
  g(c, x, y, 0, size);
  p(
    c,
    f,
    "#5e8db8",
    1.7,
    [-15, 5],
    [-22, 2, -17, -6, -11, -5],
    [-8, -15, 6, -12, 7, -5],
    [15, -9, 23, 4, 14, 5],
  );
  l(c, "#b1e7fc", 2, [-12, 2], [7, 2]);
  c.restore();
}
function leaf(c, x, y, r, s, col = G) {
  g(c, x, y, r, s);
  p(
    c,
    col,
    "#21555b",
    1.9,
    [0, 0],
    [1, -9, 10, -12, 20, -10],
    [18, 0, 10, 4, 0, 0],
  );
  l(c, "#e5f78e", 1.6, [3, -1], [7, -5, 13, -6]);
  c.restore();
}
function face(c, x, y, s = 1, blink = 0) {
  g(c, x, y, 0, s);
  for (const a of [-1, 1]) {
    if (blink > 0.74) l(c, D, 2.2, [a * 6 - 2, 0], [a * 6, -2, a * 6 + 2, 0]);
    else o(c, 6 * a, 0, 1.9, 2.55 - 1.8 * blink, D);
    o(c, 9 * a, 3, 2.8, 1.5, "#ff8a79");
  }
  l(c, D, 2, [-2.7, 3], [0, 6.5, 2.7, 3]);
  c.restore();
}
function wave(c, y, t, col, width = 3, span = 48) {
  for (let i = -2; i <= 2; i++) {
    const x = i * span * 0.4,
      h = 2 * sin(12 * t + 1.6 * i),
      r = span * 0.2;
    l(
      c,
      col,
      width,
      [x - r, y],
      [x - r * 0.4, y + h * 2, x + r * 0.4, y - h * 2, x + r, y],
    );
  }
}
function steam(c, x, y, t, s = 1, col = W) {
  for (let i = 0; i < 3; i++) {
    const u = (t * 1.6 + i * 0.33) % 1;
    g(c, x + (i - 1) * 8 * s, y - u * 11 * s, 0, s);
    c.globalAlpha *= sin(PI * u);
    l(c, col, 2.6, [0, 0], [6, -4, -4, -6, 1, -11]);
    c.restore();
  }
}
function burst(c, x, y, t, n = 10) {
  if (t <= 0 || t >= 1) return;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    const size = sin(PI * t) ** 0.56;
    g(
      c,
      x + s * t * (28 + 19 * abs(cos(i * 2))),
      y + 9 * t - (7 + (i % 4) * 6) * sin(PI * t),
      i + 8 * t,
      size,
    );
    box(c, -2, -4, 4, 8, 1, [R, Y, T, V][i % 4], null);
    c.restore();
  }
}
function planet(c, x, y, r, t) {
  g(c, x, y, 1.8 * t, r / 16);
  o(c, 0, 0, 16, 16, "#448ce4", D, 2.4);
  p(
    c,
    G,
    null,
    0,
    [-14, -6],
    [-9, -14, 0, -15],
    [1, -10, -5, -10, -3, -6],
    [1, -3, 2, -1, -3, 4],
    [-4, 9, -8, 8, -8, 1],
    [-13, 1, -14, -6],
  );
  p(
    c,
    "#9ae66e",
    null,
    0,
    [9, -11],
    [18, -2, 13, 7],
    [7, 7, 11, 1, 6, 0],
    [1, -1, 7, -8, 9, -11],
  );
  p(c, G, null, 0, [0, 13], [3, 7, 8, 12], [6, 15, -1, 16, -5, 14]);
  arc(c, 0, 0, 13, PI, PI * 1.33, "#bffaff", 2.5);
  c.restore();
}
function wheel(c, x, y, r, t) {
  o(c, x, y, r, r, N, D, 2.3);
  o(c, x, y, r * 0.62, r * 0.62, W);
  l(
    c,
    "#6992ac",
    2,
    [x - r * 0.48 * cos(t), y - r * 0.48 * sin(t)],
    [x + r * 0.48 * cos(t), y + r * 0.48 * sin(t)],
  );
  o(c, x, y, r * 0.22, r * 0.22, D);
}
function note(c, x, y, s, col, r = 0) {
  g(c, x, y, r, s);
  l(c, col, 3.5, [2, 1], [2, -11], [8, -8]);
  o(c, -1, 1, 5, 3.7, col, null, 0, -0.45);
  c.restore();
}

function dawn(c, x, y, r, t, amount) {
  const q = e(amount, 0.28, 0.7);
  g(c, x, y + 3 * sin(PI * q), -0.25 * (1 - q), r * 0.078);
  if (q > 0.06) rays(c, 0, 0, 8, 11, 3.4 * q, Y, 2.6, t);
  p(
    c,
    Y,
    "#ad503b",
    1.6,
    [0, -10],
    [-5 + 11 * q, -3 - 7 * q, 1 + 9 * q, 4 - 10 * q, 10, 3 - 3 * q],
    [5 + 5 * q, 15 - 2 * q, -11 + q, 10 + 3 * q, -10, -1 + q],
    [-9, -7, -4, -10, 0, -10],
  );
  l(c, W, 2.1, [-6, -4], [-8, -1, -6, 2]);
  c.restore();
}
function binder(c, y, w, clips) {
  box(c, -w / 2, y, w, 11, 3, R, D, 2.1);
  for (let i = 0; i < clips; i++) {
    const x = (w - 16) * (i / (clips - 1) - 0.5);
    o(c, x, y + 6, 3, 3, D);
    l(c, N, 4.6, [x, y + 5], [x, y - 5]);
    l(c, "#b7cef4", 2, [x - 0.6, y + 3], [x - 0.6, y - 4]);
  }
}
function clockFace(c, r, small, big) {
  g(c, 0, 0, 0, r / 20);
  o(c, 0, 0, 20, 20, W, N, 2.4);
  for (let i = 0; i < 12; i++) {
    const a = (turn * i) / 12;
    l(
      c,
      i ? N : R,
      i % 3 ? 1.85 : 2.7,
      [17 * sin(a), -17 * cos(a)],
      [(i % 3 ? 16 : 14) * sin(a), -(i % 3 ? 16 : 14) * cos(a)],
    );
  }
  l(c, D, 3.3, [9 * sin(small), -9 * cos(small)], [0, 0]);
  l(c, "#dd3f58", 2.6, [0, 0], [14 * sin(big), -14 * cos(big)]);
  o(c, 0, 0, 2.8, 2.8, D);
  c.restore();
}

function dateCard(c, x, y, n, s = 1, angle = 0, dim = false) {
  g(c, x, y, angle, s);
  const tone = dim ? "#51587d" : R;
  box(c, -15, -15, 30, 34, 4, dim ? "#404765" : "#d89665");
  box(c, -15, -17, 30, 33, 4, dim ? "#a8afd1" : W);
  box(c, -15, -17, 30, 9, 3, tone, null);
  for (const dx of [-9, 9]) l(c, N, 3.5, [dx, -19], [dx, -13]);
  const color = dim ? N : D;
  if (n === 6) {
    l(c, color, 3.1, [4, -4], [-5, -5, -5, 6]);
    o(c, 0, 6, 5, 4.4, null, color, 3.1);
  } else if (n === 7) {
    l(c, color, 3.4, [-5, -4], [5, -4], [-2, 10]);
  } else {
    o(c, 0, -0.7, 4.1, 3.4, null, color, 2.9);
    o(c, 0, 6.5, 5, 4, null, color, 2.9);
  }
  c.restore();
}
function turnDate(c, t, direction) {
  const q = e(t, 0.09, 0.48);
  g(c, 0, -17 + sin(t * 11) * 0.8, 0, direction, 1);
  const x = -16 + 31 * q,
    y = 1 - 9 * q * (1 - q) * 3;
  l(c, Y, 3.6, [-16, 1], [-16 + 15.5 * q, 1 - 13.5 * q, x, y]);
  g(c, x, y, Math.atan2(54 * q - 27, 31));
  p(c, Y, null, 0, [-5, -6], [7, 0], [-5, 6]);
  c.restore();
  c.restore();
}

export default [
  {
    id: "day",
    color: "#ffe273",
    duration: 2340,
    words: {
      es: ["día", "días", "de día", "luz del día", "todo el día"],
      ca: ["dia", "dies", "de dia", "llum del dia", "tot el dia"],
      en: ["day", "days", "daytime", "daylight", "all day"],
      ja: [
        "日",
        "日々",
        "ひび",
        "一日",
        "いちにち",
        "昼間",
        "ひるま",
        "昼",
        "ひる",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const spread = e(t, 0.03, 0.32),
          lift = beat(t, 0.1, 0.43, 0.9);
        sun(c, 29, -13, 12, t);
        cloud(c, -36 + 19 * t, -18, 0.51);
        g(c, 0, 18, 0, 0.42 + 0.58 * spread, 1);
        box(c, -44, -5, 88, 12, 3, R, D, 2);
        for (let i = 0; i < 8; i++)
          box(c, i * 10 - 40, -4 + (i % 2) * 5, 9, 5, 1, W, null);
        c.restore();
        g(c, -5, 14 - 5 * pulse(t, 0.26, 0.17), 0.045 * sin(8 * t));
        arc(c, 0, -7, 15, PI, turn, "#d87c45", 4);
        g(c, -9, -10 - 10 * lift, -0.56);
        box(c, -5, -12, 11, 26, 5, Y, D, 2);
        for (const y of [-7, -1, 5]) l(c, A, 2, [-3, y], [3, y - 3]);
        c.restore();
        o(c, 10, -10 - 8 * lift, 8, 8, R, D);
        leaf(c, 10, -14 - 8 * lift, -0.24, 0.46);
        p(c, "#c67442", D, 2.2, [-24, -12], [24, -12], [19, 5], [-19, 5]);
        for (const x of [-12, 0, 12]) l(c, "#faac65", 4, [x, -9], [x, 2]);
        box(c, -25, -15, 50, 6, 2, Y);
        c.restore();
      },
      ({ c, t, ink }) => {
        const blow = beat(t, 0.12, 0.32, 0.77),
          open = e(t, 0.19, 0.54) - e(t, 0.7, 1);
        ink({ scaleX: 1 + 0.045 * blow, y: -0.023 * open });
        g(c, 0, -3 * open, 0.12 * sin(8 * t), 0.88 + 0.08 * blow);
        rays(c, 0, 0, 12, 22, 5, Y, 3.2, 1.4 * t);
        o(c, 0, 0, 19, 19, Y, "#c85930", 2.5);
        for (const s of [-1, 1]) {
          o(c, s * 12, 4, 3 + 2 * blow, 2.6 + blow, "#ff8957");
          l(c, D, 2.7, [s * 10, -5], [s * 7, -8 * blow, s * 4, -5]);
        }
        if (blow > 0.1) o(c, 0, 5, 3, 4 * blow, D);
        else l(c, D, 2.4, [-4, 5], [0, 10, 4, 5]);
        c.restore();
        for (const s of [-1, 1]) {
          const x = s * (14 + 27 * open),
            y = 14 - 10 * open + s * 3 * sin(9 * t);
          cloud(c, x, y, 0.93 - 0.16 * open);
          if (open > 0.12)
            l(
              c,
              "#91eaff",
              2.6 * open,
              [s * 11, 9],
              [s * 24, 10, s * 24, 17],
              [s * 22, 21, s * 19, 18],
            );
        }
      },
      ({ c, t }) => {
        const q = beat(t, 0.03, 0.35, 0.99),
          x = 26 * (t - 0.5);
        box(c, -37, -24, 74, 49, 5, "#8de3ff", "#694059", 3);
        sun(c, 16, -12, 9, t);
        cloud(c, -9 + 14 * t, -11, 0.43);
        box(c, -35, 9, 70, 13, 2, "#3397cb", null);
        p(c, R, D, 1.9, [x - 13, 7], [x + 13, 7], [x + 8, 14], [x - 8, 14]);
        p(c, W, N, 1.7, [x - 1, -8], [x - 1, 6], [x - 12, 6]);
        p(c, Y, N, 1.6, [x + 2, -4], [x + 11, 6], [x + 2, 6]);
        wave(c, 16, t, "#95f5ff", 2, 31);
        for (const s of [-1, 1]) {
          g(c, 0, 0, 0, s, 1);
          const a = 1 + 21 * q;
          p(
            c,
            "#f87178",
            "#963752",
            2.3,
            [a, -24],
            [41, -24],
            [40, 20],
            [a + 2, 22],
            [a + 19, 5, a, -24],
          );
          l(c, "#ffb897", 2.6, [a + 5, -20], [a + 14, -5, a + 11, 2]);
          l(c, Y, 4, [min(34, a + 8), 6], [41, 5]);
          c.restore();
        }
        box(c, -44, 21, 88, 6, 3, "#f1af69");
      },
      ({ c, t }) => {
        const r = sin(t * 7 - 0.8),
          x = -8 + 7 * r;
        sun(c, -40 + 5 * r, -9 - 8 * sin(PI * t), 10, t);
        l(c, "#338c5b", 5, [-9, 24], [-8, 13, x, -5]);
        leaf(c, -7, 19, -0.06 + 0.18 * r, 1);
        g(c, -9, 18, -0.31, -0.86, 0.86);
        leaf(c, 0, 0, -0.11, 1);
        c.restore();
        g(c, x, -6, 0.15 * r);
        for (let i = 0; i < 10; i++) {
          const a = (turn * i) / 10;
          o(c, 13 * cos(a), 13 * sin(a), 7.7, 4.8, Y, "#d87935", 1.5, a);
        }
        o(c, 0, 0, 11, 11, "#9c4532", D, 2);
        for (let i = 0; i < 7; i++)
          o(
            c,
            6 * cos((i * turn) / 7),
            6 * sin((i * turn) / 7),
            1.65,
            1.65,
            "#ffb966",
          );
        c.restore();
        const approach = beat(t, 0.07, 0.51, 0.95);
        g(c, 38 - 22 * approach, -8 + 6 * sin(t * 13), -0.27 + 0.3 * r);
        for (const k of [-1, 1])
          o(
            c,
            k * 3,
            -6,
            4,
            4 + 3 * abs(sin(52 * t)),
            "#c2faff",
            N,
            1.4,
            k * 0.7,
          );
        o(c, 0, 0, 9, 6.6, Y, D, 2.4);
        l(c, D, 3.8, [2, -5], [2, 5]);
        o(c, -5, -1, 1.5, 1.5, D);
        c.restore();
      },
      ({ c, t }) => {
        const a = turn * t + 0.28;
        o(c, 0, 0, 40, 13, null, "#90cfff", 1.6, -0.17);
        const orbit = (s) => {
          const x = 38 * s * cos(a),
            y = 11 * s * sin(a) - x * 0.16;
          if (s > 0) sun(c, x, y, 11.4, t);
          else moon(c, x, y, 10, 0.4 * sin(a));
        };
        const front = sin(a) > 0 ? 1 : -1;
        orbit(-front);
        planet(c, 0, 0, 21, t);
        cloud(c, -11 + 24 * t, -8, 0.5);
        orbit(front);
      },
    ],
  },
  {
    id: "today",
    color: "#ffa666",
    duration: 2180,
    words: {
      es: ["hoy", "hoy mismo", "el día de hoy", "hoy en día", "solo por hoy"],
      ca: ["avui", "hui", "avui mateix", "el dia d’avui", "avui dia"],
      en: ["today", "today’s", "this day", "just for today"],
      ja: ["今日", "きょう", "本日", "ほんじつ", "今日こそ", "きょうこそ"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const rip = e(t, 0.05, 0.53),
          tug = pulse(t, 0.25, 0.14);
        ink({ y: 0.033 * tug });
        g(c, 6, -0.6, 0.09 * tug);
        box(c, -25, -19, 50, 45, 4, "#6d9bc4");
        box(c, -25, -20, 50, 42, 4, W);
        sun(c, 0, 5, 13 + 1.5 * tug, t);
        if (rip < 1) {
          g(c, -27 * rip, 1 + 5 * rip, -0.52 * rip, 1 - 0.48 * rip);
          c.globalAlpha *= 1 - e(rip, 0.65, 1);
          p(c, N, D, 2.2, [-24, -13], [24, -13], [23, 11], [12, 22], [-24, 21]);
          p(c, "#aeafec", D, 1.7, [12, 22], [12, 11], [23, 11]);
          moon(c, -4, 4, 11, -0.32);
          glint(c, 9, -4, 4);
          c.restore();
        }
        binder(c, -21, 50, 2);
        c.restore();
        for (const s of [-1, 1]) {
          const a = pulse(t, 0.54 + 0.06 * s, 0.21);
          if (a > 0.02)
            for (let i = -1; i <= 1; i++)
              l(
                c,
                Y,
                2.8,
                [6 + s * 31, 6 * i],
                [6 + s * (32 + 8 * a), i * (6 + 6 * a)],
              );
        }
      },
      ({ c, t, ink }) => {
        const lift = e(t, 0.08, 0.32),
          mark = e(t, 0.22, 0.58),
          settle = pulse(t, 0.36, 0.16);
        const y = 5 - 4 * lift - 2 * settle;
        ink({ y: -0.029 * settle });
        for (const s of [-1, 1]) {
          dateCard(
            c,
            s * (31 + 5 * lift),
            7,
            s < 0 ? 6 : 8,
            0.84 - 0.1 * lift,
            s * 0.12,
            true,
          );
          if (s < 0) l(c, "#6b608a", 2.3, [-42, 14], [-31, 5]);
        }
        dateCard(c, 0, y, 7, 1 + 0.19 * lift + 0.06 * settle);
        g(c, 0, y + 4, -0.22, 1.09, 0.95);
        const a = -1.3 + 6.65 * mark;
        arc(c, 0, 0, 12, -1.3, a, "#e74652", 2.7);
        c.restore();
        if (t < 0.7) {
          const out = e(t, 0.52, 0.7);
          g(
            c,
            13 * cos(a) + 16 * out,
            y + 4 + 11 * sin(a) - 9 * out,
            0.62,
            1 - out,
          );
          p(
            c,
            "#ffcf75",
            D,
            1.8,
            [0, 0],
            [-4, -7],
            [-4, -24],
            [4, -24],
            [4, -7],
          );
          box(c, -4, -26, 8, 6, 2, R, D, 1.5);
          l(c, W, 1.8, [-1, -18], [-1, -8]);
          l(c, D, 2.6, [0, 0], [0, -3]);
          c.restore();
        }
        glint(c, -26, -13, 6 * pulse(t, 0.36, 0.21), Y);
        glint(c, 23, -15, 7 * pulse(t, 0.66, 0.21), Y);
      },
      ({ c, t, fran }) => {
        const open = e(t, 0.07, 0.41),
          hello = beat(t, 0.28, 0.51, 0.92);
        g(c, -12, 0);
        box(c, -22, -25, 44, 51, 3, "#bd624c");
        box(c, -18, -21, 36, 44, 2, "#74d2f3");
        cloud(c, 4 - 7 * t, -10, 0.58);
        p(c, G, null, 0, [-17, 11], [-6, 4, 17, 12], [17, 21], [-17, 21]);
        box(c, -27, 22, 55, 5, 2, "#e6ac6d");
        g(c, -18, 0, -0.04 * open);
        const right = 36 - 49 * open;
        p(
          c,
          "#f0924a",
          D,
          2,
          [0, -21],
          [right, -20 - 5 * open],
          [right, 21 + 5 * open],
          [0, 21],
        );
        o(c, right * 0.79, 3, 2.9, 2.9, Y, D, 1.7);
        c.restore();
        c.restore();
        sun(c, 36, -6 - 7 * open, 10 + 4 * open, t);
        if (open > 0.4) {
          g(
            c,
            -9 + 11 * open,
            6 - 3 * hello,
            0.05 * sin(8 * t),
            0.87 * e(open, 0.4, 1),
          );
          fran(0, 0, 1, 0.12 * hello, hello > 0.35 ? "laugh" : "smile");
          const x = 24 - 4 * hello,
            y = 5 - 11 * hello;
          l(c, D, 9, [10, 13], [18, 12], [x, y]);
          l(c, "#8194dc", 5.6, [10, 13], [18, 12], [x, y]);
          o(c, x, y - 1, 4.8, 5.7, S, D, 1.9, -0.41 + 0.32 * sin(28 * t));
          c.restore();
        }
      },
      ({ c, t }) => {
        const q = beat(t, 0.02, 0.35, 1),
          s = 0.28 + 0.72 * q;
        g(c, 0, 0, -0.07 + 0.16 * (1 - q), s, 1);
        p(
          c,
          "#94b9cb",
          D,
          2.5,
          [-37, -15],
          [38, -15],
          [38, 18],
          [32, 22],
          [-32, 21],
        );
        p(
          c,
          "#fff3d4",
          D,
          2.4,
          [-36, -21],
          [0, -17, 35, -21],
          [32, 18],
          [0, 22, -36, 17],
        );
        box(c, -28, -11, 25, 23, 2, "#80d6ee", "#6980a3", 1.5);
        sun(c, -15, -3, 7.9, t);
        p(
          c,
          G,
          null,
          0,
          [-27, 10],
          [-23, 0, -15, 5],
          [-11, 2, -4, 2],
          [-4, 11],
        );
        box(c, 3, -13, 25, 6, 2, R, null);
        for (let i = 0; i < 3; i++)
          l(
            c,
            "#797184",
            2.9,
            [4, -2 + 7 * i],
            [27 - abs(i - 1) * 6, -2 + 7 * i],
          );
        c.restore();
        g(c, -36 * s, -1, 0.045);
        box(c, -6, -20, 12, 41, 4, "#c0d7d3");
        o(c, 0, -19, 5.9, 3.4, W, D, 1.8);
        o(c, 0, -19, 2.3, 1.3, N);
        c.restore();
      },
      ({ c, t }) => {
        const q = e(t, 0.13, 0.41),
          u = sin(16 * t);
        box(c, -22, 5, 44, 20, 4, "#47beae");
        box(c, -5, 5, 10, 19, 1, Y, null);
        g(c, -23 - 14 * q, 5, -0.49 * q - 0.04 * q * u);
        box(c, -2, -8, 50, 10, 3, "#98efb6");
        for (const s of [-1, 1])
          o(c, 22 + s * 6, -12, 8, 4, Y, "#a24747", 1.9, -s * 0.54);
        c.restore();
        g(c, 6, -7 + 14 * (1 - q) + 1.4 * u, 0.11 * u, 0.12 + 0.88 * q);
        rays(c, 0, 0, 10, 15, 4, Y, 2.8, t);
        o(c, 0, 0, 12.7, 12.7, Y, "#cd6432", 2);
        face(c, 0, 0, 0.82, pulse(t, 0.65, 0.05));
        c.restore();
        burst(c, 2, 4, (t - 0.21) / 0.62);
      },
    ],
  },
  {
    id: "tomorrow",
    color: "#86e7f7",
    duration: 2430,
    words: {
      es: [
        "mañana",
        "el mañana",
        "día de mañana",
        "al día siguiente",
        "hasta mañana",
      ],
      ca: ["demà", "el demà", "l’endemà", "endemà"],
      en: ["tomorrow", "tomorrow’s", "tomorrows", "the next day"],
      ja: ["明日", "あした", "あす", "明日へ", "あしたへ", "翌日", "よくじつ"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const flip = e(t, 0.12, 0.55),
          pop = pulse(t, 0.52, 0.14);
        ink({ y: -0.032 * pop });
        dateCard(c, -25, 6, 7, 1 - 0.2 * flip, -0.12, flip > 0.52);
        moon(c, -42, -11, 10, -0.14 - 0.4 * flip);
        turnDate(c, t, 1);
        g(
          c,
          26 - 24 * (1 - flip),
          5 + 6 * (1 - flip) - 2 * pop,
          0.08 + 0.19 * (1 - flip),
          0.58 + 0.51 * flip + 0.06 * pop,
        );
        c.globalAlpha *= 0.3 + 0.7 * flip;
        dateCard(c, 0, 0, 8);
        c.restore();
        sun(c, 41, -9 - 7 * flip, 7 + 5 * flip, t);
        glint(c, 5, 10, 6 * pop);
      },
      ({ c, t }) => {
        const u = e(t, 0.05, 0.95),
          x = -30 + 58 * u,
          y = 9 - 18 * sin(PI * u);
        moon(c, -38, -11, 11);
        sun(c, 37, -10, 13, t);
        for (let i = 0; i < 11; i++) {
          const d = i / 11;
          if (d < u)
            o(c, -31 + 56 * d, 11 - 17 * sin(PI * d), 1.7, 1.7, i % 2 ? T : W);
        }
        g(c, x, y, -0.52 * cos(PI * u), 0.77 + 0.23 * sin(PI * u));
        p(c, "#eefaff", N, 2.3, [-21, -9], [23, -5], [-13, 13], [-9, 2]);
        p(c, "#71bdfd", N, 1.8, [-9, 2], [23, -5], [-6, 8], [-13, 13]);
        p(c, "#b4f4ff", N, 1.9, [-9, 2], [23, -5], [-1, 13]);
        c.restore();
        cloud(c, 29 - 12 * t, 19, 0.62);
      },
      ({ c, t }) => {
        const q = e(t, 0.08, 0.44),
          x = 4 * sin(10 * t);
        o(c, 0, 22, 32, 5, "#774549", D, 2.3);
        if (q < 1) {
          g(c, -25, -13, 0, 1 - 0.61 * q);
          c.globalAlpha *= 1 - q;
          moon(c, 0, 0, 13);
          c.restore();
        }
        for (const s of [-1, 1]) {
          g(c, s * (4 + 7 * q), 17, -s * (0.18 + 0.45 * q), s, 1);
          p(
            c,
            "#d18c54",
            "#693447",
            2,
            [-4, 6],
            [-4, -5],
            [1, -2],
            [5, -9],
            [11, -4, 9, 8, -4, 6],
          );
          c.restore();
        }
        l(c, "#4cb96b", 5, [0, 20], [x - 5, 16, x, 16 - 28 * q]);
        if (q) {
          g(c, 0, 8, 0.22 * sin(9 * t), q);
          leaf(c, 0, 0, -0.11, 1.14);
          c.restore();
          g(c, 0, 12, 0, -q, q);
          leaf(c, 0, 0, -0.18, 0.91);
          c.restore();
          sun(c, x, 16 - 28 * q, 13 * q, t);
        }
        for (let i = 0; i < 4; i++)
          glint(
            c,
            (i % 2 ? 1 : -1) * (22 + i * 4),
            10 - i * 6,
            5 * pulse(t, 0.35 + 0.11 * i, 0.17),
          );
      },
      ({ c, t }) => {
        const q = e(t, 0.08, 0.89),
          x = -37 + 69 * q;
        sun(c, 33, -11 - 3 * q, 12, t);
        p(c, "#7083b0", D, 2.5, [-49, 17], [-49, -31, -6, -31, -6, 17]);
        p(c, D, null, 0, [-42, 17], [-42, -20, -14, -20, -14, 17]);
        moon(c, -47, -17, 9, -0.3);
        for (let i = 0; i < 12; i++)
          l(c, "#b87952", 3.4, [i * 8 - 45, 20], [i * 8 - 48, 25]);
        l(c, "#8db4cf", 3, [-50, 21], [49, 21]);
        const back = max(-38, x - 57);
        box(c, back, 1, x + 15 - back, 16, 4, R);
        for (let i = 0; i < 3; i++) {
          const a = x - 19 - 15 * i;
          if (a > -33) box(c, a - 3, 4, 9, 6, 1.4, "#c8f9ff", N, 1.4);
        }
        g(c, x, 0);
        for (const s of [-1, 1]) wheel(c, 8 * s, 17, 4.5, 30 * t);
        box(c, -13, -5, 29, 20, 6, Y);
        box(c, -9, -2, 21, 9, 3, N, D, 1.6);
        for (const s of [-1, 1]) o(c, 2 + s * 8, 11, 2.2, 2.2, W);
        c.restore();
        p(c, "#7986af", D, 2, [-51, 19], [-51, -9, -41, -13], [-37, 19]);
      },
    ],
  },
  {
    id: "yesterday",
    color: "#eeb781",
    duration: 2360,
    words: {
      es: ["ayer", "el ayer", "el día de ayer", "anoche"],
      ca: ["ahir", "el dia d’ahir", "ahir a la nit"],
      en: ["yesterday", "yesterday’s", "yesterdays", "last night"],
      ja: ["昨日", "きのう", "昨夜", "ゆうべ", "さくや"],
    },
    scenes: [
      ({ c, t }) => {
        const pull = e(t, 0.07, 0.48),
          lift = e(t, 0.5, 0.88);
        const night = () => {
          g(
            c,
            -5 - 19 * pull + 5 * lift,
            -2 + 4 * lift,
            -0.05 - 0.14 * pull + 0.14 * lift,
            0.93 + 0.08 * lift,
          );
          box(c, -22, -20, 44, 44, 2, "#f5dfb5", "#945654", 2.2);
          box(c, -18, -16, 36, 27, 1, N, null);
          moon(c, -6, -6, 8, -0.25);
          glint(c, 9, -8, 4, W);
          p(
            c,
            "#726591",
            null,
            0,
            [-18, 7],
            [-7, -1],
            [2, 5],
            [10, -2],
            [18, 5],
            [18, 11],
            [-18, 11],
          );
          heart(c, -12, 17, 3.6);
          p(c, W, "#9d5351", 1.6, [11, 24], [12, 15], [22, 15]);
          c.restore();
        };
        if (!lift) night();
        g(
          c,
          4 + 20 * pull,
          2 - 3 * pull,
          0.09 + 0.11 * pull,
          0.97 - 0.16 * pull,
        );
        box(c, -23, -20, 46, 42, 2, W, "#769fc5", 2.2);
        box(c, -19, -16, 38, 28, 1.5, "#8cdcfa", null);
        sun(c, 7, -6, 8.7, t);
        p(
          c,
          "#41b476",
          null,
          0,
          [-19, 6],
          [-8, -6],
          [1, 4],
          [11, 0],
          [19, 8],
          [19, 12],
          [-19, 12],
        );
        l(c, "#bbab9a", 2.5, [-12, 17], [10, 17]);
        c.restore();
        if (lift) night();
      },
      ({ c, t }) => {
        const tide = e(t, 0.18, 0.86),
          edge = 46 - 85 * tide;
        moon(c, -33, -16, 10, -0.32);
        glint(c, -17, -22, 4);
        g(c, 0, 2, -0.13);
        box(c, -45, -15, 90, 33, 13, "#ffd094", D);
        c.save();
        c.clip();
        for (let i = 0; i < 5; i++) {
          g(c, i * 14 - 28, i % 2 ? -5 : 7, -1.43 + (i % 2 ? 0.28 : -0.28));
          o(c, 0, 1, 3.5, 5.4, "#b56d51");
          for (let j = -1; j <= 1; j++)
            o(c, j * 3, -5 + abs(j), 1.4, 1.6, "#b56d51");
          c.restore();
        }
        const h = 5 * sin(14 * t);
        p(
          c,
          "#489ac9",
          null,
          0,
          [edge, -20],
          [edge - 15, -3, edge + 11, 0, edge + h, 21],
          [48, 21],
          [48, -20],
        );
        l(
          c,
          "#aafaf8",
          4,
          [edge, -20],
          [edge - 15, -3, edge + 11, 0, edge + h, 21],
        );
        for (let i = 0; i < 4; i++)
          o(c, edge + 7 + (i % 2) * 7, -11 + i * 8 + sin(13 * t + i), 2, 2, W);
        c.restore();
        c.restore();
      },
      ({ c, t }) => {
        const rewind = e(t, 0.08, 0.53),
          lift = sin(PI * rewind);
        dateCard(c, 28, 6, 7, 0.93 - 0.17 * rewind, 0.1, true);
        sun(c, 43, -8, 9, t);
        const x = 17 - 42 * rewind,
          y = 8 - 6 * lift;
        dateCard(
          c,
          x,
          y,
          6,
          0.87 + 0.22 * rewind,
          -0.18 * rewind - 0.27 * lift,
        );
        g(c, x - 14, y + 5, 0.08, 0.82);
        o(c, 0, 0, 13, 13, "#f47f60", D, 2.6);
        o(c, 0, -1, 8, 8, "#ffde85");
        p(c, "#864a71", null, 0, [-12, 0], [12, 0], [11, 15, -11, 15, -12, 0]);
        l(c, "#ffc080", 2, [-6, 3], [5, 3]);
        l(c, "#ffc080", 1.8, [-3, 7], [2, 7]);
        c.restore();
        turnDate(c, t, -1);
        glint(c, -43, -14, 5 * pulse(t, 0.56, 0.21), Y);
      },
    ],
  },
  {
    id: "morning",
    color: "#ffd384",
    duration: 2310,
    words: {
      es: [
        "la mañana",
        "las mañanas",
        "esta mañana",
        "por la mañana",
        "por las mañanas",
        "una mañana",
        "cada mañana",
        "mañanas",
        "madrugada",
      ],
      ca: ["matí", "matins", "aquest matí", "matinada", "al matí", "cada matí"],
      en: ["morning", "mornings", "morn", "in the morning", "this morning"],
      ja: ["朝", "あさ", "今朝", "けさ", "朝が来る", "朝早く"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const scrub = beat(t, 0.09, 0.27, 0.81);
        const dx = 9 * sin(28 * t) * scrub,
          dy = -8 * scrub;
        ink({ x: dx * 0.002 });
        sun(c, 34, -14, 10, t);
        g(c, -14, 0, 0.24 * sin(9 * t));
        p(c, T, D, 2.5, [-15, -3], [15, -3], [11, 24], [-11, 24]);
        o(c, 0, -3, 15, 5, "#3382a2", D);
        g(c, dx * 0.35, 1 + dy, 0.25 + 0.25 * sin(19 * t));
        l(c, R, 6, [0, 8], [0, -16]);
        for (let k = 0; k < 3; k++)
          l(c, W, 2.8, [2, -16 + 3 * k], [9, -16 + 3 * k]);
        c.restore();
        o(c, 0, -2, 13, 4, T);
        face(c, 0, 9, 0.93, pulse(t, 0.67, 0.09));
        c.restore();
        for (let i = 0; i < 5; i++) {
          const u = (t * 1.6 + 0.23 * i) % 1;
          o(
            c,
            5 + 19 * u,
            -1 - 21 * u + 4 * sin(12 * t + i),
            4 * sin(PI * u),
            4 * sin(PI * u),
            B,
            W,
            1.1,
          );
        }
      },
      ({ c, t }) => {
        const jump = e(t, 0.17, 0.37),
          jolt = pulse(t, 0.32, 0.1),
          h = -3 - 8 * jump - 3 * jolt;
        for (const s of [-1, 1]) box(c, s * 16 - 4, 17, 8, 7, 2, N);
        box(c, -26, -3, 52, 24, 8, "#b83552");
        box(c, -22, -1, 44, 6, 3, D, null);
        g(c, 0, h, 0.17 * jolt);
        p(
          c,
          "#cf7935",
          D,
          2.4,
          [-16, 13],
          [-16, -3],
          [-24, -12, -12, -14, 0, -13],
          [12, -14, 24, -12, 16, -3],
          [16, 13],
        );
        box(c, -13, -10, 26, 20, 6, "#ffe599", null);
        face(c, 0, -4, 0.87, pulse(t, 0.58, 0.07));
        c.restore();
        box(c, -26, 2, 52, 20, 6, "#ff665b");
        l(c, "#ffa776", 3, [-20, 7], [-6, 7]);
        o(c, 15, 12, 5, 5, Y, D, 1.9);
        l(c, D, 3, [27, 5], [27, 17]);
        box(c, 23, 14 - 10 * jump, 11, 5, 2, T);
        sun(c, -36, -7 - 9 * jump, 8 + 3 * jump, t);
        glint(c, 31, -9, 7 * pulse(t, 0.41, 0.19), Y);
      },
      ({ c, t, fran }) => {
        const sip = beat(t, 0.12, 0.4, 0.7);
        fran(
          -11,
          1 + 2 * sip,
          0.99,
          0.07 * sip,
          sip > 0.66 ? "sleep" : t > 0.59 ? "smile" : "think",
        );
        g(c, 16 - 12 * sip, 13 - 10 * sip, -0.31 * sip);
        o(c, 11, 0, 6.5, 6, null, T, 3.8);
        box(c, -11, -8, 22, 19, 5, T);
        o(c, 0, -8, 10.6, 3.7, "#773d32", W, 2.4);
        l(c, "#bffff1", 2.6, [-6, -2], [-6, 5]);
        steam(c, 0, -10, t, 0.77);
        c.restore();
        sun(c, 37, -13, 10, t);
      },
      ({ c, t }) => {
        const u = e(t, 0.3, 0.57),
          drip = beat(t, 0.09, 0.3, 0.59),
          splash = e(t, 0.55, 0.91);
        sun(c, 28, -11, 14, t);
        o(c, 0, 17, 43, 9, "#3888c9");
        for (let i = 0; i < 2; i++)
          o(
            c,
            1,
            17,
            6 + 26 * splash + i * 6,
            1 + 4 * splash + i * 2,
            null,
            "#96eff7",
            1.9,
          );
        g(c, -38, -13, 0.12 * drip);
        p(
          c,
          "#78da6b",
          "#265f52",
          2.3,
          [-6, -5],
          [10, -17, 28, -4, 41, 6],
          [4, 10, -1, 2, -6, -5],
        );
        l(c, "#d7fb89", 2.5, [-2, -4], [17, 1, 39, 6]);
        c.restore();
        if (u < 1) {
          g(c, 1, -6 + 22 * u, 0, 0.53 + 0.41 * drip);
          p(
            c,
            "#7ee6fb",
            "#206596",
            2,
            [0, -4],
            [-1, 0, -12, 9, 0, 12],
            [12, 9, 1, 0, 0, -4],
          );
          o(c, -2, 5, 1.7, 2.4, W);
          c.restore();
        }
        for (const s of [-1, 1])
          o(
            c,
            1 + s * 20 * splash,
            16 - 14 * sin(PI * splash),
            2.8 * sin(PI * splash),
            4 * sin(PI * splash),
            B,
            null,
            0,
            0.44 * s,
          );
      },
    ],
  },
  {
    id: "tonight",
    color: "#b2a6ff",
    duration: 2490,
    words: {
      es: ["esta noche", "por esta noche", "la noche de hoy"],
      ca: ["aquesta nit", "la nit d’avui", "aquest vespre"],
      en: ["tonight", "tonight’s", "this night", "tonite"],
      ja: ["今夜", "こんや", "今晩", "今夜だけ", "今宵", "こよい"],
    },
    scenes: [
      ({ c, t }) => {
        const a = 0.17 * sin(9 * t),
          b = sin(7 * t);
        g(c, 0, 1, a);
        moon(c, 0, -2, 25, -0.85);
        l(c, D, 8, [4, 10], [10, 20, 27, 21, 31, 11 + 5 * b]);
        l(c, W, 5, [4, 10], [10, 20, 27, 21, 31, 11 + 5 * b]);
        o(c, 5, 4, 15, 8.4 + 0.55 * b, W, D, 2.1);
        g(c, -5, -1 + 0.8 * b, -0.15);
        p(
          c,
          W,
          D,
          2.1,
          [-10, 0],
          [-10, -12],
          [-4, -7],
          [3, -7],
          [10, -12],
          [10, 1],
          [8, 12, -10, 11, -10, 0],
        );
        for (const s of [-1, 1])
          l(c, D, 1.9, [s * 4 - 2, 0], [s * 4, 2, s * 4 + 2, 0]);
        o(c, 0, 3, 1.8, 1.1, R);
        c.restore();
        c.restore();
        glint(c, 22, -14, 6 + 2 * b);
        glint(c, -34, 3, 4 - 2 * b, B);
      },
      ({ c, t, ink }) => {
        const bob =
          pulse(t, 0.26, 0.12) + pulse(t, 0.49, 0.13) + pulse(t, 0.71, 0.12);
        ink({ y: -0.035 * bob });
        moon(c, 26, -5 - 12 * e(t, 0.06, 0.47), 11, -0.36);
        l(c, "#8a82cd", 2, [-46, -23], [-18, -7, 13, -22]);
        for (let i = 0; i < 5; i++) {
          const x = -41 + 12 * i,
            y = -12 - (i - 2) ** 2;
          o(c, x, y, 3.5, 4, [Y, R, T, V, Y][i]);
        }
        for (let i = -2; i <= 2; i++) {
          const lift = 4 + 6 * abs(sin(13 * t + i)),
            x = 17 * i;
          g(c, x, 12 - lift, 0.14 * sin(t * 11 + i));
          const shirt = [V, B, R, T, Y][i + 2];
          for (const s of [-1, 1])
            l(
              c,
              shirt,
              4,
              [s * 4, 13],
              [s * 8, 12],
              [s * (8 + 3 * sin(i + 17 * t)), 8 - lift],
            );
          box(c, -6, 9, 12, 8 + lift, 4, shirt);
          o(c, 0, 3.5, 6.6, 7, i % 2 ? "#ad665c" : S, D);
          p(c, D, null, 0, [-7, 3], [-7, -11, 7, -6, 7, 1], [2, -1], [-3, 3]);
          for (const s of [-1, 1]) o(c, s * 2.4, 4, 1, 1.4, D);
          c.restore();
        }
      },
      ({ c, t }) => {
        const sway = sin(t * 12);
        for (const s of [-1, 1]) {
          g(c, s * (40 - 7 * e(t, 0.09, 0.47)), 8, s * 0.08);
          box(c, -8, -10, 16, 18, 3, "#88649e");
          box(c, -9, 4, 18, 5, 2, "#ceb3fa");
          for (const k of [-1, 1]) l(c, "#a3859f", 3, [k * 6, 9], [k * 7, 16]);
          c.restore();
        }
        l(c, "#e68d55", 5, [0, 7], [0, 24]);
        l(c, S, 4, [-12, 25], [12, 25]);
        p(
          c,
          R,
          D,
          2,
          [-28, 0],
          [-32, 16],
          [-17, 12],
          [0, 17],
          [19, 12],
          [31, 16],
          [27, 0],
        );
        o(c, 0, 1, 28, 6, "#ffd3bf", D);
        for (const s of [-1, 1]) {
          box(c, s * 13 - 3.5, -12, 7, 13, 2, W);
          g(c, s * 13, -13, 0.14 * sway, 0.82 + 0.15 * sin(22 * t + s));
          p(
            c,
            Y,
            A,
            1.7,
            [0, 1],
            [-8, -2, 0, -10, 1, -13],
            [3, -9, 8, -1, 0, 1],
          );
          c.restore();
        }
        heart(c, 0, -16, 6 + 2 * pulse(t, 0.49, 0.21), R);
        for (const s of [-1, 1])
          glint(c, s * 30, -13, 5 + 2 * sin(13 * t + s), Y);
      },
      ({ c, t }) => {
        const blink = pulse(t, 0.36, 0.08) + pulse(t, 0.76, 0.06);
        moon(c, 31, -12, 12, -0.3);
        l(c, "#9a5840", 6, [-42, 21], [7, 15, 32, 22]);
        leaf(c, 19, 19, 0.15 + 0.09 * sin(9 * t), 0.89);
        g(c, -8, 1, 0.1 * sin(8 * t));
        for (const s of [-1, 1]) o(c, 8 * s, 16, 4.8, 3.3, Y, D, 1.8);
        p(
          c,
          "#875089",
          D,
          2.3,
          [-16, -6],
          [-19, -22],
          [-7, -17],
          [6, -17],
          [18, -22],
          [16, -6],
          [24, 26, -24, 26, -16, -6],
        );
        o(c, 0, 7, 10.5, 8, "#edb888");
        for (const s of [-1, 1]) {
          o(c, 8 * s, -5, 9.3, 9.6, W, D, 1.6);
          o(c, 8 * s + 1.7 * sin(10 * t), -5, 5.5, 6.4 - 5.6 * blink, D);
          if (blink < 0.6) o(c, 8 * s - 1 + 1.7 * sin(10 * t), -7, 1.9, 1.9, W);
          o(
            c,
            15 * s,
            7,
            4.8,
            9,
            "#63457e",
            D,
            1.8,
            s * (-0.31 + 0.13 * sin(10 * t)),
          );
        }
        p(c, Y, D, 1.5, [-4, 1], [4, 1], [0, 6]);
        c.restore();
        glint(c, -38, -10, 4 + 2 * sin(11 * t));
      },
      ({ c, t }) => {
        const u = e(t, 0.07, 0.88);
        for (const s of [-1, 0, 1])
          l(c, "#cf955e", 4, [-10, 2], [-10 + s * 17, 23 - 3 * abs(s)]);
        g(c, -10, 0, -0.24 - 0.28 * sin(t * PI));
        box(c, -20, -5, 23, 10, 2, N);
        box(c, -4, -8, 31, 16, 3, V);
        box(c, 21, -11, 7, 22, 2, Y);
        o(c, 28, 0, 3.9, 10, B, D, 2.1);
        l(c, "#e5dbff", 2.6, [-1, -4], [17, -4]);
        o(c, 0, 3, 5.5, 5.5, Y, D);
        c.restore();
        const x = 23 + 26 * u,
          y = -21 + 17 * u;
        l(c, "#82cdf0", 3, [x - 12, y - 5], [x, y]);
        glint(c, x, y, 6 + 1.2 * sin(21 * t));
        glint(c, -40, -13, 4 + sin(12 * t), Y);
      },
    ],
  },
  {
    id: "now",
    color: "#ff7867",
    duration: 1920,
    words: {
      es: [
        "ahora",
        "ahora mismo",
        "ahorita",
        "en este instante",
        "de inmediato",
      ],
      ca: ["ara", "ara mateix", "a hores d’ara", "tot seguit"],
      en: ["now", "right now", "just now", "here and now", "immediately"],
      ja: [
        "今",
        "いま",
        "今すぐ",
        "いますぐ",
        "今こそ",
        "いまこそ",
        "只今",
        "たった今",
        "たったいま",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const push = beat(t, 0.14, 0.36, 0.6) + 0.84 * beat(t, 0.57, 0.71, 0.9);
        const impact = e(push, 0.59, 1);
        ink({ y: 0.045 * impact, scaleX: 1 + 0.045 * impact });
        box(c, -27, 12, 54, 13, 5, "#536888");
        o(c, 0, 12, 27, 7.4, "#8197ac", D, 2.5);
        box(c, -20, 1 + 8 * impact, 40, 13 - 6 * impact, 4, "#ae3252");
        o(c, 0, 2 + 8 * impact, 20, 7, R, D, 2.2);
        l(
          c,
          "#ffb18a",
          3,
          [-13, 2 + 8 * impact],
          [-9, -1 + 8 * impact, 0, -1 + 8 * impact],
        );
        g(c, 0, -15 + 10 * push, -0.08);
        p(
          c,
          S,
          D,
          2.1,
          [-5, 0],
          [-6, -8, 2, -12, 8, -11],
          [21, -11],
          [24, -1],
          [16, 7, 11, 6],
          [9, 7, 5, 4],
          [5, 11],
          [4, 17, -5, 17, -5, 11],
        );
        l(c, "#bd6c50", 1.7, [5, 4], [6, 0]);
        l(c, "#bd6c50", 1.7, [11, 5], [11, 0]);
        l(c, "#bd6c50", 1.7, [16, 4], [16, -1]);
        box(c, 19, -12, 13, 15, 3, V);
        l(c, W, 2.6, [24, -10], [24, 1]);
        c.restore();
        for (const s of [-1, 1])
          for (const b of [-1, 1])
            l(
              c,
              b < 0 ? Y : T,
              3,
              [s * 27, b * 4],
              [s * (31 + 11 * impact), b * (5 + 6 * impact)],
            );
      },
      ({ c, t, ink }) => {
        const go = e(t, 0.2, 0.29),
          jump = beat(t, 0.26, 0.47, 0.69) + 0.65 * beat(t, 0.68, 0.82, 0.99);
        const x = -8 + 40 * e(t, 0.26, 0.95),
          y = 11 - 16 * jump;
        ink({ y: -0.045 * jump });
        l(c, "#7a96b9", 5, [-34, 0], [-34, 23]);
        box(c, -47, -25, 26, 42, 7, N, D, 2.4);
        for (let i = 0; i < 3; i++) {
          const on = i === (t < 0.13 ? 0 : t < 0.25 ? 1 : 2);
          o(
            c,
            -34,
            -17 + 13 * i,
            6.4,
            6.4,
            on ? [R, Y, G][i] : "#202444",
            D,
            1.5,
          );
          if (on) o(c, -36, -19 + 13 * i, 2.2, 1.3, W, null, 0, -0.6);
        }
        if (go > 0)
          for (const s of [-1, 1])
            l(
              c,
              G,
              2.6,
              [-34 + s * 15, 9],
              [-34 + s * (18 + 3 * jump), 9 - 2 * s],
            );
        o(c, x, 24, 17 - 5 * jump, 2.6, "#645579");
        g(c, x, y, -0.11 + 0.13 * sin(10 * t));
        for (const s of [-1, 1]) {
          l(c, D, 8, [s * 5, 3], [s * (8 + 9 * jump), 10 - 7 * jump]);
          l(c, W, 4.8, [s * 5, 3], [s * (8 + 9 * jump), 10 - 7 * jump]);
        }
        o(c, -15, 0, 5.5, 5.5, W, D);
        o(c, -3, 1, 12, 9.7, W, D);
        for (const s of [-1, 1]) {
          g(c, 5 + s * 4, -9, -0.66 + 0.34 * s - 0.48 * jump);
          o(c, 0, -6, 4.8, 10, W, D);
          o(c, 0, -6, 2, 6, "#ffadbe");
          c.restore();
        }
        o(c, 7, -4, 11, 10, W, D, 2.1);
        o(c, 11, -6, 2.2, 2.8 - 0.8 * jump, D);
        o(c, 5, -2, 3, 1.9, "#ff8e96");
        o(c, 17, -3, 1.9, 1.6, R);
        c.restore();
        if (jump > 0.04)
          for (let j = 0; j < 2; j++)
            l(
              c,
              j ? Y : T,
              2.4,
              [x - 20, y + 2 + j * 6],
              [x - 21 - 12 * jump, y + 2 + j * 6],
            );
      },
      ({ c, t, fran, ink }) => {
        const clap = e(t, 0.23, 0.4),
          hit = pulse(t, 0.41, 0.09),
          live = e(t, 0.38, 0.44);
        const angle = -0.45 * (1 - clap) - 0.14 * pulse(t, 0.475, 0.083);
        ink({ y: 0.035 * hit });
        fran(
          -27,
          2 + 1.7 * hit,
          1.16,
          -0.11 + 0.08 * clap,
          live > 0.1 ? "sing" : "think",
        );
        g(c, 13, 2 + 1.8 * hit, 0.045 - 0.12 * clap);
        box(c, -20, -5, 46, 28, 4, "#344562", D, 2.5);
        l(c, "#a0aecd", 2, [-16, 20], [22, 20]);
        for (const top of [false, true]) {
          g(c, -19, -5, top ? angle : 0, 1, top ? -1 : 1);
          box(c, 0, 0, 45, 7, 1.8, "#1f233d", D, 2);
          for (let i = 0; i < 3; i++) {
            const x = 9 + i * 13;
            p(c, W, null, 0, [x, 0], [x + 7, 0], [x + 3, 7], [x - 4, 7]);
          }
          c.restore();
        }
        o(c, -18, -5, 4, 4, "#93a4c3", D, 1.9);
        o(c, -18, -5, 1.5, 1.5, W);
        o(c, -10, 11, 4.9, 4.9, live > 0.1 ? R : "#162139");
        if (live > 0.1) o(c, -11.4, 9.5, 1.4, 1.4, W);
        g(c, 9, 11, 0, 0.72 + 0.32 * live + 0.16 * hit);
        p(
          c,
          live > 0.1 ? "#96ff89" : "#98a0b3",
          null,
          0,
          [-4, -6],
          [7, 0],
          [-4, 6],
        );
        c.restore();
        c.restore();
        const spark = beat(t, 0.33, 0.43, 0.76);
        if (spark > 0.02)
          for (const i of [-1, 0, 1]) {
            l(
              c,
              Y,
              3.5,
              [44, -6 + i * 5],
              [45 + (i ? 7 : 11) * spark, -6 + i * (5 + 10 * spark)],
            );
          }
      },
      ({ c, t, ink }) => {
        const tap = pulse(t, 0.44, 0.17) + pulse(t, 0.72, 0.13);
        const ring = pulse(t, 0.48, 0.16) + pulse(t, 0.76, 0.14);
        ink({ y: 0.03 * tap });
        g(c, -4, 6 + tap * 1.6, 0.035 - 0.08 * ring);
        p(
          c,
          S,
          D,
          2.3,
          [-45, -10],
          [-4, -11],
          [16, -12],
          [29, -17],
          [41, -12],
          [40, -6],
          [45, -3, 42, 4],
          [39, 11, 28, 11],
          [14, 10],
          [-45, 11],
        );
        box(c, -49, -14, 21, 28, 4, V);
        l(c, "#c7cdff", 3, [-34, -11], [-34, 11]);
        box(c, -16, -19, 23, 38, 5, N);
        box(c, 10, -5, 9, 8, 2, Y);
        o(c, -4, 0, 19.5, 19.5, Y, D, 2.4);
        g(c, -4, 0);
        clockFace(c, 16.5, -0.79, 4.3 + 4 * t);
        c.restore();
        c.restore();
        g(c, 3, -11 + 11 * tap, 0.14 - 0.13 * tap);
        p(
          c,
          S,
          D,
          2.2,
          [0, 0],
          [-4, 1, -6, -4, -1, -7],
          [14, -19],
          [31, -19],
          [31, -6],
          [23, -3],
          [12, -6],
          [1, 0],
        );
        l(c, "#b35e47", 2, [14, -6], [19, -10]);
        l(c, "#b35e47", 2, [21, -3], [25, -9]);
        box(c, 29, -20, 13, 16, 3, "#53beae");
        l(c, W, 2.4, [34, -17], [34, -7]);
        c.restore();
        if (ring > 0.01)
          for (let j = 0; j < 3; j++) {
            const a = -2.96 + 0.33 * j;
            l(
              c,
              Y,
              3,
              [-8 + 23 * cos(a), 3 + 23 * sin(a)],
              [-8 + (24 + 9 * ring) * cos(a), 3 + (24 + 9 * ring) * sin(a)],
            );
          }
      },
      ({ c, t, ink }) => {
        const go = e(t, 0.397, 0.475),
          rise = e(t, 0.4, 0.95);
        const rumble = sin(82 * t) * (0.37 + go - rise),
          blast = pulse(t, 0.48, 0.19);
        ink({ y: -0.048 * blast });
        g(c, -26, 0, 0, 1 + 0.12 * blast);
        box(c, -19, -19, 36, 38, 9, N);
        box(c, -16, -16, 30, 31, 7, "#191938", null);
        if (t < 0.205)
          l(
            c,
            W,
            4.3,
            [-6, -9],
            [4, -12, 6, -6],
            [7, 0, -1, 0],
            [6, 0, 6, 6],
            [5, 12, -7, 9],
          );
        else if (t < 0.304)
          l(
            c,
            W,
            4.3,
            [-7, -6],
            [-6, -13, 6, -12, 5, -5],
            [5, 0, -7, 4, -7, 9],
            [6, 9],
          );
        else if (!go) l(c, Y, 4.3, [-7, -4], [0, -10], [0, 9]);
        else {
          o(c, 0, 0, 11, 11, "#7aee8b");
          p(c, "#124350", null, 0, [-3, 6], [6, 0], [-3, -6]);
        }
        c.restore();
        if (go) {
          for (const i of [-1, 1, -2, 2, 0]) {
            const q = e(t, 0.39 + 0.035 * abs(i), 0.61 + 0.035 * abs(i));
            o(
              c,
              17 + i * 14 * q,
              24 + 1.7 * sin(13 * t + i),
              9 * q,
              5.7 * q,
              i % 2 ? W : "#beddf7",
            );
          }
        }
        g(
          c,
          17 + rumble + 4 * rise,
          6 - 14 * rise,
          0.04 * rumble + 0.15 * rise,
        );
        if (go) {
          const tip = 19 + go * (6 + 10 * rise + 2.2 * sin(t * 35));
          p(
            c,
            "#ff7339",
            D,
            1.6,
            [-7, 12],
            [7, 12],
            [7, 18, 3, tip - 3, 0, tip],
            [-5, tip - 5, -7, 16, -7, 12],
          );
          p(c, Y, null, 0, [-4, 13], [4, 13], [0, tip - 4]);
        }
        for (const s of [-1, 1]) {
          p(c, R, D, 2, [s * 8, 0], [s * 18, 5, s * 17, 16], [s * 5, 11]);
        }
        box(c, -8, 9, 16, 6, 2, "#65719a");
        p(
          c,
          W,
          D,
          2.3,
          [-9, 11],
          [-14, -6, -7, -17, 0, -23],
          [7, -17, 14, -6, 9, 11],
        );
        p(c, R, null, 0, [-7, -13], [-4, -18, 0, -21], [4, -18, 7, -13]);
        o(c, 0, -2, 6, 6, B, D, 2);
        o(c, -1.5, -4, 2.6, 1.6, W, null, 0, -0.6);
        c.restore();
        if (blast > 0) {
          l(c, Y, 3, [39, 0], [40 + 9 * blast, -6 * blast]);
          l(c, W, 2.5, [40, 7], [41 + 8 * blast, 9 + 2 * blast]);
        }
      },
    ],
  },
  {
    id: "always",
    color: "#ff9dc6",
    duration: 2490,
    words: {
      es: ["siempre", "como siempre", "desde siempre", "a todas horas"],
      ca: ["sempre", "com sempre", "des de sempre", "tothora", "a tota hora"],
      en: ["always", "as always", "all the time", "constantly"],
      ja: [
        "いつも",
        "いつでも",
        "いつだって",
        "常に",
        "つねに",
        "いつものように",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const at = (a) => [38 * sin(a), 17 * sin(2 * a)];
        for (const [col, w] of [
          [D, 10],
          [V, 6.4],
          ["#eadcff", 1.7],
        ]) {
          c.beginPath();
          for (let i = 0; i <= 80; i++) {
            const xy = at((turn * i) / 80);
            if (i) c.lineTo(...xy);
            else c.moveTo(...xy);
          }
          paint(c, null, col, w);
        }
        for (let i = 0; i < 2; i++) {
          const a = turn * (t + 0.12) + i * PI,
            [x, y] = at(a);
          for (let k = 1; k <= 3; k++)
            o(c, ...at(a - k * 0.075), 4 - k * 0.74, 4 - k * 0.74, i ? Y : T);
          o(c, x, y, 5.7, 5.7, i ? Y : T, D, 2.2);
          o(c, x - 1.4, y - 1.8, 1.8, 1.8, W);
        }
        heart(c, 0, 0, 10 + 1.3 * sin(4 * PI * t));
      },
      ({ c, t }) => {
        const rain = beat(t, 0.14, 0.31, 0.49),
          snow = beat(t, 0.45, 0.65, 0.87),
          nest = e(t, 0.07, 0.32);
        const sway = 0.04 * sin(t * 11);
        o(c, 0, 23, 37, 4, "#5085a9");
        const sunlight = 1 - e(t, 0.1, 0.28) + e(t, 0.71, 0.9);
        if (sunlight > 0) {
          g(
            c,
            t < 0.5 ? -42 : 42,
            -13 + 3 * (1 - sunlight),
            0,
            0.6 + 0.4 * sunlight,
          );
          c.globalAlpha *= sunlight;
          sun(c, 0, 0, 11, t);
          c.restore();
        }
        if (rain) cloud(c, 39, -17, 0.7 * rain, "#bdd7f3");
        for (let i = 0; i < 10; i++) {
          const u = (t * 2.25 + 0.173 * i) % 1,
            x = (i % 2 ? 1 : -1) * (38 + 6 * (i % 3)) - 4 * u;
          const y = -23 + 43 * u;
          if (rain > 0.01 && u < 0.98) {
            g(c, x, y, 0.19, 1, rain);
            l(c, B, 2.8, [0, -2], [0, 4]);
            c.restore();
          }
          if (snow > 0.01) {
            const q = (t * 1.37 + 0.273 * i) % 1;
            o(
              c,
              x + 3 * sin(8 * t + i),
              -23 + 45 * q,
              2.3 * snow,
              2.3 * snow,
              W,
            );
          }
        }
        if (snow > 0.01) {
          g(c, -42, -13, 0.83 * t, snow);
          for (let i = 0; i < 3; i++) {
            c.rotate(PI / 3);
            l(c, "#a4ecff", 2.5, [0, -10], [0, 10]);
            for (const s of [-1, 1])
              l(c, W, 1.9, [-3, 8 * s], [0, 5 * s], [3, 8 * s]);
          }
          c.restore();
        }
        g(c, 0, -7, sway, 0.42 + 0.58 * nest, 1);
        l(c, "#e59348", 3, [0, -18], [0, 23]);
        p(
          c,
          Y,
          D,
          2.2,
          [-34, 1],
          [-27, -23, 25, -26, 34, 1],
          [24, -5, 15, 1],
          [0, -5, -15, 1],
          [-24, -5, -34, 1],
        );
        p(
          c,
          "#ff8a5c",
          null,
          0,
          [-14, -1],
          [-11, -21, 10, -21, 14, -1],
          [0, -6, -14, -1],
        );
        l(c, D, 2.1, [0, -18], [0, -21]);
        c.restore();
        for (const s of [-1, 1]) {
          const fur = s < 0 ? "#ed8847" : "#98adce";
          g(c, (21 - 8 * nest) * s, 10 + sin(t * 8 + s), 0.05 * s, -s, 1);
          g(c, -7, 7, -0.37 + 0.17 * sin(11 * t + s));
          p(
            c,
            fur,
            D,
            2,
            [-1, 4],
            [-13, 4, -17, -1, -18, -12],
            [-7, -10, -2, -12, -1, 4],
          );
          p(
            c,
            W,
            null,
            0,
            [-17, -11],
            [-12, -10, -10, -8],
            [-14, -6],
            [-14, -4],
          );
          c.restore();
          o(c, 0, 6, 10, 9, fur, D, 2);
          g(c, 0, -3, 0.15 * nest);
          p(
            c,
            fur,
            D,
            2,
            [-12, -1],
            [-12, -12],
            [-4, -7],
            [4, -7],
            [12, -12],
            [12, 1],
            [13, 14, -12, 14, -12, -1],
          );
          p(
            c,
            W,
            null,
            0,
            [-11, 1],
            [-6, 1, -4, 5, 0, 4],
            [6, 4, 6, 1, 11, 1],
            [9, 12, -10, 12, -11, 1],
          );
          for (const k of [-1, 1]) {
            if (nest > 0.85)
              l(c, D, 1.8, [5 * k - 2, 1], [5 * k, 3, 5 * k + 2, 1]);
            else o(c, 5 * k, 1, 1.4, 1.9, D);
          }
          o(c, 1, 5, 2.2, 1.5, D);
          c.restore();
          c.restore();
        }
        heart(c, 0, 15, 5 + 3 * nest + 0.6 * sin(t * 18));
      },
      ({ c, t }) => {
        const a = turn * t * 1.42,
          x = 49 * cos(a);
        dawn(c, -37, -17, 10, t, 0.5 + 0.49 * cos(t * PI * 4));
        for (const s of [-1, 1]) {
          p(
            c,
            s * cos(a) > 0 ? "#ffdf709d" : "#ffee7a45",
            null,
            0,
            [0, -12],
            [s * x, -23 + 4 * sin(a)],
            [s * x, -3 + 9 * sin(a)],
          );
        }
        p(c, W, D, 2.4, [-12, 17], [-7, -10], [7, -10], [12, 17]);
        p(c, R, null, 0, [-8, -6], [8, -1], [9, 6], [-9, 0]);
        p(c, R, null, 0, [-10, 6], [10, 12], [11, 17], [-11, 13]);
        box(c, -8, -18, 16, 10, 2, Y);
        p(c, R, D, 2, [-12, -18], [0, -26], [12, -18]);
        l(c, D, 3.4, [-12, -8], [12, -8]);
        box(c, -3, 10, 6, 9, 2, N, null);
        o(c, 0, 19, 23, 5.5, "#59618a", D);
        wave(c, 18, t, T, 4);
        wave(c, 24, t + 0.17, B, 3, 36);
        glint(c, 0, -13, 4 + 3 * abs(cos(a)));
      },
      ({ c, t }) => {
        const snow = e(t, 0.29, 0.59),
          x = 4 * sin(8 * t);
        sun(c, -29, -12, 11, t);
        o(c, 0, 22, 41, 5, "#84e2cc", N, 1.6);
        box(c, -5, 11, 10, 13, 2, "#ab603a");
        for (let i = 2; i >= 0; i--) {
          const y = -23 + i * 10,
            w = 14 + i * 5,
            a = x * (1 - i * 0.3);
          p(
            c,
            ["#7dd978", "#3bc982", "#319986"][i],
            D,
            2,
            [a, y],
            [a + w, y + 21],
            [a, y + 25, a - w, y + 21],
          );
          if (snow > 0) {
            g(c, a, y, 0, snow);
            p(
              c,
              W,
              null,
              0,
              [0, 1],
              [w * 0.53, 12],
              [5, 10, 0, 14],
              [-4, 9, -w * 0.52, 12],
            );
            c.restore();
          }
        }
        for (let i = 0; i < 7; i++) {
          const q = (2 * t + i * 0.22) % 1;
          o(
            c,
            38 * sin(2.7 * i) + 3 * cos(q * 6),
            -22 + 43 * q,
            2 * snow,
            2 * snow,
            W,
          );
        }
      },
      ({ c, t }) => {
        const wind = pulse(t, 0.45, 0.24) + 0.58 * pulse(t, 0.78, 0.15),
          flick = sin(29 * t);
        o(c, -1, 21, 25, 4, "#633340", D, 2.3);
        box(c, -9, 10, 18, 11, 2, A);
        p(
          c,
          "#e78846",
          D,
          2.6,
          [-29, 2],
          [-13, 7, 2, -3, 27, 1],
          [21, 22, -19, 22, -29, 2],
        );
        l(c, Y, 3.5, [-21, 6], [5, 9, 21, 4]);
        o(c, 2, 0, 23, 4.1, "#9b4646", D, 2.1);
        l(c, D, 3.8, [4, 2], [2, -4]);
        g(
          c,
          2,
          0,
          0.73 * wind + 0.09 * flick,
          1 + 0.08 * flick,
          1 - 0.12 * wind,
        );
        p(
          c,
          "#ff7742",
          "#ba3848",
          2.3,
          [0, 0],
          [-16, -4, -5, -18, -2, -24],
          [-1, -15, 7, -13, 6, -8],
          [9, -9, 9, -12, 10, -13],
          [15, -3, 7, 0, 0, 0],
        );
        p(
          c,
          Y,
          null,
          0,
          [0, -1],
          [-6, -5, -1, -10, 1, -13],
          [4, -8, 10, -1, 0, -1],
        );
        c.restore();
        for (let i = 0; i < 3; i++) {
          const x = -46 + 7 * wind,
            y = -19 + i * 6;
          l(
            c,
            "#a6eafa",
            2.7,
            [x, y],
            [
              x + 8,
              y - 4 * wind,
              x + 13,
              y + 3 * wind,
              x + 11 + i * 3 + 12 * wind,
              y,
            ],
          );
          const u = (t * 2 + i * 0.3) % 1;
          o(
            c,
            12 + 7 * i + 12 * u,
            -4 - 17 * u,
            2.2 * sin(PI * u),
            2.2 * sin(PI * u),
            Y,
          );
        }
      },
    ],
  },
  {
    id: "never",
    color: "#ff6879",
    duration: 2170,
    words: {
      es: ["nunca", "jamás", "nunca más", "nunca jamás", "ni una vez"],
      ca: ["mai", "mai més", "mai de la vida", "mai no"],
      en: ["never", "never again", "never ever", "not once"],
      ja: ["決して", "けっして", "二度と", "にどと", "一度も", "いちども"],
    },
    scenes: [
      ({ c, t, fran }) => {
        const no = e(t, 0.04, 0.24) - e(t, 0.67, 0.95),
          rock = sin(19 * t) * no;
        fran(3 * rock, -8, 0.91, 0.12 * rock, "angry");
        for (const s of [-1, 1]) {
          g(c, s * 19, 23, s * 0.19 * (1 - no), s, 1);
          const x = -34 * no,
            y = -10 - 10 * no;
          l(c, D, 12, [0, 0], [x, y]);
          l(c, s < 0 ? V : "#6874dc", 8, [0, 0], [x, y]);
          o(c, x, y, 6.2, 7.1, S, D, 2.2, -0.6);
          l(c, "#db804a", 1.8, [x - 2, y - 2], [x + 1, y - 3]);
          c.restore();
          l(c, R, 3.4, [s * 28, -7], [s * (33 + 5 * no), -13]);
          l(c, R, 3.4, [s * 30, 0], [s * 40, 0]);
        }
      },
      ({ c, t }) => {
        const close = e(t, 0.07, 0.36),
          shock = pulse(t, 0.38, 0.09);
        box(c, -42, -6, 14, 31, 3, "#eea547");
        g(c, -35, -2, -0.27 * (1 - close) + 0.054 * shock);
        box(c, -3, -6, 79, 12, 3, W);
        for (let i = 0; i < 5; i++) {
          const x = 6 + i * 14;
          p(
            c,
            "#f44960",
            null,
            0,
            [x, -5],
            [x + 8, -5],
            [x + 3, 5],
            [x - 5, 5],
          );
        }
        c.restore();
        o(c, -35, -2, 7, 7, N, D);
        o(c, -35, -2, 3, 3, W);
        box(c, 31, 6, 10, 19, 2, "#f2b65e");
        if (close > 0.75) {
          o(c, 1, -2, 16, 16, "#e1374f", D, 2.7);
          box(c, -10, -5, 22, 6, 1.7, W, null);
          for (const s of [-1, 1])
            glint(c, s * 21, -16, 6 * pulse(t, 0.46, 0.18), Y);
        }
      },
      ({ c, t, ink }) => {
        const arcEnd = e(t, 0.03, 0.31),
          bar = e(t, 0.27, 0.47),
          kick = pulse(t, 0.47, 0.1);
        ink({ scaleX: 1 - 0.045 * kick });
        g(c, 0, 0, -0.9 * (1 - arcEnd) + 0.09 * kick, 1 - 0.05 * kick);
        arc(c, 0, 0, 21, 0.66, turn + 0.17, T, 6);
        p(c, T, D, 2, [11, 1], [31, -4], [24, 12]);
        if (bar > 0) {
          l(c, D, 12, [-19, -19], [-19 + 38 * bar, -19 + 38 * bar]);
          l(c, R, 8, [-19, -19], [-19 + 38 * bar, -19 + 38 * bar]);
          l(c, "#ffc3b7", 2, [-19, -20], [-19 + 30 * bar, -20 + 30 * bar]);
        }
        c.restore();
        for (let s of [-1, 1])
          for (let j = -1; j <= 1; j++)
            l(
              c,
              Y,
              3,
              [s * 33, 8 * j],
              [s * (34 + kick * 9), j * (9 + 5 * kick)],
            );
      },
      ({ c, t, ink }) => {
        const q = e(t, 0.06, 0.31),
          lock = e(t, 0.29, 0.46),
          impact = pulse(t, 0.46, 0.09);
        ink({ y: 0.03 * impact });
        for (const s of [-1, 1]) {
          g(c, (13 - 12 * q) * s, 0, 0, s, 1);
          for (let i = 0; i < 4; i++) {
            const x = 3 + i * 10;
            l(c, "#707ba2", 4.4, [x, 21], [x, -15]);
            p(c, "#9cb9d8", D, 1.6, [x - 4, -13], [x, -22], [x + 4, -13]);
          }
          l(c, "#93a8d4", 4, [2, -9], [36, -9]);
          l(c, "#93a8d4", 4, [2, 15], [36, 15]);
          c.restore();
        }
        g(c, 0, 2 + impact, 0, 0.5 + 0.5 * q);
        l(
          c,
          D,
          9,
          [-9, 0],
          [-9, -24 + 6 * lock, 9, -24 + 6 * lock, 9, -5 + 6 * lock],
        );
        l(
          c,
          W,
          5,
          [-9, 0],
          [-9, -24 + 6 * lock, 9, -24 + 6 * lock, 9, -5 + 6 * lock],
        );
        box(c, -15, -3, 30, 22, 4, Y);
        o(c, 0, 6, 4, 4, D);
        l(c, D, 4, [0, 6], [0, 13]);
        c.restore();
      },
      ({ c, t }) => {
        const tryIt = pulse(t, 0.24, 0.18) + pulse(t, 0.64, 0.18);
        const no = pulse(t, 0.34, 0.12) + pulse(t, 0.73, 0.13),
          turnAway = no * sin(31 * t);
        const x = -13 - 5 * no;
        g(c, x, 4, 0.18 * turnAway);
        o(c, 0, 12, 14, 10, "#ffd08b", D);
        p(
          c,
          "#e59649",
          D,
          2.5,
          [-19, -2],
          [-21, -23],
          [-8, -16],
          [5, -16],
          [19, -23],
          [18, -3],
          [22, 21, -21, 22, -19, -2],
        );
        for (const s of [-1, 1]) {
          p(c, "#f37c78", null, 0, [s * 16, -17], [s * 10, -13], [s * 16, -9]);
          l(c, D, 2.7, [s * 12, -7], [s * 6, -3], [s * 11, -2]);
          l(c, S, 2.4, [s * 15, 1], [s * 24, -1]);
          l(c, S, 2.4, [s * 15, 5], [s * 23, 7]);
        }
        o(c, 0, 3, 8, 5.5, W);
        p(c, "#873d52", null, 0, [-3, 0], [3, 0], [0, 3]);
        l(c, D, 2.3, [-4, 5], [0, 2, 4, 5]);
        c.restore();
        g(c, 28 - 15 * tryIt + 6 * no, 6 - tryIt * 4, 0.12 - 0.4 * no);
        l(c, "#91bbce", 5, [0, 2], [23, 0]);
        o(c, -2, -2, 7.8, 6.3, G, "#33704f", 1.8);
        p(c, "#b3e6ff", N, 2, [-14, -1], [10, -1], [7, 12, -11, 10, -14, -1]);
        c.restore();
        const pawX = x + 13 + 11 * no;
        l(c, "#e59649", 8, [x + 8, 19], [pawX, 11 - 8 * no]);
        o(c, pawX, 11 - 8 * no, 5.6, 6.4, W, D, 2);
        for (const s of [-1, 1])
          if (no > 0.04)
            l(
              c,
              R,
              3,
              [12, -11 + 3 * s],
              [12 + 9 * no, -11 + s * (3 + 5 * no)],
            );
      },
    ],
  },
  {
    id: "again",
    color: "#6bf5cf",
    duration: 2240,
    words: {
      es: [
        "otra vez",
        "de nuevo",
        "una vez más",
        "una y otra vez",
        "nuevamente",
      ],
      ca: [
        "un altre cop",
        "una altra vegada",
        "de nou",
        "un cop més",
        "una vegada més",
      ],
      en: [
        "again",
        "once more",
        "once again",
        "one more time",
        "over and over",
      ],
      ja: [
        "もう一度",
        "もういちど",
        "再び",
        "ふたたび",
        "また会おう",
        "また逢おう",
        "もう一回",
        "もういっかい",
        "何度でも",
        "なんどでも",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const q = (2 * t + 0.21) % 1,
          slide = e(q, 0, 0.49),
          back = e(q, 0.5, 0.77),
          climb = e(q, 0.77, 1);
        const x = -18 + 55 * slide - 72 * back + 17 * climb;
        const step = sin(40 * q),
          running = q > 0.5 && q < 0.99;
        const y =
          -4 +
          23 * e(slide, 0.08, 0.92) +
          5 * back -
          28 * climb -
          (running ? 2 * abs(step) : 0);
        const thump = pulse(q, 0.485, 0.07);
        ink({ y: 0.039 * thump });
        o(c, -1, 24, 49, 3.5, "#4b7a67");
        for (const s of [-1, 1]) {
          l(c, N, 5, [-22 + s * 7, -4], [-35 + s * 7, 23]);
          l(c, T, 3.1, [-22 + s * 7, -4], [-35 + s * 7, 23]);
        }
        for (let j = 0; j < 3; j++)
          l(c, Y, 3, [-32 - j * 4, 3 + 8 * j], [-18 - j * 4, 3 + 8 * j]);
        l(c, "#b55b49", 4, [-13, -3], [-13, 21]);
        l(c, T, 4, [-31, 3], [-28, -13, -21, -11], [-17, -9]);
        const ramp = [
          [-28, -4],
          [-19, -4],
          [3, -4, 10, 19, 31, 19],
          [42, 19],
        ];
        l(c, D, 8, ...ramp);
        l(c, "#fc5b62", 5, ...ramp);
        l(
          c,
          "#ffb376",
          1.6,
          [-28, -6],
          [-19, -6],
          [3, -6, 10, 17, 31, 17],
          [42, 17],
        );
        g(c, x, y, 0, q > 0.5 && q < 0.77 ? -1 : 1, 1);
        for (const s of [-1, 1]) {
          const footX = running ? 6 * s * step : 7 + 2 * s,
            footY = running ? -0.4 - 4 * max(0, s * step) : -1 - 2 * s;
          l(c, N, 4.5, [0, -6], [footX * 0.6, -5], [footX, footY]);
          l(c, W, 2.8, [footX - 1, footY], [footX + 2, footY]);
        }
        g(c, 0, -6 + thump, -0.21 * sin(slide * PI) + (running ? 0.16 : 0));
        box(c, -5, -8, 10, 10, 3, Y, D, 1.7);
        for (const s of [-1, 1]) {
          const hand = running ? -5 + 4 * step * s : -8 - 4 * sin(slide * PI);
          l(c, S, 3.6, [s * 4, -5], [s * 10, hand]);
        }
        o(c, 0, -11, 7.9, 7.5, S, D, 1.9);
        o(c, 3, -11, 1.6, 1.9, D);
        l(c, "#a14244", 1.6, [1, -8], [3, -5, 5, -8]);
        p(
          c,
          "#e63f63",
          D,
          1.7,
          [-8, -12],
          [-9, -23, 4, -23, 7, -14],
          [11, -14],
          [11, -11],
          [5, -12],
        );
        l(c, "#ffb36f", 1.8, [-5, -16], [-1, -18]);
        c.restore();
        c.restore();
        for (const s of [-1, 1]) glint(c, 36 + s * 12, 13, 6 * thump, Y);
      },
      ({ c, t, ink }) => {
        const q = ((t + 0.02) * 2) % 1,
          hop = abs(sin(PI * q * 2));
        const back = e(q, 0.04, 0.39) - e(q, 0.78, 1),
          ask = beat(q, 0.28, 0.55, 0.87);
        const x = -4 - 13 * back;
        const bob = (1 - back) * hop * 5 + ask * 3;
        ink({ y: -0.038 * ask });
        o(c, x, 22, 23, 4, "#574669");
        g(c, x, 4 - bob, 0.025 * sin(18 * t));
        l(c, "#aa643d", 8, [11, 6], [26, 9, 27, -4, 30 + 6 * sin(38 * t), -7]);
        l(c, W, 5.7, [29, -4], [30 + 6 * sin(38 * t), -7]);
        o(c, 4, 8, 15, 11, "#bf703c", D, 2.4);
        for (const s of [-1, 1]) {
          const paw = 17 - 3 * hop * (1 - back) - 9 * ask * (s < 0 ? 1 : 0);
          o(c, 8 * s, paw, 6, 4, W, D, 2.2);
        }
        g(c, -4, -6, 0.16 * ask - 0.14 * hop);
        for (const s of [-1, 1])
          o(
            c,
            s * 15,
            -3,
            7.6,
            12,
            "#90503b",
            D,
            2.1,
            s * (-0.42 - 0.35 * hop),
          );
        o(c, 0, 1, 17, 14.5, "#efac58", D, 2.3);
        p(
          c,
          W,
          null,
          0,
          [-3, -12],
          [3, -12],
          [2, -1, 10, 7],
          [0, 16, -10, 7],
          [-2, 0, -3, -12],
        );
        for (const s of [-1, 1]) {
          o(c, s * 7, 0, 2.4, 3.1, D);
          o(c, s * 7 - 0.7, -1, 1, 1, W);
        }
        o(c, 0, 6, 7, 5, W);
        o(c, 0, 4, 3.8, 2.6, D);
        if (ask > 0.15) o(c, 1, 12, 3.6, 4 * ask, R, D, 1.6);
        const drop = e(q, 0.31, 0.51) - e(q, 0.74, 0.98);
        g(c, -4, 10 + 16 * drop, -0.085 + 0.15 * drop);
        l(c, D, 8, [-21, 0], [20, 0]);
        l(c, "#c2824d", 4.5, [-21, 0], [20, 0]);
        l(c, "#c2824d", 3.5, [-15, 0], [-18, -6]);
        o(c, 20, 0, 2.3, 2.9, "#ffdd8a");
        c.restore();
        c.restore();
        c.restore();
        g(c, 42, -7, 0.15 - 0.25 * ask, 0.86 + 0.09 * ask);
        arc(c, 0, 0, 13, -0.18, 1.49 * PI, T, 3.5);
        p(c, T, null, 0, [-2, -20], [8, -13], [-2, -6]);
        heart(c, 0, 0, 5 + 2 * ask);
        c.restore();
      },
      ({ c, t, ink }) => {
        const bounce = abs(sin((t + 0.016) * PI * 3)),
          strike = (1 - bounce) ** 4;
        const y = 3 - 21 * bounce,
          x = 11 * sin(3 * PI * t);
        ink({ y: 0.029 * strike });
        l(c, "#dbb0fa", 1.8, [-3, 14], [-20 + 10 * bounce, 5, x, y]);
        g(c, 0, 13 + 3 * strike, 0.09 * sin(6 * PI * t));
        box(c, 7, -3, 34, 8, 3, "#cf733e");
        o(c, -9, 2, 23, 8, "#c57944", D, 2.2);
        o(c, -9, -1, 23, 7.3, "#ffb751", D, 2.1);
        o(c, -9, -2, 18, 4.4, R);
        c.restore();
        o(c, x, y, 9 + 2 * strike, 9 - 2 * strike, "#42dbcf", D, 2.4);
        o(c, x - 3, y - 3, 3.5, 2, W, null, 0, -0.6);
        for (const s of [-1, 1]) glint(c, x + 18 * s, y + 2, 6 * strike, Y);
      },
    ],
  },
  {
    id: "someday",
    color: "#a7eace",
    duration: 2520,
    words: {
      es: [
        "algún día",
        "algún día de estos",
        "un día de estos",
        "tarde o temprano",
      ],
      ca: ["algun dia", "un dia o altre", "un dia d’aquests", "tard o d’hora"],
      en: ["someday", "some day", "one day", "sooner or later"],
      ja: ["いつか", "いつの日か", "いつのひか", "いつの日にか", "そのうち"],
    },
    scenes: [
      ({ c, t }) => {
        const u = e(t, 0, 1),
          s = sin(14 * t);
        sun(c, 40, -15, 9, t);
        o(c, 26, 2, 20, 5, Y, "#ac674a", 1.8);
        l(c, "#b77040", 3.9, [25, 1], [20, -7, 23, -13]);
        for (const r of [-2.8, -1.8, 0, 1]) leaf(c, 23, -13, r, 0.56);
        wave(c, 7, t + 0.3, "#5095dd");
        g(c, -25 + 31 * u, 9 + 2 * s, 0.96 + 0.18 * s, 1 - 0.27 * u);
        box(c, -5, -23, 10, 9, 2, "#b97141");
        p(
          c,
          "#60d4cd",
          D,
          2.4,
          [-6, -16],
          [6, -16],
          [6, -9],
          [11, -4],
          [11, 14],
          [11, 18, -11, 18, -11, 14],
          [-11, -4],
          [-6, -9],
        );
        box(c, -7, -3, 14, 16, 2, W, "#487487", 1.6);
        heart(c, 0, 5, 4.7);
        l(c, "#b4ffff", 2.8, [-6, -15], [6, -15]);
        c.restore();
        wave(c, 19, t, B, 4.8);
        wave(c, 24, t + 0.15, "#baf3ff", 2.4, 34);
      },
      ({ c, t }) => {
        const q = e(t, 0.39, 0.7),
          x = -24 + 5 * sin(t * 9);
        l(c, "#69cc8c", 3.9, [-34, 24], [-21, 16, x, -6]);
        leaf(c, -29, 19, 0.17, 1);
        for (let i = 0; i < 13; i++) {
          const a = (turn * i) / 13;
          const wind =
            i === 0
              ? e(t, 0.02, 0.4)
              : i < 5
                ? e(t, 0.09 + 0.075 * i, 0.64 + 0.065 * i)
                : 0;
          const dx =
            i === 0
              ? x + 13 + (20 - x) * wind
              : x + cos(a) * 13 + wind * (50 - 4 * i);
          const dy =
            -6 +
            sin(a) * 13 +
            sin(wind * 6 + i) * 5 * wind -
            (i > 1 ? 11 : 0) * wind +
            (i === 0 ? 21 * wind ** 4 : 0);
          g(c, dx, dy, a + 1.57 + wind * 1.8, i === 0 ? 1 - q : 1);
          l(c, "#ffe5ac", 1.6, [0, 0], [0, 11]);
          l(c, W, 2.6, [-4, -2], [0, 2, 4, -2]);
          c.restore();
        }
        o(c, x, -6, 4.9, 4.9, Y);
        o(c, 33, 20, 18, 4, "#bc7854", D, 2);
        if (q > 0.01) {
          g(c, 33, 20, -0.13 * sin(t * 11), q);
          l(c, "#50b672", 3.3, [0, 0], [0, -16]);
          leaf(c, 0, -11, -0.31, 0.9);
          g(c, 0, -6, 0.29, -0.74, 0.74);
          leaf(c, 0, 0, -0.05, 1);
          c.restore();
          c.restore();
        }
        glint(c, 39, -15, 6 * q, Y);
      },
      ({ c, t }) => {
        const open = e(t, 0.08, 0.29),
          castle = e(t, 0.2, 0.51);
        g(c, -19, 7, 0, 1, 1);
        p(c, "#b26a46", D, 2.5, [-22, -4], [21, -4], [18, 16], [-19, 16]);
        g(c, -21, -4, -0.57 * open);
        box(c, 0, -9, 43, 11, 4, "#dc8440");
        l(c, Y, 2.5, [6, -6], [36, -6]);
        c.restore();
        box(c, -5, -3, 10, 10, 2, Y);
        o(c, 0, 1, 1.9, 1.9, D);
        c.restore();
        if (castle) {
          g(c, 21, -4 + 0.8 * sin(13 * t), 0, castle);
          for (const i of [-1, 0, 1]) {
            const h = i ? 8 : 15;
            box(c, 10 * i - 6, -h + 5, 12, h + 7, 1.5, "#ffe6b9", N, 1.8);
            p(
              c,
              i ? R : V,
              N,
              1.8,
              [10 * i - 8, -h + 5],
              [10 * i, -h - 6],
              [10 * i + 8, -h + 5],
            );
            o(c, 10 * i, -h + 10, 1.7, 2.7, N);
          }
          cloud(c, 1, 16, 1.15);
          c.restore();
        }
        for (let i = 0; i < 3; i++)
          glint(
            c,
            -15 + i * 12,
            -10 - i * 5,
            5 * pulse(t, 0.27 + 0.09 * i, 0.2),
            Y,
          );
      },
      ({ c, t, fran }) => {
        const q = e(t, 0.09, 0.43),
          dream = pulse(t, 0.61, 0.24);
        fran(
          -28,
          4 - 2 * dream,
          0.9,
          0.09 - 0.16 * q,
          dream > 0.53 ? "love" : "think",
        );
        for (let i = 0; i < 2; i++) {
          const d = (i + 2) * e(t, 0.03 + i * 0.06, 0.21 + i * 0.08);
          o(c, -10 + 8 * i, 10 - 5 * i, d, d, W);
        }
        if (q > 0) {
          g(c, 23, -4 + 2 * sin(t * 8), 0.035 * sin(9 * t), q);
          p(
            c,
            "#f1f9ff",
            "#83badc",
            2.4,
            [-23, 3],
            [-30, -2, -23, -12, -17, -11],
            [-17, -22, -2, -23, 3, -17],
            [13, -23, 24, -14, 21, -5],
            [31, 1, 23, 15, 15, 13],
            [8, 22, -3, 18, -7, 14],
            [-18, 20, -28, 13, -23, 3],
          );
          box(c, -11, -4, 22, 15, 1.8, Y, D, 1.9);
          p(c, R, D, 2.1, [-15, -3], [0, -14], [15, -3]);
          box(c, -4, 2, 7, 9, 1.4, "#a46039", D, 1.5);
          o(c, 7, 3, 2.5, 2.5, B, N, 1.3);
          l(c, "#65bb62", 3, [-14, 11], [14, 11]);
          c.restore();
        }
      },
      ({ c, t }) => {
        const wish = e(t, 0.09, 0.4),
          lift = sin(t * 9);
        p(
          c,
          "#54b56e",
          "#23544d",
          2,
          [-51, 13],
          [-34, 6, -11, 11, 0, 18],
          [-14, 28, -35, 29, -51, 13],
        );
        l(c, "#c9f985", 2, [-43, 15], [-18, 21, -4, 18]);
        for (let i = 0; i < 4; i++) {
          const x = -41 + 7 * i,
            y = 8 + 3 * sin(i * 1.8 + 16 * t);
          o(c, x, y + 6, 2.5, 3.7, "#84413a");
          o(
            c,
            x,
            y,
            6 + i * 0.66,
            6 + i * 0.4,
            i % 2 ? "#96d85f" : "#b7e979",
            D,
            1.8,
          );
          o(c, x - 2, y - 2.4, 2, 1.3, "#eeff9b");
        }
        g(c, -16, 3 - 3 * wish + 1.5 * lift, -0.07 - 0.13 * wish);
        for (const s of [-1, 1]) {
          l(c, "#88be76", 2.5, [4 * s, -8], [7 * s, -15]);
          o(c, 7 * s, -15, 2.6, 2.6, Y, D, 1.5);
        }
        o(c, 0, 0, 10.6, 10.2, "#b0ea72", D, 2.2);
        for (const s of [-1, 1]) {
          o(c, 2 + s * 4, -2, 1.8, 2.5, D);
          o(c, s * 7, 2, 2.3, 1.5, "#fc9c6c");
        }
        l(c, D, 1.8, [-2, 3], [1, 7, 5, 2]);
        c.restore();
        if (wish > 0.01) {
          o(c, -1, 1, 2 * wish, 2 * wish, W);
          o(c, 4, -4, 3.2 * wish, 3.2 * wish, W);
          g(c, 29, -3 + 1.2 * lift, 0, wish);
          p(
            c,
            "#fcfbf0",
            "#88cfe1",
            2.5,
            [-21, 1],
            [-29, -9, -17, -18, -12, -16],
            [-10, -24, 5, -24, 9, -17],
            [17, -20, 24, -12, 21, -6],
            [31, 0, 23, 13, 17, 12],
            [12, 22, -2, 20, -6, 14],
            [-14, 21, -27, 12, -21, 1],
          );
          g(c, 1, -2 + 1.8 * sin(t * 15), 0.15 * sin(t * 12));
          for (const s of [-1, 1]) {
            g(c, 0, 0, 0, s * (0.73 + 0.27 * cos(32 * (t - 0.48))), 1);
            p(
              c,
              "#ff9d47",
              "#793050",
              1.8,
              [0, 0],
              [4, -17, 21, -16, 15, -4],
              [13, 0, 8, 2, 1, 3],
            );
            p(
              c,
              R,
              "#8a3655",
              1.8,
              [0, 1],
              [18, -1, 15, 14, 7, 12],
              [2, 11, 1, 6, 0, 1],
            );
            o(c, 10, -6, 3, 2.9, Y);
            l(c, D, 1.6, [0, -3], [3, -9]);
            c.restore();
          }
          o(c, 0, 1, 2.4, 8, D);
          c.restore();
          c.restore();
        }
      },
    ],
  },
  {
    id: "past",
    color: "#ebbe93",
    duration: 2440,
    words: {
      es: [
        "el pasado",
        "mi pasado",
        "tu pasado",
        "nuestro pasado",
        "en el pasado",
        "del pasado",
        "tiempos pasados",
        "antaño",
      ],
      ca: [
        "el passat",
        "meu passat",
        "teu passat",
        "nostre passat",
        "del passat",
        "temps passats",
        "temps enrere",
        "antany",
      ],
      en: [
        "the past",
        "my past",
        "your past",
        "our past",
        "in the past",
        "long ago",
        "back then",
        "bygone days",
      ],
      ja: [
        "過去",
        "かこ",
        "昔",
        "むかし",
        "あの頃",
        "あのころ",
        "あの日",
        "あのひ",
        "かつて",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const q = e(t, 0.04, 0.59),
          x = -23 + 47 * q;
        p(
          c,
          "#bc8050",
          D,
          2.5,
          [-36, 12],
          [-30, -15],
          [-9, -25],
          [14, -18],
          [26, 2],
          [19, 18],
          [-5, 25],
          [-30, 21],
        );
        g(c, -6, 0, -0.13);
        p(c, "#ffdf9f", "#865135", 1.8, [10, 0], [22, -11], [21, 0], [22, 10]);
        for (let i = 0; i < 4; i++) {
          const x = i * 5 - 7,
            h = 11 - abs(i - 1) * 2;
          for (const s of [-1, 1]) l(c, "#ffeab9", 3, [x, 0], [x + 3, s * h]);
        }
        l(c, "#f8cd87", 4, [-16, 0], [14, 0]);
        p(
          c,
          "#fff0bf",
          "#88573e",
          1.8,
          [-10, -12],
          [-10, 11],
          [-23, 10, -24, 0],
          [-22, -9, -10, -12],
        );
        o(c, -17, -3, 2.8, 2.8, "#7d503d");
        c.restore();
        for (let i = 0; i < 13; i++) {
          const a = i * 2.4,
            d = 8 + 15 * abs(sin(i));
          if (cos(a) * d > x + 4)
            o(c, -6 + cos(a) * d, sin(a) * d * 0.69, 5, 4, "#c58752");
        }
        g(c, x, 4 * sin(t * 16), 0.88 + 0.21 * sin(16 * t));
        box(c, -4, -28, 8, 24, 4, "#ec6250");
        box(c, -8, -9, 16, 8, 2, "#7babb7");
        p(c, W, D, 2, [-7, -1], [7, -1], [11, 11], [5, 9], [3, 12], [-11, 10]);
        c.restore();
      },
      ({ c, t }) => {
        const lit = e(t, 0.09, 0.27),
          flick = 0.85 + 0.15 * sin(t * 46);
        const reach = e(t, 0.09, 0.35);
        if (lit > 0.01) {
          g(c, -6, 6, 0, reach, 1);
          c.globalAlpha *= lit * flick;
          p(c, "#ffe29869", null, 0, [0, -5], [59, -25], [59, 17], [0, 5]);
          box(c, 12, -26, 45, 43, 3, "#ffe6ab", "#925545", 2);
          o(c, 46 - 8 * t, -16, 6, 6, "#f9ba65");
          p(
            c,
            "#dc955d",
            null,
            0,
            [13, 12],
            [28, -11, 40, 1],
            [56, -4],
            [56, 15],
            [13, 15],
          );
          for (let i = 0; i < 2; i++) {
            g(c, 29 + 12 * i, 5, 0, 1 - i * 0.24);
            o(c, 0, -10, 5.5, 5.5, "#854531");
            box(c, -4, -6, 8, 12, 3, "#854531", null);
            for (const s of [-1, 1]) {
              const hand = i === 1 && s === 1;
              l(
                c,
                "#854531",
                3,
                [0, -5],
                [s * 7, hand ? -12 + 3 * sin(19 * t) : 0],
              );
              l(c, "#854531", 3, [0, 4], [s * 3, 10]);
            }
            c.restore();
          }
          c.restore();
        }
        g(c, -27, 6, 0.05 * sin(9 * t));
        for (const s of [-1, 1]) {
          l(c, "#bea173", 4, [s * 7, 8], [s * 14, 18]);
          g(c, s * 11, -19, s * turn * t * 1.5);
          o(c, 0, 0, 11, 11, "#91abd1", D, 2);
          for (let i = 0; i < 4; i++)
            o(c, 5.6 * cos(i * PI * 0.5), 5.6 * sin(i * PI * 0.5), 2.8, 2.8, N);
          o(c, 0, 0, 1.9, 1.9, W);
          c.restore();
        }
        box(c, -19, -10, 34, 22, 5, "#5d5795", D, 2.5);
        p(c, "#7eb2ca", D, 2, [13, -4], [23, -8], [23, 9], [13, 5]);
        l(c, Y, 3, [23, -6], [23, 7]);
        o(c, -10, 1, 4, 4, R, D, 1.9);
        for (let i = 0; i < 3; i++)
          l(c, "#c8c7ed", 2, [-1, -4 + i * 4], [8, -4 + i * 4]);
        c.restore();
      },
      ({ c, t }) => {
        const q = beat(t, 0.06, 0.46, 1),
          a = sin(9 * t);
        for (const s of [-1, 1]) {
          g(c, s * 4, 6, s * 0.11);
          box(c, -30, -14, 60, 30, 3, s < 0 ? "#b0724e" : "#dda76b", D, 2.4);
          c.restore();
        }
        g(c, 0, 4, -0.07);
        p(
          c,
          "#e7aa69",
          D,
          2.3,
          [-29, -11],
          [0, -11 - 17 * q],
          [29, -11],
          [29, 15],
          [-29, 15],
        );
        box(c, -24, -9 - 12 * q, 48, 21, 2, "#ffefc8", "#a86a48", 1.7);
        g(c, -2, 2 - 12 * q, 0.13 * a);
        l(c, "#6a9e57", 3, [8, 9], [-2, 4, -5, -4]);
        leaf(c, 2, 6, 0.29, 0.56);
        for (let i = 0; i < 5; i++) {
          const u = (i * turn) / 5;
          o(
            c,
            -6 + 5 * cos(u),
            -4 + 5 * sin(u),
            4.6,
            3.4,
            "#8bb9fc",
            N,
            1.3,
            u,
          );
        }
        o(c, -6, -4, 3, 3, Y);
        c.restore();
        p(
          c,
          "#f3c784",
          D,
          2.1,
          [-29, -10],
          [0, 4],
          [29, -10],
          [29, 16],
          [-29, 16],
        );
        l(c, "#ab5f39", 2, [-27, 14], [-9, 2]);
        l(c, "#ab5f39", 2, [27, 14], [9, 2]);
        o(c, 0, 6, 6.6, 6.6, "#d84c4f", "#84403a", 2);
        o(c, 0, 6, 3.5, 3.5, null, "#ffac78", 1.6);
        c.restore();
      },
      ({ c, t }) => {
        const play = beat(t, 0.07, 0.33, 0.95),
          lilt = play * sin(18 * t);
        box(c, -31, 9, 56, 16, 4, "#94503e");
        box(c, -25, 14, 44, 6, 2, "#d77d49", D, 1.6);
        o(c, -6, 8, 23, 5, N, D, 2.1);
        o(c, -6, 8, 9, 2.8, R);
        o(c, -6 + 16 * sin(23 * t), 8 + 3 * cos(23 * t), 3, 1.2, W);
        l(c, Y, 4.1, [19, 10], [19, -4], [-2, -2 + 8 * play]);
        l(c, "#aa6633", 6, [18, 10], [39, -10, 14, -11]);
        g(c, 10, -10, lilt * 0.09);
        p(
          c,
          "#e79741",
          D,
          2.2,
          [11, 1],
          [1, 0, -4, 10, -13, 12],
          [-23, 1, -18, -13, -11, -15],
          [-3, -6, 5, -5, 11, -4],
        );
        o(c, -13, -1, 8.3, 13.7, "#8d483d", D, 2.1, 0.22);
        o(c, -13, -1, 6, 10, "#d46738", Y, 2.4, 0.22);
        c.restore();
        for (let i = 0; i < 2; i++) {
          const u = (t * 1.8 + i * 0.49) % 1;
          const s = play * sin(PI * u);
          if (s > 0.04)
            note(
              c,
              -18 - 28 * u,
              -5 - 8 * u,
              s,
              i ? B : Y,
              -0.26 + 0.21 * lilt,
            );
        }
      },
    ],
  },
  {
    id: "early",
    color: "#f4c97c",
    duration: 2080,
    words: {
      es: ["temprano", "muy temprano", "a primera hora", "de madrugada"],
      ca: ["ben d’hora", "d’hora", "de bon matí", "a primera hora"],
      en: ["early", "so early", "bright and early", "ahead of time"],
      ja: ["早起き", "はやおき", "早めに", "はやめに", "早朝", "そうちょう"],
    },
    scenes: [
      ({ c, t }) => {
        const pull = beat(t, 0.07, 0.46, 0.84),
          beakX = 3 - 6 * pull,
          beakY = 14 - 16 * pull;
        sun(c, 32, -12, 11, t);
        o(c, 1, 21, 41, 5, "#81cb72", D, 2);
        l(c, "#9d3b53", 6, [19, 19], [22, 12, 9, 19 - 9 * pull, beakX, beakY]);
        l(
          c,
          "#ff8a93",
          3.6,
          [19, 19],
          [22, 12, 9, 19 - 9 * pull, beakX, beakY],
        );
        for (const x of [-25, -16]) l(c, A, 3.4, [x, 10], [x, 18], [x + 4, 18]);
        p(
          c,
          "#995642",
          D,
          2.1,
          [-28, 9],
          [-41, -5],
          [-29, -1],
          [-33, -8],
          [-19, 3],
        );
        o(c, -20, 4, 14, 12, "#ed9952", D, 2.3);
        o(c, -23, 3, 10, 6, "#ae5541", D, 1.9, 0.43 + pull * 0.54);
        g(c, beakX - 11, beakY - 5, 0.45 - 0.37 * pull);
        o(c, 0, 0, 10, 10, Y, D, 2.3);
        p(c, A, D, 1.7, [7, 0], [16, 5], [6, 6]);
        o(c, 4, -2, 2, 2.4, D);
        c.restore();
      },
      ({ c, t, ink }) => {
        const ring = beat(t, 0.07, 0.26, 0.81),
          shiver = sin(69 * t) * ring;
        ink({ rotate: 0.025 * shiver });
        dawn(c, -34, -12, 11, t, e(t, 0.19, 0.55));
        g(c, 5 + 1.3 * shiver, 2, 0.087 * shiver);
        for (const s of [-1, 1]) {
          l(c, "#a6d8df", 4.3, [9 * s, 14], [14 * s, 21]);
          o(c, 13 * s, -16, 9, 5.6, R, D, 2.2, s * 0.51);
        }
        o(c, 0, 0, 18.5, 18.5, "#e44451", D, 2.6);
        o(c, 0, 0, 14.4, 14.4, W, D, 1.8);
        l(c, D, 3, [0, -10], [0, 0], [-3, 7]);
        o(c, 0, 0, 2.7, 2.7, R);
        c.restore();
        for (let i = 0; i < 3; i++)
          l(c, Y, 3, [32, 5 * i - 8], [36 + 10 * ring, 10 * i - 14]);
      },
    ],
  },
  {
    id: "late",
    color: "#ff8666",
    duration: 2180,
    words: {
      es: [
        "tarde",
        "demasiado tarde",
        "llego tarde",
        "llegas tarde",
        "a destiempo",
        "tan tarde",
        "se hace tarde",
      ],
      ca: ["tard", "massa tard", "faig tard", "fas tard", "a deshora"],
      en: ["late", "too late", "running late", "overdue"],
      ja: [
        "もう遅い",
        "もうおそい",
        "遅くなる",
        "おそくなる",
        "遅すぎる",
        "おそすぎる",
        "遅刻",
        "ちこく",
        "手遅れ",
        "ておくれ",
      ],
    },
    scenes: [
      ({ c, t, fran }) => {
        const q = e(t, 0.12, 0.83),
          h = abs(sin(21 * t));
        fran(-33 + 15 * q, 2 - 4 * h, 0.94, 0.11, "surprise");
        g(c, -13 + 15 * q, -1 - 3 * h, 0.43 + 0.32 * sin(23 * t));
        box(c, -4, -1, 9, 16, 3, V);
        o(c, 0, -5, 5.2, 6.6, S, D, 2);
        c.restore();
        g(c, 13 + 23 * q, 4 + sin(29 * t), 0, 1 - 0.23 * q);
        box(c, -23, -17, 46, 30, 6, Y);
        for (let i = -1; i <= 1; i++)
          box(c, i * 13 - 5, -13, 11, 13, 2, "#6dbfe0", N, 1.9);
        l(c, R, 3, [-20, 5], [20, 5]);
        for (const s of [-1, 1]) wheel(c, s * 13, 13, 5.7, 30 * t);
        c.restore();
        for (let i = 0; i < 2; i++)
          l(c, B, 2.7, [-52, -14 + 6 * i], [-48 + 7 * q, -9 + 5 * i]);
      },
      ({ c, t }) => {
        const a = turn * t * 3.2,
          x = -10 + 26 * e(t, 0.05, 0.88);
        for (let i = 0; i < 3; i++)
          l(
            c,
            i === 1 ? Y : B,
            2.6,
            [x - 40, -10 + i * 8],
            [x - 24 + 3 * sin(a + i), -10 + i * 8],
          );
        g(c, x, -3 - 2 * abs(sin(a)), 0.13);
        for (const s of [-1, 1]) {
          const u = s * 15 * sin(a),
            v = 23 - 6 * max(0, s * cos(a));
          l(c, N, 4, [s * 5, 11], [u, v]);
          box(c, u - 3, v - 2, 13, 6, 3, R);
        }
        box(c, -5, -20, 10, 6, 2, Y);
        o(c, 0, 0, 17, 17, Y, D, 2.6);
        o(c, 0, 0, 13, 13, W, N, 1.7);
        l(c, D, 2.7, [8, -1], [0, 0], [10 * sin(a), -10 * cos(a)]);
        o(c, 0, 0, 2.4, 2.4, R);
        o(c, 18, -9 + 4 * sin(a), 2.6, 4.1, B, null, 0, 0.58);
        c.restore();
      },
    ],
  },
  {
    id: "year",
    color: "#e8c46f",
    duration: 2540,
    words: {
      es: ["año", "años", "este año", "cada año", "año tras año", "año nuevo"],
      ca: ["any", "anys", "enguany", "aquest any", "cada any", "any nou"],
      en: [
        "year",
        "years",
        "this year",
        "every year",
        "year after year",
        "new year",
      ],
      ja: [
        "年",
        "一年",
        "いちねん",
        "今年",
        "ことし",
        "毎年",
        "まいとし",
        "まいねん",
        "来年",
        "らいねん",
        "去年",
        "きょねん",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const q = e(t, 0.01, 0.98);
        o(c, 0, 0, 39, 17, null, "#8ebdea", 1.7);
        for (let i = 0; i < 12; i++) {
          const a = (i * turn) / 12;
          o(c, 39 * cos(a), 17 * sin(a), 2.7, 2.7, i < 12 * q ? Y : V, D, 1.4);
        }
        const orbit = () =>
          planet(c, 39 * cos(turn * q), 17 * sin(turn * q), 9.6, 3 * t);
        if (q > 0.5) orbit();
        sun(c, 0, 0, 19, t);
        if (q <= 0.5) orbit();
      },
      ({ c, t }) => {
        const season = min(3, Math.floor(t * 4)),
          breeze = sin(t * 14);
        o(
          c,
          0,
          22,
          31,
          5,
          [G, "#54c679", "#cf7939", "#bfedff"][season],
          D,
          1.9,
        );
        p(
          c,
          "#9f5f3d",
          D,
          2.3,
          [-8, 23],
          [-1, 9, -7, -3],
          [-13, -9],
          [0, -5],
          [12, -13],
          [4, 4, 7, 20],
          [10, 23],
        );
        for (let i = 0; i < 5; i++) {
          const stage = max(0, min(3, Math.floor(t * 4 + 0.21 - i * 0.105)));
          const x = i * 9 - 18 + 2 * breeze,
            y = -14 + 2.3 * (i - 2) ** 2;
          o(
            c,
            x,
            y,
            11,
            11,
            ["#ffb2bc", "#65d675", "#ff983d", "#82a6be"][stage],
            D,
            1.9,
          );
          if (stage === 3) o(c, x, y - 4, 10, 7, "#f0feff");
          else if (stage === 1) {
            o(c, x - 3, y + 3, 4, 4, R, "#b04041", 1.6);
            l(c, "#644126", 1.6, [x - 3, y], [x - 1, y - 4]);
          } else {
            o(c, x - 2, y - 3, 3.9, 2.5, stage ? Y : W, null, 0, -0.42);
            o(c, x + 3, y + 3, 2, 2, stage ? R : W);
          }
        }
        for (let i = 0; i < 5; i++) {
          const u = (t * 3 + 0.21 * i) % 1;
          o(
            c,
            (i % 2 ? 1 : -1) * (26 + 10 * u) + 4 * sin(u * 9),
            -10 + 32 * u,
            3,
            2,
            ["#ffb2bc", "#8ce577", Y, W][season],
            null,
            0,
            11 * u,
          );
        }
      },
      ({ c, t }) => {
        const age = e(t, 0.02, 0.88),
          s = 0.73 + 0.27 * age;
        g(c, -3, 0, -0.06 + 0.11 * sin(t * 6), s);
        p(
          c,
          "#8b4a36",
          D,
          2.5,
          [-34, 0],
          [-26, -18, -3, -24, 20, -21],
          [38, -15, 42, 9, 24, 19],
          [9, 29, -35, 21, -34, 0],
        );
        o(c, 0, -3, 32, 19, "#f5c374", "#a15f3d", 2);
        for (let i = 1; i <= 5; i++) {
          const q = e(age, (i - 1) / 6, i / 5);
          if (!q) continue;
          g(c, -2, -2, -0.06 * i, 1, 0.58);
          arc(c, 0, 0, i * 5, 0.1, 0.1 + turn * q, "#b6673f", 2.8);
          c.restore();
        }
        o(c, -2, -2, 2.6, 1.9, "#774337");
        l(c, "#7c4d34", 2.7, [31, 1], [25, -2], [18, 0]);
        leaf(c, 25, -9, 0.05 + 0.16 * sin(t * 11), 0.74 + 0.25 * age);
        c.restore();
      },
    ],
  },
  {
    id: "moment",
    color: "#78e9fc",
    duration: 2130,
    words: {
      es: [
        "momento",
        "momentos",
        "instante",
        "instantes",
        "un ratito",
        "por un momento",
        "al instante",
      ],
      ca: [
        "moment",
        "moments",
        "instant",
        "instants",
        "un moment",
        "un instant",
        "una estona",
      ],
      en: ["moment", "moments", "instant", "for a moment", "split second"],
      ja: ["瞬間", "しゅんかん", "一瞬", "いっしゅん", "ひととき", "この瞬間"],
    },
    scenes: [
      ({ c, t }) => {
        const q = e(t, 0.05, 0.7),
          pop = e(t, 0.64, 0.89),
          x = 11 * sin(t * 7);
        if (pop < 0.12) {
          const r = 11 + 12 * q;
          o(c, x, 3 - 5 * q, r, r, "#699cff55", "#83dcff", 2.5);
          arc(c, x, 3 - 5 * q, r - 3, -2.75, -1.85, W, 3.6);
          arc(c, x, 3 - 5 * q, r - 3, 0.34, 1.19, "#ffacdf", 2.8);
          o(c, x + r * 0.4, 3 - 5 * q - r * 0.67, 2, 2, W);
        }
        heart(c, x, 3 - 6 * q, 5 + 5 * q - 4 * pop, R, 0.13 * sin(13 * t));
        for (let i = 0; i < 8; i++) {
          const a = (i * turn) / 8;
          const d = 22 + 24 * pop;
          glint(
            c,
            x + d * cos(a),
            -2 + (18 + 6 * pop) * sin(a),
            5 * sin(PI * pop),
            i % 2 ? T : W,
          );
        }
        for (let i = 0; i < 3; i++)
          o(
            c,
            31 + 6 * i,
            -18 + 14 * i + 3 * sin(7 * t + i),
            3 + i,
            3 + i,
            "#709afd55",
            i % 2 ? W : B,
            1.8,
          );
      },
      ({ c, t, ink }) => {
        const click = pulse(t, 0.43, 0.085),
          flash = pulse(t, 0.47, 0.13),
          q = e(t, 0.11, 0.43);
        ink({ scale: 1 + 0.034 * flash });
        g(c, 0, 1.8 * click, -0.05 + 0.08 * q);
        box(c, -16, -23, 28, 10, 3, "#87a8ba");
        box(c, 17, -21 + 3 * click, 11, 8, 2, R);
        box(c, -34, -16, 68, 38, 6, "#9ad3df");
        box(c, -33, -4, 66, 18, 2, "#377ca7", null);
        box(c, -28, -12, 13, 7, 2, W);
        o(c, 2, 3, 17.3, 17.3, N, D, 2.5);
        o(c, 2, 3, 13, 13, "#265192", "#a0f6eb", 2.4);
        o(c, 2, 3, 8 - 6 * click, 8 - 6 * click, D);
        o(c, -2, -2, 3, 2.2, W);
        glint(c, 7, 9, 3.5 + 3 * flash, T);
        c.restore();
        glint(c, -21, -9, 18 * flash);
        for (const s of [-1, 1]) {
          l(c, Y, 2.8, [s * 40, -8], [s * (42 + 7 * flash), -10 - 6 * flash]);
          l(c, Y, 2.8, [s * 40, 5], [s * (42 + 7 * flash), 7 + 6 * flash]);
        }
      },
      ({ c, t, ink }) => {
        const dash = e(t, 0.12, 0.81),
          blink = pulse(t, 0.29, 0.082) + pulse(t, 0.74, 0.084);
        const h = 1 - 0.96 * blink,
          x = -9 + 17 * dash;
        ink({ scaleY: 1 - 0.055 * blink });
        g(c, 0, 0, 0.036 * sin(10 * t));
        if (h > 0.09) {
          p(
            c,
            W,
            D,
            3,
            [-38, 2],
            [-21, -27 * h, 16, -28 * h, 38, 2],
            [19, 25 * h, -18, 27 * h, -38, 2],
          );
          c.save();
          c.clip();
          o(c, x, 0, 17, 19, "#329ec3", N, 2.4);
          o(c, x, 1, 10.6, 13, D);
          o(c, x - 5, -6, 4.6, 5, W);
          o(c, x + 5, 7, 2.6, 2.6, T);
          c.restore();
        }
        l(c, "#71548e", 4.9, [-38, 2], [-22, -27 * h, 16, -28 * h, 38, 2]);
        for (let i = -1; i <= 1; i++) {
          const a = i * 18,
            b = 1 - (20 - 4 * abs(i)) * h;
          l(c, "#b694d9", 3.7, [a, b], [a + 5 * i, b - 7 * h]);
        }
        c.restore();
        const flash = pulse(t, 0.49, 0.27),
          star = -44 + 88 * dash;
        if (flash > 0.01) {
          l(c, "#ffe688", 3, [star - 17 * flash, 3], [star, -7]);
          glint(c, star, -7, 12 * flash, Y);
          glint(c, star, -7, 6 * flash, W);
        }
      },
    ],
  },
  {
    id: "minute",
    color: "#f89974",
    duration: 2110,
    words: {
      es: ["minuto", "minutos", "un minuto", "minutito"],
      ca: ["minut", "minuts", "un minut", "minutet"],
      en: ["minute", "minutes", "a minute", "one minute"],
      ja: ["一分間", "いっぷんかん", "一分", "いっぷん", "数分", "すうふん"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const press = pulse(t, 0.15, 0.1) + pulse(t, 0.83, 0.09);
        const tick = e(t, 0.12, 0.84),
          ring = pulse(t, 0.82, 0.14);
        ink({ y: 0.04 * press });
        g(c, 0, 4 + press * 1.6, 0.1 * sin(9 * t) + 0.07 * ring * sin(51 * t));
        for (const s of [-1, 1]) {
          g(c, 0, 0, s * 0.69);
          box(c, -4, -29, 8, 11, 2, s === 1 ? R : B);
          c.restore();
        }
        box(c, -4, -29, 8, 11, 2, "#96bbdf");
        box(c, -8, -33 + 3 * press, 16, 7, 2, Y);
        o(c, 0, 0, 23, 23, "#80e4f1", D, 2.5);
        clockFace(c, 19, -0.91 + 0.64 * tick, turn * tick);
        if (tick > 0.01)
          arc(c, 0, 0, 21, -PI * 0.5, turn * tick - PI * 0.5, Y, 3.3);
        c.restore();
        for (const s of [-1, 1])
          for (let i = -1; i <= 1; i++) {
            const q = ring + 0.5 * pulse(t, 0.16, 0.11);
            if (q > 0.04)
              l(c, Y, 3, [30 * s, i * 6], [s * (30 + 11 * q), i * (6 + 6 * q)]);
          }
      },
      ({ c, t }) => {
        const q = e(t, 0.12, 0.82),
          flip = e(t, 0.78, 1);
        g(c, 0, 0, 0.08 * sin(12 * t) + PI * flip, 1 - 0.21 * sin(PI * flip));
        for (const s of [-1, 1]) {
          l(c, "#9f6044", 4, [s * 16, -18], [s * 16, 18]);
          box(c, -21, s * 21 - 3, 42, 6, 2.5, "#ed9948");
        }
        p(
          c,
          "#c3f4f7",
          N,
          2.2,
          [-12, -17],
          [12, -17],
          [12, -6, 3, -4, 2, 0],
          [3, 4, 12, 7, 12, 17],
          [-12, 17],
          [-12, 7, -3, 4, -2, 0],
          [-3, -4, -12, -6, -12, -17],
        );
        p(
          c,
          A,
          null,
          0,
          [-10 * (1 - q), -11 * (1 - q)],
          [10 * (1 - q), -11 * (1 - q)],
          [0, 0],
        );
        p(c, "#f5a834", null, 0, [-10, 16], [0, 15 - 10 * q], [10, 16]);
        if (q < 0.99) l(c, "#e87537", 1.9, [0, 0], [0, 15 - 10 * q]);
        l(c, W, 2.1, [-8, -14], [-6, -9]);
        c.restore();
      },
    ],
  },
  {
    id: "week",
    color: "#69cde8",
    duration: 2340,
    words: {
      es: [
        "semana",
        "semanas",
        "fin de semana",
        "siete días",
        "el fin de semana",
      ],
      ca: ["setmana", "setmanes", "cap de setmana", "set dies"],
      en: ["week", "weeks", "weekend", "weekends", "seven days"],
      ja: [
        "一週間",
        "いっしゅうかん",
        "今週",
        "こんしゅう",
        "毎週",
        "まいしゅう",
        "週末",
        "しゅうまつ",
        "週",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const sweep = e(t, 0.05, 0.83),
          x = -36 + 73 * sweep;
        g(c, -3, 1, -0.034 * sin(7 * t));
        box(c, -44, -20, 88, 43, 4, "#76a8bd");
        box(c, -44, -20, 88, 40, 4, W);
        binder(c, -20, 88, 4);
        for (let i = 0; i < 7; i++) {
          const a = -33 + i * 11;
          for (const y of [-4, 14])
            box(
              c,
              a - 2.7,
              y - 2,
              5.4,
              4,
              1.4,
              i > 4 ? "#f89a85" : "#a1b6ce",
              null,
            );
        }
        box(c, -40, 0.5, 80, 9.5, 3, "#d0f1ec", null);
        box(c, -40, 0.5, 5 + 74 * sweep, 9.5, 2, T, null);
        for (let i = 0; i < 7; i++) {
          const a = -33 + i * 11;
          if (i >= 5) box(c, a - 5, 0, 10, 10, 2, Y, null);
          o(
            c,
            a,
            5,
            2.9,
            2.9,
            i > 4 ? "#b76a2c" : a < x ? "#155577" : "#849aba",
          );
        }
        g(c, x, 6 - 7 * e(t, 0.82, 0.96), 0.61 - 0.13 * sin(9 * t));
        p(c, "#21968a", D, 1.8, [-4, -6], [-4, 0], [4, -1], [4, -6]);
        box(c, -6, -26, 12, 21, 2, "#35cbad");
        box(c, -6, -24, 12, 6, 1, Y, D, 1.7);
        l(c, W, 2, [-3, -16], [-3, -9]);
        c.restore();
        c.restore();
      },
      ({ c, t }) => {
        const shut = e(t, 0.06, 0.31),
          weekend = e(t, 0.18, 0.5),
          bob = sin(t * 13);
        g(c, -26, -14 - 2 * shut, 0.04 * sin(t * 9));
        box(c, -22, -6, 44, 15, 2, W, D, 1.8);
        box(c, -22, -9, 44, 6, 2, R, D, 1.7);
        for (const s of [-1, 1])
          l(c, "#90b3d4", 3, [s * 13, -11], [s * 13, -6]);
        for (let i = 0; i < 7; i++) {
          const x = i * 5.7 - 17;
          box(c, x - 2, 0, 4, 5, 1, i < 5 ? "#7e9abb" : Y, null);
        }
        if (weekend > 0.02)
          arc(c, 14, 2, 6.5, -PI * 0.5, turn * weekend - PI * 0.5, R, 1.9);
        c.restore();
        g(
          c,
          -20 - 8 * weekend,
          12 + 2 * pulse(t, 0.3, 0.13),
          -0.05 - 0.07 * weekend,
          0.8 - 0.08 * weekend,
        );
        box(c, -21, -11, 42, 27, 4, "#a9623e");
        box(c, -14, -16, 28, 18, 2, W);
        for (let i = 0; i < 3; i++)
          l(c, "#96b2d1", 2, [-9, -11 + 4 * i], [9, -11 + 4 * i]);
        box(c, -21, -4, 42, 20, 4, "#ba7349");
        g(c, 0, -13, 0, 1, 1);
        const y = -10 + 10 * shut;
        box(c, -9, y - 6, 18, 11, 4, null, Y, 3);
        box(c, -22, y, 44, 12 + 4 * shut, 3, "#e08d4b");
        box(c, -4, y + 10 + 3 * shut, 8, 8, 1.5, Y);
        c.restore();
        c.restore();
        if (weekend > 0) {
          g(c, 21, 1, 0, weekend);
          sun(c, 18, -17, 9, t);
          o(c, 1, 19, 28, 5.5, "#fbd37e", "#ab6c46");
          l(c, "#d18a4f", 3.5, [-6, -8], [-12, 18]);
          g(c, -6, -8, 0.24 + 0.05 * bob);
          p(
            c,
            "#ff646d",
            D,
            2.2,
            [-21, 0],
            [-18, -18, 14, -18, 21, 0],
            [13, -4, 7, 0],
            [0, -3, -8, 0],
            [-15, -4, -21, 0],
          );
          p(c, W, null, 0, [-8, -1], [-6, -17, 4, -17, 7, -1], [0, -4, -8, -1]);
          l(c, D, 2, [0, -14], [0, -16]);
          c.restore();
          g(c, 10 + 4 * bob, 9 - 8 * abs(bob), 0.5 * bob);
          o(c, 0, 0, 9, 9, W, D);
          p(
            c,
            B,
            null,
            0,
            [-7, -5],
            [-3, -11, 6, -8, 8, -3],
            [-2, -4, -6, 6, -6, 6],
          );
          p(c, R, null, 0, [-5, 7], [-2, -3, 2, 1, 8, 0], [8, 6, 0, 10, -5, 7]);
          c.restore();
          c.restore();
        }
      },
    ],
  },
  {
    id: "everyday",
    color: "#8ddff0",
    duration: 2320,
    words: {
      es: [
        "cada día",
        "todos los días",
        "día a día",
        "día tras día",
        "a diario",
      ],
      ca: [
        "cada dia",
        "tots els dies",
        "dia a dia",
        "dia rere dia",
        "diàriament",
      ],
      en: [
        "every day",
        "everyday",
        "daily",
        "day by day",
        "day after day",
        "each day",
      ],
      ja: [
        "毎日",
        "まいにち",
        "日常",
        "にちじょう",
        "日々の暮らし",
        "来る日も来る日も",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const x = 30 * cos(10 * t);
        if (sin(10 * t) > 0) sun(c, x, -17, 9, t);
        else moon(c, x, -17, 9);
        l(c, "#b39177", 2.9, [-50, -13], [0, 1, 50, -13]);
        for (let i = -1; i <= 1; i++) {
          const x = 27 * i,
            y = -6 - 2.1 * i * i;
          g(c, x, y, 0.19 * sin(15 * t + i), 1, 0.94 + 0.04 * cos(12 * t + i));
          if (i === 0) {
            p(
              c,
              T,
              D,
              2.3,
              [-7, 0],
              [-3, 0],
              [0, 6, 4, 0],
              [8, 0],
              [16, 6],
              [12, 12],
              [8, 10],
              [9, 24],
              [-9, 24],
              [-8, 10],
              [-12, 12],
              [-16, 6],
            );
            heart(c, 0, 12, 5);
          } else {
            const f = sin(14 * t + i) * 5;
            p(
              c,
              i < 0 ? R : Y,
              D,
              2.3,
              [-9, 0],
              [9, 0],
              [9 + f, 14, 8, 25],
              [0, 21, -9, 25],
              [-10 + f, 11, -9, 0],
            );
            l(c, W, 3, [-6, 17], [0, 15, 6, 17]);
          }
          for (const s of [-1, 1])
            box(c, 6 * s - 2, -4, 4, 8, 1.3, "#eba45e", "#793b45", 1.6);
          c.restore();
        }
      },
      ({ c, t }) => {
        const x = 24 * (e(t, 0, 1) - 0.5);
        dawn(c, -42, -16, 10, t, 0.5 - 0.49 * cos(t * PI * 4));
        for (let i = 0; i < 4; i++) {
          const a = 43 - ((t * 105 + i * 23) % 92);
          l(c, i % 2 ? T : "#7588c2", 2.3, [a, 24], [a + 8, 24]);
        }
        g(c, x, 0);
        for (const s of [-1, 1]) {
          const y = 9;
          o(c, 20 * s, y, 13, 13, null, N, 4.1);
          o(c, 20 * s, y, 11.7, 11.7, null, "#aac9e4", 1.9);
          rays(c, 20 * s, y, 5, 1, 10, "#94bad5", 1.4, t * 18);
        }
        l(c, "#ef6b4b", 3.9, [-20, 9], [-8, -7], [12, -7], [0, 9], [-20, 9]);
        l(c, R, 3.8, [0, 9], [-10, -12]);
        l(c, Y, 4.5, [-15, -13], [-5, -13]);
        l(c, T, 4, [20, 9], [10, -14], [5, -14]);
        o(c, 0, 9, 4, 4, Y, D);
        l(c, N, 2.9, [0, 9], [6 * cos(t * 20), 9 + 6 * sin(t * 20)]);
        g(c, 20, -11, 0.08 * sin(27 * t));
        o(c, 3, -7, 3.7, 8.7, Y, "#9d522e", 1.9, 0.51);
        p(c, "#de9356", D, 2, [-9, -6], [10, -6], [7, 5], [-5, 5]);
        l(c, "#ffe79e", 2, [-4, -2], [6, -2]);
        c.restore();
        c.restore();
      },
    ],
  },
  {
    id: "evening",
    color: "#ffb582",
    duration: 2470,
    words: {
      es: [
        "la tarde",
        "las tardes",
        "una tarde",
        "por la tarde",
        "esta tarde",
        "cada tarde",
        "al caer la tarde",
      ],
      ca: [
        "vespre",
        "vespres",
        "capvespre",
        "al vespre",
        "a la tarda",
        "tarda",
        "tardes",
        "quan es fa fosc",
      ],
      en: [
        "evening",
        "evenings",
        "dusk",
        "good evening",
        "at nightfall",
        "nightfall",
      ],
      ja: [
        "夕方",
        "ゆうがた",
        "夕暮れ",
        "ゆうぐれ",
        "夕暮れ時",
        "ゆうぐれどき",
        "宵",
        "宵闇",
        "よいやみ",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const q = e(t, 0.14, 0.43),
          wag = sin(12 * t);
        dawn(c, 30, -13, 11.5, t, 1 - e(t, 0.09, 0.49));
        o(c, -9, 22, 37, 4.7, "#585087");
        p(c, "#ffbf524d", null, 0, [-24, -10], [-14, -10], [10, 22], [-44, 22]);
        o(c, -19, -11, 18 * q, 16 * q, "#ffd35f42");
        l(c, "#708ba7", 5, [-19, -3], [-19, 21]);
        box(c, -26, 18, 14, 6, 2, N);
        p(
          c,
          q > 0.42 ? "#ffdd71" : "#bf88a4",
          D,
          2.3,
          [-28, -16],
          [-10, -16],
          [-13, -4],
          [-25, -4],
        );
        p(c, "#6e608c", D, 2, [-31, -16], [-19, -25], [-7, -16]);
        glint(c, -19, -11, 4.3 * q);
        l(c, "#7671ad", 5, [12, 19], [28, 23, 29, 11 + 5 * wag]);
        o(c, 10, 14, 9, 8, "#665b93", "#a391c3", 1.8);
        p(
          c,
          "#594c89",
          "#a391c3",
          1.8,
          [-2, 3],
          [-3, -7],
          [3, -3],
          [9, -3],
          [15, -8],
          [16, 5],
          [16, 14, -4, 14, -2, 3],
        );
        for (const s of [-1, 1])
          o(c, 6 + 4 * s, 4, 1.65, 1.8 - 1.3 * pulse(t, 0.66, 0.07), Y);
        glint(c, 40, 4 + 6 * wag, 3 + q, Y);
      },
      ({ c, t }) => {
        const q = e(t, 0.05, 0.83),
          u = sin(11 * t);
        box(c, -34, -23, 68, 38, 4, "#635593");
        box(c, -31, -20, 62, 26, 2, q > 0.5 ? "#675baa" : "#ff9975", null);
        o(c, 16, -12 + 10 * q, 7.2, 7.2, "#ffdb76");
        for (let i = 0; i < 8; i++) {
          const x = i * 8 - 32,
            y = -4 + 4 * sin(4 * i);
          box(c, x, y, 8, 12 - y, 1, N, null);
          if (q > i / 11) o(c, x + 4, y + 4, 1.3, 1.4, Y);
        }
        l(c, D, 3, [1, -22], [1, 7]);
        box(c, -44, 17, 88, 8, 3, "#b56c4e");
        p(c, "#ff7953", D, 2.2, [-25, 6], [25, 6], [21, 25, -21, 25, -25, 6]);
        o(c, 0, 6, 24, 5.7, "#f7d884", W, 2.5);
        for (let i = -1; i <= 1; i++)
          o(c, i * 9 + 2 * u, 6 + i, 3, 1.6, i === 1 ? R : G);
        l(c, "#b6e9f7", 4, [17, 7], [34, -5 + 2 * u]);
        steam(c, -2, 1, t, 0.92);
      },
    ],
  },
  {
    id: "calendar",
    color: "#fa7680",
    duration: 2220,
    words: {
      es: ["calendario", "calendarios", "almanaque", "almanaques"],
      ca: ["calendari", "calendaris", "almanac", "almanacs"],
      en: ["calendar", "calendars", "almanac", "almanacs"],
      ja: ["カレンダー", "暦", "こよみ", "日めくり", "ひめくり"],
    },
    scenes: [
      ({ c, t }) => {
        const q = e(t, 0.13, 0.59);
        g(c, -4, 2, 0.047 * sin(8 * t));
        box(c, -29, -22, 58, 45, 4, "#82a5ba");
        box(c, -29, -23, 58, 42, 4, W);
        box(c, -29, -23, 58, 11, 3, R);
        for (const s of [-1, 1]) l(c, N, 5.5, [16 * s, -27], [16 * s, -20]);
        for (let i = 0; i < 15; i++) {
          const x = ((i % 5) - 2) * 10,
            y = 10 * Math.floor(i / 5) - 6;
          box(
            c,
            x - 2.6,
            y - 2.6,
            5.2,
            5.2,
            1.4,
            i % 5 === 4 ? "#ff8378" : "#7692ba",
            null,
          );
        }
        if (q > 0) arc(c, 10, 4, 7, -PI / 2, turn * q - PI / 2, R, 2.7);
        g(
          c,
          10 + 7 * sin(turn * q) + 23 * e(t, 0.63, 0.87),
          4 - 7 * cos(turn * q),
          0.83,
        );
        p(c, Y, D, 1.8, [-3, -5], [0, 0], [3, -5], [3, -24], [-3, -24]);
        box(c, -4, -27, 8, 7, 2, R, D, 1.6);
        c.restore();
        c.restore();
      },
      ({ c, t }) => {
        const lift = e(t, 0.11, 0.43),
          turnPage = e(t, 0.54, 0.87),
          a = (lift + turnPage) * PI;
        g(c, -4, 1, 0.035 * sin(t * 11));
        p(c, "#bf784e", D, 2.5, [9, -21], [29, -19], [43, 21], [12, 21]);
        p(c, "#5a4377", D, 2.2, [26, -4], [36, 17], [29, 17]);
        box(c, -32, -20, 60, 42, 3, "#91b6cb");
        box(c, -32, -19, 60, 38, 3, W);
        for (let i = 0; i < 21; i++) {
          const x = (i % 7) * 7.6 - 24.5,
            y = Math.floor(i / 7) * 8 - 4;
          box(
            c,
            x - 2.5,
            y - 2.3,
            5,
            4.6,
            1,
            i % 7 > 4 ? "#fa7269" : "#6195c5",
            null,
          );
        }
        if (abs(sin(a)) > 0.01) {
          const q = (a % PI) / PI;
          g(c, 0, -10, 0, 1, 0.08 + 0.92 * cos(q * PI * 0.57));
          p(
            c,
            "#fff7d5",
            "#b17179",
            2,
            [-32, 0],
            [28, 0],
            [28, 25 - 22 * q],
            [-14, 33 - 14 * q, -32, 28],
          );
          for (let j = 0; j < 2; j++)
            for (let i = 0; i < 7; i++)
              o(c, i * 7.5 - 25, 5 + 8 * j, 2.75, 2.5, i > 4 ? R : B);
          c.restore();
        }
        binder(c, -20, 61, 4);
        box(c, -38, 19, 83, 6, 2, "#efaf56");
        c.restore();
      },
    ],
  },
  {
    id: "birthday",
    color: "#ff8ca9",
    duration: 2440,
    words: {
      es: [
        "cumpleaños",
        "mi cumple",
        "tu cumple",
        "su cumple",
        "feliz cumpleaños",
        "feliz cumple",
      ],
      ca: ["aniversari", "aniversaris", "per molts anys", "feliç aniversari"],
      en: ["birthday", "birthdays", "happy birthday", "birthday party"],
      ja: [
        "誕生日",
        "たんじょうび",
        "お誕生日",
        "おたんじょうび",
        "バースデー",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const blow = e(t, 0.56, 0.72),
          puff = pulse(t, 0.65, 0.14);
        ink({ scale: 1 + 0.025 * puff });
        o(c, 0, 21, 35, 5.3, B, D, 2.4);
        box(c, -27, 0, 54, 21, 5, "#f3a562");
        box(c, -26, 8, 52, 6, 1.5, "#db3e68", null);
        box(c, -21, -7, 42, 11, 4, "#fc84ae");
        for (let i = -1; i <= 1; i++) {
          const x = i * 13;
          box(c, x - 2.6, -17, 5.2, 13, 1.3, i ? T : Y, D, 1.8);
          l(c, W, 1.8, [x - 2, -11], [x + 2, -14]);
          const q = e(t, 0.56 + 0.043 * i, 0.71 + 0.038 * i);
          if (q < 1) {
            g(c, x, -18, 0.14 * sin(23 * t + i) + 0.88 * puff, 1 - q);
            p(
              c,
              Y,
              "#eb622c",
              1.6,
              [0, -9],
              [-3, -5, -6, -1, 0, 1],
              [5, 0, 3, -5, 0, -9],
            );
            c.restore();
          } else
            glint(c, x + 6 * blow, -22, 5 * pulse(t, 0.74 + 0.04 * i, 0.13));
        }
        p(
          c,
          W,
          "#8c4256",
          2,
          [-27, 2],
          [-26, -6, 27, -6, 27, 2],
          [27, 7, 20, 5, 18, 5],
          [11, 5, 15, 11, 9, 11],
          [3, 11, 6, 4, 0, 4],
          [-6, 4, -3, 9, -11, 9],
          [-15, 9, -14, 5, -21, 5],
          [-26, 7, -27, 2],
        );
        burst(c, 0, 3, (t - 0.14) / 0.65, 14);
      },
      ({ c, t }) => {
        const toot =
          beat(t, 0.09, 0.32, 0.69) + 0.74 * beat(t, 0.63, 0.78, 0.95);
        g(c, -10, 6, 0.09 * sin(t * 10));
        for (const s of [-1, 1]) {
          o(c, 15 * s, -7, 7, 7, "#d4824b", D, 2);
          o(c, 15 * s, -7, 4, 4, "#ffb0a3");
        }
        o(c, 0, 3, 19 + 2 * toot, 15, "#eead6e", D, 2.4);
        o(c, 0, 8, 15 + 2 * toot, 9, W);
        face(c, 0, 1, 1.15, toot);
        p(c, V, D, 2.2, [-12, -9], [-3, -29], [7, -10]);
        l(c, Y, 3, [-7, -18], [0, -21]);
        o(c, -3, -29, 4, 4, R, D, 2);
        c.restore();
        const x = 3 + 30 * toot;
        l(c, D, 8, [-9, 12], [x + 2, 11]);
        l(c, T, 4.5, [-9, 12], [x + 2, 11]);
        for (let i = 0; i < 4; i++)
          l(
            c,
            Y,
            2.7,
            [-5 + (i * (x + 3)) / 4, 10],
            [-3 + (i * (x + 3)) / 4, 14],
          );
        o(c, x + 2, 8, 6, 6, R, D, 2);
        arc(c, x + 2, 8, 3, 0, PI * 1.5, W, 1.6);
        for (let i = 0; i < 3; i++)
          glint(c, x + 9 + i * 4, -8 + 7 * i, 5 * toot, i === 1 ? T : Y);
      },
    ],
  },
  {
    id: "era",
    color: "#ceaa7e",
    duration: 2520,
    words: {
      es: [
        "época",
        "épocas",
        "otra era",
        "una era",
        "nueva era",
        "siglo",
        "siglos",
      ],
      ca: ["època", "èpoques", "una era", "nova era", "segle", "segles"],
      en: ["era", "eras", "epoch", "century", "centuries", "ages ago"],
      ja: ["時代", "じだい", "世紀", "時代の流れ", "あの時代"],
    },
    scenes: [
      ({ c, t }) => {
        const sip = beat(t, 0.11, 0.45, 0.79),
          tail = sin(t * 11);
        p(c, "#755787", D, 2, [-45, 13], [-24, -13], [-11, -13], [6, 13]);
        p(
          c,
          "#ff6b48",
          null,
          0,
          [-28, -7],
          [-24, -13],
          [-11, -13],
          [-5, -5],
          [-14, -8],
          [-13, 2],
          [-21, -9],
        );
        for (let i = 0; i < 6; i++) {
          const q = (t * 1.5 + i * 0.27) % 1;
          o(
            c,
            -18 + (i % 2 ? 1 : -1) * q * (12 + i),
            -12 - 13 * sin(PI * q) + 10 * q,
            2.3,
            2.5,
            i % 2 ? R : Y,
          );
        }
        o(c, 0, 22, 45, 4.4, "#75b078");
        l(c, "#885841", 4, [38, 18], [38, -1]);
        for (const a of [-2.28, -0.48, 0.6]) leaf(c, 38, -2, a, 0.72);
        g(c, -6, 1 + tail);
        for (const s of [-1, 1]) box(c, s * 10 - 4, 10, 8, 12, 3, "#40a797");
        p(
          c,
          "#62c872",
          D,
          2.3,
          [-14, 13],
          [-35, 8, -36, tail * 6 - 5],
          [-19, 7, -15, -3, -5, -5],
          [16, -10, 20, 8, 14, 12],
          [8, 17, -7, 17, -14, 13],
        );
        const x = 18 + 12 * sip,
          y = -15 + 10 * sip;
        l(c, D, 14, [11, 5], [13, -16, x, y]);
        l(c, "#62c872", 9.8, [11, 5], [13, -16, x, y]);
        o(c, x + 4, y, 10, 7.5, "#85d77c", D, 2.2);
        o(c, x + 5, y - 2, 1.7, 2, D);
        l(c, "#437c4f", 1.7, [x + 8, y + 3], [x + 12, y + 2]);
        for (let i = -1; i <= 1; i++)
          o(c, i * 7 - 4, 4 + 2 * i, 2.6, 2.4, "#359678");
        c.restore();
      },
      ({ c, t }) => {
        const lift = beat(t, 0.13, 0.43, 0.89);
        g(c, 0, 2, 0.06 * sin(11 * t));
        const plume = 4 * sin(12 * t);
        p(
          c,
          "#e34d66",
          D,
          2.3,
          [-4, -14],
          [-15, -24, -17, -16, -32, -15 + plume],
          [-43, -15 + plume, -42, -3, -45, 1],
          [-30, -5, -28, -15 + plume, -20, -9],
          [-12, -6, -7, -16, -4, -14],
        );
        p(
          c,
          R,
          D,
          2.2,
          [0, -14],
          [-8, -35, -26, -27, -36, -19 + plume],
          [-31, -19 + plume, -32, -9],
          [-23, -19, -13, -19, -8, -10],
        );
        p(
          c,
          "#718cb4",
          D,
          2.5,
          [-19, 9],
          [-26, -28, 13, -31, 18, -9],
          [20, 13],
          [25, 20],
          [-21, 22],
        );
        box(c, -9, -9, 28, 14, 3, "#29304e");
        o(c, 10, 1, 2.2, 2.7, W);
        g(c, -10, -4, -0.51 * lift);
        p(c, "#b1dbec", D, 2.3, [-3, -5], [35, -6], [28, 11], [4, 13]);
        for (let i = 0; i < 4; i++)
          l(c, N, 2.6, [8 + 6 * i, -2], [10 + 5 * i, 7]);
        o(c, 0, 0, 4, 4, Y, D);
        c.restore();
        l(c, Y, 3, [-15, 17], [20, 16]);
        c.restore();
        glint(c, 29, -13, 7 * pulse(t, 0.51, 0.26));
      },
      ({ c, t }) => {
        const q = e(t, 0.18, 0.46),
          blink = pulse(t, 0.38, 0.065) + pulse(t, 0.79, 0.057);
        g(c, -20, 0, 0.08 * sin(t * 7));
        l(c, "#9fa8d5", 3, [0, -12], [0, -22]);
        o(c, 0, -23, 3.6, 3.6, R, D, 1.8);
        box(c, -13, 7, 26, 17, 5, "#719be1");
        for (const s of [-1, 1]) box(c, s * 18 - 4, -8, 8, 13, 3, Y);
        box(c, -18, -16, 36, 28, 7, "#ace7ff");
        box(c, -14, -10, 28, 15, 6, N);
        for (const s of [-1, 1]) o(c, s * 7 + 2 * q, -3, 2.7, 4 - 3 * blink, T);
        l(c, W, 2.2, [-4, 8], [4, 8]);
        for (let i = 0; i < 3; i++)
          o(c, -6 + i * 6, 17, 1.9, 1.9, [Y, R, T][i]);
        c.restore();
        l(c, "#7c88b1", 6, [-6, 18], [10, 24], [24, 16]);
        o(c, 25, 15, 11, 4, "#b7f8fb", D, 2);
        if (q) {
          p(c, "#67fcec4f", null, 0, [20, 14], [30, 14], [39, -7], [12, -7]);
          g(c, 26, -5 + 1.5 * sin(12 * t), -0.31, q);
          o(c, 0, 0, 13, 13, "#926cf0", D, 2.2);
          l(c, "#fda1c5", 3, [-10, -5], [0, -2, 11, -5]);
          o(c, 0, 0, 22, 5.5, null, T, 3.3);
          glint(c, -4, -8, 3 + sin(14 * t));
          c.restore();
        }
      },
    ],
  },
];

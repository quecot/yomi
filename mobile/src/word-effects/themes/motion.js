const { sin, cos, PI, abs, max, min } = Math;
const TAU = PI * 2;
const plum = "#392b50",
  red = "#ff5167",
  rose = "#ff8cb2",
  cream = "#fff7df",
  honey = "#ffc84e";
const sky = "#70dcff",
  blue = "#4d85f5",
  pine = "#215156",
  mint = "#5ce4be",
  pale = "#cbffed";
const toast = "#b5603b",
  peach = "#ffbd8d",
  russet = "#6b3537",
  white = "#ffffff",
  lilac = "#a08cff";
const sides = [-1, 1];
const ease = (t, a = 0.1, b = 0.7) => {
  const v = min(1, max(0, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
};
const pulse = (t, center, width) => Math.exp(-(((t - center) / width) ** 2));
const blink = (t, at = 0.6) => 1 - pulse(t, at, 0.023);
function at(c, x, y, a = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(sx, sy);
}
function paint(c, fill, stroke, width = 2.6) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function o(c, x, y, rx, ry, fill, edge = null, angle = 0, width = 2.6) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  paint(c, fill, edge, width);
}
function b(c, x, y, w, h, r, fill, edge = null, width = 2.6) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, fill, edge, width);
}
function curve(c, start, points) {
  c.beginPath();
  c.moveTo(...start);
  for (const a of points) {
    if (a.length === 2) c.lineTo(...a);
    else if (a.length === 4) c.quadraticCurveTo(...a);
    else c.bezierCurveTo(...a);
  }
}
function p(c, fill, edge, start, ...pts) {
  curve(c, start, pts);
  c.closePath();
  paint(c, fill, edge, 2.45);
}
function l(c, color, w, start, ...pts) {
  curve(c, start, pts);
  paint(c, null, color, w);
}
function rim(c, color, w, start, ...pts) {
  l(c, plum, w + 4, start, ...pts);
  l(c, color, w, start, ...pts);
}
function eye(c, x, y, r = 2.4, open = 1) {
  if (open < 0.32) {
    l(c, plum, 2.1, [x - r, y], [x, y + 1.7, x + r, y]);
    return;
  }
  o(c, x, y, r, r * 1.24 * open, plum);
  o(c, x + 0.3 * r, y - 0.39 * r * open, r * 0.39, r * 0.39 * open, white);
}
function face(c, x, y, d, open = 1) {
  for (const s of sides) eye(c, x + d * s, y, d * 0.39, open);
  l(
    c,
    plum,
    1.8,
    [x - d * 0.44, y + d * 0.6],
    [x, y + d * 1.13, x + d * 0.44, y + d * 0.6],
  );
}
function heart(c, x, y, r, color = red) {
  if (r <= 0.05) return;
  at(c, x, y, 0, r / 10);
  p(
    c,
    color,
    "#8c3652",
    [0, 9],
    [-23, -6, -5, -15, 0, -6],
    [5, -15, 23, -6, 0, 9],
  );
  o(c, -5, -4, 2.5, 1.5, "#ffdfde", null, -0.55);
  c.restore();
}
function sparkle(c, x, y, r, color = cream) {
  p(
    c,
    color,
    null,
    [x, y - r],
    [x + 0.19 * r, y - 0.19 * r, x + 0.8 * r, y],
    [x + 0.19 * r, y + 0.19 * r, x, y + r],
    [x - 0.19 * r, y + 0.19 * r, x - 0.8 * r, y],
    [x - 0.19 * r, y - 0.19 * r, x, y - r],
  );
}
function star(c, x, y, r, angle = 0, color = honey) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const d = angle + (PI * i) / 5,
      v = i % 2 ? r * 0.55 : r;
    points.push([x + v * sin(d), y - v * cos(d)]);
  }
  p(c, color, russet, ...points);
  o(c, x - r * 0.22, y - r * 0.21, 0.19 * r, 0.105 * r, cream, null, -0.52);
}
function shadow(c, x, y, r) {
  o(c, x, y, r, 2.8, "#2d244852");
}
function glints(c, x, y, size, t) {
  for (let j = -1; j <= 1; j++) {
    const angle = j * 0.94 + 0.1 * sin(t * 14);
    l(
      c,
      honey,
      2.7,
      [x + sin(angle) * size, y - cos(angle) * size],
      [x + sin(angle) * (size + 5), y - cos(angle) * (size + 5)],
    );
  }
}
function wheel(c, x, y, r, roll, hub = cream) {
  o(c, x, y, r, r, plum);
  o(c, x, y, r * 0.63, r * 0.63, hub);
  l(
    c,
    "#7a7093",
    2,
    [x - r * 0.42 * cos(roll), y - r * 0.42 * sin(roll)],
    [x + r * 0.42 * cos(roll), y + r * 0.42 * sin(roll)],
  );
}
function streaks(c, x, y, t, w = 1) {
  for (let i = -1; i <= 1; i++) {
    const v = (t * 2.63 + 0.33 * (i + 1)) % 1;
    c.save();
    c.globalAlpha *= sin(PI * v);
    l(
      c,
      i ? sky : cream,
      2.8,
      [x - v * 8 * w, y + 9 * i],
      [x - (v * 8 + 13 - 3 * abs(i)) * w, y + 9 * i],
    );
    c.restore();
  }
}
function waves(c, y, t, color = sky) {
  for (let k = 0; k < 2; k++) {
    const a = [],
      yy = y + k * 6;
    for (let j = -8 + k; j <= 8 - k; j++)
      a.push([6 * j, yy + 1.64 * sin(j * 1.4 - 12 * t + k * 3)]);
    l(c, k ? "#3e94db" : color, k ? 2.6 : 3.6, ...a);
  }
}
function leaf(c, x, y, a, size = 1, color = mint) {
  at(c, x, y, a, size);
  p(c, color, pine, [0, 0], [0, -11, 17, -6], [13, 5, 0, 0]);
  l(c, pale, 1.5, [3, -1], [9, -4]);
  c.restore();
}
function drop(c, x, y, r, a = 0, color = sky) {
  if (r < 0.05) return;
  at(c, x, y, a, r / 5);
  p(c, color, "#39639c", [0, -8], [-15, 11, 15, 11, 0, -8]);
  o(c, -1.4, 0.4, 1.3, 2.4, white);
  c.restore();
}
function button(c, x, y, r, color) {
  o(c, x, y + 1.4, r, r, plum);
  o(c, x, y - 1, r, r, color, plum, 0, 2);
  o(c, x - 1, y - 2, r * 0.38, r * 0.24, cream);
}
export default [
  {
    id: "walk",
    color: "#ffca62",
    duration: 2440,
    words: {
      es: [
        "caminar",
        "yo camino",
        "pasear",
        "paseando",
        "caminas",
        "camina",
        "caminamos",
        "caminando",
        "andar",
        "andando",
      ],
      ca: [
        "caminar",
        "camines",
        "camina",
        "caminem",
        "caminant",
        "passejar",
        "passejant",
        "caminava",
      ],
      en: ["walk", "walks", "walking", "walked", "stroll", "strolling"],
      ja: [
        "歩く",
        "あるく",
        "歩み",
        "あゆみ",
        "歩いて",
        "あるいて",
        "歩こう",
        "あるこう",
        "歩いた",
        "あるいた",
        "歩いてる",
        "歩き出す",
        "あるきだす",
        "歩き出した",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const a = TAU * 1.8 * t,
          travel = -19 + 34 * t;
        l(c, "#5780a3", 3, [-49, 23], [48, 23]);
        for (let j = 0; j < 4; j++) {
          const age = ease(t, 0.06 + j * 0.22, 0.18 + j * 0.22);
          const x = -39 + j * 11;
          o(c, x, 22 - 4 * (j % 2), 5.8 * age, 2.8 * age, "#83dcff");
        }
        for (const s of sides) {
          const step = a + (s * PI) / 2,
            up = max(0, sin(step)),
            x = -12 * cos(step);
          const splash = 0.74 * max(0, -sin(step)) ** 3;
          for (let j = 0; j < 2; j++)
            drop(
              c,
              travel - 17 - 10 * j - 5 * splash,
              18 - (8 + 9 * j) * splash,
              (3.6 - j) * splash,
              s * 0.57,
            );
          at(c, travel + x + s * 3, 6 - 14 * up, 0.29 * sin(step + 0.6), 0.9);
          b(c, -9, -18, 14, 15, 3, cream, plum);
          l(c, red, 3, [-7, -14], [3, -14]);
          p(
            c,
            s > 0 ? honey : "#ef8740",
            russet,
            [-12, -8],
            [9, -8],
            [7, 2],
            [18, 1, 21, 6, 20, 13],
            [-12, 13],
          );
          b(c, -14, -10, 24, 6, 2, s > 0 ? "#ff9935" : "#d6553e", plum, 2);
          l(c, plum, 4.6, [-10, 13], [19, 13]);
          l(c, cream, 2.6, [5, 4], [11, 4, 14, 7]);
          c.restore();
        }
        ink({ y: -0.036 * abs(cos(a)), rotate: 0.023 * sin(a) });
      },
      ({ c, t }) => {
        const x = 24 * t - 14,
          a = t * TAU * 2.45,
          u = abs(cos(a));
        shadow(c, x, 21, 32);
        at(c, x, 1 - 3 * u, 0.047 * sin(a));
        l(c, pine, 4, [-20, 7], [-30, 4]);
        for (const s of sides)
          for (const j of sides) {
            const lift = max(0, sin(a) * j * s);
            o(
              c,
              s * 12 + 6 * j * s * cos(a),
              14 - 6 * lift,
              7.2,
              5.1,
              j > 0 ? mint : "#4bad8b",
              pine,
              0.2 * j * cos(a),
            );
          }
        o(c, 21, -1, 13, 11, "#a6df76", pine);
        eye(c, 25, -4, 2.7, blink(t));
        l(c, pine, 1.9, [26, 4], [29, 5, 32, 2]);
        p(
          c,
          "#41b18a",
          pine,
          [-27, 8],
          [-27, -22, 13, -22, 16, 8],
          [3, 15, -14, 15, -27, 8],
        );
        p(c, "#86da69", pine, [-14, -5], [-5, -10], [4, -3], [1, 6], [-10, 6]);
        l(c, "#ffe68b", 4, [-25, 8], [-5, 14, 14, 8]);
        b(c, -20, -19, 28, 9, 4.4, red, plum, 2);
        for (const d of [-13, 1]) l(c, honey, 2.8, [d, -18], [d, -11]);
        const tip = 27 - 6 * cos(a);
        rim(c, toast, 2.7, [34 + 2 * sin(a), -10], [tip, 20 + 2 * u]);
        o(c, 26, 6, 6.7, 4.2, "#ade575", pine);
        c.restore();
      },
      ({ c, t }) => {
        const a = t * TAU * 3.2,
          x = -18 + 36 * t,
          step = 4 * abs(cos(a));
        shadow(c, x, 24, 21);
        at(c, x, 2 - step, 0.059 * sin(a));
        for (const s of sides) {
          const px = s * (5 + 10 * sin(a)),
            py = 17 + step - max(0, cos(a) * s) * 9;
          rim(c, "#b7d7f9", 4, [s * 6, 5], [px, py]);
          b(c, px - 5, py - 2, 16, 7, 3, s < 0 ? "#ae5462" : red, plum);
          rim(c, sky, 3, [s * 13, -5], [s * 19 - sin(a) * 7, 5]);
          o(c, s * 19 - sin(a) * 7, 6, 4.1, 4.1, honey, plum);
        }
        b(c, -13, -10, 26, 21, 5, "#f79455", plum);
        for (let j = 0; j < 3; j++)
          l(c, russet, 2, [j * 5 - 5, 3], [j * 5 - 5, 7]);
        rim(c, honey, 2, [-15, -8], [-23, -8]);
        for (const s of sides)
          o(c, -25, -8 + s * 4 * cos(a), 4, 3.2, null, honey);
        b(c, -14, -21, 31, 21, 6, "#ffbc5d", plum);
        b(c, -10, -17, 24, 13, 4, "#263c61");
        for (const s of sides) o(c, s * 6 + 3, -10, 2.7, 3.8 * blink(t), mint);
        c.restore();
      },
      ({ c, t }) => {
        const a = t * TAU * 1.95,
          x = 40 * t - 22;
        for (const s of sides) leaf(c, s * 39, 17, s < 0 ? -1.04 : -2.45, 0.95);
        at(c, x, -3);
        for (const s of sides) {
          const u = max(0, s * sin(a)),
            px = 17 * s * cos(a),
            y = 23 - 14 * u;
          rim(
            c,
            rose,
            3.5,
            [-5, -2],
            [-5 + px * 0.4 - 8 * u, 11 - 5 * u],
            [px, y],
          );
          l(c, honey, 4.2, [px, y], [px + 8, y + 1]);
        }
        const bob = 2 * sin(a * 2);
        rim(c, rose, 5, [2, 2], [29, 0, 7, -18, 20, -18 + bob]);
        o(c, 22, -17 + bob, 7.7, 7.1, rose, plum);
        p(
          c,
          cream,
          plum,
          [27, -17 + bob],
          [37, -16 + bob, 33, -8 + bob],
          [27, -12 + bob],
        );
        eye(c, 23, -19 + bob, 1.8, blink(t));
        at(c, -4, bob * 0.45, 0.14 * sin(a));
        p(
          c,
          rose,
          plum,
          [17, 0],
          [6, -15, -6, -5, -25, -7],
          [-14, 9, 8, 13, 17, 0],
        );
        p(
          c,
          "#f44f81",
          null,
          [7, -1],
          [-4, -3, -8, 1, -18, -4],
          [-11, 4, -5, 6, 7, -1],
        );
        c.restore();
        c.restore();
        waves(c, 22, t);
      },
      ({ c, t, ink }) => {
        const a = t * TAU * 2.31,
          x = -19 + 38 * t;
        for (let i = -2; i <= 2; i++) {
          const active = pulse(x, i * 19, 10);
          o(
            c,
            19 * i,
            21 + 2 * active,
            9.4,
            4.3,
            active > 0.4 ? honey : "#8fb2d5",
            plum,
          );
        }
        at(c, x, 0, 0.08 * cos(a));
        b(c, -27, -20, 17, 18, 4, blue, plum);
        b(c, -20, -21, 7, 20, 2, pale, plum, 2);
        for (const s of sides) {
          const px = s * 6 + s * 9 * cos(a),
            py = 13 - 11 * max(0, s * sin(a));
          rim(
            c,
            peach,
            8,
            [s * 7, -7],
            [px - sin(a) * 4, py - 4, px, py],
            [px + 2, py],
          );
        }
        p(
          c,
          peach,
          plum,
          [-15, -18],
          [1, -22, 16, -21, 17, -10],
          [22, -1, 7, 1, 2, -4],
          [-8, 2, -13, 2, -15, -4],
        );
        for (let j = 0; j < 2; j++)
          o(c, -8 + j * 8, -7, 4.1, 5.6, peach, russet, -0.26, 1.7);
        l(c, cream, 2.5, [2, -17], [8, -17, 11, -14]);
        c.restore();
        ink({ x: 0.041 * (t - 0.5), y: -0.024 * abs(sin(a)) });
      },
    ],
  },
  {
    id: "wait",
    color: "#ffdc8d",
    duration: 2430,
    words: {
      es: [
        "esperar",
        "esperas",
        "esperando",
        "espérame",
        "te espero",
        "te esperaré",
        "espera",
        "te esperé",
        "esperarte",
      ],
      ca: [
        "esperar",
        "esperes",
        "esperant",
        "espera’m",
        "t’espero",
        "t’esperaré",
        "espera",
        "esperar-te",
        "t’he esperat",
      ],
      en: ["wait", "waits", "waiting", "waited", "wait for me"],
      ja: [
        "待つ",
        "まつ",
        "待って",
        "まって",
        "待ってる",
        "まってる",
        "待ち続ける",
        "まちつづける",
        "待っている",
        "まっている",
        "待ってて",
        "まってて",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const scan = ease(t, 0.18, 0.41) - ease(t, 0.62, 0.84);
        const tick = (TAU * Math.floor(14 * t)) / 12;
        rim(c, "#6b8eac", 3, [40, 19], [40, -16]);
        o(c, 40, -14, 14, 14, "#4a86aa", plum);
        o(c, 40, -14, 11, 11, cream);
        for (const j of sides) o(c, 40 + 8 * j, -14, 1.3, 1.3, russet);
        l(c, plum, 2.8, [40, -21], [40, -14], [45, -11]);
        l(c, red, 2.2, [40, -14], [40 + 8 * sin(tick), -14 - 8 * cos(tick)]);
        at(c, -8, 1, 0, 0.94);
        const lift = 0.5 + 0.5 * cos(8 * PI * (t - 0.47));
        const lean = 5 * scan + 2 * sin(13 * t);
        const look = sin(12 * t + 0.4);
        shadow(c, -2, 24, 39);
        for (const s of sides) {
          rim(c, "#7c93b9", 4, [s * 28, -7], [s * 30, 21]);
          l(c, sky, 2.6, [s * 32, 21], [s * 27, 21]);
        }
        b(c, -37, -8, 74, 9, 2.6, "#ce773e", russet);
        b(c, -39, 5, 78, 8, 3, "#f6a64f", russet);
        l(c, "#ffde89", 2.1, [14, 8], [34, 8]);
        for (const s of sides) o(c, s * 29, -4, 1.5, 1.5, cream);
        rim(c, "#555ab0", 5, [-12, 7], [-12, 19]);
        b(c, -17, 18, 13, 7, 3, "#c74c69", plum, 2);
        at(c, -4, 7, -0.18 - 0.95 * lift);
        rim(c, blue, 6, [0, 0], [0, 13]);
        b(c, -4, 9, 8, 7, 2, cream, plum, 1.7);
        b(c, -5, 13, 16, 8, 3, red, plum, 2);
        l(c, cream, 2.3, [-3, 19], [9, 19]);
        c.restore();
        at(c, -10, 5, -0.04 + lean * 0.039);
        p(
          c,
          mint,
          plum,
          [-11, 2],
          [-13, -10, -8, -16, -2, -16],
          [6, -15, 10, -6, 10, 2],
        );
        l(c, pine, 2, [-6, -8], [-6, -1]);
        const gust = 4 * sin(17 * t);
        p(
          c,
          red,
          russet,
          [-4, -13],
          [-13, -4, -20, -19 + gust, -33, -11 + gust],
          [-28, -19 + gust],
          [-32, -21 + gust],
          [-19, -25 + gust, -11, -13, -6, -19],
        );
        at(c, 1, -20, -0.085 * look - 0.15 * scan);
        o(c, 0, 0, 13.4, 12, peach, plum);
        p(
          c,
          "#9a5242",
          plum,
          [-13, 4],
          [-20, -10, -3, -18, 8, -11],
          [13, -9, 15, -10, 17, -12],
          [18, -4, 11, -3, 4, -5],
          [-2, 0, -6, 1],
          [-7, 7],
        );
        o(c, -8, 3, 3.1, 3.5, peach);
        eye(c, 7 + look, 0, 2.4, blink(t, 0.68));
        o(c, 2, 5, 3, 1.8, "#ed805c");
        l(c, russet, 1.8, [8, 6], [11, 6]);
        c.restore();
        b(c, -10, -12, 20, 6, 3, red, russet, 1.8);
        const handX = 12 + 9 * sin(scan * PI) + 5 * scan,
          handY = -4 - 21 * scan;
        rim(
          c,
          mint,
          5,
          [-2, -7],
          [12 + 7 * scan, -1 - 10 * scan],
          [handX - 3, handY + 2],
        );
        o(c, handX, handY, 6.2, 3.8, peach, plum, 0.5 * (1 - scan), 2);
        c.restore();
        c.restore();
        ink({ y: -0.025 * lift, rotate: 0.013 * look });
      },
      ({ c, t, fran }) => {
        const look = ease(t, 0.12, 0.29) - ease(t, 0.73, 0.89),
          tock = (Math.floor(t * 12) * PI) / 6;
        fran(
          -13,
          2 - 2 * look,
          0.94,
          0.18 * look,
          look > 0.22 ? "think" : "smile",
        );
        at(c, 18, 15 - 15 * look, -0.8 + 0.46 * look, 0.74 + 0.26 * look);
        b(c, -7, -23, 14, 47, 4, "#6576b9", plum);
        b(c, -4, 15, 8, 4, 1, sky);
        o(c, 0, 0, 15, 15, honey, plum);
        o(c, 0, 0, 11.3, 11.3, cream, russet, 0, 1.6);
        l(c, plum, 2.9, [0, -6], [0, 0], [5, 0]);
        l(c, red, 2.2, [0, 0], [9 * sin(tock), -9 * cos(tock)]);
        o(c, 0, 0, 2, 2, red);
        c.restore();
        const sigh = pulse(t, 0.68, 0.124);
        if (sigh > 0.1) {
          c.save();
          c.globalAlpha *= sigh;
          for (let j = 0; j < 3; j++)
            o(c, -33 - j * 6, 6 - 4 * j, 2 + j * 1.5, 2 + j * 1.25, "#c8edff");
          c.restore();
        }
      },
      ({ c, t }) => {
        const sand = ease(t, 0.04, 0.91),
          blinkNow = 1 - pulse(t, 0.42, 0.12) - pulse(t, 0.78, 0.053);
        const nod = 4 * pulse(t, 0.45, 0.08);
        shadow(c, 0, 25, 48);
        at(c, -23, 1 + nod, -0.08 + 0.15 * sin(t * 9));
        for (const s of sides)
          o(c, 8 * s, 19 - 4 * max(0, s * cos(32 * t)), 6, 4, honey, russet);
        o(c, 0, 5, 18, 17, "#ab6370", plum);
        o(c, 0, 8, 11, 12, "#ffe19c");
        p(
          c,
          "#ce8475",
          plum,
          [-18, -6],
          [-20, -21],
          [-9, -16],
          [7, -16],
          [18, -21],
          [18, -3],
          [21, 12, -17, 15, -18, -6],
        );
        for (const s of sides) {
          o(c, s * 8, -5, 8.7, 9.4, cream, russet, 0, 1.9);
          eye(c, s * 8 + 2, -5, 3.9, 0.82 * blinkNow);
          o(c, s * 14, 11, 5, 10, "#985d60", plum, s * 0.38);
        }
        p(c, honey, russet, [-4, 1], [4, 1], [0, 7]);
        c.restore();
        at(c, 24, -1);
        p(
          c,
          "#bdeaff",
          plum,
          [-16, -20],
          [16, -20],
          [14, -9, 5, -4, 3, 0],
          [5, 4, 14, 9, 16, 20],
          [-16, 20],
          [-14, 9, -5, 4, -3, 0],
          [-5, -4, -14, -9, -16, -20],
        );
        const span = 12 * (1 - sand);
        p(c, "#ed902e", null, [-span, -2 - span], [span, -2 - span], [0, 0]);
        l(c, "#df7626", 2.1, [0, -2], [0, 18 - sand * 13]);
        p(c, "#ed902e", null, [-14, 19], [0, 17 - 15 * sand], [14, 19]);
        for (const s of sides) {
          b(c, -21, s * 21 - 3.5, 42, 7, 3, honey, russet);
          l(c, white, 2, [-11, s * 15], [-8, s * 10]);
        }
        c.restore();
      },
      ({ c, t, glass, fran }) => {
        const send = ease(t, 0.64, 0.78),
          shake = pulse(t, 0.75, 0.08) * sin(63 * t);
        fran(
          -34,
          2 + 0.9 * sin(t * 17),
          1.03,
          -0.1 + 0.16 * send,
          send > 0.45 ? "laugh" : "think",
        );
        at(c, 11, 1, -0.15 + 0.14 * shake, 0.94);
        b(c, -15, -25, 30, 50, 6, "#8373df", plum);
        b(c, -11.5, -20, 23, 36, 3, "#263e72");
        l(c, sky, 2.1, [-4, 21], [4, 21]);
        b(c, -9, -16, 15, 7, 3, sky);
        b(c, -5, -4, 14, 7, 3, mint);
        c.restore();
        at(c, 33, -6 + 1.7 * sin(12 * t) - 4 * send, 0.047 * cos(t * 11), 0.92);
        p(c, "#61b9ed", plum, [-19, 6], [-24, 19], [-5, 11]);
        glass(0, 0, 54, 29, 12, "#4d92dc");
        for (let i = -1; i <= 1; i++) {
          const y = 2 - 6 * max(0, cos(16 * t - i * 1.5));
          o(c, i * 13, y, 4 * (1 - send), 4 * (1 - send), white);
        }
        heart(c, 0, 0, 11 * send);
        c.restore();
      },
      ({ c, t }) => {
        const hatch = ease(t, 0.63, 0.84),
          tilt = 0.15 * sin(34 * t) * (1 - hatch);
        const lean = 0.52 * pulse(t, 0.41, 0.16) - 0.21 * hatch;
        at(c, -33, 4, lean);
        for (const s of sides)
          rim(c, honey, 3, [4 * s, 11], [5 * s, 19], [5 * s + 4, 19]);
        p(
          c,
          cream,
          plum,
          [-15, 1],
          [-21, -5],
          [-21, 6],
          [-16, 8],
          [-11, 23, 13, 18, 13, -1],
          [6, -9],
          [-3, -6],
        );
        for (let j = 0; j < 3; j++)
          o(c, -1 + 5 * j, -20 + abs(j - 1), 4, 5, red, russet);
        o(c, 3, -8, 13, 12, cream, plum);
        p(c, honey, russet, [14, -9], [23, -6], [14, -3]);
        eye(c, 9, -9, 3, hatch > 0.8 ? 0 : blink(t, 0.57));
        o(c, 6, -3, 3, 2, rose);
        o(c, -6, 7, 8, 5, "#f1bc70", toast, 0.45);
        c.restore();
        heart(c, -12, -22, 7 * hatch);
        at(c, 23, 6, 0, 0.82);
        for (let i = -1; i <= 1; i++)
          o(c, i * 20, 11, 13, 10, "#d68738", russet, i * 0.44);
        at(c, 0, 0, tilt);
        o(c, 0, -1, 18, 23, cream, plum);
        if (hatch > 0) {
          o(c, 0, -5 * hatch, 16, 16 * hatch, honey, russet);
          for (const s of sides) eye(c, s * 7, -6, 2.3, hatch);
          p(c, "#f1843c", russet, [-4, -1], [0, -3], [4, -1], [0, 3]);
        }
        const y = -2 - 11 * hatch;
        p(
          c,
          cream,
          plum,
          [-18, y],
          [-15, y - 25 + 12 * hatch, 15, y - 25 + 12 * hatch, 18, y],
          [11, y - 4],
          [5, y + 2],
          [-4, y - 4],
          [-11, y + 3],
        );
        p(
          c,
          "#ffdfb4",
          russet,
          [-17, 9],
          [-11, 4],
          [-3, 10],
          [5, 5],
          [11, 9],
          [17, 4],
          [18, 20, -16, 20, -17, 9],
        );
        o(c, -8, y - 7, 3, 2.4, "#ffcb9c");
        c.restore();
        p(
          c,
          "#c8823e",
          russet,
          [-34, 10],
          [0, 19, 34, 10],
          [29, 30, -26, 30, -34, 10],
        );
        for (let i = -1; i <= 1; i++)
          l(c, honey, 3.2, [i * 14 - 9, 16], [i * 14 + 6, 21]);
        if (hatch < 0.4)
          for (const s of sides)
            l(
              c,
              honey,
              2.8,
              [s * 25, -13],
              [s * (32 + 3 * sin(t * 24)), -5, s * 26, 1],
            );
        c.restore();
      },
    ],
  },
  {
    id: "stay",
    color: "#ffa5b8",
    duration: 2350,
    words: {
      es: [
        "quédate",
        "quédate conmigo",
        "quedarme",
        "me quedo",
        "te quedas",
        "quedarnos",
        "nos quedamos",
      ],
      ca: [
        "queda’t",
        "queda’t amb mi",
        "quedar-me",
        "em quedo",
        "et quedes",
        "quedar-nos",
        "ens quedem",
        "queda’t aquí",
      ],
      en: ["stay", "stays", "staying", "stayed", "stay with me", "remain"],
      ja: [
        "そばにいて",
        "側にいて",
        "ここにいて",
        "ここに居て",
        "残る",
        "のこる",
        "いてほしい",
        "そばに居て",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const leave = ease(t, 0.025, 0.25);
        const turn = ease(t, 0.22, 0.36);
        const back = ease(t, 0.28, 0.59),
          sit = ease(t, 0.5, 0.71);
        const away = leave - back,
          tug = pulse(t, 0.288, 0.08);
        const step = sin((t - 0.055) * 26) * away;
        const travelerX = 8 + 19 * away - 3 * sit;
        const mid = -7 + 9 * away - 5 * tug;
        const handY = 5 - 7 * away + 3 * sit;
        shadow(c, 0, 25, 49);
        for (const x of [-36, 17]) rim(c, "#7386ac", 3, [x, 10], [x, 23]);
        b(c, -41, -4, 63, 9, 3, "#b96c45", russet);
        b(c, -43, 9, 67, 8, 3, "#f7b96b", russet);
        for (const s of sides) {
          const seated = s < 0 ? 1 : sit;
          const cx = s < 0 ? -24 + 4 * tug : travelerX;
          const cy = s < 0 ? 2 : -4 + 6 * sit - 1.3 * abs(step);
          const cloth = s < 0 ? mint : blue;
          for (const j of sides) {
            const footX = cx + j * (5 + seated) + (s > 0 ? 8 * j * step : 0);
            const footY = 20 - (s > 0 ? 5 * max(0, j * step) : 0);
            rim(
              c,
              "#7269ab",
              5,
              [cx + j * 5, 8 + cy],
              [cx + j * (5 + 3 * seated), 13],
              [footX, footY],
            );
            b(c, footX - 4, footY - 1, 11, 6, 3, cream, plum, 1.9);
          }
          rim(c, cloth, 6, [cx - s * 6, cy], [mid + s * 4, handY]);
          p(
            c,
            cloth,
            plum,
            [cx - 10, 10 + cy],
            [cx - 10, -10 + cy, cx + 10, -10 + cy, cx + 10, 10 + cy],
          );
          rim(c, cloth, 5, [cx + s * 6, -1 + cy], [cx + s * 14, cy + 5]);
          o(c, cx + s * 15, cy + 6, 4, 4, peach, plum);
          const look = s < 0 ? 1 : 1 - 2 * turn;
          at(c, cx + (s > 0 ? 2 * look : 0), cy - 11, look * 0.14 - 0.12 * tug);
          o(c, 0, 0, 12.7, 12.7, peach, plum);
          p(
            c,
            s < 0 ? toast : "#5d445f",
            plum,
            [-12, 1],
            [-16, -14, 9, -18, 12, -7],
            [12, 0],
            [7, -6],
            [-1, -1, 0, -5],
            [-9, 1, -8, -3],
          );
          for (const j of sides)
            eye(c, 5 * j + 2.8 * look, 1, 2, blink(t, 0.31 + 0.035 * s));
          l(
            c,
            russet,
            1.8,
            [look * 2 - 3, 6],
            [look * 2, 6 + 5 * back, look * 2 + 3, 6],
          );
          c.restore();
        }
        o(c, mid, handY, 7.3, 5.7, peach, plum);
        const set = ease(t, 0.42, 0.61);
        const bagX = travelerX + 18 + 5 * set,
          bagY = 9 + 9 * set;
        at(c, bagX, bagY, (0.25 + 0.11 * step) * (1 - set));
        b(c, -5, -10, 10, 8, 2, null, russet);
        b(c, -11, -6, 22, 13, 3, "#eb8354", russet);
        for (const s of sides) l(c, honey, 2.5, [s * 6, -5], [s * 6, 6]);
        c.restore();
        heart(c, -9, -19 - 4 * sit, 7.5 * ease(t, 0.34, 0.55));
        ink({ x: -0.035 * tug, y: 0.028 * pulse(t, 0.68, 0.08) });
      },
      ({ c, t }) => {
        const sit = ease(t, 0.07, 0.34),
          wag = sin(t * 27);
        shadow(c, -6, 23, 25);
        rim(c, honey, 6, [-18, 16], [-35, 20, -34, 5 + 7 * wag]);
        at(c, -7, 3 * sit);
        o(c, 0, 6, 16, 14, honey, russet);
        o(c, 0, 11, 9, 8, cream);
        for (const s of sides) o(c, s * 9, 17, 6.5, 4, cream, russet);
        b(c, -13, -1, 26, 6, 3, red, plum, 2);
        o(c, 0, 4, 3.7, 3.7, honey, russet, 0, 1.6);
        at(c, 0, -11, 0.16 * sin(10 * t));
        o(c, 0, 0, 17, 13.5, cream, russet);
        for (const s of sides)
          o(c, s * 15, -1, 6, 11, toast, russet, s * -0.47);
        o(c, -7, -3, 6.5, 7.6, "#eb9754");
        for (const s of sides) eye(c, 7 * s + 1, -2, 2.45, blink(t));
        o(c, 1, 4, 4, 2.7, plum);
        o(c, 1, 8.5, 3.4, 2.3 + 1.4 * abs(wag), red, russet, 0, 1.7);
        c.restore();
        c.restore();
        const point = 5 * pulse(t, 0.29, 0.09);
        at(c, 32, -5 + point, -0.13);
        b(c, -9, -18, 18, 15, 5, blue, plum);
        p(
          c,
          peach,
          plum,
          [-8, -5],
          [-10, 5, -8, 11],
          [-6, 14, -2, 11],
          [-2, 7],
          [2, 7],
          [2, 17, 9, 18, 9, 11],
          [9, -5],
        );
        l(c, russet, 1.8, [-2, 7], [-2, 3]);
        c.restore();
      },
      ({ c, t }) => {
        const go = ease(t, 0.03, 0.26),
          back = ease(t, 0.3, 0.59);
        const turn = ease(t, 0.23, 0.34),
          settle = ease(t, 0.48, 0.72);
        const away = go - back,
          breath = sin(13 * t);
        b(c, -46, 8, 86, 17, 8.5, "#cc4e78", plum);
        b(c, -48, 7, 90, 12, 6, rose, plum);
        l(c, "#ffcfcb", 2.5, [-39, 11], [-17, 11]);
        at(c, -16, -3 + 2 * settle, 0, 1, 1 + 0.045 * breath);
        rim(
          c,
          "#f49b42",
          6.6,
          [-11, 9],
          [-40, 17, -29, -5, -36, -10 + 4 * breath],
        );
        o(c, -5, 2, 22, 14, "#fc9942", russet);
        for (let j = 0; j < 3; j++)
          l(c, toast, 3, [-18 + j * 6, -8], [-19 + j * 6, -4]);
        at(c, 3, -2 + 0.8 * breath, 0.19 * settle);
        p(
          c,
          honey,
          russet,
          [-15, -1],
          [-12, -17],
          [-3, -10],
          [7, -10],
          [15, -16],
          [15, 4],
          [8, 17, -15, 12, -15, -1],
        );
        for (const s of sides) eye(c, 6 * s + 2, 0, 2.6, 1 - settle);
        o(c, 2, 5, 2.4, 1.7, russet);
        c.restore();
        const reach = pulse(t, 0.29, 0.1);
        rim(c, honey, 6.7, [3, 10], [17, 10, 23 + 13 * reach, 8 - 11 * reach]);
        o(c, 23 + 13 * reach, 8 - 11 * reach, 5.5, 4, cream, russet);
        c.restore();
        const x = 13 + 27 * away - 4 * settle,
          look = 1 - 2 * turn;
        const trot = sin(33 * t) * away;
        at(
          c,
          x,
          -2 + 4 * settle - 3 * abs(trot),
          0.16 * look * (1 - settle) - 0.1 * settle,
          0.89,
        );
        rim(
          c,
          cream,
          4.6,
          [-8 * look, 1],
          [-21 * look, 8, -20 * look, -7, -18 * look, -11 + 3 * breath],
        );
        o(c, -4 * look, 1, 12, 9, cream, plum);
        for (const s of sides)
          o(
            c,
            s * (7 + 3 * trot),
            8 - 4 * max(0, s * trot),
            4.8,
            3,
            cream,
            russet,
          );
        at(c, (6 - 5 * settle) * look, -6 + 5 * settle);
        p(
          c,
          cream,
          plum,
          [-12, -1],
          [-12, -14],
          [-4, -9],
          [3, -9],
          [12, -14],
          [12, 1],
          [12, 14, -12, 14, -12, -1],
        );
        for (const s of sides) {
          eye(c, s * 5 + look * 3, 0, 2.3, 1 - settle);
          o(c, s * 8, 4, 2.4, 1.4, rose);
        }
        o(c, look * 3, 4, 2, 1.5, russet);
        c.restore();
        c.restore();
        heart(
          c,
          3,
          -18 - 4 * settle,
          7.3 * ease(t, 0.37, 0.58) * (1 + 0.08 * breath),
        );
      },
      ({ c, t }) => {
        const hug = ease(t, 0.07, 0.38);
        const lift = pulse(t, 0.295, 0.14) + 0.63 * pulse(t, 0.61, 0.095);
        const boot = 10 + 7 * lift - 6 * hug;
        shadow(c, 2, 24, 40);
        at(c, boot, 5 - 8 * lift, 0.07 * lift);
        b(c, -8, -27, 18, 34, 4, blue, plum);
        b(c, -11, -9, 24, 10, 2, "#a4bcfd", plum);
        p(
          c,
          red,
          plum,
          [-10, 1],
          [9, 0],
          [15, 8],
          [29, 5, 31, 12, 29, 17],
          [-11, 17],
        );
        b(c, -12, 14, 43, 6, 3, cream, plum);
        l(c, cream, 2.4, [6, 5], [11, 3]);
        l(c, cream, 2.4, [10, 9], [15, 7]);
        c.restore();
        at(c, boot - 29 + 9 * hug, 5 - 6 * lift, 0.13 - 0.23 * hug);
        for (const s of sides) o(c, 8 * s, 15, 6, 5, honey, russet);
        o(c, 0, 6, 14, 11, "#d6854c", russet);
        o(c, -13, 7, 5, 5, "#fcbd7e", russet);
        for (const s of sides) o(c, s * 11, -17, 6.4, 6.5, "#d58654", russet);
        o(c, 0, -7, 16, 14, "#f5ab69", russet);
        o(c, 5, -3, 9, 6, cream);
        for (const s of sides) eye(c, s * 7 + 3, -9, 2.4, 1 - 0.94 * hug);
        o(c, 6, -5, 3, 2, plum);
        rim(c, "#ffc47b", 7, [4, 6], [9, 10, 21 + 6 * hug, 3]);
        o(c, 22 + 6 * hug, 3, 5, 5, "#ffcf88", russet);
        c.restore();
        heart(c, -43, -16, 7 * hug);
      },
      ({ c, t }) => {
        const night = ease(t, 0.04, 0.43),
          close = ease(t, 0.49, 0.86);
        o(c, 0, 20, 43, 6, "#458982");
        o(c, 30, -15, 10, 10, honey);
        o(c, 35, -19, 9, 9, "#434068");
        for (let j = 0; j < 3; j++)
          sparkle(
            c,
            -37 + 17 * j,
            -12 - 10 * (j % 2),
            3 + 1.5 * sin(16 * t + j),
          );
        for (const s of sides) l(c, "#c9e4f6", 1.9, [s * 43, 20], [0, -13]);
        p(c, "#df7350", plum, [-8, -15], [14, -13], [35, 19], [-27, 19]);
        p(c, "#ffba49", plum, [-8, -18], [18, 20], [-34, 20]);
        p(c, "#4b3862", plum, [-8, -8], [9, 19], [-24, 19]);
        for (const s of sides) {
          const x = -8 + s * (8 - 2 * night);
          o(c, x, 11, 6.5, 7, s < 0 ? "#f49456" : cream, russet);
          for (const j of sides)
            eye(c, x + j * 2.6, 10, 1.45, 1 - 0.88 * night);
        }
        heart(c, -8, -10 - 9 * night, 6.8 * night * (1 - close));
        for (const s of sides) {
          const edge = -8 + s * (15 - 15 * close);
          p(c, "#ff9a3b", russet, [-8, -9], [edge, 19], [-8 + s * 17, 19]);
        }
        o(c, 16, 6, 6.2, 6.2, night > 0.4 ? "#fff3af" : plum, russet);
        l(c, toast, 1.9, [16, 1], [16, 11]);
      },
    ],
  },
  {
    id: "go",
    color: "#68edb0",
    duration: 2130,
    words: {
      es: [
        "ir",
        "vas",
        "voy",
        "vamos",
        "vámonos",
        "vamos allá",
        "dónde vas",
        "iré",
        "quiero ir",
      ],
      ca: [
        "anar",
        "anem",
        "som-hi",
        "anem-hi",
        "aniré",
        "on vas",
        "vull anar",
        "aniràs",
        "anirem",
      ],
      en: ["go", "goes", "going", "went", "let’s go", "go ahead"],
      ja: [
        "行く",
        "いく",
        "行ける",
        "いける",
        "行こう",
        "いこう",
        "行け",
        "行きたい",
        "いきたい",
        "進め",
        "すすめ",
        "ゆく",
        "行った",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const green = ease(t, 0.16, 0.31),
          v = ease(t, 0.33, 0.92),
          x = -25 + 59 * v;
        rim(c, "#718498", 3, [5, 22], [5, -17]);
        b(c, -18, -24, 46, 20, 7, "#28436d", plum);
        for (let i = -1; i <= 1; i++) {
          const lit =
            i < 0 ? t < 0.18 : i === 0 ? t > 0.15 && t < 0.28 : green > 0.4;
          o(
            c,
            5 + 14 * i,
            -14,
            5.7,
            5.7,
            lit ? [red, honey, mint][i + 1] : "#102642",
          );
          if (lit) o(c, 3 + 14 * i, -16, 2, 1.6, white);
        }
        if (green > 0) {
          c.save();
          c.globalAlpha *= green;
          glints(c, 19, -13, 8, t);
          c.restore();
        }
        at(c, x, 5 - 2 * sin(v * PI), -0.12 * sin(v * PI));
        for (const s of sides) wheel(c, 12 * s, 13, 6.8, v * 11);
        p(
          c,
          honey,
          plum,
          [-19, 9],
          [-19, -2, -5, -2, -3, 7],
          [4, 7],
          [9, -5],
          [17, -3],
          [12, 10],
          [-19, 10],
        );
        l(c, red, 4, [-16, 0], [-7, 0]);
        l(c, "#54719b", 3, [10, -2], [8, -9], [3, -9]);
        o(c, 13, -6, 4.5, 4.5, cream, plum);
        if (v > 0.03) streaks(c, -20, 6, t, 0.73);
        c.restore();
        ink({ x: 0.055 * v, y: -0.025 * sin(v * PI) });
      },
      ({ c, t }) => {
        const wave = ease(t, 0.08, 0.34),
          run = ease(t, 0.28, 0.9);
        const x = -21 + 54 * run;
        l(c, "#5a678f", 4, [-51, 24], [53, 24]);
        for (let i = -1; i <= 1; i++)
          b(c, -19 + i * 4, 21, 4, 5, 1, i ? cream : plum);
        at(c, -23, 12, 0.38 * (1 - wave) - 0.25 * wave);
        rim(c, cream, 3, [0, 3], [0, -35]);
        const h = 4 * sin(18 * t);
        p(
          c,
          "#48e5a2",
          pine,
          [1, -34],
          [12, -36, 19, -25 + h, 30, -32 + h],
          [30, -17 + h],
          [17, -9 + h, 11, -20, 1, -18],
        );
        l(c, pale, 2.1, [5, -30], [15, -28, 21, -22 + h]);
        c.restore();
        if (run > 0.02) streaks(c, x - 22, 10, t, 0.9);
        at(c, x, 8 - sin(PI * run) * 2, 0.025 * sin(t * 37) * wave, 0.9);
        p(
          c,
          red,
          plum,
          [-21, 8],
          [-27, -5],
          [-19, -5],
          [-15, 0],
          [8, 0],
          [12, -3, 27, 2, 27, 8],
        );
        b(c, -27, -9, 12, 5, 2, honey, plum, 2);
        o(c, -2, -7, 9, 9, honey, russet);
        b(c, -4, -11, 13, 7, 3, plum);
        l(c, sky, 2.2, [1, -9], [7, -9]);
        for (const s of sides) wheel(c, s * 15, 9, 8, 13 * run);
        l(c, white, 2.9, [4, 2], [-2, 6]);
        c.restore();
      },
      ({ c, t }) => {
        const v = ease(t, 0.04, 0.96),
          jump = pulse(t, 0.48, 0.14),
          x = -23 + 43 * v;
        shadow(c, x, 23, 22 - 6 * jump);
        streaks(c, x - 19, 3, t, 1);
        at(c, x, 5 - 10 * jump, -0.24 * jump + 0.11 * sin(13 * t));
        for (const j of [-1, 0, 1]) wheel(c, 13 * j, 12, 7.4, 17 * v, honey);
        p(
          c,
          red,
          plum,
          [-20, -17],
          [0, -17],
          [4, -6],
          [23, -4, 24, 4, 19, 6],
          [-19, 6],
        );
        b(c, -22, -20, 24, 7, 3, cream, plum);
        b(c, -21, 3, 44, 6, 3, mint, plum);
        for (let i = 0; i < 3; i++)
          l(c, cream, 2.4, [-7 + i * 4, -10 + 3 * i], [i * 4, -11 + 3 * i]);
        p(
          c,
          sky,
          plum,
          [-14, 0],
          [-30, -4, -30, -17],
          [-25, -13],
          [-24, -17],
          [-13, -8],
        );
        c.restore();
      },
      ({ c, t }) => {
        const go = ease(t, 0.05, 0.88),
          a = 16 * t,
          hop = 3 * abs(sin(a));
        b(c, -51, -24, 31, 49, 5, "#da8a58", russet);
        b(c, -47, -20, 23, 42, 3, "#4b416c");
        const open = 1 - 0.89 * ease(t, 0.47, 0.78);
        p(
          c,
          "#fcbd5d",
          russet,
          [-47, -20],
          [-47 + 21 * (1 - open), -20 + 6 * open],
          [-47 + 21 * (1 - open), 22],
          [-47, 22],
        );
        o(c, -44 + 13 * (1 - open), 1, 2.5, 2.5, cream);
        l(c, "#83be81", 4, [-51, 25], [51, 25]);
        at(c, -20 + 54 * go, 2 - hop);
        for (const s of sides) {
          const d = 13 * s * cos(a),
            y = 18 + hop - 9 * max(0, s * sin(a));
          rim(c, "#6072bb", 5, [0, 3], [d, y]);
          b(c, d - 4, y - 2, 13, 6, 3, "#b45c43", plum);
        }
        b(c, -18, -7, 15, 18, 4, red, plum);
        b(c, -20, -12, 18, 7, 3, honey, russet);
        b(c, -16, -3, 11, 8, 2, "#f88755", russet, 2);
        b(c, -6, -9, 17, 18, 6, mint, plum);
        rim(c, "#45c39b", 5, [2, -3], [10 - 8 * sin(a), 2 + 5 * cos(a)]);
        o(c, 10 - 8 * sin(a), 2 + 5 * cos(a), 4, 4, peach, plum);
        o(c, 4, -13, 12, 11, peach, plum);
        p(
          c,
          toast,
          plum,
          [-6, -8],
          [-12, -21, 2, -31, 15, -20],
          [12, -17],
          [5, -17],
          [3, -12],
          [-3, -12],
        );
        eye(c, 10, -13, 2.5, blink(t));
        l(c, russet, 1.7, [9, -7], [12, -5, 15, -8]);
        b(c, -8, -23, 19, 7, 3, blue, plum);
        l(c, sky, 3, [-4, -18], [19, -18]);
        c.restore();
      },
      ({ c, t, ink }) => {
        const start = ease(t, 0.14, 0.43),
          a = (t - 0.14) * 16.6,
          run = ease(t, 0.14, 0.94);
        const x = -15 + 47 * run,
          y = 5 - 5 * start - 2 * start * abs(sin(a));
        l(c, "#c16859", 5, [-52, 24], [54, 24]);
        l(c, cream, 4, [-4, 18], [-10, 28]);
        for (const d of [-40, -24])
          p(c, "#8ec5ed", plum, [d, 20], [d - 3, 10], [d + 8, 20]);
        if (start > 0.28) streaks(c, x - 18, 1, t, 0.77);
        at(c, x, y);
        for (const s of sides) {
          const dx = 16 * s * cos(a) * start,
            up = 10 * start * max(0, s * sin(a));
          const footX = -18 + (s + 1) * 7 + dx,
            footY = 16 - y - up;
          rim(c, peach, 5, [-6, 1], [4 + 0.6 * dx, 8 - up], [footX, footY]);
          rim(c, "#4959aa", 7, [-6, 1], [4 + 0.6 * dx, 7 - up]);
          rim(
            c,
            s > 0 ? red : "#d04a60",
            4,
            [footX - 1, footY + 1],
            [footX + 7, footY + 1],
          );
        }
        at(c, -4, 1, 0.94 - 0.56 * start);
        rim(c, red, 12, [0, 0], [0, -14]);
        for (const s of sides) {
          const swing = s * 13 * cos(a) * start;
          const px = 6 * (1 - start) + s * 7 + swing,
            py = 8 - 12 * start - 7 * s * start * sin(a);
          rim(c, peach, 4.2, [s * 3, -11], [s * 9 + 0.7 * swing, 0], [px, py]);
          rim(c, red, 5.4, [s * 3, -11], [s * 7 + 0.43 * swing, -6]);
          o(c, px, py, 3.5, 3.5, peach, russet);
        }
        at(c, 0, -21, -0.54 + 0.34 * start);
        o(c, 1, 1, 10.2, 10, peach, plum);
        p(
          c,
          "#67406b",
          plum,
          [-8, 3],
          [-15, -8, -1, -15, 10, -6],
          [6, -1],
          [3, -4],
          [1, 1],
          [-4, 0],
        );
        l(c, honey, 3.7, [-10, -3], [10, -5]);
        eye(c, 6, 1, 2);
        c.restore();
        c.restore();
        c.restore();
        ink({ x: 0.055 * run, y: -0.028 * pulse(t, 0.37, 0.1) });
      },
    ],
  },
  {
    id: "come",
    color: "#ffb17f",
    duration: 2240,
    words: {
      es: [
        "venir",
        "ven",
        "ven aquí",
        "vienes",
        "viene",
        "ven conmigo",
        "vengan",
        "viniste",
        "vendrás",
      ],
      ca: ["venir", "vine", "vine aquí", "vens", "veniu", "vine amb mi"],
      en: ["come", "comes", "came", "coming", "come here", "come on"],
      ja: [
        "来る",
        "くる",
        "来て",
        "きて",
        "おいで",
        "こっちへおいで",
        "来い",
        "来てよ",
        "きてよ",
        "来た",
        "来ない",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const wave = 0.5 + 0.5 * cos(t * TAU * 2.56),
          head = 0.08 * sin(13 * t);
        b(c, -28, 18, 54, 8, 4, red, plum);
        o(c, 0, 9, 18, 13, cream, russet);
        at(c, -17, 7, -0.32 - 0.17 * wave);
        b(c, -8, -11, 15, 23, 7, honey, russet);
        l(c, cream, 2.4, [-4, -6], [-4, 3]);
        c.restore();
        at(c, -3, -7, head);
        p(
          c,
          cream,
          plum,
          [-17, -6],
          [-15, -19],
          [-5, -13],
          [5, -13],
          [16, -19],
          [18, -4],
          [24, 16, -23, 16, -17, -6],
        );
        p(c, toast, null, [-13, -16], [-6, -11], [-14, -6]);
        p(c, plum, null, [13, -15], [15, -7], [7, -11]);
        for (const s of sides) {
          l(c, plum, 2.5, [s * 7 - 3, -1], [s * 7, -5, s * 7 + 3, -1]);
          o(c, s * 11, 3, 3, 1.8, rose);
        }
        o(c, 0, 1, 2, 1.4, red);
        l(c, plum, 1.9, [-5, 4], [-3, 7, 0, 4], [3, 7, 5, 4]);
        c.restore();
        l(c, red, 5, [-12, 5], [0, 10, 11, 5]);
        o(c, 0, 9, 4.2, 4.2, honey, russet, 0, 1.8);
        at(c, 15, 12, 0.25 + 0.18 * wave);
        rim(c, cream, 9, [0, 0], [4, -17]);
        at(c, 4, -17, -1.2 * wave);
        b(c, -6, -12, 12, 16, 6, cream, plum);
        for (const s of sides) l(c, toast, 1.6, [s * 2, -10], [s * 2, -7]);
        c.restore();
        c.restore();
        sparkle(c, -30, -10, 4 + 2 * wave, honey);
      },
      ({ c, t }) => {
        const curl = (1 - cos(t * TAU * 2.31)) * 0.5;
        at(c, 2, 1, 0.12 - 0.18 * curl);
        b(c, -36, 4, 23, 17, 4, lilac, plum);
        b(c, -24, 2, 9, 20, 3, cream, plum);
        const tipX = 26 - 23 * curl,
          tipY = -20 + 8 * curl;
        rim(c, peach, 10, [10, 10], [23, -2, 28, -21, tipX, tipY]);
        p(
          c,
          peach,
          plum,
          [-16, 4],
          [-4, -1, -8, -10, 0, -10],
          [7, -9, 1, -2, 0, 0],
          [21, -7, 22, 8, 9, 15],
          [3, 21, -9, 19, -16, 18],
        );
        for (let j = 0; j < 3; j++)
          o(c, 1 + j * 6, 7 - j * 1.4, 4.3, 6.4, peach, russet, 0.19, 1.65);
        c.restore();
        for (let j = 0; j < 2; j++) {
          const u = (t * 2.31 + j * 0.38) % 1;
          c.save();
          c.globalAlpha *= sin(PI * u);
          const x = -2 - 17 * u;
          l(c, honey, 3, [x, -22], [x - 6, -16], [x, -10]);
          c.restore();
        }
      },
      ({ c, t, fran, ink }) => {
        const come = ease(t, 0.1, 0.62),
          settle = pulse(t, 0.66, 0.072);
        const gesture = 2.8 * cos(21 * t) * (1 - come);
        const perch = 10 + gesture + 2 * settle;
        rim(c, "#727fd8", 7, [-24, 14], [-8, 19], [2, perch + 3]);
        o(c, 4, perch + 1, 8, 6, peach, plum);
        rim(c, peach, 5.4, [4, perch - 2], [21, perch - 3]);
        o(c, 4, perch + 1, 5, 4, peach);
        fran(-26, 1, 1.02, 0.04 + 0.15 * come, come < 0.76 ? "sing" : "laugh");
        if (come < 0.65) {
          c.save();
          c.globalAlpha *= 1 - come / 0.65;
          for (const s of sides) l(c, honey, 2.5, [-5, 4], [-1, 4 + s * 5]);
          c.restore();
        }
        const x = 43 - 29 * come,
          flap = sin(39 * t) * (1 - come);
        at(
          c,
          x,
          perch - 12 - 8 * sin(PI * come),
          0.08 - 0.26 * settle,
          0.71 + 0.26 * come,
        );
        for (const s of sides)
          l(c, honey, 2.5, [s * 3, 4], [s * 3, 8], [s * 3 - 2, 8]);
        p(c, "#a95a4a", russet, [7, -4], [19, -10 + 4 * flap], [16, 1], [6, 4]);
        o(c, 1, -3, 13, 10, "#b36a4b", russet);
        o(c, -3, -2, 8, 8, "#ff8153");
        o(c, 0, 2, 5, 3, cream);
        o(c, -7, -9, 9, 9, "#df8050", russet);
        p(c, honey, russet, [-14, -10], [-21, -7], [-15, -5]);
        eye(c, -10, -10, 2.4, blink(t, 0.8));
        at(c, 3, -4, -0.36 - 1.05 * flap);
        p(
          c,
          "#874f54",
          russet,
          [0, 0],
          [1, -9, 13, -5, 17, -7],
          [14, 3, 2, 7, 0, 0],
        );
        l(c, "#ffc177", 2, [5, 0], [10, -1]);
        c.restore();
        c.restore();
        ink({ y: 0.03 * settle });
      },
      ({ c, t }) => {
        const v = ease(t, 0.04, 0.85),
          flap = cos(27 * t);
        at(c, 0, 3 * cos(13 * t), 0.12 * sin(8 * t), 0.43 + 0.63 * v);
        for (const s of sides) {
          at(c, s * 9, -2, 0, s, 1);
          p(
            c,
            "#66bff2",
            plum,
            [0, 0],
            [18, -3 + 5 * flap, 31, -9 + 15 * flap, 40, -8 + 11 * flap],
            [36, 5 + 11 * flap, 27, 6 + 9 * flap],
            [34, 9 + 9 * flap, 23, 14 + 6 * flap, 18, 11 + 5 * flap],
            [15, 19, 4, 13, 0, 7],
          );
          l(c, pale, 2.7, [10, 4], [22, 6 + 4 * flap, 33, -3 + 11 * flap]);
          c.restore();
        }
        o(c, 0, 2, 15, 17, cream, plum);
        o(c, 0, -6, 16, 13.7, sky, plum);
        for (const s of sides) {
          eye(c, 7 * s, -8, 2.6, blink(t));
          o(c, 7 * s, 15, 4.3, 3.3, honey, russet, 0, 1.8);
        }
        p(c, honey, russet, [-6, -3], [0, -6], [6, -3], [0, 3]);
        c.restore();
      },
      ({ c, t }) => {
        const run = ease(t, 0.11, 0.65),
          touch = pulse(t, 0.67, 0.074);
        const step = sin(38 * t) * sin(PI * run);
        const ring =
          sin(29 * t) * (1 - ease(t, 0.25, 0.49)) +
          0.59 * pulse(t, 0.75, 0.13) * sin(35 * (t - 0.65));
        const x = 38 - 52 * run - 3 * touch,
          y = 11 - 4 * abs(step) - 3 * touch;
        b(c, -49, 21, 105, 5, 2, "#8b7ea4", plum);
        p(
          c,
          "#15182e",
          "#7b749c",
          [23, 19],
          [23, -1],
          [23, -21, 53, -21, 53, -1],
          [53, 19],
        );
        at(c, -36, -11, 0.34 * ring, 0.78);
        rim(c, toast, 5, [0, -10], [0, -20]);
        o(c, 6 * ring, 15, 5, 5, red, russet);
        p(
          c,
          honey,
          russet,
          [-17, 11],
          [-10, 4, -16, -11, 0, -11],
          [16, -11, 10, 4, 17, 11],
        );
        l(c, cream, 3, [-6, 2], [-6, -4, -2, -6]);
        b(c, -18, 9, 36, 5, 2.3, "#f69736", russet);
        c.restore();
        c.save();
        c.globalAlpha *= max(1 - ease(t, 0.36, 0.52), pulse(t, 0.75, 0.13));
        for (let j = 0; j < 2; j++)
          l(
            c,
            honey,
            2.6,
            [-51 - j * 5, -20],
            [-58 - j * 4, -12, -53 - j * 5, -4 + 4 * ring],
          );
        c.restore();
        at(c, x, y, 0.09 * step, 0.59 + 0.34 * run);
        rim(c, rose, 2.5, [9, 6], [30, 15, 36, -3 + 5 * step, 27, -6]);
        o(c, 7, 3, 13, 9, "#9185bd", plum);
        for (const s of sides)
          o(
            c,
            8 + s * 8 + 3 * step * s,
            11 - 5 * max(0, s * step),
            5,
            3.3,
            peach,
            plum,
          );
        at(c, -6, -4, -0.12 + 0.21 * touch);
        for (const s of sides) {
          o(c, s * 7 + 2, -8, 7, 7.7, "#bfb6de", plum);
          o(c, s * 7 + 2, -8, 4.3, 4.8, rose);
        }
        o(c, 0, 0, 12, 10.5, "#cfc4ee", plum);
        eye(c, -7, -2, 2.3, blink(t, 0.685));
        eye(c, 2, -2, 2.3, blink(t, 0.685));
        o(c, -10, 3, 7.1, 4.6, cream);
        o(c, -16, 2, 3.1, 2.5, "#9d456c");
        o(c, 4, 4, 3, 1.8, rose);
        c.restore();
        c.restore();
      },
    ],
  },
  {
    id: "return",
    color: "#80e6cf",
    duration: 2390,
    words: {
      es: [
        "volver",
        "vuelvo",
        "vuelve",
        "vuelves",
        "volveré",
        "regresa",
        "regresar",
        "volverás",
        "volviste",
        "volveremos",
      ],
      ca: [
        "tornar",
        "torno",
        "torna",
        "tornes",
        "tornaré",
        "tornem",
        "tornaràs",
        "has tornat",
        "tornarem",
      ],
      en: [
        "return",
        "returns",
        "returned",
        "returning",
        "come back",
        "go back",
        "back home",
        "coming back",
        "came back",
        "coming home",
      ],
      ja: [
        "帰る",
        "かえる",
        "帰って",
        "戻る",
        "もどる",
        "戻って",
        "もどって",
        "帰ろう",
        "かえろう",
        "帰りたい",
        "かえりたい",
        "帰ってきて",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const u = ease(t, 0.01, 0.98),
          a = u * TAU;
        const point = (k) => [-27 * cos(k), -8 * sin(k)];
        for (let j = 0; j < 17; j++) {
          const step = a - 0.134 * j;
          if (step <= 0) continue;
          c.save();
          c.globalAlpha *= 1 - j / 17;
          l(c, j % 2 ? sky : cream, 3.7, point(step), point(step - 0.115));
          c.restore();
        }
        const [x, y] = point(a);
        at(c, x, y, 7 * PI * u - 0.4, 0.99 + 0.09 * cos(a));
        p(
          c,
          "#f29243",
          russet,
          [0, -13],
          [-4, -15, -21, 7, -20, 12],
          [-18, 19, -11, 14, -8, 10],
          [0, 1],
          [10, 13],
          [19, 20, 23, 10, 17, 3],
          [6, -12, 3, -14, 0, -13],
        );
        for (const s of sides) {
          l(c, cream, 3.8, [s * 11, -1], [s * 6, 5]);
          l(c, mint, 3.6, [s * 16, 5], [s * 11, 10]);
        }
        o(c, 0, -6, 3.8, 3.8, red, russet, 0, 2);
        c.restore();
        ink({ x: -0.05 * cos(a), rotate: 0.032 * sin(a) });
      },
      ({ c, t }) => {
        const down = sin(ease(t, 0.03, 0.96) * PI);
        const x = -12 + 27 * down,
          y = -4 + 14 * down;
        p(
          c,
          peach,
          plum,
          [-44, -23],
          [-25, -23],
          [-17, -17],
          [-8, -17],
          [-2, -16, -6, -11],
          [-25, -11],
          [-31, -8],
          [-44, -9],
        );
        o(c, -22, -11, 4.4, 5, peach, russet, 0, 1.7);
        l(c, cream, 2.5, [-11, -15], [-11, -6, x, y]);
        at(c, x, y, 0.11 * sin(11 * t));
        o(c, -7, -1, 14.6, 16.8, "#b53768", plum);
        b(c, -9, -11, 9, 23, 3, honey, russet, 2);
        o(c, 2, 0, 16.3, 16.4, red, plum);
        o(c, 2, 0, 11.3, 11.3, rose, cream);
        star(c, 2, 0, 9, down * 18);
        c.restore();
        if (down > 0.73)
          l(c, sky, 2.5, [x + 19, y - 9], [x + 27, y, x + 19, y + 8]);
      },
      ({ c, t }) => {
        const home = ease(t, 0.04, 0.63),
          fold = ease(t, 0.47, 0.68),
          put = ease(t, 0.68, 0.83);
        const x = -34 + 39 * home,
          y = -1 - 11 * sin(PI * home) + 4 * home;
        l(c, toast, 6, [0, 22], [48, 22]);
        for (let j = -1; j <= 1; j++)
          o(c, 23 + 9 * j, 15, 9, 7, "#d9813d", russet);
        at(c, x, y, 0.34 * put);
        for (const s of sides)
          rim(c, honey, 2, [s * 5, 5], [s * 5, 10], [s * 5 + 3, 10]);
        p(c, "#6f8ed6", plum, [-5, 2], [-19, -5], [-22, 4], [-9, 7]);
        o(c, -1, 0, 13, 9, "#a5c9ef", plum);
        o(c, 8, -7, 9.6, 9.6, "#a7e8de", plum);
        p(c, honey, russet, [16, -6], [23, -3], [15, -2]);
        eye(c, 11, -8, 2.3, blink(t, 0.73));
        const wing = (1 - fold) * sin(29 * t);
        p(
          c,
          "#6e93d8",
          plum,
          [2, 0],
          [-3, -6, -12, -4, -18, -6 + 9 * wing],
          [-16, 7 + 8 * wing, -3, 10, 2, 0],
        );
        l(c, cream, 2.2, [-5, -1], [-9, 1 + 4 * wing, -12, wing * 6]);
        c.restore();
        const greet = ease(t, 0.17, 0.49);
        at(
          c,
          36 - 3 * greet,
          8 - 6 * greet - 2 * sin(t * 20) * greet,
          -0.12 * greet,
        );
        o(c, 0, 6, 10, 13, honey, russet);
        o(c, 0, 0, 10, 10, "#ffd957", russet);
        eye(c, -4, -2, 2.2, blink(t, 0.78));
        p(c, "#ff8250", russet, [-8, 1], [-16, -3 + 4 * put], [-9, 6]);
        o(c, 7, 6, 4, 8, "#f4a645", russet, 0.4 + greet * 0.55 * sin(25 * t));
        c.restore();
        heart(c, 28, -20, 8.3 * greet);
        p(c, toast, russet, [2, 12], [26, 18, 47, 12], [43, 28, 5, 27, 2, 12]);
        l(c, honey, 2.7, [11, 17], [18, 22, 29, 19]);
      },
      ({ c, t }) => {
        const arrive = ease(t, 0.025, 0.61),
          run = ease(t, 0.32, 0.74),
          step = 22 * t;
        const greet = pulse(t, 0.68, 0.1),
          x = 37 - 31 * arrive;
        shadow(c, -3, 25, 45);
        b(c, -48, -9, 39, 32, 3, "#f8b666", russet);
        b(c, -18, -21, 7, 14, 2, "#d6694f", russet);
        rim(c, "#fa605b", 6, [-53, -6], [-29, -24], [-5, -6]);
        p(c, "#f8b666", null, [-43, -8], [-29, -19], [-14, -8]);
        b(
          c,
          -43,
          -4,
          12,
          13,
          2,
          arrive > 0.3 ? "#fff297" : "#675c85",
          russet,
          2,
        );
        l(c, russet, 1.7, [-37, -4], [-37, 8]);
        b(c, -28, -3, 16, 25, 4, "#54365a", russet);
        b(c, -28, -3, 16 * (1 - 0.83 * run), 25, 2, "#90c7cf", pine);
        at(c, x, 2 - 2 * abs(cos(step)) * (1 - arrive), -0.17 * greet);
        for (const s of sides) {
          const dx = s * (4 + 7 * cos(step) * (1 - arrive));
          rim(c, "#705dad", 5, [s * 4, 6], [dx, 18]);
          b(c, dx - 6, 16, 10, 6, 3, cream, plum);
        }
        b(c, -8, -6, 17, 15, 5, mint, plum);
        rim(c, mint, 5, [5, -1], [12, 6]);
        b(c, 10, 4, 8, 8, 2, null, russet);
        b(c, 4, 8, 19, 13, 3, "#e79659", russet);
        l(c, cream, 2.5, [12, 10], [12, 20]);
        rim(c, mint, 5, [-5, -2], [-12 - 3 * run, 6 - 3 * greet]);
        o(c, -13 - 4 * run, 6 - 3 * greet, 4.5, 4.2, peach, plum);
        o(c, 0, -12, 12, 12, peach, plum);
        p(
          c,
          toast,
          plum,
          [-11, -14],
          [-12, -25, 11, -29, 12, -14],
          [11, -7],
          [6, -13],
          [2, -18],
          [-3, -13],
        );
        for (const s of sides) eye(c, -3 + s * 4.2, -11, 2, 1 - greet);
        l(c, russet, 1.7, [-6, -6], [-4, -3, 0, -6]);
        c.restore();
        const hop = 10 * greet;
        at(c, -22 + 10 * run, 16 - hop, -0.29 * greet, 0.61 + 0.39 * run);
        rim(c, cream, 4, [-6, 1], [-12, 0, -15, -5 + 4 * sin(t * 36)]);
        o(c, 0, 1, 10, 7, honey, russet);
        for (const s of sides) o(c, s * 5, 7, 4, 3, cream, russet);
        o(c, 6, -5, 9, 8, cream, russet);
        o(c, 1, -7, 4, 7, toast, russet, 0.7);
        eye(c, 10, -7, 2);
        o(c, 15, -4, 3, 2.6, plum);
        c.restore();
        heart(c, -8, -19, 6.8 * run);
      },
      ({ c, t }) => {
        const u = ease(t, 0.02, 0.78);
        const x = -31 * cos(TAU * u),
          y = -12 * sin(PI * u);
        const lever = ease(t, 0.75, 0.88);
        b(c, -31, 6, 8, 19, 2, toast, russet);
        b(c, -44, -6, 34, 22, 7, "#cc485b", plum);
        b(c, -42, -4, 17, 18, 5, "#943951", plum, 1.7);
        b(c, -40, 0, 14, 4, 2, plum);
        at(c, -13, 5, -1.5 * (1 - lever));
        rim(c, cream, 2, [0, 0], [0, -18]);
        b(c, -1, -20, 11, 8, 2, honey, russet, 2);
        c.restore();
        if (u < 1) {
          at(c, x, y, 0.21 * sin(TAU * u), 0.48 + 0.57 * sin(PI * u));
          b(c, -17, -11, 34, 22, 3, cream, plum);
          l(c, "#b57d6a", 2.1, [-15, -9], [0, 3], [15, -9]);
          heart(c, 0, 2, 5.1);
          c.restore();
        }
        c.save();
        c.globalAlpha *= sin(PI * u);
        l(c, mint, 3.3, [37, 4], [31, 23, 4, 25, 0, 13]);
        p(c, mint, null, [-3, 21], [-4, 6], [10, 15]);
        c.restore();
      },
    ],
  },
  {
    id: "leave",
    color: "#94beff",
    duration: 2430,
    words: {
      es: [
        "me voy",
        "te vas",
        "se va",
        "marcharme",
        "marcharte",
        "vete",
        "te fuiste",
        "me fui",
        "se fue",
        "irme",
        "irte",
        "no te vayas",
      ],
      ca: [
        "me’n vaig",
        "te’n vas",
        "se’n va",
        "marxar",
        "marxes",
        "marxo",
        "ves-te’n",
        "no te’n vagis",
        "marxem",
      ],
      en: [
        "leave",
        "leaves me",
        "leaving",
        "you left",
        "walk away",
        "depart",
        "i left",
        "walked away",
      ],
      ja: [
        "去る",
        "去って",
        "さって",
        "出て行く",
        "でていく",
        "離れて",
        "はなれて",
        "行かないで",
        "いかないで",
        "離れる",
        "はなれる",
        "出ていく",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const u = ease(t, 0.02, 0.97),
          a = TAU * t * 2.9,
          x = -11 + 49 * u;
        b(c, -41, -17, 5, 40, 2, "#9295ba", plum);
        b(c, -45, 18, 14, 6, 2, "#66678b", plum);
        p(
          c,
          "#ffda78",
          plum,
          [-47, -16],
          [-39, -25],
          [-30, -16],
          [-33, -6],
          [-44, -6],
        );
        l(c, cream, 2.9, [-41, -16], [-40, -10]);
        shadow(c, x - 7, 23, 23);
        at(c, x, 5 - 2 * abs(cos(a)), 0, 1 - 0.16 * u);
        for (const s of sides) {
          const dx = 8 * cos(a) * s;
          rim(
            c,
            "#6468bd",
            4,
            [0, 4],
            [dx, 15 - 6 * max(0, s * sin(a))],
            [dx + 4, 15 - 6 * max(0, s * sin(a))],
          );
        }
        p(c, blue, plum, [-6, -9], [7, -8], [12, 7], [-10, 7]);
        l(c, honey, 5, [-5, -6], [-15, -4, -18, -9 + 4 * sin(a)]);
        o(c, 1, -13, 10.5, 10.5, peach, plum);
        p(
          c,
          toast,
          plum,
          [-9, -10],
          [-16, -23, 6, -31, 12, -18],
          [4, -17],
          [-1, -12],
        );
        eye(c, 7, -13, 1.8, blink(t));
        rim(c, sky, 3, [-3, -4], [-12, 2]);
        at(c, -14, 4, 0.22 * cos(a));
        b(c, -5, -3, 9, 6, 2, null, russet, 2.2);
        b(c, -12, 0, 20, 14, 3, "#d77749", russet);
        l(c, honey, 2.4, [-5, 2], [-5, 13]);
        c.restore();
        c.restore();
        ink({ x: 0.055 * u, rotate: 0.016 * cos(a) });
      },
      ({ c, t }) => {
        const v = ease(t, 0.03, 0.94),
          x = -1 + 37 * v;
        for (const dx of [-43, -26]) rim(c, toast, 5, [dx, 4], [dx, 23]);
        b(c, -52, 4, 37, 7, 2, "#de944f", russet);
        const loose = ease(t, 0.14, 0.35);
        l(
          c,
          cream,
          2,
          [-25, 4],
          [-24, 10 + 7 * loose, -13 - 8 * loose, 8 + 6 * loose],
        );
        at(c, x, 5 + 1.7 * sin(14 * t), 0.11 * sin(15 * t), 1 - 0.37 * v);
        p(c, "#fff1b3", plum, [-21, 0], [-3, 3], [21, 0], [12, 11], [-12, 11]);
        p(c, honey, russet, [-13, 0], [4, 3], [-11, 10]);
        p(c, cream, plum, [-13, -2], [3, -24], [4, 3]);
        p(c, red, plum, [4, -19], [16, -4], [4, 0]);
        p(c, sky, null, [1, -16], [1, -2], [-8, -3]);
        c.restore();
        waves(c, 16, t);
      },
      ({ c, t }) => {
        const v = ease(t, 0.03, 0.95),
          x = 20 * v,
          y = -4 - 10 * v,
          s = 1 - 0.56 * v;
        for (const d of sides)
          l(c, "#9cadc2", 3.4, [31 * d, 26], [13 * d + 16, -11]);
        for (let j = 0; j < 6; j++) {
          const a = ((j + 0.1 + v * 5) % 6) / 6,
            z = -8 + 34 * a;
          l(c, "#ba8d73", 3, [13 - a * 49, z], [30 + 6 * a, z]);
        }
        at(c, x + sin(33 * t), y, 0, s);
        b(c, -23, -20, 46, 38, 7, "#dc5251", plum);
        b(c, -20, -16, 40, 19, 4, "#253962", plum, 2);
        l(c, sky, 2.8, [-14, -5], [-9, -11]);
        for (const d of sides) button(c, 15 * d, 11, 3.7, honey);
        b(c, -12, 15, 24, 6, 2, "#8f8fac", plum);
        at(c, 7, 1, 0.48 * sin(25 * t));
        rim(c, peach, 5, [0, 0], [0, -6]);
        o(c, 0, -9, 5.5, 6, peach, russet);
        for (const d of sides) l(c, peach, 3.1, [d * 2, -11], [d * 4, -15]);
        c.restore();
        c.restore();
      },
    ],
  },
  {
    id: "meet",
    color: "#ff84ae",
    duration: 2230,
    words: {
      es: [
        "conocerte",
        "conocí",
        "nos conocimos",
        "nos vemos",
        "encontrarnos",
        "te conocí",
        "conocernos",
      ],
      ca: [
        "conèixer-te",
        "ens vam conèixer",
        "ens veiem",
        "trobar-nos",
        "retrobar-nos",
        "et vaig conèixer",
      ],
      en: ["meet", "meets", "meeting", "met", "meet you", "met you"],
      ja: [
        "会う",
        "あう",
        "会って",
        "逢う",
        "逢って",
        "逢える",
        "会える",
        "あえる",
        "出逢う",
        "出逢った",
        "出会う",
        "であう",
        "出会い",
        "であい",
        "会えた",
        "会いに",
        "出会った",
        "会えない",
        "あえない",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const meet = ease(t, 0.05, 0.57),
          clock = (TAU * Math.floor(8 * t)) / 12;
        shadow(c, 0, 25, 42);
        rim(c, "#6a809e", 4, [0, 20], [0, -14]);
        b(c, -8, 18, 16, 6, 3, "#8298b9", plum);
        o(c, 0, -17, 13, 13, "#f4a847", plum);
        o(c, 0, -17, 10, 10, cream);
        l(c, plum, 2.3, [0, -24], [0, -17], [5, -15]);
        l(c, red, 1.8, [0, -17], [7 * sin(clock), -17 - 7 * cos(clock)]);
        for (const s of sides) {
          const a = t * 23 + s,
            walk = 1 - meet;
          const cloth = s > 0 ? mint : "#e87888";
          at(c, s * (38 - 19 * meet), 5 - 2 * walk * abs(sin(a)), 0, -s, 1);
          for (const d of sides) {
            const x = d * (4 + 7 * cos(a) * walk),
              y = 15 - 7 * max(0, d * sin(a)) * walk;
            rim(c, "#7268be", 4.6, [4 * d, 4], [x, y]);
            b(c, x - 3, y, 10, 6, 3, cream, plum);
          }
          b(c, -9, -5, 18, 15, 6, cloth, plum);
          rim(c, cloth, 4.5, [6, 0], [10, 7]);
          o(c, 11, 8, 3.5, 3.5, peach, plum);
          o(c, 1, -10, 11.8, 11.6, peach, plum);
          p(
            c,
            s > 0 ? "#624164" : toast,
            plum,
            [-10, -6],
            [-15, -18, -1, -29, 13, -16],
            [8, -13],
            [3, -15],
            [-1, -10],
            [-5, -13],
            [-6, -6],
          );
          if (s > 0) o(c, -8, -20, 5, 5, "#613e5f", plum);
          else b(c, -11, -22, 19, 7, 3, honey, russet);
          for (const d of sides)
            eye(c, 4.6 * d + 4, -8, 1.8, blink(t, 0.64 + 0.04 * s));
          l(c, russet, 1.7, [2, -4], [5, -1, 8, -4]);
          const wave = ease(t, 0.12, 0.34) - 0.81 * ease(t, 0.69, 0.93);
          const px = -15 - 4 * cos(23 * t + s) * wave;
          rim(c, cloth, 4.7, [-6, 0], [-13, -5 * wave], [px, 6 - 20 * wave]);
          o(c, px, 6 - 20 * wave, 4.4, 4.9, peach, plum);
          c.restore();
        }
        ink({ scaleX: 1 - 0.024 * meet });
      },
      ({ c, t }) => {
        const arrive = ease(t, 0.03, 0.43),
          sniff = pulse(t, 0.45, 0.06) + pulse(t, 0.62, 0.06);
        for (const s of sides) {
          const left = s === -1,
            fur = left ? "#f4a254" : "#8496b8",
            dark = left ? russet : plum;
          const bow = pulse(t, left ? 0.78 : 0.89, 0.096),
            step = sin(t * 26 + s);
          const x = 33 - 7 * arrive + 2 * bow - 1.5 * sniff;
          const wag = sin(t * 27 + s);
          shadow(c, s * x, 23, 20);
          at(c, s * x, 4, 0, -s, 1.08);
          if (left) {
            rim(c, fur, 5, [-11, 6], [-23, 7, -21, -4, -23, -6 + 6 * wag]);
            l(c, cream, 4.6, [-22, -2 + 4 * wag], [-23, -6 + 6 * wag]);
          } else {
            at(c, -11, 5, 0.38 * wag);
            rim(
              c,
              fur,
              5,
              [0, 0],
              [-14, 0, -12, -14, -5, -12],
              [1, -11, -2, -5, -5, -6],
            );
            c.restore();
          }
          for (const j of sides) {
            const foot =
              j * 8 + 4 * j * step * (1 - arrive) + (j === 1 ? 8 * bow : 0);
            const up = 4 * max(0, step * j) * (1 - arrive);
            rim(c, fur, 5, [j * 7, 3], [foot, 14 - up]);
            o(c, foot + 1, 15 - up, 5, 3.2, cream, dark, 0, 1.8);
          }
          o(c, -3, 5, 14, 9, fur, dark, 0.3 * bow);
          if (left) o(c, -8, 1, 6, 5, toast);
          else o(c, 3, 7, 7, 5, cream);
          at(c, 7, -3 + 7 * bow + 1.8 * sniff, 0.15 * bow + 0.055 * step);
          rim(c, left ? red : mint, 3.8, [-6, 9], [5, 9]);
          if (!left) {
            for (const j of sides) {
              at(c, j * 6, -7, 0.22 * j + 0.15 * wag);
              p(c, fur, plum, [-6, 3], [0, -13], [6, 3]);
              p(c, rose, null, [-2, 0], [0, -7], [3, 0]);
              c.restore();
            }
          }
          o(c, 0, 0, 12, 11, fur, dark);
          if (left) o(c, -8, -3, 6.4, 11.3, toast, russet, 0.4 + 0.36 * step);
          else p(c, cream, null, [0, 3], [-8, 0, -9, 6], [1, 14, 10, 7]);
          o(c, 10, 3, 7.5, 5.9, cream, dark, 0, 1.9);
          eye(c, 5, -3, 2.7, blink(t, 0.74 + s * 0.04));
          o(c, 15, 0, 3.7, 3.1, plum);
          o(c, 14, -1, 1, 0.8, cream);
          if (bow > 0.04) o(c, 10, 8, 2.7, 4 * bow, rose);
          c.restore();
          c.restore();
        }
        if (sniff > 0.08)
          for (const s of sides) {
            c.save();
            c.globalAlpha *= sniff;
            l(c, pale, 2.4, [s * 2, -4], [s * 9, -10, s * 3, -14]);
            c.restore();
          }
      },
      ({ c, t, fran, ink }) => {
        const arrive = ease(t, 0.04, 0.47);
        const nod = pulse(t, 0.54, 0.084);
        shadow(c, 0, 25, 47);
        b(c, -48, -28, 96, 7, 3, "#df5463", russet);
        for (let i = -4; i <= 4; i++) {
          const x = 10 * i;
          p(
            c,
            i % 2 ? cream : "#ff696b",
            russet,
            [x - 5, -27],
            [x + 5, -27],
            [x + 6, -21],
            [x, -14, x - 6, -21],
          );
        }
        for (const s of sides) {
          const cx = s * (28 + (s > 0 ? 14 * (1 - arrive) : 0));
          const sip = pulse(t, s < 0 ? 0.51 : 0.69, 0.14);
          const cloth = s < 0 ? "#596ed4" : "#ed6e7c";
          b(c, cx + s * 11 - 4, 5, 9, 20, 4, "#e18c50", russet);
          if (s < 0)
            fran(
              cx,
              2,
              0.78,
              0.06 + 0.19 * nod,
              arrive > 0.7 ? "laugh" : "smile",
            );
          else {
            at(c, cx, -3 + 4 * arrive - 2 * nod, -0.14 * arrive);
            o(c, 1, 1, 14, 15, "#72445a", plum);
            o(c, 9, -10, 7.5, 7.2, "#82445c", plum);
            b(c, -9, 9, 20, 14, 6, cloth, plum);
            o(c, -2, -1, 11, 11, peach, plum);
            p(
              c,
              "#72445a",
              plum,
              [-13, -3],
              [-10, -17, 10, -15, 10, 1],
              [3, -2],
              [-2, -7],
              [-7, -2],
            );
            for (const j of sides) eye(c, -4 + j * 4, 0, 1.8, 1 - 0.95 * nod);
            l(c, russet, 1.7, [-6, 5], [-4, 8, -1, 5]);
            o(c, 6, 4, 2.5, 1.8, rose);
            c.restore();
          }
          const cupX = cx - s * (10 + 4 * arrive + 0.8 * sip),
            cupY = 9 - 5.5 * sip;
          rim(
            c,
            cloth,
            5.6,
            [cx + s * 4, 11],
            [cx, 15],
            [cupX + s * 6, cupY + 1],
          );
          o(c, cupX + s * 6, cupY + 1, 3.8, 4, peach, plum);
          at(c, cupX, cupY, s * 0.21 * sip);
          p(c, cream, russet, [-7, -4], [7, -4], [5, 7, -5, 7, -7, -4]);
          o(c, 0, -4, 7, 2.6, white, russet, 0, 1.7);
          o(c, 0, -4, 5, 1.7, toast);
          c.restore();
        }
        l(c, "#cc8151", 5, [0, 14], [0, 23]);
        o(c, 0, 25, 13, 2.8, "#eca771", russet);
        b(c, -34, 12, 68, 6, 3, "#f5b362", russet);
        l(c, pine, 3, [0, 10], [0, -3]);
        o(c, 0, 8, 5, 5, mint, pine);
        at(c, 0, -4, 0.3 * sin(13 * t), 0.8);
        for (let i = 0; i < 5; i++) {
          c.rotate(TAU / 5);
          o(c, 0, -3.5, 2.5, 3.5, red);
        }
        o(c, 0, 0, 2.8, 2.8, honey);
        c.restore();
        ink({ y: -0.03 * nod });
      },
    ],
  },
  {
    id: "follow",
    color: "#ffe887",
    duration: 2320,
    words: {
      es: [
        "sígueme",
        "seguiré tus pasos",
        "te sigo",
        "me sigues",
        "seguirte",
        "te seguiré",
        "seguir tus pasos",
      ],
      ca: [
        "segueix-me",
        "et segueixo",
        "em segueixes",
        "seguir-te",
        "et seguiré",
        "seguir els teus passos",
      ],
      en: ["follow", "follows", "followed", "following", "follow me"],
      ja: [
        "ついてくる",
        "ついて来る",
        "ついてきて",
        "ついて行く",
        "ついていく",
        "後を追う",
        "あとをおう",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const travel = ease(t, 0.03, 0.98);
        for (let j = 0; j < 3; j++) {
          const q = t * 17 - j * 1.8,
            x = 17 - 28 * j + 15 * travel;
          at(c, x, 8 + 2 * sin(q), 0.085 * cos(q), j ? 0.62 : 1);
          const color = j ? honey : cream;
          p(
            c,
            color,
            russet,
            [-17, -3],
            [-3, 0, 2, -6, 10, -4],
            [18, 13, -13, 13, -17, -3],
          );
          o(c, 7, -9, 10.5, 10.5, color, russet);
          p(c, "#ff923f", russet, [15, -9], [24, -6], [15, -4]);
          eye(c, 10, -11, 2, blink(t, 0.49 + j * 0.13));
          o(
            c,
            -5,
            2,
            8,
            4.7,
            j ? "#ffa345" : "#c0d7fa",
            russet,
            0.24 * cos(q),
            2,
          );
          if (!j) {
            b(c, -1, -21, 16, 5, 2, mint, pine, 2);
            b(c, 0, -26, 11, 7, 2, mint, pine, 2);
          }
          c.restore();
        }
        waves(c, 14, t);
      },
      ({ c, t }) => {
        const a = TAU * 2.1 * t,
          dx = -10 + 22 * t;
        l(c, "#8398bb", 3, [-54, 23], [54, 23]);
        for (let j = 0; j < 3; j++) {
          const x = 5 + j * 13 + dx;
          o(c, x, 20, 5, 2.8, "#7bc4e0");
        }
        at(c, 22 + dx, 6.8, 0, 0.738);
        for (const s of sides) {
          const lift = 12 * max(0, s * sin(a)),
            x = s * 10 * cos(a);
          rim(
            c,
            s === 1 ? blue : "#7168ba",
            8,
            [s * 6, -21],
            [s * 9 * cos(a) - 3, -5 - lift * 0.5],
            [x, 11 - lift],
          );
          b(c, x - 5, 9 - lift, 19, 10, 4, s === 1 ? red : "#c44561", plum);
          l(c, cream, 2.4, [x - 4, 17 - lift], [x + 12, 17 - lift]);
        }
        b(c, -13, -27, 26, 14, 4, "#46cba4", plum);
        rim(c, mint, 6, [-4, -24], [-4 - 12 * cos(a), -14]);
        o(c, -4 - 12 * cos(a), -14, 4.7, 4.8, peach, plum);
        at(c, 0, -32 - 2 * abs(sin(a)), 0.09 * cos(a));
        o(c, 0, 0, 11.6, 11.2, peach, plum);
        p(
          c,
          toast,
          plum,
          [-10, 5],
          [-16, -9, 1, -17, 11, -7],
          [13, -10],
          [14, -4, 4, -3],
          [1, -6],
          [-5, 2],
        );
        eye(c, 6, -1, 2.6, blink(t));
        l(c, russet, 2, [4, 5], [6, 7, 9, 4]);
        c.restore();
        c.restore();
        const q = a - 0.92;
        at(c, -22 + dx, 7 - 3 * abs(sin(q)), 0.04 * cos(q), 0.87);
        rim(c, cream, 4.5, [-9, 0], [-20, 0, -21, -9 + 5 * sin(24 * t)]);
        for (const s of sides) {
          const u = max(0, s * sin(q));
          rim(
            c,
            honey,
            5,
            [s * 7, 4],
            [s * 9 + 6 * s * cos(q), 13 - 5 * u],
            [s * 9 + 6 * s * cos(q) + 3, 13 - 5 * u],
          );
        }
        o(c, 0, 3, 14, 8, honey, russet);
        l(c, red, 5, [7, -6], [6, 5]);
        o(c, 10, -6, 11, 11, "#ffce76", russet);
        o(c, 17, -3, 8, 6, cream, russet);
        o(c, 3, -8, 6, 9, toast, russet, 0.61 + 0.53 * sin(q));
        eye(c, 14, -10, 2.4, blink(t));
        o(c, 23, -6, 3.6, 2.8, plum);
        o(c, 18, 4, 2.8, 4.4, rose);
        c.restore();
      },
    ],
  },
  {
    id: "hold",
    color: "#ffad9b",
    duration: 2280,
    words: {
      es: [
        "sostener",
        "me sostienes",
        "sostenme",
        "sujétame",
        "agárrame",
        "toma mi mano",
      ],
      ca: [
        "sostenir",
        "agafa’m",
        "subjecta’m",
        "agafa’m la mà",
        "agafar-te la mà",
      ],
      en: ["hold", "holds", "holding", "held", "hold me", "hold on"],
      ja: [
        "繋ぐ",
        "つなぐ",
        "繋いで",
        "つないで",
        "握る",
        "にぎる",
        "握って",
        "にぎって",
        "手をつなぐ",
        "手を繋ぐ",
        "てをつなぐ",
        "抱いて",
        "だいて",
        "手をつないで",
        "手を繋いで",
        "てをつないで",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const clasp = ease(t, 0.035, 0.28),
          walk = ease(t, 0.23, 0.9);
        const stride = (t - 0.28) * 19,
          skip = 8 * max(0, sin(stride)) * clasp;
        const dx = 18 * walk - 9;
        b(c, -55, 16, 110, 12, 4, "#4f5775", plum);
        for (let j = -3; j <= 3; j++) {
          const x = j * 15 - 5 * walk;
          p(c, cream, null, [x - 2, 18], [x + 6, 18], [x + 2, 26], [x - 7, 26]);
        }
        at(c, dx, 0);
        const palmX = 1 + 3 * sin(stride) * clasp,
          palmY = 5 - 3 * clasp - 0.48 * skip;
        for (const s of sides) {
          const child = s === 1;
          const x = child ? 21 : -20;
          const y = child ? 8 - skip : -1 - 2 * abs(sin(stride)) * clasp;
          const hue = child ? honey : "#48bfbd",
            skin = child ? "#ffca94" : "#e89771";
          const scale = child ? 0.81 : 1;
          for (const j of sides) {
            const footX = x + j * scale * (5 + 6 * cos(stride) * clasp);
            const footY =
              21 - 5 * max(0, j * sin(stride)) * clasp - (child ? skip : 0);
            rim(
              c,
              child ? "#876ed1" : "#5073b8",
              5,
              [x + j * 4, y + 6],
              [footX, footY - 1],
            );
            b(
              c,
              footX - 4,
              footY - 3,
              11,
              5.7,
              2,
              child ? red : cream,
              plum,
              1.8,
            );
          }
          const endX = palmX + s * 9 * (1 - clasp);
          const endY = palmY + s * 4 * (1 - clasp);
          rim(
            c,
            hue,
            6,
            [x - 5 * s, y - 4],
            [x - 13 * s, y - (child ? 4 : 1)],
            [endX + s * 4, endY],
          );
          rim(
            c,
            hue,
            5,
            [x + 6 * s, y - 3],
            [x + 15 * s, y + (child ? -5 - 0.7 * skip : 6 + 4 * cos(stride))],
          );
          o(
            c,
            x + 15 * s,
            y + (child ? -5 - 0.7 * skip : 6 + 4 * cos(stride)),
            3.7,
            3.7,
            skin,
            plum,
          );
          b(c, x - 9 * scale, y - 9, 18 * scale, 17, 5, hue, plum);
          at(
            c,
            x,
            y - 14 * scale,
            child ? -0.13 * clasp : 0.14 * (1 - walk),
            scale,
          );
          if (child)
            for (const side of sides) o(c, 10 * side, -6, 5, 6, toast, russet);
          o(c, 0, 0, 12, 11, skin, plum);
          p(
            c,
            child ? toast : "#523d5a",
            plum,
            [-11, 3],
            [-17, -12, 3, -16, 11, -8],
            [12, -4],
            [8, -6],
            [4, -3],
            [0, -7],
            [-5, -2],
            [-9, -2],
          );
          for (const j of sides)
            eye(c, j * 5 + 1, 1, 2, blink(t, child ? 0.74 : 0.44));
          l(c, russet, 1.9, [-2, 6], [1, 9, 5, 5]);
          if (child) o(c, -8, 4, 3, 1.8, rose);
          c.restore();
        }
        at(c, palmX, palmY, 0.1 * sin(stride));
        o(c, -9 * (1 - clasp) - 2, 0, 6.6, 5.4, "#e89771", plum);
        o(c, 9 * (1 - clasp) + 2, 1, 4.8, 4.6, "#ffca94", russet);
        for (let j = -1; j <= 1; j++)
          o(
            c,
            -9 * (1 - clasp) + j * 2.7,
            -2,
            1.9,
            3.5,
            "#f3ac7e",
            russet,
            0.21,
            1.2,
          );
        c.restore();
        c.restore();
        ink({ y: -0.004 * skip });
      },
      ({ c, t, fran, ink }) => {
        const grasp = ease(t, 0.09, 0.31);
        const sway = 0.26 * sin(14 * t) * grasp;
        rim(c, "#9ec8e3", 4, [-41, -26], [42, -26]);
        for (const s of sides) {
          const a = sway + (s < 0 ? 0.06 * sin(t * 19) : 0);
          at(c, 24 * s, -25, a);
          rim(c, "#8e77d5", 3.4, [0, 0], [0, 9]);
          rim(
            c,
            s < 0 ? "#f6954a" : "#53c9bf",
            4.5,
            [0, 8],
            [-11, 23],
            [11, 23],
            [0, 8],
          );
          b(c, -5, -3, 10, 6, 2, cream, plum, 1.8);
          c.restore();
        }
        const handX = 24 - 23 * sin(sway),
          handY = 18 - 20 * grasp;
        const x = -10 - 22 * sway;
        rim(c, "#7483d4", 7, [x + 8, 21], [handX + 3, 20], [handX, handY]);
        fran(x, 9, 0.88, 0.25 * sway, grasp > 0.9 ? "smile" : "surprise");
        at(c, handX, handY, sway);
        b(c, -8, -1, 16, 10, 4, peach, plum);
        for (let j = -1; j <= 1; j++)
          o(c, j * 5.2, -1.4, 3.2, 5.4, peach, russet, 0.12, 1.75);
        o(c, -6, 4, 5.6, 3.2, peach, russet, -0.48, 1.7);
        c.restore();
        ink({ rotate: 0.09 * sway });
      },
      ({ c, t }) => {
        const squeeze = 0.5 + 0.5 * cos(15 * t);
        at(c, 0, -1 + 1.8 * sin(t * 10), 0.08 * cos(12 * t));
        rim(c, toast, 8, [14, 4], [25, 12, 41, -5, 39, -10]);
        o(c, 3, 6, 30, 12, "#d1854a", russet);
        for (const s of sides)
          o(c, -19 + s * 11, -13, 5.5, 6, "#b76b44", russet);
        o(c, -19, -4, 15, 14, "#e19853", russet);
        o(c, -15, 0, 11, 7.4, cream);
        for (const s of sides) eye(c, -16 + 7 * s, -7, 2.2, blink(t, 0.47));
        o(c, -15, -1, 3, 2, russet);
        at(c, 6, -5 + 3 * squeeze, 0.27 - 0.15 * squeeze);
        p(
          c,
          rose,
          russet,
          [0, 10],
          [-16, -2, -10, -12, -5, -8],
          [-3, -14, 3, -14, 6, -8],
          [12, -11, 15, -1, 0, 10],
        );
        for (const s of sides) l(c, cream, 2, [-1, 5], [s * 5, -5]);
        c.restore();
        for (const s of sides)
          o(c, 5 + s * (10 - 3 * squeeze), 3, 5, 7, toast, russet, s * 0.53);
        c.restore();
        waves(c, 15, t);
      },
    ],
  },
  {
    id: "reach",
    color: "#ffe080",
    duration: 2360,
    words: {
      es: [
        "alcanzar",
        "alcanzo",
        "alcanzas",
        "alcanzarte",
        "llegar a ti",
        "extiendo la mano",
        "alcanza",
        "extiende la mano",
      ],
      ca: [
        "arribar fins a tu",
        "abastar",
        "allarga la mà",
        "allargo la mà",
        "arribar a tu",
        "allargar la mà",
      ],
      en: ["reach", "reaches", "reached", "reaching", "reach out"],
      ja: [
        "届く",
        "とどく",
        "届いて",
        "とどいて",
        "手を伸ばす",
        "てをのばす",
        "届け",
        "とどけ",
        "届かない",
        "とどかない",
        "手を伸ばして",
        "てをのばして",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const u = ease(t, 0.06, 0.42) - 0.4 * ease(t, 0.72, 0.95),
          touch = pulse(t, 0.495, 0.102);
        const x = 21 - 2 * u + 10 * touch;
        star(c, x, -9 - 4 * touch, 13.7, -0.2 + sin(12 * t) * 0.21);
        sparkle(c, x + 12, -19, 3 + 2 * touch);
        at(c, -28 + 27 * u, 10 - 8 * u, -0.56);
        b(c, -23, -9, 19, 20, 3, blue, plum);
        b(c, -11, -10, 8, 22, 3, sky, plum);
        p(
          c,
          peach,
          plum,
          [-5, -7],
          [1, -9],
          [15, -10],
          [24, -11, 23, -5, 18, -4],
          [8, -2],
          [16, 2, 12, 7],
          [4, 13, -2, 8],
          [-5, 7],
        );
        for (let j = 0; j < 3; j++)
          o(c, 5 + j * 3.2, 5 - j * 2.7, 4.7, 3.2, peach, russet, 0.03, 1.6);
        c.restore();
        ink({ x: 0.046 * u });
      },
      ({ c, t }) => {
        const tall = ease(t, 0.035, 0.46) - 0.28 * ease(t, 0.71, 0.98),
          bite = ease(t, 0.37, 0.56);
        const cx = -21 + 22 * tall,
          cy = 6 - 14 * tall;
        rim(c, "#a56948", 4, [44, -20], [22, -15], [15, -10]);
        leaf(c, 32, -17, -0.28, 0.85);
        leaf(c, 25, -15, 1.6, 0.82);
        p(c, honey, russet, [-28, 23], [cx - 11, cy], [cx + 8, cy], [-9, 23]);
        for (let i = 1; i < 4; i++) {
          const u = i * 0.23;
          o(
            c,
            -18 + u * (cx + 18) + 3 * sin(i * 4),
            22 + (cy - 22) * u,
            4,
            3,
            toast,
          );
        }
        at(c, cx, cy, -0.14 + 0.08 * sin(15 * t));
        for (const s of sides) {
          rim(c, honey, 2.4, [s * 6, -8], [s * 8, -15]);
          o(c, s * 8, -15, 3, 3, toast);
        }
        o(c, -12, -6, 7, 3.8, honey, russet, 0.59);
        o(c, 0, 0, 13, 12, honey, russet);
        o(c, 10, 4, 10, 7, peach, russet);
        eye(c, 4, -3, 2.4, blink(t));
        o(c, 15, 2, 1.6, 1.6, russet);
        if (bite > 0.5) leaf(c, 15, 9, 0.69 + 0.15 * sin(23 * t), 0.67);
        c.restore();
        if (bite <= 0.5) leaf(c, 19, -12, 2.27, 0.68);
      },
    ],
  },
  {
    id: "touch",
    color: "#7ce6ff",
    duration: 2170,
    words: {
      es: [
        "me tocas",
        "te toco",
        "tocarte",
        "tócame",
        "rozar",
        "acariciar",
        "tocar tu piel",
        "acaríciame",
      ],
      ca: [
        "em toques",
        "et toco",
        "tocar-te",
        "toca’m",
        "acariciar",
        "tocar la pell",
        "acaricia’m",
      ],
      en: ["touch", "touches", "touched", "touching", "caress"],
      ja: [
        "触れる",
        "ふれる",
        "触れて",
        "ふれて",
        "触りたい",
        "さわりたい",
        "触れたい",
        "ふれたい",
        "触る",
        "さわる",
        "触って",
        "さわって",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const down = ease(t, 0.06, 0.36) - ease(t, 0.56, 0.85),
          hit = pulse(t, 0.365, 0.096);
        o(c, 0, 12, 46, 12, "#3579c4");
        for (let j = 0; j < 3; j++) {
          const u = ease(t, 0.29 + 0.083 * j, 0.83 + 0.056 * j);
          c.save();
          c.globalAlpha *= sin(PI * u);
          o(c, 0, 11, 8 + 36 * u, 2 + 9 * u, null, j % 2 ? sky : pale, 0, 2.6);
          c.restore();
        }
        at(c, 2, -10 + 10 * down, 0.42, 0.79 + 0.21 * down);
        b(c, -13, -22, 25, 9, 3, lilac, plum);
        p(
          c,
          peach,
          plum,
          [-11, -14],
          [-14, -2, -10, 3],
          [-8, 7, -4, 3],
          [-4, 11],
          [-3, 17, 4, 16, 5, 11],
          [5, 2],
          [13, 3, 10, -14],
        );
        for (const x of [-8, -3, 2]) l(c, russet, 1.6, [x, -4], [x, 1]);
        l(c, cream, 2.4, [1, 6], [1, 10]);
        c.restore();
        l(c, pale, 2.8, [-10, 12], [-2, 16, 8, 12]);
        for (const s of sides)
          drop(c, s * (8 + 8 * hit), 8 - hit * 9, 3.2 * hit, s * 0.53);
        ink({ y: 0.029 * hit });
      },
      ({ c, t }) => {
        const rest = ease(t, 0.06, 0.28) - ease(t, 0.78, 0.97);
        const rub = 0.5 - 0.5 * cos(14 * t),
          tilt = 0.22 * rest * (rub - 0.2);
        const x = -8 + 4 * rest * (rub - 0.5),
          y = 9 - 3 * rest;
        shadow(c, x, 26, 25);
        at(c, x, y, tilt);
        p(
          c,
          "#ffaf58",
          russet,
          [-22, 1],
          [-20, -19],
          [-9, -12],
          [0, -16, 10, -12],
          [20, -20],
          [22, 2],
          [23, 27, -23, 27, -22, 1],
        );
        for (const s of sides) {
          p(c, rose, null, [19 * s, -13], [18 * s, -5], [13 * s, -9]);
          o(c, 4 * s, 7, 8, 5.3, cream);
          if (rest > 0.58) l(c, plum, 3, [s * 13, 0], [s * 10, 4, s * 6, 0]);
          else eye(c, s * 9, -1, 3.1);
          for (let j = 0; j < 2; j++)
            l(c, cream, 2, [s * 15, 6 + j * 4], [s * 28, 3 + j * 8]);
          o(c, s * 15, 4, 4, 2.4, "#ee7658");
        }
        o(c, 0, 4, 3.8, 2.4, plum);
        l(c, russet, 1.9, [-6, 9], [-2, 12, 0, 8], [3, 12, 6, 9]);
        c.restore();
        at(c, 23 - 15 * rest + 15 * rub, -17 + 6 * rest, -0.18 + 0.13 * rub);
        b(c, 14, -8, 16, 16, 3, mint, plum);
        b(c, 11, -9, 7, 18, 2, pale, plum, 1.8);
        p(
          c,
          peach,
          plum,
          [12, -6],
          [6, -7, -7, -9, -12, -5],
          [-21, -2],
          [-29, 0, -25, 8, -18, 6],
          [-4, 3],
          [4, 7, 11, 6],
        );
        l(c, russet, 1.9, [-11, 2], [-4, 0, 1, 1]);
        c.restore();
        heart(c, -40, -10 - 8 * rest, (5 + 2 * rub) * rest);
      },
      ({ c, t }) => {
        const land = ease(t, 0.04, 0.42) - 0.78 * ease(t, 0.66, 0.89),
          sneeze = pulse(t, 0.68, 0.041);
        at(c, -11, 9 - 4 * sneeze, 0.19 * sneeze);
        o(c, -9, 0, 19, 15, "#e49355", russet);
        o(c, -22, 2, 10, 16, toast, russet, -0.42);
        o(c, 8, 3, 15, 10, cream, russet);
        o(c, 16, -3, 7, 5.4, plum);
        o(c, 17, -5, 2.6, 1.3, white);
        eye(c, -2, -4, 3.2, 1 - 0.91 * land);
        l(c, russet, 2, [7, 6], [13, 10, 17, 7]);
        c.restore();
        const flap = 0.24 + 0.76 * abs(cos(t * 26));
        at(c, 32 - 27 * land, -11 + 6 * land + sin(17 * t), -0.3 + 0.23 * land);
        for (const s of sides) {
          at(c, 0, 0, 0, s * flap, 1);
          o(c, 8, -6, 7, 9, lilac, plum, 0.56);
          o(c, 7, 3, 5.7, 5.4, rose, plum);
          o(c, 10, -8, 2.3, 2.3, cream);
          c.restore();
        }
        l(c, plum, 4, [0, -8], [0, 5]);
        c.restore();
      },
    ],
  },
  {
    id: "turn",
    color: "#a6ccff",
    duration: 2170,
    words: {
      es: [
        "girar",
        "giras",
        "gira",
        "girando",
        "date la vuelta",
        "gírate",
        "dando vueltas",
      ],
      ca: [
        "girar",
        "gires",
        "gira",
        "girant",
        "gira’t",
        "fer mitja volta",
        "fent voltes",
      ],
      en: [
        "turn",
        "turns",
        "turned",
        "turning",
        "turn around",
        "spin",
        "spinning",
        "spins",
      ],
      ja: [
        "回る",
        "まわる",
        "回って",
        "まわって",
        "振り向く",
        "ふりむく",
        "振り向いて",
        "ふりむいて",
        "回り出す",
        "まわりだす",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const a =
          PI * (ease(t, 0.03, 0.36) + ease(t, 0.59, 0.87)) + 0.21 * sin(17 * t);
        rim(c, "#99a1c9", 4, [0, -3], [0, 21]);
        p(c, "#e17963", plum, [-23, 24], [0, 12], [23, 24]);
        const roll = cos(a);
        if (abs(roll) < 0.62) {
          const front = 1 - ease(abs(roll), 0.21, 0.62);
          at(c, 0, 0, 0, front, 1);
          o(c, 0, -5, 8, 10, honey, russet);
          o(c, 0, -16, 3.3, 5, red);
          o(c, 0, -11, 7, 6.5, cream, russet);
          for (const s of sides) eye(c, 3 * s, -12, 1.3);
          p(c, "#ff9549", russet, [-3, -9], [3, -9], [0, -5]);
          c.restore();
        }
        if (abs(roll) > 0.015) {
          at(c, 0, 4, 0, roll, 1);
          l(c, honey, 4.2, [-31, 0], [29, 0]);
          p(
            c,
            honey,
            russet,
            [-21, 0],
            [-31, -8],
            [-40, -8],
            [-35, 0],
            [-40, 8],
            [-31, 8],
          );
          p(c, honey, russet, [27, -8], [41, 0], [27, 8]);
          c.globalAlpha *= ease(abs(roll), 0.18, 0.56);
          p(
            c,
            "#36b9ac",
            pine,
            [-7, -1],
            [-15, -6, -23, -8, -20, -19],
            [-15, -15, -9, -25, -5, -12],
            [4, -11],
          );
          o(c, 1, -9, 12, 9, honey, russet);
          for (let j = 0; j < 3; j++) o(c, 6 + j * 3, -23, 2.8, 3.9, red);
          o(c, 9, -17, 8, 7.5, cream, russet);
          eye(c, 11, -18, 1.7);
          p(c, "#ff9549", russet, [16, -18], [23, -15], [15, -13]);
          c.restore();
        }
        o(c, 0, 4, 4, 4, sky, plum);
        for (const s of sides) {
          const x = 20 * sin(10 * t) * s;
          l(c, sky, 2, [x, 14], [x + 18 * s, 12, x + 24 * s, 5]);
        }
      },
      ({ c, t, ink }) => {
        const turn = TAU * (6 * t - 3.1 * t * t),
          wobble = 0.12 + 0.29 * ease(t, 0.48, 0.89);
        const x = 12 * sin(8 * t);
        shadow(c, x, 23, 20);
        at(c, x, 19, wobble * cos(turn));
        rim(c, honey, 5, [0, -38], [0, -25]);
        p(c, "#f75967", plum, [-23, -25], [24, -25], [3, -3], [0, 4], [-4, -2]);
        l(c, "#ffad5f", 4, [-11, -15], [0, -11, 11, -15]);
        o(c, 0, -24, 24, 9, red, plum);
        o(c, 0, -24, 16, 5.7, honey, russet);
        o(c, 0, -25, 5.6, 4.1, mint, plum);
        o(c, 19 * cos(turn), -24 + 6 * sin(turn), 3.5, 2, white);
        b(c, -6, -43, 12, 8, 3, sky, plum);
        c.restore();
        for (const s of sides) {
          const w = s * 4 * cos(turn);
          l(
            c,
            sky,
            2.4,
            [s * 27, 1],
            [s * 41, 4 + w, s * 33, 9 + w, s * 13, 10],
          );
        }
        ink({ rotate: 0.044 * sin(turn) });
      },
    ],
  },
  {
    id: "rise",
    color: "#ffc362",
    duration: 2240,
    words: {
      es: [
        "subir",
        "sube",
        "subes",
        "subiendo",
        "levantarse",
        "levántate",
        "me levanto",
      ],
      ca: [
        "pujar",
        "puja",
        "puges",
        "pujant",
        "aixecar-se",
        "aixeca’t",
        "m’aixeco",
      ],
      en: ["rise", "rises", "rising", "rose up", "rise up", "stand up"],
      ja: [
        "昇る",
        "のぼる",
        "上がる",
        "あがる",
        "立ち上がる",
        "たちあがる",
        "立ち上がれ",
        "たちあがれ",
        "上る",
        "立ち上がって",
        "たちあがって",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const rise = ease(t, 0.045, 0.7),
          y = 14 - 21 * rise;
        for (let j = 0; j < 10; j++) {
          const a = (j * TAU) / 10 + 0.44 * t;
          if (sin(a) > 0.45) continue;
          l(
            c,
            honey,
            3.1,
            [17 * cos(a), y + 17 * sin(a)],
            [21 * cos(a), y + 21 * sin(a)],
          );
        }
        c.save();
        c.beginPath();
        c.rect(-26, -30, 52, 50);
        c.clip();
        o(c, 0, y, 13.5, 13.5, honey, "#cc6936");
        face(c, 0, y - 2, 5.5, rise);
        c.restore();
        for (const s of sides) {
          const x = s * (15 + 18 * rise);
          l(c, cream, 5, [x - 10, 0], [x + 10, 0]);
          o(c, x - 1, -3, 7, 5, cream);
        }
        p(
          c,
          "#4bbca7",
          pine,
          [-47, 16],
          [-26, -9, -11, 4, 10, 13],
          [42, 21],
          [-47, 21],
        );
        p(c, "#8ddd84", pine, [-20, 21], [15, -3, 29, -9, 48, 21]);
        l(c, pale, 2.8, [12, 8], [24, 0, 32, 5]);
      },
      ({ c, t, ink }) => {
        const up = ease(t, 0.19, 0.61),
          stretch = ease(t, 0.28, 0.64);
        const lean = sin(PI * up),
          x = -12 + 22 * up;
        const hip = 9 - 8 * up;
        shadow(c, 0, 25, 43);
        for (const d of [-31, -9]) rim(c, "#c99556", 3.5, [d, 10], [d - 2, 23]);
        rim(c, "#d9975b", 4, [-31, 10], [-35, -14]);
        b(c, -39, -16, 12, 17, 4, "#f49568", russet);
        b(c, -35, 6, 33, 8, 3, "#ed756b", russet);
        for (const s of sides) {
          const end = 12 + s * 7;
          const kneeX = end + 6 * (1 - up);
          rim(
            c,
            s > 0 ? blue : "#6257a4",
            6.5,
            [x + s * 4, hip],
            [kneeX, hip + 3 + 5 * up],
            [end, 20],
          );
          b(c, end - 4, 18, 13, 7, 3, s > 0 ? red : "#c45753", plum);
        }
        at(c, x, hip, 0.36 * lean);
        p(c, mint, plum, [-10, 1], [-10, -16, 11, -16, 11, 2]);
        for (const s of sides) {
          const dx = s * (15 + 5 * stretch) + 4 * (1 - stretch),
            dy = 1 - 24 * stretch;
          rim(c, mint, 5, [s * 6, -8], [s * 15, -6 - 6 * stretch], [dx, dy]);
          o(c, dx, dy, 4.7, 4.7, peach, plum);
        }
        at(c, 0, -18, -0.24 * up);
        o(c, 0, 0, 11, 11, peach, plum);
        p(
          c,
          toast,
          plum,
          [-10, 3],
          [-17, -8, -1, -18, 11, -7],
          [14, -10],
          [13, -3, 5, -3],
          [2, -5],
          [-6, 0, -6, -1],
        );
        for (const s of sides) eye(c, s * 5 + 1, 1, 2.1, 1 - stretch);
        o(c, 1, 6, 2.4, 1.3 + 1.8 * stretch, russet);
        c.restore();
        c.restore();
        ink({ y: -0.046 * up });
      },
    ],
  },
  {
    id: "open",
    color: "#92efc2",
    duration: 2260,
    words: {
      es: [
        "abrir",
        "abre",
        "abres",
        "abro",
        "ábreme",
        "abriendo",
        "abriré",
        "abre los ojos",
      ],
      ca: [
        "obrir",
        "obre",
        "obro",
        "obre’m",
        "obrint",
        "obriré",
        "obres els ulls",
        "obres la porta",
        "obre els ulls",
      ],
      en: ["open", "opens", "opening", "opened", "open up"],
      ja: [
        "開く",
        "ひらく",
        "開いて",
        "ひらいて",
        "開けて",
        "あけて",
        "開ける",
        "あける",
        "開いた",
        "ひらいた",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const lift = ease(t, 0.15, 0.43),
          jolt = pulse(t, 0.46, 0.072);
        at(c, 0, 1 + 2 * jolt, 0.056 * sin(t * 35) * (1 - lift));
        at(c, 0, 2 - lift * 11, 0, 1, 1 - 0.27 * lift);
        p(
          c,
          toast,
          russet,
          [-28, 0],
          [-28, -16, -22, -18, -14, -18],
          [15, -18],
          [29, -18, 28, -10, 28, 0],
        );
        for (const s of sides) l(c, honey, 5, [s * 17, -15], [s * 18, -3]);
        b(c, -29, -4, 58, 7, 3, honey, russet);
        c.restore();
        if (lift > 0.1) {
          o(c, 0, 5, 27, 14 * lift, "#582946", russet);
          for (let i = -2; i <= 2; i++) {
            const arc = pulse(t, 0.45 + 0.037 * i, 0.14);
            const y = 5 - 9 * lift - 12 * arc;
            o(c, i * 10, y, 6.2, 5.4, honey, russet, i * 0.42, 2);
            o(c, i * 10, y, 3, 2, "#ffed91");
          }
        }
        b(c, -27, 3, 54, 19, 4, "#bf683d", russet);
        b(c, -29, 1, 58, 7, 2.5, "#ee9c42", russet);
        for (const s of sides) b(c, s * 18 - 2.5, 4, 5, 16, 1, honey);
        b(c, -6, 5, 12, 12, 2.6, honey, russet);
        o(c, 0, 10, 2.3, 2.8, plum);
        for (const s of sides)
          sparkle(
            c,
            36 * s,
            -6,
            8 * lift * (0.7 + 0.3 * sin(t * 21 + s)),
            honey,
          );
        c.restore();
        ink({ scale: 1 + 0.029 * jolt });
      },
      ({ c, t }) => {
        const bloom = ease(t, 0.055, 0.53),
          a = 0.1 * sin(t * 12);
        rim(c, "#59bd74", 3, [-6, 24], [-10, -5]);
        leaf(c, -7, 22, -0.37, 1.15);
        leaf(c, -7, 21, -2.08, 0.89);
        at(c, -9, -6, a);
        for (let j = -3; j < 4; j++) {
          const f = j * 0.9 * bloom;
          at(c, 0, 0, f, 0.56 + 0.5 * bloom, 0.77 + 0.23 * bloom);
          o(c, 0, -11, 7.5, 10.2, j % 2 ? rose : "#ff6f92", "#9a385e", 0, 2.1);
          l(c, "#ffd7dd", 1.9, [-1, -13], [0, -7]);
          c.restore();
        }
        o(c, 0, 0, 4 + 5 * bloom, 5 + 4 * bloom, honey, russet);
        face(c, 0, -1, 4, bloom);
        c.restore();
        const visit = ease(t, 0.23, 0.71);
        at(c, 41 - 27 * visit, -12 + 5 * sin(14 * t), -0.34);
        for (const s of sides)
          o(
            c,
            4 * s,
            -6,
            4,
            3 + 4 * abs(cos(33 * t)),
            pale,
            plum,
            0.32 * s,
            1.7,
          );
        o(c, 0, 0, 9, 6.6, honey, plum);
        for (const x of [1, 5]) l(c, plum, 2.3, [x, -5], [x, 5]);
        eye(c, -5, -1, 1.5);
        c.restore();
      },
      ({ c, t }) => {
        const lift = ease(t, 0.12, 0.362),
          snap = pulse(t, 0.38, 0.065),
          w = 6 + 28 * lift + 3 * snap;
        for (let j = -2; j <= 2; j++) {
          const y = -24 + 47 * ((3 * t + 0.21 * (j + 2)) % 1);
          if (y > 0 && abs(j) < 2) continue;
          drop(c, j * 21, y, 2.5, 0.14);
        }
        at(c, 0, 1, -0.12 + 0.16 * snap);
        rim(c, "#bbd4f9", 2.7, [0, -25], [0, 18], [0, 27, 10, 26, 10, 17]);
        for (let j = -1; j <= 1; j++) {
          const start = (w * (j * 2 - 1)) / 3,
            end = (w * (j * 2 + 1)) / 3;
          const y = 9 - 9 * lift;
          p(
            c,
            j ? red : cream,
            plum,
            [0, -21],
            [start, -17, start, y],
            [(start + end) / 2, y - 8, end, y],
            [end, -17, 0, -21],
          );
        }
        o(c, 0, -23, 3.1, 3.4, honey, russet);
        for (const s of sides)
          drop(c, s * (w + 4 * snap), 2 - 5 * snap, 3.4 * snap, 0.71 * s);
        c.restore();
      },
    ],
  },
  {
    id: "close",
    color: "#b29bff",
    duration: 2180,
    words: {
      es: [
        "cerrar",
        "cierra",
        "cierras",
        "cierro",
        "cerrando",
        "cerré",
        "cerrar los ojos",
        "cierra los ojos",
      ],
      ca: [
        "tancar",
        "tanca",
        "tanques",
        "tanco",
        "tancant",
        "tanca els ulls",
        "tancar els ulls",
      ],
      en: [
        "close your eyes",
        "close my eyes",
        "close the door",
        "closing",
        "closed",
        "shut",
        "close our eyes",
        "closes",
      ],
      ja: [
        "閉じる",
        "とじる",
        "閉じて",
        "とじて",
        "閉める",
        "しめる",
        "閉めて",
        "しめて",
        "閉じた",
        "とじた",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const shut = ease(t, 0.17, 0.49),
          doze = sin(t * 14);
        at(c, 0, 1 + shut, 0.065 * shut * doze);
        p(
          c,
          "#a18cd6",
          plum,
          [-28, -8],
          [-28, -24],
          [-13, -16],
          [0, -19, 13, -16],
          [28, -24],
          [28, -8],
          [38, 32, -38, 32, -28, -8],
        );
        for (const s of sides) {
          const x = s * 13;
          p(c, "#ff9fac", null, [s * 24, -18], [s * 18, -15], [s * 24, -11]);
          if (shut < 0.99) {
            o(c, x, 0, 8.4, 9.3 * (1 - shut), cream);
            eye(c, x + 1, 0, 5, 1 - shut);
          }
          l(c, plum, 2.9, [x - 8, 0], [x, -18 + 25 * shut, x + 8, 0]);
          for (let j = 0; j < 2; j++)
            l(
              c,
              plum,
              2,
              [x + s * (4 + j * 3), 1],
              [x + s * (6 + j * 4), -3 + 8 * shut],
            );
          o(c, x + s * 6, 9, 4, 2.2, rose);
          l(c, cream, 1.8, [s * 24, 5], [s * 36, 3]);
          l(c, cream, 1.8, [s * 24, 9], [s * 34, 12]);
        }
        o(c, 0, 6, 3.1, 2.4, plum);
        l(c, plum, 1.9, [-5, 10], [-3, 13, 0, 10], [3, 13, 5, 10]);
        c.restore();
        ink({ scaleY: 1 - 0.04 * shut, opacity: 1 - 0.06 * shut });
      },
      ({ c, t, fran }) => {
        const shut = ease(t, 0.265, 0.735),
          gap = 25 * (1 - shut);
        b(c, -31, -23, 62, 49, 4, "#a9bde4", plum);
        b(c, -26, -16, 52, 41, 2, "#262743", plum);
        fran(
          -4,
          5,
          0.83,
          0.06 * sin(t * 18),
          shut > 0.21 ? "surprise" : "wink",
        );
        at(c, 15, 10, 0.43 * sin(21 * t));
        rim(c, peach, 4, [0, 6], [0, -4]);
        o(c, 0, -5, 5.5, 6, peach, russet);
        c.restore();
        for (const s of sides) {
          at(c, 0, 0, 0, s, 1);
          b(c, gap, -16, 26 - gap, 41, 1, "#8e9ec9", plum, 2.2);
          if (gap < 17) {
            p(
              c,
              "#aabfe5",
              null,
              [gap + 2, 3],
              [24, -9],
              [24, 1],
              [gap + 2, 13],
            );
            l(c, cream, 1.8, [gap + 3, -9], [gap + 3, 0]);
          }
          c.restore();
        }
        b(c, -13, -27, 26, 10, 3, "#40406a", plum);
        p(c, shut > 0.75 ? mint : honey, null, [-5, -20], [0, -25], [5, -20]);
        b(c, -34, 23, 68, 4, 2, "#546493", plum);
      },
    ],
  },
  {
    id: "stop",
    color: "#ff676e",
    duration: 1950,
    words: {
      es: [
        "parar",
        "detente",
        "detener",
        "detenerme",
        "detenerte",
        "no pares",
        "alto ahí",
        "sin parar",
        "no puedo parar",
        "se detiene",
      ],
      ca: [
        "parar",
        "atura’t",
        "aturar",
        "aturar-me",
        "aturar-te",
        "no paris",
        "sense parar",
        "no puc parar",
        "s’atura",
      ],
      en: ["stop", "stops", "stopping", "stopped", "halt"],
      ja: [
        "止まる",
        "とまる",
        "止まって",
        "とまって",
        "止める",
        "とめる",
        "止めて",
        "とめて",
        "止まらない",
        "とまらない",
        "止まれ",
        "とまれ",
        "やめて",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const up = ease(t, 0.02, 0.295),
          jolt = pulse(t, 0.34, 0.05);
        at(
          c,
          0,
          10 * (1 - up),
          -0.45 * (1 - up) + 0.08 * jolt,
          0.65 + 0.35 * up + 0.05 * jolt,
        );
        const rim = [];
        for (let j = 0; j < 8; j++)
          rim.push([
            26 * cos((j * PI) / 4 + PI / 8),
            26 * sin((j * PI) / 4 + PI / 8),
          ]);
        p(c, red, cream, ...rim);
        p(
          c,
          cream,
          russet,
          [-9, 16],
          [-10, 9],
          [-15, 2],
          [-20, -7, -13, -9, -9, -2],
          [-9, -11],
          [-9, -16, -4, -16, -4, -11],
          [-4, -15],
          [-4, -20, 2, -20, 2, -15],
          [2, -12],
          [2, -18, 8, -18, 8, -11],
          [8, -8],
          [8, -14, 13, -14, 13, -8],
          [12, 6],
          [9, 10],
          [9, 16],
        );
        l(c, "#dea083", 1.9, [-8, 0], [-2, -3, 3, 2]);
        c.restore();
        for (const s of sides) {
          const settle = ease(t, 0.33, 0.77);
          const len = (9 + 5 * jolt - 6 * settle) * up;
          c.save();
          c.globalAlpha *= up * (1 - 0.74 * settle);
          l(c, red, 3.2, [s * 32, -2], [s * (32 + len), -3]);
          l(c, honey, 2.7, [s * 31, -10], [s * (33 + len * 0.7), -16]);
          c.restore();
        }
        ink({ scaleX: 1 - 0.05 * jolt, rotate: 0.018 * jolt });
      },
      ({ c, t }) => {
        const drive = 1 - (1 - min(1, t / 0.52)) ** 1.8,
          brake = pulse(t, 0.444, 0.072);
        const x = -33 + 37 * drive;
        const halted = ease(t, 0.12, 0.29);
        l(c, "#5e7195", 4, [-53, 23], [50, 23]);
        l(c, cream, 4, [35, 17], [35, 26]);
        rim(c, "#97b4e1", 4, [45, -7], [45, 21]);
        b(c, 34, -28, 22, 35, 6, "#304466", plum);
        o(c, 45, -4, 5.7, 5.7, halted > 0.28 ? "#18304d" : honey);
        o(c, 45, -19, 6.9, 6.9, halted > 0.28 ? red : "#182946");
        if (halted > 0.28) o(c, 43, -21, 2.5, 2, cream);
        for (let i = 0; i < 4; i++) {
          const u = ease(t, 0.3 + 0.028 * i, 0.69 + 0.042 * i);
          const r = (5 + i) * sin(PI * u);
          if (r > 0.1)
            o(
              c,
              -13 - 8 * i,
              16 - 11 * u + 2 * sin(i),
              r,
              r * 0.8,
              "#98abc8",
              "#c6ddfa",
            );
        }
        at(c, x, 4 - 2 * brake, 0.165 * brake, 0.91);
        p(
          c,
          red,
          plum,
          [-25, 10],
          [-25, -4],
          [-17, -6],
          [-11, -16, 3, -19, 12, -6],
          [26, -3, 27, 0, 28, 10],
        );
        p(c, sky, plum, [-12, -6], [-9, -13, 2, -16, 8, -6]);
        l(c, plum, 2.3, [-3, -13], [-3, -6]);
        for (const s of sides) wheel(c, s * 16, 11, 8.4, 12 * drive);
        b(c, -26, -2, 6, 7, 2, brake > 0.28 ? cream : red, russet, 1.5);
        o(c, 22, 2, 4.3, 2.8, cream);
        c.restore();
        if (brake > 0.09) {
          for (const s of sides)
            l(
              c,
              honey,
              3.1,
              [x - 29, 4 + s * 4],
              [x - 34 - 5 * brake, 4 + s * 9],
            );
        }
      },
      ({ c, t, ink }) => {
        const v = min(t / 0.49, 1),
          angle = TAU * 1.87 * (2 * v - v * v),
          up = ease(t, 0.31, 0.53);
        const press = ease(t, 0.11, 0.43) - ease(t, 0.61, 0.89);
        at(c, -14, 0, 0, 0.95);
        if (up < 1) {
          c.save();
          c.globalAlpha *= 1 - up;
          o(c, -42, -7 - 19 * t, 5, 3.5, rose, plum, -0.34, 1.8);
          l(
            c,
            rose,
            3,
            [-40, -8 - 19 * t],
            [-40, -18 - 19 * t],
            [-35, -15 - 19 * t],
          );
          c.restore();
        }
        b(c, -35, -22, 70, 45, 6, "#8375ca", plum);
        o(c, -8, 0, 20, 20, "#251e42", plum);
        at(c, -8, 0, angle);
        o(c, 0, 0, 16, 16, null, "#625693", 0, 1.6);
        for (const s of sides)
          p(
            c,
            "#615992",
            null,
            [s * 6, -3],
            [s * 16, -9],
            [s * 19, -2],
            [s * 8, 0],
          );
        o(c, 0, 0, 8, 8, red);
        o(c, 3, 2, 2.6, 1.6, cream);
        c.restore();
        at(c, 24, -13, -0.44 * up);
        rim(c, cream, 2.8, [0, 0], [-1, 11], [-15, 21]);
        b(c, -19, 17, 9, 7, 2, mint, plum, 2);
        c.restore();
        button(c, 24, -13, 5.5, sky);
        const lock = pulse(t, 0.48, 0.076);
        b(c, 14, 5 + 2 * lock, 18, 16 - 2 * lock, 3, red, plum, 2.2);
        b(c, 19, 9 + 2 * lock, 8, 8 - 2 * lock, 1, cream);
        if (up > 0.6) {
          const flash = pulse(t, 0.69, 0.094);
          c.save();
          c.globalAlpha *= flash * 0.45;
          o(c, 23.5, 14, 8 + 3 * flash, 8 + 3 * flash, red);
          c.restore();
          l(c, cream, 2, [21, 12 + 2 * lock], [25, 12 + 2 * lock]);
        }
        at(c, 56 - 17 * press, 10 + 4 * press, -0.14 + 0.23 * press);
        b(c, 9, -10, 12, 21, 3, blue, plum);
        p(
          c,
          peach,
          plum,
          [11, -9],
          [-1, -13, -6, -6],
          [-15, -6],
          [-22, -6, -22, 3, -15, 3],
          [-6, 3],
          [-5, 11, 4, 10],
          [11, 9],
        );
        for (let j = 0; j < 2; j++)
          o(c, -3 + j * 6, 6, 3.7, 4.2, peach, russet, 0.12, 1.6);
        c.restore();
        c.restore();
        ink({ rotate: (1 - v) * 0.035 * cos(angle) });
      },
    ],
  },
  {
    id: "play",
    color: "#91def8",
    duration: 2390,
    words: {
      es: [
        "jugar",
        "jugamos",
        "juegas",
        "juega",
        "jugando",
        "toca la guitarra",
        "toca el piano",
        "tocar la guitarra",
        "tocar el piano",
      ],
      ca: [
        "jugar",
        "juguem",
        "jugues",
        "juga",
        "jugant",
        "toca la guitarra",
        "toca el piano",
        "tocar la guitarra",
        "tocar el piano",
      ],
      en: ["play", "plays", "playing", "played", "play a song", "play a game"],
      ja: [
        "遊ぶ",
        "あそぶ",
        "遊ぼう",
        "あそぼう",
        "遊んで",
        "あそんで",
        "奏でる",
        "かなでる",
        "奏でて",
        "かなでて",
        "ギターを弾く",
        "ピアノを弾く",
      ],
    },
    scenes: [
      ({ c, t, glass }) => {
        const jump = max(0, sin(t * TAU * 2.8));
        at(c, 0, 0.6 * cos(16 * t), 0.07 * sin(13 * t));
        b(c, -44, -20, 88, 40, 10, "#7573d9", plum);
        glass(0, -1, 45, 30, 5, "#285282");
        b(c, -36, -9, 6, 17, 1, plum);
        b(c, -41, -4, 16, 6, 1, plum);
        button(c, 30, 3, 4.8, red);
        button(c, 37, -4 + jump, 4.4, honey);
        for (let j = 0; j < 4; j++) b(c, -19 + j * 10, 8, 9, 3, 1, mint);
        const x = -10 + 20 * ease(t, 0.1, 0.82);
        at(c, x, 2 - 9 * jump, -0.16 * jump);
        b(c, -6, -5, 12, 11, 3, honey, russet, 1.8);
        for (const s of sides) o(c, s * 2.5, 0, 1, 1.8, plum);
        c.restore();
        sparkle(c, 14, -7, 3.5 + sin(16 * t));
        c.restore();
      },
      ({ c, t, ink }) => {
        const strum = sin(23 * t);
        at(c, -3, 4, -0.21 + 0.044 * strum);
        b(c, -7, -5, 45, 10, 2, toast, russet);
        b(c, 32, -6, 14, 12, 3, "#c4825d", russet);
        for (const s of sides) {
          for (const x of [35, 42]) o(c, x, 7 * s, 2, 2.6, honey);
        }
        p(
          c,
          "#efa455",
          russet,
          [-4, -12],
          [-17, -8, -24, -21, -36, -11],
          [-52, 3, -33, 24, -19, 14],
          [-13, 9, -3, 17, 3, 10],
          [13, -4, 6, -15, -4, -12],
        );
        o(c, -10, 0, 7.6, 7.6, russet, cream);
        b(c, -28, -7, 5, 14, 2, russet);
        for (const d of [-3, 0, 3])
          l(c, cream, 1.4, [-25, d], [-6, d + 1.4 * strum, 35, d]);
        at(c, -17, -5 + 6 * strum, 0.23 * strum);
        p(c, mint, pine, [-5, -3], [0, -9, 5, -4, 1, 5]);
        c.restore();
        c.restore();
        for (let j = 0; j < 2; j++) {
          const v = (t * 2 + j * 0.5) % 1;
          at(c, 8 + 20 * v, -7 - 10 * v, 0.21);
          c.globalAlpha *= sin(v * PI);
          o(c, -1, 0, 4, 2.8, rose, null, -0.4);
          l(c, rose, 2.3, [2, -1], [2, -9], [7, -7]);
          c.restore();
        }
        ink({ rotate: 0.018 * strum });
      },
      ({ c, t }) => {
        const bounce = abs(sin(t * PI * 3)),
          x = 9 * cos(t * 10);
        o(c, 1, 19, 25, 7.5, "#72c2d0", plum);
        for (const s of sides)
          o(c, s * 22, 17, 10, 5, "#589ab4", plum, -s * 0.34);
        at(c, x, 11 + 0.8 * bounce, -0.05 * x);
        o(c, 0, 0, 16, 12, "#a3e2ec", plum);
        o(c, 0, -4, 9, 6.4, cream);
        for (const s of sides) {
          eye(c, s * 10, 0, 2.2, blink(t));
          for (const j of [-1, 1])
            l(c, cream, 1.7, [s * 6, -2], [s * 20, j * 4 - 3]);
        }
        o(c, 0, -9, 4.6, 3.7, plum);
        c.restore();
        at(c, x + 5 * bounce, -10 - 8 * bounce, t * 11);
        o(c, 0, 0, 10.6, 10.6, honey, plum);
        for (let j = 0; j < 3; j++) {
          at(c, 0, 0, (j * TAU) / 3);
          p(
            c,
            j === 0 ? mint : j === 1 ? red : cream,
            null,
            [0, 0],
            [-6, -5, -3, -9],
            [5, -10, 8, -5],
            [1, -4, 0, 0],
          );
          c.restore();
        }
        o(c, 0, 0, 2.2, 2.2, cream);
        c.restore();
      },
    ],
  },
  {
    id: "move",
    color: "#70eac6",
    duration: 2200,
    words: {
      es: [
        "mover",
        "me muevo",
        "te mueves",
        "muévete",
        "moviendo",
        "en movimiento",
      ],
      ca: [
        "moure",
        "em moc",
        "et mous",
        "mou-te",
        "movent",
        "en moviment",
        "es mou",
      ],
      en: ["move", "moves", "moving", "moved", "move it"],
      ja: [
        "動く",
        "うごく",
        "動いて",
        "うごいて",
        "動き出す",
        "うごきだす",
        "動かす",
        "うごかす",
        "動き出した",
        "うごきだした",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const v = ease(t, 0.01, 0.98),
          a = sin(23 * t),
          jump = pulse(t, 0.45, 0.056);
        const x = -17 + 41 * v;
        shadow(c, x - 3, 24, 25);
        at(c, x, -3 * jump, -0.16 - 0.052 * a);
        rim(c, sky, 3.1, [-9, 15], [-21, -16], [-30, -16]);
        b(c, -18, 12, 43, 6, 2, "#6592da", plum);
        b(c, -13, -9, 33, 21, 2, "#dc8546", russet);
        b(c, 1, -9, 7, 13, 1, "#ffda83");
        l(c, cream, 2.3, [12, 7], [16, 7]);
        at(c, 5, -9, 0.12 * a, 0.79);
        p(c, red, russet, [-9, -9], [9, -9], [7, 0], [-7, 0]);
        l(c, mint, 2.4, [0, -9], [0, -16]);
        leaf(c, 0, -12, -0.1 + 0.1 * a, 0.76);
        leaf(c, 1, -14, -2.32, 0.58);
        c.restore();
        c.restore();
        wheel(c, x - 4, 19 - 2 * jump, 7.4, v * 13, honey);
        if (v > 0.05) streaks(c, x - 26, 6, t, 0.56);
        ink({ x: 0.06 * (v - 0.5), y: -0.034 * jump });
      },
      ({ c, t }) => {
        const leap = ease(t, 0.21, 0.64),
          y = -12 * sin(leap * PI);
        for (let i = 0; i < 6; i++)
          p(
            c,
            i % 2 ? "#bf87c7" : cream,
            plum,
            [-43 + 14 * i, 11],
            [-28 + 14 * i, 11],
            [-29 + 15 * i, 23],
            [-44 + 15 * i, 23],
          );
        o(c, -4, 9, 8, 4, plum);
        p(c, "#7382c4", plum, [-10, 8], [-6, 0], [-2, 0], [2, 8]);
        o(c, -4, -3, 6, 6, lilac, plum);
        const x = -29 + 53 * leap;
        shadow(c, x, 14, 11 + y * 0.26);
        at(c, x, 9 + y, -0.21 * sin(PI * leap), 0.95);
        p(
          c,
          cream,
          plum,
          [-11, 1],
          [-10, -8, -5, -11, -8, -17],
          [-8, -23, -3, -25, 2, -24],
          [7, -27],
          [6, -22],
          [15, -13],
          [13, -8],
          [4, -10],
          [8, -2],
          [12, 1],
        );
        p(
          c,
          rose,
          null,
          [-7, -17],
          [-7, -23, -3, -23, 1, -22],
          [-4, -19],
          [-3, -14],
          [-6, -10],
        );
        eye(c, 4, -17, 1.7);
        b(c, -13, -1, 26, 6, 2, honey, russet);
        c.restore();
        if (leap > 0.89) sparkle(c, 39, 1, 6 * sin(PI * ease(t, 0.55, 0.85)));
      },
    ],
  },
  {
    id: "cross",
    color: "#ffc77b",
    duration: 2470,
    words: {
      es: [
        "cruzar",
        "cruzas",
        "cruzo",
        "cruzando",
        "atravesar",
        "cruzamos",
        "crucé",
        "cruzaste",
      ],
      ca: [
        "creuar",
        "creues",
        "creuo",
        "creuant",
        "travessar",
        "travessem",
        "creuem",
        "vaig creuar",
      ],
      en: ["cross", "crossing", "crosses", "crossed", "cross the street"],
      ja: [
        "渡る",
        "わたる",
        "渡って",
        "わたって",
        "横切る",
        "よこぎる",
        "越えて",
        "こえて",
        "渡った",
        "わたった",
        "越える",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const x = -30 + 59 * ease(t, 0.015, 0.98),
          a = t * TAU * 3.31;
        p(c, "#414461", plum, [-28, -24], [29, -24], [49, 26], [-49, 26]);
        for (const s of sides)
          l(c, "#84a9b8", 3.2, [s * 28, -24], [s * 49, 26]);
        l(c, honey, 2.2, [1, -21], [1, -11]);
        l(c, honey, 2.2, [1, -6], [1, 1]);
        for (let j = -2; j <= 2; j++)
          p(
            c,
            cream,
            null,
            [j * 14 - 4, 4],
            [j * 14 + 4, 4],
            [j * 17 + 5, 22],
            [j * 17 - 5, 22],
          );
        at(c, x, -1 - 2 * abs(sin(a)));
        for (const s of sides)
          o(
            c,
            s * 8 + 4 * cos(a) * s,
            11 - 5 * max(0, s * sin(a)),
            5,
            3.6,
            toast,
            russet,
          );
        p(
          c,
          toast,
          plum,
          [-19, 8],
          [-22, 3],
          [-18, 0],
          [-23, -5],
          [-16, -6],
          [-19, -13],
          [-11, -12],
          [-12, -18],
          [-4, -16],
          [0, -21],
          [6, -16],
          [12, -19],
          [13, -11],
          [17, -8],
          [9, 9],
        );
        p(
          c,
          "#ffd7a0",
          russet,
          [-13, 6],
          [-8, -6, 6, -15, 14, -3],
          [21, 2],
          [17, 11, 3, 13, -13, 6],
        );
        eye(c, 9, -1, 2.3, blink(t));
        o(c, 20, 1, 3.4, 3.1, plum);
        l(c, "#ffd786", 2.3, [-13, -6], [-11, -4]);
        c.restore();
      },
      ({ c, t }) => {
        const u = 3 * ease(t, 0.02, 0.94),
          step = u % 1,
          hop = sin(PI * step);
        const x = -39 + 26 * u,
          y = 6 - 14 * hop;
        waves(c, 20, t);
        for (const s of sides) {
          at(c, 41 * s, 18, 0, s, 1);
          p(c, "#ae7848", russet, [-15, 6], [-9, -5], [12, -5], [13, 9]);
          b(c, -13, -8, 27, 7, 3, "#78db7b", pine, 1.9);
          l(c, "#88df76", 2.5, [9, -7], [7, -15]);
          c.restore();
          o(c, 13 * s, 17, 12, 5, "#7194b2", plum);
          o(c, 13 * s - 1, 15, 9, 3, "#b8d3dc");
        }
        at(c, x, y - 0.8, -0.13 * cos(step * PI) * hop, 0.85);
        o(c, -12, 2, 6, 6, cream, plum);
        o(c, -1, -1, 13, 10.5, "#ffd4e3", russet);
        o(c, -6 - 5 * hop, 5, 7, 4, "#ffa4b7", russet);
        o(c, 7 + 5 * hop, 5, 6, 3.5, cream, russet);
        for (const s of sides) {
          at(c, 3 + s * 4, -12, -0.28 - 0.47 * hop + 0.24 * s);
          o(c, 0, -6, 4, 9, cream, russet);
          o(c, 0, -7, 1.8, 6, rose);
          c.restore();
        }
        o(c, 7, -5, 11.5, 10, cream, russet);
        eye(c, 11, -7, 2.5, blink(t));
        o(c, 18, -4, 2.6, 1.8, "#c26473");
        o(c, 5, -1, 3, 2, rose);
        c.restore();
      },
    ],
  },
  {
    id: "arrive",
    color: "#6cd8ff",
    duration: 2430,
    words: {
      es: [
        "llegar",
        "llegas",
        "llego",
        "llegaste",
        "llegamos",
        "llegando",
        "llegará",
      ],
      ca: [
        "arribar",
        "arribes",
        "arribo",
        "arribaràs",
        "arribem",
        "arribant",
        "has arribat",
        "arriba",
        "arribaré",
      ],
      en: [
        "arrive",
        "arrived",
        "arriving",
        "arrives",
        "get there",
        "made it home",
      ],
      ja: [
        "着く",
        "着いた",
        "着いて",
        "到着",
        "とうちゃく",
        "たどり着く",
        "たどりつく",
        "たどり着いた",
        "たどりついた",
        "辿り着く",
        "辿り着いた",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const land = ease(t, 0.05, 0.62),
          roll = ease(t, 0.03, 0.97),
          jolt = pulse(t, 0.617, 0.056);
        const x = -19 + 38 * roll,
          y = -9 + 16 * land + 1.4 * jolt;
        b(c, -49, 20, 98, 7, 3, "#687598", plum);
        for (let i = -2; i <= 2; i++) b(c, i * 18 - 4, 22, 10, 2.6, 1.3, cream);
        const puff = ease(t, 0.56, 0.83);
        for (let j = 0; j < 3; j++) {
          const r = 5 * sin(PI * puff);
          o(
            c,
            -9 - (12 + j * 8) * puff,
            18 - 6 * puff + j,
            r,
            r * 0.74,
            "#c7dded",
          );
        }
        at(c, x, y, -0.22 * (1 - land) + 0.07 * jolt);
        for (const dx of [-10, 15]) wheel(c, dx, 9, 4.2, roll * 14);
        p(c, sky, plum, [-21, -2], [-32, -17], [-23, -17], [-10, -6]);
        p(
          c,
          cream,
          plum,
          [-28, -5],
          [12, -5],
          [32, -6, 38, 6, 22, 6],
          [-8, 6],
          [-23, 6, -28, 0, -28, -5],
        );
        for (let j = 0; j < 4; j++) o(c, j * 6 - 10, -0.3, 1.8, 2.1, blue);
        l(c, plum, 3.1, [16, -1], [23, -1]);
        p(c, red, plum, [4, 4], [-10, 13], [-19, 13], [-10, 4]);
        c.restore();
        ink({ y: 0.036 * jolt });
      },
      ({ c, t }) => {
        const arrival = ease(t, 0.01, 0.56),
          fold = ease(t, 0.59, 0.84);
        const x = 11 * cos(7 * t) * (1 - arrival),
          y = -9 + 23 * arrival + 1.7 * pulse(t, 0.57, 0.065);
        shadow(c, 0, 25, 13 + 6 * arrival);
        at(c, x, y, 0.13 * sin(12 * t) * (1 - arrival));
        const h = 9 + 13 * arrival;
        at(
          c,
          -28 * fold,
          6 * fold,
          -0.18 * fold,
          1 - 0.36 * fold,
          1 - 0.82 * fold,
        );
        c.globalAlpha *= 1 - ease(fold, 0.58, 1);
        for (const s of sides) l(c, cream, 2.3, [s * 8, -6], [s * 24, -h]);
        p(
          c,
          red,
          plum,
          [-25.5, -h],
          [0, -h - 23, 25.5, -h],
          [17, -h - 4, 8.5, -h],
          [0, -h - 4, -8.5, -h],
          [-17, -h - 4, -25.5, -h],
        );
        p(
          c,
          cream,
          plum,
          [-9, -h],
          [-6, -h - 15, 6, -h - 15, 9, -h],
          [0, -h - 4, -9, -h],
        );
        c.restore();
        b(c, -14, -10, 28, 20, 3, "#e59a52", russet);
        b(c, -4, -10, 8, 20, 1, honey);
        b(c, 4, 1, 7, 5, 1.3, cream);
        c.restore();
        const show = ease(t, 0.38, 0.61);
        if (show > 0.05) {
          at(c, 34, 5 - 7 * show, 0, show);
          p(c, red, plum, [0, 12], [-33, -23, 33, -23, 0, 12]);
          o(c, 0, -5, 4.4, 4.4, cream);
          c.restore();
        }
      },
    ],
  },
  {
    id: "chase",
    color: "#ff8a75",
    duration: 2180,
    words: {
      es: [
        "perseguir",
        "persigo",
        "persigues",
        "persigue",
        "persiguiendo",
        "perseguirte",
      ],
      ca: [
        "perseguir",
        "persegueixo",
        "persegueixes",
        "persegueix",
        "perseguint",
        "perseguir-te",
      ],
      en: ["chase", "chases", "chased", "chasing", "run after"],
      ja: [
        "追う",
        "追って",
        "おって",
        "追いかける",
        "おいかける",
        "追いかけて",
        "おいかけて",
        "追いかけた",
        "おいかけた",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const run = ease(t, 0.01, 0.95),
          x = -21 + 26 * run,
          yarn = 13 + 28 * run;
        const leap = pulse(t, 0.45, 0.09) + pulse(t, 0.815, 0.08);
        l(
          c,
          rose,
          3,
          [yarn, 14],
          [yarn - 15, 25, yarn - 25, 10, yarn - 30, 18],
          [yarn - 38, 26, yarn - 44, 21, yarn - 49, 19],
        );
        at(c, yarn, 9, 10 * run);
        o(c, 0, 0, 12, 12, rose, russet);
        for (let j = -1; j <= 1; j++) {
          l(c, "#ac365e", 1.85, [-9, 5 * j - 3], [-1, 5 * j - 4, 9, 5 * j + 3]);
          l(c, "#ffd3e1", 1.7, [-5 + j * 4, 8], [4 + j * 4, -7]);
        }
        c.restore();
        at(c, x, 4 - 10 * leap, -0.08 + 0.095 * sin(22 * t));
        rim(
          c,
          "#f5a354",
          5,
          [-10, 2],
          [-29, 4, -22, -11, -30, -8 + 6 * sin(21 * t)],
        );
        for (const s of sides) {
          const dx = 15 * s + 5 * cos(t * 26) * s;
          rim(
            c,
            honey,
            4.5,
            [s * 7, 5],
            [dx, 12 - 5 * leap],
            [dx + 3, 12 - 5 * leap],
          );
        }
        o(c, -2, 1, 16, 9, "#f5964e", russet);
        p(
          c,
          honey,
          russet,
          [-2, -4],
          [-1, -16],
          [7, -11],
          [14, -11],
          [21, -16],
          [21, -2],
          [22, 9, -5, 11, -2, -4],
        );
        for (const s of sides) eye(c, 12 + 5 * s, -4, 2.4, blink(t));
        p(c, red, null, [11, 0], [16, 0], [14, 3]);
        c.restore();
      },
      ({ c, t, ink }) => {
        const u = ease(t, 0.01, 0.87),
          leap = pulse(t, 0.64, 0.148),
          a = 27 * t;
        const x = -19 + 37 * u,
          y = 7 - 12 * leap;
        const grab = ease(t, 0.58, 0.69);
        const discX = 15 + 24 * u + 3 * grab,
          discY = (-9 - 6 * sin(PI * u)) * (1 - grab) + (y - 4) * grab;
        shadow(c, x, 21, 22 - 7 * leap);
        at(c, x, y, -0.16 * leap);
        rim(c, cream, 4.8, [-13, 1], [-24, -1, -25, -9 + 4 * sin(a)]);
        for (const s of sides) {
          const end = s * (13 + 6 * sin(a) + 3 * leap);
          rim(
            c,
            "#efae67",
            5,
            [s * 7, 1],
            [end, 11 - 8 * leap],
            [end + 3, 11 - 8 * leap],
          );
        }
        o(c, -1, 0, 16, 9.2, cream, russet);
        o(c, -8, -2, 6.5, 5.4, toast);
        l(c, red, 5, [6, 5], [9, -9]);
        o(c, 13, -7, 11, 10.7, cream, russet);
        o(c, 20, -4, 7, 5.3, cream, russet);
        o(c, 5, -11, 8.6, 5.6, toast, russet, 0.54 * sin(a));
        eye(c, 16, -10, 2.2, blink(t, 0.65));
        o(c, 25, -7, 3.5, 2.6, plum);
        c.restore();
        at(c, discX, discY, 0.17 * sin(12 * t));
        o(c, 0, 0, 13.5, 4.7, red, russet);
        o(c, 0, -1, 9.2, 2.6, honey);
        l(c, cream, 1.7, [-7, -2], [3, -2]);
        c.restore();
        ink({ x: 0.042 * u, y: -0.044 * leap });
      },
    ],
  },
];

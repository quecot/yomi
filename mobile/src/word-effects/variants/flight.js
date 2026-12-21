const { sin, cos, PI } = Math;
const tau = 2 * PI;
const cream = "#fff7dc";
const dusk = "#343256";
const cocoa = "#562a39";
const sea = "#193f5c";

function slide(t, a, b) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
function bump(t, at, width) {
  return Math.exp(-(((t - at) / width) ** 2));
}
function at(c, x, y, a = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(sx, sy);
}
function paint(c, fill, edge, width) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
}
function oval(c, x, y, rx, ry, fill, edge, width = 2.6, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  paint(c, fill, edge, width);
}
function box(c, x, y, w, h, r, fill, edge, width = 2.6) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, fill, edge, width);
}
function path(c, fill, edge, width, start, ...rest) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of rest) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, edge, width);
}
function line(c, color, w, start, ...rest) {
  path(c, null, color, w, start, ...rest);
}
function shine(c, x, y, r, color = cream) {
  path(
    c,
    color,
    null,
    0,
    [x, y - r],
    [x + r * 0.19, y - r * 0.19, x + r * 0.78, y],
    [x + r * 0.19, y + r * 0.19, x, y + r],
    [x - r * 0.19, y + r * 0.19, x - r * 0.78, y],
    [x - r * 0.19, y - r * 0.19, x, y - r],
  );
}
function halo(c, x, y, r, hue) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hue + "cd");
  g.addColorStop(0.52, hue + "55");
  g.addColorStop(1, hue + "00");
  oval(c, x, y, r, r, g);
}
function eye(c, x, y, open, radius = 2.6) {
  if (open < 0.28) {
    line(c, cocoa, 2.2, [x - radius, y], [x, y + 2, x + radius, y]);
  } else {
    oval(c, x, y, radius, radius * 1.28 * open, cocoa);
    oval(c, x + 0.65, y - open, radius * 0.39, radius * 0.41 * open, "#fff");
  }
}

function bubble(c, x, y, xx, yy, r, pink) {
  const length = Math.hypot(xx - x, yy - y);
  at(c, (x + xx) * 0.5, (y + yy) * 0.5, Math.atan2(yy - y, xx - x));
  box(c, -length * 0.5 - r, -r, length + r * 2, 2 * r, r, pink, "#792454", 2.3);
  line(
    c,
    "#c33174",
    r * 0.43,
    [-length * 0.5 - 1, r * 0.61],
    [length * 0.5, r * 0.61],
  );
  line(
    c,
    "#ffdfec",
    r * 0.37,
    [-length * 0.5 - 1, -r * 0.46],
    [length * 0.19, -r * 0.46],
  );
  c.restore();
}

function firebug(c, x, y, size, t, offset) {
  const beat = 0.49 + 0.47 * cos(17 * tau * t + offset);
  const glint = 0.5 + 0.5 * cos(2.5 * tau * (t - 0.48) + offset);
  at(c, x, y, 0.21 * sin(11 * t + offset), size);
  halo(c, 0, 4, 13 + 6 * glint, "#dffa4d");
  for (const s of [-1, 1]) {
    at(c, 0, -2, s * (0.45 + 0.85 * beat));
    oval(c, 0, -5, 3.5, 7, "#b4fff1", sea, 1.6);
    c.restore();
  }
  oval(c, 0, 4, 6, 6.8, "#b2e550", sea, 1.8);
  oval(c, 0, 5, 3.6 + glint, 3.8 + glint, "#fff783");
  oval(c, -1, 4, 1.5 + glint, 1.5 + glint, "#fff");
  oval(c, 0, -3, 5.5, 4.9, "#225369", sea, 1.4);
  for (const s of [-1, 1]) oval(c, s * 2.2, -3, 1.1, 1.45, cream);
  c.restore();
}

export default {
  flight: [
    ({ c, t, ink }) => {
      const rise = slide(t, 0.06, 0.4);
      const gust = sin(tau * (t * 1.32 - 0.12));
      const tilt = 0.47 + 0.24 * gust - 0.17 * slide(t, 0.65, 0.88);
      const x = 10 + 11 * rise + 6 * gust;
      const y = 2 - 9 * rise + 2.3 * cos(10 * t);
      const size = 0.75 + 0.25 * rise;
      const ax = x - 24 * size * sin(tilt),
        ay = y + 24 * size * cos(tilt);
      const tail = (f) => [
        ax - f * (ax + 46) + 3 * sin(f * 9 - 10 * t) * f,
        ay * (1 - f) +
          14 * f +
          (5 + 6 * f) * sin(10 * f - 13 * t) * sin(f * 2.4),
      ];
      const knots = [];
      for (let k = 0; k <= 30; k++) knots.push(tail(k / 30));
      line(c, "#416593", 3.8, ...knots);
      line(c, cream, 1.9, ...knots);
      for (const f of [0.23, 0.54, 0.87]) {
        const [u, v] = tail(f);
        const [u2, v2] = tail(f + 0.01);
        at(c, u, v, Math.atan2(v2 - v, u2 - u) + 0.12 * sin(t * 17 - f * 6));
        for (const s of [-1, 1])
          path(
            c,
            f === 0.54 ? "#ffc749" : "#ff6385",
            dusk,
            1.6,
            [0, 0],
            [-5, s * 5],
            [0, s * 9, 5, s * 5],
          );
        oval(c, 0, 0, 2.1, 2.1, cream);
        c.restore();
      }
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.78 + i * 0.313) % 1;
        const a = -4 - 45 * u,
          b = -19 + 6 * i;
        c.save();
        c.globalAlpha *= sin(u * PI);
        line(
          c,
          i === 1 ? "#65dffd" : "#c7f7ff",
          2.5,
          [a + 12, b - 1],
          [a, b + 2, a - 7, b],
        );
        c.restore();
      }
      at(c, x, y, tilt, size);
      path(c, "#f85377", dusk, 3, [0, -19], [23, -3], [0, 24], [-23, -3]);
      path(c, "#ffdb50", null, 0, [-21, -3], [0, -17.3], [0, -2]);
      path(c, "#39d9cf", null, 0, [0, -2], [20.8, -3], [0, 21.8]);
      path(c, "#478bff", null, 0, [-21, -3], [0, -2], [0, 21.8]);
      line(c, cream, 2.1, [0, -17], [0, 22]);
      line(c, cream, 2, [-21, -3], [0, -0.5, 21, -3]);
      oval(c, 0, -2, 3.3, 3.3, cream, dusk, 1.6);
      line(c, "#ffb7b5", 2.1, [5, -12], [11, -8]);
      c.restore();
      ink({ rotate: gust * 0.025, y: -0.04 * rise });
    },
    ({ c, t, ink }) => {
      const spread = slide(t, 0.035, 0.27) - 0.32 * slide(t, 0.8, 0.97);
      const dive = cos(tau * (t - 0.24));
      const lift = sin(tau * (t - 0.16));
      const speed = slide(t, 0.02, 0.97);
      const blink = 1 - bump(t, 0.67, 0.022);
      const x = -17 + 34 * speed;
      const y = -7 + 1.9 * dive + 2 * speed;
      for (let i = 0; i < 2; i++) {
        const q = (t * 0.86 + i * 0.46) % 1;
        at(c, 41 - 82 * q, 24 - 2 * i, 0, 0.83);
        c.globalAlpha *= sin(PI * q);
        box(c, -24, 0, 48, 7, 3.5, "#9ed7f4");
        oval(c, 5, -1, 9, 8, "#ecfbff");
        oval(c, -5, 1, 8, 6, "#d2ecfc");
        oval(c, 14, 1, 6, 5, "#d2ecfc");
        line(c, "#f3fbff", 3, [-15, 2], [17, 2]);
        c.restore();
      }
      for (let j = 0; j < 3; j++) {
        const u = (t * 2.2 + j * 0.27) % 1;
        const sx = -20 - 30 * u,
          sy = -8 + j * 11;
        c.save();
        c.globalAlpha *= sin(PI * u);
        line(
          c,
          j === 1 ? "#78d6ff" : "#d1f7ff",
          2.6,
          [sx - 8, sy + 2],
          [sx + 6, sy],
        );
        c.restore();
      }
      at(c, x, y, -0.05 - 0.098 * lift, 0.73 + 0.135 * spread);
      at(c, -11, -4, 0.12 * sin(t * 12), 0.83);
      path(
        c,
        "#db7041",
        cocoa,
        2.7,
        [5, 7],
        [-15, 12, -37, 1, -31, -15],
        [-26, -28, -8, -23, -14, -12],
        [-20, -14, -22, -8, -16, -5],
        [-8, -1, -2, -5, 5, 7],
      );
      path(
        c,
        "#ffcb7b",
        null,
        0,
        [-30, -13],
        [-25, -27, -9, -22, -15, -13],
        [-19, -15, -21, -10, -20, -9],
        [-25, -8, -28, -9, -30, -13],
      );
      c.restore();
      for (const s of [-1, 1]) {
        const dx = 23 + 22 * spread,
          dy = -3 - 11 * spread + 1.7 * cos(12 * t + s);
        const heel = 17 + 14 * spread;
        at(c, 0, 0, 0, s, 1);
        path(
          c,
          "#ec8246",
          cocoa,
          2.8,
          [0, -6],
          [13, -11, dx - 14, dy + 4, dx, dy],
          [dx - 8, dy + 11, heel - 1, 6, heel, 18],
          [14, 12, 6, 17, 0, 16],
        );
        path(
          c,
          "#ffd298",
          null,
          0,
          [6, 0],
          [21, 0, dx - 11, dy + 7, dx - 5, dy + 5],
          [dx - 11, 0, heel - 5, 9, heel - 3, 14],
          [18, 9, 7, 15, 3, 14],
        );
        line(c, "#ad5339", 2.1, [dx - 5, dy + 5], [heel - 2, 2, heel - 3, 14]);
        oval(c, dx, dy, 5.6, 4.8, "#f9a059", cocoa, 2.3, -0.26);
        oval(c, heel, 18, 5.6, 4, "#f9a059", cocoa, 2.4, 0.28);
        oval(c, dx + 1, dy, 2.4, 2.2, "#f98f83");
        c.restore();
      }
      oval(c, 1, 8, 12.6, 10.2, cream);
      line(c, "#c3334e", 6, [-10, 5], [0, 12, 14, 5]);
      line(c, "#ff6680", 4, [-10, 4], [0, 10, 14, 4]);
      at(c, 2, -5, 0.1 * lift, 0.94);
      for (const s of [-1, 1]) {
        oval(c, s * 12, -10, 6.8, 6.9, "#f49349", cocoa, 2.7);
        oval(c, s * 12, -10, 3.6, 4, "#ffb2a4");
      }
      oval(c, 0, -1, 17.7, 14, "#f6a354", cocoa, 2.8);
      path(
        c,
        cream,
        null,
        0,
        [-15, 0],
        [-9, -6, -5, 3, 0, 3],
        [6, 3, 8, -6, 15, 0],
        [14, 15, -14, 15, -15, 0],
      );
      for (const s of [-1, 1]) {
        eye(c, s * 7.1, -1.5, blink, 3.1);
        oval(c, s * 11, 3.8, 2.9, 1.7, "#ff9f87");
      }
      oval(c, 0, 2, 2.7, 1.9, cocoa);
      line(c, cocoa, 1.8, [-3.1, 5], [0, 8.5, 3.1, 5]);
      c.restore();
      c.restore();
      ink({ x: (speed - 0.5) * 0.08, y: dive * 0.038, rotate: -0.03 * lift });
    },
  ],
  firefly: [
    ({ c, t, ink }) => {
      const open = slide(t, 0.1, 0.32);
      const a = slide(t, 0.22, 0.57),
        b = slide(t, 0.5, 0.81);
      const pulse = 0.5 + 0.5 * cos(5 * PI * (t - 0.48));
      const bob = 1.7 * sin(13 * t);
      at(c, -14, 3 + bob, 0.06 * cos(10 * t));
      path(
        c,
        "#206678b8",
        sea,
        3,
        [-14, -19],
        [14, -19],
        [14, -14],
        [21, -11, 21, -6],
        [21, 14],
        [21, 22, 13, 22],
        [-13, 22],
        [-21, 22, -21, 14],
        [-21, -6],
        [-21, -11, -14, -14],
      );
      path(
        c,
        "#5de0d937",
        null,
        0,
        [-18, 5],
        [0, 9, 18, 1],
        [18, 14],
        [18, 19, 13, 19],
        [-13, 19],
        [-18, 19, -18, 14],
      );
      line(c, "#a5fff2", 2.5, [-16, 9], [-16, -5], [-16, -8, -12, -10]);
      oval(c, -16, 14, 1.3, 1.7, "#bdfffe");
      line(c, "#6acbc8", 2, [16, 8], [16, 13], [16, 18, 12, 18]);
      oval(c, 0, -18, 16, 4, "#122f53", "#74e2e0", 2.4);
      at(c, -16 - 24 * open, -18 + 15 * open, -open * 0.52);
      box(c, -2, -6, 34, 7, 3, "#e67c44", cocoa, 2.4);
      line(c, "#ffd586", 2.7, [2, -4], [28, -4]);
      c.restore();
      firebug(c, -6 + 2 * sin(11 * t), 8 + 2 * cos(12 * t), 0.69, t, 2);
      firebug(
        c,
        8 + 29 * b,
        -1 - 16 * b - 14 * sin(PI * b),
        0.59 + 0.26 * b,
        t,
        4,
      );
      firebug(
        c,
        1 + 49 * a,
        3 - 5 * a - 18 * sin(PI * a) + 2 * cos(17 * t),
        0.69 + 0.69 * a,
        t,
        0,
      );
      c.restore();
      ink({
        y: -0.028 * pulse,
        shadow: "0 0 7px rgba(218,255,80," + (0.23 + 0.45 * pulse) + ")",
      });
    },
  ],
  balloon: [
    ({ c, t, ink }) => {
      const inflate = slide(t, 0.03, 0.31);
      const jump = bump(t, 0.475, 0.115) + 0.58 * bump(t, 0.79, 0.09);
      const squash = bump(t, 0.306, 0.05) + 0.82 * bump(t, 0.633, 0.047);
      const wag = sin(tau * t * 4.38);
      const wave = sin(tau * (t - 0.27));
      const scale = 0.63 + 0.26 * inflate;
      oval(c, -1, 24, 26 - 9 * jump, 2.8, "#ac456b55");
      at(
        c,
        -4 + 9 * t,
        18 - 4.4 * jump,
        -0.055 * wave,
        scale * (1 + 0.065 * squash),
        scale * (1 - 0.18 * squash + 0.015 * jump),
      );
      c.translate(0, -11.5);
      for (const s of [-1, 1]) {
        bubble(c, s * 9, 2, s * 8 - 5 * jump, 12, 5.8, "#db4189");
      }
      const endX = 30 + 5 * wag,
        endY = -14 + 2 * wag;
      line(c, "#ff8dc4", 3.1, [endX, endY], [endX + 4, endY - 5]);
      bubble(c, 17, -1, endX, endY, 5.7, "#ff68b1");
      bubble(c, -14, -1, 14, -1, 8.3, "#ff70ad");
      for (const s of [-1, 1]) {
        bubble(c, s * 15, 2, s * (16 + 6 * jump), 14, 6.2, "#ff6aa9");
      }
      bubble(c, -16, -3, -21, -14, 6.5, "#ff569e");
      at(c, -23, -15, -0.125 * wave + 0.055 * wag);
      bubble(c, 3, -3, 13 + 3 * wag, -11, 5.4, "#e44a86");
      bubble(c, -1, -2, 2 + 2 * wag, -15, 5.6, "#ff7fbc");
      path(
        c,
        "#ff95be",
        "#812c61",
        1.9,
        [-17, 1],
        [-23, -2],
        [-22, 5],
        [-16, 4],
      );
      bubble(c, -14, 1, 0, 0, 7.3, "#ff88c0");
      oval(c, -3, -1, 1.95, 2.3, "#5a2057");
      oval(c, -2.55, -1.7, 0.72, 0.8, cream);
      c.restore();
      c.restore();
      ink({
        y: 0.035 * squash - 0.055 * jump,
        scaleY: 1 + 0.03 * jump - 0.034 * squash,
      });
    },
  ],
  silence: [
    ({ c, t, ink }) => {
      const hush = slide(t, 0.16, 0.42) - slide(t, 0.8, 0.98);
      const close = slide(t, 0.24, 0.43) - slide(t, 0.71, 0.82);
      const breath = cos(tau * (1.5 * t - 0.1));
      for (const s of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          const quiet = 1 - slide(t, 0.12 + 0.09 * j, 0.35 + 0.11 * j);
          if (quiet <= 0) continue;
          const x = 32 + 9 * j + 2 * breath;
          c.save();
          c.globalAlpha *= quiet;
          line(
            c,
            j ? "#81bcf9" : "#e5f6ff",
            3.8,
            [s * x, -10 - 3 * j],
            [s * (x + 8 + 4 * j), 0, s * x, 10 + 3 * j],
          );
          c.restore();
        }
      }
      at(c, 0, 1 + 1.4 * breath, 0.085 * sin(8 * t));
      for (const s of [-1, 1]) {
        oval(c, s * 18, -16, 9.6, 9.6, "#f39856", cocoa, 2.9);
        oval(c, s * 18, -16, 5.2, 5.2, "#af514a");
      }
      oval(c, 0, 0, 26, 21, "#ffba63", cocoa, 2.9);
      path(
        c,
        "#ed894c",
        null,
        0,
        [-23, 5],
        [-17, 17, 16, 19, 23, 4],
        [20, 24, -19, 25, -23, 5],
      );
      oval(c, 0, 6, 13.8, 10.3, cream);
      for (const s of [-1, 1]) {
        const x = s * 11;
        if (close < 0.72) eye(c, x, -3, 1 - close, 3);
        else line(c, cocoa, 2.8, [x - 4, -3], [x, 1, x + 4, -3]);
        oval(c, s * 18, 5, 4, 2.4, "#f58a72");
      }
      oval(c, 0, 1, 4.5, 2.8, cocoa);
      oval(c, -1, 0, 1.7, 0.75, "#f3a686");
      oval(c, -1, 9, 5.2 - 2 * hush, 5 - 1.7 * hush, "#b95358", cocoa, 2);
      c.restore();
      at(
        c,
        7 - 4 * hush,
        21 - 3 * hush,
        0.66 - 0.47 * hush,
        0.79 + 0.21 * hush,
      );
      path(
        c,
        "#ffca75",
        cocoa,
        2.8,
        [-6, 10],
        [-13, 5, -13, -3, -7, -3],
        [-7, -11],
        [-7, -19, 2, -19, 2, -11],
        [2, -5],
        [10, -6, 12, 3, 6, 10],
      );
      line(c, "#fff4b9", 2.3, [-4, -12], [-4, -7]);
      line(c, "#c2734a", 1.9, [5, -2], [4, 2]);
      c.restore();
      ink({ opacity: 1 - 0.09 * hush, scale: 1 - 0.025 * hush });
    },
  ],
  light: [
    ({ c, t, ink }) => {
      const push = slide(t, 0.09, 0.18) - slide(t, 0.77, 0.9);
      const on =
        (slide(t, 0.16, 0.24) - slide(t, 0.8, 0.9)) *
        (1 - 0.39 * bump(t, 0.285, 0.019));
      const angle = -0.17 * cos(tau * (t - 0.06));
      const kick = bump(t, 0.23, 0.059);
      at(c, -10 - 3 * kick, -3 * sin(t * 8), angle);
      if (on > 0) {
        c.save();
        c.globalAlpha *= on;
        const g = c.createLinearGradient(0, 0, 65, 0);
        g.addColorStop(0, "#ffffcd");
        g.addColorStop(0.43, "#ffdf6bcb");
        g.addColorStop(1, "#ffcf5522");
        const span = 18 + 38 * on;
        path(
          c,
          g,
          null,
          0,
          [1, -10],
          [span, -16],
          [span + 7, 0, span, 16],
          [1, 10],
        );
        oval(c, span, 0, 3.7, 16, "#fff3a787");
        line(c, "#fffdd4", 2.5, [5, -3], [span - 11, -7]);
        for (let j = 0; j < 3; j++) {
          const p = (t * 1.8 + 0.34 * j) % 1;
          shine(
            c,
            11 + 37 * p,
            7 * cos(2.7 * j + 0.6) + 3 * sin(8 * t + j),
            5.7 * sin(p * PI),
            "#fffef1",
          );
        }
        c.restore();
      }
      box(c, -40, -9, 29, 18, 5, "#ff6851", cocoa);
      box(c, -40, -9, 7, 18, 3, "#51669b", dusk);
      line(c, "#ffba7d", 2.9, [-30, -5], [-19, -5]);
      line(c, "#bb394e", 3.2, [-30, 5], [-14, 5]);
      box(c, -30 + 5 * push, -13, 9, 5, 2.4, "#46dbd2", dusk, 2.3);
      path(
        c,
        "#51669b",
        dusk,
        2.7,
        [-16, -9],
        [-5, -15],
        [1, -15],
        [1, 15],
        [-5, 15],
        [-16, 9],
      );
      line(c, "#a5ccf4", 3, [-12, -6], [-6, -9]);
      oval(c, 1, 0, 6.3, 15.2, "#ffae45", dusk, 2.6);
      oval(c, 2, 0, 3.3, 11.7, on > 0.24 ? "#ffffdc" : "#6c8eae");
      if (on > 0.2) halo(c, 4, 0, 14 * on, "#fff396");
      c.restore();
      ink({
        x: -0.024 * kick,
        shadow: "0 0 7px rgba(255,211,80," + 0.62 * on + ")",
      });
    },
    ({ c, t, ink }) => {
      const inRay = slide(t, 0.02, 0.28);
      const out = slide(t, 0.22, 0.46) - slide(t, 0.79, 0.98);
      const tilt = -0.04 + 0.15 * sin(tau * (t - 0.16));
      const dy = 1.8 * sin(11 * t);
      const colors = [
        "#ff515c",
        "#ffab4b",
        "#fff477",
        "#58e795",
        "#58c8ff",
        "#a488ff",
      ];
      at(c, -5, dy, tilt);
      const end = -44 + 36 * inRay;
      line(c, "#bae9ffa0", 10, [-45, -5], [end, -5 + 0.14 * (end + 44)]);
      line(c, "#fffffa", 5.3, [-45, -5], [end, -5 + 0.14 * (end + 44)]);
      if (out > 0) {
        const x = 9 + 47 * out;
        for (let i = 0; i < colors.length; i++) {
          const y0 = (i - 3) * 6.7;
          path(
            c,
            colors[i],
            null,
            0,
            [9, -1.2 + i * 0.99],
            [x, y0 * out],
            [x, (y0 + 7) * out],
            [9, i + 1],
          );
        }
        line(c, "#fffde1", 1.6, [15, 1], [x, 0]);
      }
      path(c, "#76d7ef", sea, 3, [0, -23], [23, 20], [-23, 20]);
      path(c, "#ccfeff", null, 0, [0, -20], [-2, 10], [-20, 18]);
      path(c, "#477dc4", null, 0, [0, -20], [20, 18], [-2, 10]);
      path(c, "#91acff", null, 0, [-2, 10], [19, 18], [-20, 18]);
      line(c, "#fcffff", 2.5, [-12, 6], [-3, -12]);
      if (inRay > 0.75) {
        c.save();
        c.globalAlpha *= slide(t, 0.18, 0.32);
        line(c, "#ffffef", 3.6, [-12, 0], [12, 2]);
        halo(c, 11, 2, 11, "#fffaba");
        shine(c, 11, 2, 8 + 2 * sin(15 * t));
        c.restore();
      }
      c.restore();
      ink({ scale: 1 + 0.028 * out, rotate: 0.2 * tilt });
    },
    ({ c, t, ink }) => {
      const lit = slide(t, 0.18, 0.32) - slide(t, 0.79, 0.872);
      const gust = bump(t, 0.795, 0.065);
      const lean = sin(23 * t) * 2 + 9 * gust;
      const drip = slide(t, 0.27, 0.87);
      const y = 4 + 9 * drip;
      oval(c, 0, 21, 26, 5.6, "#6c81bd", dusk, 2.5);
      oval(c, 0, 20, 23, 3.6, "#c6e9ff");
      box(c, -13, -1, 26, 22, 5, "#ffd67d", "#864858", 2.7);
      box(c, 5, 2, 6, 17, 2, "#eda055");
      path(
        c,
        "#fff5bb",
        "#c07b47",
        1.7,
        [-13, 0],
        [-13, 10, -7, 10, -7, 5],
        [-7, 4, -3, 4, -3, 6],
        [-3, 10, 2, 10, 2, 6],
        [2, 4, 5, 3, 5, 6],
        [5, y],
        [5, y + 5, 12, y + 5, 12, y],
        [13, 0],
      );
      oval(c, 0, 0, 13.5, 4.3, "#fffddc", "#95564b", 2.2);
      line(c, cocoa, 2.9, [0, 0], [1, -3, -1, -7]);
      if (lit > 0) {
        halo(c, 0, -11, 20 * lit, "#ffbb42");
        at(c, 0, -4, 0, 0.55 + 0.48 * lit, lit * (1 + 0.07 * sin(26 * t)));
        path(
          c,
          "#ff9944",
          "#da473b",
          2.2,
          [0, 0],
          [-13, -1, -8, -11, lean, -22],
          [lean + 1, -13, 10, -13, 8, -6],
          [7, -2, 5, 0, 0, 0],
        );
        path(
          c,
          "#fff89a",
          null,
          0,
          [0, 0],
          [-7, -2, -2, -7, lean * 0.25, -12],
          [1, -8, 10, -3, 0, 0],
        );
        oval(c, -0.7, -3, 1.9, 3.3, "#fff");
        c.restore();
      }
      if (t < 0.4) {
        const reach = slide(t, 0.018, 0.193) - slide(t, 0.22, 0.397);
        at(c, -21 + 20 * reach, -18 + 11 * reach, 0.45 * reach - 0.21);
        c.globalAlpha *= 1 - slide(t, 0.28, 0.4);
        line(c, "#a65946", 5.3, [-34, 0], [-1, 0]);
        line(c, "#ffce80", 3.5, [-34, -0.7], [-1, -0.7]);
        oval(c, 0, 0, 5, 4, "#ff593d", cocoa, 2);
        halo(c, 0, -3, 10, "#ffbf48");
        path(
          c,
          "#fff98a",
          null,
          0,
          [-2, -1],
          [-6, -3, -1, -10, 3, -12],
          [1, -7, 8, -1, -2, -1],
        );
        c.restore();
      }
      if (t > 0.831) {
        const up = slide(t, 0.831, 1);
        c.save();
        c.globalAlpha *= sin(PI * up);
        line(
          c,
          "#c9e5ee",
          3.2,
          [0, -6 - 7 * up],
          [7, -11 - 7 * up, -6, -17 - 8 * up, 6, -21 - 7 * up],
        );
        c.restore();
      }
      ink({
        y: -0.027 * lit,
        shadow: "0 0 7px rgba(255,168,45," + 0.65 * lit + ")",
      });
    },
    ({ c, t, ink }) => {
      const part = slide(t, 0.07, 0.44) - slide(t, 0.79, 0.98);
      const up = slide(t, 0.17, 0.57);
      const flutter = sin(tau * 2.6 * t);
      box(c, -31, -22, 62, 42, 4, "#7ae1f8", dusk, 3.2);
      c.save();
      c.beginPath();
      c.roundRect(-29, -20, 58, 38, 3);
      c.clip();
      const sunY = 17 - 24 * up;
      halo(c, 0, sunY, 27, "#fff091");
      for (let j = 0; j < 8; j++) {
        const a = t * 0.85 + (j * tau) / 8;
        line(
          c,
          cream,
          2.4,
          [13 * cos(a), sunY + 13 * sin(a)],
          [16 * cos(a), sunY + 16 * sin(a)],
        );
      }
      oval(c, 0, sunY, 9.8, 9.8, "#ffce45", "#fff9b0", 2.7);
      path(
        c,
        "#a7eb8a",
        null,
        0,
        [-30, 0],
        [-16, -3, 8, 19, 30, 13],
        [30, 20],
        [-30, 20],
      );
      path(
        c,
        "#3ebd94",
        null,
        0,
        [30, 2],
        [11, 1, -10, 19, -28, 18],
        [-30, 23],
        [30, 23],
      );
      c.restore();
      box(c, -36, 17, 72, 6, 2.8, "#ffc171", "#6b3650", 2.5);
      for (const s of [-1, 1]) {
        at(c, 0, 0, 0, s, 1);
        const top = 13 * part,
          mid = 26 * part,
          hem = (17 + 2 * flutter) * part;
        path(
          c,
          "#ff597a",
          "#723451",
          2.6,
          [top, -22],
          [32, -22],
          [34, 3],
          [38, 18],
          [33, 23, 28, 19],
          [24, 23, hem, 18],
          [hem, 11, mid, 4],
          [mid, -3, top, -6, top, -22],
        );
        line(c, "#ff9a8d", 3.2, [top + 5, -18], [top + 5, -6, mid + 2, 1]);
        line(c, "#c83769", 2.9, [31, 6], [32, 14, 32, 17]);
        line(c, "#ffdf78", 4, [mid, 4], [33, 3]);
        c.restore();
      }
      line(c, "#80434b", 5.8, [-38, -23], [38, -23]);
      line(c, "#ffc271", 2.6, [-38, -24], [38, -24]);
      for (const s of [-1, 1])
        oval(c, 38 * s, -23, 4.3, 4.3, "#ffda77", "#783d57", 2.2);
      if (part > 0.1) {
        c.save();
        c.globalAlpha *= part;
        path(c, "#fff7bf57", null, 0, [-12, -1], [11, -1], [23, 28], [-28, 28]);
        shine(c, 6 + 4 * flutter, 19 - 4 * up, 4 + 2 * up, "#fffde3");
        c.restore();
      }
      ink({ y: -0.027 * part, scaleY: 1 + 0.018 * part });
    },
  ],
  win: [
    ({ c, t, ink }) => {
      const toss = slide(t, 0.06, 0.43);
      const impact = bump(t, 0.46, 0.055);
      const turn = cos(PI * toss);
      const wave = sin(13 * t);
      for (const s of [-1, 1]) {
        at(c, 0, 0, 0, s, 1);
        const grow = slide(t, 0.16, 0.57);
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const angle = (i / 12) * grow * 1.57;
          pts.push([10 + 31 * sin(angle), 23 - 31 * (1 - cos(angle))]);
        }
        line(c, "#539367", 3, ...pts);
        for (let j = 0; j < 5; j++) {
          const g = slide(t, 0.135 + j * 0.053, 0.35 + j * 0.053);
          const a = 0.28 + j * 0.342;
          if (!g) continue;
          const x = 10 + 31 * sin(a),
            y = 23 - 31 * (1 - cos(a));
          for (const d of [-1, 1]) {
            at(c, x, y, -a + d * 0.61 + 0.08 * wave, g);
            path(
              c,
              d === 1 ? "#53ca8b" : "#b1ec67",
              "#246254",
              1.7,
              [0, 0],
              [4, -7, 12, -1],
              [8, 5, 0, 0],
            );
            c.restore();
          }
        }
        c.restore();
      }
      at(
        c,
        0,
        7 + 1.4 * (1 - toss) - 5 * sin(PI * toss) + 0.95 * impact,
        0.09 * wave * (1 - toss),
      );
      for (const s of [-1, 1]) {
        at(c, 0, 0, 0, s, 1);
        const x = 18 + 7 * toss,
          y = -22 - 10 * toss;
        path(
          c,
          s > 0 ? "#ff526c" : "#5ab7fc",
          dusk,
          2.5,
          [1, -8],
          [x - 15, y],
          [x, y],
          [11 + 2 * wave, -8],
          [7, 0],
        );
        line(c, cream, 2.5, [x - 5, y + 3], [8, -11]);
        c.restore();
      }
      const width = 0.14 + 0.86 * Math.abs(turn);
      at(c, 0, 0, 0.12 * wave, width, 1);
      oval(c, 0, 1.8, 17.8, 17.5, "#cf622b", "#753449", 2.8);
      oval(c, 0, -0.7, 17.7, 17.5, "#ffda57", "#8a4934", 2.6);
      oval(c, 0, -0.5, 13.1, 13, "#f79035", "#fff5a0", 2.1);
      const star = [];
      for (let j = 0; j < 10; j++) {
        const a = (j * PI) / 5,
          r = (j % 2 ? 5.3 : 11) * (1 + 0.15 * impact);
        star.push([sin(a) * r, -cos(a) * r - 1]);
      }
      path(c, "#fff689", "#ad5b33", 1.9, ...star);
      line(c, "#fffdeb", 2.9, [-14, -6], [-12, -12, -7, -14]);
      c.restore();
      c.restore();
      for (const s of [-1, 1]) {
        const flash = bump(t, 0.438 + 0.124 * s, 0.079);
        if (flash > 0.03) shine(c, 39 * s, -20, 8 * flash, "#fff19b");
      }
      ink({ y: -0.052 * impact, scale: 1 + 0.052 * impact });
    },
  ],
  chocolate: [
    ({ c, t, ink }) => {
      const dip = slide(t, 0.035, 0.201) - slide(t, 0.244, 0.46);
      const pull = slide(t, 0.244, 0.46);
      const stretch = slide(t, 0.39, 0.61);
      const rock = sin(12 * t);
      const x = -9 + 11 * pull + 3 * rock,
        y = -10 + 20 * dip - 3 * pull;
      const width = 26 + 1.4 * bump(t, 0.21, 0.049);
      for (const s of [-1, 1])
        oval(c, s * width, 13, 9, 5.1, null, "#f6b465", 4.4);
      path(
        c,
        "#f78a72",
        cocoa,
        2.8,
        [-width, 9],
        [width, 9],
        [23, 26, 17, 26],
        [-17, 26],
        [-23, 26, -width, 9],
      );
      path(
        c,
        "#bc4f5e",
        null,
        0,
        [width - 3, 11],
        [22, 24, 16, 24],
        [3, 24],
        [16, 21, 16, 11],
      );
      line(c, "#ffd19c", 3.5, [-19, 13], [-18, 18, -15, 21]);
      oval(c, 0, 9, width, 5.4, "#70322b", "#ffda98", 3.1);
      line(c, "#c58054", 2.2, [8, 8], [16, 7, 19 + rock, 9]);
      if (pull > 0.18 && stretch < 0.86) {
        const tip = y + 14;
        const w = 6 - 5 * stretch;
        path(
          c,
          "#72382e",
          null,
          0,
          [x - w, tip - 5],
          [x, tip + 4, x - w, 9],
          [x + w, 9],
          [x + 1, tip + 5, x + w, tip - 5],
        );
      }
      c.save();
      c.beginPath();
      c.roundRect(-42, -32, 84, 45, 1);
      c.clip();
      at(c, x, y, 0.13 * rock);
      path(
        c,
        "#ff4256",
        "#722137",
        2.6,
        [0, 16],
        [-11, 13, -24, -4, -10, -8],
        [-4, -11, 5, -11, 11, -8],
        [24, -3, 11, 14, 0, 16],
      );
      for (const [a, b] of [
        [-11, -3],
        [-5, 1],
        [4, -3],
        [11, 0],
        [1, 7],
      ])
        oval(c, a, b, 1.2, 1.75, "#ffe08b");
      if (t > 0.17) {
        path(
          c,
          "#72352b",
          "#4b2632",
          2.1,
          [-15, -0.5],
          [-8, 6, -5, -3, 1, 1],
          [7, 5, 10, -1, 15, -1],
          [16, 5, 6, 16, 0, 16],
          [-7, 15, -15, 6, -15, -0.5],
        );
        line(c, "#d28a59", 2.6, [-10, 4], [-9, 7, -6, 8]);
      }
      at(c, 0, -8, 0.18 * rock);
      path(
        c,
        "#7fd564",
        "#1d5749",
        2.3,
        [0, -2],
        [-8, -7, -14, -4],
        [-11, -1, -6, 0],
        [-10, 1, -8, 5],
        [-3, 5, 0, 1],
        [6, 5, 11, 2],
        [8, -1, 6, -1],
        [12, -1, 13, -4],
        [6, -7, 0, -2],
      );
      line(c, "#4fae69", 3.6, [0, -2], [1, -6, 5, -6]);
      c.restore();
      c.restore();
      c.restore();
      path(
        c,
        "#f68170",
        cocoa,
        2.4,
        [-width, 9],
        [-18, 16, 18, 16, width, 9],
        [width - 1, 14],
        [17, 20, -17, 20, 1 - width, 14],
      );
      line(c, "#ffdfab", 3.3, [-width, 9], [-16, 16, 16, 16, width, 9]);
      if (stretch > 0.75) {
        const drop = slide(t, 0.54, 0.744);
        oval(c, x, 2 + 8 * drop, 2.1 * (1 - drop), 3.3 * (1 - drop), "#6c3128");
      }
      for (const s of [-1, 1]) {
        const u = slide(t, 0.162, 0.42);
        if (u > 0 && u < 1)
          oval(
            c,
            s * (16 + 18 * u),
            8 - 15 * sin(PI * u),
            3 * sin(PI * u),
            4.3 * sin(PI * u),
            "#a55339",
            cocoa,
            1.3,
            s * 0.5,
          );
      }
      ink({ y: 0.032 * dip - 0.022 * pull, rotate: 0.011 * rock });
    },
  ],
  thread: [
    ({ c, t, ink }) => {
      const run = slide(t, 0.02, 0.845);
      const stitch = run * 5;
      const x = -30 + 11 * stitch;
      const y = 2 - 3.6 * sin(tau * stitch);
      const pull = slide(t, 0.76, 0.94);
      const slack = 1 - 0.8 * pull;
      at(c, -5, 4, 0.045 * sin(t * 9));
      path(
        c,
        "#5fcac0",
        sea,
        3,
        [-38, -13],
        [-34, -18],
        [-29, -15],
        [-24, -18],
        [17, -18],
        [23, -15],
        [28, -18],
        [33, -13],
        [33, 13],
        [28, 18],
        [23, 15],
        [18, 18],
        [-24, 18],
        [-29, 15],
        [-34, 18],
        [-38, 13],
      );
      path(
        c,
        "#b2ece0",
        null,
        0,
        [-36, -11],
        [-28, -10, 17, -16, 31, -10],
        [31, 13],
        [-34, 13],
      );
      for (const s of [-1, 1])
        for (let j = 0; j < 7; j++)
          line(c, "#348b96", 1.9, [-31 + j * 9, s * 11], [-27 + j * 9, s * 11]);
      for (let j = 0; j < 5; j++) {
        const start = -28 + 11 * j;
        const done = slide(stitch, j + 0.06, j + 0.74);
        oval(c, start, 2, 1.9, 2.2, sea);
        if (done > 0)
          line(c, "#e63460", 3.8, [start, 2], [start + 7 * done, 2]);
      }
      c.restore();
      const bend = 5 * sin(t * 12);
      const far = -47 + 9 * pull;
      const loop = [
        [-52, 16 + 4 * sin(15 * t)],
        [far + 13, 26, far + 25, 10, far + 9, 6],
        [far - 3, 3, far - 3, -13, far + 9, -16],
        [far + 18, -19 - 8 * slack, x - 10, -16 - 8 * slack + bend, x, y],
      ];
      line(c, "#87204c", 5, ...loop);
      line(c, "#ff5573", 3.2, ...loop);
      at(c, x, y, -0.42 - 0.29 * cos(tau * stitch) - 0.12 * pull);
      path(
        c,
        "#d7f3ff",
        "#34416b",
        2.4,
        [-1, -4],
        [-6, -4, -7, 4, -1, 4],
        [8, 4, 17, 2, 34, 0],
        [18, -2, 9, -4, -1, -4],
      );
      oval(c, 1, 0, 3.8, 1.7, "#435370");
      line(c, "#ff6575", 2.9, [-6, -1], [0, 0]);
      line(c, "#ffffff", 1.5, [7, -1.5], [21, -0.4]);
      c.restore();
      if (pull > 0) shine(c, 42, -9, 6 * sin(PI * pull));
      ink({ x: -0.032 * pull, y: -0.016 * sin(tau * stitch) });
    },
  ],
  swing: [
    ({ c, t, ink }) => {
      const q = tau * (1.55 * t - 0.13);
      const a = 0.87 * cos(q) * (1 - 0.16 * t);
      const x = 33 * sin(a),
        y = 33 * cos(a) - 23;
      const lean = 0.25 * sin(q);
      const breeze = sin(14 * t);
      line(
        c,
        "#663744",
        6.4,
        [-48, -21],
        [-31, -24, -4, -21, 13, -24],
        [30, -26, 39, -22],
      );
      line(
        c,
        "#d78b4f",
        3.4,
        [-48, -22],
        [-31, -25, -4, -22, 13, -25],
        [30, -27, 39, -23],
      );
      for (const s of [-1, 1]) {
        at(c, s * 34, -23, 0.15 * breeze, s, 1);
        path(
          c,
          "#92e171",
          "#22574d",
          2,
          [0, 1],
          [6, -8, 19, -5],
          [14, 5, 0, 1],
        );
        path(
          c,
          "#3dbd83",
          "#22574d",
          2,
          [-2, 1],
          [0, 11, 10, 11],
          [11, 4, -2, 1],
        );
        c.restore();
      }
      oval(c, x * 0.85, 27, 11 + 7 * sin(q) ** 2, 2, "#57325848");
      line(c, "#754348", 5.4, [0, -23], [x, y]);
      line(c, "#ffdf91", 2.9, [0, -23], [x, y]);
      box(c, -4.1, -27, 8.2, 9, 3.4, "#ef9d53", "#66434b", 2);
      at(c, x, y, -a * 0.63);
      oval(c, 0, 0, 14.6, 14.6, null, "#242743", 8.4);
      oval(c, 0, 0, 14.4, 14.4, null, "#54567d", 4.7);
      for (let j = 0; j < 10; j++) {
        const d = (j * tau) / 10;
        at(c, 15 * cos(d), 15 * sin(d), d);
        line(c, "#242743", 2.4, [-1.2, -2], [2.6, 0.3]);
        c.restore();
      }
      line(c, "#929abc", 2.8, [-13, -6], [-10, -12, -5, -13]);
      at(c, 0, -0.6, lean);
      const blink = 1 - bump(t, 0.587, 0.024);
      path(
        c,
        "#ffda5b",
        "#894735",
        2.1,
        [-3, -6],
        [-8, -14, -2, -15, 1, -9],
        [1, -15, 9, -15, 5, -7],
      );
      for (const s of [-1, 1]) {
        const flap = 3 * sin(22 * t + s);
        oval(
          c,
          s * 10,
          4 + flap,
          5.9,
          3.6,
          "#efa34a",
          cocoa,
          2,
          s * (0.2 + 0.13 * flap),
        );
      }
      oval(c, 0, 1, 11.7, 10.4, "#ffdb64", cocoa, 2.4);
      oval(c, 0, 7, 7.3, 3.8, cream);
      for (const s of [-1, 1]) {
        eye(c, 5 * s, -0.6, blink, 2.1);
        oval(c, s * 6, 10.7, 3.9, 2.7, "#ff9743", cocoa, 1.7);
      }
      path(
        c,
        "#f88739",
        "#88443f",
        1.8,
        [-3.6, 3],
        [0, 0.5],
        [3.6, 3],
        [0, 5.7],
      );
      c.restore();
      c.restore();
      ink({ x: x * 0.0021, rotate: -a * 0.038, y: 0.025 * sin(q) ** 2 });
    },
  ],
};

const { sin, cos, PI, abs, max, min } = Math;
const tau = 2 * PI;
const midnight = "#332749",
  cream = "#fff7d8",
  honey = "#ffbd43";
function ease(t, a, b) {
  const x = max(0, min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
const bump = (t, a, b, d) => ease(t, a, b) - ease(t, b, d);

function layer(c, x, y, r, sx, sy) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(sx, sy);
}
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
function path(c, fill, edge, w, start, ...parts) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of parts) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, edge, w);
}
function stroke(c, col, w, ...pts) {
  path(c, null, col, w, ...pts);
}
function oval(c, x, y, rx, ry, fill, edge = null, w = 2, r = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, r, 0, tau);
  paint(c, fill, edge, w);
}
function rect(c, x, y, w, h, r, fill, edge = null, l = 2) {
  path(
    c,
    fill,
    edge,
    l,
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
function glint(c, x, y, r, color = cream) {
  if (r < 0.1) return;
  path(
    c,
    color,
    null,
    0,
    [x, y - r],
    [x + 0.12 * r, y - 0.16 * r, x + 0.8 * r, y],
    [x + 0.12 * r, y + 0.16 * r, x, y + r],
    [x - 0.12 * r, y + 0.16 * r, x - 0.8 * r, y],
    [x - 0.12 * r, y - 0.16 * r, x, y - r],
  );
}

function star(c, x, y, size, angle, fill, edge, line, depth = 0.52) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = angle + (i * PI) / 5,
      d = size * (i % 2 ? depth : 1.08);
    p.push([x + sin(a) * d, y - cos(a) * d]);
  }
  const toward = (i, j, k) => [
    p[i][0] * (1 - k) + p[j][0] * k,
    p[i][1] * (1 - k) + p[j][1] * k,
  ];
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const b = i % 2 ? 0.16 : 0.24;
    const a = toward(i, (i + 9) % 10, b);
    if (!i) c.moveTo(...a);
    else c.lineTo(...a);
    c.quadraticCurveTo(...p[i], ...toward(i, (i + 1) % 10, b));
  }
  c.closePath();
  paint(c, fill, edge, line);
}

export default {
  star: [
    ({ c, t, ink }) => {
      const leap = bump(t, 0.25, 0.46, 0.66);
      const flex = bump(t, 0.11, 0.24, 0.34) + bump(t, 0.59, 0.67, 0.78);
      const travel = ease(t, 0, 1),
        spin = 26 * travel;
      const x = -24 + 51 * travel;
      const tilt =
        -0.22 * bump(t, 0.23, 0.35, 0.51) + 0.15 * bump(t, 0.48, 0.6, 0.68);
      ink({ y: 0.035 * flex - 0.045 * leap, rotate: tilt * 0.08 });
      oval(c, x, 26, 24 - 8 * leap, 2, "#32254a55");
      for (let i = 0; i < 3; i++) {
        const d = (t * 3 + i * 0.33) % 1;
        const a = x - 22 - 12 * d;
        stroke(
          c,
          i === 1 ? "#ffbe67" : "#acf5ff",
          1.9,
          [a - 5 - 5 * sin(PI * d), i * 7 - 5],
          [a, i * 7 - 5],
        );
      }
      layer(c, x, 15.2 - 4.8 * leap, tilt, 1, 1);
      for (const k of [-1, 1]) {
        layer(c, 13 * k, 6, spin, 1, 1);
        oval(c, 0, 0, 5.1, 5.1, "#49cacb", midnight, 2.2);
        stroke(c, "#d6ffff", 2.2, [-2.8, 0], [2.8, 0]);
        c.restore();
      }
      path(
        c,
        "#dc527c",
        midnight,
        2.3,
        [-24, -5],
        [-19, -1, 0, -3, 22, -5],
        [26, -7, 25, -2, 20, 1],
        [14, 5, -17, 4, -23, 0],
        [-28, -5, -24, -5],
      );
      stroke(c, "#ffbca9", 2, [-17, -1], [3, 0, 17, -2]);
      const flap = 3.4 * sin(17 * t);
      path(
        c,
        "#fe5368",
        "#7e2948",
        1.8,
        [-6, -13],
        [-18, -10, -21, -22 + flap, -33, -19 + flap],
        [-30, -14 + flap],
        [-34, -10 + flap],
        [-22, -15 + flap, -22, -4, -7, -7],
      );
      layer(c, 0, -2.8, 0.1 * sin(12 * t), 1 + 0.12 * flex, 1 - 0.18 * flex);
      star(c, 0, -14, 21, 0.1, "#ff9d23", midnight, 2.7, 0.54);
      star(c, -0.7, -15.4, 19.6, 0.1, "#ffe351", null, 0, 0.54);
      stroke(c, "#fff9b9", 2.6, [-14, -19], [-8, -20]);
      oval(c, -4, -15, 1.9, 2.6, midnight);
      if (t > 0.4 && t < 0.57)
        stroke(c, midnight, 2.1, [5, -15], [7, -18, 9, -15]);
      else oval(c, 7, -15, 1.9, 2.6, midnight);
      oval(c, -8, -11, 2.7, 1.7, "#ff8663");
      oval(c, 11, -11, 2.7, 1.7, "#ff8663");
      stroke(c, midnight, 1.9, [-1, -11], [1.5, -7.5, 4, -11]);
      c.restore();
      c.restore();
    },
    ({ c, t }) => {
      const release = ease(t, 0.2, 0.56);
      const shake = sin(72 * t) * bump(t, 0, 0.16, 0.29);
      const recoil = bump(t, 0.18, 0.25, 0.45);
      const pop = ease(t, 0.18, 0.54);
      layer(
        c,
        -15 + 1.8 * shake,
        5 + 2 * recoil,
        0.29 + 0.06 * shake - 0.15 * recoil,
        1,
        1 - 0.12 * recoil,
      );
      path(
        c,
        "#75e6ef",
        "#302e57",
        2.6,
        [-10, -18],
        [10, -18],
        [10, -11],
        [21, -6, 24, 7, 16, 15],
        [10, 22, -10, 22, -16, 15],
        [-24, 7, -21, -6, -10, -11],
      );
      path(
        c,
        "#5656bb",
        null,
        0,
        [-16, 1],
        [-7, -6, 3, 6, 16, -1],
        [21, 21, -22, 22, -16, 1],
      );
      for (const s of [-1, 1])
        star(
          c,
          8 * s,
          7 + s * 1.4 + sin(t * 15 + s),
          7,
          0.32 * s + t * 1.7,
          s < 0 ? "#ff929d" : "#ffdf66",
          null,
          0,
        );
      stroke(c, "#e0ffff", 3, [-14, -1], [-12, -5, -8, -6]);
      stroke(c, "#a5fff5", 2, [10, 13], [14, 10, 14, 7]);
      rect(c, -13, -20, 26, 6, 2.7, "#a5fffa", "#30365e", 2.2);
      c.restore();
      const rebound =
        bump(t, 0.54, 0.63, 0.76) + 0.26 * bump(t, 0.76, 0.8, 0.86);
      layer(
        c,
        -8 + 49 * pop + 3 * ease(t, 0.54, 0.85),
        -16 - 12 * sin(PI * pop) + 34 * pop - 9 * rebound,
        0.3 + 5.4 * pop + 0.57 * ease(t, 0.54, 0.84),
        1,
        1 - 0.14 * bump(t, 0.5, 0.54, 0.59),
      );
      path(c, "#d48150", "#6b3649", 2, [-10, -5], [10, -5], [8, 5], [-8, 5]);
      stroke(c, "#ffc886", 2.5, [-7, -3], [7, -3]);
      oval(c, 3, 1, 1.2, 1.2, "#8e4c47");
      c.restore();
      const z = ease(t, 0.23, 0.49);
      if (z > 0) {
        const x = -10 + 29 * release + 9 * ease(t, 0.61, 1);
        const y = -12 - 5 * sin(PI * release) + 7 * release + 2 * sin(t * 13);
        star(
          c,
          x,
          y,
          (16 + 1.6 * sin(t * 17)) * z,
          -1.48 + 1.8 * release + t * 0.22,
          "#ffd344",
          "#8e3b59",
          2.2,
        );
        star(
          c,
          x - 1,
          y - 2,
          10 * z,
          -1.48 + 1.8 * release + t * 0.22,
          "#fff6a3",
          null,
          0,
        );
        for (let i = 0; i < 4; i++) {
          const q = (t * 1.8 + 0.21 * i) % 1;
          glint(
            c,
            x - 14 + 24 * q + i * 3,
            y + 10 + 14 * q - i,
            4.9 * sin(PI * q),
            i % 2 ? "#93faff" : "#ffda65",
          );
        }
      }
    },
    ({ c, t }) => {
      const flick =
        ease(t, 0.16, 0.44) -
        0.27 * ease(t, 0.46, 0.66) +
        0.18 * ease(t, 0.72, 0.92);
      const handle = -38 + 12 * flick;
      const x = -6 + 17 * flick,
        y = -4 + 7 * flick + 1.2 * sin(19 * t);
      stroke(c, midnight, 10, [handle, 20], [x, y]);
      stroke(c, "#a474f9", 6, [handle, 20], [x, y]);
      stroke(c, "#edd3ff", 1.8, [handle, 18], [x, y - 2]);
      oval(c, handle, 20, 5.3, 5.3, honey, midnight, 2.1);
      for (const s of [-1, 1]) {
        const p = t * 15 + s;
        const tail = 8 * sin(p);
        const r = y + (s === 1 ? 5 : 11);
        path(
          c,
          s === 1 ? "#49e6d8" : "#ff719d",
          s === 1 ? "#176887" : "#a0356d",
          1.7,
          [x - 5, y],
          [x - 19, y - 17 + 4 * s, -30, -10 + tail, -51, r - 7 + tail * 0.4],
          [-43, r - 6 + tail * 0.4],
          [-47, r + tail * 0.4],
          [-25, -5 + tail, x - 21, y - 9 + 4 * s, x - 5, y + 6],
        );
      }
      const theta = -0.6 + 1.1 * flick + 0.12 * sin(12 * t);
      layer(c, x + 6, y, theta, 1, 1);
      star(c, 0, 0, 24, 0, "#ffab42", "#633355", 2.8, 0.53);
      star(c, -0.7, -1.8, 21, 0, "#ffeb83", null, 0, 0.54);
      path(
        c,
        "#fe5092",
        "#aa316a",
        1.9,
        [0, 8],
        [-16, -3, -6, -13, 0, -6],
        [6, -13, 16, -3, 0, 8],
      );
      oval(c, -4, -4, 1.6, 1.4, "#fff9ef");
      stroke(c, cream, 2.5, [0, -18], [-2, -13]);
      c.restore();
      for (let i = 0; i < 4; i++) {
        const q = (t * 1.72 + 0.25 * i) % 1;
        glint(
          c,
          x + 24 + 16 * q,
          y + (i - 1.5) * 9 + 5 * sin(q * PI),
          sin(q * PI) * (i % 2 ? 5 : 7),
          i % 2 ? "#f8b8ff" : "#fff5a0",
        );
      }
    },
    ({ c, t }) => {
      const swing = 0.093 * sin(t * 10 - 1.7);
      layer(c, 0, -16, swing, 1, 1);
      stroke(c, "#d5c3ff", 2.5, [0, -11], [0, -5]);
      stroke(c, midnight, 6, [-38, 5], [0, -13, 38, 5]);
      stroke(c, "#b6a4fa", 3.2, [-38, 5], [0, -13, 38, 5]);
      oval(c, 0, -4, 4.9, 4.9, "#ff9caa", midnight);
      for (const i of [-1, 1, 0]) {
        const delay = (i + 1) * 0.064,
          phase = t - delay;
        const drop =
          ease(phase, 0.02, 0.25) + 0.12 * bump(phase, 0.19, 0.27, 0.39);
        const len = (i === 0 ? 27.5 : 15) * drop;
        const rock = sin(phase * 14 - 1.7) * (0.43 - 0.21 * t);
        const col = i === 0 ? "#ffdc5d" : i === 1 ? "#ff9cb6" : "#7df2ed";
        const shade = i === 0 ? "#eb7e28" : i === 1 ? "#cb448e" : "#378bbc";
        layer(c, 33 * i, i === 0 ? -4 : 3, rock - swing, 1, 1);
        stroke(c, "#fff2b2", 2, [0, 0], [0, len]);
        oval(c, 0, 0, 3.1, 3.1, "#ffce76", midnight, 1.8);
        if (!i) oval(c, 0, len * 0.39, 3.8, 3.8, "#76dedf", midnight, 1.7);
        const r = (i === 0 ? 17.5 : 12) * (0.35 + 0.65 * drop);
        star(c, 0, len, r, 0.11 * i, shade, midnight, 2.3, 0.56);
        star(c, 0, len - 1, r * 0.89, 0.11 * i, col, null, 0, 0.56);
        glint(c, -r * 0.24, len - r * 0.22, r * 0.27, "#ffffea");
        if (!i) {
          for (const k of [-1, 1])
            oval(c, k * 4, len + 0.3, 1.5, 2.1, midnight);
          stroke(c, midnight, 1.6, [-1.5, len + 3], [0, len + 5, 1.5, len + 3]);
        }
        c.restore();
      }
      c.restore();
    },
  ],
  bird: [
    ({ c, t, ink }) => {
      const f = ease(t, 0.16, 0.37);
      const wriggle = sin(65 * t) * bump(t, 0, 0.13, 0.25);
      const hop = bump(t, 0.16, 0.3, 0.45) + 0.5 * bump(t, 0.54, 0.64, 0.76);
      const flap = f * (0.5 + 0.5 * sin(27 * t));
      const head = 2 - 7 * f - 2 * hop;
      ink({ rotate: wriggle * 0.02, y: -0.045 * hop });
      oval(c, 0, 26, 24, 2.6, "#35254955");
      layer(c, 0, 0, 0.12 * wriggle + 0.04 * sin(10 * t), 1, 1);
      oval(c, 0, 6, 21, 15, "#8bbacf", midnight, 2.4);
      for (const s of [-1, 1]) {
        layer(c, s * 13, 7, -s * (0.34 + 0.85 * flap), s * f, f);
        path(
          c,
          "#ffbf35",
          "#97432e",
          2.1,
          [0, -4],
          [16, -8, 22, 3, 16, 4],
          [20, 11, 13, 10, 10, 9],
          [7, 15, -1, 9, 0, -4],
        );
        stroke(c, "#fff396", 2.4, [6, -2], [10, -2, 13, 0]);
        c.restore();
      }
      oval(c, 0, head + 5, 17.8, 17.4, "#ffcb38", "#6c3d49", 2.3);
      oval(c, 0, head + 1, 16.4, 13.6, "#ffe659");
      const blink = bump(t, 0.5, 0.535, 0.58);
      for (const s of [-1, 1]) {
        oval(c, 7.1 * s, head, 2.3, 2.85 - 2.2 * blink, midnight);
        oval(c, 11 * s, head + 4.6, 3, 2, "#ff9469");
      }
      path(
        c,
        "#ff9339",
        "#ad4929",
        1.5,
        [-4, head + 3.4],
        [0, head, 4, head + 3.4],
        [0, head + 7 + 2 * flap],
      );
      path(
        c,
        "#d5f4ff",
        midnight,
        2.4,
        [-21, 3],
        [-14, 9],
        [-7, 3],
        [0, 10],
        [8, 3],
        [14, 8],
        [21, 3],
        [20, 32, -20, 34, -21, 3],
      );
      path(
        c,
        "#fffdef",
        null,
        0,
        [-19, 6],
        [-14, 11],
        [-7, 5],
        [0, 12],
        [8, 5],
        [14, 10],
        [17, 8],
        [11, 27, -17, 27, -19, 6],
      );
      oval(c, -9, 15, 3.1, 2.3, "#9adce6");
      oval(c, 3, 19, 2, 1.8, "#90c3e6");
      oval(c, 10, 13, 2.1, 2.4, "#9adce6");
      const cap = 1 - 0.5 * f;
      layer(
        c,
        -5 * f,
        3 - 17 * f - 1.8 * hop,
        -0.23 * f - 0.25 * hop,
        cap,
        cap,
      );
      path(
        c,
        "#efffff",
        midnight,
        2.4 / cap,
        [-21, 0],
        [-21, -33, 21, -33, 21, 0],
        [14, 5],
        [8, 0],
        [0, 7],
        [-7, 0],
        [-14, 6],
      );
      oval(c, -8, -13, 3.3, 3.7, "#a2d3f5");
      oval(c, 6, -7, 2.8, 2.2, "#addfea");
      c.restore();
      c.restore();
      for (const s of [-1, 1]) {
        const p = ease(t, s < 0 ? 0.19 : 0.23, 0.61);
        if (!p || p === 1) continue;
        layer(
          c,
          s * (19 + 23 * p),
          3 - 19 * sin(PI * p) + 13 * p,
          s * p * 7,
          1,
          1,
        );
        c.globalAlpha *= 1 - ease(p, 0.65, 1);
        path(c, "#d5f9ff", midnight, 1.7, [-4, -4], [5, -1], [2, 4], [-3, 2]);
        c.restore();
      }
    },
    ({ c, t }) => {
      const approach = ease(t, 0.04, 0.34) - ease(t, 0.74, 0.98);
      const sip = bump(t, 0.35, 0.44, 0.54) + bump(t, 0.54, 0.63, 0.72);
      const phase = 17 * PI * t;
      const lift = sin(phase);
      const dx = 4 * sip;
      const x = -21 + 12 * approach + dx,
        y = -0.5 + 1.5 * cos(phase) + 1.9 * sip;
      stroke(c, "#197476", 4.5, [49, 24], [46, 5, 29, 3]);
      path(
        c,
        "#7bdf76",
        "#1f7276",
        2,
        [47, 20],
        [30, 23, 30, 11],
        [43, 10, 47, 20],
      );
      layer(c, 32 + 1.4 * sip, 1.5 + sin(t * 7), 0.24 + 0.12 * sip, 1, 1);
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5 - 0.8;
        oval(
          c,
          9 * cos(a),
          9 * sin(a),
          10,
          6.3,
          i % 2 ? "#fc5482" : "#ff8b9f",
          "#a72e5c",
          1.9,
          a,
        );
      }
      oval(c, 0, 0, 7, 7, "#ffbf40", "#b14446", 1.7);
      oval(c, -2, -1, 2.6, 2.6, cream);
      c.restore();
      layer(c, x, y, -0.1 + 0.1 * sip, 1, 1);
      path(
        c,
        "#3278ad",
        "#233764",
        2,
        [-10, 4],
        [-29, 14 + 2 * lift],
        [-19, 14],
        [-24, 21],
        [-3, 10],
      );
      layer(c, -2, -1, 0.58 + 0.54 * lift, 1, 1);
      path(
        c,
        "#318eb6",
        "#233764",
        2,
        [0, 5],
        [-12, 2, -15, -10, -12, -20],
        [0, -13, 4, -9, 0, 5],
      );
      c.restore();
      path(
        c,
        "#40e4c5",
        "#233764",
        2.4,
        [-19, 11],
        [-10, -3, -4, -1, 2, -7],
        [9, -18, 25, -9, 20, 1],
        [16, 10, 5, 18, -19, 11],
      );
      path(
        c,
        "#ff7c80",
        null,
        0,
        [5, 1],
        [10, 4, 16, 0, 19, -1],
        [19, 8, 7, 13, -4, 11],
        [4, 8, 5, 1],
      );
      path(
        c,
        "#fff2c2",
        null,
        0,
        [-10, 11],
        [-1, 8, 6, 9, 10, 6],
        [5, 12, -4, 13, -10, 11],
      );
      stroke(c, "#d6fff4", 2.6, [6, -7], [9, -10, 14, -8]);
      oval(c, 14, -3, 2.65, 2.65, midnight);
      oval(c, 14.8, -3.8, 0.91, 0.91, cream);
      path(c, midnight, midnight, 1.2, [19, -3], [38, 1], [19, 1]);
      layer(c, -2, 3, 0.34 + 0.58 * lift, 1, 1);
      path(
        c,
        "#457ce2",
        "#233764",
        2.3,
        [1, 5],
        [-12, 7, -24, -6, -26, -16],
        [-10, -13, 4, -12, 1, 5],
      );
      path(
        c,
        "#6fe6ff",
        null,
        0,
        [-22, -13],
        [-7, -9, -3, -10, 0, 0],
        [-8, -2, -17, -6, -22, -13],
      );
      stroke(c, "#92cafa", 1.7, [-15, -4], [-11, 0, -6, 1]);
      c.restore();
      c.restore();
    },
  ],
  lantern: [
    ({ c, t }) => {
      const fire = ease(t, 0.08, 0.33) * (0.93 + 0.07 * sin(t * 34));
      const gust = bump(t, 0.48, 0.56, 0.7);
      const wobble = sin(t * 11 - 0.9) * (0.18 - 0.1 * t);
      const swing = -5 - 10 * wobble;
      layer(c, swing, -1, wobble, 1, 1);
      stroke(c, "#8bcddb", 3.4, [-15, -5], [-26, -31, 26, -31, 15, -5]);
      oval(c, 0, 4, 26, 25, "#ff984925");
      oval(c, 0, 4, 21, 20, "#ffd44536");
      path(
        c,
        "#7c3f3d",
        midnight,
        2.4,
        [-13, -9],
        [-8, -13],
        [-8, -19],
        [8, -19],
        [8, -13],
        [13, -9],
        [13, 18],
        [-13, 18],
      );
      const light = c.createRadialGradient(0, 8, 1, 0, 5, 20);
      light.addColorStop(0, "#fffcc8");
      light.addColorStop(0.5, fire > 0.65 ? "#ffc13b" : "#f3823e");
      light.addColorStop(1, "#df4f3f");
      oval(c, 0, 5, 14, 14.6, light, midnight, 2.5);
      layer(
        c,
        0,
        13,
        -0.4 * gust + 0.08 * sin(t * 32),
        0.62 + 0.38 * fire,
        0.26 + 0.74 * fire,
      );
      path(
        c,
        "#fff780",
        null,
        0,
        [0, 1],
        [-11, -1, -5, -10, 1, -18],
        [-1, -11, 7, -9, 4, -5],
        [8, -7, 7, 1, 0, 1],
      );
      oval(c, 0, -3, 3.2, 5, cream);
      c.restore();
      for (const s of [-1, 1]) {
        stroke(c, midnight, 5, [13 * s, -9], [24 * s, 1, 15 * s, 18]);
        stroke(c, "#55a7ab", 2.5, [13 * s, -9], [24 * s, 1, 15 * s, 18]);
        stroke(c, "#6a3435", 1.6, [12 * s, -5], [-11 * s, 15]);
      }
      stroke(c, "#fff8c4", 2.9, [-9, -2], [-12, 2, -10, 6]);
      path(
        c,
        "#e75246",
        midnight,
        2.3,
        [-18, -7],
        [-16, -12, -9, -14],
        [-9, -18],
        [9, -18],
        [9, -14],
        [16, -12, 18, -7],
      );
      stroke(c, "#ffb767", 2.7, [-11, -11], [-6, -13]);
      rect(c, -7, -21, 14, 4, 2, "#ffca73", midnight, 1.6);
      path(
        c,
        "#ec5047",
        midnight,
        2.3,
        [-17, 24],
        [-16, 17, -11, 15],
        [11, 15],
        [16, 17, 17, 24],
      );
      stroke(c, "#ffae62", 2.7, [-11, 19], [-6, 19]);
      oval(c, 3, 19, 3, 3, honey, midnight, 1.6);
      c.restore();
      const a = (t - 0.15) * tau;
      const x = 33 + 12 * cos(a),
        y = -7 + 11 * sin(2 * a);
      layer(
        c,
        x,
        y,
        -0.28 + 0.4 * sin(2 * a),
        1,
        0.36 + 0.64 * abs(sin(43 * t)),
      );
      for (const s of [-1, 1])
        oval(c, s * 4, -1, 4.7, 6.6, "#fff7bc", "#93624b", 1.6, 0.72 * s);
      oval(c, 0, 1, 1.8, 4.3, "#714578");
      c.restore();
    },
  ],
  piano: [
    ({ c, t, ink }) => {
      const lid =
        ease(t, 0.02, 0.29) +
        0.1 * bump(t, 0.21, 0.3, 0.42) -
        ease(t, 0.81, 0.98);
      const beats = [0.17, 0.32, 0.46, 0.58, 0.72];
      const strike = beats.map((b) => bump(t, b - 0.033, b + 0.012, b + 0.12));
      const chord = max(...strike);
      ink({ y: -0.037 * chord, scaleX: 1 + 0.023 * strike[2] });
      const outline = "#241d41";
      oval(c, -5, 25, 37, 2.5, "#38233b55");
      for (const x of [-34, 1, 24]) {
        const y = x === 24 ? 16 : 23;
        path(
          c,
          "#52426d",
          outline,
          2,
          [x - 4, 5],
          [x + 4, 5],
          [x + 2, y],
          [x - 2, y],
        );
        rect(c, x - 3.6, y - 2, 7.2, 4.8, 1.8, honey, outline, 1.6);
      }
      stroke(c, outline, 5, [-17, 14], [-17, 20]);
      stroke(c, "#f7b340", 3, [-17, 20], [-22, 21]);
      layer(c, 0, 1.4 * chord, 0, 1, 1);
      path(
        c,
        "#473964",
        outline,
        2.6,
        [-42, -6],
        [-42, 8],
        [-35, 14, 5, 13],
        [12, 0, 30, 12, 32, 0],
        [32, -6],
        [15, -10],
        [-36, -9],
      );
      path(
        c,
        "#de7647",
        outline,
        2.1,
        [-41, -7],
        [-22, -11, 26, -13, 31, -7],
        [38, 3, 12, -6, 2, 4],
        [-41, 4],
      );
      for (let i = 0; i < 4; i++) {
        stroke(c, "#ffe499", 1.5, [-23 + i * 7, 1], [9 + i * 5, -6.3]);
      }
      const high = -6 - 16.8 * lid;
      stroke(c, "#e9b443", 3, [-25, -3], [-20, high + 5]);
      path(
        c,
        "#463863",
        outline,
        2.5,
        [32, -6],
        [-41, high],
        [-40, high - 3],
        [-23, high - 5, 11, -10, 24, -11],
        [31, -10, 32, -6],
      );
      stroke(
        c,
        "#a4b8ef",
        2.4,
        [-38, high - 2],
        [-20, high * 0.77 - 4],
        [18, -9.8],
      );
      path(c, "#282241", outline, 2, [-44, -2], [5, -2], [8, 10], [-44, 10]);
      for (let i = 0; i < 8; i++) {
        const press = max(
          i < 5 ? strike[i] : 0,
          i === 4 || i === 7 ? strike[2] : 0,
          i === 6 ? strike[3] : 0,
        );
        const x = -42 + 5.8 * i;
        rect(
          c,
          x,
          -1 + press * 2,
          5.2,
          10,
          1,
          press > 0.35 ? "#69f5d6" : "#fffaea",
        );
        if ([1, 2, 4, 5, 6].includes(i))
          rect(c, x - 1.7, -1, 3.6, 6, 1, "#242644");
      }
      stroke(c, honey, 1.8, [8, 7], [15, 1, 24, 4, 28, 1]);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const k = (t - 0.115 - 0.153 * i) / 0.49;
        if (k <= 0 || k >= 1) continue;
        const s = 0.96 * sin(PI * k) ** 0.53;
        layer(
          c,
          11 + 12 * i + 10 * sin(k * PI),
          -5 - 14 * k + 5 * i,
          0.16 * cos(8 * k),
          s,
          s,
        );
        const col = ["#7ef9df", "#ff9ba1", "#ffc753"][i];
        stroke(c, col, 3.5, [3, 0], [3, -12], [9, -9]);
        oval(c, -1, 0, 5.3, 3.9, col, null, 0, -0.38);
        c.restore();
      }
    },
  ],
  rainbow: [
    ({ c, t, glyph, count }) => {
      const colors = [
        "#ff5579",
        "#ff9638",
        "#ffed60",
        "#65e48b",
        "#4acff9",
        "#9874ff",
      ];
      const x = -31 + 59 * ease(t, 0.02, 0.5) + 4 * ease(t, 0.52, 1);
      const tail = -48 + 55 * ease(t, 0.68, 1);
      const y = (a) => 7 * sin(0.069 * a - 8 * t + 1);
      const slope = 0.483 * cos(0.069 * x - 8 * t + 1);
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const energy = bump(t, 0.03 + 0.32 * u, 0.19 + 0.3 * u, 0.69 + 0.2 * u);
        glyph(i, {
          y: 0.032 * energy * sin(7 * u - 8 * t),
          rotate: 0.03 * energy * cos(7 * u - 8 * t),
        });
      }
      for (let i = 0; i < 6; i++) {
        const off = (i - 2.5) * 4.35;
        c.beginPath();
        for (let j = 0; j <= 30; j++) {
          const a = tail + ((x - tail) * j) / 30;
          const b = y(a) + off * (1 - (0.3 * j) / 30);
          if (j) c.lineTo(a, b);
          else c.moveTo(a, b);
        }
        paint(c, null, colors[i], 4.85);
      }
      for (const i of [-1, 0, 1]) {
        const f = sin(13 * t + i) * 1.5;
        oval(c, tail + 4 + f, y(tail) + 8 * i, 6.3 + 2 * cos(i), 7, "#bcddfa");
        oval(c, tail + 2 + f, y(tail) + 8 * i - 1.5, 6 + cos(i), 6, "#fffcf4");
      }
      layer(c, x, y(x), Math.atan(slope), 1, 1);
      path(
        c,
        "#ff7e60",
        midnight,
        2.2,
        [-4, -2],
        [-12, -17],
        [-6, -17],
        [7, -4],
      );
      path(
        c,
        "#edfaff",
        midnight,
        2.2,
        [-17, -2],
        [-21, -10],
        [-15, -10],
        [-9, -5],
        [1, -6, 12, -11, 17, -2],
        [24, 7, 2, 8, -17, 3],
      );
      path(
        c,
        "#73c9ed",
        null,
        0,
        [-15, 1],
        [1, 5, 12, 0, 16, 0],
        [13, 7, 0, 6, -15, 2],
      );
      oval(c, 7, -3, 3.6, 3.2, "#388dcb", midnight, 1.7);
      path(c, "#ff615b", midnight, 2.2, [-8, 1], [5, 1], [-8, 15], [-14, 15]);
      stroke(c, "#ffe199", 2.4, [-9, 10], [-6, 10]);
      const p = sin(54 * t);
      stroke(c, "#d3f5ff", 3.5, [19, -1 - 10 * p], [19, -1 + 10 * p]);
      oval(c, 18.5, -1, 3.2, 3.5, honey, midnight, 1.7);
      c.restore();
    },
  ],
  swim: [
    ({ c, t, ink }) => {
      const a = t * tau * 2.7;
      const kick = sin(a);
      const drift = 11 - 22 * ease(t, 0.04, 0.95);
      ink({ y: 0.028 * kick, rotate: 0.019 * cos(a) });
      oval(c, 0, 16, 51, 8.4, "#3376bf");
      for (let i = 0; i < 5; i++) {
        const u = (i * 0.33 + 2.7 * t) % 1;
        const s = i % 2 ? -1 : 1;
        oval(
          c,
          (30 + 21 * u) * s,
          11 - sin(PI * u) * (i % 2 ? 15 : 23),
          2.7 * sin(PI * u),
          4 * sin(PI * u),
          "#76edff",
          null,
          0,
          u * s,
        );
      }
      layer(c, drift, 3 + kick * 2, -0.05 + 0.046 * cos(a), 1, 1);
      for (const s of [-1, 1]) {
        layer(c, 22 + 4 * s, 7, 0.48 * s * kick - 0.34, 1, 1);
        oval(c, 6, 0, 9, 5.4, "#8f4b3b", midnight, 2.5);
        stroke(c, "#ffc284", 2.5, [10, -2], [12, -0.7]);
        c.restore();
      }
      oval(c, 4, 7, 25, 12, "#ac593c", midnight, 2.5);
      oval(c, 7, 4, 18, 8.2, "#ffd591");
      layer(c, -21, -3, -0.12 + 0.1 * cos(a), 1, 1);
      for (const s of [-1, 1]) {
        oval(c, 12 * s, -9, 5.5, 5.2, "#955041", midnight, 2.4);
        oval(c, 12 * s, -9, 2.6, 2.7, "#ffac7f");
      }
      oval(c, 0, 0, 17.5, 15, "#c57642", midnight, 2.6);
      oval(c, -0.3, 4.6, 14.6, 9.4, "#ffe1ad");
      for (const s of [-1, 1]) {
        const x = s * 7;
        stroke(c, midnight, 2.1, [x - 2, -2], [x, -5, x + 2, -2]);
        oval(c, x * 1.4, 3, 2.5, 1.8, "#f28576");
        stroke(c, "#74413d", 1.6, [0, 4], [s * 2, 8, s * 4, 5]);
      }
      oval(c, 0, 2.2, 3.7, 2.5, midnight);
      c.restore();
      layer(c, 8, 2, 0.14 * sin(a), 1, 1);
      path(
        c,
        "#ff8592",
        "#7f354a",
        2,
        [-3, 2],
        [-11, -6, -8, -11, -4, -9],
        [-2, -15, 3, -14, 4, -9],
        [10, -11, 12, -6, 3, 2],
      );
      for (const s of [-1, 1]) stroke(c, "#ffd6bd", 1.8, [s, 0], [3.8 * s, -7]);
      c.restore();
      oval(c, 1, 5, 7, 4.4, "#aa603e", midnight, 2, -0.72);
      layer(c, 16, 6, -0.45 + kick * 0.65, 1, 1);
      oval(c, 1, 2, 5, 9, "#c97448", midnight, 2.2);
      c.restore();
      c.restore();
      path(
        c,
        "#45cde4",
        null,
        0,
        [-52, 14],
        [-37, 9 + kick * 4, -21, 16],
        [-8, 20, 6, 14],
        [21, 9, 32, 14 + kick * 3],
        [42, 19, 52, 12],
        [49, 27, 2, 24],
        [-36, 27, -52, 14],
      );
      stroke(c, "#d8fffc", 2.8, [-47, 14], [-35, 10 + kick * 3, -24, 15]);
      stroke(c, "#d8fffc", 2.8, [0, 16], [15, 9, 29, 14]);
      stroke(c, "#84e9ff", 2.7, [-20 + 5 * kick, 26], [-6 + 5 * kick, 26]);
    },
  ],
  cherry: [
    ({ c, t, ink }) => {
      const drop = ease(t, 0.05, 0.32);
      const press =
        bump(t, 0.28, 0.35, 0.47) + 0.34 * bump(t, 0.52, 0.58, 0.68);
      const rebound = bump(t, 0.36, 0.46, 0.57);
      const lean = 0.14 * (1 - drop) + 0.14 * press - 0.02 * rebound;
      ink({ y: 0.042 * press, scaleY: 1 - 0.047 * press });
      oval(c, 0, 24, 35, 3.6, "#80cddc", midnight, 2);
      layer(c, 0, 23, 0, 1 + press * 0.08, 1 - press * 0.2);
      rect(c, -24, -18, 48, 18, 4, "#f2aa57", "#74334a", 2.3);
      rect(c, -23, -11, 46, 6, 1, "#d93758");
      stroke(c, "#ffeebd", 2.4, [-22, -9], [22, -9]);
      path(
        c,
        "#fff7dc",
        "#9b4452",
        2.1,
        [-26, -16],
        [-26, -25, -11, -19, -9, -26],
        [3, -23, 12, -29, 18, -21],
        [31, -22, 27, -10, 21, -11],
        [15, -12, 15, -17, 11, -15],
        [7, -14, 10, -6, 3, -7],
        [-2, -7, 2, -16, -6, -15],
        [-13, -12, -16, -11, -18, -16],
        [-22, -12, -26, -12, -26, -16],
      );
      stroke(c, "#ffcfb7", 2.2, [-12, -18], [-9, -21, -4, -19]);
      c.restore();
      const x = -13 + 13 * drop + 2 * rebound;
      const y = -15 + 8 * drop + 3 * press - 2.8 * rebound;
      const size = 0.65 + 0.35 * drop;
      layer(c, x, y, lean, size + 0.12 * press, size - 0.15 * press);
      const sway = 3 * rebound - 5 * press + 1.3 * sin(13 * t);
      layer(c, 0, -1, 0, 1, 0.84);
      stroke(c, "#4c4333", 4.6, [1, -7], [2, -15, 10 + sway, -17]);
      stroke(c, "#88bc52", 2.1, [1, -7], [2, -15, 10 + sway, -17]);
      path(
        c,
        "#75db68",
        "#366a47",
        1.8,
        [6 + sway, -14],
        [15 + sway, -24, 26 + sway, -16],
        [19 + sway, -7, 10 + sway, -9, 6 + sway, -14],
      );
      stroke(
        c,
        "#d8ff98",
        1.8,
        [10 + sway, -14],
        [16 + sway, -16, 20 + sway, -15],
      );
      c.restore();
      path(
        c,
        "#cb1046",
        "#741c43",
        2.6,
        [0, -8],
        [-19, -18, -21, 13, -1, 14],
        [14, 16, 23, -16, 0, -8],
      );
      path(
        c,
        "#ff4054",
        null,
        0,
        [0, -7],
        [-16, -15, -19, 10, -2, 10],
        [10, 11, 18, -13, 0, -7],
      );
      oval(c, -7, -2, 2.4, 4.3, "#fff8e2", null, 0, 0.55);
      oval(c, -9, 4, 1.5, 1.5, "#ffbfa6");
      stroke(c, "#9e1436", 1.9, [-3, -8], [0, -5, 4, -8]);
      c.restore();
      for (let i = 0; i < 6; i++) {
        const q = ease(t, 0.3 + 0.025 * (i % 3), 0.76 + 0.02 * (i % 3));
        if (!q || q === 1) continue;
        const s = i % 2 ? 1 : -1,
          r = sin(PI * q);
        oval(
          c,
          s * (15 + q * (18 + i * 3)),
          6 + q * 11 - (12 + i * 2.7) * r,
          2.5 * r,
          4.5 * r,
          i % 3 === 2 ? "#ff6377" : cream,
          null,
          0,
          s * (1 - q),
        );
      }
    },
  ],
  key: [
    ({ c, t }) => {
      const x = -19 + 18 * ease(t, 0, 0.31) + 18 * ease(t, 0.73, 1);
      const lift = sin(10 * PI * t);
      const bank = bump(t, 0.62, 0.77, 0.94);
      const y = 2 + 1.9 * lift - 4 * bank;
      const a = -0.18 + 0.09 * cos(4 * PI * t) - 0.16 * bank;
      for (let i = 0; i < 3; i++) {
        const p = (2.8 * t + 0.3 * i) % 1;
        glint(
          c,
          x - 23 - 19 * p,
          y + 6 + 13 * sin(PI * p) - 7 * i,
          5 * sin(PI * p),
          i % 2 ? "#ffd983" : "#cdefff",
        );
      }
      layer(c, x, y, a, 1, 1);
      for (const s of [-1, 1]) {
        layer(
          c,
          -9,
          -3,
          s * (0.015 + 0.18 * lift),
          s * (s === 1 ? 0.94 : 1),
          0.84 + 0.2 * lift,
        );
        path(
          c,
          s === 1 ? "#a0c7fa" : "#ecfcff",
          "#485386",
          2.2,
          [0, -3],
          [9, -11, 13, -11, 22, -23],
          [26, -17, 23, -13, 20, -11],
          [29, -15, 25, -4, 17, -4],
          [25, -5, 20, 4, 5, 3],
          [1, 3, 0, -3],
        );
        stroke(c, "#79c7ed", 2.5, [6, -2], [14, -3, 19, -10]);
        c.restore();
      }
      path(
        c,
        "#94bdec",
        midnight,
        2.5,
        [-11, -4],
        [32, -4],
        [32, 12],
        [25, 12],
        [25, 6],
        [20, 6],
        [20, 10],
        [14, 10],
        [14, 4],
        [-11, 4],
      );
      stroke(c, "#f4fffe", 3, [-2, -1], [29, -1]);
      rect(c, 1, -6, 6, 12, 1.8, honey, midnight, 2);
      oval(c, -13, 0, 14, 14, "#88b7e5", midnight, 2.6);
      oval(c, -13, -1, 12, 11, "#d9fcff");
      oval(c, -13, 0, 8.8, 8.8, "#6f4169", midnight, 1.7);
      path(c, "#fb628d", null, 0, [-21, -1], [-13, -8], [-5, -1], [-13, 7]);
      path(c, "#ffb5b8", null, 0, [-21, -1], [-13, -8], [-13, -1]);
      stroke(c, "#fff5d2", 2.3, [-17, -2], [-14, -5]);
      c.restore();
      glint(c, x + 28, y - 11 - 2 * bank, 7 * bump(t, 0.32, 0.44, 0.59));
    },
  ],
  bridge: [
    ({ c, t, glyph, count }) => {
      const rise = ease(t, 0.015, 0.28) - ease(t, 0.82, 1);
      const swim = ease(t, 0.08, 0.9);
      const x = -40 + 76 * swim;
      const bob = sin(t * 26);
      for (let i = 0; i < count; i++) {
        const p = (2 * (i + 0.5)) / count - 1;
        glyph(i, { y: -0.062 * rise * (1 - p * p), rotate: 0.044 * p * rise });
      }
      oval(c, 0, 20, 52, 6, "#387eab");
      for (let i = 0; i < 3; i++) {
        const x0 = max(-50, x - 13 - i * 7);
        stroke(
          c,
          "#88e9eb",
          2.2,
          [max(-50, x0 - 6), 17 + 2 * i],
          [x0, 17 + 2 * i],
        );
      }
      layer(c, x, 12 + 1.3 * bob, 0.05 * bob, 1, 1);
      path(
        c,
        "#ffcc41",
        "#69324c",
        2,
        [-13, -3],
        [-10, 0, -3, -4, 1, -1],
        [-1, -13, 14, -12, 11, 0],
        [14, 11, -14, 11, -13, -3],
      );
      path(c, "#ff8246", "#843c38", 1.7, [10, -4], [17, -3], [12, 0], [10, 0]);
      oval(c, 7, -5, 1.5, 1.5, midnight);
      path(
        c,
        "#ff9e25",
        null,
        0,
        [-9, 0],
        [4, -3, 4, 5, -2, 5],
        [-7, 5, -9, 0],
      );
      stroke(c, "#fff7bf", 2, [-7, 1], [-4, 2]);
      c.restore();
      layer(c, 0, 18, 0, 1, 0.76 + 0.24 * rise);
      for (const s of [-1, 1]) {
        rect(c, s * 40 - 9, -9, 18, 13, 2.5, "#757199", midnight, 2.4);
        stroke(c, "#c3b5c6", 2, [s * 40 - 5, -5], [s * 40 + 5, -5]);
      }
      path(
        c,
        "#c93244",
        "#58243d",
        2.5,
        [-49, -6],
        [0, -63, 49, -6],
        [41, 1],
        [0, -51, -41, 1],
      );
      stroke(c, "#ff9265", 3.1, [-47, -7], [0, -60, 47, -7]);
      for (let i = -3; i <= 3; i++) {
        const px = i * 15;
        const h = -32.6 + 24.6 * (px / 46) ** 2;
        stroke(c, "#6b2845", 5.8, [px, h + 1], [px, h - 9]);
        stroke(c, "#ff6948", 3.9, [px, h + 1], [px, h - 9]);
        oval(c, px, h - 10, 3.3, 3.3, "#ffd569", "#69354a", 1.6);
      }
      stroke(c, "#732339", 5.4, [-49, -14], [0, -70, 49, -14]);
      stroke(c, "#fc6840", 3.4, [-49, -14], [0, -70, 49, -14]);
      c.restore();
      for (let i = -2; i <= 2; i++) {
        const dx = i * 19 + 3 * cos(t * 12 + i * 1.9),
          y = 22 + 2 * sin(17 * t + 1.5 * i);
        stroke(
          c,
          i % 2 ? "#54c7dd" : "#a4f8ee",
          2.5,
          [dx - 7, y],
          [dx, y + 1.5, dx + 6, y],
        );
      }
    },
  ],
};

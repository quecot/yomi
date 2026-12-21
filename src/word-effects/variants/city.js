const tau = Math.PI * 2;
const { sin, cos, abs, PI } = Math;
const ease = (t, a, b) => {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
};
const bump = (t, center, width) => 1 - ease(abs(t - center), 0, width);
const night = "#282344",
  cream = "#fff7dd",
  gold = "#ffcf53",
  ice = "#b9f7ff";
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
function path(c, fill, edge, w, start, ...points) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, edge, w);
}
const line = (c, color, w, ...p) => path(c, null, color, w, ...p);
const fill = (c, color, ...p) => path(c, color, null, 0, ...p);
function dot(c, color, x, y, rx, ry = rx, angle = 0, edge, w = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  paint(c, color, edge, w);
}
function box(c, color, x, y, w, h, r = 0, edge, sw = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, color, edge, sw);
}
function place(c, x, y, angle, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function star(c, x, y, size, color, angle = 0) {
  if (size < 0.05) return;
  place(c, x, y, angle, size);
  fill(
    c,
    color,
    [0, -1],
    [0.17, -0.13, 0.8, 0],
    [0.17, 0.13, 0, 1],
    [-0.17, 0.13, -0.8, 0],
    [-0.17, -0.13, 0, -1],
  );
  c.restore();
}

export default {
  city: [
    ({ c, t }) => {
      const pan = 9 * (t - 0.5);
      box(c, "#45345c", -52, 10, 104, 15, 7);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 15 - pan;
        const rise = 0.35 + 0.65 * ease(t, 0.025 * i, 0.2 + 0.025 * i);
        const top = 12 - [25, 36, 29, 38, 26, 33][i];
        place(c, x, 12, 0, 1, rise);
        box(
          c,
          ["#5c5794", "#7267ae", "#5167ac"][i % 3],
          -8,
          top - 12,
          16,
          12 - top,
          2,
        );
        box(c, "#3e3864", -8, top - 12, 4, 24, 1);
        for (let r = top - 8; r < -11; r += 7)
          for (let j = 0; j < 2; j++) {
            const light = cos(i * 11 + j * 17 + r * 2 + t * 4) > -0.52;
            box(
              c,
              light ? (j ? "#ffd783" : "#99eff6") : "#454076",
              -2 + j * 5,
              r,
              3,
              4,
              0.6,
            );
          }
        box(c, "#322854", -8, -12, 16, 13, 1);
        box(c, "#ffd69a", -5, -9, 10, 8, 1);
        line(c, "#96576b", 1.5, [0, -9], [0, -1]);
        for (let j = 0; j < 4; j++)
          box(
            c,
            j % 2 ? cream : i % 2 ? "#fd6483" : "#1cbda7",
            -8 + 4 * j,
            -14,
            4.2,
            6,
            1.5,
          );
        c.restore();
      }
      box(c, "#4d4569", -51, 13, 102, 12, 5);
      for (let i = 0; i < 6; i++) {
        const x = -43 + i * 16 - ((t * 32) % 16);
        if (x > -48)
          fill(c, cream, [x, 20], [x + 8, 20], [x + 5, 24], [x - 3, 24]);
      }
      const x = -31 + 62 * ease(t, 0.025, 0.975);
      dot(c, night, x, 20, 22, 3);
      place(c, x, 11 - abs(sin(6 * PI * t)) * 1.8, 0.036 * sin(tau * t * 6));
      box(c, "#fff7a1", -7, -17, 9, 5, 1.5, night, 1.8);
      path(
        c,
        gold,
        night,
        2.2,
        [-21, 5],
        [-21, -2, -19, -5, -15, -5],
        [-10, -14],
        [-1, -15, 6, -14, 11, -6],
        [20, -5, 22, -1, 21, 5],
        [18, 7],
        [-18, 7],
      );
      fill(c, "#346789", [-12, -5], [-8, -12], [-4, -12], [-4, -5]);
      fill(c, "#47a7c8", [-1, -12], [5, -12, 8, -5], [-1, -5]);
      line(c, ice, 1.6, [1, -11], [4, -8]);
      box(c, "#ed8d35", -19, 2, 38, 4, 1);
      for (let i = 0; i < 4; i++) box(c, night, -10 + 5 * i, -2, 2.8, 2.8, 0.4);
      dot(c, cream, 18, -0.8, 3, 2);
      for (const k of [-12, 12]) {
        dot(c, night, k, 6, 5.4);
        dot(c, "#dcecf6", k, 6, 2.5);
        dot(c, "#7c7bb1", k + cos(24 * t), 6 + sin(24 * t), 1.1);
      }
      c.restore();
    },

    ({ c, t }) => {
      const spin = 0.18 * (0.5 - t);
      place(c, 0, 51.25, 0, 0.965, 0.804);
      for (let i = -3; i <= 3; i++) {
        const clock = i === 0,
          h = clock ? 27 : [0, 19, 24, 16][abs(i)];
        const top = -46 - h,
          amt = 0.2 + 0.8 * ease(t, 0.04 * abs(i), 0.22 + 0.04 * abs(i));
        place(c, 0, 0, i * 0.25 + spin);
        c.translate(0, -46);
        c.scale(1, amt);
        c.translate(0, 46);
        box(
          c,
          clock ? "#f19452" : ["#62d3c4", "#ffbd68", "#ffa6aa"][abs(i) % 3],
          -7,
          top,
          14,
          h + 1,
          1,
          night,
          1.8,
        );
        fill(c, "#68345f55", [3, top], [6, top], [6, -45], [3, -45]);
        path(
          c,
          clock ? "#46c4bc" : "#db4760",
          night,
          1.8,
          [-9, top + 1],
          [0, top - (clock ? 9 : 6)],
          [9, top + 1],
        );
        if (clock) {
          dot(c, cream, 0, top + 8, 5.6, 5.6, 0, night, 1.4);
          line(
            c,
            night,
            1.6,
            [0, top + 4],
            [0, top + 8],
            [3 * cos(t * 4), top + 8 + 3 * sin(t * 4)],
          );
          dot(c, gold, 0, top - 9, 2.1);
        } else {
          for (let y = top + 4; y < -54; y += 7)
            for (const x of [-4.5, 1.3]) box(c, "#365280", x, y, 3.2, 4.4, 1);
        }
        box(c, night, -2.4, -53, 4.8, 9, 2.2);
        c.restore();
      }
      c.beginPath();
      c.arc(0, 0, 47, PI * 1.188, PI * 1.812);
      c.quadraticCurveTo(0, -24, -39, -26.2);
      c.closePath();
      paint(c, "#47c7bd", night, 2);
      line(c, "#aef298", 4, [-21, -39], [-6, -44, 8, -42]);
      c.restore();
      const x = -40 + 80 * (t + 0.2 * sin(PI * t)),
        y = -12 - 13 * cos((PI * x) / 94) ** 2;
      place(c, x, y, -0.32 * cos(PI * t), 0.91);
      line(c, "#8adef8", 2, [-19, 2], [-11, 2]);
      path(
        c,
        cream,
        "#395178",
        1.6,
        [-10, 1],
        [-13, -5],
        [-9, -5],
        [-5, -1],
        [7, -2],
        [15, 2, 6, 3],
        [-5, 3],
      );
      fill(c, "#49a8e7", [1, 0], [6, 0], [-1, 7], [-5, 7]);
      c.restore();
    },
  ],

  dog: [
    ({ c, t }) => {
      const turn = ease(t, 0.12, 0.33) - 1.6 * ease(t, 0.62, 0.86);
      const blink = bump(t, 0.56, 0.055),
        wag = sin(t * 8 * PI);
      const wave = ease(t, 0.19, 0.42) - ease(t, 0.76, 0.94);
      const cocoa = "#53313a",
        tan = "#dd7845";
      dot(c, "#633a554c", 1, 24, 33, 3);
      box(c, "#f45d68", -17, 12, 34, 12, 5, cocoa, 2.2);
      dot(c, gold, 2, 22, 5.6, 5.6, 0, cocoa, 1.7);
      dot(c, cream, 1, 20, 1.5);
      place(c, -2, -4 + 1.45 * wag, -0.18 * turn + 0.04 * wag);
      for (const k of [-1, 1]) {
        place(c, k * 16, -11, k * (-0.16 - 0.22 * wag), k, 1);
        path(
          c,
          "#8e493a",
          cocoa,
          2.4,
          [-5, -3],
          [4, -12, 16, -5, 17, 6],
          [19, 18, 10, 26, 4, 16],
          [-3, 7, -5, -3],
        );
        line(c, tan, 3, [8, -2], [13, 0, 13, 6]);
        c.restore();
      }
      path(
        c,
        cream,
        cocoa,
        2.5,
        [-20, -6],
        [-19, -21, -5, -21, 0, -20],
        [17, -21, 21, -12, 21, -2],
        [27, 14, 13, 21, 0, 20],
        [-16, 21, -27, 13, -20, -6],
      );
      fill(
        c,
        tan,
        [-19, -6],
        [-18, -17, -11, -19, -2, -19],
        [-6, -11, -2, 2, -12, 5],
        [-19, 7, -21, 1, -19, -6],
      );
      for (const k of [-1, 1]) {
        dot(c, "#ffad9d", k * 15, 7, 4, 2.4);
        dot(c, "#281d31", k * 10, -2, 3, 3.9 - 3.1 * blink);
        if (blink < 0.55) dot(c, "#ffffff", k * 10 - 0.8, -3.4, 1.1);
      }
      const tip = 16 + 2 * wag;
      path(c, "#ff7380", cocoa, 1.8, [-5, 9], [-5, tip + 5, 5, tip + 5, 5, 9]);
      line(c, "#c8465f", 1.4, [0, 11], [0, tip - 1]);
      for (const k of [-1, 1])
        line(c, cocoa, 2, [0, 6], [k, 12, k * 6, 12, k * 8, 9]);
      path(
        c,
        cocoa,
        null,
        0,
        [-5, 4],
        [-6, 0, 6, 0, 5, 4],
        [3, 9, -3, 9, -5, 4],
      );
      dot(c, "#ffcfbb", -2, 3, 1.7, 1);
      c.restore();
      place(
        c,
        25 + wave * (7 + 3 * wag),
        21 - 18 * wave,
        0.26 * wag * wave,
        0.6 + 0.4 * wave,
      );
      path(
        c,
        cream,
        cocoa,
        2.2,
        [-9, 4],
        [-16, -2, -11, -11, -6, -8],
        [-5, -17, 5, -17, 6, -8],
        [13, -11, 15, 0, 9, 4],
        [11, 14, -11, 14, -9, 4],
      );
      dot(c, "#f38987", 0, 4, 5.4, 4);
      for (const k of [-1, 0, 1])
        dot(c, "#f38987", 7 * k, k === 0 ? -8 : -4, 2.5, 3);
      c.restore();
    },
  ],

  festival: [
    ({ c, t, ink }) => {
      const phase = 7 * PI * t,
        lift = ease(t, 0, 0.18),
        down = 0.5 + 0.5 * cos(phase * 2);
      const scarlet = "#ee4352",
        wood = "#692740";
      ink?.({ y: 0.028 * down, scaleY: 1 - 0.035 * down });
      place(
        c,
        3 * sin(phase),
        3 * down + 4 * (1 - lift),
        0.067 * sin(phase),
        0.88 + 0.12 * lift,
        0.77 + 0.23 * lift,
      );
      box(c, wood, -44, 12, 88, 7, 3, night, 2);
      box(c, "#db7750", -42, 13, 84, 2, 1);
      for (const s of [-1, 1]) {
        box(c, gold, s * 38 - 2, 12, 4, 7, 1.4);
        box(c, scarlet, s * 25 - 3, 11, 6, 10, 2, wood, 1.5);
      }
      box(c, "#38345f", -20, -9, 40, 23, 2, wood, 2);
      for (const x of [-18, -10, 10, 18])
        box(c, scarlet, x - 2.6, -8, 5.2, 21, 1, wood, 1.3);
      box(c, gold, -24, 8, 48, 5, 1, wood, 2);
      for (const s of [-1, 1]) {
        line(c, cream, 2.3, [s * 21, -9], [s * 10, 6, 0, -6]);
        place(c, s * 28, -7, 0.23 * sin(phase - 1.3) + 0.08 * s);
        line(c, gold, 2, [0, 0], [0, 8]);
        dot(c, cream, 0, 6, 3, 3, 0, wood, 1.5);
        path(c, scarlet, wood, 1.5, [-2, 8], [2, 8], [5, 17], [-5, 17]);
        line(c, "#ffac75", 1.5, [-1, 10], [-2, 15]);
        c.restore();
      }
      path(
        c,
        "#314a69",
        wood,
        2.4,
        [-32, -14],
        [-23, -8, -11, -20, 0, -20],
        [11, -20, 23, -8, 32, -14],
        [29, -3, 16, -4, 0, -9],
        [-16, -4, -29, -3, -32, -14],
      );
      line(
        c,
        gold,
        3,
        [-31, -13],
        [-18, -9, -11, -18, 0, -18],
        [11, -18, 18, -9, 31, -13],
      );
      line(c, scarlet, 3, [-22, -5], [0, -11, 22, -5]);
      dot(c, gold, 0, 1, 6.5, 6.5, 0, wood, 2);
      dot(c, scarlet, 0, 1, 3);
      fill(
        c,
        gold,
        [-2, -18],
        [-10, -20, -11, -26],
        [-3, -24],
        [-2, -28, 3, -28],
        [4, -26],
        [9, -25],
        [4, -23],
        [2, -18],
      );
      dot(c, cream, 0, -24, 1.3);
      c.restore();
      for (let i = 0; i < 12; i++) {
        const a = (t * 1.31 + 0.27 * i) % 1;
        const s = i % 2 ? 1 : -1;
        place(
          c,
          s * (33 + (i % 4) * 5 + 4 * sin(7 * a + i)),
          a * 50 - 25,
          a * 9 + i,
          0.5 + 0.5 * abs(cos(7 * a + i)),
          1,
        );
        c.globalAlpha *= sin(PI * a);
        box(c, [gold, ice, "#ff95bb"][i % 3], -2, -3, 4, 6, 1);
        c.restore();
      }
    },
  ],

  guitar: [
    ({ c, t, ink }) => {
      const kick =
        bump(t, 0.22, 0.095) + bump(t, 0.47, 0.1) + bump(t, 0.7, 0.115);
      const ring = kick * sin(96 * t);
      const angle = -0.21 - 0.105 * kick + 0.085 * cos(9 * t);
      const body = "#e93760",
        edge = "#561e46";
      ink?.({ rotate: -0.024 * kick, scaleX: 1 + 0.023 * kick });
      const px = -21 * cos(angle) - 6 * sin(angle),
        py = -21 * sin(angle) + 6 * cos(angle);
      line(
        c,
        night,
        4,
        [px, py],
        [-21, 33, -46, 22, -43, 14],
        [-41, 6, -32, 13, -38, 19],
        [-41, 23, -52, 23, -58, 18 + 4 * sin(12 * t)],
      );
      line(
        c,
        "#89dae5",
        1.5,
        [px, py],
        [-21, 33, -46, 22, -43, 14],
        [-41, 6, -32, 13, -38, 19],
        [-41, 23, -52, 23, -58, 18 + 4 * sin(12 * t)],
      );
      place(c, 0, -1.5, angle, 0.92);
      path(
        c,
        body,
        edge,
        2.7,
        [-45, -17],
        [-41, -21, -9, -12, 0, -5],
        [0, 6],
        [-10, 12, -42, 21, -45, 17],
        [-28, 0],
      );
      line(c, "#ff97a0", 2.6, [-40, -16], [-24, -14, -11, -9]);
      fill(c, "#9b184a", [-40, 16], [-7, 4], [-9, 9]);
      path(
        c,
        cream,
        edge,
        1.6,
        [-31, -11],
        [-3, -5],
        [-3, 5],
        [-30, 11],
        [-22, 0],
      );
      box(c, "#614165", -7, -4, 45, 8, 1.5, night, 2);
      for (let f = 0; f < 7; f++) {
        const x = -2 + f * 3.2 + f * f * 0.4;
        line(c, "#cba7bc", 1.2, [x, -3.7], [x, 3.7]);
      }
      for (const x of [-20, -11]) box(c, night, x - 2, -6, 4, 12, 1.4);
      for (let i = -1; i < 2; i++) {
        const y = i * 2;
        line(c, ice, 1, [-24, y], [-15, y + 3 * ring, -7, y], [36, y]);
      }
      path(c, body, edge, 2, [35, -4], [39, -6], [54, -6], [47, 1], [35, 4]);
      for (let i = 0; i < 3; i++) {
        box(c, ice, 38 + 5 * i, -10, 3.7, 5, 1.5, night, 1.2);
        dot(c, cream, 39 + 5 * i, -3, 1.4);
      }
      dot(c, gold, -26, 12, 2.2, 2.2, 0, edge, 1);
      c.restore();
      for (const s of [-1, 1]) {
        const v = 0.6 + 0.45 * kick;
        place(c, s * 20, -s * 19, s * 0.28 - 0.5, v, s * v);
        path(
          c,
          gold,
          "#a94740",
          1.5,
          [-6, 5],
          [0, -8],
          [2, -1],
          [9, -5],
          [1, 9],
          [0, 2],
        );
        c.restore();
        line(
          c,
          cream,
          2.7,
          [s * 33, -s * (14 + 4 * kick)],
          [s * (39 + 3 * kick), -s * (19 + 4 * kick)],
        );
      }
    },
  ],

  cloud: [
    ({ c, t, ink }) => {
      const flash = bump(t, 0.45, 0.105) + bump(t, 0.68, 0.077);
      const rumble = ease(t, 0.07, 0.33) - ease(t, 0.72, 0.85);
      const bolt = ease(t, 0.31, 0.42) - ease(t, 0.77, 0.89);
      ink?.({
        x: 0.027 * flash * sin(t * 158),
        y: 0.02 * flash * cos(t * 146),
      });
      place(
        c,
        2.2 * sin(t * 117) * rumble,
        -6 + 1.5 * cos(t * 12) - flash * 0.8,
        0.036 * rumble * sin(t * 55),
        0.9 + 0.1 * rumble,
        1,
      );
      path(
        c,
        "#7276c9",
        "#302c66",
        2.5,
        [-26, 13],
        [-43, 12, -43, -9, -25, -9],
        [-20, -22, -7, -21, 1, -16],
        [12, -25, 28, -16, 27, -6],
        [43, -7, 45, 14, 28, 14],
      );
      fill(
        c,
        "#49488e",
        [-36, 4],
        [-28, 11, -21, 6, -19, 5],
        [-8, 12, 4, 10, 8, 7],
        [24, 10, 29, 7, 37, 3],
        [36, 13, 29, 13, 24, 13],
        [-25, 12],
        [-34, 12, -36, 4],
      );
      line(c, "#abaef4", 3.3, [-24, -6], [-20, -16, -10, -16, -7, -14]);
      line(c, "#abaef4", 2.7, [8, -14], [15, -17, 20, -11]);
      for (const s of [-1, 1]) {
        dot(c, night, s * 10, 1, 2.6, 3.4);
        line(c, night, 3, [s * 5, -0.2], [s * 15, -4.8 - 2 * rumble]);
        dot(c, "#fe96a3", s * 18, 4, 3.8, 1.9);
      }
      line(c, night, 2.2, [-4, 6], [0, 2, 4, 6]);
      c.restore();
      for (let i = 0; i < 6; i++) {
        const a = (t * 3.7 + 0.38 * i) % 1,
          x = (i % 2 ? -1 : 1) * (17 + 8 * Math.floor(i / 2));
        const y = 8 + 15 * a;
        c.save();
        c.globalAlpha *= sin(PI * a);
        line(c, "#5adaff", 3.4, [x + 2 - 6 * a, y], [x - 1 - 6 * a, y + 5]);
        c.restore();
      }
      if (bolt > 0.001) {
        place(c, 0, 4, 0, 0.82 + 0.18 * flash, 0.94 * bolt);
        path(
          c,
          gold,
          "#a34643",
          2.3,
          [-2, -2],
          [10, -2],
          [3, 7],
          [11, 7],
          [-7, 24],
          [-3, 12],
          [-10, 12],
        );
        c.globalAlpha *= flash;
        fill(
          c,
          cream,
          [0, 0],
          [6, 0],
          [-1, 9],
          [6, 9],
          [-3, 17],
          [-1, 10],
          [-6, 10],
        );
        for (const s of [-1, 1]) {
          line(c, cream, 2.3, [14 * s, 9], [21 * s, 6]);
          line(c, gold, 2.3, [13 * s, 14], [18 * s, 18]);
        }
        c.restore();
      }
    },

    ({ c, t }) => {
      const swing = sin(8 * t - 1),
        bob = 1.65 * cos(10 * t);
      place(c, 6 * swing, bob, 0.052 * swing);
      for (let j = -1; j < 2; j++) {
        const len = j === 0 ? 18 : 12;
        place(c, j * 22, 2, 0.36 * sin(t * 9 + j * 0.9));
        line(c, "#e7b1da", 1.7, [0, 0], [0, len]);
        dot(c, cream, 0, len * 0.5, 1.6);
        place(c, 0, len, -0.3 * swing, 1.05);
        const tips = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 3.7 : 7;
          tips.push([r * sin((i * PI) / 5), -r * cos((i * PI) / 5)]);
        }
        path(c, gold, "#a65358", 1.4, ...tips);
        dot(c, cream, -1, -1.5, 1.5);
        c.restore();
        c.restore();
      }
      path(
        c,
        "#ffdfeb",
        "#714372",
        2.2,
        [-28, 5],
        [-45, 4, -41, -15, -27, -13],
        [-24, -25, -10, -24, -5, -18],
        [4, -30, 24, -24, 24, -12],
        [40, -15, 47, 4, 29, 5],
      );
      fill(
        c,
        "#e9add8",
        [-37, -3],
        [-33, 1, -24, -1, -21, -2],
        [-11, 6, 7, 4, 13, -2],
        [18, 2, 34, 1, 38, -5],
        [37, 1, 35, 4, 29, 4],
        [-28, 4],
        [-32, 4, -36, 1, -37, -3],
      );
      line(c, cream, 3.2, [-23, -13], [-20, -20, -14, -19, -11, -17]);
      line(c, cream, 3.2, [3, -18], [12, -23, 18, -17]);
      for (const s of [-1, 1]) {
        line(c, "#4d3252", 2.3, [s * 6, -10], [s * 10, -4, s * 15, -10]);
        line(c, "#4d3252", 1.8, [s * 14, -8], [s * 17, -8]);
        dot(c, "#ff95a9", s * 19, -5, 4, 2.2);
      }
      dot(c, "#944361", 0, -4.2, 2.2, 1.1 + 1.4 * (0.5 + 0.5 * cos(15 * t)));
      c.restore();
      star(c, 42 + 5 * swing, -17, 3 + 3.2 * bump(t, 0.52, 0.19), cream, 0.25);
      star(c, -45 + 6 * swing, 9, 3 + 2.5 * bump(t, 0.31, 0.2), ice, -0.23);
    },

    ({ c, t }) => {
      const cover = ease(t, 0.05, 0.55) - 0.84 * ease(t, 0.66, 0.97);
      const x = -21 + 24 * cover,
        sunX = 27 + 4 * sin(7 * t),
        sunY = -7 + 2 * cover;
      place(c, sunX, sunY, 0.9 * t);
      for (let i = 0; i < 10; i++) {
        c.rotate(tau * 0.1);
        line(c, gold, 3.5, [0, 17], [0, 21]);
      }
      dot(c, gold, 0, 0, 14, 14, 0, "#cf633b", 2);
      line(c, cream, 3, [-10, -5], [-7, -11, -2, -10]);
      c.restore();
      place(
        c,
        x,
        7 - 6 * cover + 1.7 * cos(12 * t),
        -0.025 * sin(9 * t),
        0.9 + 0.12 * cover,
      );
      path(
        c,
        "#e7f7ff",
        "#3a6493",
        2.4,
        [-27, 16],
        [-46, 14, -45, -8, -29, -9],
        [-28, -20, -14, -23, -8, -16],
        [-2, -32, 22, -28, 23, -8],
        [40, -12, 49, 12, 29, 16],
        [15, 19, -14, 19, -27, 16],
      );
      fill(
        c,
        "#94d1f7",
        [-39, 3],
        [-33, 9, -27, 9, -19, 5],
        [-14, 11, -1, 12, 7, 6],
        [19, 12, 33, 7, 39, 1],
        [41, 12, 29, 15, 25, 15],
        [12, 18, -18, 18, -26, 15],
        [-33, 15, -38, 10, -39, 3],
      );
      line(c, "#b1d6f3", 2.6, [-28, -7], [-23, -8, -18, -5, -19, -1]);
      line(c, "#b1d6f3", 2.6, [23, -8], [19, -7, 16, -4, 16, -1]);
      line(c, "#ffffff", 4, [-4, -15], [2, -24, 12, -21, 16, -15]);
      c.restore();
    },
  ],

  run: [
    ({ c, t, ink }) => {
      const phase = (t - 0.48) * tau * 3.1,
        lift = 0.5 + 0.5 * cos(phase);
      const roll = 0.19 * sin(phase);
      const x = -14 + 30 * t - 4 * sin(phase);
      const edge = "#602642";
      ink?.({ y: -0.035 * lift, scaleX: 1 + 0.024 * (1 - lift) });
      dot(c, "#4a356c85", x + 1, 24, 31 - 8 * lift, 3);
      for (let j = 0; j < 4; j++) {
        const v = (t * 4 + j * 0.28) % 1,
          y = 23 - j * 8;
        const p = -20 - 24 * v;
        line(c, j % 2 ? gold : ice, 2.8, [p, y], [p - 14 * sin(PI * v), y]);
      }
      place(c, x, 9 - 12 * lift, roll);
      path(
        c,
        "#f34956",
        edge,
        2.4,
        [-24, 6],
        [-23, -10, -20, -13, -16, -13],
        [-12, -8, -6, -8, -4, -13],
        [1, -14],
        [12, -4, 21, -4],
        [37, -3, 33, 8, 27, 11],
        [-18, 13],
        [-23, 11, -24, 6],
      );
      fill(c, "#b52858", [-22, 4], [-19, -8], [-14, 1], [-2, 7], [-22, 7]);
      path(
        c,
        cream,
        edge,
        2,
        [-24, 4],
        [-3, 8, 26, 7, 32, 1],
        [35, 7, 30, 13, 20, 13],
        [-21, 13],
        [-26, 11, -24, 4],
      );
      line(c, "#e59f79", 1.9, [-17, 9], [-5, 10], [14, 10]);
      for (let i = 0; i < 3; i++)
        line(
          c,
          cream,
          2.4,
          [1 + 5 * i, -12 + 2.7 * i],
          [-2 + 5 * i, -7 + 2.5 * i],
        );
      line(c, "#ff9a78", 2, [19, -1], [25, -1, 27, 1]);
      place(c, -10, 1, 0.46 * lift - 0.2 + 0.12 * sin(phase - 1), 0.95, 0.9);
      path(
        c,
        ice,
        "#395389",
        2,
        [-1, 0],
        [-11, 8, -24, 3, -26, -2],
        [-22, -2],
        [-30, -6, -33, -11, -32, -14],
        [-26, -12],
        [-33, -19, -28, -21],
        [-21, -18, -6, -20, 0, -8],
        [2, -4, 1, -2, -1, 0],
      );
      fill(
        c,
        "#ffffff",
        [-27, -18],
        [-23, -15, -6, -19, -3, -6],
        [-12, -10, -23, -9, -27, -18],
      );
      line(c, "#66a8de", 2, [-21, -9], [-14, -5, -9, -6]);
      line(c, "#66a8de", 2, [-20, -2], [-14, 0, -10, -1]);
      c.restore();
      dot(c, gold, -7, -2, 5, 5, 0, edge, 1.8);
      dot(c, cream, -8, -3, 1.8);
      c.restore();
    },

    ({ c, t }) => {
      const phase = (t - 0.48) * tau * 4.35;
      const stride = cos(phase),
        bounce = 3 * stride * stride;
      const x = -23 + 50 * ease(t, 0.03, 0.99),
        tear = ease(t, 0.43, 0.63);
      const skin = "#ffb480",
        suit = "#10c2b7",
        deep = "#35406e";
      dot(c, "#63538673", x, 24, 20 - bounce * 1.3, 2.7);
      for (const s of [-1, 1]) {
        line(c, deep, 4, [s * 44, 22], [s * 44, -11]);
        dot(c, gold, s * 44, -12, 3.7, 3.7, 0, night, 1.6);
        line(c, ice, 2, [s * 43, -8], [s * 43, 15]);
        line(c, deep, 4, [s * 49, 23], [s * 39, 23]);
      }
      function tape(s) {
        const slack = 6 * sin(t * 17 + s) * tear;
        const contact = ease(t, 0.28, 0.43);
        const tipX =
          (x + 5) * contact * (1 - tear) + s * (28 + 3 * sin(19 * t)) * tear;
        const tipY = -4 + 7 * contact + tear * (12 * s + slack);
        const middle = (s * 44 + tipX) * 0.5;
        const points = [
          [s * 44, -4],
          [middle, -7 + slack, tipX, tipY],
        ];
        line(c, "#922649", 7, ...points);
        line(c, "#ff4b62", 5, ...points);
        line(
          c,
          cream,
          1.5,
          [s * 44, -5.5],
          [middle, -8.5 + slack, tipX, tipY - 1.5],
        );
        if (tear > 0.05)
          fill(
            c,
            "#ff6870",
            [tipX, tipY - 3],
            [tipX - 7 * s, tipY - 4],
            [tipX - 3 * s, tipY],
            [tipX - 7 * s, tipY + 3],
            [tipX, tipY + 3],
          );
      }
      if (t > 0.46) {
        tape(1);
        tape(-1);
      }
      place(c, x, 5 - bounce, 0);
      for (const s of [-1, 1]) {
        const reach = s * stride,
          flex = sin(phase) * s;
        const kneeX = 3 + 8 * reach,
          kneeY = 8 - 5 * reach;
        const footX = 16 * reach - 4;
        const footY = 17 + 2 * reach - 5 * Math.max(0, flex);
        const leg = [
          [-2, 0],
          [kneeX, kneeY],
          [footX, footY],
        ];
        line(c, night, 7, ...leg);
        line(c, s === 1 ? "#7971cd" : "#55599b", 4, ...leg);
        place(c, footX, footY, -0.22 + 0.38 * flex);
        box(c, s === 1 ? gold : "#eca259", -2, -2, 10, 5, 2, night, 1.5);
        line(c, cream, 1.5, [-1, 2], [7, 2]);
        c.restore();
      }
      const arm = (s) => {
        const elbow = -8 * s * stride,
          lift = 5 * stride * s;
        const points = [
          [2, -11],
          [elbow, -4 + lift],
          [elbow - 6 * stride * s + 3, -11 + lift],
        ];
        line(c, night, 6, ...points);
        line(c, skin, 3.9, ...points);
      };
      arm(-1);
      path(
        c,
        suit,
        night,
        2,
        [-8, 1],
        [-6, -8, -3, -15, 2, -16],
        [10, -14, 8, -8, 3, 2],
      );
      line(c, ice, 2, [-4, -3], [1, -10]);
      const flap = 3 * sin(phase - 0.5);
      path(
        c,
        "#66304c",
        night,
        1.6,
        [1, -21],
        [-9, -29, -13, -18 + flap, -21, -23 + flap],
        [-16, -10 + flap, -7, -17 + flap, 1, -18],
      );
      dot(c, skin, 6, -20, 8.3, 8.5, 0, night, 2);
      fill(
        c,
        "#572949",
        [-1, -16],
        [-6, -27, 7, -34, 14, -24],
        [7, -23, 6, -19, 0, -18],
      );
      line(c, "#ff6185", 2.9, [-2, -23], [6, -26, 14, -24]);
      dot(c, night, 11, -20, 1.5);
      arm(1);
      c.restore();
      if (t <= 0.46) {
        tape(1);
        tape(-1);
      }
    },

    ({ c, t }) => {
      const speed = ease(t, 0, 0.23) - 0.72 * ease(t, 0.73, 0.95);
      const spin = tau * (1.4 * t + 0.4 * t * t - 0.29 * ease(t, 0.75, 1));
      const beat = spin * 3;
      const edge = "#493059",
        rim = "#56d9c9";
      dot(c, "#54325e60", 0, 26, 38, 2.8);
      line(c, "#655899", 6, [-18, 24], [0, -3], [18, 24]);
      box(c, "#ff9cb6", -25, 21, 50, 7, 3, edge, 2);
      place(c, 0, -2, spin);
      dot(c, "#4a4882", 0, 0, 25, 25, 0, edge, 2.4);
      dot(c, "#9f91d9", 0, 0, 21);
      for (let j = 0; j < 12; j++) {
        c.rotate(tau / 12);
        if (j % 3 === 0) line(c, "#6563a5", 3, [0, 0], [0, -19]);
        box(c, rim, -2, -25, 4, 7, 1.4);
      }
      dot(c, "#ffcc63", 0, 0, 4.6, 4.6, 0, edge, 2);
      c.restore();
      place(c, -2 + 5 * speed, 6 - 3 * abs(cos(beat)), 0.05 * sin(beat));
      dot(c, cream, -14, 3, 4, 4, 0, edge, 1.4);
      for (const s of [-1, 1]) {
        const point = s * 10 * cos(beat);
        line(
          c,
          edge,
          5.5,
          [s * 6, 4],
          [s * 6 + point, 11 - 3 * abs(cos(beat))],
        );
        line(
          c,
          "#ffb893",
          3.5,
          [s * 6, 4],
          [s * 6 + point, 11 - 3 * abs(cos(beat))],
        );
      }
      path(
        c,
        "#f6a24b",
        edge,
        2,
        [-14, 4],
        [-18, -6, -7, -8, -2, -8],
        [8, -18, 15, -7, 15, 0],
        [15, 13, -11, 13, -14, 4],
      );
      fill(
        c,
        cream,
        [-10, 5],
        [-1, 7, -1, -2, 9, -1],
        [14, -2, 16, 1, 12, 5],
        [7, 10, -5, 11, -10, 5],
      );
      dot(c, "#ffba6a", 1, -9, 5, 5, 0, edge, 1.8);
      dot(c, "#ed8171", 1, -9, 2.7);
      dot(c, night, 9, -5, 2.3);
      dot(c, cream, 9.5, -6, 0.7);
      dot(c, edge, 15, 0, 1.9);
      dot(c, "#ff8e86", 5, 0, 3, 1.6);
      line(c, edge, 4, [1, 4], [5 - 4 * cos(beat), 4 + sin(beat) * 2]);
      line(c, "#ffc28c", 2.8, [1, 4], [5 - 4 * cos(beat), 4 + sin(beat) * 2]);
      c.restore();
      for (const s of [-1, 1]) {
        const v = sin(18 * t + s) * 3;
        line(c, rim, 2.6, [s * 31, -8], [s * (36 + v), -14]);
        line(c, gold, 2.6, [s * 32, 1], [s * (42 + v), -1]);
      }
    },
  ],

  honey: [
    ({ c, t }) => {
      const edge = "#863c27",
        syrup = "#f98914";
      const grow = ease(t, 0.18, 0.54),
        drop = ease(t, 0.56, 0.745);
      const honey = (x, y, r, color) => {
        const corners = [];
        for (let i = 0; i < 6; i++)
          corners.push([x + r * sin((i * PI) / 3), y - r * cos((i * PI) / 3)]);
        fill(c, color, ...corners);
      };
      place(c, -11, -3, 0.06 * cos(7 * t), 0.98);
      for (const [i, [x, y]] of [
        [0, 0],
        [-18, 0],
        [18, 0],
        [-9, -15],
        [9, -15],
        [-9, 15],
        [9, 15],
      ].entries()) {
        const scale = 0.1 + 0.9 * ease(t, 0.024 * i, 0.16 + 0.024 * i);
        place(c, x, y, 0, scale);
        honey(0, 0, 11.7, edge);
        honey(0, 0, 10.3, gold);
        honey(0, 0.2, 7.6, i % 2 ? syrup : "#d6661a");
        honey(0, 1.1, 6.3, i % 2 ? "#ffae16" : "#ff951f");
        line(c, "#fff0a0", 2.2, [-5, -2], [-1, -5]);
        dot(c, "#fff7af", 4, 2, 1.2);
        c.restore();
      }
      c.restore();
      const flow = ease(t, 0.24, 0.44);
      place(c, -2, 13, 0, 0.2 + 0.8 * flow, flow);
      c.translate(2, -13);
      const end = 17 + 4 * grow;
      path(
        c,
        syrup,
        null,
        0,
        [-9, 12],
        [-9, 18, -6, end + 4, -2, end + 3],
        [3, end + 4, 4, 16, 5, 12],
      );
      line(c, gold, 4, [-4, 13], [-3, end]);
      const r = (1.5 + 1.8 * grow) * (1 - ease(t, 0.69, 0.81));
      dot(c, "#fda415", -2, end + 6 * drop, r, r * 1.25);
      dot(c, cream, -3, end - 1 + 6 * drop, r * 0.26, r * 0.5);
      c.restore();
      const land = ease(t, 0.03, 0.47) - ease(t, 0.62, 0.97);
      const x = 36 - 16 * land,
        y = -8 + 9 * land + 2.4 * sin(15 * t);
      place(c, x, y, 0.28 - 0.6 * land);
      for (const s of [-1, 1]) {
        dot(
          c,
          "#c8f8ff",
          3 + s * 4,
          -11,
          5,
          7 + 2.3 * sin(86 * t + s),
          0.68 * s,
          "#416588",
          1.7,
        );
      }
      fill(c, night, [11, -4], [20, 0], [11, 3]);
      dot(c, gold, 1, 0, 13, 9, 0, night, 2.3);
      line(c, "#553345", 4, [-1, -8], [4, 0, -1, 8]);
      line(c, "#553345", 3.8, [7, -7], [11, 0, 7, 7]);
      dot(c, night, -7, -2, 2);
      dot(c, "#ff8676", -7, 3, 2.8, 1.6);
      line(c, night, 1.8, [-7, -7], [-9, -12, -14, -11]);
      dot(c, night, -14, -11, 1.9);
      c.restore();
    },
  ],

  pearl: [
    ({ c, t }) => {
      const sag =
        ease(t, 0.04, 0.37) +
        0.13 * bump(t, 0.47, 0.15) -
        0.09 * bump(t, 0.67, 0.17);
      const rock = 0.08 * sin(8 * t);
      const bead = (x, y, r, light) => {
        if (r < 0.06) return;
        dot(c, "#bd9edc", x, y, r, r, 0, "#564478", Math.max(1.4, r * 0.16));
        dot(c, "#f8deeb", x - r * 0.05, y - r * 0.13, r * 0.84);
        dot(c, "#fff8ee", x - r * 0.13, y - r * 0.22, r * 0.63);
        dot(c, "#ffffff", x - r * 0.25, y - r * 0.4, r * (0.19 + 0.14 * light));
        dot(
          c,
          "#9ee9f6",
          x + r * 0.26,
          y + r * 0.63,
          r * 0.31,
          r * 0.13,
          -0.35,
        );
      };
      const point = (u) => [
        48 * u,
        -18 + (7 + 13 * sag) * (1 - u * u) + rock * 48 * u,
      ];
      line(c, "#a35444", 3, point(-1), [0, -4 + 26 * sag, ...point(1)]);
      for (let i = -5; i <= 5; i++) {
        const u = i / 5,
          delay = 0.04 + 0.048 * (5 - abs(i));
        const [x, y] = point(u),
          size = ease(t, delay, delay + 0.13);
        if (i === 0) {
          dot(c, gold, x, y, 5.8, 5.8, 0, "#8c4d50", 1.8);
          dot(c, "#cd577a", x, y, 2.5);
        } else {
          bead(
            x,
            y,
            (6.9 - 0.25 * abs(i)) * size,
            bump(t, 0.47 + 0.049 * i, 0.15),
          );
        }
      }
      const show = 0.08 + 0.92 * ease(t, 0.21, 0.4);
      const [px, py] = point(0);
      place(c, px, py, 0.52 * sin(13 * t) * Math.exp(-1.85 * t), show);
      path(c, gold, "#914043", 1.7, [-2, 3], [-7, 8], [0, 13], [7, 8], [2, 3]);
      bead(0, 13.5, 10.8, bump(t, 0.54, 0.19));
      star(c, -6, 8, 3 + 4 * bump(t, 0.53, 0.17), cream, -0.18);
      c.restore();
      for (const s of [-1, 1]) {
        const [x, y] = point(s * 0.6);
        star(
          c,
          x - 3,
          y - 6,
          6 * bump(t, 0.48 + s * 0.14, 0.15),
          cream,
          0.15 * s,
        );
      }
    },
  ],

  bench: [
    ({ c, t }) => {
      const edge = "#203958",
        rail = "#51c9b6",
        pale = "#b1f5d8";
      const hop = ease(t, 0.14, 0.54);
      const seat = 10 + 1.1 * bump(t, 0.54, 0.062);
      dot(c, "#34466177", 0, 25, 45, 3);
      for (const s of [-1, 1]) {
        line(c, edge, 6, [s * 33, -10], [s * 33, 17], [s * 38, 24]);
        line(c, rail, 2.7, [s * 33, -10], [s * 33, 17], [s * 38, 24]);
        dot(c, gold, s * 33, -11, 3.7, 3.7, 0, edge, 1.7);
      }
      line(c, edge, 5, [-33, -8], [0, -20, 33, -8]);
      line(c, pale, 2.8, [-33, -8], [0, -20, 33, -8]);
      line(c, edge, 5, [-33, 4], [33, 4]);
      for (let i = -3; i <= 3; i++) {
        const y = -9 + 4 * (i / 3) ** 2;
        line(c, rail, 2.7, [i * 9 - 4, 3], [i * 9, y], [i * 9 + 4, 3]);
      }
      box(c, "#e28a50", -39, seat - 2, 78, 8, 3, edge, 2.3);
      box(c, "#ffcf70", -37, seat - 2, 74, 3.4, 1.6);
      for (const s of [-1, 1]) {
        place(c, s * 34, seat, 0, s, 1);
        line(
          c,
          edge,
          5,
          [-4, 0],
          [-1, -14, 9, -14, 8, -5],
          [8, -2, 6, -1, 2, -1],
        );
        line(
          c,
          rail,
          2.4,
          [-4, 0],
          [-1, -14, 9, -14, 8, -5],
          [8, -2, 6, -1, 2, -1],
        );
        c.restore();
      }
      for (const s of [-1, 1]) {
        const flight = abs(sin(hop * 2 * PI));
        const lean = bump(t, 0.64, 0.16);
        place(
          c,
          s * (24 - 14 * hop + 2 * ease(t, 0.74, 0.92)),
          seat - 4 - flight * 6,
          0.13 * s * lean,
          -s,
          1,
        );
        const plumage = s < 0 ? "#55a6f7" : "#ff7b8a";
        const wing = s < 0 ? "#376cbc" : "#d24267";
        for (const x of [-4, 2]) line(c, edge, 1.8, [x, -4], [x, 2]);
        path(
          c,
          plumage,
          edge,
          1.9,
          [-8, -8],
          [-4, -11, -6, -19, 3, -19],
          [13, -19, 11, -7, 6, -4],
          [3, 0, -7, -1, -8, -5],
          [-15, -6],
          [-17, -12],
        );
        dot(c, cream, 3, -6, 4.8, 3.5, -0.33);
        dot(c, wing, -5, -8, 6, 3.8, 0.35 + 0.63 * flight);
        path(c, gold, edge, 1.2, [8, -13], [13, -11], [8, -9]);
        dot(c, night, 4, -14, 1.6, 1.7 - 1.2 * lean);
        c.restore();
      }
      const k = ease(t, 0.47, 0.61) - ease(t, 0.81, 0.98);
      if (k > 0.005) {
        place(c, 0, -17 - 6 * ease(t, 0.52, 0.96), 0.14 * sin(15 * t), k);
        path(
          c,
          "#fa4467",
          "#8f304d",
          1.6,
          [0, 6],
          [-13, -2, -5, -10, 0, -5],
          [5, -10, 13, -2, 0, 6],
        );
        dot(c, cream, -3.5, -2.8, 1.5);
        c.restore();
      }
    },
  ],
};

const { PI, sin, cos, abs, max, min } = Math;
const tau = 2 * PI;
const navy = "#202344",
  milk = "#fff6d9",
  sun = "#ffcf54",
  rose = "#ff577f",
  mint = "#66f4d2";
const ease = (t, a, b) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pop = (t, center, duration) => 1 - ease(abs(t - center), 0, duration);
const frac = (t) => t - Math.floor(t);

function pose(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  c.scale(sx, sy);
}
function paint(c, fill, stroke, width = 2.5) {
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
function oval(c, fill, x, y, rx, ry = rx, stroke, width, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  paint(c, fill, stroke, width);
}
function rect(c, fill, x, y, w, h, r, stroke, width) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, fill, stroke, width);
}
function path(c, fill, stroke, width, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of segments) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, stroke, width);
}
function line(c, color, width, ...p) {
  path(c, null, color, width, ...p);
}
function shape(c, color, ...p) {
  path(c, color, null, 0, ...p);
}
function star(c, x, y, radius, color, angle = 0) {
  if (radius < 0.1) return;
  pose(c, x, y, angle, radius);
  shape(
    c,
    color,
    [0, -1],
    [0.16, -0.12, 0.84, 0],
    [0.16, 0.12, 0, 1],
    [-0.16, 0.12, -0.84, 0],
    [-0.16, -0.12, 0, -1],
  );
  c.restore();
}
function note(c, x, y, angle, scale, color) {
  if (scale <= 0) return;
  pose(c, x, y, angle, scale);
  line(c, navy, 5.5, [2, 5], [2, -8], [8, -4]);
  oval(c, navy, -1, 5, 6.5, 4.8, null, 0, -0.34);
  line(c, color, 3.4, [2, 5], [2, -8], [8, -4]);
  oval(c, color, -1, 5, 5.3, 3.8, null, 0, -0.34);
  c.restore();
}

export default {
  train: [
    function steamEngine({ c, t, ink }) {
      const roll = tau * (3.8 * t + 0.22 * t * t);
      const bounce = sin(roll * 2);
      const x = -13 + 25 * ease(t, 0, 1);
      const whistle = pop(t, 0.35, 0.09) + pop(t, 0.65, 0.09);
      ink({ y: 0.009 * bounce - 0.025 * whistle, x: x * 0.002 });
      for (let i = 0; i < 10; i++) {
        const u = frac(i / 10 - t * 1.6);
        rect(c, "#aa6d52", -54 + 102 * u, 23, 7, 5, 1.5);
      }
      line(c, "#567593", 4, [-54, 22], [54, 22]);
      line(c, "#c4eaff", 1.6, [-54, 20.7], [54, 20.7]);
      pose(c, x, 0);
      for (let i = 0; i < 5; i++) {
        const u = frac(1.6 * t + i / 5);
        const r = 2.2 + 5 * sin(PI * u);
        const px = 18 - 63 * u,
          py = -13 - 9 * sin(PI * u * 0.74) - 1.5 * cos(8 * u);
        c.save();
        c.globalAlpha *= 0.94 * (1 - ease(u, 0.65, 1));
        oval(c, "#afcde0", px, py, r * 1.45, r * 0.87);
        oval(c, "#fff7e5", px + 2, py - 1.8, r, r * 0.73);
        c.restore();
      }
      pose(c, 0, 0.75 * bounce);
      path(c, "#ed425c", navy, 2.8, [20, 5], [29, 5], [37, 17], [21, 17]);
      line(c, sun, 2.2, [28, 10], [31, 15]);
      rect(c, "#d73953", -30, -13, 24, 24, 3, navy);
      rect(c, "#ff795d", -33, -17, 30, 6, 2.6, navy);
      rect(c, "#65dbef", -26, -8.5, 14, 12, 2.5, navy);
      line(c, milk, 2.6, [-21, -6], [-23, -3]);
      rect(c, sun, -3, -9 - whistle * 4, 10, 12, 4, navy);
      path(c, "#3d4866", navy, 2.5, [14, -1], [12, -12], [24, -12], [22, -1]);
      rect(c, "#ffb341", 10, -15, 16, 5, 2, navy);
      rect(c, "#19bfbe", -9, -5, 37, 17, 7, navy);
      line(c, mint, 3, [-4, -1], [19, -1]);
      for (const px of [-3, 18]) line(c, "#184975", 3, [px, -4], [px, 10]);
      oval(c, "#f59b39", 27, 1, 5, 6, navy);
      oval(c, "#fffdb0", 28, 0.5, 3, 3.4);
      rect(c, "#fd6455", -33, 7, 66, 6, 2, navy);
      c.restore();
      for (const px of [-21, -2, 18]) {
        const r = px === 18 ? 6.2 : 8.5;
        pose(c, px, 21 - r, roll);
        oval(c, "#525472", 0, 0, r, r, navy, 2.4);
        oval(c, "#fc674c", 0, 0, r - 2, r - 2);
        line(c, sun, 2.4, [2 - r, 0], [r - 2, 0]);
        line(c, sun, 2.4, [0, 2 - r], [0, r - 2]);
        oval(c, navy, 0, 0, 2.2);
        c.restore();
      }
      const a = cos(roll) * 3.7,
        b = sin(roll) * 3.7;
      line(c, navy, 5, [-21 + a, 12.5 + b], [-2 + a, 12.5 + b], [12, 10]);
      line(c, milk, 2.8, [-21 + a, 12.5 + b], [-2 + a, 12.5 + b], [12, 10]);
      c.restore();
    },
  ],
  cat: [
    function yarnChase({ c, t, ink }) {
      const stalk = ease(t, 0.04, 0.34),
        swat = pop(t, 0.43, 0.16);
      const dart = ease(t, 0.41, 0.71),
        follow = ease(t, 0.57, 0.84);
      const lift = pop(t, 0.39, 0.18) + 0.72 * pop(t, 0.67, 0.15);
      const x = -2 + 2 * stalk + 9 * follow;
      const bx = 31 - 10 * stalk + 19 * dart - 5 * ease(t, 0.72, 0.97);
      const by = 12 - 13 * pop(t, 0.535, 0.12) - 5 * pop(t, 0.74, 0.075);
      const tip = sin(t * tau * 2.1);
      ink({ y: -0.045 * lift, rotate: -0.035 * swat + 0.017 * follow });
      oval(c, "#46264688", 0, 23, 47, 3.5);
      line(
        c,
        "#ff71a1",
        2.7,
        [-17, 21],
        [3, 18, 4, 27, 17, 22],
        [25, 18, 30, 24, bx, by + 5],
      );
      pose(c, bx, by, (bx - 20) * 0.105);
      oval(c, rose, 0, 0, 11.5, 11.5, "#782546", 2.6);
      line(c, "#ffadbf", 2.7, [-10, -2], [-4, -5, 5, -2, 9, 4]);
      line(c, "#bc3668", 2.5, [-9, 4], [-4, 1, 2, 3, 5, 8]);
      line(c, "#ffbbcd", 2.2, [-4, -9], [0.5, -6, 0, -4]);
      line(c, "#bb2856", 2.4, [3, -9], [6, -6, 6, -1]);
      c.restore();
      pose(c, x, -5 * lift);
      const tail = [
        [-28, 10],
        [-42, 10, -35, -8, -42 + 5 * tip, -13],
        [-45 + 4 * tip, -18, -48 + 5 * tip, -11],
      ];
      line(c, navy, 10, ...tail);
      line(c, "#585579", 5.8, ...tail);
      line(
        c,
        milk,
        5.8,
        [-42 + 5 * tip, -13],
        [-45 + 4 * tip, -18, -48 + 5 * tip, -11],
      );
      oval(c, "#454264", -19, 8, 19, 12.5, navy, 2.7, -0.19);
      oval(c, milk, -11, 12, 12, 7.4);
      oval(c, milk, -24 + 4 * lift, 19, 8, 4.3, navy, 2);
      oval(c, milk, -4, 19, 6, 4, navy, 2);
      const paw = 8 + 12 * swat;
      line(c, navy, 10, [-5, 10], [1, 15, paw, 16 - 9 * swat]);
      line(c, "#686286", 6.5, [-5, 10], [1, 15, paw, 16 - 9 * swat]);
      oval(c, milk, paw, 16 - 9 * swat, 6, 4.5, navy, 2);
      pose(c, -1, -3 + 3 * stalk - 3 * follow, 0.11 * stalk - 0.3 * lift);
      path(
        c,
        "#545072",
        navy,
        2.6,
        [-16, -4],
        [-15, -18],
        [-5, -11],
        [5, -11],
        [14, -18],
        [16, -4],
        [22, 15, -22, 15, -16, -4],
      );
      for (const s of [-1, 1]) {
        shape(c, "#ff8d9b", [s * 13, -13], [s * 8, -9], [s * 13, -7]);
        const eye = 1 - 0.92 * pop(t, 0.295, 0.05) - 0.91 * pop(t, 0.786, 0.04);
        oval(c, sun, 7.2 * s, -1, 4, 4.4 * eye);
        oval(c, navy, 7.2 * s + 1, -1, 1.9, 3 * eye);
        line(c, milk, 1.6, [s * 13, 3], [s * 20, 2]);
        line(c, milk, 1.5, [s * 13, 5], [s * 19, 7]);
      }
      shape(
        c,
        milk,
        [0, -4],
        [2, 3, 9, 5],
        [7, 11, -6, 11, -9, 5],
        [-4, 4, 0, -4],
      );
      shape(c, "#e55f7a", [-2.5, 3], [2.5, 3], [0, 6]);
      c.restore();
      c.restore();
    },
  ],
  fireworks: [
    function festivalRockets({ c, t, ink }) {
      const bright = pop(t, 0.374, 0.105) + pop(t, 0.662, 0.103);
      ink({ scaleX: 1 + 0.043 * bright, y: -0.038 * bright });
      for (const s of [1, -1]) {
        const offset = s < 0 ? 0.281 : 0;
        const rise = ease(t, 0.026 + offset, 0.337 + offset);
        const bloom = ease(t, 0.321 + offset, 0.623 + offset);
        const dim = ease(t, 0.487 + offset, 0.736 + offset);
        const x = s * (29 - 5 * rise),
          y = 14 - 19 * rise;
        if (rise < 1 || bloom < 0.09) {
          pose(c, x, y, s * (-0.31 + 0.138 * rise), 1 - 0.53 * rise ** 5);
          c.globalAlpha *= 1 - ease(bloom, 0.005, 0.082);
          const flare = (3 + 2 * sin(t * 51)) * rise;
          shape(c, sun, [-5, 8], [-4, 15], [0, 13 + flare], [4, 15], [5, 8]);
          line(c, milk, 2.1, [0, 10], [0, 11 + flare]);
          path(
            c,
            "#865de5",
            navy,
            2,
            [-5, 0],
            [-12, 10],
            [-3, 8],
            [4, 8],
            [12, 10],
            [5, 0],
          );
          rect(c, rose, -6, -10, 12, 18, 2, navy, 2);
          shape(c, milk, [-5, -4], [5, -9], [5, -3], [-5, 2]);
          shape(c, sun, [-5, 6], [5, 1], [5, 5], [1, 7], [-5, 7]);
          path(c, "#f25950", navy, 2.1, [-10, -9], [0, -24], [10, -9]);
          line(c, milk, 1.9, [-4, -13], [0, -19]);
          c.restore();
        }
        if (bloom > 0 && dim < 1) {
          pose(c, x, -5 + 8 * bloom * bloom);
          c.globalAlpha *= 1 - dim;
          const bright = s > 0 ? sun : mint,
            warm = s > 0 ? rose : "#b596ff";
          for (let j = 0; j < 12; j++) {
            const a = (tau * j) / 12 + 0.08 * s,
              r = (j % 2 ? 22 : 28) * Math.sqrt(bloom);
            const f = (0.22 + 0.69 * bloom) * r,
              dx = cos(a),
              dy = 0.88 * sin(a);
            const color = j % 2 ? warm : bright;
            line(c, color, 2.9, [f * dx, f * dy], [r * dx, r * dy]);
            oval(c, milk, r * dx, r * dy, 1.57);
            if (!(j % 2)) oval(c, warm, dx * r * 0.48, dy * r * 0.48, 2.06);
          }
          star(c, 0, 0, 9 * (1 - bloom), milk, 0.29 * bloom);
          c.restore();
        }
      }
    },
  ],
  music: [
    function danceRadio({ c, t, glyph, count }) {
      const phase = tau * 4 * (t - 0.48);
      const beat = max(0, cos(phase)) ** 3;
      const hop = max(0, -cos(phase)) ** 1.5;
      const tilt = 0.062 * sin(0.5 * phase);
      for (let i = 0; i < count; i++) {
        glyph(i, {
          y: -0.054 * max(0, cos(phase - i * 0.54)) ** 2,
          rotate: tilt * 0.55,
        });
      }
      oval(c, "#30204b80", 0, 24, 36 - 6 * hop, 3.5);
      pose(
        c,
        0,
        3 - 5 * hop + 2 * beat,
        tilt,
        1 + 0.05 * beat,
        1 - 0.045 * beat,
      );
      line(c, navy, 6, [-21, -12], [-21, -23], [21, -23], [21, -12]);
      line(c, "#bbebff", 3, [-21, -12], [-21, -23], [21, -23], [21, -12]);
      rect(c, "#f98549", -32, -20 + 2 * beat, 9, 7, 2, navy, 2);
      rect(c, "#9963e8", -39, -15, 78, 34, 6, navy, 3);
      rect(c, "#de9dff", -37, -14, 74, 28, 5);
      line(c, "#ffe1f8", 2.8, [-32, -11], [31, -11]);
      for (const side of [-1, 1]) {
        const pulse = side === 1 ? beat : max(0, cos(phase - 0.54)) ** 3;
        const x = 24 * side;
        oval(c, navy, x, 2, 12.4, 12.4, "#6d4a94", 2);
        oval(c, "#534775", x, 2, 8.7 + pulse, 8.7 + pulse, "#7f84c1", 2);
        oval(c, navy, x, 2, 6.7);
        oval(c, side === 1 ? mint : sun, x, 2, 3.9 + 2.1 * pulse);
        oval(c, milk, x - 1.4, 0.4, 1.45);
        for (let j = -1; j <= 1; j++) {
          const size = 2 + pulse * 5;
          line(
            c,
            j ? sun : mint,
            2.5 + pulse,
            [side * (43 + j * j), 1 + j * 6],
            [side * (43 + size), 1 + j * (8 + 3 * pulse)],
          );
        }
      }
      rect(c, navy, -10, -7, 20, 14, 2.5);
      for (let i = 0; i < 4; i++) {
        const h = 3.1 + 6.9 * (0.5 + 0.5 * cos(phase - 1.7 * i));
        rect(
          c,
          i === 3 ? rose : i === 2 ? sun : mint,
          -7.5 + i * 4.1,
          5 - h,
          3,
          h,
          1,
        );
      }
      for (const x of [-5.6, 0, 5.6]) rect(c, milk, x - 2, 10, 4, 3, 1);
      c.restore();
    },
    function brassGramophone({ c, t, ink }) {
      const spin = tau * (3.5 * t - 0.12 * sin(PI * t));
      const swell = 0.5 + 0.5 * sin(tau * t * 3 - 0.88);
      const kick =
        pop(t, 0.26, 0.13) + pop(t, 0.58, 0.13) + 0.6 * pop(t, 0.82, 0.1);
      ink({ y: -0.035 * kick, rotate: 0.022 * sin(spin) });
      oval(c, "#45284188", -6, 24, 33, 3.5);
      rect(c, "#9e3d56", -33, 11, 53, 14, 4, navy);
      rect(c, "#fd8a57", -36, 8, 59, 7, 3, navy, 2.5);
      line(c, sun, 2.5, [-26, 19], [11, 19]);
      oval(c, navy, -7, 7, 24, 6);
      oval(c, null, -7, 7, 19.5, 4.3, "#665381", 1.7);
      oval(c, rose, -7, 7, 9, 3);
      oval(c, milk, -7, 6.5, 2.6, 1.8);
      for (let i = 0; i < 2; i++) {
        const a = spin + i * PI;
        line(
          c,
          "#abbedb",
          2.1,
          [-7 + 11 * cos(a), 7 + 2.6 * sin(a)],
          [-7 + 21 * cos(a), 7 + 4.5 * sin(a)],
        );
      }
      line(c, navy, 9, [-25, 6], [-35, -10, -17, -10], [-10, -9]);
      line(c, "#f29843", 5, [-25, 6], [-35, -10, -17, -10], [-10, -9]);
      pose(
        c,
        -14,
        -6.5,
        -0.14 + 0.075 * swell,
        1 + 0.08 * kick,
        1 + 0.055 * kick,
      );
      path(
        c,
        "#f69a35",
        navy,
        2.7,
        [0, -3],
        [14, -3, 21, -13, 27, -15],
        [28, 15],
        [19, 7, 10, 3, 0, 3],
      );
      shape(
        c,
        "#ffcf57",
        [1, -2],
        [16, -3, 22, -11, 28, -11],
        [24, 1, 14, 1, 1, 1],
      );
      oval(c, "#f5a73c", 29, 0, 10, 16, navy, 2.7);
      oval(c, "#a44646", 30, 0, 7, 13, "#ffe576", 2.7);
      oval(c, "#602740", 28, 0, 3.8, 7);
      line(c, milk, 2.3, [31, -12], [35, -9, 35, -5]);
      c.restore();
      const drop = ease(t, 0.02, 0.26) - ease(t, 0.79, 0.98);
      line(c, navy, 5, [-27, 4], [-20, -1], [-15, 1 + 4 * drop]);
      line(c, "#fdf0b8", 2.8, [-27, 4], [-20, -1], [-15, 1 + 4 * drop]);
      oval(c, sun, -15, 1 + 4 * drop, 3.2, 2.7, navy, 1.8);
      for (let i = 0; i < 3; i++) {
        const u = frac(t * 1.6 + i / 3);
        note(
          c,
          26 + 28 * u,
          -11 + sin(10 * u - 0.6) * 6 + 7 * u,
          0.36 * sin(9 * u),
          0.93 * sin(PI * u) ** 0.6,
          [mint, rose, sun][i],
        );
      }
    },
    function xylophone({ c, t, ink }) {
      const notes = ["#ff6471", "#ff9861", sun, mint, "#64cfff", "#a58aff"];
      const beat = t * 6;
      const struck = abs(sin(beat * PI));
      ink({ y: -0.044 * struck });
      for (const y of [-3, 14]) rect(c, "#d5804b", -47, y, 94, 6, 3, navy);
      for (let j = 0; j < 6; j++) {
        const x = -37.5 + j * 15,
          h = 34 - j * 2;
        const tap = pop(beat, j + 0.5, 0.43);
        pose(c, x, 7 + 2.6 * tap, 0.04 * tap);
        rect(c, notes[j], -7, -h / 2, 14, h, 4, navy, 2.4);
        line(c, milk, 1.8, [-4, -h / 2 + 4], [-4, 3]);
        for (const s of [-1, 1]) oval(c, navy, 0, s * (h / 2 - 5), 1.6);
        c.restore();
        star(c, x + 6, -13, 5 * pop(beat, j + 0.73, 0.19), milk);
      }
      const x = -37.5 + 15 * min(5, max(0, beat - 0.5)),
        y = -18 + struck * (9 + 0.65 * beat);
      line(c, navy, 7, [x, y], [x + 18, y - 10]);
      line(c, "#f4bd86", 3.8, [x, y], [x + 18, y - 10]);
      oval(c, rose, x, y, 7, 7, navy, 2.2);
      oval(c, milk, x - 2, y - 2, 2);
    },
  ],
  wind: [
    function carpStreamer({ c, t, ink }) {
      const time = t * tau * 2.85;
      const gust = ease(t, 0.04, 0.31) - 0.71 * ease(t, 0.67, 0.97);
      const length = 45 + 23 * gust;
      const lean = 3 * gust;
      const curve = (u) =>
        -5 +
        u * 15 * (1 - gust) +
        u * 7.2 * sin(time - 7 * u) +
        1.4 * sin(time);
      const px = (u) => -27 + u * length;
      const r = (u) => (13 - 6 * u) * (0.9 + 0.1 * gust);
      const edge = (u, s) => [px(u), curve(u) + s * r(u)];
      ink({ x: 0.044 * gust, rotate: 0.024 * sin(time) });
      line(c, navy, 6.5, [-43, 24], [-43 + lean, -23]);
      line(c, "#ffcd70", 3.3, [-43, 24], [-43 + lean, -23]);
      oval(c, "#ff855e", -43 + lean, -22, 5, 5, navy);
      line(c, "#f6ebcf", 2, edge(0, -1), [-42 + lean, -5], edge(0, 1));
      const cutY = curve(1);
      path(
        c,
        rose,
        navy,
        2.8,
        edge(0.84, -1),
        [px(1) + 8, cutY - 11],
        [px(1) + 3, cutY],
        [px(1) + 8, cutY + 11],
        edge(0.84, 1),
      );
      for (let i = 4; i >= 0; i--) {
        const a = i * 0.177,
          b = a + 0.184;
        const pt = (u, s) => edge(u, s);
        const mid = (s) => edge((a + b) / 2, s);
        path(
          c,
          [rose, "#ff745c", milk, "#157da4", mint][i],
          navy,
          2.1,
          pt(a, -1),
          [...mid(-1), ...pt(b, -1)],
          [px(b) - 4, curve(b), ...pt(b, 1)],
          [...mid(1), ...pt(a, 1)],
        );
      }
      const y = curve(0);
      path(
        c,
        "#ff644f",
        navy,
        2.4,
        edge(0, -1),
        edge(0.272, -1),
        [px(0.34), curve(0.27), ...edge(0.272, 1)],
        edge(0, 1),
      );
      for (let j = 0; j < 2; j++) {
        for (const u of [0.53, 0.73]) {
          const y = curve(u) + r(u) * (j - 0.5);
          line(
            c,
            u < 0.6 ? "#1da7bc" : milk,
            1.9,
            [px(u) - 3, y - 2.9],
            [px(u) + 2, y, px(u) - 3, y + 2.9],
          );
        }
      }
      oval(c, milk, -27, y, 4.8, r(0), navy, 2);
      oval(c, "#952749", -27.6, y, 2.2, r(0) - 3.6);
      oval(c, milk, -16, y - 2, 5.6, 5.6, navy, 2);
      oval(c, navy, -17, y - 2, 3.5);
      oval(c, milk, -16, y - 3.5, 1.3);
      for (let i = 0; i < 3; i++) {
        const v = frac(t * 1.8 + i / 3);
        const x = -38 + 74 * v;
        const h = i === 0 ? -23 : 19 + i * 3;
        c.save();
        c.globalAlpha *= sin(v * PI) * gust;
        line(c, mint, 2.3, [x, h], [x + 10, h - 3, x + 20, h]);
        c.restore();
      }
    },
    function windmill({ c, t, glyph, count }) {
      const gust = ease(t, 0.13, 0.58);
      const turn = 1.6 * t + 4.9 * gust;
      for (let i = 0; i < count; i++) {
        const push = pop(t, 0.24 + (0.35 * i) / count, 0.21);
        glyph(i, { x: 0.04 * push, rotate: 0.036 * push });
      }
      oval(c, "#47be91", 0, 23, 42, 5, navy);
      path(c, milk, navy, 2.4, [-15, 23], [-10, -6], [10, -6], [15, 23]);
      rect(c, "#b05943", -4, 11, 8, 13, 3, navy, 2);
      path(c, "#ef6356", navy, 2.5, [-17, -5], [0, -21], [17, -5]);
      for (let j = 0; j < 4; j++) {
        pose(c, 0, -5, turn + (j * PI) / 2);
        path(c, "#82e6ff", navy, 2.2, [0, 0], [-3, -22], [7, -23], [4, -7]);
        line(c, milk, 2, [-1, -17], [5, -17]);
        line(c, "#326c99", 2, [-1, -12], [4, -12]);
        c.restore();
      }
      oval(c, sun, 0, -5, 5, 5, navy, 2);
      for (const s of [-1, 1]) {
        const u = frac(t * 2.6 + s * 0.22);
        pose(c, s * 40 + 16 * u - 8, -6 - 6 * s);
        c.globalAlpha *= sin(PI * u);
        line(c, mint, 2.6, [-9, 0], [0, -4, 10, 0]);
        line(c, milk, 2, [-5, 5], [3, 4, 7, 6]);
        c.restore();
      }
    },
    function openWindow({ c, t, ink }) {
      const gust = ease(t, 0.055, 0.379) - 0.69 * ease(t, 0.715, 0.974);
      const flap = sin(31 * t),
        bob = 0.86 * sin(18 * t);
      ink({ x: 0.028 * gust, rotate: -0.027 * gust });
      pose(c, -5 + 10 * t, bob);
      path(
        c,
        "#78b7d2",
        navy,
        2.35,
        [-28, 9],
        [-26, -9, -18, -16, -7, -16],
        [12, -16],
        [22, -15, 29, 7],
      );
      shape(c, "#234269", [-23, 6], [-21, -11, -14, -11], [6, -11], [6, 6]);
      shape(c, "#d5f8ff", [17, -9], [27, 5], [17, 5]);
      line(c, milk, 2.5, [11, -10], [11, 6]);
      path(
        c,
        "#ee5756",
        navy,
        2.8,
        [-33, 4],
        [29, 4],
        [43, 4, 46, 10, 45, 19],
        [37, 21],
        [-30, 21],
        [-38, 19, -38, 10, -33, 4],
      );
      line(c, "#ffb674", 2.9, [-30, 8], [35, 8]);
      line(c, "#a33151", 1.8, [13, 6], [13, 19]);
      oval(c, milk, 40, 11, 4, 3.1, navy, 1.4);
      for (const x of [-19, 28]) {
        pose(c, x, 19, 21 * t);
        oval(c, navy, 0, 0, 8.35);
        oval(c, "#8ebcd7", 0, 0, 4.53);
        line(c, milk, 1.83, [-2, 1], [2, -1]);
        c.restore();
      }
      pose(c, 1 + 3 * gust, -8 + 1.38 * flap * gust, -0.08 * gust);
      const reach = 17 + 15 * gust,
        tip = -1 - 7 * gust + 5.1 * flap;
      path(
        c,
        mint,
        navy,
        1.87,
        [0, 9],
        [-19, 12, -26 * gust, 8, -34 * gust - 6, 8 + 3 * flap],
        [-27 * gust - 8, 12 + 3 * flap],
        [-30 * gust - 7, 16 + 2 * flap],
        [-12, 19, 1, 13],
      );
      oval(
        c,
        "#a35742",
        12 - 7 * gust,
        -10 - 4 * gust + 1.28 * flap,
        9.16,
        5.92,
        navy,
        2.18,
        -0.56 + 0.76 * gust,
      );
      oval(c, "#f6ae59", 0, -1, 15.8, 14.4, navy, 2.32);
      shape(
        c,
        milk,
        [-1, -14],
        [5, -16, 8, -11, 6, -5],
        [4, 2],
        [1, 3],
        [-4, -4, 1, -7, -1, -14],
      );
      path(
        c,
        "#a8593a",
        navy,
        2.6,
        [-9, -11],
        [-19, -13, -reach + 2, tip - 12, -reach - 4, tip - 3],
        [-reach - 7, tip + 10, -20, 8, -11, 2],
        [-6, -2, -5, -9, -9, -11],
      );
      line(c, "#ea9360", 2.7, [-14, -7], [-21, -5, -reach, tip - 4]);
      for (const s of [-1, 1]) {
        const x = 3 + 7 * s;
        if (gust > 0.41)
          line(c, navy, 2.37, [x - 2.52, -2], [x, -5.8, x + 2.51, -2]);
        else oval(c, navy, x, -3, 1.98, 2.87);
      }
      oval(c, milk, 5, 5, 11, 7.8);
      oval(c, navy, 6, 3, 4.1, 2.94);
      path(
        c,
        rose,
        navy,
        1.8,
        [3, 6],
        [0, 12, -9 * gust, 17 + 2 * flap, 0, 17 + 1.71 * flap],
        [5, 17 + flap, 8, 11, 8, 6],
      );
      line(c, navy, 2.1, [-1, 5], [2, 9, 6, 6], [9, 9, 12, 5]);
      c.restore();
      for (const s of [-1, 1]) {
        oval(c, milk, 1 + 11 * s, 5, 5.61, 4.17, navy, 1.92);
        line(c, "#c2835b", 1.38, [1 + 11 * s, 6], [1 + 11 * s, 8]);
      }
      c.restore();
      for (let j = 0; j < 3; j++) {
        const u = frac(t * 2.58 + 0.32 * j);
        const x = -22 - 23 * u,
          y = -25 + 15 * j;
        c.save();
        c.globalAlpha *= sin(PI * u) * (0.46 + 0.54 * gust);
        line(
          c,
          j % 2 ? milk : mint,
          2.65,
          [x, y],
          [x - 7, y - 1.94, x - 15, y - 0.5],
        );
        c.restore();
      }
    },
    function puffingCloud({ c, t, ink }) {
      const puff = pop(t, 0.33, 0.21) + 0.96 * pop(t, 0.66, 0.24);
      const bend = pop(t, 0.415, 0.235) + 0.94 * pop(t, 0.74, 0.225);
      const draw = pop(t, 0.155, 0.115) + 0.55 * pop(t, 0.51, 0.105);
      const phase = t * tau * 2.4;
      ink({ x: 0.052 * bend, rotate: 0.046 * bend, y: -0.016 * puff });
      pose(
        c,
        -30 - 2 * puff,
        -4 + 2 * sin(phase),
        -0.07 * puff,
        1 + 0.09 * draw - 0.05 * puff,
        1 + 0.135 * draw,
      );
      path(
        c,
        "#a2ddff",
        navy,
        2.8,
        [-14, 13],
        [-28, 12, -26, -4, -16, -4],
        [-16, -22, 6, -24, 9, -10],
        [22, -14, 28, 6, 17, 11],
        [13, 15, -14, 13],
      );
      shape(
        c,
        "#f2ffff",
        [-14, 9],
        [-24, 8, -24, -2, -14, -3],
        [-13, -19, 4, -21, 8, -7],
        [19, -12, 24, 4, 14, 6],
        [3, 10, -14, 9],
      );
      for (const s of [-1, 1]) {
        const ex = 4 + 7 * s;
        if (puff > 0.28)
          line(c, navy, 2.5, [ex - 2, -4], [ex + 2, -2], [ex - 2, 0]);
        else oval(c, navy, ex, -2, 2.1, 2.75);
      }
      oval(c, "#ffa6a3", -7, 5, 4 + draw, 3 + draw);
      oval(c, navy, 11, 5, 2.3 + 1.6 * puff, 2.6 + 1.6 * puff);
      oval(c, rose, 12, 6, 1.35);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const a = frac(t * 3.6 + 0.3 * i);
        const x = -13 + a * 16,
          y = -5 + i * 6;
        c.save();
        c.globalAlpha *= puff * (0.62 + 0.38 * sin(PI * a));
        line(
          c,
          i === 1 ? milk : mint,
          2.8,
          [x, y],
          [x + 12, y - 3, x + 23 + 3 * puff, y - 1.5],
        );
        c.restore();
      }
      const tx = 28 + 12 * bend,
        ty = -8 + 5 * bend;
      oval(c, "#4ea272", 28, 24, 16, 3.3);
      const trunk = [
        [26, 23],
        [23, -4, tx, ty],
      ];
      line(c, "#613754", 8, ...trunk);
      line(c, "#ea9357", 4, ...trunk);
      pose(c, tx, ty, bend * 0.64);
      path(
        c,
        "#35b889",
        navy,
        2.6,
        [-12, 10],
        [-19, 5, -19, -5, -10, -8],
        [-10, -19, 7, -20, 9, -10],
        [18, -8, 19, 7, 10, 10],
        [1, 15, -12, 10],
      );
      shape(
        c,
        "#a2ef67",
        [-13, 2],
        [-15, -4, -11, -5, -8, -6],
        [-6, -17, 5, -16, 7, -8],
        [12, -7, 13, -3, 12, 0],
        [5, -4, 1, 6, -4, 0],
        [-8, 5, -13, 2],
      );
      line(c, "#176c68", 2.5, [-3, 11], [1, 4]);
      c.restore();
      for (let i = 0; i < 2; i++) {
        const u = ease(t, 0.22 + i * 0.32, 0.62 + i * 0.34);
        pose(
          c,
          35 + 23 * u,
          -11 - 9 * sin(PI * u) + 4 * u,
          8 * u + i,
          0.74 + 0.25 * sin(PI * u),
        );
        c.globalAlpha *= sin(PI * u);
        path(
          c,
          "#c5ef62",
          "#21665c",
          2,
          [-7, 0],
          [-3, -8, 7, 0],
          [2, 7, -7, 0],
        );
        c.restore();
      }
    },
  ],
  jump: [
    function skippingChick({ c, t, ink }) {
      const phase = (t - 0.48) * tau * 2.45;
      const lift = (0.5 + 0.5 * cos(phase)) ** 1.5;
      const squat = max(0, -cos(phase)) ** 3;
      const y = 6 - 16 * lift + 2 * squat;
      const h = cos(phase) * 25;
      const handY = 3 + 0.38 * y;
      ink({
        y: -0.089 * lift + 0.018 * squat,
        scaleY: 1 + 0.03 * lift - 0.042 * squat,
      });
      oval(c, "#53366366", 0, 24, 26 - 11 * lift, 3);
      function rope() {
        const cord = [
          [-27, handY],
          [-48, handY * 0.5 + h * 0.4, -27, h, 0, h],
          [27, h, 48, handY * 0.5 + h * 0.4, 27, handY],
        ];
        line(c, navy, 5.3, ...cord);
        line(c, mint, 3.1, ...cord);
      }
      if (sin(phase) < 0) rope();
      pose(c, 0, y, 0.065 * sin(phase), 1 + 0.1 * squat, 1 - 0.12 * squat);
      for (const s of [-1, 1]) {
        pose(c, 8 * s, 13, (-0.38 * lift + 0.04) * s);
        oval(c, "#ff8350", 0, 2, 6, 3.3, navy, 2.4);
        c.restore();
      }
      line(c, navy, 6, [1, -11], [-2, -15, -5, -16]);
      line(c, sun, 3.5, [1, -11], [-2, -15, -5, -16]);
      path(
        c,
        "#ffad36",
        navy,
        2.8,
        [-17, 2],
        [-17, -17, 16, -19, 17, 1],
        [20, 20, -20, 20, -17, 2],
      );
      oval(c, "#ffe460", 0, -0.1, 15.9, 12.8);
      oval(c, milk, 0, 9, 10.2, 4.8);
      for (const s of [-1, 1]) {
        oval(c, navy, 7 * s, -2, 2.6, 3 - 0.95 * squat);
        oval(c, milk, 7 * s - 0.6, -3, 1);
        oval(c, "#ff9668", 11 * s, 3, 3, 2);
      }
      path(c, "#ff7948", "#ac4237", 1.6, [-4, 2], [0, -1, 4, 2], [0, 6]);
      c.restore();
      for (const s of [-1, 1]) {
        line(c, navy, 8, [14 * s, y + 2], [24 * s, handY]);
        line(c, sun, 4.7, [14 * s, y + 2], [24 * s, handY]);
        line(c, navy, 8, [25 * s, handY - 3], [28 * s, handY + 4]);
        line(c, rose, 4.7, [25 * s, handY - 3], [28 * s, handY + 4]);
      }
      if (sin(phase) >= 0) rope();
    },
    function kangarooLeap({ c, t, ink }) {
      const u = min(1, max(0, (t - 0.162) / 0.654)),
        lift = 4 * u * (1 - u);
      const squat = pop(t, 0.142, 0.103) + pop(t, 0.838, 0.095);
      const x =
        -29 + 61 * u + 2 * ease(t, 0.01, 0.162) + 2 * ease(t, 0.818, 0.993);
      const y = 10.8 - 19.14 * lift + 2.67 * squat;
      ink({
        y: -0.069 * lift + 0.037 * squat,
        rotate: 0.038 * (2 * u - 1) * lift,
      });
      line(c, "#80bf71", 3.48, [-53, 26], [52, 26]);
      oval(c, "#54648689", x, 24, 15 - 7 * lift, 2.5);
      path(
        c,
        "#7076a1",
        navy,
        2.18,
        [-13, 25],
        [-10, 19],
        [-4, 13],
        [5, 13],
        [13, 20],
        [14, 25],
      );
      shape(c, "#b1bfd3", [-9, 20], [-4, 14], [4, 14], [-1, 19]);
      shape(c, "#4e5279", [6, 16], [12, 21], [13, 24], [5, 24]);
      for (const s of [-1, 1]) {
        const dust = pop(t, s < 0 ? 0.21 : 0.871, 0.083);
        if (dust > 0)
          oval(
            c,
            milk,
            x - 13 - 7 * dust,
            22 - 4 * dust,
            3.48 * dust,
            2.57 * dust,
          );
      }
      pose(
        c,
        x,
        y,
        0.185 * (2 * u - 1) * lift,
        0.944 + 0.059 * squat,
        0.946 - 0.183 * squat,
      );
      const swing = ease(t, 0.586, 0.796);
      const tip = 10 - 9 * lift + 1.67 * sin(16 * t) - 14 * swing;
      path(
        c,
        "#db8047",
        navy,
        2.17,
        [-6, -4],
        [-22, -3, -20, 7 - 8 * swing, -31, tip],
        [-23, 17 - 11 * lift - 13 * swing, -16, 7, -5, 8],
      );
      const foot = 13 - 7 * lift;
      line(c, navy, 7.38, [2, 5], [2 + 5 * lift, foot], [11 + 5 * lift, foot]);
      line(
        c,
        "#c87041",
        4.12,
        [2, 5],
        [2 + 5 * lift, foot],
        [11 + 5 * lift, foot],
      );
      path(
        c,
        "#ee9954",
        navy,
        2.45,
        [-11, 3],
        [-13, -6, 0, -5, 3, -12],
        [10, -8],
        [8, -4, 13, 7, 3, 11],
        [-6, 13, -11, 9, -11, 3],
      );
      oval(c, "#ffe4ad", 4, 3, 4.56, 7.45, null, 0, -0.14);
      path(
        c,
        "#f7aa63",
        navy,
        2.17,
        [-11, 8],
        [-15, -2, -5, -6, 0, 1],
        [4, 6, -3, 9, -6, 10],
        [-5, 12 - 3 * lift],
        [4 - 8 * lift, 12 - 3 * lift],
        [9 - 8 * lift, 13 - 3 * lift, 7 - 8 * lift, 15 - 3 * lift],
        [-9 - 5 * lift, 15 - 3 * lift],
        [-12 - 6 * lift, 13 - 3 * lift, -11, 8],
      );
      line(c, navy, 6.17, [5, -2], [12, -1 - 3 * lift], [14, 2 - 4 * lift]);
      line(
        c,
        "#ed8d49",
        3.41,
        [5, -2],
        [12, -1 - 3 * lift],
        [14, 2 - 4 * lift],
      );
      pose(c, 7, -9.16, -0.113 * lift + 0.089 * sin(15 * t));
      for (let j = 0; j < 2; j++) {
        const ex = -4 + 6 * j;
        pose(c, ex, -5, -0.478 - 0.713 * lift + 0.47 * j);
        oval(c, "#e9894a", 0, -4, 3.59, 7.42, navy, 1.86);
        oval(c, "#ffce8d", 0, -5, 1.37, 4.52);
        c.restore();
      }
      path(
        c,
        "#ffa958",
        navy,
        2.24,
        [-8, 0],
        [-9, -11, 6, -11, 9, -2],
        [18, -1, 14, 4],
        [11, 10, -6, 10, -8, 0],
      );
      oval(c, "#ffe4ad", 8.5, 2.5, 6.33, 3.76);
      oval(c, navy, 14.26, 0.34, 2.85, 2.33);
      oval(c, navy, 2, -2, 2.27, 2.79);
      oval(c, milk, 2.7, -2.9, 0.885);
      line(c, navy, 1.62, [6, 3], [8, 5, 11, 3]);
      c.restore();
      c.restore();
    },
  ],
  coffee: [
    function icedLatte({ c, t, ink }) {
      const cream = ease(t, 0.09, 0.59),
        stir = sin(t * tau * 2.7);
      const clink = pop(t, 0.29, 0.115) + pop(t, 0.62, 0.12);
      const height = 4 + 18 * cream;
      ink({ y: -0.026 * clink, rotate: 0.024 * stir * (1 - cream * 0.6) });
      oval(c, "#562b4880", 0, 24, 35, 4.5);
      for (const s of [-1, 1]) {
        const u = ease(t, 0.06 + (s + 1) * 0.035, 0.71);
        pose(
          c,
          s * (18 + 15 * u),
          17 - 18 * 4 * u * (1 - u),
          s * (0.5 + 2.7 * u),
        );
        oval(c, "#ae5637", 0, 0, 7.3, 10, navy, 2.6);
        line(c, "#542938", 2.6, [-1, -7], [6, -4, -6, 3, 1, 7]);
        line(c, "#ffb472", 2.1, [-4, -4], [-5, -2, -5, 1]);
        c.restore();
      }
      const glass = [
        [-19, -12],
        [19, -12],
        [15, 20],
        [14, 24, 11, 24],
        [-11, 24],
        [-14, 24, -15, 20],
      ];
      path(c, "#b3f3ef", navy, 3, ...glass);
      c.save();
      c.clip();
      rect(c, "#713142", -16, -10, 32, 31, 3);
      shape(
        c,
        "#b95a36",
        [-17, -10],
        [17, -10],
        [16, 11],
        [9, 7, -4, 16, -16, 10],
      );
      shape(
        c,
        "#ffc276",
        [-17, -11],
        [17, -11],
        [17, -11 + height * 0.6],
        [9, -16 + height, 6, -9 + height, 4, -7 + height],
        [-3, -0.5 + height, -7, 1, -5, -6 + height * 0.64],
        [-1, -10 + height * 0.23, -14, -2 + height, -17, -8],
      );
      line(c, "#ffe2aa", 3.5, [-5, -5], [13, -2, -11, 3 * cream, 2, 8 * cream]);
      c.restore();
      line(c, "#fffaf3", 2.4, [-14, -7], [-12, 9]);
      oval(c, "#552739", 0, -11, 19, 5.8, navy, 2.5);
      oval(c, "#db8247", 0, -11, 16, 4);
      const px = 10 + stir * 3;
      const straw = [
        [4, -8],
        [px, -24],
        [px + 10, -26],
      ];
      line(c, navy, 7, ...straw);
      line(c, mint, 4.1, ...straw);
      for (let i = 0; i < 3; i++) {
        pose(
          c,
          (i - 1) * 10 + 1.5 * sin(16 * t + i),
          -11 - 2 * (i === 0) - clink * (3 - i),
          0.48 * cos(t * 11 + i * 3),
        );
        rect(c, "#96daf0", -4.5, -4.5, 9, 9, 2.5, "#5b7489", 1.8);
        line(c, "#fff9e5", 2, [-2, 1], [-2, -2], [0.4, -2]);
        c.restore();
      }
      line(c, milk, 2.5, [-17, -9], [-10, -4, 10, -4, 17, -9]);
      oval(c, milk, 0, 7, 8.2, 8.2, "#713444", 2);
      oval(c, "#873e37", 0, 7, 3.8, 6, null, 0, 0.55);
      line(c, "#ffbb72", 1.7, [2, 3], [-2, 5, 2, 9, -2, 11]);
      for (const s of [-1, 1]) {
        const u = frac(t * 1.9 + 0.13 * s);
        if (u > 0.02)
          oval(
            c,
            "#ffbd78",
            s * (16 + 8 * u),
            -11 - 11 * 4 * u * (1 - u),
            2.25 * sin(PI * u),
            3.4 * sin(PI * u),
            null,
            0,
            0.46 * s,
          );
      }
    },
  ],
  diamond: [
    function velvetRingBox({ c, t, ink }) {
      const lid = ease(t, 0.085, 0.32) - ease(t, 0.76, 0.94);
      const rise = ease(t, 0.18, 0.41) - ease(t, 0.65, 0.86);
      const spring = pop(t, 0.4, 0.105) - 0.5 * pop(t, 0.515, 0.08);
      const shine = pop(t, 0.505, 0.108);
      ink({ y: -0.039 * rise, scale: 1 + 0.028 * shine });
      oval(c, "#461d4288", 0, 25, 34, 3.8);
      pose(c, 0, 5, 0, 1, 0.14 + 0.86 * lid);
      rect(c, "#bd316b", -29, -32, 58, 35, 10, navy, 3);
      rect(c, "#ff778c", -25, -28, 50, 26, 8);
      rect(c, "#682349", -22, -25, 44, 24, 7);
      line(c, "#ffada4", 2.4, [-22, -25], [-18, -28, -9, -28]);
      c.restore();
      rect(c, "#c82f64", -30, 6, 60, 18, 6, navy, 3);
      rect(c, "#ff6282", -31, 3, 62, 13, 6, navy, 2.6);
      oval(c, "#652344", 0, 8, 25, 5);
      pose(
        c,
        0,
        8 - 5 * rise - 2 * spring,
        0.07 * sin(11 * t),
        0.35 + 0.65 * rise,
      );
      c.globalAlpha *= rise;
      oval(c, null, 0, 4, 13, 13, "#743344", 8);
      oval(c, null, 0, 4, 13, 13, "#ffb83e", 5);
      line(c, "#fff69d", 2.5, [-12, 7], [-15, -2, -5, -6]);
      for (const s of [-1, 1]) {
        line(c, sun, 4, [s * 7, -5], [s * 13, -12]);
      }
      const L = [-17, -16],
        R = [17, -16],
        T = [0, -2];
      const a = [-10, -24],
        b = [10, -24],
        l = [-7, -16],
        r = [7, -16],
        m = [0, -24];
      path(c, "#6ee5fa", "#202958", 3, L, a, b, R, T);
      shape(c, "#f0ffff", L, a, l);
      shape(c, "#afecff", l, m, r);
      shape(c, "#2187d1", m, b, r);
      shape(c, "#fcffef", b, R, r);
      shape(c, "#518ae1", L, l, T);
      shape(c, "#2750b8", r, R, T);
      shape(c, "#c8ffff", l, [-2, -16], T);
      line(c, "#fafcff", 1.7, L, R);
      line(c, "#ecfefd", 1.7, a, b);
      star(c, 12, -19, 10 * shine, milk, 0.21);
      c.restore();
      path(
        c,
        "#ff6183",
        navy,
        2.5,
        [-29, 9],
        [-4, 14, 29, 9],
        [28, 18],
        [26, 24, 21, 24],
        [-21, 24],
        [-27, 24, -28, 18],
      );
      line(c, "#ff9e94", 2.6, [-23, 15], [-11, 16]);
      rect(c, sun, -6, 13, 12, 8, 2.6, navy, 2);
      line(c, "#fff2a6", 2, [-3, 15], [2, 15]);
      if (lid < 1) {
        pose(c, 0, 9 - 6 * lid, 0, 1, 1 - lid);
        rect(c, rose, -31, -16, 62, 19, 6, navy, 2.7);
        line(c, "#ffa388", 2.7, [-23, -11], [17, -11]);
        c.restore();
      }
      for (const s of [-1, 1]) {
        const u = pop(t, 0.5 + 0.065 * s, 0.17);
        star(
          c,
          s * (33 + 6 * u),
          -6 - 5 * u,
          9 * u,
          s === 1 ? mint : sun,
          s * 0.19,
        );
      }
    },
  ],
  traffic: [
    function taxiAtTheLights({ c, t, ink }) {
      const stop = ease(t, 0.01, 0.255);
      const go = ease(t, 0.48, 0.95);
      const brake = pop(t, 0.24, 0.073);
      const launch = pop(t, 0.61, 0.13);
      const green = ease(t, 0.425, 0.472);
      const amber = ease(t, 0.275, 0.315) * (1 - green);
      const x = -29 + 13 * stop + 43 * go;
      ink({
        x: 0.047 * launch - 0.02 * brake,
        rotate: -0.017 * launch + 0.02 * brake,
      });
      line(c, "#576387", 4.5, [-54, 24], [54, 24]);
      for (let j = 0; j < 6; j++) {
        const xx = -52 + frac(j / 6 - 0.38 * go) * 103;
        line(c, "#d6eeec", 2.4, [xx, 23], [xx + 6, 23]);
      }
      const pole = 30 - 60 * go;
      pose(c, pole, 0);
      rect(c, "#6292a3", -3, -4, 6, 28, 2, navy, 2.2);
      rect(c, "#91b6bf", -11, -27, 22, 39, 5, navy, 2.8);
      rect(c, "#303658", -9, -25, 18, 35, 4);
      for (let j = 0; j < 3; j++) {
        const y = -19 + 11.5 * j;
        const amount = [1 - ease(t, 0.275, 0.315), amber, green][j];
        const color = ["#ff4c65", sun, "#52ffad"][j];
        oval(c, ["#852c50", "#77533e", "#115458"][j], 0, y, 5, 5, navy, 1.8);
        c.save();
        c.globalAlpha *= amount;
        oval(c, color, 0, y, 5.5);
        oval(c, milk, -1.6, y - 1.7, 1.8);
        c.globalAlpha *= 0.23;
        oval(c, color, 0, y, 9);
        c.restore();
      }
      c.restore();
      const flash = pop(t, 0.487, 0.11);
      for (const s of [-1, 1]) {
        c.save();
        c.globalAlpha *= flash;
        line(c, mint, 2.8, [pole + 14 * s, 3], [pole + 20 * s, 1]);
        line(c, mint, 2.8, [pole + 13 * s, 7], [pole + 16 * s, 10]);
        c.restore();
      }
      pose(c, x, 11);
      pose(c, 0, 1 + 1.4 * brake, 0.075 * brake - 0.065 * launch);
      rect(c, milk, -9, -22, 13, 6, 2.5, navy, 2.2);
      path(
        c,
        "#ffbd39",
        navy,
        2.7,
        [-23, -5],
        [-15, -7],
        [-11, -16, -7, -17],
        [6, -17],
        [10, -17, 16, -6],
        [24, -3],
        [26, -1, 25, 6],
        [23, 8, -22, 8],
        [-27, 7, -23, -5],
      );
      path(c, "#68cbee", navy, 2.2, [-13, -6], [-8, -14], [6, -14], [12, -6]);
      line(c, navy, 2.5, [-2, -14], [-2, -6]);
      line(c, milk, 2.1, [4, -12], [6, -9]);
      rect(c, "#ff8250", -23, 3, 47, 4, 1.8);
      for (let i = 0; i < 5; i++)
        rect(c, i % 2 ? milk : navy, -9 + i * 4, -2.7, 4, 4, 0.3);
      rect(c, "#ff4f64", -24, -2, 5, 5, 2);
      oval(c, "#fff6b0", 22, 0.2, 3.6, 2.6);
      c.restore();
      for (const side of [-1, 1]) {
        pose(c, 14 * side, 7, x * 0.16);
        oval(c, navy, 0, 0, 6.3);
        oval(c, "#a2c2d5", 0, 0, 3.4);
        line(c, milk, 1.8, [-1.3, 0], [1.3, 0]);
        c.restore();
      }
      c.restore();
    },
  ],
};

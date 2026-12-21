const { sin, cos, PI } = Math;
const tau = 2 * PI;
const midnight = "#29213f",
  berry = "#75233f",
  rose = "#ff5279",
  cream = "#fff7d8";
const gold = "#ffc846",
  mint = "#62e8cc",
  pool = "#205072",
  ice = "#d7ffff";
const sides = [-1, 1];

function ease(t, a, b) {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}
function beat(t, center, radius) {
  return 1 - ease(Math.abs(t - center), 0, radius);
}
function at(c, x, y, rotation, sx, sy, draw) {
  c.save();
  c.translate(x, y);
  if (rotation) c.rotate(rotation);
  c.scale(sx, sy);
  draw();
  c.restore();
}
function paint(c, fill, stroke, width) {
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function path(c, fill, stroke, width, first, ...pieces) {
  c.beginPath();
  c.moveTo(...first);
  for (const p of pieces) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  paint(c, fill, stroke, width);
}
const line = (c, color, width, ...p) => path(c, null, color, width, ...p);
const shape = (c, color, ...p) => path(c, color, null, 0, ...p);
function oval(c, x, y, w, h, fill, stroke, width = 2.5, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  paint(c, fill, stroke, width);
}
function box(c, x, y, w, h, r, fill, stroke, width = 2.5) {
  const a = x + w,
    b = y + h;
  path(
    c,
    fill,
    stroke,
    width,
    [x + r, y],
    [a - r, y],
    [a, y, a, y + r],
    [a, b - r],
    [a, b, a - r, b],
    [x + r, b],
    [x, b, x, b - r],
    [x, y + r],
    [x, y, x + r, y],
  );
}
function heart(c, x, y, r, angle = 0) {
  if (r < 0.2) return;
  at(c, x, y, angle, r / 10, r / 10, () => {
    path(
      c,
      rose,
      berry,
      2.3,
      [0, 9],
      [-18, -2, -7, -14, 0, -6],
      [7, -14, 18, -2, 0, 9],
    );
    oval(c, -4.6, -4, 2, 1.5, cream);
  });
}
function print(c, x, y, size, angle) {
  if (size < 0.01) return;
  at(c, x, y, angle, size, size, () => {
    path(
      c,
      "#f32957",
      berry,
      1.8,
      [-15, -1],
      [-9, -2, -6, -11, 0, -6],
      [6, -11, 9, -2, 15, -1],
      [9, 12, -8, 12, -15, -1],
    );
    shape(c, cream, [-12, -1], [-4, -3, 4, -3, 12, -1], [6, -1, 2, 4, -12, -1]);
    line(c, "#ff97ab", 1.9, [-5, 4], [-2, 5, 2, 5]);
  });
}
function twinkle(c, x, y, r, color = cream) {
  if (r < 0.1) return;
  at(c, x, y, 0, r / 9, r / 9, () => {
    shape(
      c,
      color,
      [0, -10],
      [1, -1, 9, 0],
      [1, 1, 0, 10],
      [-1, 1, -9, 0],
      [-1, -1, 0, -10],
    );
  });
}
function note(c, x, y, r, angle, color = gold) {
  if (r < 0.05) return;
  at(c, x, y, angle, r, r, () => {
    line(c, midnight, 6, [1, 5], [1, -9], [8, -5]);
    oval(c, -3, 5, 6.5, 5.5, midnight);
    line(c, color, 3.6, [1, 5], [1, -9], [8, -5]);
    oval(c, -3, 5, 5.2, 4, color, null, 0, -0.42);
  });
}

export default {
  kiss: [
    ({ c, t, ink }) => {
      const meet = ease(t, 0.1, 0.41) - ease(t, 0.56, 0.88);
      const press = beat(t, 0.45, 0.105),
        shut = ease(t, 0.28, 0.39) - ease(t, 0.57, 0.74);
      const float = ease(t, 0.39, 0.82);
      ink({ scaleX: 1 - 0.037 * press, y: -0.049 * press });
      for (const side of sides) {
        const left = side < 0;
        const coat = left ? "#ffa34b" : "#4be2d4";
        const deep = left ? "#a03a40" : "#245082";
        const fin = left ? "#fa5e49" : "#3c98ef";
        const wag = sin(31 * t + side) * (0.9 - 0.52 * meet);
        const x = 27 - 7 * meet - 1.2 * press;
        const y = 5 + 3 * sin(tau * (t + 0.1 * side)) * (1 - meet);
        at(
          c,
          side * x,
          y,
          side * (0.07 + 0.16 * (1 - meet) * cos(13 * t)),
          -side,
          1,
          () => {
            at(c, -11, 0, 0.31 * wag, 0.79 - 0.11 * wag, 1, () => {
              path(
                c,
                fin,
                deep,
                2.4,
                [3, 0],
                [-16, -19, -17, -8, -14, 0],
                [-18, 11, -14, 17, 3, 0],
              );
              line(c, cream, 1.8, [-11, -4], [-6, 0], [-11, 4]);
            });
            path(c, fin, deep, 2, [-9, -7], [-10, -19, 2, -21, 8, -9]);
            oval(c, 0, 0, 15 - press, 13 + press, coat, deep);
            shape(
              c,
              cream,
              [-12, -6],
              [-7, -11, -4, -11],
              [-10, 1, -4, 11],
              [-9, 9, -12, 6],
              [-15, -1, -12, -6],
            );
            oval(c, -4, 5 + wag, 6, 3.7, fin, deep, 1.7, -0.32 * wag);
            line(c, cream, 2.4, [-4, -9], [0, -11, 5, -9]);
            if (shut > 0.55) line(c, midnight, 2.7, [5, -5], [8, -1, 11, -5]);
            else oval(c, 8, -3, 2.7, 3.3 * (1 - shut), midnight);
            oval(c, 7, 4, 4, 2.3, "#ff798c");
            path(
              c,
              rose,
              berry,
              1.65,
              [14, -1],
              [20 + meet, -6, 22, -1, 19, 1],
              [22, 3, 19, 7, 14, 3],
            );
          },
        );
        const u = (t + 0.32 * (side + 1)) % 1;
        const bubble = ease(u, 0, 0.1) * (1 - ease(u, 0.82, 1));
        if (bubble > 0.01)
          at(
            c,
            side * (43 + 3 * sin(9 * t)),
            -10 - 15 * u,
            0,
            bubble,
            bubble,
            () => {
              oval(c, 0, 0, 4 - 2 * u, 4 - 2 * u, "#7ecdf4", pool, 1.7);
              oval(c, -1, -1, 1.2, 1.2, ice);
            },
          );
      }
      heart(
        c,
        3 * sin(8 * t),
        -6 - 17 * float,
        (9 + 3 * press) * ease(t, 0.32, 0.43) * (1 - ease(t, 0.72, 0.93)),
        0.17 * sin(11 * t),
      );
    },

    ({ c, t, ink }) => {
      const turn = ease(t, 0.06, 0.27) - ease(t, 0.74, 0.94);
      const dab = ease(t, 0.2, 0.36) - ease(t, 0.38, 0.51);
      const smack = beat(t, 0.39, 0.1);
      const stain = ease(t, 0.33, 0.43) + 0.16 * beat(t, 0.47, 0.08);
      ink({ rotate: 0.035 * dab, scale: 1 + 0.045 * smack });
      at(c, 11 + 3 * smack, 0, 0.07 * smack - 0.14, 1, 1, () => {
        box(c, -7, 17, 14, 10, 3, "#f79271", berry);
        oval(c, 0, 0, 26, 23, "#ffb952", berry, 3);
        oval(c, 0, -1, 21.8, 19, "#82cde7", "#c45b4a", 2);
        shape(
          c,
          "#baf6ff",
          [-21, -4],
          [-16, -18, -1, -19],
          [9, -18],
          [-12, 14],
          [-19, 9, -21, -4],
        );
        line(c, "#f5ffff", 3, [-15, -9], [-11, -14, -6, -14]);
        line(c, ice, 2.6, [10, 11], [16, 3]);
        print(c, 0, 0, 1.07 * stain, -0.16);
      });
      at(
        c,
        -29 + 19 * dab,
        5 - 3 * dab,
        0.21 + 0.93 * dab + 0.06 * sin(14 * t),
        1,
        1,
        () => {
          const tip = -8 - 20 * turn;
          path(
            c,
            rose,
            berry,
            2.5,
            [-7, 1],
            [-7, tip + 8],
            [-6, tip - 4, 7, tip - 2, 7, tip + 3],
            [7, 1],
          );
          oval(c, 0.3, tip + 4, 7.2, 3.5, "#ffb0b9", null, 0, -0.52);
          line(c, "#c62d53", 2.5, [4, tip + 8], [4, 0]);
          box(c, -9, -7, 18, 15, 2, gold, berry);
          box(c, -11, 1, 22, 20, 3, "#4e355d", midnight);
          box(c, -8, 4, 5, 13, 2, "#a3769d");
          line(c, cream, 2.4, [-6, -4], [-6, -1]);
          line(c, "#f29277", 2.3, [-9, 14], [9, 14]);
        },
      );
      twinkle(c, 39, -15, 8 * beat(t, 0.52, 0.16));
      twinkle(c, 43, 6, 5.5 * beat(t, 0.61, 0.17), gold);
    },

    ({ c, t, ink }) => {
      const lean = ease(t, 0.07, 0.39) - ease(t, 0.57, 0.89);
      const press = beat(t, 0.465, 0.13),
        squeeze = lean + 0.19 * press;
      const lift = ease(t, 0.37, 0.8);
      ink({ scaleX: 1 - 0.045 * press, y: -0.027 * press });
      at(
        c,
        29 - 7 * lean + 1.7 * press,
        4 - 2 * squeeze,
        0.14 - 0.2 * lean,
        0.84,
        0.86 - 0.04 * press,
        () => {
          for (const s of sides) {
            oval(c, 19 * s, -14, 10, 10, "#e18a52", "#5e3341");
            oval(c, 19 * s, -14, 5.8, 5.8, "#ffa595");
          }
          oval(c, 0, 1, 27, 21, "#f5b66f", "#5e3341", 3);
          line(c, "#ffde91", 3, [-15, -12], [-10, -16, -5, -16]);
          for (const s of sides) {
            if (lean > 0.78 || t > 0.43)
              line(
                c,
                midnight,
                2.8,
                [11 * s - 3, -3],
                [11 * s, -8, 11 * s + 3, -3],
              );
            else oval(c, 11 * s, -4, 2.8, 3.5, midnight);
            oval(c, 17 * s, 4, 4 + 2 * squeeze, 3.6, "#ff827e");
          }
          oval(c, 0, 7, 10.5, 8.7, cream);
          oval(c, 0, 3, 4.2, 3.1, "#583442");
          line(c, "#583442", 2, [-5, 9], [-3, 12, 0, 8], [3, 12, 5, 9]);
          print(c, -18, 4, 0.58 * ease(t, 0.43, 0.56), 0.19);
          for (const s of sides) {
            const y = 19 - 3 * lean + s * 1.2 * sin(14 * t);
            oval(c, s * 17, y, 8.3, 9, "#f8c884", "#633542");
            oval(c, s * 17, y, 4.1, 3.7, "#eb866a");
          }
        },
      );
      at(c, -32 + 12 * lean, 3 - 2 * lean, -0.08 + 0.13 * lean, 1, 1, () => {
        oval(c, -15, -10, 9, 10, "#833c53", midnight);
        path(
          c,
          "#ffbf8d",
          "#613349",
          2.5,
          [-14, -9],
          [-7, -25, 16, -24, 17, -8],
          [23, -4, 22, -1, 17, 0],
          [18, 11, 12, 19, 2, 20],
          [-16, 17, -22, 4, -14, -9],
        );
        path(
          c,
          "#813950",
          midnight,
          2.4,
          [-13, 12],
          [-22, 6, -26, -14, -10, -21],
          [0, -26, 17, -23, 19, -12],
          [12, -7, 4, -12, 1, -13],
          [-6, -6, -7, 4, -13, 12],
        );
        line(c, "#c97467", 3, [-13, -13], [-9, -18, -2, -18]);
        oval(c, -11, 3, 4.6, 5.4, "#ffa67a", "#613349", 1.7);
        oval(c, 2, 4, 6, 3.5, "#ff7d7f");
        if (lean > 0.34) line(c, midnight, 2.5, [6, -6], [9, -2, 13, -6]);
        else oval(c, 10, -5, 2.2, 2.9, midnight);
        const tip = 21 + 4 * lean - 2 * press;
        path(
          c,
          rose,
          berry,
          2,
          [12, 5],
          [17, 0, tip, 0, tip, 4],
          [tip + 1, 10, 17, 11, 12, 5],
        );
        line(c, berry, 1.7, [15, 5], [tip, 5]);
      });
      heart(
        c,
        3 + 4 * lift,
        -9 - 13 * lift,
        (8 + 3 * press) * ease(t, 0.26, 0.41) * (1 - ease(t, 0.76, 0.94)),
        0.16,
      );
    },

    ({ c, t, ink }) => {
      const bow = ease(t, 0.08, 0.43) - 0.83 * ease(t, 0.65, 0.95);
      const ripple = ease(t, 0.39, 0.92);
      const nod = beat(t, 0.49, 0.1);
      ink({ y: -0.03 * nod, scaleX: 1 + 0.025 * bow });
      for (const s of sides) {
        const bob = 1.4 * sin(11 * t + 2 * s) * (1 - bow);
        at(c, s * (28 - 5 * bow), bob, 0, -s, 1, () => {
          line(c, "#48b8db", 3.2, [-24, 22], [3, 22, 17 + 8 * ripple, 22]);
          line(c, ice, 2.4, [-13 - 8 * ripple, 26], [-3, 26]);
          const x = 5 + 9 * bow,
            y = -12 + 2 * nod;
          const neck = [
            [8, 12],
            [12, 8, 21, 7, 21, 15],
            [14, 9, -10, -2, -4, -13],
            [-1, -21, x - 4, -20, x, y],
          ];
          line(c, pool, 12, ...neck);
          line(c, "#fff6eb", 7.2, ...neck);
          path(
            c,
            "#fff9df",
            pool,
            2.5,
            [-24, 1],
            [-17, 6, -12, -1, -2, 3],
            [7, 2, 17, 5, 19, 14],
            [11, 24, -17, 23, -24, 1],
          );
          path(
            c,
            "#b7dcf0",
            pool,
            2,
            [-15, 5],
            [-4, 7, -3, 1, 9, 11],
            [-2, 19, -13, 12, -15, 5],
          );
          line(c, cream, 2.3, [-10, 8], [-6, 11, 0, 11]);
          oval(c, x - 2, y, 7.5, 6, "#fff9df", pool, 2.1);
          path(
            c,
            "#ff922e",
            "#86423a",
            1.6,
            [x + 3, y - 1],
            [x + 10, y + 3],
            [x + 3, y + 4],
          );
          if (bow > 0.8)
            line(c, midnight, 2, [x - 4, y - 1], [x - 2, y + 1, x, y - 1]);
          else oval(c, x, y - 1, 1.6, 1.9, midnight);
          oval(c, x - 5, y + 2, 2, 1.3, "#ffafad");
        });
      }
      heart(
        c,
        0,
        -18 - 6 * ripple,
        (7.4 + nod) * ease(t, 0.32, 0.45) * (1 - ease(t, 0.63, 0.9)),
      );
    },
  ],

  rabbit: [
    ({ c, t, ink }) => {
      const travel = ease(t, 0.09, 0.85);
      const air = sin(PI * travel);
      const push = beat(t, 0.16, 0.105) + beat(t, 0.81, 0.11);
      const kick = beat(t, 0.44, 0.25);
      const flick = sin(18 * t) * 0.19;
      ink({ y: 0.046 * push - 0.043 * air, scaleY: 1 - 0.038 * push });
      at(c, -19 + 5 * travel, -4, -0.4 + 0.35 * travel, 1, 1, () => {
        path(
          c,
          gold,
          "#99433e",
          2.2,
          [1, -22],
          [-15, -5, -4, 15, 18, 10],
          [9, 29, -21, 21, -22, 1],
          [-23, -12, -13, -22, 1, -22],
        );
        line(c, cream, 3, [-17, -5], [-18, 5, -13, 10]);
      });
      for (const [x, y, k] of [
        [34, -14, 6],
        [46, 3, 4],
        [-48, 13, 4],
        [0, 20, 4],
      ]) {
        twinkle(
          c,
          x - 7 * travel,
          y,
          k * (0.64 + 0.33 * cos(18 * t + x)),
          k === 6 ? gold : cream,
        );
      }
      const x = -18 + 48 * travel;
      const y = 10 - 12 * air + 2 * push;
      at(
        c,
        x,
        y,
        0.18 * (2 * travel - 1) + 0.07 * push,
        0.83 + 0.18 * air + 0.09 * push,
        0.92 - 0.15 * push,
        () => {
          const fur = "#fff9ed",
            edge = "#683955";
          oval(c, -19 - kick * 4, 0, 7, 6.2, "#ece7ff", edge);
          at(c, -12, 7, 0.1 + 1.18 * (1 - kick), 1, 1, () => {
            oval(c, -7, -1, 12, 5, "#f8eafe", edge, 2.5);
            oval(c, -13, -1, 3, 2, "#ffb7b4");
          });
          oval(c, -5, 2, 15 + 4 * kick, 12, fur, edge);
          oval(c, -9, 4, 8.5, 8, "#f0d9e6");
          oval(c, 9 + 9 * kick, 9, 9, 4.8, fur, edge, 2.4, -0.4 * kick);
          for (const i of [0, 1]) {
            const angle = -0.18 - 0.53 * air - 0.56 * i + flick * (i ? -1 : 1);
            at(c, 8 - i * 4, -7, angle, 1, 1, () => {
              oval(c, 0, -10, 5.2, 13.8, i ? "#ffe5ee" : fur, edge);
              oval(c, 0, -11, 2.2, 9, "#ff9fa5");
            });
          }
          oval(c, 11, -1, 13.5, 11.7, fur, edge);
          if (push > 0.72) line(c, midnight, 2.5, [11, -3], [14, -1, 17, -3]);
          else {
            oval(c, 14, -3, 3, 3.6, midnight);
            oval(c, 14.6, -4, 1.1, 1.1, cream);
          }
          oval(c, 10, 3, 4, 2.5, "#ffacaa");
          oval(c, 23, 0, 2.2, 1.8, "#d3516b");
          line(c, edge, 1.6, [23, 2], [22, 5, 19, 3]);
        },
      );
    },
  ],

  umbrella: [
    ({ c, t, ink }) => {
      const sail = ease(t, 0.02, 0.98);
      const rock = sin(17 * t) * 0.099;
      const jump = beat(t, 0.39, 0.15) + 0.57 * beat(t, 0.72, 0.11);
      const land = beat(t, 0.535, 0.1) + 0.47 * beat(t, 0.82, 0.09);
      const bob = sin(17 * t + 0.6) * 1.4 + 2 * land;
      ink({ rotate: rock * 0.23, y: 0.04 * land });
      for (const s of sides) {
        const reach = (t * 2.1 + 0.22 * s + 1) % 1;
        const width = 3.4 * sin(PI * reach);
        if (width < 0.1) continue;
        const x = s * (23 + 16 * reach);
        line(
          c,
          "#44bdd9",
          width,
          [x - 11, 20 + 6 * reach],
          [x, 17 + 6 * reach, x + 10, 20 + 6 * reach],
        );
      }
      at(c, -12 + 24 * sail, bob, rock, 1, 1, () => {
        const hook = [
          [0, 14],
          [0, -17],
          [0, -26, 15, -26, 15, -17],
          [15, -14],
        ];
        line(c, "#673943", 6, ...hook);
        line(c, "#ffa947", 3.3, ...hook);
        line(c, cream, 1.7, [3, -21], [7, -23, 10, -22]);
        line(c, "#6d4343", 2.5, [0, 14], [33, -2]);
        line(c, "#6d4343", 2.5, [0, 14], [-33, -2]);
        at(
          c,
          -13,
          -4 - 6 * jump,
          0.14 * sin(16 * t),
          1 + 0.09 * land,
          1 - 0.14 * land,
          () => {
            for (const s of sides) {
              oval(c, s * 7, -5, 5.8, 6, "#91eb73", "#195052");
              oval(c, s * 7, -5, 3.8, 4, cream);
              oval(c, s * 7, -5, 2, 2.6, midnight);
            }
            oval(c, 0, 3, 13, 9.6, "#81e267", "#195052", 2.4);
            oval(c, 0, 6, 9, 5.3, "#e9ff9a");
            line(c, "#27504c", 2.1, [-4, 1], [0, 5 + 2 * jump, 4, 1]);
            for (const s of sides) oval(c, s * 8, 2, 2.8, 1.7, "#ff908a");
          },
        );
        path(
          c,
          "#f79831",
          "#774045",
          2.8,
          [-37, -4],
          [-30, 3, -18, -1],
          [-9, 4, 0, 0],
          [9, 4, 18, -1],
          [30, 3, 37, -4],
          [23, 30, -22, 30, -37, -4],
        );
        for (const s of sides) {
          path(
            c,
            gold,
            "#b94b37",
            1.6,
            [0, 20],
            [s * 14, 14, s * 18, -1],
            [s * 10, 4, 0, 0],
          );
          shape(
            c,
            "#ffe260",
            [s * 19, 1],
            [s * 28, 4, s * 34, 0],
            [s * 23, 15, 0, 20],
            [s * 13, 15, s * 19, 1],
          );
          line(c, cream, 2.6, [s * 22, 5], [s * 17, 10, s * 13, 11]);
        }
        oval(c, 0, 21, 2.7, 3, "#ef8441", "#633642", 1.8);
        for (const s of sides)
          oval(
            c,
            -13 + s * 7,
            1 - 2 * jump,
            3.7,
            3.2,
            "#b1ef78",
            "#195052",
            1.8,
          );
      });
      for (let i = 0; i < 5; i++) {
        const u = (2 * t + i * 0.22) % 1;
        const x = [-46, -29, 28, 46, 55][i] - 5 * u;
        const y = -26 + 35 * u;
        if (u > 0.005 && u < 0.995)
          line(c, "#73d9ff", 3 * sin(PI * u), [x, y], [x - 2, y + 5]);
      }
      const splash = ease(t, 0.45, 0.7);
      for (const s of sides) {
        const size = 3.3 * beat(t, 0.56, 0.14);
        if (size > 0.1)
          oval(
            c,
            s * (30 + 17 * splash),
            12 - 12 * sin(PI * splash),
            size * 0.7,
            size,
            ice,
            null,
            0,
            s * 0.45,
          );
      }
      line(
        c,
        "#6cdcff",
        3.5,
        [-26 + 9 * sail, 25],
        [-14, 21, 0, 25],
        [13, 28, 23 + 8 * sail, 24],
      );
    },
  ],

  voice: [
    ({ c, t, ink }) => {
      const vowel =
        0.72 * beat(t, 0.16, 0.13) +
        beat(t, 0.43, 0.2) +
        0.84 * beat(t, 0.75, 0.16);
      const y = 6 + 10 * vowel;
      ink({ scaleY: 1 + 0.054 * vowel, y: -0.036 * vowel });
      at(c, 0, 0, -0.064 * sin(12 * t), 1.08 - 0.14 * vowel, 1, () => {
        path(
          c,
          "#fa4166",
          berry,
          3,
          [-29, -2],
          [-18, -6 - y * 0.53, -11, -10 - y, 0, -3 - y],
          [11, -10 - y, 18, -6 - y * 0.53, 29, -2],
          [20, y + 11, -20, y + 11, -29, -2],
        );
        path(
          c,
          "#46142d",
          berry,
          2,
          [-22, -1],
          [-13, -1 - y * 0.75, 13, -1 - y * 0.75, 22, -1],
          [13, 1.3 * y, -13, 1.3 * y, -22, -1],
        );
        shape(
          c,
          cream,
          [-19, -2],
          [-9, -2 - y * 0.68, 10, -2 - y * 0.68, 19, -2],
          [12, -1 - y * 0.13, -12, -1 - y * 0.13, -19, -2],
        );
        shape(
          c,
          "#ff8a9b",
          [-14, y * 0.64],
          [-9, y * 0.3, 0, y * 0.51],
          [8, y * 0.26, 14, y * 0.64],
          [8, y * 1.02, -8, y * 1.02, -14, y * 0.64],
        );
        line(c, "#ffa7ad", 3, [-9, y + 2], [-4, y + 4, 3, y + 3]);
        line(
          c,
          "#ffacac",
          2.3,
          [-13, -5 - y * 0.68],
          [-10, -7 - y * 0.68, -7, -7 - y * 0.68],
        );
      });
      for (const s of sides) {
        const u = (t * 1.85 + 0.24 * s + 1) % 1;
        const size =
          (0.42 + 0.49 * sin(PI * u)) *
          ease(u, 0, 0.13) *
          (1 - ease(u, 0.87, 1));
        note(
          c,
          s * (32 + 14 * u),
          14 - 31 * u,
          size,
          s * 0.26 + 0.2 * sin(14 * t),
          s > 0 ? gold : mint,
        );
        line(c, cream, 3, [s * 34, 1], [s * (37 + 5 * vowel), 1]);
        line(
          c,
          "#ffad85",
          2.6,
          [s * 32, -8],
          [s * (34 + 4 * vowel), -11 - 2 * vowel],
        );
      }
    },

    ({ c, t, ink }) => {
      const shout = (u) =>
        Math.max(beat(u, 0.19, 0.13), beat(u, 0.45, 0.16), beat(u, 0.73, 0.13));
      const air = shout(t);
      ink({ x: 0.029 * air, rotate: -0.018 * air });
      at(c, -31 - 2 * air, 0, 0.08 - 0.12 * air, 1, 1, () => {
        path(
          c,
          "#e99961",
          "#6b3545",
          2.6,
          [-15, -10],
          [-9, -28, 14, -21, 15, -8],
          [21, -2, 20, 0, 15, 1],
          [13, 15, 3, 21, -8, 15],
          [-18, 9, -20, 0, -15, -10],
        );
        path(
          c,
          "#55364d",
          midnight,
          2.3,
          [-13, 11],
          [-25, 0, -19, -23, -3, -21],
          [4, -26, 16, -21, 19, -15],
          [19, -10, 6, -10, 2, -13],
          [-2, -5, -10, -3, -13, 11],
        );
        oval(c, -11, 2, 4, 5, "#ffaf75", "#6b3545", 1.7);
        if (air > 0.58) line(c, midnight, 2.6, [4, -9], [10, -6], [4, -4]);
        else oval(c, 7, -7, 2.4, 3, midnight);
        oval(c, 1, 3, 4.8, 3.2, "#f57868");
        oval(c, 13, 6, 4.3 + air, 2.2 + 4.7 * air, berry);
        oval(c, 13, 7 + air * 2, 2.9, 1.2 + 1.2 * air, rose);
      });
      at(c, 3 - 2 * air, 4, -0.14 - 0.12 * air, 0.94, 0.99, () => {
        path(
          c,
          "#5f639c",
          midnight,
          2.7,
          [-15, 5],
          [-4, 5],
          [-2, 18],
          [-11, 20],
        );
        box(c, -19, -6, 11, 12, 3, "#f35c44", midnight);
        path(
          c,
          "#ffd450",
          midnight,
          2.8,
          [-10, -7],
          [3, -9, 19, -21],
          [19, 19],
          [3, 9, -10, 7],
        );
        shape(c, "#ff9555", [-9, 4], [4, 4, 17, 0], [17, 17], [0, 8, -9, 6]);
        line(c, cream, 3, [-5, -5], [1, -5, 10, -10]);
        oval(c, 18, -1, 10, 20, "#fb694b", midnight, 2.7);
        oval(c, 19, -1, 6.5, 16, "#6a2b50", cream, 2);
        oval(c, 17 + 1.6 * air, -1, 3.8, 7.5, "#f79762", midnight, 1.6);
        oval(c, -12, 13, 7, 6, "#e99961", "#6b3545", 1.9);
        line(c, "#813c48", 1.5, [-12, 13], [-6, 13]);
      });
      for (let i = 0; i < 2; i++) {
        const amp = shout(t - 0.05 * (i + 1)),
          x = 35 + 10 * i + 3 * amp,
          h = 7 + 6 * i + 6 * amp;
        line(c, midnight, 6.1, [x, -h - 2], [x + 9 + 5 * amp, -2, x, h - 2]);
        line(
          c,
          i ? gold : cream,
          3.8,
          [x, -h - 2],
          [x + 9 + 5 * amp, -2, x, h - 2],
        );
      }
    },

    ({ c, t, fran, ink }) => {
      const song = 0.5 + 0.5 * sin(22 * t - 2),
        sway = sin(9 * t);
      const chorus = beat(t, 0.48, 0.24);
      ink({ y: -0.035 * song, rotate: 0.02 * sway });
      oval(c, 0, 11, 39, 8, "#359dd4", pool, 2.4);
      fran(-9 + 3 * sway, -4 - 2 * song, 1.04, 0.17 * sway, "sing");
      const micX = 12 + 4 * sway,
        micY = 1 - 2 * song;
      line(c, pool, 6, [micX + 9, micY + 9], [38, 23, 53, 7, 42, -3]);
      line(c, ice, 2.4, [micX + 9, micY + 9], [38, 23, 53, 7, 42, -3]);
      at(c, micX, micY, -0.15 + 0.12 * song, 1, 1, () => {
        line(c, midnight, 8, [0, -1], [14, 13]);
        line(c, "#5ab4d1", 4, [0, -1], [14, 13]);
        oval(c, 0, -2, 8, 10, "#7fcfef", pool, 2.5, 0.55);
        oval(c, -3, -3, 4.8, 8.2, ice, pool, 1.7, 0.57);
        for (let j = -1; j < 2; j++)
          oval(c, -3 - j * 1.8, -3 + j * 3.4, 1.1, 1.1, pool);
        oval(c, 10, 9, 6.6, 5.7, "#ffc087", "#713444", 2);
      });
      path(
        c,
        "#65dce8",
        pool,
        2.9,
        [-39, 10],
        [40, 10],
        [36, 21, 30, 27, 21, 27],
        [-21, 27],
        [-32, 27, -36, 20, -39, 10],
      );
      line(c, ice, 3.5, [-29, 17], [-26, 22, -20, 22]);
      for (const x of [-29, 26])
        for (let j = -1; j < 2; j++)
          oval(
            c,
            x + j * 6,
            7 + 3 * j * j + 1.8 * sin(t * 17 + x + j),
            7,
            6,
            ice,
          );
      box(c, -43, 8, 86, 7, 3.5, cream, pool, 2);
      for (const s of sides) {
        const p = (t * 1.6 + 0.26 * (s + 1)) % 1,
          r = 4 * sin(PI * p);
        if (r > 0.1) oval(c, s * 43, 3 - 23 * p, r, r, "#549fc5", ice, 1.4);
        note(
          c,
          s * (32 + 3 * sway),
          -13 - 4 * song,
          0.79 + 0.25 * chorus,
          0.17 * s,
          gold,
        );
      }
    },

    ({ c, t, ink }) => {
      const chorus = beat(t, 0.49, 0.15);
      ink({ y: -0.04 * chorus, scaleY: 1 + 0.035 * chorus });
      for (const i of [0, -1, 1]) {
        const sing = Math.max(
          chorus,
          beat(t, 0.2 + 0.078 * i, 0.095),
          beat(t, 0.78 - 0.076 * i, 0.12),
        );
        const y = i ? -1 : -6.6;
        at(
          c,
          26 * i,
          y - 4 * sing,
          -i * (0.09 + 0.13 * sing),
          i ? 0.95 : 1,
          i ? 0.95 : 1,
          () => {
            const feather = i < 0 ? "#ff99a0" : i > 0 ? "#78dcf2" : "#ffda59";
            path(
              c,
              feather,
              midnight,
              2.4,
              [-15, 3],
              [-16, -7, -10, -12, -4, -12],
              [-8, -19, -2, -18, 1, -13],
              [6, -19, 8, -15, 6, -11],
              [20, -7, 19, 14, 10, 18],
              [-12, 19],
              [-16, 16, -15, 3],
            );
            oval(c, 0, 10, 11, 9, cream);
            for (const s of sides) {
              if (sing > 0.47)
                line(c, midnight, 2.4, [s * 4, -4], [s * 6.5, -7, s * 9, -4]);
              else oval(c, s * 6, -4, 1.9, 2.5, midnight);
              oval(c, s * 10, 2, 3, 2, "#ff9178");
            }
            const h = 1 + 5 * sing;
            path(
              c,
              "#ff853e",
              "#7b3342",
              2,
              [-6, 1],
              [0, -2 - h * 0.39, 6, 1],
              [0, 3 + 1.6 * h, -6, 1],
            );
            shape(c, berry, [-4, 1], [4, 1], [0, 1 + 1.2 * h]);
          },
        );
      }
      for (const s of sides) {
        path(
          c,
          "#d35562",
          midnight,
          2.5,
          [0, 12],
          [s * 13, 5, s * 34, 8],
          [s * 30, 23],
          [s * 9, 21, 0, 27],
        );
        line(c, cream, 3, [0, 12], [s * 11, 5, s * 32, 8]);
        oval(
          c,
          s * 30,
          15,
          6,
          4,
          s < 0 ? "#ffb897" : "#adefff",
          midnight,
          1.8,
          -s * 0.78,
        );
        note(
          c,
          s * 46,
          -10 - 8 * beat(t, 0.49 + 0.1 * s, 0.26),
          0.68,
          s * 0.17,
          gold,
        );
      }
    },
  ],

  comet: [
    ({ c, t, ink }) => {
      const rush = ease(t, 0.025, 0.965);
      const hot = beat(t, 0.49, 0.29);
      const flicker = sin(35 * t);
      const x = -18 + 50 * rush;
      const y = -5.5 + 10.5 * rush + 2.7 * sin(PI * rush);
      const length = 24 + 39 * rush + 13 * hot + 3 * flicker;
      ink({ x: 0.043 * hot, rotate: 0.023 * hot });
      at(c, x, y, 0.13 - 0.16 * rush, 1, 1, () => {
        path(
          c,
          "#ff5545",
          "#812342",
          3,
          [-length, 1],
          [-length * 0.75, -8 + 3 * flicker, -26, -3, -length * 0.79, -15],
          [-22, -13, -19, -22, 1, -19],
          [26, -15, 27, 14, 3, 19],
          [-20, 24, -32, 5, -length * 0.79, 12],
          [-length * 0.58, 4, -length * 0.66, 1, -length, 1],
        );
        shape(
          c,
          "#ffae2c",
          [-length * 0.87, 0],
          [-25, -3, -19, -10, -30, -12],
          [-19, -11, -7, -19, 5, -15],
          [21, -11, 22, 12, 5, 16],
          [-13, 18, -15, 7, -33, 8],
          [-29, 1, -length * 0.72, 1, -length * 0.87, 0],
        );
        shape(
          c,
          "#fff696",
          [-length * 0.58, 0],
          [-14, -5, -16, -12, 1, -14],
          [22, -13, 22, 12, 2, 15],
          [-14, 16, -13, 4, -length * 0.58, 0],
        );
        at(c, 2, 0, 6.7 * rush - 0.6, 1, 1, () => {
          path(
            c,
            "#966594",
            "#542751",
            2.6,
            [-12, -4],
            [-5, -12],
            [4, -12],
            [12, -5],
            [11, 6],
            [4, 12],
            [-7, 10],
            [-13, 3],
          );
          shape(
            c,
            "#6e426e",
            [-11, 4],
            [-4, 6, 7, 4, 9, -5],
            [10, 5],
            [4, 11],
            [-6, 9],
          );
          for (const [a, b, r] of [
            [-5, -4, 3.5],
            [5, 0, 2.5],
            [-2, 6, 1.8],
          ]) {
            oval(c, a, b + 0.8, r, r * 0.82, "#d18aac");
            oval(c, a, b - 0.6, r, r * 0.82, "#582f5a");
          }
          line(c, "#ffc28d", 2.5, [-2, -9], [3, -9, 6, -6]);
        });
      });
      for (let i = 0; i < 5; i++) {
        const a = (i * 0.22 + t * 2.3) % 1,
          s = i % 2 ? 1 : -1;
        const px = x - 7 - (0.5 + 0.11 * i) * a * length;
        const py = y + s * (15 + 5 * sin(a * PI)) - 2 * a;
        const r = 2.6 * sin(PI * a);
        if (r > 0.16)
          oval(
            c,
            px,
            py,
            1.55 * r,
            r,
            i % 2 ? gold : "#ff7563",
            null,
            0,
            0.35 * s,
          );
      }
    },
  ],

  search: [
    ({ c, t, ink }) => {
      const rummage = cos((tau * (t - 0.11)) / 0.245),
        lean = sin((tau * (t - 0.11)) / 0.245);
      const toss =
        beat(t, 0.11, 0.06) + beat(t, 0.355, 0.06) + beat(t, 0.6, 0.06);
      ink({ x: 0.046 * rummage, rotate: 0.02 * lean });
      const skin = "#ffb580",
        shirt = "#6f8fef";
      at(c, -32, 15, 0.05 * rummage, 1, 1, () => {
        box(c, -15, -5, 35, 19, 8, shirt, midnight);
        line(c, "#b1cfff", 3, [-11, 4], [12, 4]);
        line(c, shirt, 10, [5, 1], [17, 9], [25, 3]);
      });
      at(
        c,
        -34 + 3 * rummage,
        -6 + 3 * lean,
        0.22 + 0.12 * rummage,
        1,
        1,
        () => {
          oval(c, 0, -1, 19, 19, "#63384d", midnight);
          oval(c, 2, 1, 17, 16, skin);
          shape(
            c,
            "#63384d",
            [-18, 1],
            [-17, -20, 13, -24, 18, -8],
            [8, -5, 1, -9],
            [4, -3],
            [-3, -4, -6, -10],
            [-9, -1, -18, 1],
          );
          oval(c, -15, 5, 4, 5, skin);
          for (const s of sides) {
            const x = 4 + 6 * s;
            oval(c, x, 2, 5, 5.7, cream);
            oval(c, x + 2, 4, 2.7, 3.5, midnight);
            line(c, midnight, 2.3, [x - 4, -4 - 2 * s], [x + 3, -4 + 2 * s]);
          }
          line(c, berry, 2.8, [3, 12], [6, 7, 10, 11]);
          oval(c, -6, 9, 3, 1.8, "#ff7f6b");
          const drop = beat(t, 0.45, 0.28);
          shape(
            c,
            ice,
            [-17, -8],
            [-26, -1 + drop * 5, -14, 3 + drop * 5, -17, -8],
          );
        },
      );
      at(c, 9, 4, 0.075 * rummage, 1, 1, () => {
        box(c, -20, 0, 48, 23, 7, "#ae365d", midnight);
        oval(c, 3, 0, 24, 10, "#49223d", rose, 4);
        line(c, shirt, 11, [-29, 10], [-26, -14, -13, -12]);
        const handX = 4 + 10 * rummage,
          handY = 1 - 16 * toss;
        line(
          c,
          skin,
          9,
          [-13, -12],
          [4 + 9 * rummage, -23 + 4 * lean, handX, handY],
        );
        oval(c, handX, handY, 6, 5, skin);
        oval(c, handX + 3.5, handY - 4, 4, 2.5, skin, null, 0, -0.4);
        shape(
          c,
          rose,
          [-21, 0],
          [-8, 11, 16, 11, 27, 0],
          [27, 16, 24, 22, 19, 22],
          [-13, 22],
          [-21, 21, -21, 15, -21, 0],
        );
        line(c, "#ffada1", 3, [-14, 11], [-2, 15, 16, 12]);
        box(c, 10, 11, 5, 7, 2, gold);
        oval(c, -20, 4, 6, 5, skin, "#803a4a", 1.6);
      });
      for (let i = 0; i < 3; i++) {
        const u = (t - 0.08 - 0.245 * i) / 0.36;
        if (u <= 0 || u >= 1) continue;
        const size = ease(u, 0, 0.14) * (1 - ease(u, 0.8, 1));
        at(
          c,
          21 + 30 * u,
          1 + 17 * u - 24 * sin(PI * u),
          0.4 + u * 4.7,
          size,
          size,
          () => {
            if (i === 0) {
              line(c, cream, 10, [0, -8], [0, 6], [7, 6]);
              line(c, "#55d5c4", 4, [-4, -6], [4, -6]);
              oval(c, 7, 6, 5, 5, "#55d5c4");
            } else if (i === 1) {
              box(c, -4, -12, 8, 20, 1, gold);
              box(c, -4, -12, 8, 5, 1, rose);
              shape(c, cream, [-4, 8], [4, 8], [0, 15]);
              oval(c, 0, 13, 1.6, 2, midnight);
            } else {
              box(c, -9, -10, 18, 21, 2, mint, midnight, 1.7);
              line(c, cream, 3, [-6, 8], [7, 8]);
              line(c, "#20967e", 3, [-6, -8], [-6, 6]);
            }
          },
        );
      }
    },

    ({ c, t, ink }) => {
      const fan = ease(t, 0.06, 0.32) - ease(t, 0.7, 0.94);
      const find = ease(t, 0.23, 0.47) - ease(t, 0.68, 0.9);
      const hop = beat(t, 0.47, 0.085);
      ink({ y: -0.043 * hop, scaleX: 1 + 0.04 * fan });
      oval(c, 0, 25, 34, 3, "#4c334c");
      box(c, -32, -6, 64, 30, 5, "#99514a", midnight);
      for (const s of sides) {
        const swing =
          ease(t, 0.06 + 0.055 * s, 0.33 + 0.055 * s) - ease(t, 0.7, 0.92);
        at(c, 4 * s, 10, s * (0.14 + 0.49 * swing), 1, 1, () => {
          const color = s < 0 ? mint : "#8ed6ff";
          box(c, -17, -27, 34, 34, 4, color, pool);
          box(c, s * 8 - 6, -31, 12, 6, 2, color, pool, 1.8);
          for (let j = 0; j < 2; j++)
            line(c, cream, 2.5, [-11, -19 + 6 * j], [10, -19 + 6 * j]);
        });
      }
      const keyX = -4 + 13 * find,
        keyY = 11 - 18.5 * find - 1.5 * hop;
      c.save();
      c.beginPath();
      c.rect(-40, -30, 90, 38);
      c.clip();
      at(c, keyX, keyY, 0.12 - 0.29 * find + 0.13 * hop, 1, 1, () => {
        line(c, berry, 8, [-7, 0], [18, 0]);
        line(c, gold, 5, [-7, 0], [18, 0]);
        for (const x of [10, 17]) {
          line(c, berry, 7, [x, 1], [x, 7]);
          line(c, gold, 4, [x, -1], [x, 7]);
        }
        oval(c, -9, 0, 10, 10, gold, berry);
        oval(c, -9, 0, 4.3, 4.3, "#753e42", cream, 1.5);
        line(c, cream, 2.3, [-16, -3], [-13, -8, -8, -7]);
      });
      c.restore();
      path(c, "#e87246", berry, 2.6, [-35, 6], [35, 6], [31, 23], [-31, 23]);
      box(c, -34, 5, 68, 5, 2, "#ffb95f", berry, 1.7);
      box(c, -11, 12, 22, 8, 3, "#ffda87", berry, 1.9);
      line(c, berry, 2.2, [-5, 16], [5, 16]);
      const grab = ease(t, 0.06, 0.23) - ease(t, 0.7, 0.88);
      const wrist = keyX + 18 + 14 * (1 - grab);
      at(c, wrist, keyY - 9 - 17 * (1 - grab), -0.19, 0.9, 0.9, () => {
        path(
          c,
          "#ffb985",
          "#783741",
          2.3,
          [24, -6],
          [12, -8],
          [4, -11],
          [-10, -10],
          [-18, -7, -14, 4, -10, 3],
          [-7, -3],
          [3, -1],
          [-5, 6],
          [-8, 13, -1, 12],
          [9, 8, 13, 4],
          [23, 4],
        );
        line(c, "#8a4042", 1.8, [6, -7], [2, -4]);
        box(c, 17, -8, 12, 16, 3, mint, pool, 2);
      });
      twinkle(c, -11, -19, 8 * beat(t, 0.5, 0.16));
      twinkle(c, -37, -10, 6 * beat(t, 0.58, 0.16), gold);
    },
  ],

  wine: [
    ({ c, t, ink }) => {
      const pour = ease(t, 0.08, 0.27) - ease(t, 0.63, 0.83);
      const flow = ease(t, 0.18, 0.28) - ease(t, 0.62, 0.75);
      const full = ease(t, 0.26, 0.76);
      const wobble = sin(33 * t) * (0.3 * flow + 0.8 * beat(t, 0.78, 0.18));
      ink({ rotate: 0.032 * pour, y: 0.021 * full });
      const spout = 4 - 4 * (1 - pour);
      const mouthY = -12 + 2 * pour;
      at(c, spout, mouthY, -0.68 + 0.845 * pour, 0.92, 0.91, () => {
        path(
          c,
          "#30786c",
          midnight,
          2.6,
          [0, -4],
          [-14, -4],
          [-19, -4, -18, -11, -26, -11],
          [-48, -11],
          [-53, -11, -53, -7],
          [-53, 7],
          [-53, 11, -48, 11],
          [-26, 11],
          [-18, 11, -19, 4, -14, 4],
          [0, 4],
        );
        line(c, "#8fdaaa", 2.6, [-47, -7], [-26, -7]);
        box(c, -43, -10, 15, 20, 2, cream, "#9e5f48", 1.7);
        oval(c, -35.5, 0, 5, 6, "#bb3156");
        line(c, gold, 2.1, [-37, 0], [-34, 0]);
        box(c, -13, -5, 13, 10, 1, "#cc3053", berry, 1.9);
        line(c, gold, 3.4, [-2, -5], [-2, 5]);
      });
      const surface = 11 - 12 * full;
      if (flow > 0.02) {
        const reach = ease(t, 0.18, 0.32);
        const trail = [
          [spout, mouthY],
          [spout + 9, mouthY + 1, 17, reach * (surface + 13) - 10],
        ];
        line(c, "#7e1c4d", 5.5 * flow, ...trail);
        line(c, "#ff688b", 2.5 * flow, ...trail);
      }
      const drop = ease(t, 0.67, 0.85);
      const size = 2.7 * beat(t, 0.755, 0.092);
      if (size > 0.1)
        oval(
          c,
          8 + 8 * drop,
          -10 + 11 * drop * drop,
          size,
          0.9 + size,
          "#ef265c",
        );
      oval(c, 22, 25, 13, 2.7, "#b3e3ec", pool, 2);
      line(c, pool, 5.6, [22, 9], [22, 24]);
      line(c, ice, 3.1, [22, 9], [22, 24]);
      const bowl = [
        [7, -6],
        [1, 22, 43, 22, 37, -6],
      ];
      c.save();
      path(c, "#73c9e25e", null, 0, ...bowl);
      c.clip();
      shape(
        c,
        "#981f52",
        [3, surface - wobble],
        [13, surface - 4, 27, surface + 4, 40, surface + wobble],
        [40, 18],
        [3, 18],
      );
      oval(c, 22, surface, 17, 2.3, "#ff6186", null, 0, wobble * 0.1);
      c.restore();
      line(c, ice, 2.7, ...bowl);
      oval(c, 22, -6, 15, 2.7, null, "#c9f5ff", 2);
      line(c, "#fff9dd", 2.5, [32, -1], [32, 4, 29, 6]);
      for (let i = 0; i < 3; i++) {
        const u = (3 * t + 0.34 * i) % 1;
        const r = flow * 1.9 * sin(PI * u);
        if (r > 0.1)
          oval(c, 17 + 6 * i + 3 * u, surface - 8 * u, r, r, "#ffb3ba");
      }
    },
  ],

  camera: [
    ({ c, t, ink }) => {
      const focus = ease(t, 0.04, 0.33) - ease(t, 0.61, 0.9);
      const blink = beat(t, 0.447, 0.056);
      const recoil = beat(t, 0.5, 0.066);
      const flash = beat(t, 0.45, 0.105);
      ink({ rotate: 0.022 * recoil, scale: 1 - 0.044 * blink });
      at(c, -10, 0, -0.064 * recoil, 1, 1, () => {
        const brass = "#f4b351",
          wood = "#aa5e48";
        for (const i of [-1, 0, 1]) {
          line(c, midnight, 6, [0, 8], [i * (13 + 4 * focus), 25]);
          line(c, brass, 3.4, [0, 8], [i * (13 + 4 * focus), 25]);
        }
        box(c, -26, 6, 50, 8, 3, wood, midnight);
        const edge = 12 + 15 * focus - 4 * recoil;
        path(
          c,
          "#624564",
          midnight,
          2.5,
          [-10, -21],
          [edge, -15],
          [edge, 6],
          [-10, 12],
        );
        for (let i = 1; i <= 5; i++) {
          const u = i / 6;
          const x = -10 + (edge + 10) * u;
          line(c, "#b47875", 3, [x, -19 + 6 * u], [x - 2, -5], [x, 10 - 6 * u]);
          line(
            c,
            "#392541",
            1.8,
            [x + 2, -19 + 6 * u],
            [x, -5],
            [x + 2, 10 - 6 * u],
          );
        }
        box(c, -22, -23, 15, 35, 3, brass, midnight);
        box(c, -19, -19, 7, 27, 2, wood);
        line(c, cream, 2.7, [-16, -16], [-16, -8]);
        box(c, -27, -14, 6, 17, 2, "#934455", midnight);
        oval(c, -14, 9, 4, 4, cream, midnight, 1.9);
        box(c, edge - 4, -18, 9, 27, 2, brass, midnight);
        box(c, edge + 1, -14, 14, 19, 2, "#57738f", midnight);
        oval(c, edge + 14, -4, 7.8, 12.7, brass, midnight, 2.7);
        oval(c, edge + 14, -4, 5.3, 9, "#18344e");
        oval(c, edge + 15, -4, 3.7, 6.7 * (1 - 0.96 * blink), "#31a9bd");
        oval(c, edge + 16, -7, 1.9, 2.7, ice);
        line(c, midnight, 4, [-23, -3], [-37, -7]);
        oval(c, -32, -11, 10, 11, "#93b5be", midnight, 2.5);
        oval(c, -32, -12, 7.5, 8, cream);
        oval(c, -32, -12, 4 + 3 * flash, 4 + 3 * flash, gold);
        twinkle(c, -32, -12, 16 * flash, "#fffef1");
      });
      for (let i = -1; i <= 1; i++) {
        const r = beat(t, 0.47, 0.135);
        if (r > 0.02)
          line(
            c,
            i ? gold : cream,
            3.5,
            [41, -4 + 9 * i],
            [41 + 11 * r, -4 + i * (9 + 10 * r)],
          );
      }
    },
  ],

  cinema: [
    ({ c, t, ink }) => {
      const lamp = ease(t, 0.055, 0.235) - ease(t, 0.78, 0.95);
      const spin = tau * (1.42 * ease(t, 0, 0.96) + 0.12 * t);
      const flicker = 0.93 + 0.07 * sin(99 * t);
      const sun = ease(t, 0.17, 0.8);
      ink({ scale: 1 + 0.025 * lamp, rotate: 0.009 * sin(10 * t) });
      box(c, 9, -20, 44.5, 42, 3, "#444776", midnight);
      box(c, 12, -17, 39, 35, 2, "#161f45");
      c.save();
      c.globalAlpha *= lamp * flicker;
      box(c, 12, -17, 39, 35, 2, "#ff8e73");
      oval(c, 31, -7 + 13 * sun, 9.6, 9.6, "#ffdf73");
      shape(
        c,
        "#845083",
        [12, 3],
        [21, -5],
        [35, 10],
        [43, -2],
        [51, 6],
        [51, 18],
        [12, 18],
      );
      shape(c, "#393e71", [12, 7], [26, 4, 33, 15, 51, 6], [51, 18], [12, 18]);
      for (let i = 0; i < 2; i++) {
        const x = 18 + sun * 19 + 7 * i,
          y = -8 - 4 * i + 1.3 * sin(18 * t + i);
        line(
          c,
          "#623857",
          1.9,
          [x - 3, y - 2],
          [x, y - 1, x, y + 1],
          [x, y - 1, x + 3, y - 2],
        );
      }
      c.restore();
      line(c, cream, 2.7, [10, -19], [53, -19]);
      line(c, "#b7aacc", 3, [10, 20], [53, 20]);
      c.save();
      c.globalAlpha *= 0.71 * lamp * flicker;
      shape(c, "#fff09d", [-4, 2], [12, -17], [12, 18], [-4, 11]);
      shape(c, "#fffddf", [-4, 5], [12, -5], [12, 11], [-4, 8]);
      c.restore();
      for (const x of [-40, -17]) box(c, x, 17, 8, 9, 2, "#667084", midnight);
      box(c, -47, -6, 39, 27, 5, "#ca6253", midnight, 2.8);
      box(c, -44, -3, 33, 18, 3, "#ffad56");
      for (const x of [-39, -34, -29]) line(c, "#703752", 2.6, [x, 3], [x, 10]);
      oval(c, -19, 6, 4.5, 4.5, lamp > 0.5 ? mint : rose, midnight, 2);
      path(
        c,
        "#5990a1",
        midnight,
        2.6,
        [-12, 2],
        [-3, -2],
        [-3, 14],
        [-12, 10],
      );
      line(c, lamp > 0.1 ? cream : "#83b1c5", 3.3, [-3, 0], [-3, 12]);
      for (const s of sides) {
        at(c, -28 + 12 * s, -13, spin * (s === 1 ? 0.86 : 1), 1, 1, () => {
          oval(c, 0, 0, 11.8, 11.8, "#a6cad0", midnight, 2.6);
          oval(c, 0, 0, 2.4, 2.4, "#514058");
          for (let i = 0; i < 5; i++) {
            const a = (tau * i) / 5;
            oval(c, 6.8 * cos(a), 6.8 * sin(a), 2.65, 2.65, "#2f3053");
          }
        });
      }
    },
  ],
};

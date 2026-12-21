const { sin, cos, PI } = Math;
const sides = [-1, 1],
  tau = 2 * PI;
const navy = "#24234d",
  bark = "#653237",
  scarlet = "#fa4758",
  plum = "#842541",
  milk = "#fff9de";
const sun = "#ffcd47",
  peach = "#ffbe83",
  sea = "#258bc2",
  aqua = "#7ee9fa",
  lilac = "#9991f5";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, a, w) => 1 - ease(Math.abs(t - a), 0, w);
const arc = (t, a, b) => sin(Math.PI * ease(t, a, b));
function brush(c) {
  function paint(fill, edge, w) {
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
  function p(fill, edge, w, first, ...pts) {
    c.beginPath();
    c.moveTo(...first);
    for (const point of pts) {
      if (point.length === 2) c.lineTo(...point);
      else if (point.length === 4) c.quadraticCurveTo(...point);
      else c.bezierCurveTo(...point);
    }
    if (fill) c.closePath();
    paint(fill, edge, w);
  }
  const l = (color, w, ...pts) => p(null, color, w, ...pts);
  const f = (color, ...pts) => p(color, null, 0, ...pts);
  function o(fill, x, y, rx, ry = rx, edge, w = 2, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, tau);
    paint(fill, edge, w);
  }
  function b(fill, x, y, width, height, r, edge, w = 2) {
    c.beginPath();
    c.roundRect(x, y, width, height, r);
    paint(fill, edge, w);
  }
  function at(x, y, angle, fn, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
    fn();
    c.restore();
  }
  function heart(x, y, a, size, color = scarlet) {
    at(
      x,
      y,
      a,
      () => {
        p(
          color,
          plum,
          2.2,
          [0, 10],
          [-3, 7, -12, 2, -12, -4],
          [-12, -12, -4, -12, 0, -7],
          [4, -12, 12, -12, 12, -4],
          [12, 2, 3, 7, 0, 10],
        );
        l(milk, 1.9, [-8, -4], [-8, -7, -5, -7]);
      },
      size,
    );
  }
  function face(x, y, size, blink = 0, laugh = 0) {
    at(
      x,
      y,
      0,
      () => {
        for (const d of sides) {
          o(navy, d * 6, 0, 1.9, 2.8 - 2.2 * blink);
          o("#f6877a", d * 9, 3.3, 2.9, 1.55);
        }
        if (laugh > 0.1) {
          o("#802742", 0, 4, 3.4, 1.5 + 2.4 * laugh);
          o("#f47582", 0, 5 + laugh, 2.4, 1.4);
        } else l(navy, 1.9, [-3, 3], [0, 7, 3, 3]);
      },
      size,
    );
  }
  function ray(x, y, a, size, color) {
    at(
      x,
      y,
      a,
      () => p(color, bark, 1.35, [-1, 0], [-4, -12], [3, -12], [1, 0]),
      size,
    );
  }
  return { p, f, l, o, b, at, heart, face, ray };
}

export default {
  everyone: [
    ({ c, t, ink }) => {
      const { at, b, l, o, f } = brush(c);
      const rising = ease(t, 0.02, 0.45);
      ink({ scale: 1 + 0.027 * rising });
      b("#6f68a3", -44, -24, 88, 49, 4, navy, 2.5);
      b("#ac91e0", -47, -23, 94, 5, 2.5, navy, 2.2);
      b("#e26459", -46, -26, 92, 5, 2, plum, 2);
      b("#d58367", 25, -29, 8, 4, 1, plum, 1.7);
      for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 28,
          y = i < 3 ? -10 : 12;
        const peek =
          ease(t, 0.01 + i * 0.052, 0.18 + i * 0.054) -
          0.64 * ease(t, 0.73 + i * 0.03, 1.07 + i * 0.02);
        const skin = [peach, "#ae5c40", "#f5b475", "#d97f47", peach, "#ffceab"][
          i
        ];
        const hair = [bark, navy, "#524171", "#4a2641", "#e76232", "#673a49"][
          i
        ];
        at(x, y, 0, () => {
          b("#323564", -11, -8.5, 22, 18, 2, navy, 1.9);
          c.save();
          c.clip();
          c.save();
          c.globalAlpha *= peek;
          b(i % 2 ? sun : "#ff9669", -12, -10, 24, 21, 2);
          c.restore();
          at(
            sin(t * 10 + i),
            11 - 12 * peek + 0.6 * sin(13 * t + i),
            0.12 * sin(15 * t + i),
            () => {
              o(hair, 0, 0, 8.9, 8.8);
              o(skin, 0, 1.5, 7.5, 6.7);
              if (i % 3 === 0) {
                f(
                  hair,
                  [-8, 1],
                  [-7, -10, 7, -11, 8, -1],
                  [2, -4],
                  [1, -1],
                  [0, -3],
                );
              } else if (i % 3 === 1) {
                for (const d of [-1, 0, 1])
                  o(hair, d * 5, -5 + Math.abs(d), 3.4, 3.5);
              } else {
                b(i === 2 ? "#e84063" : "#10a692", -8, -9, 16, 6, 3);
                l(milk, 2.2, [-8, -4], [9, -4]);
              }
              for (const d of sides) o(navy, d * 3.3, 0.8, 1.1, 1.65);
              l(navy, 1.6, [-2.5, 3.6], [0, 6.9, 2.5, 3.6]);
            },
          );
          c.restore();
          b("#b3bef2", -12, 7, 24, 3, 1.5, navy, 1.4);
          const wave = beat(t, 0.33 + i * 0.083, 0.18);
          if (wave > 0) {
            const dx = i % 2 ? 1 : -1;
            const x = dx * (9 + 3 * sin(42 * t + i)),
              y = 6 - 9 * wave;
            l(navy, 4.5, [8 * dx, 6], [x, y]);
            l(i % 3 === 1 ? lilac : scarlet, 2.8, [8 * dx, 6], [x, y]);
            o(skin, x, y, 2.9, 3.6, bark, 1.3, dx * 0.24);
          }
        });
      }
    },

    ({ c, t, ink }) => {
      const { at, l, o, b, f } = brush(c);
      const together = ease(t, 0.055, 0.39);
      const hop = arc(t, 0.305, 0.705),
        gap = 21 + 1.5 * (1 - together);
      ink({ scaleX: 1 + 0.033 * together, y: -0.04 * hop });
      const clothes = [scarlet, sun, "#5bc999", "#5493e3", "#ad7eed"];
      const skin = [peach, "#bd7451", "#ffcba6", "#d28c50", "#f7b685"];
      const hair = ["#76352a", "#34223d", "#bd5727", "#4d364d", "#50252c"];
      for (let j = 0; j < 5; j++) {
        const bounce = beat(t, 0.22 + 0.095 * j, 0.18);
        const x0 = gap * (j - 2);
        o("#3f3658", x0, 24, 9 - 3 * hop, 2.7);
        at(x0, 10 - 11 * hop, 0, () => {
          for (const d of sides) {
            const foot = d * (3 + 3 * hop);
            const heel = 10 - hop * (3 + 2 * cos(j + d));
            l(navy, 5.5, [d * 2, 1], [foot, heel]);
            l("#6971a5", 3.3, [d * 2, 1], [foot, heel]);
            o(clothes[j], foot + d, heel, 3.7, 2.4, navy, 1.4);
            const end = (j === 0 && d === -1) || (j === 4 && d === 1);
            const x = d * (end ? 10 : gap / 2);
            const y = end ? -7 - 8 * hop : -4 - 4 * together - 4 * hop;
            l(navy, 6.4, [d * 3, -6], [x, y]);
            l(clothes[j], 4.4, [d * 3, -6], [x, y]);
            o(skin[j], x, y, 2.7, 2.7, bark, 1.4);
          }
          b(clothes[j], -6, -11, 12, 14, 4, navy, 1.75);
          at(0, -15 - 2.9 * bounce, 0.1 * sin(t * 15 + j), () => {
            o(hair[j], 0, -0.5, 9.2, 9.1, navy, 1.6);
            o(skin[j], 0, 1.4, 7.8, 7);
            if (j === 1 || j === 4)
              for (const d of sides) o(hair[j], d * 6, -6, 4);
            f(
              hair[j],
              [-8, -2],
              [-7, -11, 8, -11, 8, -2],
              [3, -5],
              [1, -2],
              [0, -4],
            );
            for (const d of sides) o(navy, d * 3.3, 0.4, 1.15, 1.65);
            l(navy, 1.5, [-2.4, 3.6], [0, 6.6, 2.4, 3.6]);
          });
        });
      }
    },
  ],

  strong: [
    ({ c, t, ink }) => {
      const { p, l, o, at, b, ray } = brush(c);
      const strain = beat(t, 0.235, 0.18),
        lift = ease(t, 0.215, 0.535) - 0.8 * ease(t, 0.745, 0.95);
      const bounce = beat(t, 0.555, 0.1);
      const y = 12 - 28 * lift - 1.1 * bounce;
      ink({ y: -0.039 * lift, scaleY: 1 - 0.045 * strain });
      o("#292847", -17, 24, 34, 3.2);
      at(-19, 6 + 2 * strain, 0.015 * sin(t * 13), () => {
        l("#6069a3", 4, [-18, -5], [-32, -1, -27, 10 - 7 * lift]);
        o("#49548b", -27, 11 - 7 * lift, 3.7, 5);
        o("#787cbd", -7, 0, 19, 15, navy, 2.4);
        for (const x of [-18, -4]) {
          b("#929bd5", x - 5, 1, 12, 17, 4, navy, 2.2);
          for (const dx of [-1, 3]) o("#e8d9f6", x + dx, 15, 2, 1.9);
        }
        at(7, -5 - 2 * lift, -0.14 * lift + 0.08 * strain, () => {
          o("#a6aff0", 0, 0, 17, 16, navy, 2.5);
          at(-12, -1, 0.26 * lift, () => {
            o("#8790d1", -5, 0, 12, 15, navy, 2.5);
            o("#e99ab4", -6, 0, 7.5, 10);
            l("#fbc1c9", 2.3, [-9, -6], [-13, 0, -8, 6]);
          });
          o(navy, 2, -3, 2.6, 3.4 - 2.8 * strain);
          if (strain < 0.58) o(milk, 2.7, -4, 0.91);
          o("#f5a5ae", 0, 2, 3.5, 1.9);
          l(navy, 2.1, [1, 7], [3, 10, 7, 7]);
          p(
            milk,
            "#886052",
            1.5,
            [11, 5],
            [16, 10, 21, 7],
            [19, 15, 11, 13, 11, 5],
          );
        });
      });
      const grip = 29 + 2 * sin(16 * t) * lift;
      const trunk = [
        [1, 3 - 3 * lift],
        [7, 3 - 9 * lift, 5, y + 11, grip - 1, y + 10],
        [grip + 3, y + 10, grip + 6, y + 4, grip + 5, y],
      ];
      l(navy, 11, ...trunk);
      l("#9da6ec", 7.3, ...trunk);
      at(grip, y, -0.045 + 0.105 * lift - 0.11 * bounce, () => {
        l(bark, 7, [-8, -4], [-11, -11]);
        l("#db8b55", 3, [-8, -4], [-11, -11]);
        b("#a34c32", -21, -8, 41, 17, 6, bark, 2.2);
        l("#ef9e4c", 2.4, [-17, -4], [10, -4]);
        l("#663541", 2.2, [-15, 3], [12, 3]);
        o("#ffcc76", 18, 0, 7.5, 8.9, bark, 2.1);
        o(null, 18, 0, 3.5, 4.6, "#b5693a", 1.9);
      });
      const wrap = [
        [grip - 4, y + 10],
        [grip + 2, y + 12, grip + 5, y + 6, grip + 4, y - 3],
      ];
      l(navy, 10, ...wrap);
      l("#98adec", 5.8, ...wrap);
      l("#516597", 1.6, [grip + 1, y + 3], [grip + 6, y + 4]);
      if (lift > 0.35) {
        ray(1, -16, -0.74, 0.81 * lift, sun);
        ray(-5, -13, -1.15, 0.58 * lift, scarlet);
      }
    },
  ],
  bed: [
    ({ c, t, ink }) => {
      const { b, o, p, l, at, f } = brush(c);
      const land = beat(t, 0.38, 0.075) + 0.7 * beat(t, 0.71, 0.092);
      const jump = arc(t, 0.39, 0.71),
        nod = ease(t, 0.7, 0.84);
      ink({ scaleY: 1 - 0.043 * land, y: 0.036 * land });
      for (const d of sides) {
        const h = d === -1 ? 39 : 27;
        b("#b36843", d * 39 - 4, 24 - h, 8, h, 3, bark, 2.2);
        o(sun, d * 39, 24 - h, 5.6, 5.6, bark, 2.3);
      }
      b("#db8c4c", -40, 12, 80, 7, 2, bark, 2.5);
      b("#e3ebff", -35, 3 + 3 * land, 70, 10 - 3 * land, 4, navy, 2.3);
      b("#7361d5", -12, 3 + 3 * land, 45, 14 - 3 * land, 3, navy, 2);
      for (let i = 0; i < 4; i++)
        l("#c6a9ff", 2.2, [-6 + 10 * i, 6 + 3 * land], [-6 + 10 * i, 13]);
      at(
        -23,
        -12 + 11 * ease(t, 0.06, 0.31) - 5 * arc(t, 0.31, 0.54),
        -0.14 * sin(t * 17),
        () => {
          b(milk, -11, -5, 24, 10, 5, navy, 2.2);
          l("#b4cbf0", 1.9, [-5, 2], [7, 2]);
        },
      );
      at(
        3 + 5 * sin(t * 5),
        -13 + 9 * ease(t, 0.1, 0.39) - 8 * jump + 3 * land,
        0.05 * sin(21 * t),
        () => {
          const wave = 3 * sin(14 * t);
          l(bark, 8, [9, 0], [22, 0, 17, -12, 24, -10 + wave]);
          l("#ff9b42", 4.4, [9, 0], [22, 0, 17, -12, 24, -10 + wave]);
          o("#ffad57", 4, 0, 13, 7, bark, 2.2);
          at(-8, -2 + 2 * nod, -0.13 * nod, () => {
            p(
              "#ffb451",
              bark,
              2.2,
              [-9, -3],
              [-9, -11],
              [-3, -7],
              [3, -7],
              [9, -11],
              [10, 0],
              [11, 10, -13, 10, -9, -3],
            );
            f(milk, [-6, 3], [0, -3, 6, 3], [4, 7, -5, 7, -6, 3]);
            for (const d of sides) {
              if (nod > 0.5) l(bark, 1.7, [d * 2, 0], [d * 4, 2, d * 6, 0]);
              else o(navy, d * 4, 0, 1.5, 2.2);
            }
            o(plum, 0, 2, 1.65, 1.25);
          });
        },
        1 + 0.08 * land,
        1 - 0.18 * land,
      );
    },
  ],
  motorbike: [
    ({ c, t, ink }) => {
      const { o, p, b, at, f, l } = brush(c);
      const lean = sin(tau * (t - 0.15)),
        speed = ease(t, 0.06, 0.58);
      const x = 6 * lean;
      ink({ rotate: 0.039 * lean, scale: 1 + 0.032 * speed });
      for (const d of sides)
        for (let i = 0; i < 3; i++) {
          const u = (t * 2.7 + i / 3) % 1;
          l(
            i === 1 ? milk : "#60a4d9",
            1 + 2 * u,
            [d * (20 + 20 * u) + x, -4 + 19 * u],
            [d * (27 + 25 * u) + x, 1 + 22 * u],
          );
        }
      o("#2420389c", x + 4, 24, 26, 3);
      at(
        x,
        21,
        -0.23 * lean,
        () => {
          b(navy, -7, -14, 14, 20, 6);
          l("#68789c", 2, [-2, -4], [-2, 2]);
          for (const d of sides) {
            l(navy, 8, [d * 7, -7], [d * 10, -24]);
            l("#d0c4ae", 3.5, [d * 7, -7], [d * 10, -24]);
            l(navy, 7, [d * 8, -31], [d * 24, -18], [d * 20, -10]);
            l("#4d6292", 3.3, [d * 8, -31], [d * 24, -18]);
            l(navy, 4, [d * 13, -18], [d * 27, -26]);
            o("#6ac8f9", d * 27, -27, 6, 3.8, navy, 2.2, -d * 0.36);
            o("#e13f47", d * 19, -20, 5, 4, navy, 2.5);
          }
          at(-3 * lean, -34, -0.1 * lean, () => {
            o("#fa4742", 0, 0, 13.9, 12.7, navy, 2.6);
            f(milk, [-4, -11], [4, -11], [2, -5], [-3, -5]);
            b("#193464", -12, -4, 24, 11, 4, navy, 2);
            l(aqua, 2.2, [-8, 1], [-5, -1, 2, -1]);
          });
          p(
            "#f9444a",
            navy,
            2.6,
            [-18, -20],
            [-10, -27, 9, -27, 18, -20],
            [15, -8, 6, -6, 0, -6],
            [-6, -6, -15, -8, -18, -20],
          );
          f("#672845", [-9, -22], [0, -26, 9, -22], [5, -18], [-5, -18]);
          for (const d of sides) {
            p(
              "#fff6a9",
              navy,
              1.8,
              [d * 2, -16],
              [d * 13, -19],
              [d * 9, -12],
              [d * 3, -11],
            );
            o("#fff8af63", d * 7, -15, 4 + 2 * speed, 4 + 2 * speed);
          }
          b("#ed4d5e", -8, -10, 16, 5, 2, navy, 1.8);
        },
        0.87 + 0.13 * speed,
      );
    },
  ],

  baby: [
    ({ c, t, ink }) => {
      const { at, l, o, p, b, face, f } = brush(c);
      const move = ease(t, 0.02, 0.91),
        step = sin(21 * t),
        bob = 1.5 * cos(42 * t);
      const x = -18 + 19 * move;
      ink({ x: 0.028 * (move - 0.5), y: 0.009 * bob });
      o("#5d284960", x - 4, 20, 29, 3.9);
      for (const d of sides) {
        l(
          bark,
          10,
          [x - 13, 6],
          [x - 17 + d * 5 * step, 14],
          [x - 25 + d * 5 * step, 13],
        );
        l(
          peach,
          6.2,
          [x - 13, 6],
          [x - 17 + d * 5 * step, 14],
          [x - 25 + d * 5 * step, 13],
        );
        l(bark, 8, [x + 1, 5 + bob], [x + 5 + d * 7 * step, 16]);
        l(peach, 5, [x + 1, 5 + bob], [x + 5 + d * 7 * step, 16]);
        o(peach, x + 5 + d * 7 * step, 17, 5, 3.8, bark, 2);
      }
      at(x, 5 + bob, 0.02 * step, () => {
        o("#47c8ca", -8, 0, 17, 10, navy, 2.4);
        p(
          milk,
          navy,
          2,
          [-12, -9],
          [-23, -10, -29, 2, -19, 8],
          [-13, 11],
          [-10, 3, -12, -9],
        );
        l("#e98d53", 2.4, [-20, -3], [-16, -2]);
        l("#42789a", 4, [1, 2], [3 + step * 5, 9]);
        at(6, -13, 0.11 * step, () => {
          o("#ffc18b", 0, 0, 16, 14.7, bark, 2.5);
          o(peach, -14, 2, 4.6, 5, bark, 2);
          l(
            "#a9582c",
            2.6,
            [-5, -11],
            [-6, -20, 6, -19, 4, -13],
            [3, -10, 0, -12, 1, -14],
          );
          face(3, 1, 0.95, beat(t, 0.32, 0.076), 0.82 * arc(t, 0.46, 0.93));
        });
      });
      at(22 + 19 * move, 9 + 0.5 * step, 0.08 * step, () => {
        o(sun, 0, 1, 10, 7, bark, 2);
        o(sun, -5, -6, 6.5, 6.5, bark, 2);
        o(navy, -7, -7, 1.5);
        f("#ff6b35", [-10, -6], [-16, -4], [-10, -2]);
        o("#ed8e22", 3, 0, 4.5, 2.5);
        for (const d of sides)
          at(d * 6, 8, 12 * move, () => {
            o(scarlet, 0, 0, 4, 4, plum, 1.6);
            o(milk, 1, 0, 1.3);
          });
      });
    },
  ],

  girl: [
    ({ c, t, ink }) => {
      const { o, b, p, l, face, at, ray } = brush(c);
      const voice =
        0.8 * arc(t, 0.08, 0.41) +
        arc(t, 0.31, 0.71) +
        0.74 * arc(t, 0.56, 0.96);
      const beatY = 1.35 * sin(t * 17);
      for (let i = 0; i < 2; i++) {
        const u = ease(t, 0.035 + 0.23 * i, 0.68 + 0.22 * i);
        const color = i ? aqua : sun;
        at(
          26 + 10 * i + 6 * sin(4 * u),
          11 - 27 * u,
          0.21 * sin(9 * u + i),
          () => {
            o(color, 0, 0, 5, 3.7, navy, 1.3, -0.34);
            l(color, 2.5, [3, -1], [3, -14], [10, -12, 9, -7]);
          },
          0.97 * sin(PI * u),
        );
      }
      ink({ y: -0.03 * voice, rotate: 0.018 * beatY });
      at(-7, 1 + beatY, 0.06 * beatY, () => {
        p(
          "#ec4586",
          plum,
          2.5,
          [-16, 20],
          [-13, 4, 8, 4, 13, 21],
          [3, 27, -15, 23, -16, 20],
        );
        p(milk, bark, 1.7, [-9, 7], [3, 6], [5, 12], [-2, 16]);
        l(bark, 8, [-10, 12], [-22, 12], [-28, 7 - 11 * voice]);
        l("#b96540", 4.2, [-10, 12], [-22, 12], [-28, 7 - 11 * voice]);
        o("#d77e49", -28, 7 - 11 * voice, 4.6, 4.6, bark, 1.8);
        at(0, -4, 0.09 * voice, () => {
          for (const d of sides) {
            o("#71385f", d * 16, -11 - 1.2 * beatY, 9.6, 9, "#43295a", 2.2);
            o(sun, d * 12, -10, 4, 5, plum, 1.5);
          }
          o("#502645", 0, -1, 17.5, 15.5, navy, 2.2);
          o("#d98151", 1, 2, 14, 12.7, bark, 2.1);
          p(
            "#482641",
            navy,
            1.6,
            [-14, -1],
            [-12, -16, 11, -17, 15, -4],
            [3, -3, 4, -8],
            [-3, -1, -14, -1],
          );
          face(2, 2, 1, 0.98 * voice, voice);
          o(sun, -12, 7, 2.6);
        });
        at(18 - 4 * voice, 6 + 1.2 * beatY, 0.48 - 0.26 * voice, () => {
          b("#6873ab", -4, -4, 8, 20, 3, navy, 2);
          o("#bbbde9", 0, -5, 7, 7, navy, 2.3);
          l(milk, 2, [-4, -6], [-3, -9, 0, -9]);
          o("#db814f", 0, 9, 5.1, 4.4, bark, 2);
        });
      });
      for (let i = 0; i < 2; i++)
        ray(
          18,
          5 + 8 * i,
          1.34 + i * 0.67,
          0.44 + 0.32 * voice,
          i ? scarlet : sun,
        );
    },

    ({ c, t, ink }) => {
      const { o, at, b, p, l, face } = brush(c);
      const leap = arc(t, 0.15, 0.57),
        land = beat(t, 0.575, 0.073);
      const x = -10 + 20 * ease(t, 0.08, 0.6),
        wave = sin(12 * t);
      ink({ y: -0.051 * leap + 0.035 * land, scaleY: 1 - 0.08 * land });
      o("#3cb9ef", 2, 20, 41, 5.5, sea, 2);
      o("#b5f6ff", 6, 19, 31, 2);
      for (const d of sides)
        for (let i = 0; i < 4; i++) {
          const u = ease(t, 0.485 + 0.017 * i, 0.843 + 0.03 * i);
          if (u > 0 && u < 1)
            o(
              i === 1 ? milk : aqua,
              6 + d * (9 + (23 + i * 5) * u),
              17 - (34 - i * 6) * sin(PI * u),
              2.7 * sin(PI * u),
              4.7 * sin(PI * u),
              null,
              0,
              d * (1.2 - 2 * u),
            );
        }
      at(
        x,
        3 - 8 * leap + 2 * land,
        -0.05 * wave,
        () => {
          for (const d of sides) {
            at(d * 6, 11, -d * 0.42 * leap, () => {
              b(scarlet, -4, -4, 8, 10, 1.5, plum, 2);
              b(scarlet, -6 + d * 1.5, 2, 12, 5, 2.5, plum, 2);
            });
            l(bark, 8, [d * 6, 1], [d * 17, 7 - 11 * leap]);
            l(sun, 4.7, [d * 6, 1], [d * 17, 7 - 11 * leap]);
            o(peach, d * 19, 8 - 12 * leap, 4, 4, bark, 1.7);
            o("#703447", d * 13, -1, 6, 8, navy, 1.8, -d * 0.57);
          }
          p(sun, bark, 2.4, [-8, -4], [7, -3], [14, 11], [0, 14, -14, 11]);
          for (const y of [5, 9]) o(bark, 1, y, 1.45);
          o(sun, 0, -8, 15, 14, bark, 2.4);
          o("#753345", 0, -6, 12.8, 10.6);
          o("#ffcca0", 1, -4, 11, 8.4);
          face(1, -5, 0.79, land, 0.91);
          for (const d of sides) o(navy, d * 6, -18, 1.8, 2.4);
          o("#ff7534", 0, -14, 7.5, 2.8, bark, 1.5);
        },
        1 + 0.06 * land,
        1 - 0.11 * land,
      );
    },
  ],
  like: [
    ({ c, t, ink }) => {
      const { at, o, p, f, l, heart } = brush(c);
      const meet = ease(t, 0.08, 0.445) - 0.36 * ease(t, 0.7, 0.94);
      const tilt = sin(14 * t);
      ink({ scale: 1 + 0.036 * meet, y: -0.022 * beat(t, 0.46, 0.13) });
      for (const d of sides)
        at(
          0,
          0,
          0,
          () => {
            const fur = d < 0 ? "#f69744" : "#95b8e8";
            const dark = d < 0 ? "#8f402a" : "#4b5387";
            const distance = 25 - 11 * meet;
            const curl = [
              [distance + 7, 17],
              [
                distance + 21,
                18,
                distance + 23,
                -4,
                distance + 14,
                -6 + 4 * tilt,
              ],
              [distance + 9, -8 + 4 * tilt, distance + 9, 0, distance + 13, 0],
            ];
            l(navy, 8, ...curl);
            l(fur, 4.8, ...curl);
            at(distance, 0, 0.025 * tilt, () => {
              o(fur, 3, 13, 12, 10, navy, 2.5);
              o(milk, 0, 15, 5, 7);
              o(fur, -5, 21, 5, 2.8, navy, 1.9);
              at(0, 1, -0.15 * meet, () => {
                p(
                  fur,
                  navy,
                  2.4,
                  [-13, -1],
                  [-13, -16],
                  [-4, -10],
                  [4, -10],
                  [13, -16],
                  [13, -1],
                  [17, 15, -18, 15, -13, -1],
                );
                f("#ffb3b0", [6, -8], [11, -12], [11, -6]);
                l(dark, 2.3, [2, -9], [1, -5]);
                l(dark, 2.3, [6, -8], [5, -5]);
                o(milk, -8, 5, 7, 4);
                o(plum, -13, 3, 2.1, 1.7);
                if (meet > 0.78) l(navy, 2.3, [-7, 0], [-4, -4, 0, 0]);
                else o(navy, -3, -1, 2.2, 2.8);
                o("#fe8490", 1, 4, 3.5, 1.8);
                l(navy, 1.6, [8, 3], [16, 1]);
                l(navy, 1.6, [8, 5], [15, 7]);
              });
            });
          },
          d,
          1,
        );
      heart(
        0,
        -16 - 2.4 * sin(PI * meet),
        -0.12 * tilt,
        0.94 * meet + 0.19 * beat(t, 0.47, 0.072),
      );
    },

    ({ c, t, ink }) => {
      const { at, p, b, o, l, heart } = brush(c);
      const lift = ease(t, 0.1, 0.39) - 0.29 * ease(t, 0.7, 0.95),
        kick = beat(t, 0.37, 0.117);
      ink({ y: -0.03 * lift, rotate: -0.037 * kick });
      for (let i = 0; i < 3; i++) {
        const u = ease(t, 0.18 + 0.071 * i, 0.72 + 0.09 * i);
        const x = i === 2 ? -36 - 11 * u : 21 + (17 + i * 6) * u;
        if (u > 0 && u < 1)
          heart(
            x,
            5 - (i === 1 ? 8 : 25) * u,
            0.38 * sin(7 * u + i),
            (0.93 - 0.14 * i) * sin(PI * u),
            i === 1 ? "#ff9caf" : scarlet,
          );
      }
      at(
        -4,
        5 - 5 * lift,
        0.34 - 0.42 * lift - 0.06 * kick,
        () => {
          p(
            "#ffad68",
            bark,
            2.8,
            [-17, 14],
            [-17, -3],
            [-7, -11, -5, -12, -3, -20],
            [-2, -26, 6, -26, 7, -19],
            [8, -12, 5, -6],
            [20, -6],
            [26, -6, 27, 0, 24, 3],
            [24, 9, 21, 17, 16, 18],
            [-6, 19],
            [-12, 15],
          );
          for (let i = 0; i < 3; i++) {
            const x = 12 - 1.5 * i,
              y = -3 + 6.5 * i;
            b(i === 0 ? "#ffc782" : "#ffbe76", x, y, 14, 7, 3.5, bark, 1.8);
          }
          l("#ffdf9b", 3, [0, -15], [-3, -9, -7, -7]);
          l("#bf633e", 1.8, [-7, -1], [2, 2, 1, 10]);
          b("#437be6", -28, -6, 14, 24, 3, navy, 2.6);
          b(aqua, -19, -5, 5, 23, 2, navy, 1.6);
          o(sun, -23, 11, 2.4);
        },
        0.83 + 0.17 * lift + 0.036 * kick,
      );
    },
  ],
};

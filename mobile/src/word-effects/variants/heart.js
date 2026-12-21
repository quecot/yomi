const { PI, sin, cos } = Math;
const tau = 2 * PI;
const milk = "#fffbea",
  plum = "#5c2449",
  navy = "#24254e";
const sides = [-1, 1];
function ease(t, start, end) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}
function bump(t, center, radius) {
  return 1 - ease(Math.abs(t - center), 0, radius);
}

function brushes(c) {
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
  function path(fill, edge, w, start, ...points) {
    c.beginPath();
    c.moveTo(...start);
    for (const p of points) {
      if (p.length === 2) c.lineTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if (fill) c.closePath();
    paint(fill, edge, w);
  }
  const line = (color, w, ...points) => path(null, color, w, ...points);
  const flat = (color, ...points) => path(color, null, 0, ...points);
  function oval(fill, x, y, rx, ry = rx, edge, w = 2, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, tau);
    paint(fill, edge, w);
  }
  function box(fill, x, y, width, height, r, edge, w = 2) {
    c.beginPath();
    c.roundRect(x, y, width, height, r);
    paint(fill, edge, w);
  }
  function at(x, y, angle, f, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
    f();
    c.restore();
  }
  function heart(fill, edge, w) {
    path(
      fill,
      edge,
      w,
      [0, 19],
      [-5, 15, -23, 5, -22, -7],
      [-22, -19, -8, -24, 0, -13],
      [8, -24, 22, -19, 22, -7],
      [23, 5, 5, 15, 0, 19],
    );
  }
  return { line, flat, path, oval, box, at, heart };
}

export default {
  heart: [
    ({ c, t, ink }) => {
      const { line, oval, at, heart, box } = brushes(c);
      const jump = ease(t, 0.17, 0.72),
        air = sin(PI * jump);
      const tuck = bump(t, 0.16, 0.13) + bump(t, 0.72, 0.095);
      const stride = sin(tau * jump + 0.4);
      const turn = Math.sin(tau * 2.4 * ease(t, 0, 0.81));
      const x = -6 + 21 * jump;
      ink({ y: 0.029 * tuck - 0.044 * air, scaleY: 1 - 0.055 * tuck });
      oval("#60234074", x + 3, 24, 23 - 6 * air, 3);
      at(
        x,
        1 - 9 * air + 4 * tuck,
        -0.1 * stride,
        () => {
          for (const d of sides) {
            const footX = d * (11 + 5 * air) + stride * 4;
            const footY = 20 - 5 * air * d * stride;
            line(plum, 4, [d * 8, 8], [footX, footY]);
            oval("#834364", footX + 1, footY, 6, 3.5, plum, 2, -0.38 * d * air);
          }
          at(-20, -2, 0.17, () => {
            box("#ffce43", -14, -2.4, 15, 5, 2, plum, 2);
            for (const d of sides) {
              const r = 1 + 5 * Math.abs(turn);
              oval("#ffcd45", -16, d * r, 6, r, plum, 2);
              oval(plum, -16, d * r, 2.4, r * 0.45);
            }
          });
          heart("#fa487a", plum, 3);
          line("#ffb9ca", 3.2, [-16, -8], [-15, -14, -9, -14]);
          line("#ac2751", 2, [7, -14], [14, -18, 21, -10, 18, -3]);
          for (let i = 0; i < 3; i++) {
            at(10 + i * 4, -15 + i * i * 2, 0.6 * i - 0.2, () =>
              line("#ffe8b0", 1.9, [0, -2], [0, 2]),
            );
          }
          for (const d of sides) {
            oval(plum, d * 8, -3, 2.3, 3.3 - 2.6 * bump(t, 0.69, 0.045));
            oval("#ff9ba7", d * 12, 2, 3.3, 1.8);
          }
          line(plum, 2, [-3, 1], [0, 5, 3, 1]);
        },
        1 + 0.1 * tuck,
        0.99 - 0.18 * tuck,
      );
    },

    ({ c, t, ink }) => {
      const { at, line, oval, heart } = brushes(c);
      const kick = bump(t, 0.35, 0.09) + 0.75 * bump(t, 0.59, 0.075);
      const scan = ease(t, 0.015, 0.915);
      const samples = [
        [-48, 1],
        [-37, 1],
        [-31, -5],
        [-24, 10],
        [-16, -17],
        [-8, 12],
        [-3, 1],
        [8, 1],
        [14, -6],
        [20, 4],
        [26, 1],
        [48, 1],
      ];
      const cursor = -48 + 96 * scan;
      const trail = [samples[0]];
      for (let i = 1; i < samples.length; i++) {
        const [x, y] = samples[i],
          [px, py] = samples[i - 1];
        if (cursor < x) {
          trail.push([cursor, py + ((y - py) * (cursor - px)) / (x - px)]);
          break;
        }
        trail.push(samples[i]);
      }
      ink({ scale: 1 + 0.067 * kick, y: -0.036 * kick });
      at(
        -12,
        0,
        -0.055,
        () => {
          heart("#ea225d", "#561641", 2.5);
          line("#ff7594", 4, [-17, -7], [-15, -16, -8, -13]);
          line("#aa133e", 3, [1, 14], [12, 7, 17, -1]);
        },
        1.15 + 0.17 * kick,
      );
      line("#342241", 6.4, ...samples);
      line("#96526e", 2.5, ...samples);
      line("#ff489b75", 9, ...trail);
      line("#fffbb8", 3.5, ...trail);
      const [x, y] = trail[trail.length - 1];
      oval("#ff609c66", x, y, 7 + kick * 2);
      oval("#fffcdb", x, y, 3.8, 3.8, "#ffbd41", 1.6);
      for (const d of sides) {
        const ring = bump(t, d < 0 ? 0.4 : 0.65, 0.17);
        if (ring)
          at(
            34,
            d * 13,
            0,
            () => {
              line("#ff7899", 3, [0, 0], [6, 5 * d]);
              line("#ffe8b0", 2.6, [-6, 0], [-4, 8 * d]);
            },
            ring,
          );
      }
    },

    ({ c, t, ink }) => {
      const { line, at, heart, oval, flat, box } = brushes(c);
      const insert = ease(t, 0.07, 0.33) - ease(t, 0.62, 0.87);
      const twist = ease(t, 0.28, 0.56) - ease(t, 0.65, 0.91);
      const pop = ease(t, 0.46, 0.61);
      const recoil = bump(t, 0.59, 0.1);
      ink({ y: -0.046 * recoil, rotate: 0.032 * twist });
      at(
        -11,
        5 + 1.5 * twist,
        0.07 * twist - 0.13 * pop,
        () => {
          at(-11, -7 - 3 * pop - recoil, -0.3 * pop, () => {
            const hoop = [
              [0, 6],
              [0, -9],
              [0, -18, 23, -18, 23, -8 - 2 * pop],
              [23, -1 - 9 * pop],
            ];
            line("#593961", 9, ...hoop);
            line("#83e9fc", 5.3, ...hoop);
            line("#ecffff", 2, [1, -10], [2, -15, 10, -15]);
          });
          heart("#fa4675", plum, 3);
          line("#ff98a9", 3, [-16, -7], [-15, -13, -10, -13]);
          line("#c82456", 3, [2, 14], [13, 6, 18, -3]);
          oval("#ffda55", 0, -4, 7.5, 7.5, plum, 2);
          flat(plum, [-2, -4], [2, -4], [4, 6], [-4, 6]);
          oval(plum, 0, -4, 4);
        },
        1 - 0.06 * recoil,
        1 - 0.035 * twist,
      );
      at(
        13 - 24 * insert,
        1 + 3 * (1 - insert),
        0.22 - 0.22 * insert - 0.23 * twist,
        () => {
          box("#ffc642", 0, -2.6, 26, 5.2, 2, "#6e3824", 2);
          at(
            27,
            0,
            0,
            () => {
              oval("#ffcd49", 0, 0, 8, 10, "#71362d", 2.3);
              oval("#83404b", 0, 0, 3.4, 5);
              line("#fff8ab", 2.2, [-3, -6], [1, -7]);
              flat("#ffd558", [-23, 0], [-23, 7], [-18, 7], [-18, 0]);
            },
            1,
            0.2 + 0.8 * Math.abs(cos(PI * twist)),
          );
        },
      );
      if (pop)
        at(
          17,
          -14,
          0,
          () => {
            line("#ffdc6c", 3, [0, 0], [6, -5]);
            line(milk, 3, [3, 6], [12, 5]);
          },
          sin(PI * ease(t, 0.46, 0.87)),
        );
    },

    ({ c, t, ink }) => {
      const { path, flat, line, oval, at, box, heart } = brushes(c);
      const fizz = ease(t, 0.13, 0.29),
        puff = bump(t, 0.255, 0.1);
      const wobble = sin(26 * t) * (0.05 + 0.14 * puff);
      const tilt = -0.15 + wobble;
      ink({ rotate: wobble * 0.19, y: -0.032 * puff });
      at(
        -10,
        6.5 + 2 * puff,
        tilt,
        () => {
          path(
            "#8ee6f9",
            "#32305d",
            2.6,
            [-8, -21],
            [-8, -13],
            [-33, 0, -21, 20, -5, 20],
            [6, 20],
            [24, 20, 30, 0, 8, -13],
            [8, -21],
          );
          const slosh = 4 * sin(17 * t);
          path(
            "#ed3683",
            "#b12068",
            1.7,
            [-14, -4 + slosh * 0.45],
            [-5, -10 - slosh, 7, 1 + slosh, 14, -4 - slosh * 0.45],
            [24, 9, 14, 16, 6, 16],
            [-5, 16],
            [-16, 16, -23, 5, -14, -4 + slosh * 0.45],
          );
          line(
            "#ff92c2",
            2.1,
            [-14, -4 + slosh * 0.45],
            [-5, -10 - slosh, 7, 1 + slosh, 14, -4 - slosh * 0.45],
          );
          line("#edffff", 3.1, [-15, 7], [-18, 0, -12, -5]);
          oval(milk, 12, 8, 2.5);
          at(
            0,
            6 + sin(18 * t),
            0.13,
            () => heart("#ffe7e1", "#a72969", 3),
            0.32,
          );
          box("#c7fbff", -12, -24, 24, 7, 3, "#32305d", 2.2);
        },
        1 + 0.14 * puff,
        1 - 0.12 * puff,
      );
      at(
        -13 - 28 * fizz,
        -19 - 2 * sin(PI * fizz) + 17 * fizz * fizz,
        -0.12 - 4 * fizz,
        () => {
          path("#b9673a", "#642f2c", 2.2, [-8, -5], [8, -5], [6, 5], [-6, 5]);
          flat("#ffc16a", [-6, -4], [1, -4], [0, 3], [-4, 3]);
        },
        1 - 0.42 * ease(t, 0.35, 0.7),
      );
      for (let i = 0; i < 3; i++) {
        const u = ease(t, 0.19 + 0.14 * i, 0.73 + 0.115 * i);
        if (u <= 0 || u >= 1) continue;
        const size = (0.61 - 0.105 * i) * Math.pow(sin(PI * u), 0.56);
        at(
          -11 + u * (58 - 7 * i),
          -14 + 9 * u - 6 * sin(PI * u) + i * 6,
          0.35 * sin(7 * u + i),
          () => {
            heart(i === 1 ? "#ff8db8" : "#ff446f", plum, 3.3);
            line("#fff7fa", 4, [-15, -8], [-14, -14, -8, -13]);
          },
          size,
        );
      }
    },
  ],
  whale: [
    ({ c, t, ink }) => {
      const { line, path, flat, at, oval } = brushes(c);
      const u = ease(t, 0.03, 0.92),
        arc = sin(PI * u);
      const splash = bump(t, 0.73, 0.165) + bump(t, 0.185, 0.17);
      ink({ y: -0.045 * arc + 0.036 * splash, rotate: 0.025 * cos(PI * u) });
      path(
        "#2363ad",
        "#172e5c",
        2.3,
        [-49, 20],
        [-38, 9, -22, 17, -14, 15],
        [-1, 9, 9, 17, 19, 13],
        [30, 9, 43, 14, 49, 20],
        [46, 25],
        [-43, 25],
      );
      c.save();
      c.beginPath();
      c.rect(-61, -30, 122, 51);
      c.clip();
      at(-9 + 21 * u, 21 - 18 * arc, -0.46 * cos(PI * u) - 0.065, () => {
        at(-26, 3, 0.38 * sin(13 * t), () => {
          path(
            "#94cef6",
            "#34518c",
            2.3,
            [7, 2],
            [-1, -9, -2, -16, -12, -17],
            [-16, -14, -15, -6, -12, -3],
            [-20, -7, -26, -4, -27, 1],
            [-20, 0, -10, 9, 7, 6],
          );
          line("#f7feff", 2.2, [-6, -6], [-7, -13, -11, -13]);
        });
        path(
          "#e5f8ff",
          "#466cae",
          2.5,
          [-31, 5],
          [-14, 3, -17, -9, 0, -12],
          [20, -17, 36, -14, 38, -3],
          [42, 17, 13, 19, 2, 17],
          [-20, 15, -17, 9, -31, 8],
        );
        flat(
          "#90c8ed",
          [-30, 6],
          [-12, 3, 4, 12, 13, 6],
          [24, 2, 34, 8, 37, -2],
          [40, 16, 8, 17, -4, 14],
          [-19, 11, -21, 8, -30, 8],
        );
        for (let j = 0; j < 4; j++) {
          const x = 13 + 5.1 * j;
          line("#578ac7", 1.6, [x, 7], [x - 2, 10, x - 5, 14 - 0.52 * j]);
        }
        line("#264c86", 2.1, [12, 4], [23, 9, 36, 4, 38, 0]);
        oval(navy, 6, -1, 2.8, 3.35 - 2.6 * bump(t, 0.63, 0.04));
        oval(milk, 6.6, -2, 1.1);
        oval("#fd9fa4", 3, 4, 3.8, 1.9);
        line(milk, 3, [11, -9], [23, -12, 30, -7]);
        at(-7, 4, 0.32 * sin(19 * t), () => {
          path(
            "#709ed6",
            "#34518c",
            2.3,
            [6, 2],
            [-1, 15, -14, 17, -18, 12],
            [-6, 7, -11, 1, -6, 0],
          );
          line("#cdfbff", 2.3, [-12, 12], [-7, 11, -3, 5]);
        });
        at(0, -12, 0, () => {
          const puff = bump(t, 0.455, 0.205);
          if (puff > 0)
            for (const d of sides) {
              line(
                "#64dbff",
                3.5 * puff,
                [0, 0],
                [d * 2, -12 * puff, d * (8 + 2 * sin(19 * t)), -12 * puff],
              );
              oval("#bffbff", d * 11, -11 * puff, 3 * puff, 2.4 * puff);
              oval("#64dbff", d * 15, -7 * puff, 1.9 * puff);
            }
        });
      });
      c.restore();
      const crest = 5 * splash;
      path(
        "#54cff6",
        "#163f7a",
        2,
        [-48, 21],
        [-32, 20, -38, 9 - crest, -21, 19],
        [-15, 23, -8, 13, 3, 19],
        [10, 22, 15, 13 - crest, 22, 17 - crest],
        [30, 21, 40, 13, 48, 22],
        [36, 29, 15, 26, 1, 26],
        [-26, 27, -44, 26, -48, 21],
      );
      line("#e6ffff", 3, [-39, 18], [-32, 11 - crest, -26, 23, -17, 21]);
      line("#e6ffff", 3, [6, 21], [21, 14 - crest, 17, 20, 29, 18]);
      for (const d of sides) {
        const spray = ease(t, d < 0 ? 0.08 : 0.55, d < 0 ? 0.49 : 0.94);
        if (spray > 0 && spray < 1) {
          for (let i = 0; i < 3; i++) {
            const hop = sin(PI * spray);
            oval(
              i === 1 ? milk : "#78dfff",
              d * (24 + i * 5 + spray * 20),
              17 - (31 - i * 8) * hop,
              2.4 * hop,
              4.7 * hop,
              null,
              0,
              0.65 * d,
            );
          }
        }
      }
    },
  ],
  mask: [
    ({ c, t, ink }) => {
      const { path, line, flat, oval, at } = brushes(c);
      const show = ease(t, 0.03, 0.4) - ease(t, 0.73, 1);
      const sweep = sin(PI * ease(t, 0.13, 0.76));
      const tilt = -0.16 + 0.2 * show + 0.065 * sin(tau * t);
      const flutter = 0.18 * sin(16 * t);
      ink({ rotate: tilt * 0.18, y: -0.036 * sweep });
      at(
        -4 + 8 * sweep,
        1 + 2 * show,
        tilt,
        () => {
          line(plum, 7, [-27, -4], [-40, 17]);
          line("#ffbd4a", 4, [-27, -4], [-40, 17]);
          oval("#ffe283", -40, 17, 4, 4, plum, 2.3);
          for (let i = 0; i < 3; i++) {
            at(-23, -7, -0.98 + i * 0.47 + flutter * (1 - 0.21 * i), () => {
              const l = i === 2 ? 17 : 20;
              path(
                ["#ff4388", "#38dccc", "#ffad38"][i],
                plum,
                2.1,
                [0, 4],
                [-6, -3, -10, -12, 0, -l],
                [7, -13, 7, -2, 0, 4],
              );
              line(milk, 1.7, [0, 1], [-1, -6, 0, -l + 5]);
            });
          }
          path(
            "#793ec8",
            plum,
            3,
            [-35, -12],
            [-22, -3, -10, -18, 0, -5],
            [10, -18, 22, -3, 35, -12],
            [33, 9, 21, 20, 6, 10],
            [0, 15],
            [-6, 10],
            [-21, 20, -33, 9, -35, -12],
          );
          for (const d of sides)
            at(
              0,
              0,
              0,
              () => {
                flat(
                  "#af62e5",
                  [4, -5],
                  [13, -13, 22, -6, 30, -8],
                  [26, -2, 14, -6, 4, 1],
                );
                line("#ffce57", 2.5, [2, 6], [10, 3, 16, 24, 31, -4]);
                at(
                  15,
                  1,
                  -0.1,
                  () => {
                    path(
                      "#27173e",
                      "#fff3c3",
                      2.5,
                      [-9, 1],
                      [-4, -5, 3, -6, 10, -3],
                      [5, 5, -4, 6, -9, 1],
                    );
                  },
                  1,
                  1 - 0.86 * bump(t, 0.61, 0.076),
                );
                for (let i = 0; i < 3; i++)
                  oval("#fff5bb", 23 + i * 4, -4 - i * 1.4, 1.3);
              },
              d,
              1,
            );
          path("#1cf8ec", "#ffc744", 2.6, [0, -9], [6, -2], [0, 7], [-6, -2]);
          oval(milk, -1, -3, 1.6);
        },
        0.84 + 0.16 * show,
        1,
      );
    },
  ],
  violin: [
    ({ c, t, ink }) => {
      const { at, oval, line, path, box, flat } = brushes(c);
      const bow = sin(tau * 2.3 * t + 0.45 * sin(tau * 3 * t));
      const sway = sin(tau * t),
        nod = 0.75 + 1.6 * sin(tau * 2 * t);
      const mouse = "#b2a4d4";
      ink({ x: 0.016 * bow, rotate: 0.016 * sway });
      line("#52314e", 4.4, [-16, 20], [-34, 32, -54, 15, -42, 8 - 3 * sway]);
      line("#fc9aa9", 2.4, [-16, 20], [-34, 32, -54, 15, -42, 8 - 3 * sway]);
      oval("#15162f", -12, 25, 25, 2.7);
      for (const d of sides)
        oval("#604673", -12 + d * 9, 23, 7.5, 3.4, navy, 2.2, -0.05 * d);
      at(-14, 11, 0.09 * sway, () => {
        path(
          "#302b59",
          navy,
          2.5,
          [-12, 9],
          [-15, -17, 11, -18, 13, 9],
          [7, 14, -9, 13, -12, 9],
        );
        flat(milk, [-7, -8], [7, -8], [1, 9]);
        at(-3, -10 + nod, 0.11 * bow, () => {
          for (const d of sides) {
            oval(mouse, d * 12, -12, 9.7, 10, navy, 2.6);
            oval("#ffacba", d * 12, -12, 6);
          }
          path(
            mouse,
            navy,
            2.5,
            [-17, -3],
            [-17, -22, 11, -21, 15, -9],
            [18, -4, 24, -4, 22, 0],
            [21, 8, -17, 15, -17, -3],
          );
          oval("#ffd8c6", 9, 1, 12, 5);
          oval(navy, 21, -3, 3.5);
          oval("#fe839e", -7, 2, 4, 2.2);
          line(navy, 2.6, [-6, -5], [-3, -1, 1, -5]);
          line(navy, 2.4, [7, -6], [9, -3, 12, -6]);
          line(plum, 1.7, [6, 2], [9, 5, 12, 2]);
        });
        for (const d of sides)
          oval("#ff5567", d * 4, -2, 4, 3.6, plum, 1.8, d * -0.35);
      });
      at(10, 8, -0.24 + 0.06 * bow, () => {
        line("#6c2e37", 7, [7, 0], [35, 0]);
        for (const d of sides) {
          line("#532940", 2.3, [29 + d * 2, 0], [29 + d * 2, d * 6]);
          oval("#ffce70", 29 + d * 2, d * 6, 2.4, 1.7, plum, 1.3);
        }
        oval("#f98732", 35, 0, 4, 4, plum, 2);
        path(
          "#e66722",
          "#55233a",
          2.6,
          [-19, 0],
          [-20, -9, -10, -13, -5, -8],
          [0, -4, 2, -9, 7, -8],
          [17, -8, 17, 8, 7, 8],
          [2, 9, 0, 4, -5, 8],
          [-10, 13, -20, 9, -19, 0],
        );
        oval("#933845", -13, 3, 4.8, 4);
        line("#ffcb63", 2.3, [-15, -4], [-12, -8, -8, -6]);
        line("#4c2740", 4, [5, 0], [27, 0]);
        line("#ffdb86", 1.7, [-10, 0], [28, 0]);
        line(milk, 2.4, [-4, -4], [-4, 4]);
        oval("#ead4ef", 20, 4, 4, 3.7, navy, 1.9);
        at(0, -4 + bow * 4, 0.38 + 0.11 * bow, () => {
          line("#723342", 3, [-1, 14], [-5, -6, -2, -20], [1, -20]);
          line("#fef7bd", 1.8, [1, -20], [1, 14]);
          box(navy, -3, 9, 6, 8, 1.8);
          oval("#d2bde5", -2, 14, 5.2, 4, navy, 1.8);
        });
      });
    },
  ],
  sky: [
    ({ c, t, ink }) => {
      const { at, path, flat, line, oval, box } = brushes(c);
      const bank = 0.23 * cos(tau * t);
      ink({ rotate: bank * 0.16, y: 0.018 * sin(tau * t) });
      at(0, 0, -0.04 * sin(tau * t), () => {
        c.scale(1.15, 1);
        box("#8692bf", -28, -26, 56, 52, 18, navy, 2.8);
        box("#e9f4ff", -26, -26, 52, 49, 17);
        box("#3880e6", -21, -21, 42, 40, 13, "#43548c", 3);
        c.save();
        c.clip();
        box("#50c8ff", -23, -12, 46, 33, 8);
        box("#9be7ff", -25, 0, 54, 23, 1);
        oval(
          "#ffc94d",
          7 + 4 * sin(5 * t),
          -10 - 3 * sin(PI * t),
          6,
          6,
          "#fffcb6",
          2,
        );
        for (let i = 0; i < 4; i++) {
          const x = i * 25 - 13 - 42 * t;
          const y = i % 2 ? -1 : 6;
          flat(
            "#faffff",
            [x - 13, y],
            [x - 9, y - 5, x - 5, y - 3],
            [x - 4, y - 12, x + 7, y - 10, x + 7, y - 4],
            [x + 13, y - 4, x + 16, y],
          );
        }
        at(0, 8, bank, () => {
          path(
            "#c2cbdf",
            "#3f5888",
            2.1,
            [-26, 4],
            [12, -6],
            [16, -12],
            [18, -11],
            [17, -3],
            [-12, 18],
            [-24, 18],
          );
          flat("#ff5b55", [10, -4], [16, -11], [17, -11], [16, -3]);
          line(milk, 2.3, [-20, 4], [10, -4]);
          line("#7286b6", 1.7, [-17, 11], [10, -2]);
        });
        c.restore();
        line(milk, 2.3, [-23, -9], [-22, -19, -14, -21]);
        box("#56678a", -7, 20, 14, 3, 1.5);
      });
      for (const d of sides)
        at(d * 35, d * 8, 0, () => {
          const drift = sin(tau * t + d);
          line("#c9f4fe", 2.5, [-4 + 3 * drift, 0], [9 + 3 * drift, 0]);
          line("#77ccff", 2.3, [-1 - 4 * drift, 6], [6 - 4 * drift, 6]);
        });
    },

    ({ c, t, ink }) => {
      const { at, flat, path, line, oval, box } = brushes(c);
      const part = ease(t, 0.035, 0.74);
      ink({ y: -0.032 * part });
      path(
        "#449ff6",
        "#384680",
        2.5,
        [-49, 21],
        [-50, -8, -38, -24, -19, -24],
        [18, -24],
        [44, -23, 50, -6, 49, 21],
        [42, 26, -40, 26, -49, 21],
      );
      c.save();
      c.clip();
      flat("#6acfff", [-54, 10], [-9, -3, 31, 9, 50, -8], [54, 28], [-55, 28]);
      flat("#abf1ff", [-51, 18], [-28, 14, 28, 21, 48, 9], [52, 28], [-51, 28]);
      const sx = -6 + 13 * part,
        sy = -2 - 7 * part;
      for (let i = 0; i < 8; i++)
        at(sx, sy, (i * tau) / 8 + 0.61 * part, () => {
          line("#fff3ac", 2.7, [12, 0], [15 + 2 * part, 0]);
        });
      oval("#ffcd44", sx, sy, 9, 9, milk, 2.2);
      for (const d of sides)
        at(
          d * (7 + 25 * part),
          -1 + 4 * d,
          0,
          () => {
            path(
              "#d2f2ff",
              "#4e80c5",
              1.7,
              [-23, 1],
              [-26, -4, -17, -10, -10, -7],
              [-8, -20, 8, -19, 11, -9],
              [21, -12, 26, 0, 19, 2],
              [-15, 3],
            );
            flat(
              milk,
              [-20, -4],
              [-15, -10, -11, -6, -9, -6],
              [-7, -20, 10, -17, 10, -7],
              [17, -10, 20, -6, 21, -3],
            );
          },
          0.94,
        );
      for (const d of sides)
        at(
          0,
          0,
          0,
          () => {
            flat("#475291", [22, 26], [24, 17], [35, 12], [35, 26]);
            path(
              d === -1 ? "#db6753" : "#d18e58",
              "#57374e",
              2,
              [29, 25],
              [31, 9],
              [50, 1],
              [52, 25],
            );
            line("#782c45", 4, [28, 10], [52, 0]);
            line("#ff9369", 2, [28, 8], [52, -2]);
            line("#613843", 5, [42, 4], [42, -3]);
            for (const x of [35, 43]) box("#ffefae", x, 12, 5, 8, 1, navy, 1.6);
          },
          d,
          1,
        );
      c.restore();
    },

    ({ c, t, ink }) => {
      const { flat, line, box, path, oval, at } = brushes(c);
      const dusk = ease(t, 0.34, 0.73);
      const travel = ease(t, 0.04, 0.75);
      const x = -16 + 54 * travel,
        y = -9 - 6 * sin(PI * travel) + 17 * travel * travel;
      const rise = ease(t, 0.32, 0.88);
      ink({ y: -0.023 * sin(PI * t) });
      box("#6988f4", -44, -24, 88, 48, 22, "#333364", 3);
      c.save();
      c.clip();
      box("#fd8684", -45, -8, 90, 35, 3);
      box("#ffbf5a", -45, 1, 90, 25, 3);
      c.save();
      c.globalAlpha *= dusk;
      box("#282771", -45, -25, 90, 50, 3);
      box("#57368f", -45, -7, 90, 32, 3);
      box("#925da7", -45, 3, 90, 22, 3);
      for (let i = 0; i < 7; i++) {
        oval(
          "#fffbd0",
          -34 + i * 11,
          -12 + 6 * sin(8 * i),
          1.2 + 0.48 * sin(16 * t + i),
        );
      }
      c.restore();
      oval("#ffe387", x, y, 8.5, 8.5, "#fff8c0", 2);
      at(
        -22 + 11 * rise,
        2 - 15 * rise,
        -0.28,
        () => {
          path(
            "#fff8c0",
            "#6b437b",
            1.5,
            [-2, -11],
            [-15, -7, -13, 10, 0, 10],
            [6, 10, 10, 7, 10, 3],
            [0, 5, -5, -2, -2, -11],
          );
        },
        rise,
      );
      for (let i = 0; i < 3; i++) {
        const x0 = -42 + i * 27 + 8 * t,
          y0 = -4 + (i % 2) * 5;
        line("#ffdce1", 2.2, [x0, y0], [x0 + 9 + i * 3, y0]);
      }
      flat(
        "#744d9f",
        [-45, 8],
        [-32, -3],
        [-12, 9],
        [3, 2],
        [19, 13],
        [45, 0],
        [45, 25],
        [-45, 25],
      );
      path(
        "#353a78",
        "#282451",
        1.9,
        [-34, 26],
        [-6, -3],
        [7, 6],
        [17, -4],
        [38, 17],
        [44, 26],
      );
      flat("#cca8dc", [-15, 8], [-6, -2], [2, 4], [-4, 3], [-6, 6], [-10, 4]);
      flat("#ffafc2", [10, 4], [17, -3], [25, 5], [20, 3], [16, 6], [15, 2]);
      flat(
        "#152850",
        [-45, 7],
        [-23, 19, -4, 13],
        [21, 8, 42, 14, 51, 5],
        [51, 29],
        [-45, 29],
      );
      c.restore();
    },

    ({ c, t, ink }) => {
      const { line, path, flat, at, oval } = brushes(c);
      const turn = ease(t, 0.04, 0.87),
        dive = sin(tau * t);
      const fan = ease(t, 0.36, 0.83);
      ink({ y: 0.034 * dive, rotate: 0.021 * sin(8 * t) });
      oval("#766edf", 0, -3, 48, 22, "#363371", 2.4);
      c.save();
      c.clip();
      flat(
        "#ed88b8",
        [-53, -2],
        [-20, -19, 33, -6, 52, -16],
        [50, 30],
        [-50, 30],
      );
      flat("#ffb57f", [-52, 10], [-8, -3, 34, 1, 52, -4], [49, 28], [-52, 28]);
      for (const d of sides) {
        const dx = 13 * d * cos(PI * turn);
        line("#fffcdd", 2.4, [-18 + dx, d * 14], [-4 + dx, d * 14]);
      }
      c.restore();
      for (const d of sides)
        at(
          21 * d,
          15 + 2 * d * sin(5 * t),
          0,
          () => {
            path(
              "#afc1ff",
              "#504c99",
              2,
              [-30, 5],
              [-32, -2, -25, -11, -14, -5],
              [-10, -19, 8, -19, 11, -9],
              [26, -14, 36, 3, 22, 8],
              [7, 12, -21, 12, -30, 5],
            );
            flat(
              "#ffe7db",
              [-28, 1],
              [-25, -8, -18, -6, -13, -3],
              [-9, -21, 8, -17, 10, -7],
              [23, -12, 28, -2, 25, 0],
              [-1, 5, -10, 4, -28, 1],
            );
          },
          d * 0.95,
          0.88,
        );
      for (const i of [-1, 1, 0]) {
        const flap = sin(tau * (2.33 * t + 0.18 * i));
        const x = (i === 0 ? 5 : -18) + 30 * (turn - 0.5);
        const y =
          -3 + i * (7 + 3 * fan) + dive * (i === 0 ? 5 : 2.5) - 4 * turn;
        const size = i === 0 ? 0.65 : 0.35;
        at(
          x,
          y,
          0.12 * cos(tau * t) + i * fan * 0.18,
          () => {
            const high = -15 + 8 * flap,
              low = 13 - 8 * flap;
            path(
              "#4779c5",
              "#253763",
              2.1,
              [-6, -1],
              [-13, -8, -17, high, -24, high],
              [-9, high - 1, 3, -11, 6, -3],
            );
            path(
              "#3386c0",
              "#243a69",
              2.1,
              [-6, -4],
              [3, -7, 8, -6, 10, -8],
              [15, -12, 20, -7, 20, -3],
              [10, 11, -3, 4, -8, 3],
              [-19, 9, -25, 10],
              [-16, 1],
              [-24, -3],
            );
            flat("#feae72", [19, -5], [27, -4], [19, -1]);
            flat(
              "#fffbea",
              [-6, 1],
              [6, 1, 5, -5, 19, -2],
              [11, 8, 1, 5, -6, 1],
            );
            oval(milk, 15, -6, 1.8);
            path(
              "#508ffc",
              "#253d72",
              2.2,
              [7, 0],
              [2, 10, -6, low, -22, low + 1],
              [-13, low - 4, -13, 4, -7, 1],
            );
            line("#c3ebff", 2.5, [-10, low - 4], [-5, low - 6, 0, 4]);
          },
          size,
        );
      }
    },
  ],
  break: [
    ({ c, t, ink }) => {
      const { line, at, flat, path } = brushes(c);
      const tug = ease(t, 0.035, 0.35);
      const u = ease(t, 0.33, 0.59);
      const jerk = bump(t, 0.48, 0.15);
      const gap = 9 * u + 4 * jerk;
      const flick = sin(23 * t) * bump(t, 0.52, 0.43);
      ink({ scaleX: 1 + 0.085 * tug - 0.09 * jerk, rotate: 0.044 * flick });
      for (const d of sides) {
        at(
          d * gap,
          1.9 * flick * d,
          -0.18 * u * d + 0.14 * flick,
          () => {
            const loop = [
              [9, -10],
              [22, -10],
              [35, -10, 35, 10, 22, 10],
              [9, 10],
              [-4, 10, -4, -10, 9, -10],
            ];
            at(
              15,
              0,
              0.08 - 0.14 * tug,
              () => {
                line("#26264a", 12, ...loop);
                line("#9886c8", 7, ...loop);
                line("#f8e2ff", 2.6, [8, -11], [17, -11]);
              },
              0.76,
              0.8,
            );
            const broken = [
              [0, -7],
              [10, -7],
              [21, -7, 21, 7, 10, 7],
              [0, 7],
            ];
            line("#172a51", 11, ...broken);
            line("#4bc7f1", 6.8, ...broken);
            line("#b4f8ff", 2.5, [0, -8], [10, -8], [14, -8, 16, -5]);
            line("#29224a", 11, [23, -8], [17, -8, 16, -2]);
            line("#c1abeb", 6.6, [23, -8], [17, -8, 16, -2]);
            line("#fff6ff", 2, [22, -9], [18, -9, 17, -6]);
            if (gap > 2)
              for (const q of sides) {
                flat(
                  "#fbffff",
                  [-3, 7 * q - 3],
                  [-5, 7 * q + 2],
                  [0, 7 * q + 3],
                  [3, 7 * q - 1],
                );
              }
          },
          d,
          1,
        );
      }
      const blast = ease(t, 0.33, 0.76);
      if (blast > 0 && blast < 1) {
        for (const d of sides) {
          at(
            0,
            d * (7 + 11 * blast),
            0.03,
            () => {
              path(
                "#ffd759",
                "#933848",
                1.6,
                [-5, -2],
                [0, -12],
                [5, -2],
                [1, 4],
              );
              for (const q of sides)
                line("#ffb242", 3, [q * 10, 0], [q * 15, -6]);
            },
            sin(PI * blast),
            -d * sin(PI * blast),
          );
        }
      }
    },

    ({ c, t, ink }) => {
      const { at, oval, path, flat, line, box } = brushes(c);
      const bend = ease(t, 0.12, 0.39),
        snap = ease(t, 0.365, 0.498);
      const recoil = bump(t, 0.505, 0.15),
        settle = ease(t, 0.55, 0.87);
      ink({ scaleX: 1 + 0.046 * recoil, y: -0.034 * recoil });
      for (const d of sides)
        at(
          0,
          0,
          0,
          () => {
            const away = 10 * snap + 4 * recoil;
            at(
              away,
              3 * bend - 4 * snap + 4 * settle,
              -0.075 * bend - 0.32 * snap - 0.13 * recoil + 0.16 * settle,
              () => {
                path(
                  "#ffbb7f",
                  "#77393d",
                  2.5,
                  [10, 2],
                  [7, -3, 9, -13, 15, -12],
                  [19, -17, 26, -13, 28, -7],
                  [35, -8, 34, 1, 39, 13],
                  [22, 18],
                  [10, 8],
                );
                line("#a45e44", 2.1, [20, -10], [20, -5]);
                const jagged = d < 0 ? [-4, 2, 0, 6, -3] : [4, -2, 0, -6, 3];
                path(
                  "#ffc840",
                  "#743449",
                  2.2,
                  [0, -6],
                  [31, -6],
                  [31, 6],
                  [0, 6],
                  [snap * jagged[4], 3],
                  [snap * jagged[3], 0],
                  [snap * jagged[1], -2],
                  [snap * jagged[0], -4],
                );
                if (d > 0) {
                  path("#ffe2a0", "#733f40", 2, [30, -6], [43, 0], [30, 6]);
                  flat(navy, [38, -3], [44, 0], [38, 3]);
                } else {
                  box("#fa6f87", 30, -6, 11, 12, 3, plum, 2);
                  box("#a5cbd4", 28, -6, 5, 12, 1, navy, 1.6);
                }
                line("#ffe898", 2, [4, -3], [30, -3]);
                if (snap > 0.02) {
                  flat(
                    "#ffe3a6",
                    [0, -5],
                    [5, -5],
                    [3, -1],
                    [6, 3],
                    [2, 5],
                    [0, 5],
                    [snap * jagged[3], 0],
                  );
                  line(navy, 2.4, [3, 0], [snap * jagged[3], 0]);
                }
                path("#3193bd", navy, 2, [34, 5], [44, 7], [44, 20], [32, 20]);
                path(
                  "#ffc68e",
                  "#793947",
                  2.2,
                  [32, 5],
                  [32, 19],
                  [18, 19, 14, 13, 12, 6],
                  [4, 3, 6, -6, 11, -6],
                  [16, -7, 20, 1, 21, 3],
                  [29, -2, 32, 5],
                );
                line("#fff0bc", 2.5, [10, -2], [13, -3, 15, 0]);
                for (const x of [22, 27])
                  line("#ca784d", 2, [x, 5], [x - 1, 10]);
              },
            );
            const u = ease(t, 0.375, 0.67);
            if (u > 0 && u < 1) {
              line(
                "#ffda65",
                3.3 * sin(PI * u),
                [3, -7 - 8 * u],
                [9, -13 - 11 * u],
              );
              line(milk, 2.3 * sin(PI * u), [1, 5 + 11 * u], [5, 13 + 12 * u]);
              at(7 + 6 * u, -8 - 8 * sin(u * PI) + 18 * u * u, 10 * u, () =>
                flat("#f6b376", [-3, -2], [3, -1], [2, 4]),
              );
            }
          },
          d,
          1,
        );
    },
  ],

  lemon: [
    ({ c, t, ink }) => {
      const { at, line, oval, path, flat } = brushes(c);
      const arrive = ease(t, 0.035, 0.42);
      const bounce = sin(PI * arrive) + 0.44 * bump(t, 0.51, 0.114);
      const squash = bump(t, 0.39, 0.076) + 0.5 * bump(t, 0.59, 0.07);
      const roll = ease(t, 0.18, 0.72);
      const rock = sin(20 * t) * bump(t, 0.74, 0.27);
      ink({ y: 0.029 * squash - 0.026 * bounce, scaleX: 1 + 0.042 * squash });
      oval("#57452b77", 2, 22, 39, 3.2);
      at(
        -21 + 9 * arrive,
        3 - 6 * bounce + 3 * squash,
        0.35 - 0.57 * arrive + 0.08 * rock,
        () => {
          at(11, -11, -0.2 + 0.18 * sin(14 * t), () => {
            path(
              "#38c566",
              "#245e4e",
              2.8,
              [-2, 0],
              [7, -13, 22, -4, 26, 0],
              [15, 7, 7, 8, -2, 0],
            );
            line("#eaff99", 1.9, [1, 0], [11, -2, 18, 1]);
          });
          path(
            "#ffdf32",
            "#8a4721",
            2.8,
            [-27, 1],
            [-32, -3, -24, -5, -22, -5],
            [-15, -22, 14, -24, 23, -5],
            [30, -4, 30, 2, 24, 4],
            [16, 21, -10, 24, -22, 6],
            [-27, 6, -28, 4, -27, 1],
          );
          flat(
            "#ffae23",
            [-23, 1],
            [-13, 16, 14, 16, 24, 0],
            [19, 18, -11, 27, -23, 1],
          );
          line("#fffab3", 3.7, [-16, -5], [-12, -11, -5, -11]);
          for (const d of sides) {
            oval("#5b3424", d * 8, -1, 2, 3 - 0.98 * squash);
            oval("#ff9956", d * 12, 4, 3.5, 1.7);
          }
          line("#733328", 2, [-3, 3], [0, 7, 3, 3]);
        },
        1 + 0.06 * squash,
        1 - 0.14 * squash,
      );
      at(
        41 - 18 * roll + 3 * rock,
        7 - 4 * sin(PI * roll),
        -3.9 * roll + 0.13 * rock,
        () => {
          oval("#ffee47", 0, 0, 18, 18, "#854a21", 2.5);
          oval("#fffce2", 0, 0, 15);
          for (let i = 0; i < 7; i++)
            at(0, 0, (i * tau) / 7, () => {
              path(
                i % 2 ? "#ffbf20" : "#ffda30",
                null,
                0,
                [2, 0],
                [11, -5, 12, -4],
                [15, 0, 12, 4],
                [10, 5, 2, 0],
              );
              oval("#fff390", 9, -1.6, 2.6, 1.2, null, 0, -0.16);
            });
        },
        0.18 + 0.82 * ease(t, 0.16, 0.43),
      );
    },
  ],
  book: [
    ({ c, t, ink }) => {
      const { at, line, box, oval, path } = brushes(c);
      const settle =
        bump(t, 0.23, 0.09) + bump(t, 0.35, 0.07) + bump(t, 0.49, 0.08);
      ink({ y: 0.038 * settle, scaleY: 1 - 0.061 * settle });
      oval("#35184677", -3, 23, 39, 3.2);
      for (let i = 0; i < 3; i++) {
        const fall = ease(t, 0.01 + 0.095 * i, 0.215 + 0.125 * i);
        const impact = bump(t, 0.215 + 0.125 * i, 0.064);
        const w = [66, 55, 59][i];
        const tilt = (1 - fall) * 0.16 - 0.02 * (i - 1) + 0.018 * settle;
        const d = i === 1 ? -1 : 1;
        at(
          [0, 6, -5][i] + d * 13 * (1 - fall),
          17 - i * 12 - 10 * (1 - fall) + impact,
          tilt * d,
          () => {
            const cover = ["#28c3be", "#ff7567", "#9864ef"][i];
            box(cover, -w / 2, -6, w, 12, 5, navy, 2.2);
            box("#fff0c5", -w / 2 + 8, -3.8, w - 8, 7.6, 2, "#634564", 1.4);
            line("#c89463", 1.3, [-9, 0], [w / 2 - 3, 0]);
            line("#fff2b0", 2.2, [-w / 2 + 4, -2], [-w / 2 + 4, 2]);
            if (i === 1)
              path(
                "#f54468",
                plum,
                1.6,
                [14, -1],
                [22, -1],
                [22, 11],
                [18, 8],
                [14, 11],
              );
          },
          d,
          1 - 0.2 * impact,
        );
      }
      const drop = ease(t, 0.27, 0.51);
      if (drop) {
        const swing = sin(25 * t) * bump(t, 0.54, 0.33);
        at(
          -5 + 3 * swing,
          -19 + 2 * drop - 1.8 * bump(t, 0.59, 0.086),
          -0.13 * swing,
          () => {
            line(plum, 2.8, [-4, 0], [0, -4, 4, 0]);
            for (const d of sides) {
              line(plum, 3, [d * 18, 0], [d * 23, -3]);
              oval("#91e7f5", d * 11, 0, 7.7, 7.4, plum, 3);
              line("#efffff", 2.6, [d * 11 - 3, 1], [d * 11 + 1, -3]);
            }
          },
          drop,
        );
      }
    },

    ({ c, t, ink }) => {
      const { at, line, flat, path, oval, box } = brushes(c);
      const up = ease(t, 0.08, 0.31) - 0.74 * ease(t, 0.67, 0.88);
      const gaze = sin(15 * t),
        doze = ease(t, 0.62, 0.81);
      const peek = bump(t, 0.46, 0.12),
        tilt = -0.12 * peek + 0.17 * doze;
      ink({ rotate: tilt * 0.14, y: -0.038 * up });
      at(0, 4 - 11 * up, tilt, () => {
        path(
          "#ce6f3f",
          "#52243d",
          2.8,
          [-20, -4],
          [-23, -18],
          [-9, -13],
          [0, -17, 9, -13],
          [23, -18],
          [20, -3],
          [30, 24, -30, 24, -20, -4],
        );
        for (const d of sides) {
          oval("#fff1cb", d * 9, 0, 10, 10, "#833451", 1.8);
          at(d * 9, 0, 0, () => {
            const open = (1 - doze) * (1 - bump(t, 0.365, 0.05));
            if (open > 0.12) {
              oval(navy, gaze * 2, 1, 5, 5.7 * open);
              oval(milk, gaze * 2 + 2, -1, 1.8, 1.8 * open);
            } else line(plum, 2.5, [-5, 0], [0, 4, 5, 0]);
          });
        }
        path("#ffba35", "#7a3732", 1.7, [0, 9], [-4, 2], [0, 0], [4, 2]);
      });
      at(0, 14 + 1.5 * sin(11 * t), 0.036 * gaze, () => {
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              path(
                "#fff0b9",
                "#69354c",
                2,
                [1, -9],
                [13, -13, 31, -14],
                [31, 5],
                [0, 10],
              );
              path(
                "#d7345b",
                "#542048",
                2.5,
                [1, -6],
                [28, -11],
                [34, -12],
                [34, 6],
                [1, 11],
              );
              line("#ffb44e", 1.8, [6, -3], [28, -7]);
              line("#ffb44e", 1.8, [6, 6], [28, 2]);
              oval("#e9944c", 33, -1, 5.7, 5, plum, 2);
              line("#a2432d", 1.7, [34, -2], [37, -3]);
            },
            d,
            1,
          );
        box("#fb6d61", -3.6, -8, 7.2, 20, 2, plum, 2);
        for (const d of [-3, 7]) line("#ffdb78", 2, [-2, d], [2, d]);
      });
    },
  ],

  neon: [
    ({ c, t, ink }) => {
      const { path, flat, box, line, oval, at } = brushes(c);
      const glow = ease(t, 0.03, 0.2) * (0.94 + 0.06 * sin(28 * t));
      const pink = glow * (1 - 0.64 * bump(t, 0.265, 0.034));
      const blue = ease(t, 0.16, 0.32) * (1 - 0.55 * bump(t, 0.736, 0.037));
      ink({ rotate: 0.012 * sin(9 * t), y: -0.016 * glow });
      function tube(color, strength, ...pts) {
        line("#482252", 4, ...pts);
        for (const [w, a] of [
          [11, 0.15],
          [6.4, 0.42],
          [4, 0.95],
          [1.55, 0.98],
        ]) {
          c.save();
          c.globalAlpha *= strength * a;
          line(w < 2 ? "#fffcfa" : color, w, ...pts);
          c.restore();
        }
      }
      box("#20193d", -48, -22, 96, 48, 6);
      for (const d of sides)
        at(
          0,
          0,
          0,
          () => {
            flat(
              "#3d2d66",
              [4, 13],
              [4, -8],
              [15, -9],
              [15, -17],
              [35, -18],
              [38, 16],
            );
            for (let j = 0; j < 3; j++) {
              const x = 6 + 7 * j;
              line(j === 1 ? "#f68cff" : "#64b7d6", 1.6, [x, -4], [x, -1]);
              line("#ffc671", 1.8, [x, 4], [x, 7]);
            }
            path(
              "#362149",
              "#664171",
              1.9,
              [8, 13],
              [28, 6],
              [31, -21],
              [48, -25],
              [48, 23],
            );
            line("#7c5186", 2, [10, 13], [45, 23]);
            tube(
              d === 1 ? "#ff37a2" : "#28cfff",
              d === 1 ? pink : blue,
              [36, 10],
              [47, 15],
            );
          },
          d,
          1,
        );
      for (let i = 0; i < 3; i++) {
        const x = 10 + 1.6 * sin(17 * t + i),
          y = 15 + i * 4;
        line(
          "#fa45ab",
          2.4 * pink + 0.1,
          [-x * 1.8 - i * 3, y],
          [-x * 0.7 - i * 3, y],
        );
        line(
          "#3addf8",
          2.4 * blue + 0.1,
          [x * 0.6 + i * 2, y],
          [x * 1.8 + i * 3, y],
        );
      }
      at(-27, -5, 0.025 * sin(8 * t), () => {
        box("#351443", -18, -18, 36, 34, 6, "#93436e", 1.6);
        tube("#ff138d", pink, [-12, -4], [10, -4], [10, 12, -12, 12, -12, -4]);
        tube("#fc218d", pink, [10, -2], [17, -4, 16, 3, 10, 4]);
        tube(
          "#ffe06c",
          pink,
          [-4, -9],
          [-6 + 2 * sin(18 * t), -13, -2, -13, -4, -16],
        );
        tube("#fc218d", pink, [-12, 11], [11, 11]);
      });
      at(28, -6, -0.057 * sin(8 * t), () => {
        box("#132954", -14, -17, 28, 34, 5, "#3557aa", 2.2);
        tube("#25d9ff", blue, [-6, 6], [-6, -8], [8, -11], [8, 2]);
        for (const d of sides) {
          const x = d === 1 ? 5 : -9,
            y = d === 1 ? 3 : 7;
          c.save();
          c.globalAlpha *= blue;
          oval("#37ebff55", x, y, 7, 6);
          oval("#22efff", x, y, 5, 4, null, 0, -0.43);
          oval(milk, x, y, 2.8, 1.6, null, 0, -0.43);
          c.restore();
        }
      });
    },
  ],
};

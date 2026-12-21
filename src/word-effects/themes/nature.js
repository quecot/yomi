const { sin, cos, PI } = Math;
const tau = 2 * PI,
  sides = [-1, 1];
const navy = "#1f2856",
  bark = "#5a2f37",
  moss = "#15524e",
  berry = "#782346";
const snow = "#fffce9",
  sun = "#ffd351",
  coral = "#ff5b63",
  mint = "#96ec55";
const aqua = "#5ddfff",
  pool = "#2679dc",
  deep = "#174a89";
function ease(t, a, b) {
  const v = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}
const beat = (t, a, w) => 1 - ease(Math.abs(t - a), 0, w);
const arc = (t, a, b) => sin(PI * ease(t, a, b));

function draw(c) {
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
  function p(fill, edge, w, start, ...rest) {
    c.beginPath();
    c.moveTo(...start);
    for (const pt of rest) {
      if (pt.length === 2) c.lineTo(...pt);
      else if (pt.length === 4) c.quadraticCurveTo(...pt);
      else c.bezierCurveTo(...pt);
    }
    if (fill) c.closePath();
    paint(fill, edge, w);
  }
  const f = (color, ...pts) => p(color, null, 0, ...pts);
  const l = (color, w, ...pts) => p(null, color, w, ...pts);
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
  function twin(fn) {
    for (const d of sides) at(0, 0, 0, () => fn(d), d, 1);
  }
  function fade(alpha, fn) {
    c.save();
    c.globalAlpha *= alpha;
    fn();
    c.restore();
  }
  function face(x, y, size, blink = 0, smile = 1) {
    at(
      x,
      y,
      0,
      () => {
        twin(() => {
          o(navy, 7, 0, 2.35, 3.2 - 2.4 * blink);
          o("#ff9892", 10, 4, 3, 1.65);
        });
        l(navy, 2.1, [-3, 3], [0, 3 + 4 * smile, 3, 3]);
      },
      size,
    );
  }
  function leaf(x, y, angle, size, color = mint) {
    at(
      x,
      y,
      angle,
      () => {
        p(
          color,
          moss,
          1.9,
          [0, 0],
          [1, -7, 9, -9, 17, -5],
          [11, 3, 6, 4, 0, 0],
        );
        l("#398f4c", 1.4, [0, 0], [8, -3, 12, -4]);
      },
      size,
    );
  }
  function flower(x, y, a, size, color = snow) {
    at(
      x,
      y,
      a,
      () => {
        for (let i = 0; i < 5; i++)
          at(0, 0, (tau * i) / 5, () => o(color, 0, -4.3, 3.4, 4.2));
        o("#ffbb2c", 0, 0, 3.3, 3.3, "#ae5722", 1.2);
      },
      size,
    );
  }
  function pine(x, y, size, green = "#288370") {
    at(
      x,
      y,
      0,
      () => {
        l(bark, 3.6, [0, -6], [0, 0]);
        p(
          green,
          moss,
          1.6,
          [0, -23],
          [7, -12],
          [4, -12],
          [10, -4],
          [-10, -4],
          [-4, -12],
          [-7, -12],
        );
        f("#7dd972", [0, -22], [0, -6], [-7, -6], [-1, -13], [-5, -13]);
      },
      size,
    );
  }
  function glint(x, y, size, color = snow) {
    at(
      x,
      y,
      0,
      () =>
        f(
          color,
          [0, -8],
          [1, -1, 6, 0],
          [1, 1, 0, 8],
          [-1, 1, -6, 0],
          [-1, -1, 0, -8],
        ),
      size,
    );
  }
  function cloud(x, y, size, color = snow) {
    at(
      x,
      y,
      0,
      () =>
        f(
          color,
          [-17, 2],
          [-16, -5, -10, -5, -7, -4],
          [-4, -14, 8, -10, 8, -3],
          [13, -5, 18, -2, 18, 2],
        ),
      size,
    );
  }
  function bubble(x, y, size, color = "#6ae6ff80") {
    at(
      x,
      y,
      0,
      () => {
        o(color, 0, 0, 10, 10, "#cafcff", 1.8);
        l(snow, 2.4, [-6, -2], [-5, -6, -2, -6]);
        l("#ffb6e1", 2.3, [3, 7], [7, 5, 7, 2]);
      },
      size,
    );
  }
  function spray(t, x, y, a, b, color = aqua, distance = 31, height = 27) {
    for (const d of sides)
      for (let i = 0; i < 3; i++) {
        const u = ease(t, a + i * 0.025, b + i * 0.034),
          pop = sin(PI * u);
        if (pop > 0.01)
          o(
            i === 1 ? snow : color,
            x + d * (6 + u * (distance + 4 * i)),
            y - (height - 7 * i) * pop,
            2.6 * pop,
            4.65 * pop,
            null,
            0,
            d * (1.2 - u * 2),
          );
      }
  }
  return {
    p,
    f,
    l,
    o,
    b,
    at,
    twin,
    fade,
    face,
    leaf,
    flower,
    pine,
    glint,
    cloud,
    bubble,
    spray,
  };
}

export default [
  {
    id: "water",
    color: "#5edcff",
    duration: 2240,
    words: {
      es: [
        "agua",
        "aguas",
        "agüita",
        "agua dulce",
        "gota de agua",
        "gotas de agua",
      ],
      ca: [
        "aigua",
        "aigües",
        "aigueta",
        "aigua dolça",
        "gota d’aigua",
        "gotes d’aigua",
      ],
      en: [
        "water",
        "waters",
        "freshwater",
        "water drops",
        "water drop",
        "drop of water",
      ],
      ja: [
        "水",
        "みず",
        "お水",
        "おみず",
        "水滴",
        "すいてき",
        "水面",
        "みなも",
        "すいめん",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { at, o, l, p, f, face, spray } = draw(c);
        const squash = beat(t, 0.305, 0.107) + 0.7 * beat(t, 0.776, 0.115);
        const jump = arc(t, 0.29, 0.79),
          y = -6 + 15 * ease(t, 0.03, 0.29) - 15.6 * jump;
        ink({ y: 0.046 * squash - 0.045 * jump, scaleY: 1 - 0.066 * squash });
        o(pool, 0, 19, 34 + 6 * squash, 8, deep, 2);
        o(aqua, 0, 17, 31 + 6 * squash, 5);
        l(snow, 2.2, [-20, 20], [-8, 24, 15, 21]);
        for (const a of [0.266, 0.737]) spray(t, 0, 17, a, a + 0.33);
        at(
          0,
          y,
          0.11 * sin(tau * t),
          () => {
            p(
              "#35bdfa",
              deep,
              2.7,
              [0, -21],
              [-3, -14, -16, -6, -16, 5],
              [-16, 23, 16, 23, 16, 5],
              [16, -6, 4, -13, 0, -21],
            );
            f(
              "#2c8ce4",
              [-14, 6],
              [-5, 15, 9, 12, 14, 3],
              [15, 21, -14, 21, -14, 6],
            );
            l("#d5ffff", 3.4, [-10, -1], [-9, -5, -4, -9]);
            face(0, 4, 0.95, squash);
          },
          1 + 0.33 * squash,
          1 - 0.47 * squash,
        );
      },

      ({ c, t, ink }) => {
        const { at, b, o, l, p } = draw(c);
        const open = ease(t, 0.095, 0.29) - ease(t, 0.55, 0.76);
        const last = ease(t, 0.68, 0.93),
          x = 23;
        ink({ y: 0.032 * beat(t, 0.903, 0.06) });
        b("#c2783b", -41, -10, 18, 24, 3, bark, 2.5);
        b("#ffbe48", -34, -6, 35, 15, 4, bark, 2.5);
        const pipe = [
          [-10, 1],
          [3, 1],
          [3, -12, 23, -11, 23, 1],
          [23, 4],
        ];
        l(bark, 16, ...pipe);
        l("#f4a13a", 11, ...pipe);
        l("#fff39a", 2.6, [3, -3], [9, -13, 20, -8, 21, -5]);
        b("#ffca5d", -22, -10, 15, 22, 4, bark, 2.4);
        l(bark, 6, [-14, -11], [-14, -18]);
        at(
          -14,
          -18,
          0.13 * sin(12 * t),
          () => {
            b(coral, -17, -4, 34, 8, 4, berry, 2.4);
            o("#fff9bd", 0, 0, 4.6, 4.6, bark, 1.8);
          },
          0.25 + 0.75 * Math.abs(cos(PI * open)),
          1,
        );
        o("#529be7", 23, 23, 19, 4.2, deep, 2);
        o("#c4fcff", 24, 22, 10 + 4 * sin(29 * t) * open, 2.2);
        if (open > 0.01) {
          l(aqua, 9 * open, [x, 6], [x + 0.4, 14, x - 1, 23]);
          l(snow, 2 * open, [x - 2, 7], [x - 2, 12 + 7 * open]);
          for (const d of sides)
            o(
              aqua,
              x + d * (8 + 3 * cos(25 * t)),
              18 - 4 * d * sin(25 * t),
              2 * open,
              3 * open,
            );
        }
        if (last > 0 && last < 1)
          at(
            x,
            7 + 14 * last,
            0,
            () => {
              p(
                aqua,
                deep,
                1.6,
                [0, -7],
                [0, -4, -5, 0, -5, 3],
                [-4, 9, 5, 9, 5, 3],
                [5, 0, 0, -4, 0, -7],
              );
            },
            sin(PI * last),
          );
        b("#ffd959", 14, 2, 18, 7, 2.4, bark, 2.2);
      },

      ({ c, t, ink }) => {
        const { at, p, l, o, b, f } = draw(c);
        const tilt = ease(t, 0.07, 0.31) - ease(t, 0.63, 0.86);
        const flow = ease(t, 0.195, 0.31) - ease(t, 0.64, 0.764),
          fill = ease(t, 0.23, 0.77);
        const y = 18 - 18 * fill,
          ripple = beat(t, 0.79, 0.13);
        ink({ y: 0.025 * ripple });
        const stream = [
          [-2, -11],
          [9, -9, 18, -5, 20, y + 2],
        ];
        p(
          "#bee5f569",
          "#90c6fa",
          3,
          [1, -5],
          [39, -5],
          [35, 22],
          [32, 26, 8, 26, 5, 22],
        );
        c.save();
        c.clip();
        const wave = [
          [1, y],
          [10, y - 3, 16, y + 5 * flow, 23, y],
          [32, y - 3, 36, y + 5 * ripple, 40, y - 1],
        ];
        f("#11a9f5", ...wave, [40, 26], [1, 26]);
        f("#3156ce", [4, 15], [11, 25, 26, 23, 36, 13], [36, 26], [5, 26]);
        l(aqua, 3, ...wave);
        for (let i = 0; i < 4; i++) {
          const u = (2.8 * t + i * 0.26) % 1;
          o(
            "#c8faff",
            11 + 5 * i + 2 * sin(8 * u),
            21 - u * (19 - y),
            2.3 * sin(u * PI) * flow,
          );
        }
        c.restore();
        l("#e8ffff", 2.7, [2, -5], [38, -5]);
        l(snow, 2.5, [7, -1], [9, 12]);
        if (flow > 0.005) {
          l("#159ce3", 7.5 * flow, ...stream);
          l(aqua, 4.4 * flow, ...stream);
          l(snow, 1.9 * flow, [-3, -12], [11, -10, 13, -4, 16, 1]);
        }
        const drop = ease(t, 0.727, 0.804);
        if (drop > 0 && drop < 1)
          o(aqua, 1 + 17 * drop, -10 + 12 * drop * drop, 2.5, 3.2);
        for (const d of sides) {
          const u = (t * 4.5 + 0.15 * d) % 1,
            w = sin(u * PI) * flow + ripple;
          o(
            aqua,
            21 + d * (4 + 7 * u),
            y - (10 + d * 3) * w,
            2.15 * w,
            3.1 * w,
            null,
            0,
            d * u,
          );
        }
        at(-3, -11, -0.54 + 0.69 * tilt, () => {
          p(
            "#b6e4ff",
            deep,
            2.3,
            [0, -5],
            [-10, -5],
            [-13, -5, -12, -11, -19, -11],
            [-41, -11],
            [-49, -11, -48, -4, -47, 0],
            [-48, 9, -44, 11, -40, 11],
            [-19, 11],
            [-12, 11, -13, 5, -10, 5],
            [0, 5],
          );
          c.save();
          c.clip();
          f(
            "#288dec",
            [-47, 1 - 7 * tilt],
            [-38, 3, -15, -8 * tilt, -1, -3 * tilt],
            [-1, 14],
            [-48, 14],
          );
          b("#175cbb", -35, -12, 16, 24, 2);
          p(
            aqua,
            snow,
            1.3,
            [-27, -7],
            [-25, -3, -18, 4, -27, 6],
            [-36, 5, -29, -4, -27, -7],
          );
          c.restore();
          b(aqua, -5, -7, 6, 14, 2, deep, 2);
          l(snow, 2.4, [-40, -8], [-34, -8]);
        });
      },
    ],
  },
  {
    id: "tree",
    color: "#80d777",
    duration: 2430,
    words: {
      es: ["árbol", "árboles", "arbolito", "roble", "pino", "sauce"],
      ca: ["arbre", "arbres", "arbret", "roure", "pi", "salze"],
      en: ["tree", "trees", "oak", "oak tree", "pine tree", "willow"],
      ja: ["木", "樹", "木々", "きぎ", "大木", "たいぼく", "樹木", "じゅもく"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, l, f, at, o, leaf, face } = draw(c);
        const shake = sin(27 * t) * beat(t, 0.34, 0.29);
        const drop = ease(t, 0.37, 0.62),
          bounce = arc(t, 0.61, 0.87);
        ink({ rotate: 0.033 * shake, y: 0.026 * beat(t, 0.622, 0.07) });
        o("#216e53", 0, 23, 35, 4.6);
        p(
          "#b16538",
          bark,
          2.7,
          [-13, 22],
          [-5, 18, -6, 7, -8, -5],
          [7, -6],
          [4, 15, 14, 22],
          [3, 21],
          [0, 25],
          [-4, 21],
        );
        l("#f4ac59", 2, [-4, 16], [-2, 7, -4, 4]);
        at(3 * shake, -4.7, 0.08 * shake, () => {
          p(
            "#54c848",
            moss,
            2.8,
            [-19, 13],
            [-35, 14, -39, -4, -27, -8],
            [-28, -18, -16, -21, -10, -16],
            [-6, -25, 12, -25, 16, -15],
            [28, -18, 36, -7, 31, 1],
            [40, 14, 21, 20, 12, 13],
            [1, 21, -9, 16, -19, 13],
          );
          f(
            "#2c9e53",
            [-31, 4],
            [-25, 10, -9, 5, -9, 6],
            [2, 14, 13, 4, 16, 6],
            [22, 10, 29, 8, 31, 5],
            [33, 15, 21, 16, 12, 11],
            [1, 19, -9, 14, -19, 11],
            [-26, 14, -31, 4],
          );
          l("#b2f865", 3.9, [-21, -9], [-18, -14, -13, -12]);
          face(1, -2, 0.85, beat(t, 0.345, 0.085));
          for (const [x, y] of [
            [-21, 2],
            [12, -11],
            [21 + 16 * drop, 3 + 19 * drop - 9 * bounce],
          ]) {
            o(coral, x, y, 5, 5.5, berry, 1.8);
            l("#ffded2", 1.7, [x - 2, y - 2], [x - 1, y - 3]);
            leaf(x, y - 5, -0.2, 0.38);
          }
        });
      },

      ({ c, t, ink }) => {
        const { p, l, f, o, b, at } = draw(c);
        const fly = ease(t, 0.06, 0.39),
          shake = sin(33 * t) * beat(t, 0.42, 0.25);
        const plop = ease(t, 0.41, 0.74),
          flap = sin(35 * t);
        ink({ y: 0.022 * beat(t, 0.396, 0.05) });
        o("#a0e2ff", -2, 23, 37, 4.5);
        b("#9e5a37", -11, 7, 10, 18, 3, bark, 2);
        at(-6, 0, 0.036 * shake, () => {
          for (let i = 2; i >= 0; i--) {
            const w = 14 + 6 * i,
              y = -10 + 13 * i;
            p(
              i === 0 ? "#37b793" : "#23796e",
              moss,
              2.5,
              [-w, y],
              [0, y - 15 - i],
              [w, y],
              [w - 9, y + 4, 0, y + 2],
              [-11, y + 5, -w, y],
            );
            p(
              "#e8ffff",
              "#6eafce",
              1.4,
              [-w + 1, y - 1],
              [0, y - 15 - i],
              [w - 1, y - 1],
              [w - 11, y + 4, 4, y - 5],
              [0, y + 2, -5, y - 4],
              [-10, y, -w + 1, y - 1],
            );
          }
        });
        at(
          39 - 25 * fly,
          -14 + 12 * fly - 4 * sin(PI * fly) + shake,
          0.07 * flap,
          () => {
            p(
              coral,
              berry,
              2.1,
              [-7, 3],
              [-10, -4, -4, -10, 1, -8],
              [5, -11],
              [5, -6],
              [10, -2, 9, 2, 15, 5],
              [3, 7, -4, 7, -7, 3],
            );
            f(sun, [-7, -3], [-13, -1], [-7, 1]);
            o(navy, -4, -3, 1.8);
            o(
              "#b52947",
              5,
              flap * 3 * (1 - fly),
              6,
              3,
              null,
              0,
              (1 - fly) * flap,
            );
          },
        );
        at(
          -20 - 15 * plop,
          7 + 13.5 * plop - 6 * sin(PI * plop),
          plop,
          () => {
            o(snow, 0, 0, 7.5, 4);
            o(snow, 4, 3, 3.4);
          },
          0.1 + 0.9 * ease(t, 0.39, 0.5),
        );
      },
    ],
  },
  {
    id: "leaf",
    color: "#92e066",
    duration: 2150,
    words: {
      es: ["hoja", "hojas", "hojitas", "follaje", "hojarasca", "hojita"],
      ca: ["fulla", "fulles", "fulletes", "fullatge", "fullaraca", "fulleta"],
      en: [
        "leaf",
        "foliage",
        "green leaves",
        "fallen leaves",
        "the leaves",
        "yellow leaves",
        "autumn leaves",
        "falling leaves",
        "red leaves",
      ],
      ja: [
        "葉",
        "葉っぱ",
        "はっぱ",
        "木の葉",
        "このは",
        "若葉",
        "わかば",
        "枯れ葉",
        "枯葉",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { l, p, f, at, o, bubble } = draw(c);
        const roll = ease(t, 0.075, 0.77),
          flex = sin(PI * roll),
          hop = arc(t, 0.58, 0.83);
        ink({ rotate: 0.025 * flex });
        at(-2, 1, 0.17 * flex - 0.02, () => {
          l(moss, 4.5, [26, 4], [35, 9, 43, 15]);
          p(
            "#7ddf4b",
            moss,
            2.9,
            [-38, -15],
            [-8, -21, 25, -23, 30, 5],
            [11, 28, -21, 16, -38, -15],
          );
          f(
            "#34ad5c",
            [-35, -13],
            [-7, -1, 12, -1, 28, 5],
            [10, 24, -20, 15, -35, -13],
          );
          for (let i = 0; i < 3; i++) {
            const x = -15 + i * 12,
              y = -6 + i * 3;
            l("#388c42", 2, [x - 1, y - 1], [x - 4, y - 6, x - 3, y - 9]);
            l("#7dde76", 2, [x + 4, y + 1], [x - 4, y + 3, x - 8, y + 1]);
          }
          l("#e1ff97", 2.8, [-34, -13], [-6, -2, 18, 0, 30, 5]);
          bubble(
            -17 + 43 * roll,
            -11 + 10 * roll,
            0.76 - 0.33 * roll,
            "#a1fcffdc",
          );
          at(
            17 + 14 * hop,
            -10 - 11 * hop,
            -0.25 + hop,
            () => {
              o(navy, 7, 0, 4.7);
              o(coral, 0, 0, 7.6, 6.8, navy, 2);
              l(navy, 1.8, [-6, 0], [6, 0]);
              for (const d of sides) o(navy, d * 2, d * 3, 1.45);
            },
            0.89,
          );
        });
      },
      ({ c, t, ink }) => {
        const { at, p, l } = draw(c);
        const swirl = sin(tau * t);
        ink({ rotate: 0.033 * swirl });
        l("#ddf9ed", 2.5, [-48, 5], [-8 + 10 * swirl, -9, 8, 24, 42, 9]);
        l("#fbc870", 2.2, [-39, 11], [-33, 9, -24, 11]);
        for (const d of sides) {
          const a = sin(tau * t + 0.9 * d);
          at(
            19 * d + 8 * swirl,
            -3 + 6 * a,
            0.57 * d + 0.43 * swirl,
            () => {
              l("#a45b2f", 3.4, [0, 8], [-2, 15, 5, 22]);
              p(
                d === 1 ? "#ffb633" : "#f8df50",
                "#995027",
                2.5,
                [0, 12],
                [-5, 2, -24, -7, -20, -11],
                [-19, -16, -9, -19, -3, -16],
                [0, -9],
                [3, -16],
                [16, -20, 24, -8, 20, -6],
                [13, -1, 5, 1, 0, 12],
              );
              for (const j of [-2, -1, 1, 2])
                l(
                  "#fff6ae",
                  1.75,
                  [0, 7],
                  [3 * j, -5, 8 * j, -13 + Math.abs(j)],
                );
            },
            (d === 1 ? 0.93 : 0.73) * (0.83 + 0.17 * a),
            d === 1 ? 0.93 : 0.73,
          );
        }
      },
    ],
  },
  {
    id: "rose",
    color: "#ff5578",
    duration: 2340,
    words: {
      es: ["rosa", "rosas", "rosal", "rosales", "rosa roja"],
      ca: ["rosa", "roses", "roser", "rosers", "rosa vermella"],
      en: ["rose", "roses", "rosebud", "rosebush", "red rose"],
      ja: ["薔薇", "ばら", "赤い薔薇", "赤いバラ", "バラの花"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, l, at, leaf } = draw(c);
        const unfurl = ease(t, 0.08, 0.51),
          drift = ease(t, 0.47, 0.92),
          sway = sin(8 * t);
        ink({ scale: 1 + 0.025 * unfurl, rotate: 0.018 * sway });
        l(moss, 5, [-12, 24], [-1, 18, 3, 6, 4 * sway, -4]);
        leaf(-5, 17, -0.61, 1.25);
        at(-2, 11, 0, () => leaf(0, 0, -0.22, 1.12, "#42bd7e"), -1, 1);
        at(
          4 * sway,
          -9,
          0.14 * sway,
          () => {
            p(
              "#fc385e",
              berry,
              2.7,
              [-16, -7],
              [-16, -15, -6, -21, 7, -15],
              [18, -18, 18, 5, 5, 9],
              [-11, 14, -19, 5, -16, -7],
            );
            l(
              "#8c204a",
              2.5,
              [-10, -11],
              [-6, -7, 12, -5, 10, -11],
              [8, -15, 0, -13, 1, -11],
            );
            l("#ffacb7", 2.5, [-11, -12], [-8, -16, -3, -15]);
            for (const d of sides)
              at(
                0,
                12,
                0.32 * d * unfurl,
                () => {
                  p(
                    d < 0 ? "#b81c54" : "#fd506d",
                    berry,
                    2.2,
                    [0, 0],
                    [16, -2, 16, -16, 13, -22],
                    [8, -15, -2, -15, -9, -9],
                    [-8, -4, -6, 0, 0, 0],
                  );
                  l("#ff9da9", 2, [2, -12], [8, -15, 11, -17]);
                },
                d,
                1,
              );
          },
          0.66 + 0.34 * unfurl,
          1,
        );
        if (drift > 0)
          at(
            18 + 22 * drift,
            -18 + 36 * drift,
            5 * drift,
            () => {
              p(
                "#ff7991",
                berry,
                1.5,
                [-6, -3],
                [1, -6, 8, -6, 8, 1],
                [6, 6, -4, 4, -6, -3],
              );
            },
            sin(PI * drift),
          );
      },
      ({ c, t, ink }) => {
        const { p, f, l, at, o, leaf } = draw(c);
        const spread = ease(t, 0.09, 0.48),
          tilt = 0.1 * sin(9 * t);
        ink({ rotate: tilt * 0.23 });
        at(0, 1, tilt, () => {
          p(
            "#ffbd7d",
            bark,
            2.2,
            [-28, -4],
            [-6, -13],
            [29, -5],
            [8, 23],
            [-7, 23],
          );
          for (const d of sides)
            at(0, 0, 0, () => leaf(18, 1, -0.04, 1.15), d, 1);
          for (const i of [-1, 1, 0])
            at(
              i * (10 + 10 * spread),
              i ? -8 : -15,
              i * 0.4 + tilt,
              () => {
                o(i === 1 ? "#fff3ad" : "#ff6a8a", 0, 0, 12, 11, berry, 2);
                p(
                  i === 1 ? "#ffbc43" : "#df235b",
                  berry,
                  1.7,
                  [-10, 2],
                  [-9, -11, 9, -13, 8, 0],
                  [5, 9, -5, 5, -3, 0],
                  [0, -3, 3, 0, 1, 2],
                  [-1, 4, -6, 9, -10, 2],
                );
                l(snow, 2, [-8, -5], [-6, -8, -1, -8]);
              },
              i ? 0.9 : 0.99,
            );
          p(
            "#fff3c6",
            "#99503d",
            2,
            [-26, -2],
            [0, 5],
            [27, -1],
            [8, 22],
            [-8, 22],
          );
          f("#f8d699", [-26, -1], [0, 5], [8, 22], [-8, 22]);
          for (const d of sides)
            o("#f74064", d * 7, 13, 7, 4.3, berry, 2, -d * 0.32);
          o(sun, 0, 13, 4, 4, berry, 1.6);
        });
      },
    ],
  },
  {
    id: "garden",
    color: "#80e689",
    duration: 2450,
    words: {
      es: ["jardín", "jardines", "jardincito", "huerto", "huertos"],
      ca: ["jardí", "jardins", "jardinet", "hort", "horts"],
      en: ["garden", "gardens", "flower garden", "flowerbed", "orchard"],
      ja: [
        "庭",
        "庭園",
        "ていえん",
        "花壇",
        "かだん",
        "花園",
        "はなぞの",
        "お庭",
        "おにわ",
      ],
    },
    scenes: [
      ({ c, t, ink, fran }) => {
        const { b, o, l, p, at, flower, leaf } = draw(c);
        const pour = ease(t, 0.07, 0.25) - ease(t, 0.52, 0.77);
        ink({ rotate: 0.018 * pour });
        o("#399055", 24, 22, 30, 5);
        fran(-29, -2, 0.96, 0.11 * pour, "smile");
        at(-12, 9, 0.39 * pour, () => {
          o(null, -10, -4, 7, 8, navy, 3);
          p(aqua, navy, 2, [-1, 2], [18, -12], [21, -8], [7, 7]);
          b("#1bb6c2", -11, -9, 19, 19, 3, navy, 2.3);
          b("#b1eeff", -13, -10, 23, 5, 2, navy, 2);
          o("#ffd6b4", -14, -3, 4, 4, bark, 1.7);
          o(sun, 20, -11, 3.4, 6, navy, 1.6, -0.6);
        });
        for (let i = 0; i < 6; i++) {
          const u = (t * 3 + i / 6) % 1;
          o(
            aqua,
            11 + u * (15 + i * 2),
            4 + 12 * u - 10 * sin(u * PI),
            1.7 * pour,
            2.8 * pour,
            null,
            0,
            0.65,
          );
        }
        for (let i = 0; i < 3; i++) {
          const x = 14 + 14 * i,
            y =
              21 -
              ease(t, 0.28 + 0.09 * i, 0.52 + 0.105 * i) * (i === 1 ? 32 : 21);
          l(moss, 3, [x, 22], [x - 1, y]);
          leaf(x, 20, -0.55, 0.56);
          flower(
            x,
            y,
            0.14 * sin(16 * t + i),
            0.24 + 0.66 * ease(t, 0.3 + 0.08 * i, 0.54 + 0.09 * i),
            [sun, snow, "#ff89b6"][i],
          );
        }
      },
      ({ c, t, ink }) => {
        const { o, b, l, p, f, at, flower } = draw(c);
        const fly = ease(t, 0.05, 0.96),
          gate = ease(t, 0.19, 0.63);
        ink({ y: -0.018 * sin(PI * gate) });
        o("#6bdd64", 0, 20, 49, 6, moss, 2);
        f("#ffe5a5", [-15, 25], [2, 16, -4, 8], [8, 13, 3, 19, 15, 25]);
        const arch = [
          [-23, 19],
          [-23, -4],
          [-23, -31, 23, -31, 23, -4],
          [23, 19],
        ];
        l(moss, 10, ...arch);
        l("#38b65e", 5.5, ...arch);
        for (const d of sides)
          at(
            d * 23,
            0,
            0,
            () => {
              for (const i of [0, 1])
                b("#fff1c4", 2, 6 + i * 9, 21, 4, 2, bark, 1.5);
              for (const i of [7, 17])
                p(
                  snow,
                  bark,
                  1.7,
                  [i - 4, 20],
                  [i - 4, 3],
                  [i, -1],
                  [i + 4, 3],
                  [i + 4, 20],
                );
              at(
                0,
                0,
                0,
                () => {
                  for (const i of [0, 1, 2])
                    b("#f5bc73", -21 + i * 7, 3, 6, 17, 2, bark, 1.3);
                  b("#ffe2a3", -22, 8, 22, 4, 1, bark, 1.4);
                },
                1 - 0.78 * gate,
                1,
              );
              for (let i = 0; i < 3; i++)
                flower(
                  -i * i * 3,
                  -4 - 7.8 * i,
                  gate * 0.27,
                  0.74,
                  i === 1 ? "#ffacc8" : coral,
                );
            },
            d,
            1,
          );
        at(-43 + 84 * fly, -9 + 10 * sin(8 * fly), 0.2 * sin(12 * t), () => {
          for (const d of sides)
            o(
              "#d6f6ff",
              d * 3,
              -5,
              3.5,
              4 + 1.5 * sin(t * 44),
              deep,
              1,
              -0.4 * d,
            );
          o(sun, 0, 0, 7, 5, navy, 1.9);
          l(navy, 3, [-2, -4], [-2, 4]);
          o(navy, 4, -1, 1.4);
        });
      },
    ],
  },
  {
    id: "grass",
    color: "#a5e353",
    duration: 2080,
    words: {
      es: ["hierba", "yerba", "césped", "pasto", "brizna de hierba", "hierbas"],
      ca: ["herba", "herbes", "gespa", "brins d’herba", "bri d’herba"],
      en: ["grass", "grasses", "lawn", "blades of grass", "blade of grass"],
      ja: [
        "草",
        "くさ",
        "芝生",
        "しばふ",
        "草むら",
        "くさむら",
        "雑草",
        "ざっそう",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, l, o, at } = draw(c);
        const hop = arc(t, 0.14, 0.76),
          x = -28 + 51 * ease(t, 0.14, 0.76);
        ink({ y: -0.039 * hop });
        o(moss, 0, 22, 43, 4.6);
        for (let i = 0; i < 11; i++) {
          const base = i * 7.6 - 38;
          const tip = base + 6 * sin(10 * t + i * 0.66);
          const y = 2 + 6 * cos(11 * i) + 9 * (1 - hop) * beat(base, x, 15);
          p(
            i % 2 ? mint : "#37bb68",
            moss,
            1.8,
            [base - 4, 22],
            [base - 6, 11, tip, y - 3],
            [base, 11, base + 7, 22],
          );
        }
        at(x, 3 - 17 * hop, -0.26 + 0.54 * ease(t, 0.14, 0.76), () => {
          for (const dy of [-5, -1])
            l(moss, 1.75, [8, -3], [13, -11, 19, dy - 4]);
          o("#62cd45", 0, 0, 14, 6, moss, 2.2);
          o("#b0f65d", 9, -3, 7, 7, moss, 2.3);
          o(navy, 11, -5, 2.2);
          l(
            moss,
            3.5,
            [0, 4],
            [-6, -4],
            [-12 - 5 * hop, 8],
            [-18 - 3 * hop, 8],
          );
          l("#ffee68", 1.4, [0, 4], [-6, -4], [-12 - 5 * hop, 8]);
          l(moss, 2.4, [7, 3], [7 + 4 * hop, 7], [12 + 4 * hop, 7]);
        });
      },

      ({ c, t, ink }) => {
        const { p, l, o, b, at } = draw(c);
        const u = ease(t, 0.04, 0.92),
          x = -14 + 41 * u;
        ink({ y: 0.011 * sin(56 * t) });
        l(moss, 5, [-49, 23], [50, 23]);
        for (let i = 0; i < 19; i++) {
          const k = -47 + i * 5.3,
            y = 18 - (13 + 5 * sin(i * 4)) * ease(k, x + 13, x + 20);
          p(
            i % 2 ? mint : "#58b94a",
            moss,
            1.2,
            [k - 3, 22],
            [k - 1, y],
            [k + 3, 22],
          );
        }
        at(x, 8 + 1.1 * sin(47 * t), 0, () => {
          l(navy, 4.5, [-10, 2], [-27, -28], [-35, -28]);
          l("#adb5ce", 1.8, [-11, 2], [-26, -27]);
          b(coral, -12, -13, 22, 14, 4, berry, 2.4);
          b("#525777", -8, -18, 14, 6, 2, navy, 2);
          b("#f35138", -20, -3, 41, 11, 4, navy, 2.5);
          l("#ffbc68", 2.4, [-6, 0], [10, 0]);
          for (const d of sides)
            at(d * 13, 8, 10 * u, () => {
              o(navy, 0, 0, 6.7);
              o("#b5ccdf", 0, 0, 3.7);
              o(navy, 1, 0, 1.4);
            });
          for (let i = 0; i < 6; i++) {
            const v = (t * 3 + i / 6) % 1;
            at(
              -17 - 21 * v,
              1 - (12 + i * 2) * sin(v * PI),
              9 * v + i,
              () => {
                o(i % 2 ? mint : "#29b960", 0, 0, 4, 1.8);
              },
              sin(PI * v),
            );
          }
        });
      },
    ],
  },
  {
    id: "root",
    color: "#e8ab72",
    duration: 2270,
    words: {
      es: [
        "raíz",
        "raíces",
        "echar raíces",
        "arraigado",
        "arraigada",
        "arraigar",
        "eché raíces",
      ],
      ca: ["arrel", "arrels", "arrelar", "arrelat", "arrelada", "fer arrels"],
      en: ["root", "roots", "rooted", "take root", "taking root", "took root"],
      ja: [
        "根",
        "根っこ",
        "ねっこ",
        "木の根",
        "きのね",
        "根付く",
        "ねづく",
        "根を張る",
        "ねをはる",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, at, l, o, leaf } = draw(c);
        const grow = ease(t, 0.06, 0.69),
          sway = sin(11 * t);
        ink({ y: -0.027 * grow });
        p(
          "#995339",
          bark,
          2.6,
          [-41, -3],
          [42, -3],
          [38, 9, 45, 20, 26, 23],
          [-24, 25],
          [-45, 23, -35, 13, -41, -3],
        );
        for (let i = 0; i < 12; i++)
          o("#693429", -32 + i * 5.6, 10 + 8 * sin(i * 5), 2.3, 1.7);
        l("#69cf50", 5, [-39, -3], [0, -6, 39, -3]);
        l(moss, 5, [0, -2], [2 * sway, -16]);
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              leaf(1, -10, -0.19 + 0.075 * sway, 1.25);
              leaf(1, -6, 0.15, 0.85, "#30bb66");
            },
            d,
            1,
          );
        at(
          0,
          -4,
          0,
          () => {
            l("#ffeab0", 4, [0, 0], [-3, 9, 2, 25]);
            for (const d of sides)
              at(
                0,
                0,
                0,
                () => {
                  l("#ffd99a", 3, [0, 3], [8, 11, 19, 2, 26, 16], [30, 20]);
                  l("#fff2c6", 2.2, [0, 9], [15, 13, 12, 17, 18, 24]);
                  l("#ffe7ac", 2, [11, 14], [21, 12, 25, 21]);
                  l("#f6bd86", 1.8, [16, 7], [21, 3, 31, 7]);
                  l("#f9d8a4", 2, [2, 18], [6, 17, 8, 24]);
                },
                d,
                1,
              );
          },
          0.5 + 0.5 * grow,
          0.12 + 0.88 * grow,
        );
      },

      ({ c, t, ink }) => {
        const { at, p, l, o, leaf } = draw(c);
        const gust = arc(t, 0.08, 0.6) - 0.45 * arc(t, 0.62, 0.92),
          tug = beat(t, 0.46, 0.23);
        ink({ rotate: 0.021 * gust });
        o("#a16249", 0, 21, 47, 5.5, bark, 2);
        for (const d of sides) {
          o("#9195bd", d * 29, 15, 12, 9, navy, 2);
          o("#ccdae2", d * 30, 11, 5.5, 2.5);
        }
        at(0, 5, 0.28 * gust, () => {
          p(
            "#aa5c3f",
            bark,
            2.8,
            [-9, 3],
            [-2, -8, -6, -19],
            [-12, -22],
            [2, -17],
            [10, -23],
            [6, -12, 5, -6, 12, 3],
          );
          l("#f3a965", 3, [-1, 2], [3, -9, -1, -14]);
          for (const d of [-1, 1, 0])
            o(
              d ? "#46b25d" : "#88d645",
              d * 14,
              -19 + (d ? 1 : -4),
              13,
              8.5,
              moss,
              2.3,
            );
          l("#ccfa74", 2.5, [-9, -25], [-6, -29, 1, -28]);
        });
        const root = (w, ...points) => {
          l(bark, w + 3, ...points);
          l("#f3a65e", w, ...points);
        };
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              root(
                5.7,
                [0, 2],
                [14 + 3 * tug, 16, 16, -2 + 2 * tug, 30, 5],
                [39, 7, 37, 17, 45, 20],
              );
              root(3.1, [28, 5], [24, 10, 29, 19, 22, 22]);
              root(5, [4, 6], [13, 11 + 2 * tug, 6, 15, 19, 23]);
              root(2.8, [19, 6], [15, 10, 20, 12, 15, 16]);
            },
            d,
            1,
          );
        root(5.6, [0, 2], [-7, 13, 5, 14, 0, 24]);
        const u = ease(t, 0.16, 0.77);
        at(18 + 20 * u, -16 + 13 * u + 3 * sin(13 * t), 2 * u, () =>
          leaf(0, 0, -0.31, 0.66),
        );
      },
    ],
  },
  {
    id: "seed",
    color: "#f5cd76",
    duration: 2380,
    words: {
      es: [
        "semilla",
        "semillas",
        "simiente",
        "sembrar",
        "siembras",
        "sembrando",
        "siembro",
        "siembra",
        "sembré",
      ],
      ca: [
        "llavor",
        "les llavors",
        "semença",
        "sembrar",
        "sembres",
        "sembrant",
        "unes llavors",
        "sembro",
        "sembra",
      ],
      en: ["seed", "seeds", "seedling", "sow", "sowing", "sown", "seedlings"],
      ja: [
        "種",
        "たね",
        "種子",
        "しゅし",
        "種まき",
        "たねまき",
        "種をまく",
        "種を蒔く",
        "たねをまく",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { o, p, l, at, leaf } = draw(c);
        const crack = ease(t, 0.17, 0.45),
          stretch = ease(t, 0.19, 0.558);
        const rock = 0.18 * sin(29 * t) * beat(t, 0.29, 0.19);
        ink({ scaleY: 1 + 0.061 * stretch, rotate: rock * 0.16 });
        o("#ad633d", 0, 21, 29, 5, bark, 2.4);
        for (let i = 0; i < 7; i++)
          o(
            i % 2 ? "#ffc876" : "#794136",
            i * 7 - 21,
            22 + 2 * sin(i * 8),
            2,
            1.4,
          );
        const y = 12 - 28 * stretch;
        l(moss, 5, [0, 18], [-4, 2, 1, y]);
        l("#9cf955", 2, [0, 18], [-4, 2, 1, y]);
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              leaf(
                0,
                y,
                0.4 - 0.47 * stretch + 0.11 * sin(11 * t),
                1.23 * stretch,
                d === 1 ? mint : "#42cb70",
              );
              at(3 * crack, 16, 0.94 * crack + rock, () => {
                p(
                  "#4a4261",
                  navy,
                  2.3,
                  [0, 3],
                  [-1, -6],
                  [3, -10],
                  [0, -14],
                  [2, -20],
                  [0, -33],
                  [14, -22, 20, 1, 0, 3],
                );
                l("#ecdebb", 3, [3, -27], [12, -10, 6, -4]);
              });
            },
            d,
            1,
          );
      },

      ({ c, t, ink }) => {
        const { at, p, l, b, o, leaf } = draw(c);
        const walk = 0.5 * (ease(t, 0.13, 0.305) + ease(t, 0.315, 0.49));
        ink({ x: 0.03 * (walk - 0.5) });
        o("#7f432d", 0, 20, 52, 7.4, bark, 2.3);
        for (let i = 0; i < 3; i++) {
          const x = -24 + 24 * i,
            release = 0.12 + 0.185 * i;
          const drop = ease(t, release, release + 0.24),
            grow = ease(t, release + 0.25, release + 0.5);
          o("#512c2e", x, 18, 10.5, 3.7);
          if (t >= release) {
            at(
              x,
              -4 + 22 * drop,
              0.5 + 2 * drop,
              () => {
                p(
                  "#fed476",
                  bark,
                  1.8,
                  [0, -7],
                  [4, -4, 8, 5, 0, 6],
                  [-7, 5, -5, -3, 0, -7],
                );
                l(snow, 1.8, [-2, 1], [-1, -2]);
              },
              1 - 0.4 * grow,
            );
          }
          if (grow > 0.01)
            at(
              x,
              18,
              0.13 * sin(18 * t + i),
              () => {
                l(moss, 4, [0, 0], [0, -13]);
                l("#97d043", 2, [0, 0], [0, -13]);
                leaf(0, -11, -0.1, 0.91);
                at(0, -10, 0.14, () => leaf(0, 0, 0.13, 0.8, "#46bd56"), -1, 1);
              },
              grow,
            );
        }
        for (let i = 0; i < 4; i++) {
          o("#b86c47", -36 + i * 24, 19, 6, 3.3);
          o("#ffce86", -37 + i * 24, 17, 2.4, 1.6);
        }
        const pinch =
          beat(t, 0.12, 0.064) + beat(t, 0.305, 0.064) + beat(t, 0.49, 0.064);
        const away = ease(t, 0.57, 0.88);
        at(
          -29 + 48 * walk + 10 * away,
          -12 - 4 * away,
          0.045 * sin(16 * t),
          () => {
            b("#328bc5", -27, -10, 14, 17, 4, navy, 2.5);
            l(aqua, 2.5, [-17, -8], [-17, 4]);
            p(
              "#febc82",
              bark,
              2.4,
              [-14, -8],
              [-5, -9, -2, -12, 6, -11],
              [15, -10, 22, -2, 20, 2],
              [19, 6, 15, 5, 11, 2],
              [6, 0],
              [3, 6, -6, 5, -14, 4],
            );
            if (t < 0.49)
              o(
                "#efac41",
                5,
                6,
                3.8 * (1 - pinch),
                5 * (1 - pinch),
                bark,
                1.5 * (1 - pinch),
                -0.31,
              );
            p(
              "#ffc691",
              bark,
              2.1,
              [-7, 0],
              [0, -1, 4, -4],
              [11, -9, 16, -2, 11, 3],
              [5, 8 + 2 * pinch, -5, 10, -10, 5],
            );
            l("#ffe2b0", 2.9, [6, 1], [10, -2]);
          },
        );
      },
    ],
  },
  {
    id: "earth",
    color: "#d99566",
    duration: 2250,
    words: {
      es: ["tierra", "tierras", "tierra firme", "tierra mojada", "terreno"],
      ca: ["terra", "terres", "terra ferma", "terra molla", "terreny"],
      en: ["earth", "soil", "dirt", "ground", "solid ground"],
      ja: ["土", "つち", "大地", "だいち", "地面", "じめん", "土の中"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { at, l, p, f, o, b } = draw(c);
        const dig = ease(t, 0.06, 0.31) - 0.53 * ease(t, 0.47, 0.78),
          up = ease(t, 0.31, 0.53) - 0.5 * ease(t, 0.68, 0.9);
        ink({ y: 0.039 * beat(t, 0.3, 0.073) });
        at(-23, -1.5 + 6 * dig, -0.56 + 0.19 * up, () => {
          b("#ebae59", -3, -22, 6, 22, 2, bark, 2);
          b(null, -8, -25, 16, 7, 3, coral, 4);
          p(
            "#91b9d6",
            navy,
            2.2,
            [-12, -12],
            [12, -12],
            [11, 9, 0, 12],
            [-12, 7, -12, -8],
          );
          l(snow, 2, [-7, -4], [-7, 2, -3, 5]);
        });
        at(22, 12 - 19 * up, 0.14 * sin(16 * t), () => {
          const body = [
            [0, 8],
            [-7, 4, 8, -3, 0, -8],
          ];
          l(berry, 11, ...body);
          l("#ff8996", 7.5, ...body);
          o("#ff94a0", 0, -8, 7, 6, berry, 2);
          o(navy, -4, -9, 1.6);
          o(navy, 1, -9, 1.6);
        });
        p(
          "#b56742",
          bark,
          2.5,
          [-44, 10],
          [-31, 0, -24, 5, -17, 1],
          [-6, -4, 3, 2, 11, 4],
          [22, 7, 31, 1, 44, 10],
          [35, 24, 7, 25, -12, 23],
          [-30, 25, -38, 19, -44, 10],
        );
        f(
          "#814037",
          [-38, 12],
          [-26, 17, -7, 8, 9, 14],
          [19, 18, 24, 10, 40, 12],
          [22, 28, -31, 26, -38, 12],
        );
        l("#f6ab6e", 2.8, [-32, 8], [-19, 8, -8, 2, 0, 5]);
        for (let i = 0; i < 8; i++)
          o(
            i % 2 ? "#632e32" : "#eb9d58",
            i * 8 - 29,
            13 + 5 * sin(8 * i),
            2.6,
            1.9,
          );
      },

      ({ c, t, ink }) => {
        const { l, at, p, leaf, flower, o, f } = draw(c);
        const lift = arc(t, 0.02, 0.95),
          bud = ease(t, 0.23, 0.58);
        ink({ y: -0.043 * lift });
        at(0, 4 - 7 * lift, 0, () => {
          l(moss, 3.6, [1, 3], [0, -4, 8 * bud, -13 * bud]);
          leaf(2, -3, -0.19, bud * 0.75);
          flower(8 * bud, -14 * bud, 0.34 * sin(9 * t), bud * 0.99, snow);
          p(
            "#975237",
            bark,
            2.4,
            [-29, 8],
            [-22, -3, -7, 3, -4, -3],
            [6, -7, 12, -2, 18, 0],
            [32, 5, 24, 13],
            [3, 20, -19, 13, -29, 8],
          );
          for (let i = 0; i < 8; i++)
            o(
              i % 2 ? "#ffc681" : "#532e2c",
              i * 5 - 17,
              6 + 3 * cos(i * 4),
              2,
              1.5,
            );
          for (const d of sides)
            at(
              0,
              0,
              0,
              () => {
                p(
                  "#ffbe8b",
                  bark,
                  2.5,
                  [2, 16],
                  [3, 10, 20, 9, 22, 5],
                  [18, -1, 27, -3, 32, 3],
                  [38, 5, 43, 9, 49, 16],
                  [43, 23],
                  [29, 18],
                  [10, 22, 2, 16],
                );
                f(
                  "#fa845e",
                  [5, 16],
                  [20, 17, 29, 8, 41, 16],
                  [38, 19],
                  [28, 16],
                  [16, 20, 5, 16],
                );
                l(bark, 1.7, [22, 5], [30, 6, 32, 10]);
                p("#18a891", moss, 2, [36, 15], [42, 7], [51, 14], [45, 24]);
              },
              d,
              1,
            );
        });
      },
    ],
  },
  {
    id: "stone",
    color: "#a9bada",
    duration: 2220,
    words: {
      es: ["piedra", "piedras", "roca", "rocas", "guijarro", "guijarros"],
      ca: ["pedra", "pedres", "roca", "roques", "còdol", "còdols"],
      en: [
        "stone",
        "stones",
        "pebble",
        "pebbles",
        "boulder",
        "rocks",
        "boulders",
      ],
      ja: [
        "石",
        "小石",
        "岩",
        "岩石",
        "がんせき",
        "石ころ",
        "いしころ",
        "岩場",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { o, l, at, leaf } = draw(c);
        const drop = ease(t, 0.09, 0.375);
        const tilt = sin(24 * (t - 0.37)) * beat(t, 0.45, 0.47) * drop;
        ink({ rotate: 0.028 * tilt, y: 0.022 * beat(t, 0.37, 0.063) });
        o("#23355a77", 0, 22, 38, 4);
        leaf(18, 18, -0.42, 1.18);
        for (let i = 0; i < 4; i++) {
          const w = 28 - i * 6,
            h = 7 - 0.64 * i;
          const y =
            [16, 4, -7, -16][i] -
            (i === 3 ? 6 * (1 - drop) + 4 * arc(t, 0.37, 0.61) : 0);
          at(
            [0, -4, 2, -1][i] + tilt * i * 2 + (i === 3 ? 18 * (1 - drop) : 0),
            y,
            0.13 * tilt * i + 0.06 * sin(5 * i),
            () => {
              o(
                ["#68719d", "#90a2bc", "#9194c5", "#ffc554"][i],
                0,
                0,
                w,
                h,
                navy,
                2.6,
              );
              l(
                i === 3 ? "#fffabc" : "#d8ecff",
                2.5,
                [-w * 0.67, -2],
                [-w * 0.36, -h + 0.7, -w * 0.07, -h + 2],
              );
            },
          );
        }
      },

      ({ c, t, ink }) => {
        const { o, p, l, f, at, glint } = draw(c);
        const crack = ease(t, 0.23, 0.54),
          shake = sin(59 * t) * beat(t, 0.24, 0.17);
        const bump = beat(t, 0.51, 0.09),
          sparkle = ease(t, 0.38, 0.86);
        ink({ x: 0.026 * shake, scaleX: 1 + 0.038 * bump });
        o("#594568", 0, 22, 32 + 15 * crack, 4);
        for (const side of sides)
          at(
            0,
            0,
            0,
            () => {
              at(
                12 * crack + 1.7 * shake,
                3 - bump * 2,
                0.29 * crack + 0.05 * shake,
                () => {
                  p(
                    "#818ca9",
                    navy,
                    2.8,
                    [0, -22],
                    [17, -17],
                    [30, -3],
                    [25, 12],
                    [16, 20],
                    [0, 20],
                    [4, 8],
                    [-2, 1],
                    [4, -8],
                  );
                  f(
                    "#526283",
                    [30, -3],
                    [25, 12],
                    [16, 20],
                    [0, 20],
                    [10, 11],
                    [19, 9],
                  );
                  l("#cbd7dd", 3, [7, -17], [15, -14], [20, -9]);
                  at(
                    2,
                    0,
                    0,
                    () => {
                      p(
                        "#542f7e",
                        "#f7cde9",
                        2.3,
                        [1, -18],
                        [11, -13],
                        [19, 0],
                        [13, 12],
                        [1, 16],
                        [-3, 6],
                        [1, 0],
                        [-2, -8],
                      );
                      for (let i = -1; i <= 1; i++) {
                        at(10 - 3 * Math.abs(i), i * 8, 0.43 * i, () => {
                          p(
                            "#ac73ff",
                            "#432069",
                            1.7,
                            [3, -4],
                            [3, 4],
                            [-8, 4],
                            [-13, 0],
                            [-8, -4],
                          );
                          f("#e7c5ff", [2, -3], [2, 0], [-12, 0], [-8, -3]);
                        });
                      }
                    },
                    crack,
                  );
                },
              );
              glint(20, -13, beat(sparkle, side === 1 ? 0.25 : 0.73, 0.21));
            },
            side,
            1,
          );
      },
    ],
  },
  {
    id: "valley",
    color: "#7bd7aa",
    duration: 2490,
    words: {
      es: ["valle", "valles", "fondo del valle"],
      ca: ["vall", "valls", "fons de la vall"],
      en: ["valley", "valleys", "valley floor"],
      ja: ["谷", "たに", "谷間", "たにま", "渓谷", "谷底", "たにそこ"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, l, f, at, o, pine } = draw(c);
        const drift = ease(t, 0.01, 0.9);
        ink({ y: -0.023 * drift });
        o("#ffba55", 6, 1 - 14 * drift, 10);
        p(
          "#71aacb",
          deep,
          2,
          [-32, -6],
          [-14, 2],
          [1, -7],
          [15, 1],
          [31, -7],
          [24, 20],
          [-21, 20],
        );
        f(
          "#9bf3ff",
          [-1, -2],
          [9, 3, -9, 8, 7, 14],
          [21, 18, 14, 23, 8, 24],
          [-14, 24],
          [-1, 21, 3, 17, -6, 14],
          [-13, 6, 6, 6, -1, -2],
        );
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              p(
                d < 0 ? "#52894c" : "#246b5e",
                moss,
                2.4,
                [2, 8],
                [12, 2, 18, -14, 37, -19],
                [45, -20, 46, 4, 48, 13],
                [45, 23, 28, 24, 11, 24],
                [24, 17, 9, 15, 2, 8],
              );
              f(
                "#69c55f",
                [4, 8],
                [19, 7, 27, -8, 37, -17],
                [31, 4, 13, 9, 4, 8],
              );
              pine(32, 5, 0.69);
              pine(40, 11, 0.92);
            },
            d,
            1,
          );
        const x = 7 * sin(17 * t);
        l(snow, 2, [x - 4, 20], [x + 3, 20]);
        for (const i of [0, 1])
          at(
            -23 + 53 * drift - i * 10,
            -6 - 15 * drift + 6 * i,
            0,
            () => {
              const y = 3 + 2 * sin(22 * t + i);
              l(deep, 4, [-7, -y], [0, -y, 0, 1], [1, -y, 7, -y]);
              l(snow, 2.3, [-7, -y], [0, -y, 0, 1], [1, -y, 7, -y]);
            },
            1 - 0.28 * i,
          );
      },

      ({ c, t, ink }) => {
        const { l, at, p, pine, cloud, f, o } = draw(c);
        const x = -23 + 45 * ease(t, -0.03, 1),
          y = -13 + 4 * sin(8 * t);
        const sway = 0.18 * sin(10 * t);
        ink({ x: x * 0.00085, rotate: 0.15 * sway });
        cloud(14 - 21 * t, -18, 0.77, "#b2ddff");
        f(
          "#7faab9",
          [-38, -2],
          [-17, 1],
          [-2, 11],
          [16, -4],
          [33, 2],
          [27, 25],
          [-29, 25],
        );
        f(
          "#41bbc9",
          [-10, 8],
          [3, 11, 12, 8, 8, 14],
          [4, 17, -7, 19, 10, 25],
          [-14, 25],
          [-17, 16, 3, 15, 3, 13],
          [-3, 10, -10, 8],
        );
        l("#bafaff", 2, [-8 + 2 * sin(15 * t), 21], [-3 + 2 * sin(15 * t), 21]);
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              p(
                "#995351",
                "#593641",
                2.2,
                [8, 25],
                [20, 17],
                [20, 8],
                [32, 3],
                [35, -7],
                [48, -9],
                [52, 23],
                [36, 25, 8, 25],
              );
              f(
                "#d4824c",
                [12, 24],
                [23, 18],
                [23, 10],
                [36, 7],
                [39, -6],
                [48, -8],
                [44, 9],
                [37, 15],
                [38, 22],
              );
              f(
                "#fabc74",
                [24, 11],
                [38, 6],
                [47, 7],
                [39, 10],
                [29, 11],
                [27, 18],
                [22, 20],
              );
              l("#7ccd55", 4, [35, -7], [47, -10]);
              l("#ebaf6e", 3, [23, 17], [33, 14]);
              pine(44, -9, 0.75);
              pine(31, 3, 0.6);
            },
            d,
            1,
          );
        at(
          x,
          y,
          sway,
          () => {
            l("#9db1ce", 1.6, [-12, -2], [0, 7], [12, -2]);
            l(navy, 2.2, [0, 0], [0, 6]);
            o("#ee9f66", 0, 6, 2.7, 2.7, bark, 1);
            p("#ff6552", berry, 1.7, [0, -9], [-17, 1], [0, -2], [17, 1]);
            f(sun, [0, -9], [-6, 0], [0, -2], [6, 0]);
          },
          0.9 - 0.21 * sin(PI * t),
        );
      },
    ],
  },
  {
    id: "field",
    color: "#f6d260",
    duration: 2450,
    words: {
      es: ["campo", "campos", "prado", "prados", "pradera", "trigal"],
      ca: ["camp", "camps", "prat", "prats", "prada", "camp de blat"],
      en: ["field", "fields", "meadow", "meadows", "wheat field", "pasture"],
      ja: [
        "野原",
        "のはら",
        "畑",
        "はたけ",
        "田んぼ",
        "たんぼ",
        "草原",
        "そうげん",
        "麦畑",
        "むぎばたけ",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { b, o, at, l, p, f } = draw(c);
        const sway = sin(10 * t),
          gust = arc(t, 0.23, 0.67);
        ink({ rotate: 0.026 * sway });
        o("#dc8c30", 0, 22, 45, 4);
        l(bark, 5, [0, 20], [0, -12]);
        at(-1, -4, 0.09 * sway, () => {
          l("#f0b05e", 4, [-22, -2], [22, -2]);
          p(
            "#277797",
            navy,
            2,
            [-17, -5],
            [-8, -7],
            [7, -7],
            [17, -4],
            [15, 3],
            [9, 2],
            [11, 13],
            [3, 10],
            [-8, 14],
            [-8, 1],
            [-15, 4],
          );
          o("#ffcc73", 0, -9, 10, 8, bark, 2.1);
          for (const d of sides) o(navy, d * 4, -9, 1.55);
          l(bark, 1.6, [-3, -6], [0, -4, 3, -6]);
          f(
            coral,
            [-6, -2],
            [4, -1],
            [15, 4 + 3 * sway],
            [10, 7 + 2 * sway],
            [0, 2],
          );
          at(10 * gust, -14 - 1.7 * gust, -0.14 + 0.19 * gust, () => {
            b("#ffbf39", -8, -7, 16, 9, 3, bark, 2);
            b("#eb9630", -14, 0, 28, 4, 2, bark, 2);
          });
        });
        for (let i = 0; i < 10; i++) {
          const x = -40 + i * 8.9,
            h = 11 + 0.2 * Math.abs(x) + 4 * sin(7 * i);
          at(x, 23, 0.29 * sin(t * 10 + i * 0.55), () => {
            l("#ae5b28", 2.7, [0, 0], [0, -h]);
            for (let j = 0; j < 3; j++) {
              const d = j === 1 ? 1 : -1;
              o(
                i % 2 ? sun : "#ffe885",
                j === 2 ? 0 : d * 2,
                -h + j * 3,
                2.5,
                4.4,
                "#ad642e",
                1.05,
                -0.6 * d,
              );
            }
          });
        }
      },

      ({ c, t, ink }) => {
        const { p, l, b, o, at, cloud } = draw(c);
        const run = ease(t, -0.11, 1.14),
          x = -25 + 49 * run;
        ink({ y: 0.009 * sin(43 * t) });
        cloud(10 + 12 * run, -18, 0.68);
        p("#5dac4b", moss, 2.5, [-48, 6], [0, 1, 48, 6], [53, 24], [-53, 24]);
        for (let i = -3; i <= 3; i++) {
          const k = 15 * i;
          p("#ffd15f", "#97722a", 1.3, [k * 0.46, 6], [k + 5, 23], [k - 5, 23]);
        }
        at(x, 0, 0.035 * sin(42 * t), () => {
          b("#fa6b37", -15, -16, 19, 19, 3, bark, 2.3);
          b("#b4f3fe", -11, -13, 11, 8, 1, navy, 1.6);
          b("#ef4739", -19, -20, 26, 5, 2, berry, 2.1);
          b("#6e5e75", 11, -12, 4, 11, 1, navy, 1.7);
          b(coral, -7, -5, 26, 12, 3, bark, 2.1);
          b(sun, 13, -2, 6, 5, 2);
          for (const d of sides)
            at(
              d * 12,
              6,
              14 * run,
              () => {
                o(navy, 0, 0, 8);
                o("#a9b5d0", 0, 0, 4);
                o(navy, 2, 0, 1);
              },
              d < 0 ? 1.15 : 0.78,
            );
          for (let i = 0; i < 3; i++) {
            const u = (2 * t + i / 3) % 1;
            o("#f3e7fa", 13 - 17 * u, -13 - 11 * u, 4 * sin(PI * u));
          }
        });
      },
    ],
  },
  {
    id: "hill",
    color: "#9eda53",
    duration: 2350,
    words: {
      es: [
        "colina",
        "colinas",
        "cerros",
        "ladera",
        "cuesta arriba",
        "en el cerro",
        "un cerro",
        "laderas",
      ],
      ca: ["turó", "turons", "puig", "pujol", "vessant", "costa amunt"],
      en: ["hill", "hills", "hillside", "hilltop", "uphill", "hillsides"],
      ja: [
        "丘",
        "おか",
        "丘の上",
        "おかのうえ",
        "丘陵",
        "坂道",
        "さかみち",
        "坂の上",
        "さかのうえ",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, f, at, b, o, cloud, flower } = draw(c);
        const spin = 2.7 * t + 4 * ease(t, 0.1, 0.96);
        ink({ rotate: 0.013 * sin(spin) });
        cloud(-11 - 22 * t, -10, 0.84);
        p(
          "#4fc663",
          moss,
          2.6,
          [-48, 19],
          [-19, 3, 12, -24, 46, 20],
          [11, 28, -48, 19],
        );
        at(11, -11, 0, () => {
          p("#ffdf9a", bark, 2, [-9, 14], [-6, 0], [6, 0], [10, 14]);
          p("#ed5944", berry, 2, [-10, 1], [0, -8], [10, 1]);
          b(bark, -2, 8, 5, 6, 1.8);
          for (let j = 0; j < 4; j++)
            at(0, 0, spin + (j * PI) / 2, () => {
              p(snow, "#735042", 1.7, [0, 0], [-4, -13], [1, -16], [2, -6]);
            });
          o(sun, 0, 0, 3.5, 3.5, bark, 1.7);
        });
        p(
          "#a1dc47",
          moss,
          2.6,
          [-50, 17],
          [-17, -7, -6, 11, 46, 20],
          [25, 28, -25, 28, -50, 17],
        );
        f(
          "#7cc54c",
          [-42, 19],
          [-18, 16, 15, 23, 33, 22],
          [16, 25, -15, 26, -42, 19],
        );
        for (let i = 0; i < 3; i++)
          flower(-32 + i * 13, 14 + 3 * cos(3 * i), spin * 0.15, 0.41);
      },

      ({ c, t, ink }) => {
        const { p, l, o, at, flower, cloud } = draw(c);
        const climb = ease(t, 0.04, 0.79),
          u = 0.062 + 0.323 * climb,
          v = 1 - u;
        const x =
          -48 * v * v * v + 15 * u * v * v + 114 * u * u * v + 53 * u * u * u;
        const y =
          24 * v * v * v - 114 * u * v * v - 3 * u * u * v + 20 * u * u * u;
        const slope =
          (-62 * v * v + 74 * u * v + 21 * u * u) /
          (53 * v * v + 66 * u * v + 15 * u * u);
        const stride = sin(43 * t) * (1 - ease(t, 0.68, 0.81));
        ink({ y: -0.038 * climb });
        cloud(-41 + 10 * t, -18, 0.68);
        p(
          "#269e71",
          moss,
          2.4,
          [-4, 20],
          [25, -9, 45, 1, 54, 20],
          [32, 27, -4, 20],
        );
        p(
          "#78cd4c",
          moss,
          2.7,
          [-48, 24],
          [5, -38, 38, -1, 53, 20],
          [40, 29, -28, 28, -48, 24],
        );
        p(
          "#b7e461",
          null,
          0,
          [-42, 22],
          [2, -26, 32, -7, 48, 18],
          [26, -2, 4, -14, -42, 22],
        );
        for (let j = 0; j < 5; j++)
          flower(
            -20 + j * 12,
            14 + 4 * sin(j * 5),
            0.12 * sin(12 * t + j),
            0.36,
            j % 2 ? sun : snow,
          );
        l(bark, 3, [21, -4], [21, -23]);
        const wave = sin(17 * t) * 3;
        p(
          coral,
          berry,
          1.8,
          [21, -23],
          [31, -25 + wave, 38, -19],
          [31, -12 + wave, 21, -13],
        );
        at(
          x,
          y - 7 - 1.2 * Math.abs(stride),
          Math.atan(slope),
          () => {
            for (const d of sides)
              l(navy, 3.5, [d * 6, 1], [d * (6 + 3 * stride), 10 + d * stride]);
            p(
              snow,
              navy,
              2.1,
              [-11, 0],
              [-17, -4, -11, -10, -6, -8],
              [-4, -14, 4, -13, 7, -8],
              [14, -10, 15, -4, 11, 0],
              [15, 6, 7, 10, 4, 7],
              [-1, 11, -6, 9, -7, 6],
              [-14, 7, -17, 1, -11, 0],
            );
            o("#524361", 11, -1, 6, 7, navy, 2);
            o("#ffa098", 8, -6, 4, 2.6, navy, 1.8, 0.44);
            o(snow, 13, -2, 1.6);
          },
          0.76,
        );
      },
    ],
  },
  {
    id: "lake",
    color: "#6bdcf1",
    duration: 2560,
    words: {
      es: ["lago", "lagos", "orilla del lago"],
      ca: ["llac", "llacs", "estany", "estanys"],
      en: ["lake", "lakes", "lakeside", "lakeshore"],
      ja: ["湖", "みずうみ", "湖畔", "こはん", "湖面", "こめん", "湖のほとり"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, f, l, at, o, flower, pine } = draw(c);
        const bow = arc(t, 0.35, 0.84),
          cruise = ease(t, 0.01, 0.86);
        ink({ y: 0.026 * bow });
        p(
          "#399577",
          moss,
          2,
          [-46, 10],
          [-32, -14, -21, -10, -3, 1],
          [14, -11, 35, -18, 46, 9],
        );
        f(
          "#76c65e",
          [-45, 8],
          [-27, -10, -17, -5, -1, 5],
          [18, -5, 31, -6, 45, 8],
        );
        pine(-37, 8, 0.91);
        pine(36, 6, 1.23);
        pine(26, 4, 0.74);
        o(pool, 0, 13, 49, 13, deep, 2.5);
        o("#46ccdf", 0, 12, 47, 10);
        for (const d of sides) {
          const x = d * (23 + 4 * sin(9 * t));
          l("#acf7ff", 2, [x - 5, 7], [x + 4, 7]);
        }
        for (const d of sides) {
          o("#6fce4d", d * 34, 15 + 3 * d, 10, 4, moss, 1.5);
          flower(d * 35, 11 + 3 * d, 0.25 * d, 0.67, "#ff98af");
        }
        at(
          -14 + 22 * cruise,
          5 + 1.7 * sin(11 * t),
          0,
          () => {
            at(11, 0, 0.99 * bow, () => {
              const neck = [
                [0, 2],
                [-5, -3, 8, -7, 2, -13],
                [-2, -17, 3, -22, 8, -18],
              ];
              l("#42486b", 10, ...neck);
              l(snow, 6.2, ...neck);
              f("#ff8d24", [9, -21], [17, -15], [9, -16]);
              o(navy, 8, -20, 1.9);
            });
            p(
              snow,
              "#414871",
              2.4,
              [-20, -8],
              [-6, -3, 8, -4, 14, 1],
              [18, 12, -2, 14, -12, 8],
              [-18, 5, -16, -3, -20, -8],
            );
            f(
              "#d5e4fa",
              [-14, -3],
              [-2, 2, 5, 2, 8, 5],
              [-3, 9, -8, 7, -14, -3],
            );
            l("#bffbff", 2.5, [-21, 10], [-9, 12, 10, 11]);
          },
          0.86,
        );
      },

      ({ c, t, ink }) => {
        const { o, b, f, l, p, at, pine, glint } = draw(c);
        const moon = ease(t, 0.04, 0.93),
          x = 9 - 15 * moon;
        const phase = tau * (2.28 * t - 0.12),
          reach = cos(phase),
          dip = sin(phase);
        const travel = -36 + 72 * t - 1.25 * dip;
        ink({ x: 0.024 * (2 * t - 1), y: -0.026 * moon + 0.012 * dip });
        b("#40377e", -53, -25, 106, 52, 19, navy, 2.8);
        c.save();
        c.clip();
        o("#ffea9e", x, -6 - 10 * moon, 8.7);
        f(
          "#655aa3",
          [-54, 1],
          [-31, -13],
          [-10, -3],
          [1, -7],
          [22, 0],
          [35, -12],
          [54, -2],
          [54, 14],
          [-54, 14],
        );
        b("#2c71b1", -54, 0, 108, 28, 0);
        for (const d of sides) {
          p("#25355b", navy, 1.7, [d * 53, -5], [d * 19, 3], [d * 54, 5]);
          pine(d * 42, 1, 0.95, "#288e78");
          pine(d * 32, 2, 0.72);
          f("#264675", [d * 53, 6], [d * 24, 4], [d * 44, 18]);
        }
        glint(-19, -17, 0.48 + 0.2 * sin(11 * t));
        glint(21, -16, 0.33 + 0.14 * cos(9 * t));
        for (let i = 0; i < 6; i++) {
          const dx = 3 * sin(14 * t + i * 4),
            w = 9 - i * 0.9,
            y = 3 + 4 * i;
          l(
            i % 2 ? "#ffc963" : "#ffefab",
            2.2,
            [x + dx - w, y],
            [x + dx + w, y],
          );
        }
        const y = 10 + 1.5 * dip;
        for (let i = 0; i < 3; i++) {
          const age = t - (0.165 + i / 2.28);
          if (age <= 0 || age > 0.44) continue;
          const u = age / 0.44;
          o(
            null,
            -36 + 72 * (t - age) - 7,
            19,
            3 + 14 * u,
            1 + 2 * u,
            "#b2f3ff",
            2.4 * sin(PI * u),
          );
        }
        l(
          "#a3e6fe",
          2.3,
          [travel - 38, y + 1],
          [travel - 26, y + 5, travel - 10, y + 3],
        );
        l(
          "#77c7f7",
          2,
          [travel - 31, y + 10],
          [travel - 21, y + 7, travel - 12, y + 6],
        );
        at(travel, y, -0.037 * reach, () => {
          at(-3, -2, 0.2 * reach, () => {
            b("#fa7852", -5, -10, 11, 13, 4, navy, 2);
            o("#ffd797", 1, -13, 5.3, 5.6, navy, 2);
            p("#ff6452", navy, 1.7, [-6, -14], [-6, -23, 6, -23, 6, -14]);
            l("#fff4bb", 2, [-5, -14], [7, -14]);
            o(navy, 4, -11.5, 1.1);
          });
          p(
            "#e96938",
            navy,
            2.5,
            [-21, -4],
            [-9, 0, 9, 0, 22, -5],
            [18, 5, 11, 6, 0, 6],
            [-13, 6, -18, 5, -21, -4],
          );
          l("#ffd47b", 2.8, [-19, -3], [-7, 1, 9, 1, 20, -4]);
          const bladeX = 3 + 11 * reach,
            bladeY = 6 + 4 * dip;
          l(navy, 4, [-1, -10], [bladeX, bladeY]);
          l(snow, 2.1, [-1, -10], [bladeX, bladeY]);
          o("#ffc74c", bladeX, bladeY, 2.6, 5, navy, 1.4, -0.6 * reach);
          o("#ffe1b3", 0.5 + 3 * reach, -6, 2.3);
        });
        c.restore();
      },
    ],
  },
  {
    id: "waterfall",
    color: "#68efff",
    duration: 2220,
    words: {
      es: [
        "cascada",
        "cascadas",
        "catarata",
        "cataratas",
        "salto de agua",
        "saltos de agua",
      ],
      ca: [
        "cascada",
        "cascades",
        "salt d’aigua",
        "salts d’aigua",
        "cataractes",
        "saltant d’aigua",
      ],
      en: ["waterfall", "waterfalls", "cascade", "cascades"],
      ja: ["滝", "たき", "滝壺", "たきつぼ", "瀑布", "滝の水"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, f, l, o, at, leaf } = draw(c);
        const mist = arc(t, 0.13, 0.95);
        ink({ y: 0.011 * sin(23 * t) });
        o("#448edb", -3, 21, 46, 5.8, deep, 2.4);
        p(
          "#915851",
          bark,
          2.6,
          [-42, 19],
          [-41, -20],
          [-9, -20],
          [-4, 0],
          [19, 0],
          [23, 20],
        );
        f("#c88354", [-40, -14], [-33, -15], [-30, 12], [-39, 17]);
        l("#3ebf62", 6, [-44, -20], [-14, -20]);
        leaf(-33, -18, 0.11, 0.97);
        for (let i = 0; i < 2; i++)
          at(-18 + 26 * i, -20 + 20 * i, 0, () => {
            p(
              "#34c6f3",
              deep,
              2.2,
              [-12, 0],
              [13, -3, 9, 7, 16, 20],
              [-4, 20],
              [-5, 8, -3, 3, -12, 0],
            );
            for (let j = 0; j < 3; j++) {
              const u = (3.2 * t + j * 0.33) % 1,
                x = 4 * j - 2;
              l(
                j % 2 ? snow : "#a1f8ff",
                2.4,
                [x + 3 * u, 3 + 10 * u],
                [x + 1 + 3 * u, 8 + 10 * u],
              );
            }
            for (let j = 0; j < 4; j++)
              o(
                j % 2 ? snow : "#b8f6ff",
                -4 + j * 7,
                19,
                6,
                4 + 1.3 * sin(t * 22 + j),
              );
          });
        if (mist > 0.01)
          at(
            29,
            15,
            0,
            () => {
              for (let i = 0; i < 3; i++) {
                const w = 17 - i * 3.5;
                l(
                  [coral, sun, "#7ee696"][i],
                  3.7,
                  [-w, 0],
                  [-w, -1.4 * w, w, -1.4 * w, w, 0],
                );
              }
              o(snow, 17, 1, 6, 3.3);
            },
            mist,
          );
      },

      ({ c, t, ink }) => {
        const { p, l, o, at, f, spray } = draw(c);
        const jump = ease(t, 0.085, 0.82),
          leap = sin(PI * jump);
        ink({ y: -0.039 * leap });
        for (const d of sides) {
          p(
            "#51558a",
            navy,
            2,
            [d * 17, -21],
            [d * 37, -24],
            [d * 43, 3],
            [d * 36, 21],
            [d * 15, 20],
          );
          l("#889cd3", 3, [d * 33, -16], [d * 38, 1]);
        }
        p(
          "#4fa1ef",
          deep,
          2.5,
          [-32, 20],
          [-23, 3, -27, -23, -19, -24],
          [19, -24],
          [27, -24, 23, 4, 32, 20],
        );
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 6,
            u = (2 * t + i * 0.43) % 1;
          const y = -21 + 29 * u;
          l(
            i % 2 ? "#8ef0ff" : "#d6ffff",
            3.8,
            [x * (1 + 0.18 * u), y],
            [x * (1 + 0.26 * u), y + 10],
          );
        }
        o(pool, 0, 22, 45, 5);
        for (let i = 0; i < 9; i++)
          o(
            i % 2 ? "#d8ffff" : "#9feaff",
            i * 9 - 36,
            19,
            7,
            4 + 2 * sin(21 * t + i),
          );
        for (const d of sides)
          spray(
            t,
            20 * d,
            17,
            d < 0 ? 0.11 : 0.65,
            d < 0 ? 0.42 : 0.94,
            aqua,
            17,
            20,
          );
        at(-27 + 54 * jump, 8 - 19 * leap, -0.78 + 1.61 * jump, () => {
          p("#ff795a", berry, 2.2, [-10, 0], [-20, -6], [-18, 0], [-20, 7]);
          o("#ff785a", 1, 0, 14, 8, berry, 2);
          f("#ffdda2", [-10, 2], [2, 6, 10, 1, 14, 1], [9, 10, -5, 10, -10, 2]);
          o(navy, 9, -2, 2);
          l("#b93c44", 2, [-2, -2], [-7, 0, -4, 2]);
        });
      },
    ],
  },
  {
    id: "desert",
    color: "#ffbf5a",
    duration: 2300,
    words: {
      es: ["desierto", "desiertos", "duna", "dunas", "oasis"],
      ca: ["desert", "deserts", "duna", "dunes", "oasi"],
      en: ["desert", "deserts", "dune", "dunes", "oasis", "sahara"],
      ja: ["砂漠", "さばく", "砂丘", "さきゅう", "オアシス", "サハラ"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, l, o, at, b, f } = draw(c);
        const run = ease(t, 0, 1),
          bob = sin(24 * t);
        ink({ x: 0.03 * (run - 0.5), y: 0.014 * bob });
        o("#ff884b", -25 + 6 * t, -11 + 5 * t, 13);
        p(
          "#ffcb62",
          "#b66536",
          2.2,
          [-50, 17],
          [-33, 6, -17, 6, -4, 12],
          [8, 14, 22, 0, 48, 9],
          [51, 21],
          [25, 28, -21, 25, -50, 21],
        );
        f(
          "#e9903e",
          [-46, 18],
          [-31, 8, -23, 10, -4, 14],
          [9, 19, 29, 18, 47, 12],
          [35, 22, -20, 27, -46, 18],
        );
        at(-17 + 27 * run, 1 + 1.4 * bob, 0, () => {
          for (const d of sides)
            for (const q of sides) {
              const step = sin(18 * t + d) * q;
              l(
                q > 0 ? "#863c2c" : bark,
                3.5,
                [d * 9, 3],
                [d * 10 + 3 * step, 11],
                [d * 9 + 6 * step, 17 - 2 * step],
                [d * 9 + 6 * step + 3, 17 - 2 * step],
              );
            }
          p(
            "#d88839",
            bark,
            2.3,
            [-13, 5],
            [-22, -10, -8, -21, -2, -9],
            [4, -22, 10, -12, 12, -6],
            [21, -3, 13, -23, 22, -22],
            [32, -22, 35, -12, 23, -13],
            [22, 5, 15, 9, 6, 8],
            [-2, 10, -9, 8, -13, 5],
          );
          l(bark, 2.5, [-14, -3], [-21, -5, -21, 7 + bob * 3]);
          o(bark, 23, -18, 1.65);
          b("#dc3e60", -10, -6, 19, 11, 3, berry, 2);
          l(sun, 2, [-8, 0], [-5, 2], [0, -2], [4, 1], [7, 0]);
        });
      },

      ({ c, t, ink }) => {
        const { o, l, p, at, flower } = draw(c);
        const roll = ease(t, 0.03, 0.99),
          y = 15 - 4 * Math.abs(sin(PI * 3 * roll));
        ink({ rotate: 0.012 * sin(15 * t) });
        o("#ffa542", 23, -13, 11.5);
        p(
          sun,
          "#a4582e",
          2,
          [-47, 19],
          [-24, 10, 12, 26, 46, 13],
          [45, 21],
          [9, 28, -20, 27, -47, 19],
        );
        at(-13, 17, 0.06 * sin(8 * t), () => {
          for (const [w, color] of [
            [15, moss],
            [10, "#36c479"],
          ]) {
            l(color, w, [0, 1], [0, -34]);
            l(
              w === 15 ? moss : color,
              w * 0.77,
              [-19, -22],
              [-19, -9, -7, -12, 0, -12],
            );
            l(color, w * 0.77, [0, -19], [15, -17, 17, -20, 17, -28]);
          }
          l("#c1ef78", 1.9, [-2, -3], [-2, -31]);
          flower(4, -38, roll, 0.77 * ease(t, 0.1, 0.43), "#ff6e91");
        });
        for (let j = 0; j < 2; j++) {
          const a = 3 * sin(17 * t + j);
          l(
            "#ffe397",
            2,
            [-41 - 5 * j, 6],
            [-37 - 5 * j + a, 1, -45 - 5 * j + a, -4, -41 - 5 * j, -10],
          );
        }
        at(42 - 83 * roll, y, -11 * roll, () => {
          for (let i = 0; i < 4; i++)
            o(
              null,
              0,
              0,
              10.4,
              5,
              i % 2 ? "#f6c564" : "#ac5a34",
              2.4,
              (i * PI) / 4,
            );
          l("#894022", 2, [-12, -4], [9, 9]);
        });
      },
    ],
  },
  {
    id: "air",
    color: "#a4e7ff",
    duration: 2220,
    words: {
      es: [
        "aire",
        "aires",
        "aire libre",
        "oxígeno",
        "atmósfera",
        "aire fresco",
      ],
      ca: ["aire", "aires", "aire lliure", "oxigen", "atmosfera", "aire fresc"],
      en: ["air", "fresh air", "midair", "oxygen", "atmosphere"],
      ja: [
        "空気",
        "くうき",
        "大気",
        "たいき",
        "空中",
        "くうちゅう",
        "酸素",
        "さんそ",
      ],
    },
    scenes: [
      ({ c, t, ink, fran }) => {
        const { b, l, f, o, pine, at, leaf, fade } = draw(c);
        const open = ease(t, 0.045, 0.36),
          inhale = arc(t, 0.215, 0.87);
        ink({ y: -0.037 * inhale, scaleX: 1 + 0.03 * inhale });
        b("#8fddec", -47, -23, 43, 44, 3, bark, 3);
        o(sun, -36, -13, 6);
        f("#78bc64", [-46, 7], [-30, -7, -5, 8], [-5, 20], [-46, 20]);
        pine(-32, 17, 0.97);
        pine(-16, 16, 0.69);
        l("#ffeabb", 3, [-45, -22], [-45, 20], [-6, 20], [-6, -22], [-45, -22]);
        b("#b26a40", -51, 19, 53, 6, 2, bark, 2);
        at(
          -45,
          0,
          0,
          () => {
            b("#c5ecff", 0, -21, 40, 40, 2, bark, 2.8);
            l(snow, 3, [4, -6], [14, -17]);
            l("#d18654", 4, [20, -21], [20, 19]);
            l("#d18654", 4, [0, 0], [40, 0]);
          },
          1 - 1.19 * open,
          1,
        );
        fade(open, () => {
          for (const d of sides) {
            const g = beat(t, 0.44 + 0.15 * d, 0.33);
            l(
              d < 0 ? aqua : snow,
              2.6,
              [-22 + g * 8, 4 + 5 * d],
              [-10, 1 + 8 * d, 4, 9 + 6 * d, 9 + 3 * g, 1 + 4 * d],
            );
          }
          const u = ease(t, 0.18, 0.86);
          at(
            -34 + 55 * u,
            -5 - 10 * sin(PI * u) - 6 * u,
            1.1 * u + 0.48 * sin(11 * t),
            () => {
              leaf(0, 0, -0.27, 0.99 - 0.43 * u);
            },
          );
        });
        fran(
          29 - 3 * inhale,
          3 - 3 * inhale,
          1.03 + 0.07 * inhale,
          -0.13 + 0.26 * inhale,
          inhale > 0.35 ? "sleep" : "smile",
        );
      },

      ({ c, t, ink }) => {
        const { o, b, l, p, at } = draw(c);
        const press = sin(PI * 3 * t) ** 2;
        const inflate = ease(t, 0.035, 0.8),
          release = ease(t, 0.77, 0.98);
        ink({ scaleY: 1 - 0.027 * press });
        l(navy, 5, [-22, 13], [-4, 34, 21, 24, 21, 16]);
        l("#bcbada", 1.9, [-22, 13], [-4, 34, 21, 24, 21, 16]);
        b("#a1c0e2", -29, -19 + 13 * press, 6, 23, 2, navy, 2);
        b("#ff5d66", -40, -23 + 13 * press, 28, 7, 3, berry, 2.3);
        b("#319fe4", -34, -5, 16, 25, 3, navy, 2.6);
        l("#99ecff", 2.4, [-30, 1], [-30, 13]);
        b("#f0ac3e", -40, 17, 28, 6, 2, navy, 2.2);
        at(21 + 4 * release, 16 - 2 * release, 0.075 * sin(16 * t), () => {
          p(coral, berry, 2, [0, -6], [-5, 1], [5, 1]);
          at(
            0,
            -3,
            0,
            () => {
              p(
                "#fa4370",
                berry,
                2.6,
                [0, 0],
                [-7, 0, -20, -11, -20, -23],
                [-20, -46, 20, -46, 20, -23],
                [20, -11, 8, 0, 0, 0],
              );
              l("#ffaac1", 4.1, [-13, -23], [-12, -31, -5, -32]);
              o("#ffb3d0", 12, -15, 2, 3.3);
            },
            0.3 + 0.67 * inflate + 0.04 * press,
            0.3 + 0.65 * inflate,
          );
        });
      },

      ({ c, t, ink }) => {
        const { at, b, l, p, o, fade } = draw(c);
        const blow = ease(t, 0.06, 0.36) - 0.8 * ease(t, 0.74, 0.97),
          wave = sin(21 * t);
        ink({ x: 0.025 * blow, rotate: 0.014 * wave * blow });
        b("#509ed6", -30, 7, 10, 15, 4, navy, 2);
        b(aqua, -44, 19, 38, 7, 3.5, navy, 2);
        o("#114b79", -25, -6, 21, 21, navy, 2);
        for (let j = 0; j < 3; j++)
          at(-25, -6, (tau * j) / 3 + 8 * t + 16 * ease(t, 0.11, 0.96), () => {
            p(
              "#84f1ed",
              deep,
              1.7,
              [0, -2],
              [-11, -14, 1, -22, 10, -13],
              [16, -7, 7, -4, 0, -2],
            );
            l(snow, 2, [-2, -11], [1, -16, 6, -13]);
          });
        o(null, -25, -6, 20, 20, "#78a6e5", 3);
        o(sun, -25, -6, 5.5, 5.5, navy, 2);
        o(snow, -26, -7, 2);
        const tipX = 6 + 42 * blow,
          tipY = 21 - 27 * blow + 6 * wave * blow;
        for (const d of sides) {
          fade(0.22 + 0.78 * blow, () => {
            const x = 13 + 12 * blow + 3 * d;
            l(
              d < 0 ? aqua : snow,
              2.5,
              [1, -6 + 11 * d],
              [x - 9, -6 + 13 * d + 3 * wave, x, -6 + 11 * d],
              [x + 13, -6 + 4 * d, x + 19, -6 + 11 * d, x + 13, -6 + 14 * d],
            );
          });
        }
        const mid = 6 + 15 * blow,
          h = 8 - 15 * blow + 5 * cos(21 * t) * blow;
        p(
          coral,
          berry,
          2,
          [-6, -11],
          [-1, -12, mid, h - 15, tipX, tipY - 7],
          [tipX - 7, tipY],
          [tipX, tipY + 5],
          [mid, h - 4, 1, -3, -6, -2],
        );
        l("#ffc8a4", 2, [-2, -8], [mid - 1, h - 9, tipX - 9, tipY - 5]);
        o(sun, -6, -6, 4.3, 4.3, bark, 1.6);
      },
    ],
  },
  {
    id: "adventure",
    color: "#ffc854",
    duration: 2360,
    words: {
      es: ["aventura", "aventuras", "aventurero", "aventurera", "expedición"],
      ca: ["aventura", "aventures", "aventurer", "aventurera", "expedició"],
      en: [
        "adventure",
        "adventures",
        "adventurer",
        "adventurous",
        "expedition",
      ],
      ja: ["冒険", "ぼうけん", "冒険者", "ぼうけんしゃ", "探検", "たんけん"],
    },
    scenes: [
      ({ c, t, ink, fran }) => {
        const { at, l, b, o, glint, p, f, fade } = draw(c);
        const shine = ease(t, 0.1, 0.295),
          startle = beat(t, 0.5, 0.22);
        const angle = 0.28 + 0.16 * sin(9 * t),
          x = -21 + 3 * sin(7 * t) - 4 * startle;
        ink({ rotate: -0.021 * startle, scaleY: 1 + 0.03 * startle });
        p(
          "#42385e",
          "#242346",
          2.2,
          [-48, 19],
          [-48, -16, -37, -24, -12, -24],
          [32, -25, 47, -17, 49, 18],
          [23, 24, -27, 23, -48, 19],
        );
        f("#796592", [-46, 5], [-43, -18, -34, -19], [-34, -10], [-40, -3]);
        f("#837498", [14, -22], [24, -6], [29, -18], [36, -11], [37, -19]);
        f("#8778a7", [30, 21], [34, 10], [37, 16], [42, 3], [48, 18]);
        b("#ab5935", x - 19, 3, 19, 19, 5, bark, 2);
        b(coral, x - 20, 7, 11, 12, 3, bark, 2);
        fran(
          x,
          5 + 2 * startle,
          0.92,
          -0.095 * startle,
          startle > 0.3 ? "surprise" : "smile",
        );
        at(x, -8 + 2 * startle, 0, () => {
          p("#ffb830", bark, 2.1, [-16, 1], [-16, -20, 15, -20, 15, 1]);
          b(sun, -18, -3, 36, 6, 3, bark, 2.1);
          l("#ffeb82", 2.4, [-10, -6], [-8, -11, -2, -11]);
          at(14, -5, angle, () => {
            fade(shine, () =>
              f("#ffe58f66", [2, -3], [47, -10], [48, 15], [2, 3]),
            );
            o("#79a2cd", 0, 1, 7, 7, navy, 2);
            o(shine > 0.3 ? snow : aqua, 1, 0, 4.9);
          });
        });
        const fly = ease(t, 0.25, 0.89);
        at(
          35 - 19 * fly,
          2 - 9 * fly + 2 * sin(16 * t),
          -0.23 * fly,
          () => {
            for (const d of sides)
              at(
                0,
                0,
                0,
                () => {
                  const h = 5 + 6 * sin(28 * t);
                  p(
                    "#765aad",
                    navy,
                    2,
                    [2, 1],
                    [7, -h, 12, -h - 3, 18, -h + 1],
                    [13, 0, 14, 6],
                    [8, 0, 3, 6],
                  );
                },
                d,
                1,
              );
            p(
              "#423365",
              navy,
              1.9,
              [-6, -8],
              [0, -4],
              [6, -8],
              [10, 10, -10, 10, -6, -8],
            );
            for (const d of sides) o(sun, d * 2.8, 0, 1.3, 1.8);
          },
          0.72 + 0.26 * startle,
        );
        glint(x + 13, -13, 0.87 * startle);
      },

      ({ c, t, ink }) => {
        const { at, p, l, f, o, b, leaf } = draw(c);
        const move = ease(t, 0.02, 0.93),
          swing = (0.5 - move) * 1.74;
        const x = -37 * sin(swing),
          y = 34 * cos(swing) - 35,
          tilt = 0.33 * swing;
        const snap = beat(t, 0.49, 0.15);
        ink({ rotate: -0.023 * swing, y: -0.035 * snap });
        o("#39b9c5", 0, 21, 50, 5, deep, 1.7);
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              p(
                "#ad724c",
                bark,
                2,
                [30, 24],
                [35, 11],
                [42, 9],
                [50, 12],
                [52, 22],
              );
              leaf(37, 12, -0.7, 0.96);
              leaf(39, 13, -1.84, 0.71, "#39c66a");
            },
            d,
            1,
          );
        at(
          -7 + 14 * move,
          19 - 4 * snap,
          -0.06,
          () => {
            p(
              "#57973f",
              moss,
              1.8,
              [-22, 6],
              [-6, 0],
              [23, 4],
              [20, 8],
              [-18, 8],
            );
            p(
              "#59cc68",
              moss,
              1.7,
              [-16, 4],
              [-12, -14, 2, -4, 2, -2],
              [17, -6 * snap, 20, -6],
              [25, 4, 19, 4],
              [-2, 3],
            );
            for (let i = 0; i < 4; i++)
              f(snow, [1 + i * 5, 1], [3 + i * 5, 5], [5 + i * 5, 1]);
            o(snow, -6, -3, 4, 4, moss, 1.5);
            o(navy, -5, -4, 1.7);
            o(moss, 18, -2, 1.4);
          },
          0.93,
        );
        const grip = [
          x - 3 + 0.81 * (11 * cos(tilt) + 3 * sin(tilt)),
          y + 0.81 * (11 * sin(tilt) - 3 * cos(tilt)),
        ];
        l(moss, 5, [0.23 * x, -27], grip);
        l("#a3df47", 2.3, [0.23 * x, -27], grip);
        at(
          x - 3,
          y,
          tilt,
          () => {
            l(navy, 5, [-4, 3], [-10 + 5 * swing, 8]);
            l(navy, 5, [1, 3], [8 + 5 * swing, 7]);
            b("#e0484a", -12, -5, 10, 12, 3, berry, 2);
            b(sun, -7, -6, 14, 12, 3, bark, 1.8);
            l(bark, 5, [4, -2], [11, -3]);
            o("#ffbc7e", 11, -3, 3.2, 3.2, bark, 1.3);
            o("#ffca97", 0, -10, 9, 8, bark, 2);
            p("#ff9d26", bark, 1.9, [-9, -13], [-7, -24, 7, -24, 9, -13]);
            l("#ffdf61", 3.6, [-11, -13], [11, -13]);
            for (const d of sides) o(navy, 2 + 3 * d, -9, 1.4, 1.9);
            o("#9c3d3a", 3, -5, 1.8, 1.2 + snap);
          },
          0.81,
        );
      },
    ],
  },
  {
    id: "branch",
    color: "#da956e",
    duration: 2210,
    words: {
      es: ["rama", "ramas", "ramita", "ramitas", "ramaje"],
      ca: ["branca", "branques", "branqueta", "branquetes", "brancatge"],
      en: ["branch", "branches", "twig", "twigs", "bough", "boughs"],
      ja: ["枝", "えだ", "小枝", "こえだ", "枝先", "えださき"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { at, l, p, flower, leaf, o } = draw(c);
        const bend = 0.075 * sin(8 * t);
        ink({ rotate: 0.25 * bend });
        at(0, 0, bend, () => {
          p(
            "#ac6844",
            bark,
            2.5,
            [-43, 16],
            [-17, 6],
            [9, -7],
            [40, -11],
            [16, -3],
            [-7, 9],
            [-40, 24],
          );
          l(bark, 4.5, [-10, 6], [-16, -7], [-27, -13]);
          l(bark, 3, [2, 1], [17, 6], [30, 3]);
          l(bark, 3, [8, -4], [5, -19]);
          leaf(-35, 14, -1, 0.78);
          leaf(19, -8, -0.55, 0.79);
          leaf(18, 6, 0.88, 0.74);
          for (const [i, x, y] of [
            [0, -23, -12],
            [1, -12, -5],
            [2, 5, -17],
            [3, 14, -7],
            [4, 31, 1],
            [5, 39, -11],
          ]) {
            const size = ease(t, 0.03 + i * 0.065, 0.29 + i * 0.06);
            o("#fd7593", x, y, 3.9, 3.9, berry, 1.7);
            flower(
              x,
              y,
              i + bend,
              (i % 2 ? 1.05 : 0.94) * size,
              i % 2 ? "#ff7da7" : "#ffcada",
            );
          }
        });
        const drop = ease(t, 0.53, 0.97);
        if (drop > 0)
          o("#ffbed1", 3 + 20 * drop, 1 + 23 * drop, 4, 2.5, null, 0, drop * 6);
      },

      ({ c, t, ink }) => {
        const { at, o, p, f, l, leaf } = draw(c);
        const run = ease(t, 0.01, 0.55),
          bob = 3 * sin(32 * t) * beat(t, 0.23, 0.32);
        const hug = arc(t, 0.37, 0.93);
        ink({ y: bob * 0.009, rotate: 0.024 * hug });
        p(
          "#8e4837",
          bark,
          2.5,
          [-47, 14],
          [-1, 8, 21, 12, 46, 4],
          [35, 14, 24, 14],
          [12, 19, -27, 19, -46, 23],
        );
        l("#dc9561", 2.2, [-37, 17], [-7, 12, 11, 14]);
        l(bark, 4, [25, 11], [34, -6]);
        leaf(34, -6, -0.29, 0.98);
        at(-15 + 24 * run, 3 + bob, 0.05 * sin(17 * t), () => {
          at(-8, 6, 0.13 * sin(12 * t), () => {
            p(
              "#ec813b",
              bark,
              2.3,
              [0, 0],
              [-22, 5, -29, -23, -17, -29],
              [-6, -36, 4, -20, -7, -16],
              [-15, -12, -12, -5, 0, -8],
            );
            l("#ffcf8e", 3, [-15, -8], [-25, -22, -12, -25]);
          });
          o("#db6b37", -2, 0, 12, 9, bark, 2.1);
          o("#ffe7a1", 3, 1, 6, 6);
          p(
            "#f9944c",
            bark,
            2.3,
            [-6, -12],
            [-6, -22],
            [1, -18],
            [14, -21, 14, -13, 19, -10],
            [15, 0, -9, -1, -6, -12],
          );
          o(navy, 10, -12, 2.4);
          o(navy, 18, -10, 1.9);
          o("#ffbc98", 6, -8, 3, 1.8);
          at(17 - 5 * hug, 3 - 3 * hug, 0.29 - 0.27 * hug, () => {
            o("#ffbb58", 0, 0, 5.9, 7, bark, 1.9);
            o("#784035", 0, -4, 6.8, 3.5, bark, 1.5);
            l(bark, 2, [0, -5], [2, -10]);
          });
          l("#fa9b48", 5, [0, 1], [5, 5, 13 - 5 * hug, 2]);
        });
      },
    ],
  },
  {
    id: "mud",
    color: "#c18361",
    duration: 2080,
    words: {
      es: ["barro", "lodo", "fango", "barrizal", "embarrado", "embarrada"],
      ca: [
        "fang",
        "fangar",
        "llot",
        "enfangat",
        "enfangada",
        "enfangats",
        "enfangades",
      ],
      en: ["mud", "muddy", "muck", "sludge"],
      ja: [
        "泥",
        "どろ",
        "泥水",
        "どろみず",
        "泥だらけ",
        "ぬかるみ",
        "どろだらけ",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { b, p, o, l, at } = draw(c);
        const spin = ease(t, 0.08, 0.79),
          rev = beat(t, 0.42, 0.33);
        const pull = ease(t, 0.54, 0.91),
          bob = rev * sin(37 * t);
        ink({ x: 0.022 * bob, y: -0.033 * arc(t, 0.54, 0.81) });
        o("#955334", 0, 19, 49, 8, bark, 2);
        o("#d78c4c", -8, 18, 30, 5);
        at(-8 + 21 * pull, 1 - 6 * arc(t, 0.5, 0.92), -0.08 * rev, () => {
          at(0, bob * 2, 0, () => {
            p(
              "#ff8e38",
              bark,
              2.6,
              [-28, 8],
              [-28, -7],
              [-23, -21],
              [6, -21],
              [16, -8],
              [30, -5],
              [32, 9],
            );
            p("#aceafa", bark, 2, [-20, -17], [4, -17], [11, -8], [-22, -8]);
            l(bark, 3, [-10, -18], [-10, -7]);
            b("#ffed90", -28, -25, 37, 5, 2, bark, 2);
            b("#fff4be", 24, -3, 7, 7, 2);
            b("#b04833", -6, -3, 7, 3, 1);
            b("#877377", -31, 5, 65, 6, 2, bark, 2);
          });
          for (const s of sides)
            at(s * 19, 12, spin * (s < 0 ? 29 : 8), () => {
              o("#343651", 0, 0, 10, 10, bark, 2);
              o("#b3cde5", 0, 0, 6, 6);
              l("#566181", 3, [-3, 0], [3, 0]);
            });
        });
        for (let i = 0; i < 7; i++) {
          const u = ease(t, 0.11 + i * 0.06, 0.45 + i * 0.056);
          o(
            i % 2 ? "#d78749" : "#ad653e",
            -29 - 25 * u,
            16 - (29 + 7 * sin(12 * i)) * sin(PI * u),
            4 * sin(PI * u),
            5 * sin(PI * u),
          );
        }
        p(
          "#bb723e",
          bark,
          1.8,
          [-43, 20],
          [-28, 9, -25, 17, -18, 16],
          [-6, 16, -6, 22, 8, 18],
          [29, 12, 31, 17, 41, 21],
          [17, 29, -33, 26, -43, 20],
        );
        l("#f1ad6b", 2.3, [-32, 20], [-27, 17, -22, 20]);
      },

      ({ c, t, ink }) => {
        const { p, l, o, at } = draw(c);
        const up = ease(t, 0.06, 0.32) - 0.72 * ease(t, 0.69, 0.92);
        const shake = sin(37 * t) * beat(t, 0.51, 0.255);
        ink({ rotate: 0.045 * shake, y: -0.029 * up });
        o("#a36140", 0, 17, 44, 9, bark, 2.5);
        c.save();
        c.beginPath();
        c.rect(-43, -30, 86, 49);
        c.clip();
        at(3 * shake, 22 - 22 * up, 0.13 * shake, () => {
          for (const d of sides)
            at(
              0,
              0,
              0,
              () =>
                p(
                  "#ff8295",
                  berry,
                  2.4,
                  [9, -12],
                  [13, -20, 24, -23, 28, -17],
                  [26, -10, 21, -7, 17, -5],
                ),
              d,
              1,
            );
          o("#ff9a9c", 0, 0, 22, 18, berry, 2.5);
          p(
            "#955031",
            bark,
            1.8,
            [-18, -9],
            [-11, -20, 3, -17, 4, -15],
            [8, -10, 0, -7, -6, -11],
            [-8, -7, -12, -7, -18, -9],
          );
          for (const d of sides) {
            o(navy, d * 11, -3, 2.6, 3.4 - 2.6 * Math.abs(shake));
            o("#ff627c", d * 15, 2, 3.7, 2);
          }
          o("#ff6e87", 0, 6, 10, 6.8, berry, 2.2);
          for (const d of sides) o(berry, d * 4, 6, 1.9, 3.1);
        });
        c.restore();
        p(
          "#844735",
          bark,
          1.9,
          [-37, 18],
          [-22, 11, -13, 19, -7, 16],
          [14, 11, 26, 19, 37, 16],
          [29, 25, -24, 25, -37, 18],
        );
        for (let i = 0; i < 5; i++) {
          const u = (1.65 * t + i * 0.2) % 1,
            x = (i % 2 ? 1 : -1) * (25 + 14 * u);
          at(
            x,
            15 - 26 * u,
            0.16,
            () => {
              o("#a3684d", 0, 0, 4.5, 4.5, bark, 1.6);
              l("#f8c487", 1.5, [-2, -1], [-1, -2]);
            },
            sin(PI * u),
          );
        }
      },
    ],
  },
  {
    id: "dust",
    color: "#d8b695",
    duration: 2090,
    words: {
      es: [
        "polvo",
        "polvo de estrellas",
        "polvareda",
        "mota de polvo",
        "polvoriento",
        "polvorienta",
      ],
      ca: [
        "la pols",
        "mota de pols",
        "pols d’estrelles",
        "polseguera",
        "polsós",
        "polsosa",
        "polsim",
      ],
      en: ["dust", "dusty", "stardust", "speck of dust", "cloud of dust"],
      ja: [
        "埃",
        "ほこりだらけ",
        "塵",
        "ちり",
        "砂埃",
        "すなぼこり",
        "土埃",
        "つちぼこり",
        "埃だらけ",
        "ほこりまみれ",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { at, l, o, p, b, glint } = draw(c);
        const sweep = ease(t, 0.08, 0.68),
          x = -17 + 41 * sweep;
        ink({ x: 0.034 * (sweep - 0.5), rotate: 0.01 * sin(17 * t) });
        b("#c07746", -43, 15, 86, 8, 3, bark, 2.3);
        l("#ffd878", 2.2, [-38, 17], [36, 17]);
        for (let i = 0; i < 15; i++) {
          const u = ease(t, 0.13 + 0.038 * i, 0.48 + 0.038 * i);
          const s = 1 - u;
          if (s > 0.02) {
            const dx = -20 + i * 3.9 + 14 * u;
            const dy = 10 - (14 + 8 * cos(i * 9)) * u - 4 * cos(i * 9);
            o(
              i % 3 ? "#e8cd9f" : "#d69a67",
              dx,
              dy,
              (3.5 + (i % 3)) * s,
              (3 + (i % 4)) * s,
            );
            o("#ffeece", dx + 1, dy - 3 - (i % 5) - 6 * u, 1.7 * s);
          }
        }
        at(x, 0, -0.74 + 0.36 * sweep + 0.06 * sin(26 * t), () => {
          l(berry, 8, [0, -5], [0, -26]);
          l(coral, 4, [0, -5], [0, -26]);
          p(
            "#9a78d7",
            navy,
            2.4,
            [-4, -7],
            [-14, -4, -21, 5, -12, 10],
            [-10, 18, 0, 15, 3, 12],
            [9, 17, 17, 11, 14, 4],
            [18, 0, 10, -5, 4, -7],
          );
          l("#f8ccf3", 2.5, [-8, 6], [-8, -1, -3, -3]);
          l("#664eab", 2.5, [1, 10], [5, 3, 1, -3]);
          b("#ffbe42", -7, -10, 14, 6, 2, bark, 2);
        });
        glint(-24, 6, 0.9 * arc(t, 0.28, 0.76));
        glint(-8, 10, 0.52 * arc(t, 0.4, 0.94));
      },

      ({ c, t, ink }) => {
        const { p, o, b, l, at, face, glint } = draw(c);
        const pull = ease(t, 0.33, 0.82),
          shake = sin(30 * t) * arc(t, 0.11, 0.7);
        const x = 27 - 10 * arc(t, 0.27, 0.94);
        ink({ scaleX: 1 - 0.035 * pull });
        b("#915c5b", -51, 18, 102, 7, 3, bark, 2);
        l("#efbf80", 2.3, [-47, 19], [47, 19]);
        for (let i = 0; i < 19; i++) {
          const u = ease(t, 0.06 + 0.022 * i, 0.52 + i * 0.019);
          const x0 = -47 + 2.7 * i,
            y0 = 14 - 3 * (i % 2);
          o(
            i % 2 ? "#e4ae77" : "#efdabd",
            x0 + (x + 2 - x0) * u,
            y0 - (8 + (i % 3)) * sin(u * PI),
            2.5 * (1 - u),
            2.1 * (1 - u),
          );
        }
        const size = 1 - 0.95 * pull;
        at(
          -27 + shake * 4 + pull * (27 + x),
          3 + 7 * pull + 1.3 * shake,
          -0.15 * shake,
          () => {
            p(
              "#d8b293",
              "#6c4851",
              2.4,
              [-16, -4],
              [-19, -13, -10, -15, -6, -12],
              [-2, -21, 9, -18, 10, -12],
              [17, -16, 22, -6, 17, -1],
              [24, 4, 15, 14, 8, 10],
              [2, 18, -9, 13, -10, 11],
              [-19, 16, -25, 3, -16, -4],
            );
            l("#fff0da", 2.5, [-12, -6], [-11, -11, -7, -9]);
            face(0, -3, 0.93, beat(t, 0.49, 0.1), 1 - 2 * ease(t, 0.13, 0.45));
            for (let i = 0; i < 7; i++) {
              const a = (i * tau) / 7;
              o("#e8cf9f", 24 * cos(a), -2 + 18 * sin(a), 1.2 + (i % 2));
            }
          },
          size * (1 + 0.7 * pull),
          size,
        );
        at(x, 0, 0, () => {
          l(navy, 13, [2, 7], [17, -22]);
          l("#768bba", 9, [2, 7], [17, -22]);
          l("#d6f3ff", 3, [0, 5], [14, -22]);
          p(
            "#2c86dc",
            navy,
            2.5,
            [-18, 17],
            [-15, 6],
            [-8, 2],
            [11, 2],
            [20, 11],
            [20, 17],
          );
          b("#a7e4ff", -19, 9, 39, 7, 3, navy, 1.8);
          l(snow, 2.3, [-12, 6], [-3, 6]);
          l(coral, 4, [11, -9], [19, -5]);
        });
        glint(-28, 9, 0.8 * beat(t, 0.84, 0.16));
      },
    ],
  },
  {
    id: "landscape",
    color: "#7fd9d9",
    duration: 2540,
    words: {
      es: [
        "paisaje",
        "paisajes",
        "panorama",
        "paisaje natural",
        "vista panorámica",
      ],
      ca: [
        "paisatge",
        "paisatges",
        "panorama",
        "paisatge natural",
        "vista panoràmica",
      ],
      en: ["landscape", "landscapes", "scenery", "panorama", "countryside"],
      ja: [
        "景色",
        "けしき",
        "風景",
        "ふうけい",
        "眺め",
        "ながめ",
        "絶景",
        "ぜっけい",
        "夜景",
        "やけい",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const { p, f, l, o, b, at, cloud } = draw(c);
        const paint = ease(t, 0.11, 0.73),
          finish = ease(t, 0.69, 0.93);
        ink({ rotate: -0.024 * sin(PI * paint) });
        at(-7, 0, 0, () => {
          for (const d of sides) l("#a75b35", 6, [d * 8, -19], [d * 22, 24]);
          b("#f6cc87", -32, -22, 64, 38, 3, bark, 2.8);
          b("#70ccf8", -28, -18, 56, 30, 1);
          cloud(-10 + 4 * t, -10, 0.59);
          o(sun, 15, -10, 5);
          f(
            "#5686ad",
            [-28, 2],
            [-12, -8],
            [6, 6],
            [17, -4],
            [28, 4],
            [28, 12],
            [-28, 12],
          );
          c.save();
          c.beginPath();
          c.rect(-28, -16, 56 * paint, 28);
          c.clip();
          f(mint, [-28, 3], [-18, 0, 5, 9, 28, 2], [28, 12], [-28, 12]);
          f(
            "#37ab72",
            [-28, 11],
            [-12, 11, -6, 0, 13, 3],
            [28, 7],
            [28, 12],
            [-28, 12],
          );
          c.restore();
          b("#f49c48", -36, 14, 72, 5, 2, bark, 2);
        });
        at(
          -34 + 56 * paint + 3 * finish,
          4 + 3 * sin(7 * paint) - 12 * finish,
          0.19 * sin(22 * t) - 0.09 * finish,
          () => {
            l(navy, 6, [8, -5], [24, -14]);
            l("#f15547", 3.1, [8, -5], [24, -14]);
            l("#fee4a8", 5, [7, -4], [12, -7]);
            p(
              "#26ac62",
              moss,
              1.9,
              [0, 2],
              [2, -5, 6, -7, 8, -4],
              [11, 2, 2, 3, 0, 2],
            );
          },
        );
      },

      ({ c, t, ink }) => {
        const { b, l, f, p, o, at, pine, cloud } = draw(c);
        const open = ease(t, 0.025, 0.35) - 0.48 * ease(t, 0.8, 0.99);
        ink({ scaleX: 1 + 0.022 * open });
        b("#956549", -47, -24, 94, 48, 7, bark, 2.5);
        b("#6ccaf5", -42, -20, 84, 40, 3);
        c.save();
        c.clip();
        o("#ffdf75", 20 - 8 * t, -9, 7);
        cloud(-20 - 10 * t, -10, 0.71);
        at(-19 * t, 0, 0, () => {
          f(
            "#7287bf",
            [-45, 4],
            [-14, -13],
            [13, 4],
            [27, -7],
            [48, 7],
            [70, 3],
            [70, 22],
            [-45, 22],
          );
          f(
            snow,
            [-23, -7],
            [-14, -13],
            [-4, -7],
            [-12, -8],
            [-15, -5],
            [-17, -8],
          );
        });
        f("#2fbd81", [-43, 4], [10, -4, 13, 17, 44, 5], [44, 23], [-43, 23]);
        f("#c3d957", [-44, 13], [-19, 22, 3, 2, 43, 9], [43, 23], [-44, 23]);
        for (let i = 0; i < 6; i++)
          pine(-28 + i * 29 - 98 * t, 20, i % 2 ? 0.9 : 1.19);
        for (const d of sides)
          at(
            0,
            0,
            0,
            () => {
              const h = 40 - 25 * open;
              p(
                "#df4962",
                berry,
                2.2,
                [43, -22],
                [43 - h, -22],
                [45 - h, 1, 35, 5],
                [32, 10, 26, 20],
                [43, 22],
              );
              l("#fa9396", 3, [43 - h * 0.6, -17], [43 - h * 0.5, -3, 36, 3]);
              l(sun, 3, [33, 5], [43, 7]);
            },
            d,
            1,
          );
        c.restore();
        l("#ffcf80", 2.2, [-40, 21], [40, 21]);
      },
    ],
  },
];

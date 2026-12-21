const { sin, cos, PI, abs } = Math;
const dark = "#2d244a",
  white = "#fff5dc",
  red = "#ff6264",
  gold = "#ffce57",
  mint = "#64e5b3",
  blue = "#5787db",
  sky = "#9cecff",
  rust = "#ae513d",
  plum = "#8752ad",
  pink = "#ff96bb",
  teal = "#237d8b";
const sides = [-1, 1];
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const pulse = (t, m, w) => ease(abs(t - m), w, 0);
function brush(c) {
  function path([x, y], ...segments) {
    c.beginPath();
    c.moveTo(x, y);
    for (const p of segments) {
      if (p.length === 2) c.lineTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
  }
  function p(color, ...args) {
    path(...args);
    c.fillStyle = color;
    c.fill();
  }
  function l(color, w, ...args) {
    path(...args);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  }
  function o(color, x, y, rx, ry = rx, r = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, r, 0, 2 * PI);
    c.fillStyle = color;
    c.fill();
  }
  function b(color, x, y, w, h, r = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
  }
  function g(x, y, r, draw, sx = 1, sy = sx, alpha = 1) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(sx, sy);
    c.globalAlpha *= alpha;
    draw();
    c.restore();
  }
  function gleam(x, y, size) {
    g(
      x,
      y,
      0,
      () =>
        p(
          white,
          [0, -10],
          [2, -2],
          [8, 0],
          [2, 2],
          [0, 10],
          [-2, 2],
          [-8, 0],
          [-2, -2],
        ),
      size / 10,
    );
  }
  function rays(x, y, amp, color = gold) {
    for (const i of [-1, 0, 1])
      l(color, 3, [x, y + i * 6], [x + amp * 10, y + i * (6 + amp * 6)]);
  }
  function face(x, y, s = 1, joy = 0) {
    g(
      x,
      y,
      0,
      () => {
        for (const side of sides) {
          o(dark, side * 7, -2, 2.2, 3);
          o("#ff8b8e", side * 10, 3, 3, 1.6);
        }
        p(
          dark,
          [-5, 2],
          [0, 5, 5, 2],
          [3, 7 + 5 * joy, -3, 7 + 5 * joy, -5, 2],
        );
      },
      s,
    );
  }
  function rows(color, x, y, width, n = 3, pitch = 6) {
    for (let i = 0; i < n; i++)
      l(
        color,
        2.8,
        [x, y + i * pitch],
        [x + width * (i === n - 1 ? 0.62 : 1), y + i * pitch],
      );
  }
  function bubble(x, y, w, h, color) {
    b(color, x - w / 2, y - h / 2, w, h, h * 0.39);
    p(
      color,
      [x - w * 0.29, y + h * 0.23],
      [x - w * 0.42, y + h * 0.8],
      [x, y + h * 0.35],
    );
  }
  function waves(x, y, t, color) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      g(
        x,
        y,
        0,
        () => l(color, 3, [6, -10], [16, 0, 6, 10]),
        0.5 + u * 1.4,
        0.5 + u * 1.4,
        sin(PI * u),
      );
    }
  }
  function note(x, y, size, color, r = 0) {
    g(
      x,
      y,
      r,
      () => {
        o(color, -3, 6, 6, 4, -0.4);
        l(color, 3, [1, 5], [1, -10], [8, -7]);
      },
      size,
    );
  }
  return { o, b, p, l, g, face, rows, bubble, rays, waves, gleam, note };
}

export default [
  {
    id: "name",
    color: "#97dbff",
    duration: 2270,
    words: {
      es: ["nombre", "nombres", "apellido", "apodo", "apellidos"],
      ca: ["nom", "noms", "cognom", "sobrenom", "malnom"],
      en: ["name", "names", "nickname", "surname"],
      ja: ["名前", "なまえ", "名字", "あだ名", "あだな", "苗字", "みょうじ"],
    },
    scenes: [
      function lanyard({ c, t, ink }) {
        const { g, l, o, b, rows } = brush(c),
          sway = 0.25 * sin(12 * t) * ease(t, 1, 0);
        ink({ rotate: -0.13 * sway });
        g(0, -25, sway, () => {
          l(blue, 6, [-15, 0], [0, 16], [15, 0]);
          b(teal, -29, 13, 58, 35, 6);
          b(white, -29, 11, 58, 34, 5);
          b(mint, -26, 15, 24, 26, 5);
          o(teal, -14, 24, 6);
          o(teal, -14, 36, 9, 5);
          b(gold, -5, 7, 10, 9);
          rows(blue, 3, 23, 20);
        });
      },
      function petTag({ c, t }) {
        const { g, l, b, o, gleam } = brush(c);
        const flip = 1 - 0.95 * pulse(t, 0.21, 0.12);
        l(red, 9, [-44, -21], [0, -9, 44, -21]);
        l(gold, 3, [-42, -24], [0, -12, 42, -24]);
        g(
          0,
          -16,
          0.19 * sin(14 * t),
          () => {
            o(gold, 0, 22, 20);
            o("#dc8042", 0, 22, 16);
            o(gold, 0, 27, 9, 6);
            for (const s of sides) {
              o(gold, 10 * s, 19, 3);
              o(gold, 4 * s, 14, 3, 4);
            }
            b(white, -3, -4, 6, 10);
            gleam(15, 12, 9 * pulse(t, 0.57, 0.23));
          },
          flip,
          1,
        );
      },
      function deskPlate({ c, t }) {
        const { p, b, g, l, rows, gleam } = brush(c),
          fit = ease(t, 0.08, 0.45);
        b(rust, -46, 14, 92, 9);
        b("#ed9661", -46, 13, 92, 4);
        g(
          0,
          13,
          0,
          () => {
            p(gold, [-37, 0], [-32, -31], [31, -31], [37, 0]);
            p(rust, [31, -31], [43, 0], [37, 0]);
            b("#454069", -29, -27, 56, 23);
            rows(white, -21, -19, 41, 2, 7);
            l("#ffed93", 2, [-29, -30], [10, -30]);
            gleam(-24 + 55 * ease(t, 0.36, 0.9), -21, 9 * pulse(t, 0.62, 0.23));
          },
          1,
          0.2 + 0.8 * fit + 0.08 * pulse(t, 0.46, 0.12),
        );
      },
      function autograph({ c, t, glass }) {
        const { l, g, p, b, o, gleam } = brush(c);
        const write = ease(t, 0.08, 0.68),
          lift = ease(t, 0.65, 0.83);
        const flourish = (u) => [
          -32 + 52 * u + 7 * sin(6 * PI * u),
          3 + 10 * cos(6 * PI * u) * (0.92 - 0.6 * u) - 3 * u,
        ];
        glass(-6, 2, 82, 43, 8, "#425a94");
        l("#c8e1ff91", 2, [-37, 15], [24, 15]);
        l(
          mint,
          3.3,
          ...Array.from({ length: 51 }, (_, i) => flourish((i * write) / 50)),
        );
        const [x, y] = flourish(write);
        g(x + 6 * lift, y - 4 * lift, 0.79 + 0.14 * sin(t * 17), () => {
          p(gold, [-5, -11], [0, 0], [5, -11]);
          b(dark, -5, -27, 10, 17);
          b(blue, -4, -26, 6, 15);
          b(gold, -6, -26, 12, 4);
          l(white, 2, [-2, -20], [-2, -14]);
          o(gold, 0, -10, 5, 2);
        });
        gleam(19, 4, 7 * pulse(t, 0.74, 0.18));
      },
      function passport({ c, t }) {
        const { g, o, l, b, rows } = brush(c),
          open = ease(t, 0.09, 0.41) - ease(t, 0.77, 1);
        g(0, 0, -0.08, () => {
          b("#4668a8", -3, -24, 40, 48, 5);
          b(white, 0, -21, 34, 42);
          rows(teal, 6, -13, 21, 4);
          g(
            20,
            10,
            -0.2,
            () => {
              o(red, 0, 0, 7);
              o(white, 0, 0, 4);
            },
            ease(t, 0.4, 0.51),
          );
          g(
            0,
            0,
            0,
            () => {
              b(blue, -36, -24, 36, 48, 4);
              b(sky, -30, -17, 23, 22);
              o(teal, -18, -10, 5);
              o(teal, -18, 1, 9, 4);
              rows(gold, -29, 11, 21, 2);
            },
            2 * open - 1,
            1,
          );
        });
      },
    ],
  },
  {
    id: "words",
    color: "#f9c178",
    duration: 2180,
    words: {
      es: ["palabra", "palabras"],
      ca: ["paraula", "paraules", "mots", "mot"],
      en: ["word", "words"],
      ja: ["言葉", "ことば", "言の葉", "ことのは", "単語", "一言", "ひとこと"],
    },
    scenes: [
      function wordRack({ c, t, ink }) {
        const { b, o, l, g, gleam } = brush(c);
        const land = ease(t, 0.36, 0.48);
        ink({ scaleX: 0.94 + 0.06 * land, y: -0.04 * pulse(t, 0.46, 0.13) });
        b("#ab5942", -54, 15, 108, 13, 5);
        b("#ef9953", -54, 13, 108, 9, 4);
        for (let i = 0; i < 3; i++) {
          const j = i - 1,
            u = ease(t, 0.015 + i * 0.115, 0.2 + i * 0.115);
          const hop = pulse(t, 0.12 + i * 0.115, 0.12),
            pop = pulse(t, 0.52 + i * 0.09, 0.1);
          const x = j * (32 + 10 * (1 - u)),
            y = 1 - 12 * hop - 6 * pop;
          g(x, y, (i === 1 ? 0.23 : -0.23) * (1 - u) + 0.055 * pop, () => {
            b("#bb6b42", -15, -15, 30, 35, 5);
            b(["#ffd470", "#fff1c8", "#ffbd69"][i], -15, -16, 30, 32, 5);
            l(white, 2, [-11, -10], [-11, -13, -8, -13], [3, -13]);
            if (i === 0)
              l(
                dark,
                5,
                [7, -7],
                [1, -13, -10, -9, -7, -3],
                [-5, 1, 7, -1, 7, 5],
                [7, 11, -4, 12, -8, 7],
              );
            if (i === 1) {
              o(dark, 0, 0, 10.5, 12);
              o("#fff1c8", 0, 0, 5.6, 7.3);
            }
            if (i === 2) l(dark, 5, [-6, -9], [-6, 9], [8, 9]);
          });
        }
        b("#894339", -54, 16, 108, 6, 3);
        b("#ffbc6c", -53, 15, 106, 5, 2);
        gleam(53, -17, 8 * pulse(t, 0.48, 0.16));
        gleam(-52, -13, 6 * pulse(t, 0.77, 0.15));
      },
      function thoughtCloud({ c, t }) {
        const { o, g, rows } = brush(c);
        for (let i = 0; i < 2; i++)
          o(sky, -33 + 10 * i, 22 - 8 * i, 4 + i + sin(12 * t - i));
        g(
          4,
          -5,
          0.045 * sin(14 * t),
          () => {
            for (const i of [-1, 0, 1])
              o(i === 0 ? white : sky, i * 20, 1, 19, 16 + 2 * sin(10 * t + i));
            o(white, 0, 0, 31, 20);
            rows(plum, -18, -7, 36 * ease(t, 0.04, 0.42), 3, 7);
          },
          0.6 + 0.4 * ease(t, 0, 0.3),
        );
      },
      function wordStamp({ c, t, ink }) {
        const { b, l, g, o, p, gleam } = brush(c);
        const down = ease(t, 0.09, 0.28),
          up = ease(t, 0.3, 0.47);
        const contact = pulse(t, 0.285, 0.065),
          slide = ease(t, 0.6, 0.91);
        ink({ scaleY: 1 - 0.12 * contact, y: 0.055 * contact });
        g(-3 + 11 * slide, 11 - 4 * slide, -0.045 + 0.105 * slide, () => {
          b("#daa265", -50, -15, 100, 34, 4);
          b(white, -50, -17, 100, 33, 4);
          if (t >= 0.275) {
            const dye = "#cd3151";
            l(
              dye,
              4.8,
              [-25, -6],
              [-31, -13, -41, -8, -41, 0],
              [-41, 9, -32, 12, -25, 7],
              [-25, 1],
              [-32, 1],
            );
            l(dye, 4.8, [-18, 9], [-11, -9], [-9, -9], [-2, 9]);
            l(dye, 4, [-15, 4], [-5, 4]);
            l(dye, 4.8, [2, -9], [18, -9]);
            l(dye, 4.8, [10, -8], [10, 9]);
            o(dye, 32, 0, 10, 12);
            o(white, 32, 0, 5, 7);
          }
        });
        const lift = 1 - down + up;
        g(
          -3 - 14 * (1 - down) - 10 * slide,
          19 - 25 * lift - 2.5 * slide + 0.8 * sin(t * 21) * up,
          -0.045 - 0.08 * lift - 0.02 * slide,
          () => {
            p(
              rust,
              [-12, -8],
              [-5, -10, -6, -14, -10, -16],
              [10, -16],
              [6, -14, 5, -10, 12, -8],
            );
            o("#e68848", 0, -16, 13, 7);
            l("#ffce7f", 2.5, [-8, -18], [-5, -21, 2, -20]);
            b("#aa543d", -42, -10, 84, 12, 4);
            b("#ed9650", -42, -10, 84, 6, 3);
            b("#9e2447", -39, -1, 78, 5, 2);
          },
          1,
          0.94 - 0.16 * contact,
        );
        for (const s of sides) {
          const burst = pulse(t, 0.3, 0.095);
          if (burst > 0)
            l(gold, 3, [s * 48, 3], [s * (48 + 10 * burst), 3 - 9 * burst]);
        }
        gleam(49, 0, 8 * pulse(t, 0.54, 0.13));
        gleam(-38, -1, 6 * pulse(t, 0.79, 0.13));
      },
      function underline({ c, t, ink }) {
        const { b, l, o, p, g } = brush(c);
        const mark = ease(t, 0.14, 0.56),
          raise = ease(t, 0.56, 0.79);
        ink({ y: -0.04 * pulse(t, 0.58, 0.18) });
        g(-5, 1, -0.08, () => {
          b(blue, -42, -23, 85, 49, 5);
          b(white, -42, -26, 85, 49, 5);
          for (const y of [-17, -9, 14]) {
            l(plum, 3, [-33, y], [-20, y]);
            l(plum, 3, [-13, y], [8, y]);
            l(plum, 3, [15, y], [32, y]);
          }
          l("#ffd95a", 11, [-21, 2], [-21 + 41 * mark, 2]);
          l(dark, 4, [-34, 2], [-30, 2]);
          l(dark, 4, [27, 2], [33, 2]);
          l(dark, 5, [-19, 2], [15, 2]);
          g(
            -21 + 41 * mark + 11 * raise,
            2 - 8 * raise,
            0.8 + 0.26 * raise,
            () => {
              p(rust, [-4, -4], [0, 2], [5, -3], [5, -7], [-4, -7]);
              b("#ff9b38", -6, -28, 12, 23);
              b(gold, -5, -26, 5, 17);
              b("#f65c68", -6, -33, 12, 8);
              l(dark, 2, [-5, -7], [5, -7]);
            },
          );
        });
      },
      function dictionary({ c, t, ink }) {
        const { b, l, o, rows, g } = brush(c);
        const find = ease(t, 0.1, 0.43),
          skip = ease(t, 0.66, 0.9);
        const x = -22 + 28 * find + 17 * skip,
          y = -11 + 10 * find + 7 * skip;
        ink({ scale: 1 + 0.06 * pulse(t, 0.5, 0.18) });
        g(-7, 0, -0.09, () => {
          b(rust, -31, -25, 60, 54, 5);
          b(gold, -31, -26, 60, 52, 4);
          b(white, -25, -23, 51, 46, 3);
          rows("#6c6987", -19, -15, 38, 6, 6);
          for (let j = 0; j < 3; j++)
            b([red, blue, mint][j], 25, -18 + 12 * j, 7, 9, 1);
        });
        g(x, y, 0, () => {
          l(teal, 10, [10, 9], [26, 19]);
          l(mint, 4, [12, 8], [25, 17]);
          o(dark, 0, 0, 19);
          o(sky, 0, 0, 16);
          b(gold, -13, -5, 26, 11, 3);
          l(dark, 4, [-9, 0], [9, 0]);
          l(white, 2.5, [-10, -9], [-6, -13, -1, -13]);
        });
      },
    ],
  },

  {
    id: "tell",
    color: "#ff9966",
    duration: 2280,
    words: {
      es: [
        "decir",
        "dime",
        "dice",
        "dices",
        "digo",
        "dijiste",
        "decirte",
        "decirme",
        "dímelo",
        "dije",
        "dijo",
        "decías",
        "cuéntame",
      ],
      ca: [
        "dir",
        "digues",
        "dius",
        "dic",
        "va dir",
        "dir-te",
        "digues-me",
        "digues-m’ho",
        "diu",
        "deies",
      ],
      en: ["tell", "tells", "told", "say", "says", "said", "telling", "saying"],
      ja: [
        "言う",
        "いう",
        "言って",
        "言った",
        "言える",
        "いえる",
        "伝えて",
        "伝える",
        "つたえる",
        "言えない",
        "言いたい",
        "いいたい",
        "つたえて",
        "伝えたい",
        "つたえたい",
      ],
    },
    scenes: [
      function narrator({ c, t, fran }) {
        const { g, bubble, o } = brush(c);
        fran(-21, 2, 1, 0.13 * sin(9 * t), "sing");
        g(
          22,
          -7,
          -0.09,
          () => {
            bubble(0, 0, 48, 28, white);
            for (let i = -1; i <= 1; i++)
              o(plum, i * 10, -3 * sin(18 * t - i), 3.5);
          },
          ease(t, 0.03, 0.3),
        );
      },
      function parrot({ c, t }) {
        const { g, l, o, p, waves } = brush(c);
        l(rust, 6, [-38, 16], [18, 16]);
        g(-9, 14, 0.14 * sin(16 * t), () => {
          p(
            mint,
            [-29, 10],
            [-16, -2, -16, -26],
            [2, -26],
            [7, 7, -13, 6, -29, 10],
          );
          o(blue, -11, -12, 12, 6, -0.65);
          o(red, 0, -25, 15);
          o(white, 5, -26, 8);
          o(dark, 6, -27, 4);
          p(gold, [12, -28], [29, -28, 24, -12], [10, -20]);
          o("#ff923d", 16, -16 + 4 * sin(16 * t), 6, 3);
        });
        waves(17, -6, t, gold);
      },
      function puppet({ c, t }) {
        const { g, p, o, l, b } = brush(c),
          gap = 6 * sin(16 * t) ** 2;
        g(-6, 1, 0.09 * cos(11 * t), () => {
          p(blue, [-21, 25], [-16, -8], [2, -7], [8, 25]);
          for (const i of [-1, 0, 1])
            l(sky, 4, [-15, 13 + i * 8], [4, 13 + i * 8]);
          o(red, 8, -4, 17, 8 + gap);
          o(pink, 13, -1, 10, 3);
          o(mint, 4, -10 - gap, 25, 8);
          o(mint, 7, 3 + gap, 21, 5);
          for (const s of sides) {
            o(white, -5 + s * 7, -19, 7);
            o(dark, -3 + s * 7, -19, 3);
          }
        });
      },
      function campfireTale({ c, t }) {
        const { l, o, p, g, gleam } = brush(c);
        const tell = ease(t, 0.08, 0.46) - ease(t, 0.71, 0.98),
          flicker = sin(28 * t);
        for (const s of sides) {
          l(rust, 6, [-15 * s, 23], [15 * s, 18]);
          o(gold, s * 14, 23, 2);
          g(s * 34, 7, -s * 0.13 * tell, () => {
            o(s > 0 ? blue : plum, 0, 11, 14, 9);
            o(s < 0 ? "#ffbe86" : "#db805b", 0, -1, 12, 12);
            p(
              dark,
              [-13, -1],
              [-15, -20, 13, -20, 12, -2],
              [5, -9, -2, -6],
              [-8, -9, -13, -1],
            );
            for (const j of sides) o(dark, j * 5 - s * 3, -1, 1.9, 2.4);
            o(dark, -3 * s, 4, 2 + tell, 1.3 + tell * 1.5);
          });
        }
        p(
          red,
          [-11, 17],
          [-16, 9, -8, 6, -9, 0],
          [-3, 6],
          [2 + 3 * flicker, -9],
          [4, 3, 12, 6, 10, 16],
          [4, 22, -6, 21, -11, 17],
        );
        p(gold, [-6, 18], [-5, 10, 2, 4 + 3 * flicker], [8, 14, 6, 20, -6, 18]);
        g(
          -3,
          -14,
          0.1 * flicker,
          () => {
            p(
              white,
              [-16, 3],
              [-24, -14, 16, -17, 17, -2],
              [20, 7, 11, 10, 3, 8],
              [-7, 13],
              [-5, 8],
              [-12, 8, -16, 3],
            );
            for (const j of [-1, 0, 1])
              o(plum, 7 * j, -1 + 2 * sin(18 * t + j), 2.4);
          },
          tell,
        );
        gleam(21, -13, 7 * tell);
      },
      function reveal({ c, t }) {
        const { g, l, p, b, rows, o } = brush(c);
        const crack = pulse(t, 0.24, 0.125),
          unroll = ease(t, 0.2, 0.57) - 0.75 * ease(t, 0.78, 0.98);
        g(-2 - 8 * unroll, 2 + 3 * crack, -0.14 + 0.16 * crack, () => {
          b(white, 0, -7, 14 + 39 * unroll, 17);
          rows(rust, 14, -2, 32 * unroll, 2);
          p(
            "#cf682f",
            [-41, 15],
            [-44, -22, -12, -35, 5, -7],
            [22, 11, 0, 24],
            [-14, 7],
            [-36, 24],
          );
          p(
            gold,
            [-41, 14],
            [-41, -20, -12, -35, -2, -10],
            [-32, -25, -14, 6],
            [-36, 21],
          );
          l("#ffa844", 5, [-15, 4], [-12, -17, 6, 12]);
          l("#ffde85", 2.8, [-34, -5], [-29, -13, -24, -12]);
        });
        const crumbs = ease(t, 0.18, 0.63);
        for (let i = 0; i < 4; i++)
          o(
            gold,
            -6 + crumbs * (8 + 7 * i),
            4 + (i % 2 ? 1 : -1) * (11 + 3 * i) * sin(PI * crumbs),
            2.8 * sin(PI * crumbs),
          );
      },
    ],
  },
  {
    id: "talk",
    color: "#7eeadd",
    duration: 2200,
    words: {
      es: [
        "hablar",
        "hablo",
        "hablas",
        "hablamos",
        "háblame",
        "conversación",
        "habla",
        "hablando",
        "hablarte",
      ],
      ca: [
        "parlar",
        "parlo",
        "parles",
        "parlem",
        "parla’m",
        "conversa",
        "parla",
        "parlant",
        "parlar-te",
      ],
      en: [
        "talk",
        "talking",
        "talked",
        "speak",
        "speaking",
        "conversation",
        "talks",
        "speaks",
        "spoke",
      ],
      ja: [
        "話す",
        "はなす",
        "話して",
        "話そう",
        "会話",
        "かいわ",
        "話した",
        "話したい",
        "はなしたい",
        "はなそう",
      ],
    },
    scenes: [
      function walkieTalkies({ c, t }) {
        const { g, b, l, o } = brush(c),
          turn = sin(11 * t);
        for (const s of sides) {
          const keyed = 0.5 + 0.5 * s * turn;
          g(
            s * 30,
            6 - 4 * keyed,
            s * (0.12 + 0.13 * keyed),
            () => {
              l(dark, 6, [-7, -14], [-7, -29]);
              l(sky, 2.6, [-7, -16], [-7, -28]);
              b(dark, -15, -16, 30, 39, 5);
              b(s < 0 ? blue : red, -14, -16, 28, 35, 5);
              b(dark, -10, -11, 20, 10, 2);
              o(mint, -6, -6, 1.8 + 1.3 * keyed);
              l(white, 2, [0, -6], [6, -6]);
              for (let i = 0; i < 3; i++)
                l(dark, 2.3, [-8, 4 + i * 4], [8, 4 + i * 4]);
              b(gold, 12, -2 + keyed, 5, 10, 2);
            },
            s,
            0.95,
          );
        }
        for (let i = -2; i <= 2; i++) {
          const h = 2 + (8 - abs(i) * 2) * (0.5 + 0.5 * sin(24 * t - i));
          l(i ? mint : gold, 2.9, [i * 4, -h], [i * 4, h]);
        }
      },
      function exchange({ c, t, glass }) {
        const { o, p } = brush(c);
        for (const s of sides) {
          const y = 11 * s - 2 * sin(11 * t + s);
          const color = s < 0 ? blue : teal;
          p(color, [24 * s, y], [39 * s, y + 9 * s], [43 * s, y + 15 * s]);
          glass(17 * s, y, 54, 24, 10, color);
          for (let i = -1; i <= 1; i++)
            o(
              white,
              17 * s + i * 11,
              y - 3 * ease(sin(18 * t - i) * s, 0, 1),
              3,
            );
        }
      },
      function croak({ c, t }) {
        const { o, g, p } = brush(c);
        for (const s of sides)
          g(
            25 * s,
            3,
            0,
            () => {
              const puff = 4 + 4 * sin(13 * t) * s;
              o(teal, 0, 18, 25, 5);
              o(mint, 0, 5, 17, 13);
              o("#fff4a3", -8, 8, 7 + puff, 5 + 0.87 * puff);
              g(0, -0.96 * puff, 0.013 * puff, () => {
                o("#85d655", -4, -4, 19, 10);
                for (const i of sides) {
                  o(white, -6 + i * 8, -12, 7);
                  o(dark, -8 + i * 8, -12, 3);
                }
                p(dark, [-20, -2], [-14, 1, 1, -1], [-9, 2 + puff, -20, -2]);
              });
            },
            s,
            1,
          );
      },
      function coffeeChat({ c, t }) {
        const { g, o, b, face, bubble } = brush(c);
        for (const s of sides) {
          const speak = 0.5 + 0.5 * s * sin(t * 12);
          g(
            22 * s,
            13 - 3 * speak,
            0.14 * s * speak,
            () => {
              const color = s < 0 ? pink : gold;
              o(color, 17 * s, 1, 10);
              o(dark, 17 * s, 1, 5);
              b(color, -16, -12, 32, 29, 11);
              o(white, 0, -11, 16, 5);
              o(rust, 0, -11, 13, 3);
              face(0, 2, 0.89, speak);
            },
            0.91,
          );
          g(
            18 * s,
            -16 - 2 * speak,
            -0.06 * s,
            () => {
              bubble(0, 0, 34, 18, s < 0 ? white : sky);
              for (let j = -1; j <= 1; j++)
                o(dark, j * 8, -2 * sin(t * 18 + j), 2.6);
            },
            s * (0.58 + 0.42 * speak),
            0.58 + 0.42 * speak,
            0.42 + 0.58 * speak,
          );
        }
      },
    ],
  },
  {
    id: "answer",
    color: "#6fef9a",
    duration: 2050,
    words: {
      es: [
        "respuesta",
        "respuestas",
        "responde",
        "contesta",
        "responder",
        "respóndeme",
        "respondes",
        "contéstame",
      ],
      ca: [
        "resposta",
        "respostes",
        "respon",
        "respon-me",
        "respondre",
        "contesta",
        "respons",
        "contestar",
        "contesta’m",
      ],
      en: [
        "answer",
        "answers",
        "answered",
        "reply",
        "response",
        "answering",
        "replied",
        "respond",
      ],
      ja: [
        "答え",
        "こたえ",
        "答えて",
        "答える",
        "返事",
        "へんじ",
        "こたえて",
        "こたえる",
      ],
    },
    scenes: [
      function pickup({ c, t, ink }) {
        const { b, g, o, l, p } = brush(c),
          ring = pulse(t, 0.16, 0.17),
          wake = ease(t, 0.12, 0.24);
        const lift = ease(t, 0.23, 0.47),
          speak = ease(t, 0.43, 0.51);
        const reply = pulse(t, 0.54, 0.105) + pulse(t, 0.74, 0.115);
        ink({ x: 0.03 * ring * sin(t * 52), y: -0.046 * reply });
        const bob = reply * 2.3,
          skin = "#ffbe91",
          hair = "#684370";
        g(36 - 10 * (wake - lift), -1 - bob, 0.18 - 0.31 * wake, () => {
          b(teal, -17, 11, 34, 17, 7);
          b(mint, -13, 12, 26, 6, 3);
          o(hair, 0, -4, 21, 20);
          o(skin, -1, -2, 18, 18);
          o(skin, 16, 1, 4, 5);
          p(
            hair,
            [-20, -10],
            [-14, -28, 14, -26, 18, -10],
            [17, 3],
            [9, -6],
            [8, -13],
            [0, -5, -20, -10],
          );
          l("#b783b2", 2.6, [-13, -17], [-8, -21, -1, -20]);
          for (const j of sides) {
            const x = -3 + 7 * j;
            if (wake < 0.3) l(dark, 2.8, [x - 3, -1], [x, 2, x + 3, -1]);
            else o(dark, x, -1, 2.6, 2 + 2 * wake);
          }
          o("#f68a83", 9, 4, 4, 2.6);
          o(
            dark,
            -5,
            7,
            2.4 + 2 * speak,
            1.5 + 1.6 * (1 - speak) + 3.2 * reply,
          );
          if (reply > 0.5) o(pink, -5, 9, 2, 1);
        });
        const x = -37 + 51 * lift + ring * 2 * sin(t * 57),
          y = -4 - 6 * sin(lift * PI) - bob;
        const r = -1.55 * lift + 0.1 * ring * sin(t * 56);
        const endX = x - 16 * cos(r) - 2 * sin(r),
          endY = y - 16 * sin(r) + 2 * cos(r);
        l(
          "#ff9c8c",
          2.8,
          [-14, 21],
          [-11, 27, -7, 24, -7, 20],
          [-8, 14, -15, 19, -11, 23],
          [-5, 30, endX - 12, endY + 8, endX, endY],
        );
        p("#b42e58", [-60, 24], [-53, 3], [-21, 3], [-13, 24]);
        b(red, -59, 14, 45, 12, 4);
        b("#f88476", -54, 1, 34, 7, 3);
        o(white, -37, 14, 11);
        o(red, -37, 14, 5);
        for (let j = 0; j < 8; j++)
          o(dark, -37 + 8 * cos((j * PI) / 4), 14 + 8 * sin((j * PI) / 4), 1.8);
        if (ring > 0.05)
          for (const s of sides)
            g(
              -37 + 12 * s,
              -16,
              0,
              () => {
                l(gold, 3, [-3, 0], [-9, -6, -1, -10]);
                l(gold, 3, [-10, 0], [-17, -8, -7, -13]);
              },
              -s * ring,
              ring,
            );
        const reach = ease(t, 0.105, 0.224);
        const gripX =
          23 + (x + 8 * (1 - lift) * cos(r) + 7 * sin(r) - 23) * reach;
        const gripY = 19 + (y - 7 * cos(r) - 19) * reach;
        if (reach > 0.01) {
          const elbowX = (gripX + 22) / 2 - 5 * lift,
            elbowY = 20 + 2 * lift;
          l(teal, 9, [25, 19], [elbowX, elbowY, gripX, gripY]);
          l(mint, 2.3, [25, 21], [elbowX, elbowY + 3, gripX, gripY + 2]);
        }
        g(x, y, r, () => {
          l(red, 8, [-17, 1], [-14, -11, 14, -11, 17, 1]);
          for (const s of sides) b(red, 17 * s - 6, -4, 12, 10, 3);
          l("#ffd8ae", 2.4, [-10, -8], [-4, -10, 7, -10, 11, -8]);
        });
        if (reach > 0.01)
          g(
            gripX,
            gripY,
            r,
            () => {
              b(skin, -6, -6, 12, 11, 4);
              l("#df795f", 1.6, [-2, -4], [-2, 0]);
              l("#df795f", 1.6, [2, -4], [2, 0]);
            },
            reach,
          );
        if (reply > 0.05)
          for (const j of [-1, 0, 1])
            l(
              gold,
              3,
              [4, 6 + j * 5],
              [4 - 10 * reply, 6 + j * (5 + 5 * reply)],
            );
      },
      function volunteer({ c, t, ink }) {
        const { b, l, g, o, face, bubble } = brush(c);
        const reach = ease(t, 0.06, 0.34) - ease(t, 0.77, 0.97),
          nod = pulse(t, 0.66, 0.13);
        ink({ y: -0.042 * reach });
        g(-13, 3 - 4 * reach + 3 * nod, -0.08 * reach, () => {
          for (const s of sides) o("#66394a", s * 15, -4, 8, 14, -s * 0.35);
          b(blue, -15, 7, 30, 16, 6);
          o("#683945", 0, -4, 17, 18);
          o("#ffbf89", 0, -2, 15, 14);
          face(0, -2, 1.04, reach);
          l("#683945", 6, [-14, -6], [-3, -9, 2, -16], [6, -10, 14, -7]);
          l(blue, 8, [-12, 12], [-25, 9], [-27, 12 - 24 * reach]);
          g(-27, 10 - 24 * reach, -0.18, () => {
            o("#ffc392", 0, 0, 6, 7);
            for (const j of [-1, 0, 1])
              l("#ffc392", 3.4, [j * 3, -2], [j * 4, -10 + 2 * abs(j)]);
          });
        });
        b(rust, -44, 20, 71, 7, 2);
        b(gold, -45, 17, 73, 5, 2);
        g(
          28,
          -9,
          -0.08,
          () => {
            bubble(0, 0, 40, 30, white);
            l(teal, 5, [-10, -1], [-3, 6], [10, -8]);
          },
          ease(t, 0.28, 0.49) + 0.09 * pulse(t, 0.52, 0.09),
        );
      },
      function returnSlip({ c, t }) {
        const { g, b, l, p, rows } = brush(c),
          sweep = ease(t, 0.29, 0.8);
        const note = ease(t, 0.05, 0.29) - ease(t, 0.37, 0.58);
        g(15 - 35 * sweep, 5 + 5 * note, -0.09 - 0.11 * sin(PI * sweep), () => {
          b("#ef8676", -24, -16, 48, 34, 4);
          b(white, -19, -12 - 16 * note, 38, 24);
          rows(rust, -13, -8 - 16 * note, 22, 2);
          p(pink, [-24, -15], [0, 4], [24, -15], [24, 17], [-24, 17]);
          if (t > 0.37)
            p(white, [-24, -16], [0, -15 + 18 * (1 - note)], [24, -16]);
        });
        g(
          10 - 20 * sweep,
          -1,
          -0.12 * sin(PI * sweep),
          () => {
            l(mint, 6, [29, 12], [32, -13, 11, -20, -14, -17]);
            p(mint, [-24, -16], [-10, -27], [-9, -7]);
          },
          ease(t, 0.26, 0.48),
        );
      },
    ],
  },
  {
    id: "question",
    color: "#e6abff",
    duration: 2090,
    words: {
      es: [
        "pregunta",
        "preguntas",
        "preguntar",
        "pregunto",
        "pregunté",
        "pregúntame",
        "me pregunto",
      ],
      ca: [
        "pregunta",
        "preguntes",
        "preguntar",
        "pregunto",
        "preguntem",
        "pregunta’m",
        "em pregunto",
      ],
      en: ["question", "questions", "ask", "asking", "asked", "asks"],
      ja: [
        "質問",
        "しつもん",
        "疑問",
        "ぎもん",
        "尋ねる",
        "たずねる",
        "問い",
        "問いかける",
        "問う",
      ],
    },
    scenes: [
      function puzzleBox({ c, t }) {
        const { g, l, b, gleam, o } = brush(c),
          pop = ease(t, 0.12, 0.38) - ease(t, 0.62, 0.93);
        const gaze = 3 * sin(14 * t),
          blink = 1 - 0.85 * pulse(t, 0.54, 0.07);
        b(plum, -24, 2, 48, 23, 4);
        c.save();
        c.beginPath();
        c.rect(-23, -18, 46, 22);
        c.clip();
        b(dark, -23, 4 - 16 * pop, 46, 13 + 16 * pop, 6);
        for (const s of sides) {
          o(white, 10 * s, 11 - 14 * pop, 6, 7 * blink);
          o(dark, 10 * s + gaze, 10 - 14 * pop, 3, 4 * blink);
        }
        c.restore();
        b("#9265d0", -24, 3, 48, 20, 3);
        b(gold, -5, 3, 10, 8, 2);
        g(-25, 2 - 11 * pop, -0.19 * pop, () => {
          b("#bc8ff7", 0, -9, 51, 10);
          b(white, 6, -6, 10, 3);
        });
        g(
          40,
          -5 - 4 * pop,
          0.18 + 0.13 * sin(t * 10),
          () => {
            l(
              gold,
              6,
              [-9, -8],
              [-7, -21, 11, -18, 10, -8],
              [10, -1, 1, -3, 1, 6],
            );
            o(gold, 1, 15, 3.6);
          },
          0.58 + 0.42 * pop,
        );
        gleam(-36, -10, 7 * pulse(t, 0.41, 0.17));
      },
      function interview({ c, t, ink }) {
        const { l, o, g, b, bubble } = brush(c);
        const ask = ease(t, 0.08, 0.33),
          pass = ease(t, 0.39, 0.73);
        ink({ y: -0.035 * ask, rotate: 0.024 * pass });
        for (const s of sides)
          g(s * 38, 5 + 2 * sin(t * 13 + s), s * (0.08 + 0.12 * pass), () => {
            const reporter = s < 0,
              skin = reporter ? "#ffc897" : "#dc875d";
            b(reporter ? blue : teal, -14, 7, 28, 15, 6);
            if (reporter) o("#78405a", -12, -10, 10, 12, -0.4);
            o(reporter ? "#78405a" : dark, 0, -5, 17, 18);
            o(skin, -2 * s, -2, 15, 14);
            o(skin, -16 * s, -1, 3, 3);
            o(dark, -9 * s, -5, 2.3, 3);
            o(pink, -4 * s, 1, 4, 2.2);
            const speaking = reporter ? 1 - pass : pass;
            o(dark, -11 * s, 5, 3, 1 + speaking * (1 + 2.7 * sin(17 * t) ** 2));
          });
        g(0, 21, -0.68 + 1.36 * pass, () => {
          l("#8597ad", 7, [0, 2], [0, -17]);
          o(blue, 0, -20, 8);
          o(sky, 0, -22, 7, 6);
          l(teal, 2, [-6, -20], [6, -20]);
          b(red, -6, -14, 12, 7, 1);
        });
        l(blue, 8, [-28, 18], [-15, 23], [0, 19]);
        o("#ffc897", 0, 19, 7, 6);
        g(
          0,
          -16,
          -0.05,
          () => {
            bubble(0, 0, 35, 29, white);
            l(
              plum,
              4.5,
              [-6, -6],
              [-6, -13, 7, -13, 6, -6],
              [6, -2, 0, -3, 0, 3],
            );
            o(plum, 0, 9, 2.5);
          },
          0.3 + 0.7 * ask - 0.4 * ease(t, 0.78, 0.99),
        );
      },
    ],
  },

  {
    id: "call",
    color: "#5fe4bf",
    duration: 2110,
    words: {
      es: [
        "llamar",
        "llámame",
        "llamas por teléfono",
        "llamada",
        "llamaste",
        "llamando",
        "llamé",
        "llamarte",
        "te llamo",
        "me llamas",
        "me llama",
      ],
      ca: [
        "trucar",
        "truca’m",
        "truques",
        "trucada",
        "truco",
        "truca",
        "trucant",
      ],
      en: ["call", "calling", "calls", "called", "call me"],
      ja: [
        "呼ぶ",
        "よぶ",
        "呼んで",
        "電話して",
        "でんわして",
        "呼んだ",
        "電話する",
        "でんわする",
      ],
    },
    scenes: [
      function handset({ c, t, ink }) {
        const { g, b, l, waves } = brush(c),
          ring = sin(37 * t) * pulse(t, 0.43, 0.39);
        ink({ x: 0.035 * ring });
        g(-7, 0, -0.68 + 0.13 * ring, () => {
          l(teal, 16, [-24, -2], [0, -17, 24, -2]);
          l(mint, 12, [-24, -4], [0, -17, 24, -4]);
          for (const s of sides) b(mint, s * 24 - 10, -7, 20, 16, 5);
          l(white, 2, [-12, -11], [-3, -15, 3, -14]);
        });
        waves(17, -6, t, sky);
      },
      function serviceBell({ c, t }) {
        const { o, b, g, l } = brush(c),
          hit = pulse(t, 0.32, 0.09) + pulse(t, 0.67, 0.09);
        b(rust, -34, 14, 68, 9, 4);
        b(gold, -31, 11, 62, 5);
        b("#cc924c", -3, -21 + 8 * hit, 6, 17);
        b(white, -9, -24 + 8 * hit, 18, 6);
        g(
          0,
          10,
          0.06 * sin(39 * t),
          () => {
            c.beginPath();
            c.rect(-29, -26, 58, 30);
            c.clip();
            o("#efad3d", 0, 1, 26, 23);
            o("#ffdf72", -4, -3, 21, 18);
            l(white, 4, [-17, -10], [-13, -17, -6, -17]);
          },
          1 + 0.13 * hit,
          0.89 - 0.13 * hit,
        );
        b(rust, -31, 14, 62, 11, 3);
        for (const s of sides)
          l(gold, 3, [31 * s, -6], [(38 + 9 * hit) * s, -13 - 6 * hit]);
      },
      function callOut({ c, t }) {
        const { o, l, g, p, waves } = brush(c);
        const call = pulse(t, 0.33, 0.21) + pulse(t, 0.66, 0.2);
        const skin = "#ffb87c";
        g(-16 + 5 * call, 1, -0.1 * call, () => {
          p(blue, [-20, 24], [-21, 1, 16, 1, 16, 24]);
          o(skin, 1, -5, 16, 17);
          p(
            "#844039",
            [-13, 2],
            [-25, -21, -8, -28, 14, -23],
            [19, -26, 18, -11, 6, -13],
            [-5, -11, -7, -5],
            [-11, 1],
          );
          l("#c56b43", 2.8, [-15, -15], [-12, -20, -5, -20]);
          o(skin, -13, -2, 5);
          o(dark, 9, -7, 2.8, 3.5);
          o(white, 9, -8, 1);
          o("#fb7958", 3, -1, 4, 2);
          o(dark, 13, 1, 3.4, 1.6 + 3.2 * call);
          l(mint, 10, [-7, 14], [2, 21], [13, 13 - 4 * call]);
          g(14, 12 - 5 * call, -0.36, () => {
            o(skin, 0, 0, 6, 6);
            for (let j = 0; j < 3; j++)
              l(skin, 3.4, [0, j * 2 - 3], [9 + j, -6 + 3 * j]);
            l("#b55838", 1.8, [1, -1], [8, -3]);
          });
        });
        waves(15, -5, t, gold);
      },
    ],
  },
  {
    id: "hear",
    color: "#afd1ff",
    duration: 2130,
    words: {
      es: [
        "oír",
        "oigo",
        "oyes",
        "oye",
        "oímos",
        "oíste",
        "oyendo",
        "oí",
        "he oído",
        "has oído",
      ],
      ca: [
        "hi sento",
        "hi sents",
        "sentir la veu",
        "em sents",
        "et sento",
        "sento la veu",
      ],
      en: ["hear", "hears", "heard", "hearing"],
      ja: [
        "聞こえる",
        "きこえる",
        "聞こえた",
        "きこえた",
        "聞こえて",
        "きこえて",
        "聞こえない",
        "きこえない",
      ],
    },
    scenes: [
      function earTrumpet({ c, t }) {
        const { o, p, g, l, waves, note } = brush(c);
        o("#ffb388", -32, -4, 17, 20);
        o("#ffb388", -35, 13, 11, 12);
        l(rust, 4, [-25, 0], [-19, -18, -42, -21, -42, -5], [-31, -4, -39, 10]);
        g(-28, 2, 0.1 * sin(11 * t), () => {
          l("#c57d40", 9, [0, 0], [5, 23, 15, 15, 23, 6]);
          p(
            gold,
            [11, 9],
            [25, 3, 29, -12, 43, -22],
            [43, 19],
            [33, 9, 22, 17, 13, 17],
          );
          o("#ffdf81", 43, -2, 10, 21);
          o(rust, 43, -2, 6, 17);
          o(dark, -2, 0, 6);
          l(white, 2, [25, 3], [37, -8]);
        });
        const u = (t * 1.64) % 1;
        note(
          59 - 25 * u,
          -10 + 8 * u + 5 * sin(6 * u),
          0.94 * sin(PI * u),
          mint,
          -0.2 * u,
        );
        g(21, 0, 0, () => waves(0, 0, 1 - t, sky), 0.68, 0.86);
      },
      function twitch({ c, t }) {
        const { o, g, face, rays } = brush(c);
        for (const s of sides)
          g(
            s * 10,
            3,
            s * (0.17 + 0.97 * pulse(t, 0.4 + 0.16 * s, 0.17)),
            () => {
              o(white, 0, -13, 8, 18);
              o(pink, 0, -13, 4, 14);
            },
          );
        o(white, 0, 11, 23, 16);
        face(0, 11, 1.3);
        rays(37, -9, 0.6 + 0.4 * sin(20 * t));
      },
      function heardBell({ c, t, ink }) {
        const { l, o, p, g, rays } = brush(c);
        const up = ease(t, 0.17, 0.31) - ease(t, 0.78, 0.98),
          ring = sin(25 * t) * pulse(t, 0.38, 0.34);
        ink({ y: -0.05 * up });
        g(39, 0, 0.52 * ring, () => {
          o(gold, 0, -18, 5);
          o(dark, 0, -18, 2.4);
          o("#e37c38", -4 * ring, 11, 5);
          p(gold, [-16, 9], [-7, 2, -15, -15, 0, -15], [15, -15, 7, 2, 16, 9]);
          l(white, 3, [-6, -3], [-6, -8, -3, -9]);
          l("#f1a340", 4, [-14, 9], [14, 9]);
        });
        g(-17, 8 - 6 * up, 0.16 * up, () => {
          o("#9e4d40", -20, 0, 10, 19, 0.26);
          g(14, -9, 0.2 - 2.73 * up, () => {
            o("#a54e3c", 5, 10, 10, 17, -0.3);
            o("#f29480", 5, 10, 5, 12, -0.3);
          });
          o("#fba755", 0, 1, 21, 18);
          o(white, 2, 9, 14, 10);
          for (const s of sides) {
            o(dark, s * 9 + 2 * up, -2, 3.6, 1 + 3.8 * up);
            o(white, s * 9 + 2 * up + 1, -4, 1.4 * up);
          }
          o(dark, 3, 6, 6, 4);
          l(rust, 2, [-3, 12], [2, 15, 6, 12]);
        });
        if (up > 0.1) rays(7, 6, 0.58 + 0.21 * ring, sky);
      },
    ],
  },
  {
    id: "listen",
    color: "#b49aff",
    duration: 2260,
    words: {
      es: [
        "escucha",
        "escuchar",
        "escucho",
        "escuchas",
        "escúchame",
        "escuchando",
        "escuché",
        "escucharte",
      ],
      ca: [
        "escolta",
        "escoltar",
        "escolto",
        "escoltes",
        "escolta’m",
        "escoltant",
        "escoltar-te",
      ],
      en: ["listen", "listening", "listens", "listened"],
      ja: [
        "聴く",
        "きく",
        "聞く",
        "聴いて",
        "聞いて",
        "きいて",
        "聴いた",
        "聞いた",
        "聴きたい",
      ],
    },
    scenes: [
      function cupEar({ c, t, fran }) {
        const { g, o, l, waves } = brush(c),
          lean = ease(t, 0.05, 0.46) - ease(t, 0.65, 0.98);
        fran(-14 + 9 * lean, 1, 1, 0.19 * lean, "think");
        g(9 + 7 * lean, 6 - 8 * lean, 0.3 * lean, () => {
          o("#fcad81", 0, 2, 6, 9);
          for (let i = -1; i <= 1; i++)
            l("#ffd4ac", 3.5, [3 * i, 0], [4 * i + 2, -10 + abs(i)]);
          l("#cb724d", 2, [0, 5], [-3, 1, 2, -3]);
        });
        waves(25, -5, t, gold);
      },
      function stethoscope({ c, t }) {
        const { l, o, g } = brush(c),
          beat = pulse(t, 0.39, 0.1) + pulse(t, 0.61, 0.12);
        const scan = 6 * sin(8 * t),
          x = 28 + scan,
          y = -5 + 3 * cos(8 * t) - 3 * beat;
        l(teal, 6, [-15, 5], [-12, 31, x + 5, 34, x, y]);
        l(
          sky,
          5,
          [-24, -21],
          [-44, -16, -24, 11, -15, 6],
          [-4, 11, 12, -16, -6, -21],
        );
        for (const s of sides) o("#a89cff", -15 + s * 9, -21, 5);
        g(
          x,
          y,
          0,
          () => {
            o(blue, 0, 0, 15);
            o(white, 0, 0, 11.5);
            l(
              red,
              2.7,
              [-9, 0],
              [-4, 0],
              [0, -4 - 4 * beat],
              [3, 4 + 3 * beat],
              [6, 0],
              [9, 0],
            );
          },
          1 + 0.19 * beat,
        );
      },
    ],
  },
  {
    id: "shout",
    color: "#ff794c",
    duration: 1780,
    words: {
      es: [
        "grito",
        "gritos",
        "gritar",
        "gritas",
        "gritando",
        "grité",
        "grita",
        "grítame",
      ],
      ca: ["crit", "crits", "cridar", "crides", "cridant", "crido", "crida"],
      en: [
        "shout",
        "shouting",
        "yell",
        "scream",
        "screaming",
        "shouted",
        "shouts",
        "screams",
        "yelling",
      ],
      ja: ["叫ぶ", "さけぶ", "叫んで", "叫び", "叫んだ", "さけび", "さけんで"],
    },
    scenes: [
      function megaphone({ c, t, ink }) {
        const { g, p, o, b, rays } = brush(c),
          blast = sin(17 * t) ** 2;
        ink({ scaleX: 1 + 0.055 * blast });
        g(-12 - 4 * blast, -2, -0.12 * blast, () => {
          b(blue, -19, 2, 12, 26, 5);
          b(red, -30, -9, 23, 19, 5);
          p(white, [-14, -9], [22, -22], [22, 22], [-14, 9]);
          o(red, 22, 0, 10, 23);
          o(rust, 23, 0, 6, 18);
          o(gold, 19, 0, 6);
        });
        rays(28, -4, 1 + blast, sky);
      },
      function roar({ c, t }) {
        const { o, g, p } = brush(c),
          roar = pulse(t, 0.47, 0.31);
        g(
          0,
          -2,
          0,
          () => {
            for (let i = 0; i < 10; i++)
              o(
                "#e37530",
                24 * cos(i * 0.628),
                17 * sin(i * 0.628),
                10 + sin(23 * t + i),
              );
            o(gold, 0, 0, 22, 19);
            for (const s of sides) {
              o(dark, s * 10, -7, 3, 4);
              o(white, s * 6, -1, 7, 5);
            }
            o(dark, 0, 7, 12, 4 + 8 * roar);
            o(red, 0, 9 + 5 * roar, 7, 2 + 2 * roar);
            for (const s of sides) p(white, [s * 9, 2], [s * 5, 2], [s * 7, 9]);
            o(rust, 0, -3, 5, 3);
          },
          0.85 + 0.15 * roar,
        );
      },
    ],
  },
  {
    id: "whisper",
    color: "#d3b9fe",
    duration: 2430,
    words: {
      es: [
        "susurro",
        "susurrar",
        "susurras",
        "susúrrame",
        "susurrando",
        "al oído",
        "susurros",
        "susurra",
      ],
      ca: [
        "xiuxiueig",
        "xiuxiuejar",
        "xiuxiueges",
        "a cau d’orella",
        "murmuri",
        "xiuxiueja",
        "xiuxiuejant",
      ],
      en: ["whisper", "whispers", "whispering", "whispered"],
      ja: [
        "囁く",
        "ささやく",
        "囁き",
        "ささやき",
        "囁いて",
        "ささやいて",
        "ささやいた",
        "囁いた",
      ],
    },
    scenes: [
      function hushed({ c, t, fran }) {
        const { g, l, o } = brush(c),
          raise = ease(t, 0.09, 0.38) - ease(t, 0.74, 0.99);
        fran(-4, 0, 1.1, 0.08 * sin(8 * t), "wink");
        g(-2, 18 - 5 * raise, -0.13, () => {
          o("#ed966f", 4, 6, 9, 6);
          l("#ffd1ae", 6, [0, 6], [0, -12 * raise]);
          l(white, 2, [-1, -7 * raise], [-1, -10 * raise]);
        });
        for (let i = 0; i < 3; i++)
          o(pink, 22 + 10 * i, 4 + sin(t * 11 - i) * 3, 3 - i * 0.6);
      },
      function secret({ c, t }) {
        const { l, o, p, g } = brush(c),
          breath = sin(t * 13) ** 2;
        o("#ffb081", 32, -4, 17, 20);
        o("#ffb081", 26, 13, 11, 13);
        l(rust, 4, [29, 4], [46, -23, 20, -19, 23, -7], [34, 0, 25, 12]);
        g(-31, 0, -0.08, () => {
          p(
            red,
            [-22, -1],
            [-14, -5, -5, -20, 0, -10],
            [8, -17, 14, -3, 23, 0],
            [11, 19, -13, 18, -22, -1],
          );
          o("#732144", 3, 0, 13 - 6 * breath, 2 + 4 * breath);
          o(pink, 3, 9, 7, 1.5);
          l("#df865c", 9, [-13, 19], [-3, 19, 12, 12, 17, 5]);
          l("#ffcb9d", 7, [-13, 17], [-3, 18, 13, 10, 15, 5]);
          l("#ffcb9d", 6, [-10, 22], [2, 21, 16, 13, 20, 9]);
          l("#ffcb9d", 5, [-7, 27], [5, 25, 17, 19, 23, 13]);
        });
        for (const i of [0, 1]) {
          const u = (t * 1.8 + i * 0.5) % 1;
          g(
            -8 + 21 * u,
            -4 - 5 * sin(u * PI),
            0,
            () => {
              l(sky, 3, [0, 0], [4, -4, 7, 3, 11, 0]);
            },
            1,
            1,
            sin(PI * u),
          );
        }
      },
    ],
  },
  {
    id: "sound",
    color: "#77d4ff",
    duration: 2020,
    words: {
      es: ["sonido", "sonidos", "suena", "suenan", "sonar", "sonando"],
      ca: ["so", "sons", "sona", "sonen", "sonar", "sonant"],
      en: ["sound", "sounds", "sounding"],
      ja: [
        "音",
        "おと",
        "響き",
        "ひびき",
        "音色",
        "ねいろ",
        "鳴り響く",
        "なりひびく",
      ],
    },
    scenes: [
      function resonance({ c, t }) {
        const { g, l, waves } = brush(c),
          v = 4 * sin(38 * t) * pulse(t, 0.49, 0.45);
        g(-5, 0, 0.19, () => {
          l(blue, 8, [0, 7], [0, 25]);
          l(
            sky,
            7,
            [-11 - v, -22],
            [-11, 0],
            [-11, 17, 11, 17, 11, 0],
            [11 + v, -22],
          );
          l(white, 2, [-12 - v, -22], [-12, -2]);
        });
        waves(17, -3, t, gold);
      },
      function woofer({ c, t }) {
        const { b, o, note } = brush(c),
          push = sin(19 * t);
        b("#51466f", -31, -25, 47, 51, 6);
        b("#8475a3", -32, -26, 45, 49, 5);
        o(dark, -10, -15, 7);
        o(sky, -10, -15, 4);
        o(dark, -10, 7, 15);
        o(blue, -10, 7, 11 + 2 * push);
        o(mint, -10, 7, 6 + push);
        note(30, 1 + 8 * push, 1, gold, 0.31 * push);
      },
    ],
  },

  {
    id: "echo",
    color: "#adbbff",
    duration: 2300,
    words: {
      es: ["eco", "ecos", "resuena", "resuenan", "resonar"],
      ca: ["eco", "ecos", "ressò", "ressona", "ressons", "ressonen"],
      en: ["echo", "echoes", "echoing", "reverberate", "echoed"],
      ja: [
        "山びこ",
        "やまびこ",
        "こだま",
        "反響",
        "はんきょう",
        "響く",
        "ひびく",
        "響いて",
        "ひびいて",
      ],
    },
    scenes: [
      function canyon({ c, t, ink }) {
        const { g, p, l, o, b } = brush(c);
        const call = pulse(t, 0.23, 0.22),
          hear = ease(t, 0.39, 0.58) - ease(t, 0.82, 0.99);
        ink({ x: 0.042 * (call - hear), scaleX: 1 + 0.035 * call });
        p("#935169", [18, 27], [31, 2], [35, -21], [55, -21], [61, 27]);
        p("#d67b57", [27, 27], [40, -19], [55, -19], [47, 2], [56, 27]);
        l(gold, 5, [35, -20], [55, -20]);
        for (const i of [0, 1]) l(rust, 3, [37, 9 + 7 * i], [48, 9 + 7 * i]);
        p("#8a5672", [-60, 27], [-56, 17], [-17, 17], [-10, 27]);
        l("#91dc9e", 5, [-55, 17], [-17, 17]);
        g(-38 + 4 * call, 0, -0.1 * call + 0.1 * hear, () => {
          b(teal, -12, 0, 24, 16, 5);
          o("#ffbf91", 1, -5, 15, 14);
          o("#ffbf91", 15, -5, 3.5, 3);
          o(dark, 9, -8, 2, 2.6);
          o(dark, 12, 1, 3.5, 1.5 + 3.5 * call);
          o(white, -6, -24, 5);
          p(red, [-15, -12], [-15, -29, 12, -30, 15, -12]);
          b("#ff9463", -17, -16, 34, 6, 3);
          o("#ec976b", -8, -3, 4, 5);
          const x = 13 - 23 * hear,
            y = 5 - 6 * hear;
          l(mint, 8, [-5, 12], [x - 5, 12], [x, y + 2]);
          g(x, y, 0.94 - 1.18 * hear, () => {
            o("#bd522e", 0, 0, 6, 9);
            o(gold, 0, 0, 5, 8);
            l("#db8126", 2, [-1, -4], [-3, -1, -1, 3]);
          });
        });
        for (let j = 0; j < 3; j++) {
          const elapsed = t - 0.07 - 0.06 * j;
          if (elapsed <= 0 || elapsed >= 0.68) continue;
          const out = elapsed < 0.27,
            u = out ? elapsed / 0.27 : (0.68 - elapsed) / 0.41;
          const x = -13 + 42 * u,
            h = (out ? 12 : 9) - j * 1.7;
          g(
            x,
            -3,
            0,
            () => l(out ? gold : sky, 3.5, [0, -h], [8, 0, 0, h]),
            out ? 1 : -1,
            1,
            ease(u, 0, 0.13),
          );
        }
      },
      function cave({ c, t, ink }) {
        const { p, g, l, o } = brush(c);
        const call = pulse(t, 0.171, 0.116),
          bounce = pulse(t, 0.393, 0.108);
        const listen = ease(t, 0.385, 0.596) - 0.5 * ease(t, 0.789, 0.954);
        const happy = ease(t, 0.566, 0.695);
        const flap = sin(25 * t),
          float = 2 * sin(13 * t);
        ink({ x: 0.027 * (call - listen), y: -0.026 * happy });
        p(
          "#584f86",
          [15, -26],
          [58, -26],
          [61, 27],
          [27, 27],
          [32, 19],
          [45, 10],
          [39, -2],
          [44, -12],
          [29, -17],
          [24, -6],
          [21, -18],
        );
        p(
          "#9b89cc",
          [15, -26],
          [58, -26],
          [45, -18],
          [51, -11],
          [43, -7],
          [44, -12],
          [29, -17],
          [24, -6],
          [21, -18],
        );
        p(
          "#8777ad",
          [45, 10],
          [53, 2],
          [48, 17],
          [61, 27],
          [27, 27],
          [32, 19],
          [38, 17],
        );
        p("#b7a4d7", [33, 21], [38, 9], [42, 21]);
        l("#c2b5f2", 2.4, [41, -1], [45, 8]);
        if (bounce > 0.005)
          g(
            42,
            1,
            0,
            () => {
              l(gold, 3, [-2, -8], [1, 0], [3, 7]);
              for (const s of sides) l(white, 2.8, [-6, 5 * s], [-11, 11 * s]);
            },
            bounce,
          );
        g(
          -28 + 3 * call - 2 * listen,
          float + 2 - 0.7 * happy,
          -0.035 * flap,
          () => {
            for (const s of sides)
              g(
                0,
                0,
                0,
                () => {
                  const tip = -8 - 9 * flap;
                  const wing = [
                    [8, 0],
                    [14, -10, 22, tip - 5, 29, tip],
                    [26, 0, 28, 8],
                    [19, 4, 17, 16],
                    [11, 9, 6, 16],
                    [8, 0],
                  ];
                  p("#8b69bf", ...wing);
                  l(dark, 2.4, ...wing);
                  l("#bd9afa", 2.3, [12, 0], [19, tip + 3, 25, tip + 1]);
                  l("#574280", 2, [13, 2], [17, 4, 17, 13]);
                },
                s,
                1,
              );
            o(dark, 0, 7, 12.7, 13.8);
            o("#8365ba", 0, 7, 10.7, 12.2);
            o("#d8baf4", 1, 11, 6.7, 7);
            for (const s of sides)
              g(
                9 * s,
                -10,
                s * (0.75 - 0.78 * listen),
                () => {
                  const ear = [
                    [-5, 5],
                    [-10, -5, 0, -14, 4, -15],
                    [11, -6, 8, 1, 5, 6],
                    [-5, 5],
                  ];
                  p("#9672d2", ...ear);
                  l(dark, 2.4, ...ear);
                  p(pink, [-2, 1], [-4, -5, 1, -9, 3, -10], [6, -3, 4, 1]);
                },
                s,
                0.75 + 0.47 * listen,
              );
            o(dark, 1, -1, 16.4, 13.5);
            o("#ac8ee3", 1, -1, 14.4, 11.4);
            for (const s of sides) {
              const x = 4 + s * 6;
              o(pink, 3 + s * 9, 2, 3.3, 1.8);
              if (happy > 0.54)
                l(dark, 2.7, [x - 2.8, -2], [x, -7, x + 2.8, -2]);
              else {
                o(dark, x, -3, 2.5, 3.6);
                o(white, x + 0.7, -4.1, 1.1);
              }
            }
            o(dark, 5, 4, 3.5 + happy, 1.7 + 2.8 * call + 2.3 * happy);
            if (happy > 0.52) o(red, 5, 5.4, 2.5, 1.8);
            for (const s of sides)
              p(white, [5 + 2 * s, 2], [5 + 3.8 * s, 2], [5 + 2.5 * s, 4.8]);
          },
        );
        for (let i = 0; i < 3; i++) {
          const elapsed = t - 0.095 - i * 0.051;
          if (elapsed < 0 || elapsed > 0.534) continue;
          const out = elapsed < 0.25;
          const u = out ? elapsed / 0.25 : (0.534 - elapsed) / 0.284;
          const x = -2 + 39 * u,
            h = 7 + 5 * u - i * 1.3;
          g(
            x,
            2 - 6 * (out ? 0 : 1 - u),
            0,
            () => {
              l(out ? gold : sky, 3.8, [0, -h], [8, 0, 0, h]);
            },
            out ? 1 : -1,
            1,
            ease(u, 0, 0.17),
          );
        }
      },
    ],
  },
  {
    id: "noise",
    color: "#ffad5d",
    duration: 1910,
    words: {
      es: ["ruido", "ruidos", "estruendo", "alboroto", "bullicio"],
      ca: ["soroll", "sorolls", "estrèpit", "xivarri", "enrenou"],
      en: ["noise", "noises", "noisy", "din"],
      ja: [
        "雑音",
        "ざつおん",
        "騒音",
        "そうおん",
        "うるさい",
        "騒がしい",
        "さわがしい",
        "ノイズ",
      ],
    },
    scenes: [
      function clang({ c, t, ink }) {
        const { g, b, o, l, p } = brush(c);
        const hit =
          pulse(t, 0.23, 0.16) + pulse(t, 0.48, 0.16) + pulse(t, 0.73, 0.16);
        const recoil = sin(55 * t) * hit;
        ink({ rotate: 0.026 * recoil, y: -0.024 * hit });
        g(-9 + 2 * recoil, 7 + 2 * hit, 0.08 * recoil, () => {
          l(rust, 9, [-20, -3], [-45, -12]);
          l(red, 5, [-26, -6], [-45, -13]);
          b(blue, -24, -9, 48, 26, 9);
          b(sky, -20, -9, 36, 24, 7);
          l(white, 4, [-14, 0], [-14, 8]);
          o(white, 0, -9, 25, 8);
          o(teal, 0, -9, 21, 5);
        });
        g(48, 18, 0.16 - 0.78 * hit, () => {
          l("#bf602d", 6, [0, 0], [-8, -28]);
          o("#ffa84a", -11, -33, 9, 13, -0.37);
          o("#bf602d", -11, -34, 5, 8, -0.37);
        });
        for (const s of sides)
          g(
            -8,
            0,
            0,
            () => {
              p(
                gold,
                [18, -13],
                [20, -28],
                [27, -23],
                [35, -28],
                [28, -15],
                [24, -19],
              );
              p(red, [5, -13], [9, -26], [12, -13]);
            },
            s * (0.61 + 0.39 * hit),
            0.61 + 0.39 * hit,
          );
      },
      function interference({ c, t }) {
        const { b, l, o } = brush(c);
        const hiss = sin(29 * t),
          roll = (t * 1.9) % 1;
        l(sky, 2, [-18 + 4 * hiss, -27], [0, -14], [15 - 3 * hiss, -26]);
        b(rust, -37, -18, 74, 44, 6);
        b("#ee9659", -37, -19, 74, 40, 7);
        b(dark, -33, -16, 52, 34, 8);
        for (let y = 0; y < 6; y++)
          for (let i = 0; i < 6; i++) {
            const v = sin(3 * i + 5 * y + 31 * t),
              x = -28 + 7 * i + 1.4 * v;
            b(v > 0 ? "#c2faff" : "#968bb8", x, -12 + y * 5, 4 + 3 * v, 2.7, 1);
          }
        b("#effaffaa", -31, -13 + 25 * roll, 48, 4);
        l(
          white,
          2.5,
          [-29, 3],
          [-19, 3],
          [-14, -1 - 7 * hiss],
          [-6, 4 + 6 * hiss],
          [1, -3],
          [7, 3],
          [15, 3],
        );
        for (const s of sides) o(gold, 28, 2 + 9 * s, 5.5);
      },
    ],
  },
  {
    id: "hello",
    color: "#ffd065",
    duration: 1870,
    words: {
      es: [
        "hola",
        "buenas tardes",
        "buenos días",
        "saludos",
        "buen día",
        "qué tal",
      ],
      ca: ["hola", "bon dia", "bona tarda", "salutacions", "bon vespre"],
      en: ["hello", "hey", "hi", "good morning", "greetings"],
      ja: [
        "こんにちは",
        "おはよう",
        "こんばんは",
        "やあ",
        "おはよ",
        "もしもし",
      ],
    },
    scenes: [
      function wave({ c, t, ink }) {
        const { g, l, o, b } = brush(c),
          wave = 0.48 * sin(17 * t);
        ink({ rotate: 0.12 * wave });
        g(0, 18, wave, () => {
          b(blue, -14, -4, 28, 12, 3);
          o("#ffa87c", 0, -15, 14, 16);
          for (let i = 0; i < 4; i++)
            l(
              "#ffcf98",
              6,
              [-9 + 6 * i, -18],
              [-14 + 8 * i, -43 + abs(i - 1.4) * 4],
            );
          l("#ffcf98", 8, [-7, -14], [-19, -23]);
          l("#de7f60", 2, [-9, -19], [-2, -16, -2, -10]);
        });
        for (const s of sides)
          l(gold, 3, [35 * s, -11], [s * (45 + 9 * wave), 0, s * 37, 10]);
      },
      function visitor({ c, t }) {
        const { g, b, o, face, l } = brush(c),
          peek = ease(t, 0.03, 0.43) - ease(t, 0.71, 1);
        b("#78436b", -31, -25, 62, 50, 4);
        b(dark, -27, -22, 54, 44);
        c.save();
        c.beginPath();
        c.rect(-27 + 55 * (1 - 0.69 * peek), -23, 38 * peek, 46);
        c.clip();
        g(7 * peek, -1, 0.15 * peek + 0.075 * sin(14 * t), () => {
          for (const s of sides) o(gold, s * 12, -11, 6);
          o(gold, 0, 0, 17);
          face(0, 1, 1, 0.54);
          const wave = sin(27 * t) * peek;
          l("#d7854d", 8, [8, 19], [15 + 4 * wave, 12 - 6 * peek]);
          o("#ffd087", 15 + 4 * wave, 10 - 6 * peek, 6, 7);
          o(pink, 15 + 4 * wave, 10 - 6 * peek, 3.6, 3.8);
        });
        c.restore();
        g(
          -27,
          0,
          0,
          () => {
            b("#cd7374", 0, -23, 55, 46);
            b("#f8a076", 5, -18, 42, 21);
            o(gold, 47, 9, 4);
          },
          1 - 0.69 * peek,
          1,
        );
        l("#d28c69", 4, [-35, 25], [35, 25]);
      },
      function sunriseGreeting({ c, t }) {
        const { o, l, face, p, g } = brush(c),
          rise = ease(t, 0.03, 0.49);
        g(0, 16 - 18 * rise, 0, () => {
          c.beginPath();
          c.rect(-32, -31, 64, 30 + 17 * rise);
          c.clip();
          for (let i = 0; i < 9; i++) {
            const a = (PI * i) / 8,
              r = 24 + 3 * sin(t * 13 + i);
            l(gold, 3, [20 * cos(a), -20 * sin(a)], [r * cos(a), -r * sin(a)]);
          }
          o(gold, 0, 0, 17);
          face(0, -2, 1, sin(10 * t) ** 2);
        });
        g(
          13,
          10,
          -0.05 - 0.24 * rise,
          () => {
            l(gold, 5, [0, 0], [23, 13, 24, -6]);
            g(24, -7, 0.56 * sin(t * 24), () => {
              o(gold, 0, -3, 7, 7);
              for (const j of [-1, 0, 1])
                l(gold, 3.5, [j * 4, -5], [j * 5, -15 + 2 * abs(j)]);
              l(gold, 4, [-5, -2], [-10, -7]);
            });
          },
          rise,
        );
        p(
          teal,
          [-46, 14],
          [-24, 3, -12, 8, 4, 14],
          [21, 5, 39, 11, 46, 17],
          [41, 23, -40, 24, -46, 14],
        );
        l(mint, 3, [-22, 17], [11, 17]);
      },
    ],
  },
  {
    id: "thankyou",
    color: "#f299bb",
    duration: 2200,
    words: {
      es: [
        "gracias",
        "muchas gracias",
        "agradezco",
        "agradecerte",
        "mil gracias",
      ],
      ca: [
        "gràcies",
        "moltes gràcies",
        "t’agraeixo",
        "agrair",
        "mil gràcies",
        "agraeixo",
      ],
      en: ["thank you", "thanks", "thankful", "grateful", "thank u"],
      ja: [
        "ありがとう",
        "有難う",
        "感謝",
        "かんしゃ",
        "ありがと",
        "有り難う",
        "どうもありがとう",
      ],
    },
    scenes: [
      function appreciations({ c, t, fran, ink }) {
        const { g, p, o, l, b } = brush(c);
        const offer = ease(t, 0.044, 0.32),
          take = ease(t, 0.263, 0.487);
        const bow = ease(t, 0.34, 0.531) - ease(t, 0.641, 0.869);
        const withdraw = ease(t, 0.363, 0.703),
          touch = ease(t, 0.236, 0.443);
        const skin = "#ffc598",
          edge = "#9c4848";
        const x = 39 - 21 * offer - 9 * take,
          y = -3 - 2 * sin(PI * offer) + 4 * take;
        ink({ y: 0.044 * bow, rotate: 0.014 * bow });
        g(
          40 - 18 * offer + 17 * withdraw,
          12 + 6 * withdraw,
          0.14 * withdraw,
          () => {
            b(dark, 7, -9, 15, 20, 3);
            b(mint, 9, -7, 12, 16, 2);
            const hand = [
              [-18, -1],
              [-22, 0, -20, 5, -13, 6],
              [-5, 10, 2, 10, 10, 6],
              [10, -6],
              [5, -5, 2, -10, -2, -10],
              [-7, -10, -6, -5, -2, -3],
              [-18, -1],
            ];
            p("#ed9b72", ...hand);
            l(edge, 2, ...hand);
            l("#b7634f", 1.7, [-9, 4], [-4, 5, 0, 3]);
          },
          1,
          1,
          1 - ease(t, 0.574, 0.778),
        );
        fran(
          -28 + 4 * bow,
          -1 + 6 * bow,
          1.095,
          0.29 * bow,
          bow > 0.43 ? "sleep" : take > 0.85 ? "laugh" : "surprise",
        );
        const arm = [
          [-18 + 3 * bow, 14 + 3 * bow],
          [-9, 22, -3 + 15 * offer - 6 * take, 17 - 3 * take],
        ];
        l(dark, 12, ...arm);
        l("#738cd0", 8, ...arm);
        g(x, y, 0.105 * (1 - take) - 0.11 * take, () => {
          b("#943c59", -14, -7, 28, 21, 3);
          b(red, -12, -6, 24, 18, 2);
          b("#a64554", -16, -11, 32, 9, 3);
          b(pink, -15, -10, 30, 6, 2);
          b(gold, -3, -10, 6, 23, 1);
          for (const s of sides)
            l(gold, 3.5, [0, -10], [s * 12, -25, s * 18, -11, 0, -10]);
          o(white, 0, -10, 2.5);
        });
        o(edge, -3 + 15 * offer - 6 * take, 16 - 2 * take, 9.4, 5.9, -0.2);
        o(skin, -3 + 15 * offer - 6 * take, 16 - 2 * take, 7.8, 4.2, -0.2);
        const palm = [-42 + 16 * touch + 4 * bow, 22 - 6 * touch + 4 * bow];
        const sleeve = [
          [-39 + 3 * bow, 13 + 4 * bow],
          [-46 + 3 * bow, 22 + 3 * bow, ...palm],
        ];
        l(dark, 11, ...sleeve);
        l("#738cd0", 7, ...sleeve);
        g(...palm, -0.52 * touch, () => {
          b(edge, -6, -5, 16, 11, 5);
          b(skin, -5, -4, 14, 9, 4);
          o(skin, 0, -3, 2.6, 4.3, -0.42);
          l("#d87959", 1.4, [4, 0], [8, 0]);
        });
        const love = ease(t, 0.307, 0.466) - ease(t, 0.766, 0.965);
        if (love > 0.01)
          g(
            -48,
            -11 - 8 * love,
            0.11 * bow,
            () => {
              p(
                red,
                [0, 10],
                [-20, -3, -9, -16, 0, -7],
                [10, -16, 21, -2, 0, 10],
              );
              l(white, 2, [-7, -3], [-7, -6, -4, -6]);
            },
            love,
          );
      },
      function gratefulBear({ c, t, ink }) {
        const { g, p, o, l } = brush(c),
          bow = ease(t, 0.12, 0.46) - ease(t, 0.62, 0.9);
        ink({ y: 0.05 * bow, scaleY: 1 - 0.046 * bow });
        p(plum, [-30, 22], [-23, -7, 0, -11], [23, -7, 30, 22]);
        l(pink, 4, [-12, 1], [1, 19], [12, 1]);
        for (const s of sides) {
          l("#a17cef", 12, [18 * s, 9], [25 * s, 18], [10 * s, 20]);
          o("#e6955c", 8 * s, 20 + 3 * bow, 8, 5);
          l("#ffcc87", 2, [6 * s, 23], [6 * s, 21]);
        }
        g(0, -10 + 9 * bow, 0, () => {
          for (const s of sides) {
            o("#c17846", 16 * s, -11, 7);
            o(pink, 16 * s, -11, 4);
          }
          o("#ecac6f", 0, 1, 20, 15);
          o("#ffddaa", 0, 6 + 5 * bow, 9, 5 - bow);
          o(dark, 0, 4 + 5 * bow, 3, 2);
          for (const s of sides)
            l(
              dark,
              2.7,
              [s * 7, 4 * bow],
              [s * 10, 2 + 5 * bow],
              [s * 13, 4 * bow],
            );
          l("#ffcd95", 2, [-10, -8], [-6, -10, -3, -9]);
        });
      },
    ],
  },
  {
    id: "write",
    color: "#ffe4a5",
    duration: 2330,
    words: {
      es: [
        "escribir",
        "escribo",
        "escribes",
        "escribí",
        "escríbeme",
        "escribiendo",
        "escribe",
        "escribirte",
      ],
      ca: [
        "escriure",
        "escric",
        "escrius",
        "escriu",
        "escriu-me",
        "escrivint",
        "escriure’t",
      ],
      en: ["write", "writing", "wrote", "written", "writes"],
      ja: ["書く", "書いて", "書いた", "書きたい", "書いてる", "かきたい"],
    },
    scenes: [
      function cursive({ c, t }) {
        const { g, b, p, l } = brush(c),
          ink = ease(t, 0.07, 0.83);
        b(white, -44, -3, 78, 27, 4);
        const trace = (u) => [-38 + 60 * u, 10 + 5 * sin(29 * u)];
        const points = Array.from({ length: 41 }, (_, i) =>
          trace((i * ink) / 40),
        );
        l(teal, 3, ...points);
        g(...trace(ink), 0.65 + 0.12 * sin(22 * t), () => {
          p("#d69863", [-5, -13], [0, 0], [5, -13]);
          b(gold, -5, -40, 10, 28);
          b(red, -5, -42, 10, 7);
          b(blue, -5, -35, 10, 4);
        });
      },
      function mechanical({ c, t }) {
        const { b, l } = brush(c);
        const carriage = ease(t, 0.39, 0.51);
        const lineOne = ease(t, 0.02, 0.38),
          lineTwo = ease(t, 0.52, 0.88);
        const x = 12 - 24 * (lineOne - carriage + lineTwo);
        b(white, x - 22, -19 - 8 * carriage, 44, 24);
        l(
          blue,
          2.8,
          [x - 17, -13 - 8 * carriage],
          [x - 17 + 34 * lineOne, -13 - 8 * carriage],
        );
        if (lineTwo > 0)
          l(blue, 2.8, [x - 17, -14], [x - 17 + 30 * lineTwo, -14]);
        b(teal, -37, -6, 74, 31, 7);
        b(mint, -37, -6, 74, 28, 7);
        l(dark, 6, [-33, -7], [33, -7]);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 6; i++) {
            const press = pulse((t * 15 + j * 3) % 6, i, 0.68);
            b(
              press > 0.55 ? gold : dark,
              -28 + 10 * i,
              1 + 8 * j + 2 * press,
              7,
              6,
            );
          }
        l(white, 3, [-16, 19], [16, 19]);
      },
    ],
  },
  {
    id: "read",
    color: "#9bafff",
    duration: 2340,
    words: {
      es: [
        "leer",
        "lees",
        "leo",
        "leyendo",
        "leíste",
        "lectura",
        "lee",
        "leí",
        "léeme",
      ],
      ca: ["llegir", "llegeixo", "llegeixes", "llegint", "lectura", "llegeix"],
      en: ["read", "reads", "reading", "reader"],
      ja: [
        "読む",
        "よむ",
        "読んで",
        "読んだ",
        "読書",
        "読んでる",
        "よんでる",
        "どくしょ",
      ],
    },
    scenes: [
      function spectacles({ c, t }) {
        const { b, g, l, o, rows } = brush(c);
        b(white, -33, -21, 66, 42, 5);
        rows("#b6a6a4", -25, -14, 50, 5, 7);
        g(11 * sin(10 * t), -8 + 17 * ease(t, 0.09, 0.86), -0.07, () => {
          l(dark, 4, [-18, 0], [18, 0]);
          for (const s of sides) {
            o(dark, s * 16, 0, 14);
            o(sky, s * 16, 0, 11);
            l(white, 3, [s * 16 - 6, -1], [s * 16, -6]);
          }
        });
      },
      function bookworm({ c, t }) {
        const { o, l, g, p, rows } = brush(c),
          x = -9 + 8 * sin(10 * t);
        for (let i = 0; i < 5; i++)
          o(mint, 24 - i * 7, 6 - 7 * sin(t * 8 - i * 0.9), 8);
        o("#b9eb6e", x, -10, 16, 14);
        for (const s of sides) {
          o(teal, x + 7 * s, -9, 7);
          o(white, x + 7 * s, -9, 5);
          o(dark, x + 7 * s + 1.5 * sin(t * 11), -7, 2.9);
        }
        l(dark, 2, [x - 3, -3], [x, 0, x + 4, -3]);
        for (const s of sides)
          g(
            0,
            0,
            0,
            () => {
              p(red, [0, 7], [37, -1], [37, 23], [17, 20, 0, 29]);
              p(white, [0, 7], [16, -2, 34, -1], [34, 20], [15, 17, 0, 26]);
              g(3, 9, -0.18, () => rows(plum, 3, 0, 20, 3, 5));
            },
            s,
            1,
          );
        const angle = PI * ease(t, 0.56, 0.87);
        g(
          0,
          7,
          0,
          () => {
            p(
              "#ffdfaa",
              [0, 0],
              [19, -8 - 14 * sin(angle), 33, -8],
              [33, 13],
              [15, 9, 0, 19],
            );
            g(3, 2, -0.18, () => rows(rust, 3, 0, 20, 3, 5));
          },
          cos(angle),
          1,
        );
      },
    ],
  },

  {
    id: "poem",
    color: "#ff98bd",
    duration: 2490,
    words: {
      es: ["poema", "poemas", "poesía", "poeta", "poesías"],
      ca: ["poema", "poemes", "poesia", "poeta", "poesies"],
      en: ["poem", "poems", "poetry", "poet", "poets", "haiku"],
      ja: ["詩", "詩人", "しじん", "俳句", "はいく", "短歌"],
    },
    scenes: [
      function quill({ c, t }) {
        const { g, b, p, l, o } = brush(c),
          dip = pulse(t, 0.3, 0.22) + pulse(t, 0.72, 0.15);
        g(-9, 8 + 4 * dip, 0.24 + 0.19 * dip, () => {
          p(pink, [0, 0], [4, -27, 17, -39, 37, -42], [33, -17, 22, -12, 0, 0]);
          l("#ac4576", 2, [0, 0], [15, -22, 28, -32]);
          for (let i = 0; i < 3; i++)
            l(white, 2, [15 + i * 5, -15 - i * 5], [25 + i * 4, -14 - i * 6]);
        });
        b(plum, -25, 7, 32, 19, 6);
        b("#cf9fea", -22, 3, 25, 7);
        o(dark, -10, 5, 9, 2);
        l(white, 3, [-19, 13], [-19, 19]);
      },
      function haiku({ c, t }) {
        const { g, b, rows, l, o } = brush(c);
        g(-4, 0, 0.13 * sin(7 * t), () => {
          b(white, -16, -23, 32, 49);
          l(rust, 2, [0, -26], [0, -18]);
          o(red, 7, 17, 4);
          for (let i = -1; i <= 1; i++)
            l(dark, 2, [i * 7, -12], [i * 7, 7 - i * 3]);
        });
        for (let i = 0; i < 4; i++) {
          const y = (t + i / 4) % 1;
          o(
            pink,
            (i % 2 ? 29 : -29) + 7 * sin(9 * y),
            -20 + 42 * y,
            6 * sin(PI * y),
            3 * sin(PI * y),
            6 * y,
          );
        }
      },
    ],
  },
  {
    id: "message",
    color: "#69eacf",
    duration: 2020,
    words: {
      es: ["mensaje", "mensajes", "recado", "mensajito", "recados"],
      ca: ["missatge", "missatges", "missatget"],
      en: [
        "message",
        "messages",
        "text me",
        "texting",
        "text message",
        "text messages",
        "texted",
      ],
      ja: ["メッセージ", "メール", "伝言", "でんごん", "便り", "たより"],
    },
    scenes: [
      function pigeon({ c, t }) {
        const { g, l, p, o, b } = brush(c);
        const flap = sin(15 * t),
          glide = ease(t, 0, 1);
        g(-10 + 20 * glide, -0.8 - 2 * flap, -0.045 * cos(15 * t), () => {
          p(
            "#6086a7",
            [-4, 0],
            [-27, -6, -30, -16 - 8 * flap],
            [-11, -13 - 7 * flap, 9, 1],
          );
          p("#638bb6", [-19, 5], [-42, -2], [-39, 9], [-18, 13]);
          o("#b5d3e3", 0, 5, 23, 11);
          o(teal, 14, 2, 10, 10);
          o("#97b6d2", 18, -4, 11);
          o(white, 21, -6, 4);
          o(dark, 22, -6, 2.5);
          p(gold, [28, -7], [37, -3], [27, -2]);
          g(-5, 5, 0.42 + 0.6 * flap, () => {
            p(
              white,
              [7, 0],
              [-1, -11, -15, -14, -31, -12],
              [-28, -6, -24, -5],
              [-29, -3, -16, 0],
              [-15, 7, 3, 10, 7, 0],
            );
            l(blue, 2, [-22, -7], [-12, -3]);
          });
          g(1, 20, 0.18 * cos(11 * t), () => {
            b("#e9974a", -17, -4, 34, 10, 4);
            b(white, -17, -5, 34, 9, 3);
            o(rust, -15, 0, 2, 4);
            b(red, -3, -5, 6, 10);
            o(red, 0, 1, 5);
            o(gold, 0, 1, 2);
          });
        });
      },
      function notification({ c, t, glass }) {
        const { o, rows, g, p, b, l } = brush(c),
          ping = pulse(t, 0.46, 0.17);
        const arrive = ease(t, 0.04, 0.35),
          swipe = ease(t, 0.72, 0.97);
        g(
          13 - 15 * arrive - 20 * swipe,
          6 * (1 - arrive) - 4 * ping,
          -0.085 * swipe,
          () => {
            glass(0, 0, 75, 36, 11, teal);
            g(-22, 0, 0.08 * sin(20 * t), () => {
              b(mint, -11, -8, 22, 16, 3);
              p(teal, [-10, -7], [10, -7], [0, 3]);
              p(white, [-10, -8], [10, -8], [0, -1 - 11 * ping]);
            });
            rows(white, -5, -4, 30 * arrive, 2, 8);
            g(
              32,
              -14,
              0,
              () => {
                o(red, 0, 0, 10);
                o(white, 0, 0, 4);
              },
              ease(t, 0.21, 0.41) + 0.21 * ping,
            );
            if (ping > 0.03) l(gold, 3, [44, -8], [44 + 9 * ping, -9]);
          },
          0.82 + 0.18 * arrive,
        );
      },
    ],
  },
  {
    id: "phone",
    color: "#7cb2fd",
    duration: 2130,
    words: {
      es: ["teléfono", "móvil", "celular", "teléfonos", "móviles", "celulares"],
      ca: ["telèfon", "mòbil", "telèfons", "mòbils"],
      en: [
        "phone",
        "phones",
        "telephone",
        "cellphone",
        "smartphone",
        "cell phone",
        "mobile phone",
      ],
      ja: [
        "電話",
        "でんわ",
        "携帯",
        "けいたい",
        "スマホ",
        "携帯電話",
        "けいたいでんわ",
      ],
    },
    scenes: [
      function mobileCall({ c, t, glass }) {
        const { b, g, l, o, waves } = brush(c),
          ring = sin(42 * t) * pulse(t, 0.48, 0.47);
        g(2 * ring, 0, 0.11 * ring, () => {
          b("#a58ad6", -18, -29, 36, 58, 6);
          b(dark, -16, -27, 32, 53, 6);
          glass(0, -1, 28, 39, 3, blue);
          l(sky, 2.4, [-4, -24], [4, -24]);
          o(white, 0, 22, 2.4);
          o(mint, 0, -1, 12);
          l(dark, 3.4, [-6, -7], [-8, 0, 5, 8, 7, 4]);
          l(dark, 4, [-6, -7], [-3, -4]);
          l(dark, 4, [4, 1], [7, 4]);
        });
        for (const s of sides)
          g(24 * s, 0, 0, () => waves(0, 0, t, gold), s, 1);
      },
      function rotary({ c, t }) {
        const { o, l, p, g, b } = brush(c),
          lift = pulse(t, 0.4, 0.24);
        const ring = sin(38 * t) * pulse(t, 0.21, 0.19);
        l(
          "#b57582",
          3,
          [22, 17],
          [40, 20, 46, -5, 34, -1],
          [26, 3, 37, 10, 39, 3],
          [44, -6, 32, -9 - 5 * lift, 24, -10 - 6 * lift],
        );
        p("#bd4048", [-34, 23], [-24, -9], [24, -9], [34, 23]);
        b(red, -32, 13, 64, 9);
        g(3 * ring, -12 - 5.5 * lift, -0.08 * lift + 0.1 * ring, () => {
          l(red, 11, [-28, 1], [-15, -8, 15, -8, 28, 1]);
          for (const s of sides) b("#f67470", 23 * s - 9, -3, 18, 10, 3);
        });
        g(0, 7, ease(t, 0.22, 0.62) * 2.7 - 2.7 * ease(t, 0.63, 0.89), () => {
          o(white, 0, 0, 14);
          o(gold, 0, 0, 6);
          for (let i = 0; i < 9; i++)
            o(
              i ? dark : blue,
              10 * cos(i * 0.62),
              10 * sin(i * 0.62),
              i ? 2.1 : 3.4,
            );
        });
      },
    ],
  },
  {
    id: "radio",
    color: "#ffc56d",
    duration: 2360,
    words: {
      es: ["radio", "emisora", "emisoras", "radios"],
      ca: ["ràdio", "emissora", "emissores", "ràdios"],
      en: ["radio", "radios", "airwaves", "radio station", "radio stations"],
      ja: ["ラジオ", "放送", "ほうそう", "ラジオ局", "らじおきょく"],
    },
    scenes: [
      function antenna({ c, t }) {
        const { g, l, o, waves } = brush(c);
        for (const s of sides) {
          l(blue, 5, [0, -16], [18 * s, 25]);
          l(sky, 3, [11 * s, 22], [-7 * s, 9], [4 * s, 0]);
          g(10 * s, -13, 0, () => waves(0, 0, t, mint), s, 0.87);
        }
        l(sky, 4, [-21, 25], [21, 25]);
        o(red, 0, -14, 7);
        o(white, 0, -14, 3 + 2 * sin(15 * t));
      },
      function tuner({ c, t }) {
        const { l, b, o, note, g } = brush(c);
        const tune = ease(t, 0.12, 0.47) - 0.35 * ease(t, 0.49, 0.62);
        const play = ease(t, 0.41, 0.58),
          bounce = sin(23 * t) * play;
        g(-5, 0, 0.05 * bounce, () => {
          l(white, 3, [20, -10], [15 - 32 * tune, -12 - 14 * tune]);
          o(gold, 15 - 32 * tune, -12 - 14 * tune, 3);
          b(rust, -32, -12, 64, 37, 6);
          b("#f59756", -32, -14, 64, 36, 6);
          o(dark, -14, 4, 14);
          o(blue, -14, 4, 10 + 2 * bounce);
          o(sky, -14, 4, 4 + bounce);
          b(dark, 4, -8, 22, 10);
          for (let i = 0; i < 4; i++)
            l(white, 1.4, [7 + i * 5, -6], [7 + i * 5, -4]);
          l(gold, 2.7, [7 + 16 * tune, -7], [7 + 16 * tune, 0]);
          for (const s of sides) {
            o(white, 15 + 6 * s, 11, 4.7);
            l(
              rust,
              2,
              [15 + 6 * s, 11],
              [15 + 6 * s + 3 * cos(7 * tune), 11 + 3 * sin(7 * tune)],
            );
          }
        });
        for (let i = 0; i < 2; i++) {
          const u = ease(t, 0.36 + 0.18 * i, 0.8 + 0.18 * i);
          note(
            32 + 13 * u,
            7 - 24 * u,
            sin(PI * u),
            i ? mint : gold,
            0.25 * sin(8 * u),
          );
        }
      },
    ],
  },
];

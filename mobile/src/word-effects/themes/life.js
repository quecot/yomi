const { sin, cos, abs, PI, max, min, sqrt } = Math;
const tau = 2 * PI;
const N = "#282044",
  W = "#fff7dc",
  Y = "#ffce52",
  P = "#fa5582",
  M = "#60e3b6",
  B = "#519ce7",
  C = "#a4f5ff",
  V = "#8363da",
  R = "#ee524d",
  A = "#ff9650",
  D = "#4b3964",
  S = "#ffbc8d",
  G = "#287b75",
  L = "#abed68";
const ramp = (t, a, b) => {
  const x = max(0, min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const hit = (t, a, w) => 1 - ramp(abs(t - a), 0, w);
const pop = (t, d = 0, w = 0.27) =>
  0.012 + 0.988 * ramp(t, d, d + w) + 0.13 * hit(t, d + w, 0.105);
const arch = (x) => 4 * x * (1 - x);
const signs = [-1, 1];

function pen(c) {
  function g(x = 0, y = 0, a = 0, s = 1, h = s) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, h);
  }
  function end() {
    c.restore();
  }
  function paint(f, k, w) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (k) {
      c.strokeStyle = k;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function p(f, k, w, start, ...segments) {
    c.beginPath();
    c.moveTo(...start);
    for (const a of segments) {
      if (a.length === 2) c.lineTo(...a);
      else if (a.length === 4) c.quadraticCurveTo(...a);
      else c.bezierCurveTo(...a);
    }
    if (f) c.closePath();
    paint(f, k, w);
  }
  const l = (k, w, ...seg) => p(null, k, w, ...seg);
  const f = (color, ...seg) => p(color, null, 0, ...seg);
  const shape = (color, ...seg) => p(color, N, 2.2, ...seg);
  function o(color, x, y, rx, ry = rx, k = null, w = 2, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, tau);
    paint(color, k, w);
  }
  function b(color, x, y, w, h, r = 0, k = null, sw = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    paint(color, k, sw);
  }
  function star(x, y, r, color = Y, a = 0) {
    if (r < 0.01) return;
    g(x, y, a, r / 10);
    p(
      color,
      N,
      1.6,
      [0, -10],
      [3, -4],
      [10, -3],
      [5, 2],
      [6, 9],
      [0, 6],
      [-6, 9],
      [-5, 2],
      [-10, -3],
      [-3, -4],
    );
    o(W, -1, -2, 1.8);
    end();
  }
  function shine(x, y, r, color = W, a = 0) {
    if (r < 0.01) return;
    g(x, y, a, r);
    f(
      color,
      [0, -1],
      [0.16, -0.12, 0.83, 0],
      [0.16, 0.12, 0, 1],
      [-0.16, 0.12, -0.83, 0],
      [-0.16, -0.12, 0, -1],
    );
    end();
  }
  function heart(x, y, r, color = P, a = 0) {
    if (r < 0.01) return;
    g(x, y, a, r / 10);
    p(color, N, 1.7, [0, 9], [-21, -5, -7, -15, 0, -7], [7, -15, 21, -5, 0, 9]);
    l("#ffebd9", 2.2, [-7, -4], [-7, -7, -4, -7]);
    end();
  }
  function leaf(x, y, a, r, color = M) {
    g(x, y, a, r / 10);
    p(color, G, 1.2, [0, 0], [-5, -9, 3, -17, 15, -15], [14, -6, 11, 1, 0, 0]);
    l("#e5fa99", 1.7, [0, -1], [6, -8, 10, -10]);
    end();
  }
  function face(x, y, r, t, smile = 1) {
    const blink = hit(t, 0.64, 0.06);
    for (const s of signs) {
      o(N, x + s * 0.43 * r, y, 0.14 * r, (0.2 - 0.16 * blink) * r);
      o("#ff8896", x + s * 0.74 * r, y + 0.23 * r, 0.2 * r, 0.105 * r);
    }
    l(
      N,
      0.16 * r,
      [x - 0.2 * r, y + 0.26 * r],
      [x, y + (0.29 + 0.27 * smile) * r, x + 0.2 * r, y + 0.26 * r],
    );
  }
  function rays(x, y, r, t, color = Y, n = 8) {
    for (let i = 0; i < n; i++) {
      const a = t + (i * tau) / n,
        d = r * (1.2 + 0.08 * cos(i * 3 + t * 13));
      l(
        color,
        2.5,
        [x + r * cos(a), y + r * sin(a)],
        [x + d * cos(a), y + d * sin(a)],
      );
    }
  }
  return { g, end, p, l, f, shape, o, b, star, shine, heart, leaf, face, rays };
}

export default [
  {
    id: "life",
    color: "#72ecaf",
    duration: 2350,
    words: {
      es: ["vida", "vidas", "mi vida", "la vida", "de por vida"],
      ca: ["vida", "vides", "la vida", "vida meva", "tota la vida"],
      en: ["life", "lives", "lifetime", "lifetimes", "lifespan"],
      ja: [
        "命",
        "いのち",
        "人生",
        "じんせい",
        "生命",
        "せいめい",
        "一生",
        "いっしょう",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, b, o, shape, l, heart } = pen(c);
        const sway = 0.16 * sin(9 * t),
          wake = ramp(t, 0.16, 0.38) - ramp(t, 0.73, 0.91);
        o("#62548266", 0, 26, 33, 3);
        g(0, 1, sway);
        for (const s of signs) l("#a65a49", 5, [19 * s, 11], [23 * s, 21]);
        l(N, 7, [-35, 15], [0, 35, 35, 15]);
        l(A, 4, [-35, 15], [0, 35, 35, 15]);
        g(-3, -5, -0.11, 0.94);
        o("#89d9ff", 7, 1, 21, 14, N, 2.3);
        shape(C, [3, -11], [19, -17, 29, -4, 27, 5], [18, 4, 10, 1, 3, -11]);
        o("#fff3df", -10, -7, 17, 16, N, 2);
        o(S, -10, -7, 14, 13, N, 1.6);
        l(
          "#a85641",
          2.8,
          [-16, -18],
          [-6, -23, -5, -13, -11, -14],
          [-14, -15, -11, -18, -10, -17],
        );
        for (const s of signs) {
          const x = -10 + s * 5.9;
          o(N, x, -7, 1.9, 0.85 + 1.9 * wake);
          o("#fa857d", x + s * 2, -3, 3, 1.8);
        }
        o("#c25360", -10, -1, 2.3 + wake, 2);
        end();
        shape(
          "#9e5166",
          [-34, 3],
          [34, 3],
          [33, 12, 26, 17, 14, 17],
          [-16, 17],
          [-28, 17, -33, 9, -34, -1],
        );
        b("#ebb96f", -37, 1, 74, 6, 3, N);
        for (let j = -2; j <= 2; j++) b("#ffe29c", j * 10 - 2, 8, 4, 6, 2);
        end();
        heart(27, -15 - 4 * wake + sin(12 * t), 6 + 2 * wake, P, 0.16);
      },
      ({ c, t, ink }) => {
        const { g, end, l, b, shape, o, leaf, face } = pen(c);
        const sprout = ramp(t, 0.04, 0.44),
          x = 5 * sin(7 * t) * sprout,
          y = 5 - 21 * sprout;
        ink?.({ y: -0.03 * sprout });
        o("#52284666", 0, 24, 23, 3);
        l(G, 5, [0, 11], [x - 3, 0, x, y]);
        for (const s of signs) {
          const k = pop(t, 0.06 + 0.05 * s, 0.28);
          g(x * 0.55, 1 + s * 3, 0.14 * sin(12 * t + s), s * k, k);
          leaf(0, 0, 0.26, 14, s < 0 ? L : M);
          end();
        }
        g(x, y, 0.5 * sin(5 * t), 0.84 * pop(t, 0.29, 0.18));
        for (let j = 0; j < 5; j++) {
          c.rotate(tau / 5);
          o(P, 0, -7, 5, 6, N, 1.7);
        }
        o(Y, 0, 0, 6, 6, N, 1.9);
        o(W, -2, -2, 2);
        end();
        shape("#cc593e", [-16, 7], [16, 7], [12, 24], [-12, 24]);
        b(A, -19, 3, 38, 7, 3, N);
        face(0, 15, 8, t);
      },
      ({ c, t, glass }) => {
        const { l, b, heart } = pen(c),
          beat = hit(t, 0.21, 0.105) + hit(t, 0.48, 0.11) + hit(t, 0.75, 0.11);
        glass(0, 0, 91, 44, 11, "#326288");
        b("#1b3555", -40, -16, 80, 32, 6);
        const pts = [];
        for (let i = 0; i <= 36; i++) {
          const x = 2 * i - 36,
            d = (x - 33 * t * 3 + 140) % 35;
          pts.push([
            x,
            1 - 14 * hit(d, 14, 4) + 10 * hit(d, 19, 4) - 3 * hit(d, 5, 4),
          ]);
        }
        l("#228b90", 5, ...pts);
        l(M, 2.6, ...pts);
        heart(-26, -4, 11 + 4.1 * beat, R, -0.1);
      },
      ({ c, t }) => {
        const { shape, l, o, g, end, face } = pen(c),
          emerge = ramp(t, 0.09, 0.42);
        const bob = sin(16 * t),
          tilt = 0.035 * bob * (1 - emerge);
        o("#482d5655", 0, 24, 26, 3);
        g(0, 4 - 8 * emerge + 1.2 * bob, tilt, 0.91);
        for (const s of signs) {
          g(s * 14, 5, s * (0.7 + 0.53 * bob), s, 1);
          shape(Y, [0, -5], [15, -7, 22, 10, 14, 9], [5, 12, 0, 6]);
          end();
        }
        o(Y, 0, 0, 19, 17, N, 2.4);
        face(0, -2, 14, t);
        shape(A, [-5, 2], [5, 2], [0, 7]);
        g(1, -13 - 3 * emerge, 0.2 * bob);
        shape(W, [-12, 1], [-8, -12, 8, -12, 12, 1], [5, -2], [1, 2], [-4, -2]);
        end();
        end();
        shape(
          W,
          [-22, 4],
          [-12, 11],
          [-6, 5],
          [1, 12],
          [9, 6],
          [14, 11],
          [22, 4],
          [20, 33, -19, 32, -22, 4],
        );
        l("#eca269", 3, [-12, 18], [-6, 23, 4, 22]);
      },
      ({ c, t }) => {
        const { g, end, b, l, o, shape, heart } = pen(c);
        const press = hit(t, 0.39, 0.12),
          wobble = hit(t, 0.56, 0.17) * sin(32 * t);
        g(0, 4 + press, 0.035 * wobble);
        shape(
          V,
          [-27, -10],
          [-15, -13, 15, -13, 27, -10],
          [41, -10, 49, 26, 36, 22],
          [28, 22, 24, 10, 18, 10],
          [-18, 10],
          [-24, 10, -28, 22, -36, 22],
          [-49, 26, -41, -10, -27, -10],
        );
        b("#b7a5ff", -36, -8, 72, 15, 6);
        b(N, -33, -2, 13, 5, 1);
        b(N, -29, -6, 5, 13, 1);
        o(R, 30, -3, 4 - press, 4 - press, N, 1.6);
        o(Y, 22, 3, 3.5, 3.5, N, 1.6);
        l(N, 3, [-6, 0], [-2, 0]);
        l(N, 3, [3, 0], [7, 0]);
        end();
        for (let i = 0; i < 3; i++) {
          const k = pop(t, i * 0.17, 0.16);
          heart(
            (i - 1) * 20,
            -16 - 3 * hit(t, i * 0.17 + 0.16, 0.12),
            7.9,
            "#675382",
          );
          heart(
            (i - 1) * 20,
            -16 - 3 * hit(t, i * 0.17 + 0.16, 0.12),
            8 * k,
            R,
          );
        }
      },
    ],
  },
  {
    id: "world",
    color: "#58d8ee",
    duration: 2460,
    words: {
      es: ["mundo", "mundos", "el mundo", "planeta tierra", "por el mundo"],
      ca: ["món", "mons", "el món", "planeta terra", "arreu del món"],
      en: [
        "world",
        "worlds",
        "planet earth",
        "the globe",
        "worldwide",
        "around the world",
      ],
      ja: [
        "世界",
        "せかい",
        "この世",
        "このよ",
        "地球",
        "ちきゅう",
        "世界中",
        "せかいじゅう",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, o, f, l, b, shine } = pen(c),
          a = 7 * t - 1.85;
        const satellite = () => {
          g(40 * cos(a), 12 * sin(a) - 6 * cos(a), 0.36 * sin(a));
          l(W, 2, [-11, 0], [11, 0]);
          for (const s of signs) b(B, s * 9 - 4, -5, 8, 10, 1, N, 1.6);
          b(Y, -4, -6, 8, 12, 2, N);
          o(W, 0, -3, 1.6);
          end();
        };
        o(null, 0, 0, 45, 12, "#a9d9f5", 1.6, -0.14);
        if (sin(a) < 0) satellite();
        g(0, 0, -0.24);
        o(B, 0, 0, 24, 24, N, 2.8);
        c.clip();
        for (let i = -1; i < 2; i++) {
          g(i * 58 + 24 * (0.5 - t), 0, 0);
          f(
            L,
            [-27, -12],
            [-12, -28, -2, -19, 0, -14],
            [-11, -11, -5, -3, -15, 0],
            [-18, 5, -28, 0, -27, -12],
          );
          f(
            M,
            [-15, -2],
            [-1, -2, 1, 6, -4, 10],
            [-10, 14, -7, 19, -14, 22],
            [-13, 10, -22, 6, -15, -2],
          );
          f(
            L,
            [4, -14],
            [14, -22, 24, -14, 29, -11],
            [27, -4, 23, -5, 18, 0],
            [17, 7, 11, 10, 10, 16],
            [3, 14, 6, 6, 2, 4],
            [-2, -3, 3, -7, 10, -6],
          );
          end();
        }
        l(C, 2.5, [-17, -10], [-14, -16, -7, -18]);
        l("#34569e88", 5, [22, 6], [13, 24, -8, 21]);
        end();
        if (sin(a) >= 0) satellite();
        shine(-33, -17, 4 + 2 * sin(18 * t));
      },
      ({ c, t }) => {
        const { g, end, p, shape, l, f, o } = pen(c),
          spread = 0.39 + 0.61 * ramp(t, 0.04, 0.38),
          wobble = sin(8 * t);
        g(0, 0, 0.035 * wobble, spread, 1);
        for (let i = -1; i < 2; i++) {
          const x = i * 30,
            d = (i === 0 ? 1 : -1) * (6 + 2 * wobble);
          shape(
            i === 0 ? "#67afdc" : "#a9e4fa",
            [x - 15, -18 + d * 0.5],
            [x + 15, -18 - d * 0.5],
            [x + 15, 19 - d * 0.5],
            [x - 15, 19 + d * 0.5],
          );
        }
        f(
          G,
          [-43, -12],
          [-38, -19, -19, -13, -15, -12],
          [-9, -2, -24, -6, -23, 2],
          [-28, 8, -38, 2, -43, -12],
        );
        f(G, [-25, 3], [-17, -1, -7, 8, -10, 11], [-16, 13, -13, 19, -20, 17]);
        f(
          G,
          [2, -11],
          [11, -17, 29, -17, 42, -10],
          [42, -2, 32, -4, 28, 4],
          [25, 1, 13, -4, 13, 4],
          [12, 15, 6, 17, 4, 9],
          [-2, -1, 1, -2, 6, -5],
        );
        o(G, 34, 10, 6, 4);
        for (let i = 0; i < 3; i++)
          l("#f5fafaa8", 1.4, [-15 + 30 * i, -13], [-15 + 30 * i, 14]);
        for (let i = 0; i < 10; i++) {
          const v = i / 10;
          o(W, -32 + 59 * v, 5 - 14 * sin(v * PI), 1.45);
        }
        const v = ramp(t, 0.15, 0.81);
        g(-32 + 59 * v, 6 - 14 * sin(v * PI), 0.16 * wobble);
        shape(R, [0, 2], [-21, -22, 21, -22, 0, 2]);
        o(W, 0, -10, 3.6);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, l, o, b } = pen(c),
          a = 2 * PI * t;
        b(D, -22, 20, 44, 7, 3, N);
        b(Y, -16, 20, 32, 2.5, 1);
        l(N, 7, [0, 21], [0, 14]);
        g(0, -4, 0.39 + 0.09 * sin(a));
        l(Y, 3, [0, -24], [0, 22]);
        l(Y, 4, [0, -22], [31, -22, 31, 22, 0, 22]);
        o("#24749a", 0, 0, 19.5, 19.5, N, 2.2);
        for (let i = 0; i < 4; i++) {
          const y = (i - 1.5) * 7,
            r = sqrt(19 * 19 - y * y);
          l(M, 1.6, [-r, y], [0, y + 3, r, y]);
        }
        for (let i = 0; i < 3; i++) {
          const x = 25 * cos(a + (i * PI) / 3);
          l(C, 1.65, [0, -19], [x, -16, x, 16, 0, 19]);
        }
        o(Y, 0, -21.5, 3, 3, N, 1.4);
        o(Y, 0, 21.5, 3, 3, N, 1.4);
        end();
      },
      ({ c, t }) => {
        const { g, end, l, shape, o, heart } = pen(c),
          raise = ramp(t, 0.05, 0.41),
          bob = cos(10 * t);
        g(0, 6 - 11 * raise + 1.9 * bob, -0.13 * sin(t * 6));
        o("#53cbf0", 0, 0, 18, 18, N, 2.3);
        o(M, -7, -4, 7, 11, null, 0, 0.45);
        o(M, 9, 4, 6, 9, null, 0, 0.53);
        heart(0, 0, 10 + 2 * hit(t, 0.54, 0.12));
        end();
        for (const s of signs) {
          g(s * (26 + 7 * (1 - raise)), 10, 0, s, 1);
          shape(
            s < 0 ? S : "#c9825f",
            [-12, 10],
            [-20, 8, -26, 2, -22, 0],
            [-20, -2, -9, 2, -6, -5],
            [-3, -15, -2, -15, 1, -12],
            [4, -8, -1, 0, 1, 0],
            [7, -7, 3, -18, 8, -24],
            [18, -21, 15, 6, 4, 10],
          );
          l("#934e45", 2.2, [-11, 4], [-2, 1, 0, -2]);
          shape(V, [-13, 8], [5, 6], [8, 15], [-13, 17]);
          o(Y, 3, 11, 1.9);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, o, l, f, shape } = pen(c);
        shape(
          "#168a9b",
          [-47, 24],
          [0, -9, 47, 24],
          [20, 29, -20, 29, -47, 24],
        );
        f(M, [-39, 22], [-22, 13, -8, 12], [0, 20, -15, 17, -10, 25]);
        for (let j = 0; j < 5; j++) {
          const i = j - 2,
            x = i * 19,
            wave = sin(t * 10 - i * 0.95),
            y = 10 + i * i * 2.7;
          const skin = [S, "#ac6554", "#f8ce8f", "#bd7758", S][j];
          g(x, y, i * 0.13, 0.85, 1 + 0.13 * wave);
          l(N, 4, [-4, 0], [-3, -9], [3, -9], [4, 0]);
          l(
            skin,
            4,
            [-12, -16 + 3 * wave],
            [0, -11],
            [12, -16 + 3 * sin(t * 10 - i * 0.95 - 1)],
          );
          shape([B, P, Y, M, A][j], [-6, -4], [-5, -15], [4, -15], [6, -4]);
          o(skin, 0, -20, 6.3, 6.3, N, 1.7);
          f(
            D,
            [-6, -20],
            [-7, -29, 5, -30, 6, -22],
            [1, -21, -3, -25, -6, -20],
          );
          o(N, -2, -19, 1);
          o(N, 2, -19, 1);
          end();
        }
      },
    ],
  },

  {
    id: "future",
    color: "#89e8ff",
    duration: 2320,
    words: {
      es: [
        "futuro",
        "futura",
        "futuros",
        "futuras",
        "porvenir",
        "lo que vendrá",
      ],
      ca: [
        "futur",
        "futura",
        "futurs",
        "futures",
        "esdevenidor",
        "el que vindrà",
      ],
      en: [
        "future",
        "futures",
        "the years ahead",
        "what lies ahead",
        "what will be",
      ],
      ja: ["未来", "みらい", "将来", "しょうらい", "近未来", "きんみらい"],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, o, l, b, f } = pen(c),
          thruster = sin(34 * t),
          x = 18 * t - 8;
        o("#6854906e", x, 23, 26 + 3 * thruster, 3);
        g(x, -2 + 3 * sin(9 * t), -0.09 + 0.06 * sin(7 * t), 0.96);
        for (const s of signs) {
          f(C, [19 * s - 6, 7], [19 * s, 24 + thruster * 3], [19 * s + 6, 7]);
          b(D, 19 * s - 9, 6, 18, 7, 3, N);
          b(M, 19 * s - 5, 10, 10, 3, 1.5);
        }
        shape(B, [-22, -3], [-17, -24, 10, -26, 19, -2]);
        l(C, 3, [-14, -9], [-9, -15, -2, -15]);
        shape(
          "#e4edff",
          [-36, -12],
          [-21, -5],
          [20, -5],
          [44, -4, 43, 5, 30, 8],
          [-25, 8],
          [-36, 4],
        );
        b("#9479da", -29, 2, 53, 4, 2);
        o(Y, 31, 0, 6, 3);
        l(P, 4, [-32, -1], [-24, -1]);
        end();
        for (let i = 0; i < 3; i++)
          l(C, 2, [-49 + 4 * sin(16 * t + i), i * 10 - 8], [-41, i * 10 - 8]);
      },
      ({ c, t }) => {
        const { g, end, b, o, l, shine, f } = pen(c);
        o("#5140a1", 0, -4, 23, 23, N, 2.6);
        o("#8363da", 0, -6, 20, 18);
        o("#ffc998", 5, -10, 8 + 2 * sin(7 * t));
        for (let i = -2; i <= 2; i++) {
          const height =
            [12, 19, 27, 13, 17][i + 2] *
            (0.55 + 0.45 * ramp(t, 0.055 * (i + 2), 0.31 + 0.055 * (i + 2)));
          g(i * 6.4, 11);
          b(D, -3.4, -height, 6.8, height, 1);
          if (i === 0) l(C, 1.7, [0, -height], [0, -height - 5]);
          for (let j = 3; j < height; j += 5)
            b((j + i) % 2 ? C : Y, -1.7, -height + j, 3.4, 2, 1);
          end();
        }
        f(
          "#f0faff88",
          [-19, -8],
          [-18, -18, -9, -23, -3, -21],
          [-8, -15, -15, -15, -19, -8],
        );
        b(D, -17, 13, 34, 8, 3, N);
        b(Y, -22, 19, 44, 7, 3, N);
        o(P, 0, 20, 4, 4, N, 1.7);
        for (const s of signs)
          shine(
            (31 + 3 * sin(t * 9)) * s,
            s * 10,
            5 + 3 * cos(14 * t + s),
            C,
            t,
          );
      },
      ({ c, t }) => {
        const { g, end, o, l, b, shape } = pen(c);
        const arrive = ramp(t, 0.01, 0.34),
          bow = hit(t, 0.61, 0.24),
          blink = hit(t, 0.34, 0.07) + 0.92 * bow;
        g(-25 + 12 * arrive, 1 + 0.9 * sin(t * 10));
        b(V, -6, 12, 12, 8, 2, N);
        b("#deeaff", -16, 15, 34, 10, 4, N);
        for (const s of signs) o(s === 1 ? M : P, s * 6, 20, 2.4);
        g(0, 1 + bow * 3, 0.11 * bow - 0.06 * cos(t * 10), 0.79);
        const a = 6 * sin(t * 14);
        l(N, 4, [0, -14], [a, -28]);
        o(P, a, -28, 4, 4, N);
        for (const s of signs) {
          b(V, s * 29 - 5, -8, 10, 18, 4, N);
          b(C, s * 29 - 2, -4, 4, 10, 2);
        }
        b("#dfeaff", -27, -17, 54, 36, 14, N, 2.5);
        b("#21426b", -22, -12, 44, 26, 10, N);
        for (const s of signs) {
          b(M, s * 10 - 3, -7 + blink * 4, 6, 10 - 8 * blink, 3);
          l(P, 2.7, [s * 15, 6], [s * 12, 6]);
        }
        l(C, 2.3, [-4, 5], [0, 10, 4, 5]);
        end();
        const y = 16 - 9 * ramp(t, 0.22, 0.49) + bow;
        l(N, 10, [15, 20], [33, 20], [41, y + 3]);
        l(V, 6, [15, 20], [33, 20], [41, y + 3]);
        g(43, y);
        b(Y, -17, 0, 36, 5, 2, N);
        o(null, 10, -8, 5, 5, W, 3);
        shape("#fff4d1", [-11, -15], [11, -15], [10, 1, -10, 4, -11, -15]);
        o("#803c37", 0, -14, 9, 2);
        for (const s of signs)
          l(C, 2, [3 * s, -18], [3 * s + 5 * sin(15 * t + s), -23, 4 * s, -28]);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, o, shape, b, l, f, star } = pen(c);
        const dream = ramp(t, 0.07, 0.37),
          smile = hit(t, 0.51, 0.23);
        g(-32, 6 - 3 * smile, 0.12 * (1 - dream));
        shape(P, [-13, 19], [-12, 4, 9, 3, 13, 19]);
        o(S, -13, -2, 4, 5, N);
        o(S, 0, -3, 15, 15, N, 2.2);
        shape(
          "#834232",
          [-15, 1],
          [-21, -19, -9, -21, -4, -19],
          [7, -24, 17, -15, 16, -10],
          [9, -9, 5, -12, 3, -14],
          [4, -9, -3, -6, -6, -5],
          [-6, -9],
          [-11, -6, -12, -2, -15, 1],
        );
        for (const x of [-4, 8]) {
          o(N, x + dream, -4 - dream, 2, 2.7);
          o(W, x + 0.5, -6, 1);
        }
        o("#ff827b", -8, 1, 3, 1.8);
        l("#8e3c42", 2.3, [-1, 2], [3, 6 + 3 * smile, 7, 1]);
        end();
        for (let i = 0; i < 2; i++)
          o(
            W,
            -15 + 7 * i,
            -12 - 7 * i,
            (2.4 + i) * ramp(t, i * 0.07, 0.16 + 0.07 * i),
          );
        g(23, -3 + 1.6 * sin(t * 9), 0, 0.22 + 0.78 * dream);
        const cloud = [
          [-25, 7],
          [-38, 1, -31, -15, -23, -14],
          [-22, -25, -9, -27, -4, -21],
          [6, -30, 24, -23, 24, -13],
          [37, -12, 37, 4, 30, 7],
          [34, 21, 20, 27, 9, 21],
          [3, 29, -13, 27, -15, 21],
          [-26, 23, -35, 15, -25, 7],
        ];
        shape("#434881", ...cloud);
        l(W, 3, ...cloud);
        star(22, -6, 5, Y, 0.28 + 0.5 * t);
        star(-21, 7, 4, C, -t);
        g(0, 1, 0.09 * sin(10 * t));
        b(W, -11, 8, 22, 12, 4, N);
        b(B, -7, 13, 14, 5, 1.5);
        for (const s of signs) b(A, 15 * s - 3, -6, 6, 10, 2, N);
        o(W, 0, -2, 16, 16, N, 2.2);
        o("#216796", 0, -1, 13, 12, N);
        o(S, 0, 1, 10, 9, N, 1.5);
        f(
          "#834232",
          [-10, 0],
          [-9, -11, 7, -11, 10, -2],
          [2, -5],
          [-3, -2],
          [-4, -5],
        );
        for (const s of signs) o(N, s * 4, 1, 1.5, 2);
        l("#8e3c42", 1.7, [-2, 5], [0, 7, 3, 5]);
        l(C, 2.5, [-9, -6], [-7, -10, -4, -10]);
        end();
        end();
      },
      ({ c, t, fran }) => {
        const { g, end, o, l, b, shape, f } = pen(c);
        const older = ramp(t, 0.1, 0.43),
          nod = hit(t, 0.59, 0.13);
        fran(
          -27,
          2 + 2 * nod,
          1.09,
          0.14 - 0.24 * older,
          older < 0.84 ? "think" : "surprise",
        );
        g(22, 0, -0.02);
        b("#9d5442", -27, 20, 54, 8, 3, N);
        b("#ce734d", -24, -28, 48, 52, 5, N, 2.4);
        b("#ffbd73", -22, -26, 44, 49, 4);
        b("#87d4e9", -20, -24, 40, 45, 3, "#975039", 2);
        g();
        c.clip();
        fran(0, -1 + nod, 1.04, -0.06 + 0.06 * older, "smile");
        g(0, -5 + nod, 0.07);
        c.globalAlpha *= older;
        shape(
          "#e3e3ed",
          [-15, 1],
          [-18, -6, -17, -12, -11, -12],
          [-9, -11, -8, -9, -7, -9],
          [1, -11, 4, -14, 10, -12],
          [16, -14, 18, -6, 14, 1],
          [12, -10, 8, -7, 5, -9],
          [-2, -5, -4, -9, -8, -6],
          [-14, -7, -13, 0, -15, 1],
        );
        f(
          S,
          [-11, -10],
          [-16, -21, 13, -23, 12, -11],
          [6, -2, -6, -8, -11, -10],
        );
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          shape(
            "#c1c6d4",
            [10, -12],
            [15, -15, 20, -8, 15, 2],
            [13, 4, 12, -3, 11, -4],
            [9, -7, 12, -7, 10, -12],
          );
          l(W, 2.4, [13, -9], [15, -7, 15, -5]);
          end();
        }
        l("#c38274", 1.6, [-5, -14], [2, -12, 6, -14]);
        l("#c38274", 1.6, [-4, -10], [0, -9, 4, -10]);
        shape(
          "#edf2ff",
          [-14, 3],
          [-9, 13, 8, 13, 14, 3],
          [15, 15, 10, 20, 5, 20],
          [1, 26, -5, 23, -6, 21],
          [-12, 21, -17, 12, -14, 3],
        );
        for (const s of signs)
          f(
            "#afacbd",
            [0, 5],
            [s * 4, 1, s * 7, 7, s * 10, 6],
            [s * 7, 11, 1, 9, 0, 5],
          );
        l("#754546", 1.8, [-3, 10], [0, 13, 3, 10]);
        end();
        l("#ffffffa0", 3.2, [-21, -10], [-12, -24]);
        l("#ffffffa0", 2, [10, 21], [21, 3]);
        end();
        l("#ffa870", 2.5, [-22, 24], [22, 24]);
        end();
      },
    ],
  },
  {
    id: "freedom",
    color: "#9de5ff",
    duration: 2340,
    words: {
      es: [
        "libertad",
        "libre",
        "libres",
        "libérame",
        "ser libre",
        "liberación",
      ],
      ca: [
        "llibertat",
        "lliure",
        "lliures",
        "allibera’m",
        "ser lliure",
        "alliberament",
      ],
      en: [
        "freedom",
        "free",
        "liberty",
        "set me free",
        "break free",
        "liberation",
        "set you free",
      ],
      ja: [
        "自由",
        "じゆう",
        "自由に",
        "解放",
        "解き放つ",
        "ときはなつ",
        "自由自在",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, o, l, b, f, shape } = pen(c);
        const open = ramp(t, 0.04, 0.35),
          flight = ramp(t, 0.13, 0.95);
        g(-21, 0);
        o(null, 0, -21, 5, 5, Y, 2.8);
        l(N, 6, [-18, 20], [-18, -4], [-18, -27, 18, -27, 18, -4], [18, 20]);
        for (const s of signs)
          l(
            Y,
            2.8,
            [s * 18, 20],
            [s * 18, -5],
            [s * 17, -22, 0, -18],
            [s * 8, -15, s * 8, 20],
          );
        b(A, -22, 17, 44, 8, 3, N);
        b(Y, -18, 18, 36, 2, 1);
        g(9, 6, 0, 1 - 1.7 * open, 1);
        b(null, 0, -9, 12, 19, 1, Y, 2.6);
        l(Y, 2, [6, -8], [6, 9]);
        end();
        end();
        g(-21 + 58 * flight, 6 - 13 * flight + 1.4 * cos(14 * t), -0.18);
        shape(
          C,
          [-9, -1],
          [-23, -8],
          [-18, 4],
          [-23, 7],
          [-7, 7],
          [6, 15, 13, 5, 12, -3],
          [12, -11, 4, -11, 1, -6],
        );
        f(A, [12, -4], [19, -1], [11, 1]);
        o(N, 7, -4, 1.8);
        g(-3, 2, 0.82 * sin(19 * t));
        shape(W, [3, -2], [-4, -13, -15, -7, -21, -15], [-21, -1, -6, 9, 3, 1]);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, shine } = pen(c),
          snap = ramp(t, 0.29, 0.43),
          r = hit(t, 0.46, 0.22);
        for (const s of signs) {
          g(s * (6 + 5 * snap + 2 * r), s * 6 * snap, 0.23 * snap, s, 1);
          for (let j = 2; j > 0; j--) {
            o(null, 15 * j, 0, 9, 6, N, 7.4, j % 2 ? 0.3 : -0.3);
            o(
              null,
              15 * j,
              0,
              9,
              6,
              j === 1 ? "#c8d7f2" : B,
              4,
              j % 2 ? 0.3 : -0.3,
            );
          }
          const q = [
            [0, -7],
            [15, -9, 16, 9, 1, 7],
            [-6, 7, -7, 3],
            [-8 + 2 * snap, -2],
          ];
          l(N, 8, ...q);
          l(C, 4.5, ...q);
          end();
          l(Y, 3, [6 * s, -12], [s * (11 + 8 * r), -14 - 6 * r]);
          l(P, 3, [5 * s, 13], [s * (8 + 7 * r), 18 + 5 * r]);
        }
        shine(0, 0, 15 * r, Y, 0.28);
      },
      ({ c, t }) => {
        const { g, end, l, f, shape, b } = pen(c);
        const rise = ramp(t, 0.13, 0.85),
          release = ramp(t, 0.18, 0.4),
          x = -8 + 39 * rise;
        const y = 4 - 15 * rise + 2 * sin(10 * t),
          endX = -32 + 17 * release + 8 * rise,
          endY = 4 - 11 * release;
        l(W, 1.9, [x - 4, y + 5], [x - 9, 24, endX + 10, 9, endX, endY]);
        for (let j = 0; j < 4; j++) {
          const a = 0.16 + j * 0.215,
            v = 1 - a;
          const xx =
            v ** 3 * (x - 4) +
            3 * v * v * a * (x - 9) +
            3 * (endX + 10) * v * a * a +
            endX * a ** 3;
          const yy =
            v ** 3 * (y + 5) + 72 * v * v * a + 27 * v * a * a + endY * a ** 3;
          g(xx, yy, 0.63 * sin(16 * t - j), 0.8);
          shape(
            j % 2 ? Y : P,
            [-6, -4],
            [0, -1],
            [6, -4],
            [6, 4],
            [0, 1],
            [-6, 4],
          );
          end();
        }
        g(x, y, 0.44 + 0.2 * sin(8 * t));
        shape(P, [0, -16], [19, -4], [0, 22], [-19, -4]);
        f(Y, [0, -15], [17, -4], [0, -4]);
        f(C, [-17, -4], [0, -4], [0, 19]);
        l(N, 1.6, [-18, -4], [18, -4]);
        l(N, 1.6, [0, -16], [0, 20]);
        end();
        g(-40, 9 + release, -0.23 * release);
        shape(
          S,
          [-12, 8],
          [-8, -1, -10, -13, -4, -13],
          [0, -13, -2, -3, 0, -4],
          [10 + 6 * release, -9 - 4 * release],
          [14 + 8 * release, -8, 5 + 13 * release, 0],
          [18 + 6 * release, -2, 12 + 8 * release, 4],
          [1, 12, -7, 11, -12, 8],
        );
        l("#b86555", 2, [-1, 1], [8 + 6 * release, -3]);
        b(V, -19, 4, 13, 12, 3, N);
        end();
      },
    ],
  },

  {
    id: "destiny",
    color: "#ff899f",
    duration: 2460,
    words: {
      es: [
        "destino",
        "destinos",
        "mi destino",
        "destinado",
        "destinados",
        "destinada",
        "destinadas",
      ],
      ca: [
        "destí",
        "destins",
        "el meu destí",
        "destinat",
        "destinats",
        "destinada",
        "destinades",
      ],
      en: ["destiny", "fate", "fated", "destined", "meant to be"],
      ja: ["運命", "うんめい", "宿命", "しゅくめい", "定め", "さだめ"],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, l, shape, b } = pen(c),
          draw = ramp(t, 0, 0.42),
          sway = 3 * sin(9 * t);
        const gap = 19 + 6 * draw;
        const depth = 10 + 9 * draw + sway;
        const line = [
          [-gap, -4],
          [-18, -2, -16, -2, -15, -7],
          [-14, -18, -6, -18, 0, -9],
          [6, -18, 14, -18, 15, -7],
          [17, 2, 7, 10, 0, depth],
          [-7, 10, -17, 2, -15, -7],
        ];
        l("#8e224b", 5, [15, -7], [16, -2, 18, -2, gap, -4]);
        l("#ff4869", 3, [15, -7], [16, -2, 18, -2, gap, -4]);
        l("#8e224b", 5, ...line);
        l("#ff4869", 3, ...line);
        for (const s of signs) {
          g(s * gap, 0, s * 0.055 * sin(10 * t), s, 1);
          shape(
            s === 1 ? S : "#cc8966",
            [20, 17],
            [7, 16],
            [0, 10],
            [-4, -11],
            [-4, -19, 4, -19, 5, -11],
            [7, -4],
            [20, -5],
            [26, -2, 24, 12],
          );
          for (let j = 0; j < 3; j++)
            l("#8e5449", 1.7, [8 + j * 5, -3], [9 + j * 5, 3]);
          b(P, -5, -7, 12, 5, 2, N, 1.3);
          b(V, 16, 10, 12, 12, 3, N);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, b, l, star, o, shine } = pen(c);
        for (const s of signs) {
          const k = ramp(t, 0.06, 0.41);
          g(s * (7 + 14 * k), 3, -s * 0.32 * k);
          b("#5d438d", -13, -19, 26, 38, 4, N);
          b(null, -10, -16, 20, 32, 2, "#bd91f5", 1.5);
          for (let i = -1; i <= 1; i++) o(M, 0, 9 * i, 2.2);
          end();
        }
        const a = cos(PI * ramp(t, 0.01, 0.41));
        g(0, -2, 0.1 * sin(9 * t), 0.03 + abs(a), 1);
        b(Y, -16, -23, 32, 46, 4, N, 2.5);
        b("#533589", -13, -20, 26, 40, 3);
        if (a < 0) {
          o(P, 0, 0, 10);
          star(0, -2, 10, Y, 1.3 * t);
          for (const s of signs) l(W, 1.7, [-5, s * 15], [5, s * 15]);
        } else o(M, 0, 0, 6);
        end();
        for (const s of signs)
          shine(39 * s, -12 * s, 3 + 4 * abs(sin(8 * t)), C);
      },
      ({ c, t }) => {
        const { g, end, l, o, shape, heart } = pen(c);
        const crack = ramp(t, 0.11, 0.35),
          reveal = ramp(t, 0.24, 0.52);
        o("#64425a70", 0, 23, 46, 3.5);
        for (const s of signs) {
          g(
            (1 + 21 * crack) * s,
            4 + 2 * crack - 4 * arch(crack),
            0.39 * s * crack,
            s,
            1,
          );
          shape(
            "#e28b39",
            [0, -19],
            [21, -20, 35, -3, 27, 12],
            [23, 23, 12, 9, 10, 3],
            [4, 7, -2, 6],
            [1, 0],
            [-2, -7],
            [2, -11],
          );
          shape(
            "#ffca66",
            [0, -19],
            [14, -22, 31, -9, 28, 8],
            [21, 1, 12, 2, 6, -5],
            [2, -3],
            [-1, -8],
            [2, -12],
          );
          l(W, 2.7, [7, -15], [17, -15, 21, -8]);
          l("#a05a32", 2.2, [12, 6], [15, 2, 23, 9]);
          end();
        }
        g(0, 2 - 14 * reveal, -0.16 + 0.05 * sin(11 * t), 0.08 + 0.92 * reveal);
        shape(
          W,
          [-24, -8],
          [-13, -13, 9, -4, 25, -10],
          [27, 9],
          [8, 16, -7, 5, -25, 10],
        );
        for (const s of signs) l("#d89b66", 2, [13 * s, -2], [20 * s, -3]);
        heart(0, 0, 8 + 1.7 * hit(t, 0.61, 0.14), P);
        end();
        for (const s of signs)
          l(Y, 2.9, [s * 30, -14], [s * (32 + 6 * reveal), -16 - 6 * reveal]);
      },
    ],
  },

  {
    id: "forever",
    color: "#deb1ff",
    duration: 2540,
    words: {
      es: [
        "para siempre",
        "eternidad",
        "eterno",
        "eterna",
        "por siempre",
        "eternamente",
        "para toda la vida",
      ],
      ca: [
        "per sempre",
        "eternitat",
        "etern",
        "eterna",
        "eternament",
        "per a tota la vida",
        "per sempre més",
      ],
      en: [
        "forever",
        "eternity",
        "eternal",
        "eternally",
        "evermore",
        "forevermore",
        "for ever",
      ],
      ja: [
        "永遠",
        "えいえん",
        "永遠に",
        "とわに",
        "いつまでも",
        "ずっと",
        "永久に",
        "えいきゅうに",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { l, heart } = pen(c),
          h = 13 + 3 * sin(7 * t);
        const q = (a) => [38 * sin(a), h * sin(2 * a)];
        for (const [a, b, color] of [
          [-PI * 0.5, PI * 0.55, C],
          [PI * 0.5, PI * 1.5, V],
        ]) {
          const points = [];
          for (let j = 0; j <= 32; j++) points.push(q(a + ((b - a) * j) / 32));
          l(N, 14, ...points);
          l(color, 9.5, ...points);
        }
        const a = t * tau * 1.25;
        for (let j = 1; j <= 3; j++) {
          const v = a - j * 0.11;
          l(W, 3, q(v), q(v - 0.038));
        }
        heart(...q(a), 9, P, 0.23 * cos(a));
      },
      ({ c, t }) => {
        const { g, end, b, o, f, shape, l } = pen(c);
        const storm = ramp(t, 0.12, 0.32) - ramp(t, 0.55, 0.82);
        const wind = 5 * sin(15 * t) + 5 * storm,
          flick = 4 * cos(19 * t);
        for (let i = 0; i < 12; i++) {
          const v = (t * 3 + i * 0.23) % 1,
            x = i * 8.5 - 43,
            y = v * 45 - 24;
          g();
          c.globalAlpha *= storm * sin(PI * v);
          l(C, 2.9, [x, y], [x + 4, y + 7]);
          end();
        }
        b("#8d76b3", -20, 19, 40, 7, 2, N);
        b("#c2a6e7", -8, 6, 16, 13, 2, N);
        const gust = hit(t, 0.4, 0.19) - 0.64 * hit(t, 0.73, 0.14);
        g(0, 4, 0, 1 + 0.08 * gust, 1 - 0.28 * gust);
        c.translate(0, -4);
        shape(
          R,
          [-14, 4],
          [-22, -8, -6, -10, -7, -19],
          [-2, -16, -3, -11, -2, -10],
          [9, -12, wind, -20, 2 + wind, -25],
          [22, -13, 22 + flick, 3, 10, 6],
        );
        f(
          Y,
          [-9, 4],
          [-12, -3, 3, -6, 6 + wind * 0.7, -16],
          [8, -7, 17, -1, 7, 6],
        );
        f(W, [-3, 4], [0, 0, 3, -6], [8, 1, 5, 5, 4, 6]);
        end();
        for (let i = 0; i < 3; i++) {
          const v = (1.7 * t + i / 3) % 1;
          o(
            Y,
            wind * 0.7 + 9 * sin(i * 3 + v * 2),
            -5 - 23 * v,
            1.9 * sin(PI * v),
            2.4 * sin(PI * v),
          );
        }
        shape("#985673", [-24, 2], [24, 2], [19, 16, -19, 16, -24, 2]);
        b(Y, -26, 1, 52, 5, 2, N);
        for (const s of signs)
          o(Y, 18 * s + wind * 0.35, -12 + 6 * sin(t * 18 + s), 1.8, 3);
        for (const s of signs) {
          const drop = (t * 6 + (s + 1) * 0.25) % 1;
          g(23 * s, 0, 0, storm, storm);
          c.globalAlpha *= sin(PI * drop);
          l(C, 2.8, [0, 0], [s * 8, -4 - 10 * drop]);
          o(C, s * 13, -4 - 6 * arch(drop), 2);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, o, l, shape, f, b } = pen(c),
          closer = 13 + 14 * (1 - ramp(t, 0.03, 0.42));
        const open = ramp(t, 0.02, 0.38);
        g(0, 10, 0, 1, 0.14 + 0.86 * open);
        b("#9f3462", -34, -37, 68, 38, 9, N, 2.4);
        b("#552145", -29, -32, 58, 30, 6);
        l("#ea7894", 2.2, [-28, -29], [-27, -33, -23, -33], [19, -33]);
        end();
        g(0, 13 - 11 * open, 0, 0.84, 0.84 * open);
        for (const s of signs) {
          g(s * closer, s * 1.7 * sin(7 * t), s * 0.26);
          o(null, 0, 0, 17, 15, N, 8);
          o(null, 0, 0, 17, 15, s === 1 ? Y : P, 5);
          l(W, 2, [-13, -9], [-7, -15, -2, -15]);
          end();
        }
        if (closer < 19) {
          g(-closer, -1.7 * sin(7 * t), -0.26);
          const cross = 0.13 + Math.acos(min(1, closer / 17));
          const arc = [];
          for (let j = 0; j <= 9; j++) {
            const a = cross - 0.49 + j * 0.11;
            arc.push([17 * cos(a), 15 * sin(a)]);
          }
          l(N, 7.8, ...arc);
          l(P, 5, ...arc);
          end();
        }
        g(-closer + 4, -17 + 0.8 * sin(7 * t), 0.22, 0.8 * pop(t, 0.28, 0.22));
        shape(C, [-10, -2], [-5, -8], [5, -8], [10, -2], [0, 8]);
        f(W, [-5, -7], [4, -7], [0, 2]);
        l(B, 1.5, [-9, -2], [8, -2]);
        end();
        end();
        shape("#942557", [-36, 9], [36, 9], [32, 24], [-32, 24]);
        b("#ef6091", -38, 7, 76, 7, 3, N);
        b(Y, -6, 10, 12, 9, 2, N);
        o(W, 0, 13, 2);
      },
      ({ c, t }) => {
        const { g, end, l, shape, b, f, o } = pen(c);
        const first = ramp(t, 0.16, 0.34),
          next = ramp(t, 0.6, 0.78);
        const fill =
          0.55 +
          0.45 * ramp(t, 0, 0.17) -
          ramp(t, 0.34, 0.6) +
          ramp(t, 0.78, 1) * 0.62;
        b("#894456", -35, 21, 70, 6, 3, N);
        for (const s of signs) {
          b("#b96a46", s * 30 - 3, -4, 6, 28, 2, N);
          l("#ad7f64", 3.8, [s * 30, 0], [s * 2, 0]);
          o(Y, s * 30, 0, 5, 5, N);
          o(W, s * 30 - 1, -1, 1.8);
        }
        g(
          0,
          0,
          PI * (first + next),
          1 - 0.12 * (hit(t, 0.25, 0.1) + hit(t, 0.69, 0.1)),
        );
        shape(
          "#417693",
          [-16, -19],
          [16, -19],
          [15, -5, 3, -3, 3, 0],
          [3, 4, 16, 4, 16, 19],
          [-16, 19],
          [-15, 4, -3, 4, -3, 0],
          [-3, -3, -15, -5, -16, -19],
        );
        for (const s of signs) b(V, -20, 21 * s - 3, 40, 6, 2, N);
        for (const s of signs) {
          g(0, 0, s === 1 ? 0 : PI);
          const f0 = s === 1 ? fill : 1 - fill;
          f(
            Y,
            [-14, 17],
            [14, 17],
            [13 - f0 * 10, 17 - f0 * 14],
            [0, 17 - f0 * 17],
            [-13 + f0 * 10, 17 - f0 * 14],
          );
          end();
        }
        for (let i = 0; i < 4; i++) o(Y, 0, (i * 3 + 38 * t) % 11, 1.25);
        l(C, 2.4, [-11, -16], [-11, -12, -8, -9]);
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, shape, f, heart } = pen(c);
        const hug = ramp(t, 0.09, 0.45),
          older = ramp(t, 0.16, 0.48);
        o("#554b7270", 0, 25, 38, 3.4);
        for (const s of signs) {
          const warm = s < 0,
            skin = warm ? "#df916c" : S,
            hair = warm ? "#754135" : "#503448";
          g(s * (22 - 7 * hug), 3 + 1.4 * sin(9 * t + s), -0.17 * s * hug);
          shape(warm ? P : B, [-15, 20], [-15, 4, 13, 3, 15, 20]);
          l(W, 2.3, [-5, 11], [0, 17, 6, 11]);
          if (warm) {
            o(hair, -10, -14, 9, 9, N);
            g();
            c.globalAlpha *= older;
            o("#e9e4f4", -10, -14, 9, 9);
            end();
          }
          o(skin, 0, -3, 15.7, 15.5, N, 2.2);
          const line = warm
            ? [
                [-15, -1],
                [-22, -20, 4, -29, 15, -8],
                [7, -8, 4, -10, 1, -14],
                [-1, -8, -9, -9, -15, -1],
              ]
            : [
                [-14, -1],
                [-21, -11, -10, -25, 0, -19],
                [12, -23, 21, -8, 15, -1],
                [11, -12, 6, -8, 1, -14],
                [-5, -8, -10, -14, -14, -1],
              ];
          shape(hair, ...line);
          g();
          c.globalAlpha *= older;
          f(warm ? "#e9e4f4" : "#c0cde0", ...line);
          if (!warm) {
            for (const d of signs) o(null, d * 6, -2, 5, 4.8, D, 1.6);
            l(D, 1.6, [-1, -2], [1, -2]);
            l("#fff0dc", 3.3, [-5, 5], [0, 1, 5, 5]);
          }
          end();
          for (const k of signs) {
            o("#fa8583", 10 * k, 2, 3, 1.7);
            l(N, 1.9, [6 * k - 2, -1], [6 * k, -3 - 2 * hug, 6 * k + 2, -1]);
          }
          l("#8f4141", 2, [-3, 6], [0, 9, 3, 6]);
          end();
        }
        heart(
          0,
          -15 - 5 * hug + cos(11 * t),
          7 + 2 * hit(t, 0.57, 0.14),
          R,
          0.04 * sin(13 * t),
        );
      },
    ],
  },

  {
    id: "soul",
    color: "#abccff",
    duration: 2380,
    words: {
      es: ["alma", "almas", "mi alma", "espíritu", "espíritus"],
      ca: ["ànima", "ànimes", "esperit", "esperits", "la meva ànima"],
      en: ["soul", "souls", "spirit", "spirits", "my soul"],
      ja: ["魂", "たましい", "霊魂", "れいこん"],
    },
    scenes: [
      ({ c, t, fran }) => {
        const { g, end, l, o, shape, face } = pen(c);
        const float = ramp(t, 0.05, 0.84),
          x = 10 + 18 * float,
          y = 8 - 20 * float + 2 * sin(14 * t);
        l("#7ce7ff8c", 5, [-15, 13], [2, 24, 22, 20, x, y]);
        fran(-16, 3, 0.98, -0.19 + 0.045 * sin(9 * t), "sleep");
        g(x, y, -0.18 * sin(10 * t), 0.65 + 0.37 * float);
        shape(
          "#bff8ff",
          [0, 7],
          [-9, 19, -20, -2, -10, -9],
          [-2, -18, 15, -11, 14, 1],
          [12, 16, 3, 22, -7, 19],
          [0, 16, 0, 7],
        );
        face(0, -3, 9, t);
        end();
        for (let i = 0; i < 3; i++)
          o(C, 9 + i * 6, 13 + 4 * cos(11 * t + i), 2 + i * 0.45);
      },
      ({ c, t }) => {
        const { g, end, shape, l, o, face } = pen(c);
        const flap = sin(14 * t),
          float = ramp(t, 0.04, 0.76);
        g(0, 9 - 11 * float + 1.7 * flap);
        for (const s of signs) {
          g(s * 10, 1, -s * (0.15 + 0.29 * flap), s, 1);
          shape(
            "#efeafe",
            [0, 4],
            [4, -13, 19, -6, 32, -16],
            [35, -14, 32, -4, 27, -3],
            [33, -3, 28, 4, 22, 5],
            [27, 7, 20, 12, 14, 11],
            [14, 16, 1, 13, 0, 4],
          );
          l("#94c5e9", 2, [7, 3], [16, 3, 25, -4]);
          l("#b194e7", 2, [8, 8], [14, 10, 20, 6]);
          end();
        }
        g(0, 0, 0.1 * cos(t * 9));
        shape(
          "#cffaff",
          [-13, 1],
          [-17, -20, 12, -23, 15, -5],
          [18, 7, 11, 17, -10 + 4 * flap, 19],
          [-2, 13, -3, 8, -9, 7],
          [-12, 7, -13, 4, -13, 1],
        );
        face(1, -4, 10.5, t);
        l("#68bad9", 2, [-10, 4], [-6, 10, 5, 8, 1, 13]);
        o(null, 0, -20 + 1.3 * cos(14 * t), 11, 3, Y, 3, 0.05 * flap);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, shape, face, f, o } = pen(c);
        const sw = 12 * sin(8 * t);
        g(0, 6 + 1.8 * cos(10 * t));
        shape(
          "#57c4f2",
          [0, 18],
          [-23, 18, -25, -2, -12, -13],
          [-12, -9, -9, -8, -8, -7],
          [-6, -21, 11 + sw, -19, sw, -32],
          [22 + sw * 0.6, -22, 11, -13, 16, -6],
          [20, -10, 18, -12, 21, -13],
          [27, 4, 17, 18, 0, 18],
        );
        f(
          "#c7ffff",
          [-11, 12],
          [-20, 6, -10, -7, -5, -6],
          [-2, -11, 5 + sw * 0.42, -13, 5, -18],
          [8, -4, 17, -7, 15, 4],
          [13, 16, -1, 17, -11, 12],
        );
        face(1, 1, 11, t);
        end();
        for (let i = 0; i < 5; i++) {
          const a = (t * 1.7 + i / 5) % 1;
          o(
            i % 2 ? C : V,
            (i % 2 ? 1 : -1) * (25 + 8 * sin(a * PI)),
            19 - 40 * a,
            3.2 * sin(PI * a),
          );
        }
      },
    ],
  },

  {
    id: "truth",
    color: "#66e6bc",
    duration: 2180,
    words: {
      es: [
        "verdad",
        "verdades",
        "dime la verdad",
        "la verdad",
        "sinceridad",
        "sincero",
        "sincera",
      ],
      ca: [
        "veritat",
        "veritats",
        "la veritat",
        "de veritat",
        "sinceritat",
        "sincer",
        "sincera",
      ],
      en: [
        "truth",
        "truths",
        "honesty",
        "honest",
        "truthful",
        "it’s true",
        "sincerity",
      ],
      ja: [
        "本当",
        "ほんとう",
        "ほんと",
        "真実",
        "しんじつ",
        "本音",
        "ほんね",
        "正直",
        "しょうじき",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, b, o, l } = pen(c);
        g(-5, 0, -0.12);
        b(W, -26, -20, 52, 40, 4, N);
        b("#f7bd7a", -28, -21, 56, 7, 3, N);
        for (let i = 0; i < 4; i++)
          l("#ad6c60", 2.6, [-18, i * 6 - 7], [11 + 6 * sin(i * 2), i * 6 - 7]);
        end();
        const seal = pop(t, 0.16, 0.22);
        g(19, 5 + 4 * hit(t, 0.34, 0.08), 0.12 * sin(11 * t), seal);
        for (let i = 0; i < 10; i++) {
          c.rotate(tau / 10);
          o("#d83354", 13, 0, 6.2);
        }
        o("#ff6970", 0, 0, 14, 14, "#a2224a", 2.3);
        l(W, 4.6, [-8, 0], [-2, 6], [8, -6]);
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, b, f, shape } = pen(c);
        const lift = ramp(t, 0.19, 0.465),
          bob = sin(14 * t),
          swim = sin(9 * t);
        const water = -1 + 21 * lift,
          x =
            -19 +
            25 * ramp(t, 0.025, 0.56) +
            4 * swim +
            9 * ramp(t, 0.62, 0.89);
        g(x, -1 - 4 * lift + 1.2 * bob, 0.07 * swim * lift);
        shape(
          "#537cab",
          [-18, 2],
          [-16, -9, -11, -16, -22, -21],
          [-5, -22, 8, -16, 14, 2],
        );
        l("#a6dfff", 2.7, [-15, -19], [-4, -18, 8, -12, 11, -2]);
        b("#c87b4e", -19, -3, 35, 6, 2, N);
        l(Y, 2, [-16, -2], [13, -2]);
        g(-17, 10, 0.32 * sin(22 * t));
        shape(R, [4, 0], [-12, -13, -16, -9, -12, 0], [-15, 10, -14, 13, 4, 0]);
        end();
        o(A, 1, 10, 20, 11, N);
        f(Y, [-13, 15], [0, 18, 11, 14, 20, 11], [17, 23, -7, 23, -13, 15]);
        b("#805162", -9, -1, 6, 21, 2, N, 1.5);
        b(Y, -11, 5, 10, 7, 2, N, 1.5);
        o(W, 10, 6, 6.5, 6.5, N, 1.6);
        o(N, 12, 6, 3.5);
        o(W, 13, 5, 1.2);
        if (hit(t, 0.665, 0.07) > 0.34) {
          o(A, 10, 6, 8);
          l(N, 2.6, [6, 4], [13, 6], [6, 8]);
        }
        l(N, 2, [11, 14], [15, 17, 18, 12]);
        end();
        for (const [i, col] of ["#60d8fc", "#378dda"].entries()) {
          const wave = (k) =>
            water + i * 4 + 1.8 * sin(t * 16 + k * 1.7 + i * 2);
          const pts = Array.from({ length: 9 }, (_, k) => [
            -58 + 14.5 * k,
            wave(k),
          ]);
          f(col, ...pts, [50, 27], [22, 29], [-28, 29], [-50, 26]);
          if (i === 0) l(C, 2.8, ...pts);
        }
        for (const s of signs) {
          const splash = hit(t, 0.413, 0.18) + 0.48 * hit(t, 0.71, 0.16);
          g(40 * s, water - 3, 0, s * splash, splash);
          l(C, 3, [0, 0], [5, -9, 11, -8]);
          o(C, 16, -12, 2.5);
          end();
        }
      },
      ({ c, t, fran }) => {
        const { g, end, l, o, shine } = pen(c),
          found = ramp(t, 0.12, 0.39);
        fran(-18, 2, 0.97, -0.11 * found, t < 0.38 ? "think" : "wink");
        g(
          7 + 13 * found,
          1 - 5 * found + 1.5 * sin(12 * t),
          -0.18 + 0.3 * found,
        );
        l(N, 10, [9, 11], [20, 24]);
        l(A, 5, [9, 11], [20, 24]);
        o("#448bbd", 0, 0, 16, 16, N, 2.8);
        o("#9ee3f296", 0, 0, 13);
        l(W, 2.6, [-11, -4], [-9, -10, -5, -10]);
        g(0, 1, 0, found + 0.03);
        l(G, 6, [-8, 0], [-3, 5], [8, -6]);
        l(L, 3.2, [-8, 0], [-3, 5], [8, -6]);
        end();
        end();
        shine(41, -17, 7 * hit(t, 0.49, 0.31), Y);
      },
      ({ c, t, fran }) => {
        const { g, end, l, o, shape } = pen(c);
        const off = ramp(t, 0.12, 0.49),
          smile = hit(t, 0.56, 0.17);
        const x = -22 * off;
        fran(
          x,
          2 - 2 * smile,
          1.12,
          0.04 - 0.08 * off,
          off < 0.6 ? "think" : "laugh",
        );
        g(
          x + 47 * off,
          -1 + 6 * off - 7 * arch(off),
          0.3 * off + 0.06 * sin(13 * t),
        );
        l("#854530", 5, [13, 0], [30, -9]);
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          o("#9dddf4", 10, -1, 9.5, 9, "#2c1c36", 3.6);
          l(W, 2.3, [5, -2], [5, -5, 10, -6]);
          shape(
            "#663630",
            [2, -11],
            [3, -22, 19, -20, 21, -10],
            [15, -14, 11, -8, 2, -11],
          );
          shape(
            "#663630",
            [0, 9],
            [9, 4, 11, 17, 20, 9],
            [18, 22, 4, 21, 0, 16],
          );
          end();
        }
        shape(
          "#ff9463",
          [-2, -4],
          [-7, 6, -13, 13, 1, 13],
          [15, 13, 6, 4, 3, -4],
        );
        o("#ffd6a7", -3, 6, 2.5, 2);
        end();
        for (const s of signs)
          l(
            Y,
            2.8,
            [x + 19 * s, -14],
            [x + (21 + 7 * smile) * s, -16 - 5 * smile],
          );
      },
    ],
  },

  {
    id: "lie",
    color: "#ff916a",
    duration: 2240,
    words: {
      es: [
        "mentira",
        "mentiras",
        "mentir",
        "mientes",
        "miento",
        "mentiste",
        "mentiroso",
        "mentirosa",
        "mintiendo",
      ],
      ca: [
        "mentida",
        "mentides",
        "mentir",
        "menteixes",
        "menteixo",
        "mentider",
        "mentidera",
        "mentint",
        "vas mentir",
      ],
      en: [
        "lie",
        "lies",
        "liar",
        "liars",
        "lied",
        "lying to me",
        "lie to me",
        "deceit",
      ],
      ja: [
        "嘘",
        "うそ",
        "嘘つき",
        "うそつき",
        "嘘をつく",
        "うそをつく",
        "偽り",
        "いつわり",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, o, l, b, shape, leaf } = pen(c);
        const length = 12 + 39 * ramp(t, 0.12, 0.57) - 9 * ramp(t, 0.71, 0.92);
        g(-19, 1, 0.035 * sin(20 * t));
        b("#a9663f", -8, 10, 16, 15, 3, N);
        o("#e5985b", 0, -1, 19, 18, N, 2.4);
        o("#eeb979", -17, 0, 6, 7, N);
        b("#ffcb84", 10, -3, length, 8, 4, N);
        l("#ec9259", 2, [18, 2], [length + 5, 2]);
        o(N, 9, -7, 2.8, 3.7);
        l(N, 2.2, [3, -12], [10, -13]);
        l(N, 2.4, [5, 10], [9, 7, 12, 10]);
        o(R, 0, 3, 4.6, 3);
        shape(
          "#865057",
          [-18, -6],
          [-25, -17, -9, -25, -2, -20],
          [6, -27, 17, -19, 16, -15],
          [3, -18, -6, -8, -18, -6],
        );
        o(Y, -12, 8, 3, 3, N, 1.4);
        leaf(
          length + 6,
          -2,
          -0.2 + 0.4 * sin(12 * t),
          8 * pop(t, 0.37, 0.2),
          L,
        );
        end();
      },
      ({ c, t }) => {
        const { g, end, o, shape, face, l } = pen(c),
          slip = ramp(t, 0.1, 0.51);
        g(-14 * slip, 0, -0.07);
        o("#ffb45f", 0, 0, 20, 21, N, 2.5);
        face(0, -1, 15, t, -1);
        for (const s of signs) l(N, 2.6, [s * 11, -8], [s * 5, -11]);
        o(C, 15, -9, 2.7, 5);
        end();
        g(20 * slip, 1 - 0.7 * sin(14 * t), 0.29 * slip);
        l(N, 5, [9, 7], [12, 22]);
        l(Y, 2.5, [9, 7], [12, 22]);
        shape(W, [-20, -16], [0, -25, 20, -16], [22, 26, -6, 28, -17, 9]);
        for (const s of signs) l(V, 3, [s * 4, -3], [s * 8, -10, s * 13, -3]);
        l(P, 3.4, [-9, 3], [-2, 13, 8, 6, 10, 2]);
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, shape, f } = pen(c);
        const hide = ramp(t, 0.08, 0.34),
          deny = ramp(t, 0.18, 0.4);
        const shake = sin((t - 0.24) * 27) * deny * (1 - ramp(t, 0.7, 0.85));
        const brown = "#733825",
          crumb = "#a4522b";
        g(-45 + 11 * hide, 4 + 11 * hide, -0.32 + 0.5 * hide);
        l(N, 11, [17, 0], [12, 5], [6, 5]);
        l(S, 7, [17, 0], [12, 5], [6, 5]);
        shape(
          "#ee9840",
          [-13, 0],
          [-13, -7, -8, -13, -3, -13],
          [-5, -9, -3, -6, 1, -7],
          [-2, -2, 2, -1, 5, -2],
          [3, 3, 8, 5, 12, 4],
          [8, 18, -12, 17, -13, 0],
        );
        f(
          "#ffc568",
          [-11, 3],
          [-13, -4, -9, -9, -6, -10],
          [-6, -6, -4, -4, -2, -5],
          [-4, -1, -1, 1, 3, 0],
          [1, 3, 6, 7, 9, 6],
          [-1, 12, -8, 8, -11, 3],
        );
        for (const [x, y] of [
          [-7, -5],
          [-8, 3],
          [-1, 6],
          [-3, 0.4],
        ])
          o(brown, x, y, 2);
        o(S, 9, 7, 5, 4, N, 1.7, -0.37);
        end();
        g(-9, 0);
        shape("#70bee8", [-17, 27], [-18, 4, 12, 2, 17, 27]);
        f("#3b85b7", [-16, 26], [-14, 15], [-6, 26]);
        for (const [x, y] of [
          [-4, 16],
          [2, 21],
          [6, 14],
        ])
          o(brown, x, y, 1.8);
        g(3.8 * shake, -5 + 1.5 * abs(shake), 0.12 * shake);
        for (const s of signs) o(S, 17 * s, 1, 5, 6, N);
        o(S, 0, 0, 18, 18, N, 2.2);
        shape(
          "#86432e",
          [-17, 0],
          [-25, -10, -11, -23, 1, -20],
          [9, -25, 21, -13, 18, -4],
          [13, -8, 11, -6, 9, -12],
          [4, -6, -7, -6, -11, -3],
          [-9, -9, -13, -4, -17, 0],
        );
        g(2.6 * shake, 0);
        for (const s of signs) {
          o(N, s * 7 - 1, 0, 2.3, 3);
          l(brown, 2, [4 * s, -7], [9 * s, -5]);
          o("#ff8671", 11 * s, 4, 3, 1.6);
        }
        o(N, 0, 7, 3.3, 2 + abs(shake));
        for (const [x, y, r] of [
          [-7, 6, 2.2],
          [-5, 11, 1.5],
          [1, 12, 1.9],
          [6, 9, 2.1],
          [8, 5, 1.4],
        ])
          o(crumb, x, y, r);
        end();
        end();
        if (abs(shake) > 0.18) {
          const s = shake > 0 ? -1 : 1;
          l(C, 2.3, [s * 19, -13], [s * 25, -15]);
          l(C, 2.3, [s * 20, -9], [s * 27, -10]);
        }
        g(22, 22, -0.22 + 0.32 * deny - 0.17 * shake);
        shape(
          S,
          [-5, 3],
          [-11, -4],
          [-12, -7, -10, -9, -7, -6],
          [-5, -4],
          [-6, -11],
          [-6, -16, -1.5, -16, -1.5, -11],
          [-1.5, -8],
          [-1.5, -13],
          [-1.5, -17, 3, -17, 3, -13],
          [3, -8],
          [3.5, -11],
          [4, -15, 8, -14, 7.5, -10],
          [7, -7],
          [8, -8],
          [12, -10, 10, 0, 6, 4],
          [-4, 4],
        );
        l("#c57354", 1.7, [-5, -4], [-2, -4, -1, 0]);
        end();
        end();
        if (deny < 0.1) return;
        g(38, -8 + 1.4 * sin(12 * t), -0.055 * shake, deny);
        shape(
          W,
          [-10, 14],
          [-23, 17],
          [-18, 7],
          [-25, -11, -13, -20, 0, -20],
          [25, -20, 29, 16, 2, 18],
          [-3, 18, -8, 16, -10, 14],
        );
        o("#efa04a", 0, -1, 12, 12, brown);
        for (const [x, y] of [
          [-5, -6],
          [5, -7],
          [-5, 4],
          [5, 4],
        ])
          o(brown, x, y, 2.2);
        o(null, 0, -1, 14, 14, "#df2942", 3.6);
        l("#df2942", 4.4, [-10, 9], [10, -11]);
        end();
      },
      ({ c, t }) => {
        const { g, end, o, shape, l, f } = pen(c);
        const hide = ramp(t, 0.18, 0.42) - 0.89 * ramp(t, 0.68, 0.91);
        g(-14 + 5 * hide, 3, 0.04 * sin(16 * t));
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          shape("#7792b3", [6, -14], [22, -27], [20, -3]);
          f("#ef99a7", [11, -13], [19, -20], [16, -8]);
          end();
        }
        shape(
          "#819bbd",
          [-18, -6],
          [-17, -21, 14, -22, 19, -4],
          [24, 0, 19, 12, 4, 18],
          [-22, 12, -24, 3, -18, -6],
        );
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          shape(Y, [2, -4], [14, -9], [13, 0, 6, 1, 2, -4]);
          o(N, 7, -4, 1.7, 2.5);
          end();
        }
        shape("#762843", [-14, 3], [0, 9, 14, 3], [11, 21, -9, 22, -14, 3]);
        for (const s of signs) f(W, [s * 11, 5], [s * 6, 6], [s * 9, 12]);
        o(N, 0, 2, 5, 3.2);
        g(35 - 18 * hide, -4 - 4 * arch(hide), 0.17 - 0.19 * hide);
        for (let j = 0; j < 9; j++) {
          const a = (j * tau) / 9;
          o(W, 16 * sin(a), 14 * cos(a), 8.2, 8.2, "#a57c91", 1.6);
        }
        o(W, 0, 0, 19);
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          shape(
            "#efa6a2",
            [12, -7],
            [22, -11, 30, 5, 23, 6],
            [18, 7, 12, 2, 12, -7],
          );
          end();
        }
        o("#fac5ae", 0, 2, 14.5, 14, "#ad6970", 1.5);
        for (const s of signs) {
          o(N, s * 6, 0, 2, 2.7);
          o("#f48282", s * 10, 4, 2.8, 1.8);
          l(N, 1.6, [0, 6], [s * 2, 10, s * 5, 7]);
        }
        o("#77413d", 0, 5, 2.8, 1.8);
        for (const i of [-1, 0, 1]) o(W, i * 8, -11 + abs(i) * 2, 6);
        end();
        g(46 - 14 * hide, 13 - 4 * hide, 0.24);
        shape(
          "#839abd",
          [-8, 9],
          [-16, -9, -4, -5, -4, -2],
          [-1, -9, 8, -5, 7, 3],
          [6, 10, -5, 12, -8, 9],
        );
        l(N, 1.5, [-4, -2], [-2, 2]);
        end();
        end();
      },
    ],
  },
  {
    id: "story",
    color: "#f7be79",
    duration: 2520,
    words: {
      es: [
        "historia",
        "historias",
        "un cuento",
        "el cuento",
        "cuentos",
        "relato",
        "relatos",
      ],
      ca: ["història", "històries", "conte", "contes", "relat", "relats"],
      en: ["story", "stories", "tale", "tales", "fairy tale", "fairytale"],
      ja: [
        "物語",
        "ものがたり",
        "お話",
        "おはなし",
        "昔話",
        "むかしばなし",
        "ストーリー",
        "童話",
        "どうわ",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, b, l, f, star } = pen(c),
          open = 0.35 + 0.65 * ramp(t, 0.015, 0.33);
        for (const s of signs) {
          g(0, 19, 0, s * open, 1);
          shape("#c44962", [0, -6], [38, -11], [44, 2], [4, 6], [-1, 6]);
          shape(
            W,
            [0, -5],
            [10, -13, 26, -11, 36, -17],
            [41, -2],
            [14, 1, 0, 5],
          );
          l("#d59f75", 1.8, [4, 0], [26, -4, 34, -7]);
          end();
        }
        g(0, 13, 0, 0.95, 0.19 + 0.81 * ramp(t, 0.12, 0.45));
        b("#b19be9", -20, -15, 40, 16, 1, N);
        for (let j = -1; j <= 1; j++) {
          const x = j * 15,
            h = j === 0 ? 30 : 19;
          b("#dac6ff", x - 5, -h, 10, h, 1, N);
          shape(P, [x - 8, -h], [x, -h - 11], [x + 8, -h]);
          b("#584575", x - 2, -h + 4, 4, 7, 2);
        }
        b("#673e60", -4, -9, 8, 10, 4);
        f(Y, [0, -40], [10, -38 + sin(t * 18) * 2], [0, -34]);
        end();
        for (const s of signs)
          star(
            s * 31,
            -10 - 4 * sin(14 * t + s),
            4 + 2 * cos(11 * t + s),
            Y,
            s * t,
          );
      },
      ({ c, t }) => {
        const { g, end, b, o, shape, l, star } = pen(c);
        b("#8d395e", -44, -22, 88, 45, 8, N);
        b("#493867", -38, -17, 76, 35, 4, N);
        o("#ffe3a5", 5, -5, 10);
        for (const s of signs) {
          g(s * 42, 0, 0, -s, 1);
          shape(
            "#ec626a",
            [0, -19],
            [17, -19],
            [14, -8, 6, 1],
            [10, 17],
            [0, 18],
          );
          l(Y, 3, [1, 2], [8, 2]);
          end();
        }
        const nod = 3 * sin(14 * t),
          lunge = hit(t, 0.46, 0.23),
          parry = hit(t, 0.65, 0.19);
        g(
          -15 - 5 * lunge + 3 * parry,
          6 + nod,
          0.12 * cos(17 * t) - 0.28 * lunge,
        );
        l(Y, 3, [0, 7], [0, 17]);
        shape(C, [-6, 7], [-4, -3], [4, -3], [6, 7]);
        o(S, 0, -5, 6, 6, N);
        o(N, 2, -5, 1.4);
        g(5, 3, 0.59 - 0.52 * parry);
        l(C, 3, [0, 1], [1, -13]);
        l(Y, 2.5, [-3, 0], [4, 0]);
        end();
        shape(
          Y,
          [-6, -8],
          [-7, -15],
          [-3, -12],
          [1, -16],
          [3, -12],
          [7, -14],
          [6, -8],
        );
        end();
        g(22 - 4 * lunge + 5 * parry, 6 - nod, -0.16 * cos(12 * t));
        g(-11, -5, 0.12 * cos(25 * t), lunge, lunge);
        shape(
          R,
          [0, 1],
          [-6, -8, -9, -3, -15, -7],
          [-12, -3, -17, 0, -10, 3],
          [-7, 6, -5, 4, 0, 1],
        );
        o(Y, -6, 0, 4.5, 2.2);
        end();
        l(Y, 3, [0, 7], [0, 17]);
        shape(
          M,
          [-10, 1],
          [-17, -9, -7, -6, -4, -9],
          [2, -18, 8, -4, 6, 0],
          [10, 9, 14, 2, 13, -2],
          [18, 6, 8, 12, 1, 7],
          [-3, 2, -6, 2, -10, 1],
        );
        o(N, -4, -5, 1.8);
        end();
        star(0, -19, 7, Y, 0.15 * nod);
        b("#ad515c", -46, 19, 92, 7, 3, N);
      },
    ],
  },

  {
    id: "luck",
    color: "#96eb6a",
    duration: 2260,
    words: {
      es: ["suerte", "buena suerte", "fortuna", "afortunado", "afortunada"],
      ca: ["sort", "bona sort", "fortuna", "afortunat", "afortunada"],
      en: ["luck", "lucky", "good luck", "good fortune", "luckiest"],
      ja: ["運", "運がいい", "幸運", "こううん", "ラッキー", "運が良い"],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, p, o, l, shine } = pen(c),
          sway = 0.15 * sin(9 * t);
        g(-6, -4, sway);
        l(G, 5, [0, 0], [2, 18, 16, 28]);
        for (let i = 0; i < 4; i++) {
          g(0, 0, i * PI * 0.5 + PI * 0.25, 0.94 * pop(t, i * 0.045, 0.2));
          p(
            i % 2 ? L : M,
            G,
            2,
            [0, 3],
            [-26, -12, -9, -26, 0, -17],
            [9, -26, 26, -12, 0, 3],
          );
          l("#ecfdab", 2, [0, -1], [0, -11]);
          end();
        }
        o(Y, 0, 0, 3.5);
        end();
        const land = ramp(t, 0.04, 0.57) - 0.8 * ramp(t, 0.75, 1);
        g(41 - 32 * land, -18 + 11 * land + 3 * sin(t * 15), 0.5 - 0.42 * land);
        o(N, -6, 0, 5);
        for (const s of signs) {
          g(-3, 0, s * 0.7 * (1 - land) * abs(sin(53 * t)));
          o(R, 4, 3 * s, 8, 4.4, N, 1.4);
          o(N, 6, 3 * s, 1.6);
          o(N, 1, 3 * s, 1.3);
          end();
        }
        end();
        shine(-35, -14, 4 + 3 * sin(t * 13), Y);
      },
      ({ c, t }) => {
        const { g, end, o, b, shape, l, face } = pen(c);
        g(-5, 0, 0.05 * sin(8 * t));
        o(W, 0, 11, 18, 15, N, 2.3);
        for (const s of signs) {
          g(13 * s, -15, 0, s, 1);
          shape(W, [-9, 1], [4, -11], [7, 8]);
          o(P, 1, 2, 3, 4);
          end();
        }
        o(W, 0, -6, 20, 15, N, 2.3);
        face(0, -7, 13, t);
        b(R, -14, 6, 28, 5, 2, N, 1.6);
        o(Y, 0, 10, 4, 4, N, 1.6);
        o(Y, -10, 17, 10, 8, "#a55227", 2, 0.4);
        o(null, -10, 17, 6, 4, W, 1.6, 0.4);
        const a = 0.35 + 0.43 * sin(t * 16);
        g(16, 11, a);
        b(W, -1, -21, 12, 25, 6, N);
        o(W, 4, -23, 8, 7, N);
        for (let j = -1; j <= 1; j++) o(P, 4 + j * 4, -25, 1.5);
        o("#f39990", 4, -21, 3, 2);
        end();
        end();
      },
    ],
  },

  {
    id: "change",
    color: "#7de7d9",
    duration: 2380,
    words: {
      es: [
        "cambio",
        "cambios",
        "cambiar",
        "cambias",
        "cambia",
        "cambié",
        "cambiaste",
        "cambiando",
      ],
      ca: [
        "canvi",
        "canvis",
        "canviar",
        "canvies",
        "canvia",
        "canviant",
        "has canviat",
        "canviem",
      ],
      en: [
        "change",
        "changes",
        "changing",
        "changed",
        "transform",
        "transformation",
      ],
      ja: [
        "変化",
        "へんか",
        "変わる",
        "かわる",
        "変わった",
        "かわった",
        "変わって",
        "変える",
        "変えた",
        "かわって",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, l, o, shape, leaf } = pen(c),
          emerge = ramp(t, 0.08, 0.54);
        l("#9e5c43", 5, [-48, -19], [-24, -24, -2, -19]);
        leaf(-28, -21, 1.63, 9);
        g(-21, -19, 0.17 * sin(15 * t));
        l(G, 2, [0, 0], [0, 6]);
        for (const s of signs) {
          g(0, 5, -s * 0.52 * emerge, s, 1);
          shape(
            "#a7c962",
            [0, 0],
            [12, 4, 10, 26, 0, 31],
            [3, 22, -1, 17, 1, 11],
          );
          l(G, 1.6, [3, 10], [7, 13]);
          end();
        }
        end();
        g(
          -21 + 39 * emerge,
          4 - 6 * emerge + 3 * sin(10 * t),
          -0.18,
          0.07 + 0.93 * emerge,
        );
        for (const s of signs) {
          g(0, 0, 0, s * (0.81 + 0.18 * sin(21 * t + 2)), 1);
          shape(
            P,
            [0, 0],
            [14, -25, 38, -25, 26, -7],
            [24, -2, 19, -1, 19, 1],
            [32, 8, 17, 25, 6, 12],
          );
          o(Y, 17, -9, 6, 5);
          o(C, 15, 7, 4);
          l(N, 1.8, [0, -5], [s * 3, -14, 8, -14]);
          end();
        }
        o(N, 0, 1, 3, 10);
        end();
      },
      ({ c, t }) => {
        const { g, end, l, o, shape, f } = pen(c);
        const a = sin(t * 8),
          x = 3 * a;
        l("#a9714e", 5, [-46, 21], [0, 14, 48, 20]);
        g(x, 1 - 0.9 * a);
        const body = [
          [-21, 5],
          [-20, -17, 1, -24, 18, -12],
          [33, -23, 42, -4, 38, 2],
          [30, 12, 20, 6, 13, 9],
          [-3, 14, -10, 7, -21, 9],
        ];
        const tail = [
          [-15, 6],
          [-45, 30, -53, -14, -34, -11],
          [-19, -9, -32, 9, -36, 0],
        ];
        l(N, 10, ...tail);
        l(M, 6, ...tail);
        shape(L, ...body);
        c.clip();
        for (let i = 0; i < 8; i++) {
          const k = -47 + i * 15 + 41 * t;
          l([M, B, V, P, Y][i % 5], 16, [k, -21], [k - 9, 11]);
        }
        end();
        for (const s of signs)
          l(G, 5, [x + 13 * s, 7], [x + 15 * s, 15], [x + 21 * s, 16]);
        o(W, 24 + x, -9, 8, 8, N, 2.1);
        o(N, 25 + x + 3 * cos(11 * t), -9 + 3 * sin(11 * t), 3.8);
        l(N, 2.1, [25 + x, 2], [32 + x, 5, 37 + x, 0]);
      },
      ({ c, t }) => {
        const { g, end, b, o, l, f, shape, rays, star } = pen(c);
        const dusk = ramp(t, 0.18, 0.59),
          set = ramp(t, 0.09, 0.64),
          rise = ramp(t, 0.17, 0.63);
        g();
        b("#ff9773", -49, -26, 98, 52, 18, N, 2.4);
        c.clip();
        g();
        c.globalAlpha *= dusk;
        b("#443f89", -49, -26, 98, 52, 17);
        end();
        const sunY = -14 + 37 * set;
        o(Y, -29, sunY, 9);
        rays(-29, sunY, 11, t, Y, 9);
        g(29, 17 - 30 * rise, -0.32, rise);
        shape(
          W,
          [1, -11],
          [-14, -10, -14, 10, 0, 11],
          [6, 12, 10, 9, 11, 5],
          [-1, 8, -5, -3, 1, -11],
        );
        end();
        for (const [x, y, r] of [
          [-20, -14, 4],
          [-37, -3, 3],
          [16, -18, 3],
          [41, -6, 2.6],
        ])
          star(x, y, r * dusk, W, t);
        f(
          G,
          [-50, 9],
          [-26, -7, 6, 13, 16, 10],
          [32, 0, 51, 6],
          [51, 27],
          [-51, 27],
        );
        f(
          "#68be70",
          [-50, 18],
          [-29, 7, -5, 20, 20, 13],
          [43, 8, 50, 12],
          [50, 27],
          [-50, 27],
        );
        b("#ffd5a0", -15, -2, 30, 20, 1, N);
        b("#ae594c", 6, -15, 7, 11, 1, N);
        for (let j = 0; j < 3; j++) {
          const puff = (t * 1.9 + j / 3) % 1;
          o("#f8ebdfba", 9 + 7 * puff, -15 - 10 * puff, 1.2 + 2 * puff);
        }
        shape("#da4460", [-20, 1], [0, -16], [20, 1]);
        b("#794153", -4, 6, 8, 13, 2, N);
        for (const s of signs) {
          b("#3d517d", s * 9 - 3, 5, 6, 8, 1, N, 1.5);
          g();
          c.globalAlpha *= ramp(t, 0.3 + 0.06 * s, 0.43 + 0.06 * s);
          b(Y, s * 9 - 3, 5, 6, 8, 1);
          end();
        }
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, shape, leaf } = pen(c);
        const breeze = sin(t * 12),
          frost = ramp(t, 0.75, 0.91);
        o("#728397", 0, 24, 34, 3);
        shape(
          "#98513d",
          [-13, 24],
          [-1, 20, -6, -1, -11, -10],
          [3, -20, 7, -12, 6, -3],
          [2, 12, 5, 19, 13, 24],
        );
        for (const s of signs)
          l("#ac6043", 5, [s * 2, 9], [s * 14, 1], [s * 21, -8]);
        const canopy = [
          [-20, -5],
          [-11, -12],
          [12, -13],
          [21, -4],
          [0, -15],
          [-4, -3],
          [9, -4],
        ];
        for (const [i, [x, y]] of canopy.entries()) {
          const season = ramp(t, 0.12 + i * 0.045, 0.27 + i * 0.045);
          const release = ramp(t, 0.57 + i * 0.027, 0.77 + i * 0.027);
          g(x + 2 * breeze, y, 0.14 * breeze, 1 - 0.75 * release);
          o(i % 2 ? M : L, 0, 0, 11.5, 10.8, N);
          if (season > 0.01)
            o(i % 2 ? R : A, 0, 0, 11.5 * season, 10.8 * season);
          o(frost > 0.65 ? W : Y, -3, -5, 5, 2.4);
          end();
          if (i % 2 === 0) {
            const v = ramp(t, 0.27 + i * 0.063, 0.71 + i * 0.044);
            leaf(
              x + 21 * v + 3 * breeze,
              y + 25 * v,
              0.3 + 3 * v,
              5 * v * (2 - v),
              i % 4 ? A : Y,
            );
          }
        }
        if (frost > 0.01)
          for (let j = 0; j < 11; j++)
            o(W, -33 + j * 7, ((t * 64 + j * 12) % 44) - 23, 2 * frost);
      },
    ],
  },

  {
    id: "miracle",
    color: "#ffe89f",
    duration: 2450,
    words: {
      es: ["milagro", "milagros", "milagroso", "milagrosa"],
      ca: ["miracle", "miracles", "miraculós", "miraculosa"],
      en: ["miracle", "miracles", "miraculous", "a miracle"],
      ja: ["奇跡", "きせき", "奇蹟", "ミラクル", "奇跡的"],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, l, shape, o, leaf, shine } = pen(c),
          heal = ramp(t, 0.09, 0.53);
        g(0, 1);
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          shape(
            "#747494",
            [1, 17],
            [5, 4],
            [19, 3],
            [33, 12],
            [40, 24],
            [0, 24],
          );
          l("#bcb9e6", 2.5, [8, 7], [20, 8], [28, 15]);
          leaf(0, 5, 0.31, 13 * heal);
          end();
        }
        l(G, 4, [0, 15], [0, 3 - 17 * heal]);
        g(0, 4 - 16 * heal, 0.12 * sin(t * 14), 0.97 * pop(t, 0.23, 0.24));
        for (let j = 0; j < 6; j++) {
          c.rotate(PI / 3);
          o(W, 0, -9, 4.7, 7, "#b37688", 1.5);
        }
        o(Y, 0, 0, 6.8, 6.8, N, 1.7);
        end();
        end();
        for (const s of signs)
          shine(27 * s, -9 + 5 * sin(11 * t + s), 4 + 4 * heal, Y, 0.42 * s);
      },
      ({ c, t }) => {
        const { g, end, shape, l, f, o, rays } = pen(c);
        const gap = 15 * ramp(t, 0.04, 0.48),
          wave = 2 * sin(18 * t);
        o(Y, 0, -10, 9);
        rays(0, -10, 12, t, Y, 10);
        shape("#fcc878", [-3, -2], [3, -2], [23, 23], [-23, 23]);
        for (const s of signs) {
          g(s * gap, 0, 0, s, 1);
          shape(
            "#368be0",
            [-2, 23],
            [-11, 2, 1, -15 + wave, 14, -17],
            [28, -23, 34, -10, 23, -5],
            [21, -13, 11, -10, 12, -3],
            [10, 9, 39, 3, 39, 23],
          );
          l(C, 4, [-3, 6], [1, -12, 14, -16], [24, -21, 31, -13, 25, -8]);
          for (let i = 0; i < 3; i++)
            o(W, 6 + i * 7, -19 - 4 * sin(i + t * 19), 2);
          end();
        }
        for (let i = 0; i < 4; i++)
          o(
            "#b77748",
            i % 2 ? 2 : -2,
            18 - i * 5 + ramp(t, 0.1, 0.8) * -3,
            1.5,
            2.6,
          );
      },
    ],
  },
  {
    id: "chance",
    color: "#ffb07a",
    duration: 2280,
    words: {
      es: [
        "oportunidad",
        "oportunidades",
        "otra oportunidad",
        "casualidad",
        "azar",
      ],
      ca: [
        "oportunitat",
        "oportunitats",
        "una altra oportunitat",
        "casualitat",
        "atzar",
      ],
      en: [
        "chance",
        "chances",
        "opportunity",
        "opportunities",
        "coincidence",
        "by chance",
      ],
      ja: [
        "チャンス",
        "機会",
        "好機",
        "偶然",
        "ぐうぜん",
        "偶然に",
        "ぐうぜんに",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, b, o, shape } = pen(c);
        for (const s of signs) {
          const a = ramp(t, 0.04 + 0.04 * s, 0.69 + 0.04 * s);
          const bounce = abs(sin(PI * a * 2.5)) * (1 - a),
            x = s * (17 + 12 * (1 - a));
          o("#53445d77", x, 22, 19 - 4 * bounce, 3);
          g(x, 5 - 16 * bounce, s * (4.4 * (1 - a) + 0.19));
          b(s === 1 ? "#f5aa89" : "#508ed9", -13, -11, 27, 28, 5, N);
          b(s === 1 ? W : C, -14, -15, 27, 27, 5, N, 2.4);
          const pip = s === 1 ? R : D;
          for (const k of signs) {
            o(pip, 6 * k, 6 * k - 1, 2.9);
            if (s === 1) o(pip, 6 * k, -6 * k - 1, 2.9);
          }
          o(pip, 0, -1, 3);
          end();
        }
      },
      ({ c, t, glass }) => {
        const { g, end, b, o, l, heart, star } = pen(c);
        glass(0, -1, 79, 49, 8, "#623e8f");
        const reach = ramp(t, 0.08, 0.42) - ramp(t, 0.54, 0.86),
          grip = ramp(t, 0.32, 0.52);
        const x = -21 + 19 * ramp(t, 0.01, 0.32) + 20 * ramp(t, 0.62, 0.95),
          y = -14 + 14 * reach;
        for (let i = 0; i < 7; i++)
          o([B, Y, M][i % 3], (i - 3) * 10, 15 + 2 * sin(i * 3), 6, 6, N, 1.5);
        b(P, -41, 18, 82, 8, 3, N);
        b(Y, -41, -25, 82, 6, 3, N);
        l(N, 5, [x, -20], [x, y]);
        l(C, 2, [x, -20], [x, y]);
        heart(-2 + (x + 2) * grip, 10 - 14 * grip * (1 - reach), 9.8);
        g(x, y, 0.04 * sin(20 * t));
        for (const s of signs) {
          g(s * 4, 0, s * (-0.45 + 0.48 * grip), s, 1);
          const hook = [
            [0, 0],
            [10, 4, 11, 12, 4, 16],
          ];
          l(N, 6, ...hook);
          l(M, 3.3, ...hook);
          end();
        }
        b(A, -8, -4, 16, 8, 3, N);
        o(W, 0, 0, 2);
        end();
        star(27, 21, 5);
      },
    ],
  },

  {
    id: "beginning",
    color: "#83e3ad",
    duration: 2140,
    words: {
      es: [
        "principio",
        "al principio",
        "comienzo",
        "empezar",
        "empieza",
        "empezó",
        "empezamos",
        "comenzar",
        "comienza",
      ],
      ca: [
        "principi",
        "al principi",
        "començament",
        "inici",
        "començar",
        "comença",
        "comences",
        "comencem",
      ],
      en: [
        "beginning",
        "beginnings",
        "begin",
        "begins",
        "began",
        "begun",
        "start",
        "starting",
        "started",
      ],
      ja: [
        "始まり",
        "はじまり",
        "始まる",
        "はじまる",
        "始める",
        "はじめる",
        "始めよう",
        "はじめよう",
        "スタート",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, b, o, l, shape } = pen(c);
        const go = ramp(t, 0.38, 0.86);
        b(N, -23, -25, 46, 16, 6);
        for (let i = 0; i < 3; i++) {
          const on =
            i === 0
              ? 1 - ramp(t, 0.16, 0.23)
              : i === 1
                ? hit(t, 0.29, 0.125)
                : ramp(t, 0.34, 0.415);
          o("#53486c", (i - 1) * 14, -17, 4.5);
          g();
          c.globalAlpha *= on;
          o([R, Y, L][i], (i - 1) * 14, -17, 5.4 + 0.8 * hit(t, 0.4, 0.1));
          o(W, 14 * i - 15, -18, 1.9);
          end();
        }
        l(D, 4, [-47, 21], [48, 21]);
        g(-23 + 55 * go, 12 - 0.8 * sin(26 * t), -0.07 * hit(t, 0.53, 0.16));
        shape(
          R,
          [-19, 4],
          [-23, -10],
          [-18, -10],
          [-15, -4],
          [-7, -5],
          [-5, -14, 6, -14, 8, -5],
          [19, -4, 23, 2, 20, 5],
        );
        l(Y, 3, [-11, -1], [13, -1]);
        for (const s of signs) {
          o(N, 12 * s, 3, 7);
          o(C, 12 * s, 3, 3.2);
          o(B, 12 * s + sin(52 * t) * 1.4, 3 + cos(52 * t) * 1.4, 1.3);
        }
        end();
        if (go > 0.01)
          for (let i = 0; i < 3; i++)
            l(C, 2.3, [-45 + 43 * go, 3 + i * 6], [-44 + 52 * go, 3 + i * 6]);
      },
      ({ c, t }) => {
        const { g, end, b, o, shape, l, rays } = pen(c);
        const a = ramp(t, 0.03, 0.59),
          rise = ramp(t, 0.12, 0.74);
        b("#8272c9", -31, -24, 62, 47, 5, N);
        b("#ffa478", -26, -20, 52, 40, 2);
        o(Y, 0, 7 - 15 * rise, 10);
        rays(0, 7 - 15 * rise, 12, 1.5 * t, W, 9);
        shape(M, [-26, 5], [-8, -3, 2, 15, 26, 3], [26, 20], [-26, 20]);
        for (const s of signs) {
          g(s * 27, 0, 0, -s, 1);
          shape(
            "#694787",
            [-1, -22],
            [27 - 44 * a, -22 + 5 * a],
            [27 - 44 * a, 22 - 5 * a],
            [-1, 22],
          );
          l(
            "#a794f7",
            2.4,
            [2 - 4 * a, -18],
            [22 - 36 * a, -18 + 5 * a],
            [22 - 36 * a, 18 - 5 * a],
          );
          o(Y, 21 - 35 * a, 1, 2.6);
          end();
        }
      },
      ({ c, t, ink }) => {
        const { g, end, b, shape, f, l, o } = pen(c),
          snap = hit(t, 0.39, 0.083);
        const angle =
          0.27 * (1 - ramp(t, 0.21, 0.39)) +
          0.07 * hit(t, 0.45, 0.1) +
          0.22 * ramp(t, 0.78, 0.98);
        ink?.({ scaleY: 1 - 0.054 * snap, y: 0.029 * snap });
        g(0, 4 + snap * 2, 0.04 * sin(t * 8));
        b("#465183", -30, -8, 60, 29, 5, N, 2.6);
        b("#303663", -25, -3, 50, 20, 3);
        g(
          0,
          7,
          0,
          0.79 + 0.25 * ramp(t, 0.34, 0.51) + 0.13 * hit(t, 0.54, 0.11),
        );
        shape(M, [-5, -8], [9, 0], [-5, 8]);
        end();
        for (const s of signs) {
          g(-30, -10, s === 1 ? -angle : 0, 1, s);
          b(N, 0, -7, 60, 8, 1);
          for (let j = 0; j < 5; j++) {
            const x = 5 + j * 11;
            f(W, [x, -7], [x + 6, -7], [x + 2, 0], [x - 4, 0]);
          }
          end();
        }
        o(Y, -27, -10, 3.3, 3.3, N, 1.2);
        end();
        for (const s of signs) {
          const k = hit(t, 0.47, 0.18);
          l(Y, 2.8, [35 * s, -8], [s * (38 + 9 * k), -11 - 7 * k]);
          l(P, 2.7, [36 * s, 0], [s * (40 + 8 * k), 3]);
        }
      },
    ],
  },

  {
    id: "ending",
    color: "#f594a8",
    duration: 2450,
    words: {
      es: [
        "final",
        "fin",
        "el fin",
        "se acabó",
        "se acaba",
        "termina",
        "terminó",
        "acabar",
      ],
      ca: [
        "final",
        "el final",
        "la fi",
        "s’ha acabat",
        "s’acaba",
        "acaba",
        "acabar",
        "acabat",
      ],
      en: ["end", "ending", "ends", "ended", "the end", "over now", "finish"],
      ja: [
        "終わり",
        "おわり",
        "終わる",
        "おわる",
        "終わった",
        "おわった",
        "おしまい",
        "結末",
        "けつまつ",
        "フィナーレ",
      ],
    },
    scenes: [
      ({ c, t, fran }) => {
        const { g, end, l, shape, b, o } = pen(c),
          shut = ramp(t, 0.41, 0.87);
        fran(
          0,
          3 + 5 * hit(t, 0.42, 0.13),
          0.79,
          0.22 * hit(t, 0.38, 0.17),
          "smile",
        );
        for (const s of signs) {
          g(s * 46, 0, 0, -s, 1);
          const w = 21 + 26 * shut;
          shape(
            "#b52c58",
            [0, -20],
            [w, -20],
            [w - 3, 0, w, 21],
            [w * 0.82, 25, w * 0.57, 21],
            [w * 0.28, 25, 0, 21],
          );
          for (let j = 0; j < 3; j++)
            l(
              "#f75874",
              5,
              [w * (0.15 + j * 0.3), -17],
              [w * (0.23 + j * 0.3), -2, w * (0.17 + j * 0.3), 17],
            );
          end();
        }
        b(Y, -49, -25, 98, 6, 2, N);
        for (let i = -3; i <= 3; i++) o(W, i * 13, 24, 2 + sin(t * 18 + i));
      },
      ({ c, t }) => {
        const { g, end, l, p, o } = pen(c),
          a = 0.13 * sin(9 * t);
        g(-21, 4, -0.07 + 0.48 * a);
        l(N, 6, [0, -24], [0, 22]);
        l("#ccdff4", 3, [0, -24], [0, 22]);
        o(Y, 0, -25, 3);
        const q = (i, j) => [
          9 * i,
          -22 + j * 7 + 3 * sin(i * 0.94 - 12 * t) * (i * 0.2),
        ];
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 4; j++)
            p(
              (i + j) % 2 ? N : W,
              null,
              0,
              q(i, j),
              q(i + 1, j),
              q(i + 1, j + 1),
              q(i, j + 1),
            );
        end();
        for (let i = 0; i < 8; i++) {
          const u = (t + i * 0.17) % 1;
          g((i % 2 ? -1 : 1) * (32 + 15 * u), -23 + 44 * u, 6 * u + i);
          c.globalAlpha *= sin(PI * u);
          l(i % 3 ? Y : P, 3, [-2, 0], [2, 0]);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, b, o, l, shape, f } = pen(c);
        const arrive = ramp(t, 0.05, 0.51),
          snap = ramp(t, 0.368, 0.514),
          cheer = ramp(t, 0.35, 0.55);
        const jump = hit(t, 0.54, 0.16) + 0.5 * hit(t, 0.78, 0.13);
        const x = -22 + 22 * arrive,
          stride = sin(34 * t),
          y = 1 + 3 * abs(stride) * (1 - cheer) - 5 * jump;
        o("#68527d", x, 25, 17 - 3 * jump, 3);
        for (const s of signs) {
          g(47 * s, 0);
          b("#9ab8df", -4, -23, 8, 49, 3, N);
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 4; j++)
              b((i + j) % 2 ? W : N, -6 + i * 6, -21 + j * 6, 6, 6);
          o(Y, 0, -24, 5, 5, N);
          b(B, -9, 21, 18, 6, 3, N);
          end();
        }
        g(x, y, -0.08 * stride * (1 - cheer));
        for (const s of signs) {
          const step = s * (1 - cheer) * stride;
          l("#ef8740", 4, [6 * s, 10], [8 * s + 6 * step, 18 - 4 * abs(step)]);
          o(
            A,
            10 * s + 6 * step,
            19 - 4 * abs(step),
            7,
            3.7,
            N,
            1.7,
            step * 0.7,
          );
          g(11 * s, 1, 0, s, 1);
          const up = 5 - 20 * cheer + 2 * stride;
          shape(
            Y,
            [-2, -4],
            [8, 0, 15, up - 6, 18, up],
            [15, up + 9, 5, 10, -2, 9],
          );
          end();
        }
        o(Y, 0, -1, 17, 19, N);
        o(W, 0, 9, 10, 6);
        for (const s of signs) {
          if (cheer < 0.5) o(N, 7 * s, -5, 2.4, 3);
          else l(N, 2.8, [7 * s - 3, -4], [7 * s, -10, 7 * s + 3, -4]);
        }
        o(A, 0, 1, 5.5, 3, N, 1.5);
        b("#ef5064", -17, -16, 34, 6, 3, N, 1.3);
        l(W, 1.8, [-13, -13], [13, -13]);
        end();
        for (const s of signs) {
          const r = x + s * 23 * snap,
            v = 6 + 7 * arrive - 11 * snap + 4 * snap * sin(21 * t + s);
          f(
            "#fa4060",
            [47 * s, 3],
            [33 * s, 3, r, v],
            [r + 4 * s, v + 4],
            [r, v + 8],
            [31 * s, 11, 47 * s, 11],
          );
          l("#ffa09a", 2, [46 * s, 4], [33 * s, 4, r, v + 1]);
          for (let i = 0; i < 3; i++) {
            const u = ramp(t, 0.39 + i * 0.048, 0.87 + i * 0.043);
            g(
              s * (18 + i * 8 + 4 * u),
              -7 - 16 * arch(u) + 13 * u,
              7 * u + i,
              sin(PI * u),
            );
            b([P, C, Y][i], -2, -4, 4, 8, 1);
            end();
          }
        }
      },
    ],
  },

  {
    id: "last",
    color: "#ffae79",
    duration: 2320,
    words: {
      es: [
        "último",
        "última",
        "últimos",
        "últimas",
        "última vez",
        "por última vez",
      ],
      ca: [
        "últim",
        "última",
        "últims",
        "últimes",
        "darrer",
        "darrera vegada",
        "darrers",
        "darreres",
        "últim cop",
      ],
      en: ["last", "last time", "last one", "the very last", "one last time"],
      ja: [
        "最後",
        "さいご",
        "最後の",
        "最後に",
        "最終",
        "さいしゅう",
        "ラスト",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, b, o, l, p, shine } = pen(c);
        b("#a83257", -50, -24, 100, 51, 8, N);
        b("#fc6d7b", -50, -26, 100, 50, 8, N);
        b("#ffc991", -46, -22, 92, 42, 6);
        for (let i = 0; i < 6; i++) {
          const x = ((i % 3) - 1) * 29,
            y = i < 3 ? -11.5 : 9.5;
          o("#a16854", x, y, 12.7, 10);
          o("#69394b", x, y, 10, 7);
          l("#d88e61", 2, [x - 7, y + 3], [x, y + 8, x + 7, y + 3]);
          if (i !== 4) {
            for (const s of signs)
              o("#8d5749", x + 6 * s, y + (i % 2 ? 1 : -1) * s, 1.6);
          }
        }
        for (const i of [0, 5, 3, 2, 1, 4]) {
          const last = i === 4,
            order = [0, 4, 3, 2, 5, 1][i];
          const u = last
            ? 0
            : ramp(t, 0.015 + order * 0.066, 0.185 + order * 0.066);
          if (u === 1) continue;
          const pick = last ? ramp(t, 0.35, 0.54) : 0;
          const bounce = last
            ? hit(t, 0.55, 0.15) + 0.42 * hit(t, 0.78, 0.1)
            : 0;
          g(
            ((i % 3) - 1) * (29 + 11 * u),
            (i < 3 ? -13 : 8) - 10 * u - 7 * pick - 3 * bounce,
            u * 0.6 + 0.19 * sin(19 * t) * pick,
            1 + 0.45 * pick + 0.14 * bounce - 0.54 * u,
          );
          c.globalAlpha *= 1 - u * u;
          b("#6f3339", -12, -5, 24, 14, 6, N, 1.5);
          b(last ? "#ba5937" : "#ae6244", -11, -9, 22, 14, 6);
          l("#ffbd76", 2, [-8, -4], [-7, -7, -4, -7]);
          p(
            "#ff7793",
            null,
            0,
            [0, 4],
            [-13, -3, -4, -9, 0, -4],
            [4, -9, 13, -3, 0, 4],
          );
          end();
          if (last)
            for (const s of signs)
              shine(
                s * 22,
                -9 * s,
                7 * hit(t, s === 1 ? 0.52 : 0.67, 0.225),
                W,
              );
        }
      },
      ({ c, t }) => {
        const { g, end, b, o, l, shape, f } = pen(c);
        o("#714763", 0, 21, 44, 6);
        o("#d7955c", 0, 20, 43, 4);
        for (let j = 0; j < 3; j++) {
          const x = (j - 1) * 25,
            y = [4, 2, -3][j],
            off = 0.13 + j * 0.13 + (j === 2 ? 0.32 : 0);
          const fade = ramp(t, off, off + 0.1),
            wind = 2 * sin(16 * t + j) + 9 * hit(t, off, 0.12);
          g(x, y);
          b("#ef856c", -10, 0, 20, 22 - y, 4, N);
          shape(
            "#ffdda4",
            [-10, 0],
            [-10, -7, 10, -6, 10, 0],
            [10, 5, 7, 12, 5, 3],
            [1, 1, 1, 12, -3, 10],
            [-6, 9, -5, 2, -10, 4],
          );
          l(N, 2.7, [0, -1], [0, -8]);
          if (fade < 1) {
            g(0, -7, 0, 1 - fade);
            shape(
              A,
              [0, 0],
              [-14, -4, -1, -13, wind, -18],
              [13, -5, 7, 1, 0, 0],
            );
            f(Y, [-3, -1], [-6, -5, 2, -8, 2, -11], [8, -3, 2, 1, -3, -1]);
            end();
          }
          g();
          c.globalAlpha *= fade * (1 - 0.72 * ramp(t, off + 0.15, off + 0.4));
          l(
            "#cedbfe",
            2.7,
            [0, -8],
            [6 + wind, -13, -8, -16, 4, -19],
            [12, -22, 2, -25, 5 + wind, -26],
          );
          end();
          end();
        }
      },
    ],
  },

  {
    id: "reason",
    color: "#ffe793",
    duration: 2250,
    words: {
      es: ["razón", "razones", "motivo", "motivos", "el porqué", "la razón"],
      ca: ["raó", "raons", "motiu", "motius", "el perquè", "la raó"],
      en: ["reason", "reasons", "reason why", "the reason", "explanation"],
      ja: [
        "理由",
        "りゆう",
        "わけがある",
        "訳がある",
        "原因",
        "げんいん",
        "理由は",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, l, o, b } = pen(c);
        const ring = hit(t, 0.55, 0.14) + 0.4 * hit(t, 0.73, 0.14);
        l(D, 4, [-50, 22], [48, 22]);
        g(36, 2 - 2 * ring, 0.21 * sin(44 * t) * ring);
        o("#e3874c", 0, -17, 4, 4, N);
        o("#de7144", 0, 14, 5, 5, N);
        shape(
          Y,
          [-16, 12],
          [-11, 6, -12, -1, -10, -8],
          [-7, -20, 9, -18, 11, -6],
          [12, 4, 12, 6, 16, 12],
        );
        b(A, -17, 9, 34, 6, 3, N);
        l(W, 3, [-7, -3], [-7, -9, -4, -10]);
        end();
        for (let j = 4; j >= 0; j--) {
          const flop = ramp(t, 0.025 + 0.086 * j, 0.24 + 0.086 * j);
          g(-42 + 13 * j, 20, (j === 4 ? 0.43 : 1.13) * flop);
          b(j % 2 ? B : "#f08c67", -5, -30, 10, 30, 2, N, 1.8);
          b(j % 2 ? C : W, -5, -30, 7, 29, 1.8);
          l(N, 1.4, [-5, -15], [2, -15]);
          for (const y of [-24, -7]) o(D, -1.5, y, 1.9);
          end();
        }
        for (const j of [-1, 0, 1]) {
          const a = -0.58 + j * 0.61;
          g(36, 0, a, ring, ring);
          l(Y, 3, [18, 0], [26, 0]);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, l, o, b, shape } = pen(c);
        const flat = ramp(t, 0.08, 0.37),
          locate = ramp(t, 0.16, 0.445);
        const y = 10 * flat,
          x = 29 - 16 * locate + 1.8 * sin(10 * t);
        o("#61486a", -16, 24, 36, 3);
        g(-18, y, 0, 1 + 0.12 * flat, 1 - 0.37 * flat);
        o("#504d72", 0, 0, 27, 27, "#958eb5", 2);
        g(0, 0, 0.56 * flat);
        for (let i = 0; i < 14; i++) {
          c.rotate(tau / 14);
          l(N, 3, [21, -3], [25, 1]);
        }
        o("#51678d", 0, 0, 17, 17, C, 3);
        for (let i = 0; i < 6; i++) {
          c.rotate(tau / 6);
          l(C, 2, [0, 0], [16, 0]);
        }
        o(Y, 0, 0, 6, 6, N);
        end();
        end();
        b("#504d72", -18 - 23 * flat, 19, 46 * flat + 0.1, 6, 3);
        g(6, y - 5, -0.08);
        l(W, 3, [-3, 2], [6, -5]);
        l(R, 4, [3, -9], [10, -2]);
        end();
        const lensY = -5 + 2 * sin(16 * t);
        g(x, lensY, 0, 0.32 + 0.68 * locate);
        c.globalAlpha *= 0.1 + 0.9 * locate;
        l(N, 13, [14, 12], [31, 26]);
        l(A, 8, [14, 12], [31, 26]);
        o("#26679c", 0, 0, 19, 19, N, 3);
        g();
        c.beginPath();
        c.arc(0, 0, 18, 0, tau);
        c.clip();
        o("#433e64", -12, 18, 23, 22, "#918da7", 3);
        l(N, 3, [-16, 3], [-10, 4]);
        l(N, 3, [1, 9], [5, 14]);
        g(0, 0, 0.73, 1 + 0.1 * hit(t, 0.54, 0.18));
        shape("#fff9dd", [-4, -11], [4, -11], [4, 5], [0, 14], [-4, 5]);
        for (let i = 0; i < 3; i++)
          l("#8e8db9", 2.25, [-4, -4 + 4 * i], [4, -7 + 4 * i]);
        b("#ff714f", -9, -14, 18, 7, 3, N);
        l(W, 2, [-6, -12], [2, -12]);
        end();
        end();
        for (let i = 0; i < 2; i++) {
          const u = (3.6 * t + i * 0.49) % 1;
          g(-10 - 16 * u, -3 - 8 * u, 0, 1 + 0.13 * u);
          c.globalAlpha *= sin(PI * u);
          l(C, 3, [0, 0], [-5, 0, -7, -7, -11, -4]);
          end();
        }
        o(null, 0, 0, 19, 19, C, 3.2);
        l(W, 2.5, [-15, -4], [-13, -11, -8, -13]);
        end();
      },
    ],
  },

  {
    id: "everything",
    color: "#fbb2ec",
    duration: 2490,
    words: {
      es: [
        "todo",
        "todo lo que",
        "absolutamente todo",
        "todo de mí",
        "todo de ti",
      ],
      ca: ["tot", "tot el que", "absolutament tot", "totes les coses"],
      en: [
        "everything",
        "anything and everything",
        "all of it",
        "every single thing",
      ],
      ja: [
        "すべて",
        "全て",
        "全部",
        "ぜんぶ",
        "何もかも",
        "なにもかも",
        "あらゆる",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, o, l, shape, f } = pen(c);
        const fit = ramp(t, 0.09, 0.48),
          settle = hit(t, 0.49, 0.12);
        g(
          -11 + 11 * fit,
          1 + settle,
          0.04 * sin(12 * t),
          1 + 0.045 * settle,
          1 - 0.06 * settle,
        );
        o("#6f323f", 0, 2, 27, 25, N);
        for (let i = 1; i <= 6; i++) {
          const offset = i === 6 ? 24 * (1 - fit) : 0;
          g(offset, -offset * 0.22, (i * PI) / 3 - offset * 0.01);
          shape("#e99743", [0, 0], [23, -13.5], [29, -5, 29, 5, 23, 13.5]);
          f("#ffda66", [2, 0], [19, -10], [22, -4, 22, 4, 19, 10]);
          o("#ce3d3f", 15, -1, 4.5, 4.5, "#973139", 1.2);
          o("#ff8070", 14, -2, 1.4);
          o(G, 9, 2, 2.3, 1.4, null, 0, 0.7);
          l("#ffe4a3", 2.2, [23, -7], [25, 0, 23, 5]);
          end();
        }
        end();
        for (const s of signs) {
          g(36 * s, 0, 0, s * settle, settle);
          l(Y, 3, [0, -6], [9, -12]);
          l(P, 3, [0, 3], [8, 6]);
          end();
        }
      },
      ({ c, t }) => {
        const { g, end, shape, o, b, l, f } = pen(c);
        const squeeze =
          ramp(t, 0.16, 0.45) -
          0.37 * hit(t, 0.61, 0.13) +
          0.04 * ramp(t, 0.75, 0.92);
        const bounce = hit(t, 0.46, 0.11) + 0.42 * hit(t, 0.74, 0.12);
        g(0, 2 * bounce, 0, 1 + 0.04 * bounce, 1 - 0.06 * bounce);
        o("#45354f80", 0, 24, 41, 3);
        for (const s of signs) o(N, s * 27, 22, 5);
        g(0, 5, 0, 1, 1 - 0.21 * squeeze);
        b(C, -31, -21, 54, 24, 4, N);
        g(-16, -9, -0.24);
        shape(
          Y,
          [-17, -8],
          [-9, -16],
          [-3, -15],
          [3, -11, 8, -15],
          [16, -12],
          [21, -4],
          [14, 0],
          [11, -3],
          [12, 14],
          [-10, 14],
          [-10, -5],
          [-15, -2],
        );
        l("#e38647", 2.4, [-4, -14], [2, -7, 7, -14]);
        end();
        g(16, -11, 0.22);
        b("#da5987", -11, -12, 23, 29, 4, N);
        for (const y of [-6, 2, 10]) l(W, 3, [-8, y], [8, y]);
        end();
        end();
        g(0, -20 + 9 * squeeze, -0.09 + 0.07 * squeeze);
        b("#ff9451", -36, -2, 72, 9, 3, N);
        l("#9a4c40", 5, [-9, -1], [-8, -8], [8, -8], [9, -1]);
        for (const s of signs) b(Y, s * 23 - 4, -2, 8, 9, 1, N, 1.5);
        end();
        b("#ce643c", -36, 3, 72, 20, 5, N, 2.6);
        for (const s of signs) {
          b("#8b3f44", s * 23 - 4, 3, 8, 20, 1, N, 1.4);
          b(Y, s * 23 - 5, 4, 10, 7, 2, N, 1.6);
        }
        g(-3, 13, -0.2);
        b("#9aeef3", -9, -6, 18, 12, 1, N, 1.5);
        f(G, [-8, 5], [0, -3], [8, 5]);
        o(W, 5, -3, 2);
        end();
        g(29, -2 - 4 * squeeze, 0.17 * sin(t * 14) + 0.21 * squeeze);
        shape(
          "#81c8f8",
          [-4, -5],
          [9, -5],
          [9, 5],
          [15, 5],
          [22, 6, 21, 17, 13, 17],
          [0, 17],
          [-4, 14],
        );
        l(W, 2.7, [-2, -2], [8, -2]);
        l(W, 2.7, [-2, 3], [8, 3]);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, o, shape, b, l, leaf } = pen(c);
        const shake = hit(t, 0.24, 0.22) * sin(42 * t);
        g(0, 1.1 * shake, 0.022 * shake);
        l("#8e4c3a", 5, [-44, -25], [-19, -15, 5, -26, 41, -22]);
        l("#c2844c", 2.3, [-42, -26], [-27, -21, -8, -23]);
        for (const s of signs) {
          l("#a86442", 3.8, [s * 28, -22], [s * 36, -14]);
          g(s * 36, -14, s * 0.21, s, 1);
          leaf(0, 0, 0.47 + shake * 0.11, 7, L);
          end();
        }
        end();
        const thud = [0.32, 0.46, 0.59].map((time) => hit(t, time, 0.09));
        const tilt = 0.08 * (thud[1] - thud[0]);
        g(0, 2 * max(...thud), tilt);
        shape("#bc603d", [-32, 7], [32, 7], [23, 24], [-23, 24]);
        for (let j = 0; j < 3; j++) {
          const k = ramp(t, 0.06 + j * 0.13, 0.32 + j * 0.13),
            x = (j === 1 ? 1 : j === 0 ? -1 : 0) * (21 - 3 * k);
          const y =
            -12 +
            (j === 2 ? 13 : 19) * k -
            2.8 * hit(t, 0.39 + j * 0.13, 0.075);
          g(x, y, 0.23 * sin(15 * t + j));
          l("#925444", 2.7, [0, -4], [1, -12]);
          leaf(0, -5, 0.55, 4.1, L);
          shape(
            j === 2 ? Y : R,
            [0, -6],
            [-11, -13, -14, 4, -4, 9],
            [0, 11, 2, 9, 4, 9],
            [13, 5, 13, -12, 0, -6],
          );
          l(W, 2.4, [-6, -1], [-6, -4, -4, -4]);
          end();
        }
        shape("#cc7c43", [-30, 11], [30, 11], [23, 24], [-23, 24]);
        for (let j = -2; j <= 2; j++)
          l("#874638", 2.8, [j * 11, 12], [j * 9, 22]);
        l("#ffc671", 2.5, [-24, 18], [24, 18]);
        b("#f7b155", -33, 8, 66, 6, 2, N);
        end();
      },
      ({ c, t }) => {
        const { g, end, b, shape, o, l, leaf } = pen(c);
        const x = -17 + 38 * ramp(t, 0.06, 0.88),
          bounce = abs(sin(17 * t));
        g(x, 1 - 2 * bounce, 0.05 * sin(17 * t));
        l(N, 7, [-39, -11], [-30, -11], [-20, 15], [24, 15]);
        l(C, 3.8, [-39, -11], [-30, -11], [-20, 15], [24, 15]);
        for (const s of signs) {
          o(N, s * 16, 21, 6);
          o(B, s * 16, 21, 3.5);
          o(W, s * 16 + 1.4 * cos(33 * t), 21 + 1.4 * sin(33 * t), 1.5);
        }
        g(-13, -3, -0.39 + 0.06 * bounce);
        b(A, -6, -23, 13, 31, 6, N);
        for (let i = 0; i < 3; i++)
          l(W, 2.3, [-3, -17 + 6 * i], [2, -19 + 6 * i]);
        end();
        g(14, -6, 0.35 - 0.08 * bounce);
        shape(
          "#c8effc",
          [-8, 7],
          [-8, -11],
          [-3, -16],
          [5, -16],
          [9, -11],
          [9, 7],
        );
        b(B, -5, -19, 11, 5, 1, N);
        b(V, -7, -10, 15, 11, 2);
        end();
        const fall = ramp(t, 0.12, 0.52);
        const y = -4 - 9 * arch(fall) - 5 * fall - 4 * hit(t, 0.62, 0.1);
        g(-4 + 4 * fall, y, 0.47 * (fall - 1));
        o(R, 0, 0, 10, 9, N);
        leaf(0, -6, 0.52, 5, L);
        l(W, 2.2, [-6, -1], [-6, -4, -3, -5]);
        end();
        shape("#57bdc0", [-28, -6], [31, -6], [25, 11], [-21, 11]);
        b(M, -29, -8, 60, 5, 2, N);
        for (let i = -2; i < 3; i++) l(G, 3, [i * 9, 0], [i * 8, 7]);
        end();
      },
      ({ c, t }) => {
        const { g, end, b, o, shape, l, f, star } = pen(c);
        const scoop = ramp(t, 0.13, 0.55),
          lift = arch(scoop);
        const hug = ramp(t, 0.36, 0.63),
          bob = 2 * hit(t, 0.55, 0.12);
        const hand = -15 + 31 * scoop,
          palm = 6 + 16 * scoop - 12 * lift + bob;
        g(
          21 + 9 * scoop + 5 * lift,
          -7 + bob - 0.9 * hit(t, 0.68, 0.1),
          -0.18 + 0.25 * lift + 0.07 * hug,
        );
        shape("#567fcf", [-14, 30], [-18, 9, 9, 3, 15, 16], [17, 30]);
        for (const s of signs) o(S, s * 15, 1, 4, 5, N);
        o(S, 0, -1, 16, 16, N, 2.2);
        shape(
          "#763e32",
          [-16, 1],
          [-22, -9, -13, -22, -7, -19],
          [-1, -24, 6, -19, 9, -17],
          [17, -17, 19, -6, 15, -2],
          [14, -9, 8, -6, 5, -12],
          [6, -7, -2, -7, -6, -6],
          [-4, -11, -12, -10, -16, 1],
        );
        for (const s of signs) {
          const x = s * 6;
          l(N, 2.8, [x - 2.3, -1], [x, -6, x + 2.3, -1]);
          o("#fa8276", s * 10, 3, 3, 1.5);
        }
        shape("#9c3448", [-5, 4], [5, 4], [3, 11, -3, 11, -5, 4]);
        end();
        const edge = -7 - 7 * scoop,
          floor = edge + 8;
        shape("#ffbe72", [-56, 8], [-50, edge], [-16, edge], [-9, 8]);
        shape("#965039", [-52, 8], [-48, edge + 3], [-18, edge + 3], [-13, 8]);
        f("#663342", [-48, edge + 3], [-45, floor], [-47, 8], [-52, 8]);
        f("#663342", [-18, edge + 3], [-21, floor], [-19, 8], [-13, 8]);
        f("#d9874c", [-45, floor], [-21, floor], [-19, 8], [-47, 8]);
        l("#6c3441", 1.6, [-45, floor], [-21, floor]);
        const left = [
          [11 + 4 * scoop, 9],
          [-3 - 4 * scoop, 7, hand - 15 * scoop, palm + 4 * scoop, hand, palm],
        ];
        const right = [
          [28 + 7 * scoop, 9],
          [46 + 6 * scoop, 6, 57, 24, 42, 23],
          [38 - 4 * hug, 22],
        ];
        for (const arm of [left, right]) {
          l(N, 11, ...arm);
          l("#618bee", 7, ...arm);
        }
        const toss = (j, x, y, dx, dy, h) => {
          const a = ramp(t, 0.13 + 0.006 * j, 0.5 + 0.01 * j);
          g(
            x + (dx - x) * a,
            y + (dy - y) * a - h * arch(a) + bob * a,
            (j === 1 ? 0.84 : 0.27) * arch(a) - 0.13 + 0.16 * a,
          );
        };
        toss(0, -44, -6, 7, 5, 13);
        for (const s of signs) o("#b66837", s * 7, -10, 4.7, 4.7, N);
        o("#d39149", 0, 6, 9, 10, N);
        o("#efaa61", 0, -4, 10, 9, N);
        for (const s of signs) o(N, 4 * s, -6, 1.5, 1.8);
        o("#fff0c3", 0, -1, 5, 3.5);
        o(N, 0, -2, 2.1, 1.6);
        shape(R, [-5, 4], [0, 6], [5, 4], [5, 10], [0, 8], [-5, 10]);
        end();
        toss(1, -21, -5, 39, 13, 6);
        o(C, 0, 0, 11, 11, N, 2.3);
        f(Y, [-10, -2], [-2, -9, 5, -9, 9, -6], [5, -11, -6, -14, -10, -2]);
        f(
          P,
          [-9, 4],
          [-4, -2, 3, -7, 10, -4],
          [5, -3, -1, 3, -1, 10],
          [-6, 9, -8, 6, -9, 4],
        );
        o(W, -5, -5, 2);
        end();
        toss(2, -33, 3, 22, 17, 8);
        shape(
          R,
          [-15, 4],
          [-15, -4],
          [-10, -5],
          [-6, -10],
          [5, -10],
          [9, -5],
          [15, -3],
          [15, 4],
        );
        b(C, -6, -8, 11, 5, 1, N, 1.1);
        for (const s of signs) {
          o(N, s * 9, 4, 4);
          o("#b8c9e5", s * 9, 4, 2);
        }
        end();
        shape("#c2784a", [-56, 8], [-9, 8], [-12, 26], [-53, 26]);
        b("#ffbe72", -57, 6, 49, 5, 1.6, N);
        star(-32, 18.5, 6.8, Y, 0.12);
        o(S, hand, palm, 6, 4.5, N);
        o(S, 38 - 4 * hug, 21 + bob, 6, 4.5, N);
      },
    ],
  },

  {
    id: "nothing",
    color: "#bdc5e8",
    duration: 2310,
    words: {
      es: ["nada", "sin nada", "nada de nada", "no queda nada"],
      ca: ["res", "no res", "res de res", "no tinc res", "no queda res"],
      en: [
        "nothing",
        "nothing at all",
        "nothing left",
        "nothing else",
        "not a thing",
      ],
      ja: [
        "何もない",
        "なにもない",
        "何も無い",
        "何もなく",
        "なにもなく",
        "虚無",
        "きょむ",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, b, l, o } = pen(c);
        const out = ramp(t, 0.05, 0.4),
          shrug = hit(t, 0.57, 0.16);
        g(0, -1 + shrug);
        b("#eb6658", -20, -29, 40, 21, 4, N);
        l("#ff9c77", 2.6, [-12, -19], [7, -19]);
        shape(
          "#4772bd",
          [-22, -12],
          [22, -12],
          [24, 21],
          [6, 21],
          [0, 5],
          [-6, 21],
          [-24, 21],
        );
        b("#8c5641", -23, -14, 46, 7, 2, N);
        b(Y, -6, -14, 12, 8, 2, N);
        l("#2a4f97", 2, [0, -5], [0, 3]);
        for (const s of signs) {
          g(0, 0, 0, s, 1);
          b("#92bdeb", 6, 15, 19, 6, 2, N, 1.4);
          shape(
            "#e95358",
            [8, 22],
            [21, 22],
            [30, 23, 30, 28, 27, 28],
            [8, 28],
          );
          l(W, 2.6, [10, 27], [27, 27]);
          l("#25457b", 3, [11, -5], [14, 2, 22, 3]);
          const reach = 15 + 23 * out,
            y = -5 - 4 * shrug;
          const sleeve = [
            [17, -21],
            [27 + 16 * out, -23 + 3 * shrug],
            [reach + 2, y - 3],
          ];
          l(N, 13, ...sleeve);
          l("#ef7065", 9, ...sleeve);
          g(16, -2, -0.06 - 0.14 * shrug, 0.18 + 0.8 * out, 0.25 + 0.74 * out);
          shape(
            "#f4f4ff",
            [0, 0],
            [9, -2, 13, -10, 24, -6],
            [28, 11, 13, 18],
            [0, 18, -4, 9, 0, 0],
          );
          l("#899bc0", 2.5, [3, 5], [10, 12, 19, 6]);
          end();
          g(reach, y, -0.24);
          shape(
            S,
            [-5, -6],
            [6, -6],
            [9, 3, 7, 7, 4, 7],
            [-3, 7],
            [-8, 5, -8, -1, -5, -6],
          );
          l("#aa5c46", 1.7, [0, 1], [-3, -1, -6, 2]);
          end();
          end();
        }
        end();
      },
      ({ c, t }) => {
        const { g, end, l, o, shape, b } = pen(c);
        const tapped = hit(t, 0.33, 0.1) + hit(t, 0.6, 0.09);
        const tip = 0.55 - 0.48 * ramp(t, 0.05, 0.35) + 0.16 * tapped;
        const drip = ramp(t, 0.4, 0.64);
        g(-5, -8 + 2 * tapped, tip);
        shape(
          "#5d95bf",
          [-13, -13],
          [-13, -21, -9, -21, -5, -21],
          [7, -21],
          [14, -21, 14, -16, 14, -11],
          [14, 2],
          [13, 7, 6, 8, 6, 12],
          [6, 17],
          [-5, 17],
          [-5, 12],
          [-6, 8, -13, 8, -13, 1],
        );
        shape(
          "#224563",
          [-10, -14],
          [-9, -18, 9, -18, 11, -14],
          [11, 0],
          [7, 6, 3, 5, 1, 9],
          [-3, 5, -10, 4, -10, 0],
        );
        l("#d5fcff", 3, [-8, -13], [-8, -4]);
        b("#a2d8ea", -8, 13, 17, 5, 2, N);
        if (drip < 1) {
          g(0, 17 + 14 * drip, -tip, 1 - drip * 0.6);
          shape(C, [0, -3], [-11, 11, 10, 11, 0, -3]);
          end();
        }
        end();
        for (const s of signs) {
          const q = hit(t, 0.63, 0.14);
          g(-5 + s * (10 + 7 * q), 21 - 6 * q, s * 0.55, q);
          o(C, 0, 0, 2.5, 4.7);
          end();
          g(-5 + s * 20, -4, 0, s * tapped, tapped);
          l(Y, 2.8, [0, 0], [11, -10]);
          end();
        }
        o("#70cbe4", -5, 23, 17 * ramp(t, 0.59, 0.71), 2.5);
      },
      ({ c, t }) => {
        const { g, end, b, o, shape, l, leaf } = pen(c);
        const open = ramp(t, 0.06, 0.34),
          drift = ramp(t, 0.25, 0.92);
        b("#9b5448", -13, 3, 10, 23, 2, N);
        l("#eea96a", 2.5, [-10, 12], [-10, 23]);
        shape(
          "#64b5db",
          [-33, 8],
          [-33, -9],
          [-32, -20, -24, -20, -17, -20],
          [7, -20],
          [21, -19, 21, -8, 21, 7],
        );
        shape(
          "#282044",
          [-4, 7],
          [-4, -9],
          [-2, -24, 20, -24, 20, -9],
          [20, 7],
        );
        l(C, 2.5, [-27, -13], [-21, -17, -11, -16]);
        g(-21, -2, -0.15 + open * 1.4);
        l(N, 4, [0, 0], [0, -21]);
        b(P, -1, -22, 14, 8, 2, N, 1.6);
        end();
        o(Y, -21, -2, 3.5, 3.5, N);
        g(20, 7, 0, 1, 1 - 1.38 * open);
        shape(B, [-23, 0], [-23, -14], [-22, -29, 0, -29, 0, -14], [0, 0]);
        l(C, 2, [-17, -11], [-7, -11]);
        end();
        if (drift > 0.01) {
          l(
            "#b2edfa",
            1.9,
            [6, -5],
            [10 + 22 * drift, -12, 15 + 25 * drift, -3],
          );
          leaf(
            9 + 36 * drift,
            -3 + 6 * sin(10 * drift),
            6 * drift,
            6.5 * pop(t, 0.29, 0.18),
            Y,
          );
        }
      },
      ({ c, t }) => {
        const { g, end, o, l, b, shape } = pen(c);
        o("#627ca5", -3, 2, 29, 22, N, 2.5);
        o(W, -3, 0, 29, 21, N);
        o("#d6edfd", -3, 0, 22, 15, "#81a8d2", 2.4);
        l("#ffffff", 2.9, [-20, -5], [-16, -11, -8, -11]);
        const settle = ramp(t, 0.07, 0.3);
        for (const s of signs) {
          g(s * 37 - 3, 1, s * 0.24 * (1 - settle));
          b(B, -3.5, -1, 7, 21, 3, N);
          if (s < 0) {
            b(C, -5, -13, 10, 12, 4, N);
            for (let j = -1; j <= 1; j++) l(C, 2.4, [j * 4, -20], [j * 4, -10]);
          } else shape(C, [-3, -2], [-2, -20, 7, -26, 7, -12], [6, -2]);
          end();
        }
        const walk = ramp(t, 0.08, 0.94),
          stride = sin(44 * t);
        const hop = hit(walk, 0.76, 0.22);
        g(
          -8 + 58 * walk,
          3 - 12 * walk - 13 * hop + stride * 0.8,
          -0.14 - 0.13 * hop,
          0.91,
        );
        for (const x of [-6, 0, 6]) l(N, 2, [x, 1], [x + 2 * stride, 7]);
        o("#bd684c", -7, 0, 5, 4, N);
        o("#ef9548", 0, 0, 3.6);
        o("#db673a", 6, -1, 4.4, 4.4, N);
        o(W, 8, -2, 1.2);
        l(N, 1.7, [6, -4], [10, -8]);
        shape(Y, [-7, -6], [-4, -12], [4, -10], [3, -5]);
        end();
      },
    ],
  },

  {
    id: "strength",
    color: "#ffb175",
    duration: 2240,
    words: {
      es: ["fuerza", "fuerzas", "fortaleza", "dame fuerzas"],
      ca: ["força", "forces", "la força", "dona’m forces"],
      en: ["strength", "inner strength", "strengths", "stamina"],
      ja: [
        "力",
        "ちから",
        "強さ",
        "つよさ",
        "底力",
        "そこぢから",
        "体力",
        "たいりょく",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, l, o } = pen(c);
        const flex = ramp(t, 0.05, 0.43) + 0.16 * hit(t, 0.68, 0.14);
        g(0, 0, -0.09 * flex);
        shape(
          "#f39568",
          [-39, 11],
          [-31, -4, -27, -14, -16, -8],
          [-9, -7, -11, -3, -6, 0],
          [1, -6 - 14 * flex, 19, -11 - 9 * flex, 23, 3],
          [26, 8, 38, 6, 39, 7],
          [39, 21],
          [17, 24, -4, 26, -15, 19],
          [-37, 25, -44, 16, -39, 11],
        );
        l("#b64d4e", 2.7, [-11, 2], [-14, 8, -11, 13, -5, 15]);
        l("#ffcea1", 3.8, [-4, -2], [7, -10 * flex, 14, -6 * flex]);
        g(-23, -7, -0.28 + 0.21 * flex);
        shape(
          S,
          [-8, 1],
          [-9, -11],
          [-6, -16],
          [7, -16],
          [14, -7],
          [12, 0],
          [6, 3],
          [0, 0],
        );
        for (let j = 0; j < 3; j++)
          l("#b75f55", 1.5, [-4 + j * 5, -13], [-4 + j * 5, -8]);
        l("#b75f55", 2, [2, -5], [0, -9, 10, -7]);
        end();
        end();
        for (let i = 0; i < 3; i++)
          l(Y, 3, [19 + i * 6, -13 + i], [24 + i * 8, -20 - 3 * flex + 2 * i]);
      },
      ({ c, t }) => {
        const { g, end, l, b, shape, o, f } = pen(c);
        const lift = ramp(t, 0.08, 0.44) - 0.29 * ramp(t, 0.72, 0.94);
        const shake = sin(38 * t) * hit(t, 0.32, 0.26),
          y = 7 - 17 * lift + shake;
        o("#684e74aa", 0, 27, 25, 2.5);
        for (const s of signs) {
          const arm = [
            [8 * s, 21],
            [22 * s, 18 - 9 * lift + 2 * shake],
            [17 * s, y + 3],
          ];
          l(N, 11, ...arm);
          l(S, 7, ...arm);
          o(S, 17 * s, y + 3, 5, 4, N);
          o("#7e3646", s * 9, 12, 5, 7, N);
        }
        shape("#ef4d6a", [-12, 27], [-11, 15, 9, 14, 12, 27]);
        b(Y, -8, 23, 16, 3, 1);
        g(0.7 * shake, 15 - 6 * lift, 0, 0.82 + 0.16 * lift);
        o(S, 0, 0, 11, 11, N);
        shape(
          "#85423d",
          [-11, -1],
          [-14, -13, 6, -17, 11, -6],
          [12, -3, 12, 0, 12, 0],
          [8, -2, 4, -5, 3, -7],
          [-3, -5, -5, -3, -11, -1],
        );
        l(P, 3.5, [-10, -5], [0, -9, 10, -5]);
        for (const s of signs) {
          o(N, 4 * s, 0, 1.6, 2);
          l(N, 1.5, [3 * s, -2], [7 * s, -4]);
        }
        l(N, 2, [-3, 4], [0, 1 + 8 * lift, 3, 4]);
        end();
        g(0, y, 0.018 * shake + 0.03 * sin(10 * t));
        shape(
          "#18b694",
          [-37, 0],
          [-37, -9, -31, -10, -26, -10],
          [-18, -17],
          [-11, -20, 6, -20, 12, -18],
          [23, -10],
          [38, -8, 39, -3, 37, 2],
          [-36, 2],
        );
        f(C, [-22, -10], [-15, -16], [-5, -16], [-5, -10]);
        f(C, [-2, -10], [-2, -16], [10, -16], [19, -10]);
        l("#89f7d4", 2.6, [-30, -6], [27, -6]);
        b(W, 30, -6, 7, 4, 1);
        b(R, -36, -6, 5, 5, 2);
        for (const s of signs) {
          o(N, s * 26, 1, 7.5);
          o("#9ab0d6", s * 26, 1, 4);
          o(W, s * 26 - 1, 0, 1.7);
          for (const j of [-1, 1])
            l(
              j < 0 ? Y : A,
              3,
              [(42 + 2 * j) * s, -5 + j * 4],
              [(47 + 6 * lift) * s, -6 + j * 8],
            );
        }
        end();
      },
      ({ c, t }) => {
        const { g, end, shape, l, o, b } = pen(c);
        const strain = sin(14 * t),
          drag = 6 * strain + 5 * ramp(t, 0.6, 0.8);
        for (const s of signs) {
          const skin = s < 0 ? S : "#cc805b",
            kit = s < 0 ? B : P,
            pull = 0.5 + 0.5 * strain * s;
          g(s * 28, 18, 0, -s, 1);
          for (const j of signs) {
            l(N, 9, [-4, 0], [j * 9, 8]);
            l(kit, 5, [-4, 0], [j * 9, 8]);
            b(W, j * 10 - 4, 5, 12, 5, 2, N);
          }
          g(-3, -1, -0.25 - 0.28 * pull);
          shape(kit, [-8, 2], [-10, -19, 8, -16, 8, 2]);
          o(skin, 1, -26, 12.4, 12.5, N, 2.4);
          shape(
            s < 0 ? "#89503b" : "#513449",
            [-11, -22],
            [-20, -38, -8, -41, -2, -38],
            [5, -42, 11, -36, 13, -33],
            [8, -29, 2, -34, -2, -31],
            [-9, -30, -5, -22, -11, -22],
          );
          l(kit, 4, [-12, -30], [-1, -34, 11, -31]);
          l(N, 2.3, [4, -26], [8, -24], [5, -23]);
          l(N, 1.9, [3, -19], [8, -21, 10, -19]);
          o("#ff8678", 0, -22, 2.8, 1.5);
          g(-14, -25 + 4 * pull, 0.45);
          shape(C, [0, -4], [-7, 2, -1, 8, 3, 3], [4, 1, 1, -3, 0, -4]);
          end();
          end();
          end();
        }
        const height = 4 + 2 * sin(t * 18);
        l(N, 8, [-55, 11], [-24, height], [24, height], [55, 11]);
        l("#e6a452", 4.6, [-55, 11], [-24, height], [24, height], [55, 11]);
        g(drag, height, 0.27 * strain);
        shape(R, [-4, -4], [4, -4], [6, 15], [0, 11], [-6, 15]);
        l(Y, 2.2, [-3, -1], [3, -1]);
        end();
        for (const s of signs) {
          const x = s * 21 + drag * 0.42;
          l(N, 10, [s * 37, 3], [s * 33, 12], [x, height]);
          l(s < 0 ? S : "#cc805b", 6, [s * 37, 3], [s * 33, 12], [x, height]);
          o(s < 0 ? S : "#cc805b", x, height, 6, 5, N);
        }
      },
    ],
  },

  {
    id: "peace",
    color: "#bcf1cb",
    duration: 2420,
    words: {
      es: ["paz", "en paz", "tranquilidad", "serenidad", "calma"],
      ca: ["pau", "en pau", "tranquil·litat", "serenitat", "calma"],
      en: [
        "peace",
        "peaceful",
        "peace of mind",
        "serenity",
        "tranquility",
        "tranquillity",
        "calm",
      ],
      ja: [
        "平和",
        "へいわ",
        "安らぎ",
        "やすらぎ",
        "穏やか",
        "おだやか",
        "安寧",
        "あんねい",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const { g, end, shape, o, l, leaf, f } = pen(c);
        const flap = sin(12 * t);
        g(-11 + 9 * t, 4 + 2 * flap, -0.08);
        g(-1, 2, 0.43 * flap, 0.79);
        shape(
          "#a9bff0",
          [0, 3],
          [-2, -11, -18, -25, -4, -31],
          [13, -15, 24, -4, 7, 1],
        );
        end();
        shape(
          W,
          [-13, 0],
          [-32, -8],
          [-29, 2],
          [-34, 9],
          [-16, 8],
          [1, 24, 19, 10, 21, -2],
          [29, -15, 11, -18, 7, -7],
          [5, -3, -4, 2, -13, 0],
        );
        f(Y, [22, -9], [32, -7], [21, -4]);
        o(N, 17, -9, 2);
        g(-1, 3, -0.23 + 0.56 * flap);
        shape(
          W,
          [7, -1],
          [-6, -19, -19, -10, -26, -24],
          [-29, -22, -29, -14, -26, -10],
          [-31, -9, -26, -3, -23, -2],
          [-26, 3, -12, 8, 7, 1],
        );
        l("#8eb7da", 2.5, [-18, -9], [-15, -5, -9, -4]);
        end();
        g(28, -7, 0.22 * flap);
        l(G, 2.4, [-4, 8], [11, -10]);
        leaf(3, -1, 0.4, 7, L);
        leaf(2, 1, -1.26, 6, M);
        leaf(8, -7, 0.1, 5, L);
        end();
        end();
      },
      ({ c, t }) => {
        const { g, end, o, l, leaf } = pen(c),
          swing = 0.21 * sin(8 * t);
        g(0, 0, swing);
        o("#4a63a2", 0, 0, 21, 21, N, 2.4);
        o(null, 0, 0, 18, 18, C, 3.8);
        l(W, 3.7, [0, -18], [0, 18]);
        l(W, 3.7, [-13, 12], [0, -1], [13, 12]);
        end();
        for (const s of signs) {
          g(s * 22, 12, 0, s, 1);
          l(G, 3, [-6, 13], [19, 5, 18, -14, 12, -25]);
          for (let j = 0; j < 4; j++) {
            const k = ramp(t, j * 0.05, 0.21 + j * 0.05);
            leaf(
              5 + 9 * sin(j * 0.75),
              6 - j * 7,
              0.28 + 0.12 * j,
              7.3 * k,
              j % 2 ? M : L,
            );
          }
          g(11, -24, 0.34 + 2 * t, pop(t, 0.23, 0.25));
          for (let j = 0; j < 5; j++) {
            c.rotate(tau / 5);
            o(W, 0, -5, 2.9, 4);
          }
          o(Y, 0, 0, 3.8);
          end();
          end();
        }
      },
    ],
  },
];

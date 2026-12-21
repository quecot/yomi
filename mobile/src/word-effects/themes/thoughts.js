const { sin, cos, PI } = Math;
const pair = [-1, 1],
  paper = "#fff5d9",
  dark = "#202040",
  gold = "#ffca53",
  mint = "#61e9c3",
  pink = "#ff6481",
  blue = "#77ceff",
  lilac = "#ac95ff",
  peach = "#ffbe94",
  brown = "#8c4d3e";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const pulse = (t, k, w) => 1 - ease(Math.abs(t - k), 0, w);
function verb(id, color, duration, es, ca, en, ja, scenes) {
  const words = {};
  for (const [lang, str] of Object.entries({ es, ca, en, ja }))
    words[lang] = str.split("|");
  return { id, color, duration, words, scenes };
}

function take(draw) {
  return ({ c, t, ink, fran, glass }) => {
    const e = (a, b) => ease(t, a, b),
      b = (k, w) => pulse(t, k, w);
    function pose(x, y, r, f, k = 1, h = k) {
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.scale(k, h);
      f();
      c.restore();
    }
    function oval(f, x, y, w, h = w, a = 0) {
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, 2 * PI);
      c.fillStyle = f;
      c.fill();
    }
    function box(f, x, y, w, h, r = 2) {
      c.beginPath();
      c.roundRect(x - w / 2, y - h / 2, w, h, r);
      c.fillStyle = f;
      c.fill();
    }
    function path(f, width, start, ...segments) {
      c.beginPath();
      c.moveTo(...start);
      for (const a of segments) {
        if (a.length === 2) c.lineTo(...a);
        else if (a.length === 4) c.quadraticCurveTo(...a);
        else c.bezierCurveTo(...a);
      }
      if (width) {
        c.strokeStyle = f;
        c.lineWidth = width;
        c.stroke();
      } else {
        c.closePath();
        c.fillStyle = f;
        c.fill();
      }
    }
    const fill = (f, ...p) => path(f, 0, ...p);
    function glint(x, y, k) {
      fill(
        paper,
        [x - k, y],
        [x, y, x, y - k * 1.25],
        [x, y, x + k, y],
        [x, y, x, y + k * 1.25],
        [x, y, x - k, y],
      );
    }
    function heart(x, y, k, f = pink, r = 0) {
      pose(
        x,
        y,
        r,
        () => {
          fill(f, [0, 10], [-23, -4, -6, -15, 0, -6], [6, -15, 23, -4, 0, 10]);
          oval("#ffffffa6", -5, -5, 2.5, 1.4, -0.6);
        },
        k,
      );
    }
    function eye(x, y, k = 1) {
      oval(dark, x, y, 2.9 * k, 3.6 * k);
      oval("#fff", x - 0.8 * k, y - 1.2 * k, k);
    }
    function cloud(x, y, k, f = paper) {
      pose(
        x,
        y,
        0,
        () => {
          oval(f, 0, 3, 23, 8);
          oval(f, -10, -1, 10);
          oval(f, 3, -5, 12);
          oval(f, 15, 0, 9);
        },
        k,
      );
    }
    function leaf(x, y, r, k, f = mint) {
      pose(
        x,
        y,
        r,
        () => {
          fill(f, [0, 0], [0, -12, 11, -16, 20, -15], [19, -3, 12, 2, 0, 0]);
          path("#14576688", 1.9, [1, -1], [12, -10]);
        },
        k,
      );
    }
    function star(x, y, k, r = 0, f = gold) {
      pose(x, y, r, () => {
        const points = Array.from({ length: 10 }, (_, i) => {
          const a = (PI * i) / 5,
            d = i % 2 ? 0.54 : 1;
          return [d * k * sin(a), -d * k * cos(a)];
        });
        fill(f, ...points);
        oval("#fff0b7", -k * 0.21, -k * 0.17, k * 0.17, k * 0.09, -0.6);
      });
    }
    function hand(x, y, r, k = 1) {
      pose(
        x,
        y,
        r,
        () => {
          fill(
            peach,
            [-17, -4],
            [-8, -4],
            [-1, -12, 5, -8, 0, -4],
            [16, -6, 19, 0, 11, 5],
            [4, 11, -9, 6, -17, 6],
          );
          path("#d57356", 1.7, [-3, 0], [3, -2, 7, -1]);
          box(lilac, -17, 1, 9, 16, 3);
          box(paper, -13, 1, 3, 15);
        },
        k,
        Math.abs(k),
      );
    }
    draw({
      t,
      c,
      e,
      b,
      ink,
      fran,
      glass,
      p: pose,
      o: oval,
      q: box,
      l: path,
      f: fill,
      g: glint,
      heart,
      eye,
      cloud,
      leaf,
      star,
      hand,
    });
  };
}

const want = verb(
  "want",
  "#ff7996",
  2160,
  "querer|quiero|quieres|quiere|queremos|quería|querías|quise|quisiste|quisiera|querría",
  "voler|vull|vols|volem|volen|volia|volies|volíem|voldria|voldries",
  "want|wants|wanted|wanting|long for|wanna",
  "欲しい|ほしい|欲しかった|ほしかった|欲しがる|ほしがる",
  [
    take(({ e, b, p, l, o, q, eye, ink, hand, heart }) => {
      const lift = e(0.39, 0.74),
        gap = 6 * (1 - e(0.16, 0.4)),
        y = 6 - 12 * lift;
      ink({ y: -0.055 * lift + 0.03 * b(0.38, 0.07) });
      p(
        0,
        -3,
        0,
        () => {
          p(0, y, 0.15 * sin(7 * lift), () => {
            for (const s of pair) {
              o("#db7550", s * 12, -8, 7);
              o(peach, s * 12, -8, 4);
            }
            o("#ef9963", 0, 2, 18, 15);
            o(paper, 0, 8, 9, 6);
            o(brown, 0, 5, 4, 2.5);
            for (const s of pair) eye(s * 8, 0);
          });
          l(blue, 5, [0, -26], [0, y - 15]);
          for (const s of pair)
            l(
              "#c3e6fa",
              4,
              [s * 6, y - 16],
              [
                s * (26 + gap),
                y - 15,
                s * (28 + gap),
                y + 6,
                s * (16 + gap),
                y + 11,
              ],
            );
          q(pink, 0, y - 17, 20, 11, 4);
          o(paper, 0, y - 17, 3);
        },
        0.91,
      );
      for (const s of pair) {
        const reach = b(0.44, 0.25) + b(0.75, 0.21);
        hand(s * (43 - 14 * reach), 17 - 6 * reach, 0.4 * s, -s * 0.85);
        heart(s * 41, -7 - 9 * reach, 0.45 + 0.38 * reach, pink, s * 0.16);
      }
    }),
    take(({ t, b, e, fran, p, o, f, heart, l }) => {
      const lean = b(0.48, 0.3);
      fran(-28 + 6 * lean, 3, 1.25, 0.28 * lean, "love");
      o("#ff597c", -27 + 6 * lean, 8 + 2 * lean, 4, 2 + 4 * lean);
      p(24 + 4 * lean, 1 + 3 * sin(t * 8), -0.19 + 0.23 * lean, () => {
        f("#e48a38", [-13, -1], [13, -1], [0, 26]);
        for (let j = 0; j < 3; j++)
          l("#ffdb88", 2.7, [-9 + 3 * j, 3 + 6 * j], [8 - 2 * j, 3 + 6 * j]);
        o(paper, 0, -4, 16, 7);
        o("#ff9ac0", 0, -10, 15, 12);
        for (const s of pair) o("#ff9ac0", s * 10, -5, 7);
        o(pink, 3, -22, 5);
        o(paper, -7, -15, 4, 2, -0.57);
      });
      heart(-3, -12 - 6 * lean, 0.52 + 0.21 * lean, pink, 0.16);
    }),
    take(({ t, e, b, p, o, f, l, leaf, hand, ink }) => {
      const pull = b(0.52, 0.33),
        x = 13 + 11 * pull;
      ink({ x: 0.052 * pull });
      hand(-30 + 23 * pull, 10, -0.25);
      l(mint, 3, [35, -27], [x + 2, -21, x, -8]);
      p(x, 1 + 3 * sin(t * 9), -0.2 * pull, () => {
        f(
          "#ff5366",
          [0, 19],
          [-36, -16, -4, -18, 0, -12],
          [16, -19, 28, -5, 0, 19],
        );
        leaf(-1, -10, 0.73, 0.7);
        leaf(2, -9, -2.65, 0.65);
        for (const s of pair) {
          o("#ffecaa", s * 7, -3, 1.7, 2.5);
          o("#ffecaa", s * 3, 5, 1.6, 2);
        }
      });
    }),
    take(({ t, e, p, l, f, o, eye, leaf }) => {
      const x = -21 + 10 * e(0.1, 0.73),
        hop = Math.abs(sin(t * 10));
      p(x, 6 - hop * 6, 0.11 * sin(t * 10), () => {
        o("#e8b599", 4, -12, 5, 14, -0.12 - 0.32 * hop);
        o(paper, -4, -11, 6, 17, -0.67);
        o("#ff98ab", -4, -11, 2.7, 13, -0.67);
        o(paper, -12, 6, 15, 10);
        o(paper, -27, 4, 5);
        o(paper, 5, 0, 14, 12);
        eye(10, -3);
        o(pink, 18, 1, 2.5);
        o("#ffa8a2", 4, 3, 4, 2);
        o(peach, -6, 13, 9, 4, -0.32 * hop);
        o(paper, -2 + 4 * hop, 15, 9, 4, -0.34 * hop);
      });
      p(21 + 9 * hop, -5, -0.1 - 0.3 * hop, () => {
        f(
          "#ff8942",
          [-14, 12],
          [-10, 3, -2, -11, 6, -9],
          [16, -7, 14, 3, 8, 6],
          [3, 9, -14, 12],
        );
        l(gold, 2.3, [1, -4], [5, -1]);
        l("#cb4c2d", 2.2, [0, 7], [-2, 4]);
        leaf(7, -4, 0.43, 0.72);
        leaf(6, -5, -0.45, 0.55);
      });
    }),
    take(({ t, e, b, p, l, o, f, heart, eye }) => {
      const reach = b(0.38, 0.23) + b(0.69, 0.2);
      p(-32 + 4 * reach, 1 + 2 * reach, 0.15 * reach, () => {
        for (const s of pair)
          f("#ee9142", [s * 18, -3], [s * 17, -23], [s * 3, -10]);
        o("#ffb457", 0, 0, 21, 16);
        for (const s of pair) eye(s * 9, -1, 1.38);
        o(paper, 0, 8, 10, 6);
        o(brown, 0, 5, 3, 2);
        o("#ee9142", 12, 16, 13, 7);
        o(paper, 17, 14, 8, 6);
      });
      f(
        "#cbf6ff",
        [9, -20],
        [48, -20],
        [65, 1, 54, 23, 43, 24],
        [15, 24],
        [3, 22, -7, 0, 9, -20],
      );
      f(
        "#59bdee",
        [6, -8],
        [18, -3, 32, -14, 50, -8],
        [57, 12, 45, 20, 42, 20],
        [16, 20],
        [7, 19, 0, 4, 6, -8],
      );
      l(paper, 4, [9, -20], [48, -20]);
      p(22 + 9 * reach, 4 + 4 * sin(t * 12), -0.17 * sin(15 * t), () => {
        f("#fa7143", [6, 0], [19, -8], [19, 8]);
        o(gold, 0, 0, 11, 8);
        eye(-5, -1, 0.78);
      });
      p(-11 + 11 * reach, 11 - 9 * reach, -0.55 * reach, () => {
        o("#fca85c", -5, 0, 13, 7);
        o(paper, 5, 0, 8, 8);
        for (const j of [-1, 0, 1]) o(paper, 10, 4 * j, 4);
      });
      heart(-2, -17, 0.75 + 0.26 * reach, pink, 0.18);
    }),
  ],
);

const know = verb(
  "know",
  "#8be6ef",
  2240,
  "saber|sé|sabes|sabe|sabemos|sabía|sabías|supe|supiste|conocer|conozco|conoces",
  "saber|sé|ho sé|saps|sap|sabem|sabia|sabies|conèixer|coneixes|conec",
  "know|knew|knows|known|knowing",
  "知る|しる|知ってる|しってる|知っている|しっている|知った|しった|知りたい|しりたい|知らない|しらない|知ってた|しってた",
  [
    take(({ t, b, p, f, q, o, l, eye }) => {
      const nod = b(0.39, 0.1) + b(0.63, 0.09);
      o("#9f5735", 0, 11, 18, 15);
      o(peach, 0, 13, 10, 12);
      p(0, -2 + 3 * nod, 0.13 * sin(t * 8), () => {
        o("#d6854c", 0, 0, 24, 16);
        for (const s of pair) {
          o(paper, s * 10, 0, 10);
          eye(s * 10, 0, 1.45);
        }
        f(gold, [-4, 4], [4, 4], [0, 10]);
        q("#524882", 0, -14, 33, 9);
        f(lilac, [-29, -17], [0, -24], [29, -17], [0, -10]);
        l(gold, 3, [22, -16], [27, 2 + nod * 4]);
        o(gold, 27, 4 + nod * 4, 4);
      });
    }),
    take(({ t, e, b, p, l, q, o, g, fran, ink }) => {
      const hit = b(0.29, 0.095),
        right = e(0.315, 0.415),
        nod = b(0.55, 0.1) + b(0.76, 0.09);
      const up = e(0.11, 0.25) - e(0.85, 0.96),
        wave = b(0.43, 0.115) + b(0.66, 0.12);
      ink({ y: 0.042 * hit - 0.04 * right, scale: 1 + 0.04 * nod });
      p(
        0,
        0,
        0,
        () => {
          q("#544b98", 40, -7, 48, 42, 9);
          q("#322966", 40, -7, 39, 34, 6);
          for (let i = 0; i < 6; i++)
            for (let s of pair)
              o(
                (i + Math.floor(t * 19)) % 3 === 0 ? paper : gold,
                22 + i * 7,
                s * 18 - 7,
                1.65,
              );
          if (right < 1)
            p(
              40,
              -7,
              -0.13 + 0.11 * sin(t * 15),
              () => {
                l(
                  paper,
                  5,
                  [-8, -6],
                  [-7, -16, 10, -15, 8, -5],
                  [7, 0, 0, 0, 0, 4],
                );
                o(paper, 0, 11, 2.8);
              },
              1 - right,
              1,
            );
          if (right)
            p(
              40,
              -7,
              0,
              () => {
                q("#156665", 0, 0, 38, 32, 6);
                l(mint, 6, [-12, -1], [-4, 7], [12, -9]);
              },
              right + 0.06 * b(0.5, 0.08),
              1,
            );
          const y = 6 - 16 * up - 5 * wave;
          l("#59678c", 10, [-27, 11], [-46, 22, -49, y + 8]);
          p(-49, y, -0.26 + 0.44 * wave, () => {
            l(peach, 6, [-3, -1], [-3, -13]);
            q(peach, 0, 2, 15, 15, 6);
            l("#db7955", 1.8, [0, -1], [3, 1]);
            l(peach, 5, [4, 6], [9, 0]);
          });
          fran(
            -19,
            1 + 3 * hit + 2 * nod,
            1.18,
            -0.21 * hit - 0.1 * wave,
            t < 0.34 ? "smile" : t < 0.45 ? "sing" : "wink",
          );
          q("#493493", -10, 26, 95, 13, 5);
          q(lilac, -10, 21, 97, 5, 2);
          for (let i = 0; i < 9; i++)
            o(i < 9 * e(0.34, 0.75) ? gold : "#8a74db", -50 + i * 10, 28, 2.2);
          q(dark, 6, 17, 31, 8, 3);
          o("#f54561", 6, 15 + 4 * hit, 13, 8 - 4 * hit);
          l(
            "#ff9baa",
            3,
            [-1, 12 + 4 * hit],
            [2, 9 + 4 * hit, 7, 10 + 4 * hit],
          );
          const palm = 1 - 11 * b(0.17, 0.1) + 8 * hit - 4 * right + 3 * nod;
          l("#59678c", 10, [-10, 13], [-3, palm + 2], [0, palm]);
          p(6, palm, 0.15 * hit - 0.14 * right, () => {
            q(peach, 0, 0, 20, 10, 5);
            l(peach, 4, [-5, -1], [0, -6]);
            for (let i = 0; i < 2; i++)
              l("#d87b56", 1.45, [2 + 3 * i, 0], [5 + 3 * i, 0]);
          });
          if (hit > 0)
            for (let s of pair)
              l(
                gold,
                3,
                [6 + s * 15, 9],
                [6 + s * (16 + 5 * hit), 8 - 4 * hit],
              );
          g(61, -25, 5 * b(0.49, 0.1));
          g(32, 21, 5 * b(0.64, 0.095));
        },
        0.92,
      );
    }),
    take(({ t, e, p, q, l, f, g }) => {
      q("#783e61", 0, 15, 57, 15, 4);
      q(paper, -3, 15, 51, 8);
      q("#299daa", 4, 3, 58, 15, 4);
      q("#ffe6b6", 6, 4, 51, 8);
      f(pink, [-6, 1], [2, 1], [2, 18], [-2, 14], [-6, 18]);
      p(-4, -11 - 10 * (1 - e(0.08, 0.42)), 0.09 * sin(13 * t), () => {
        q("#a783ff", 0, 0, 58, 14, 4);
        q(paper, -3, 0, 51, 8);
        l("#dfa064", 1.6, [16, 0], [-14, 0]);
      });
      g(38, -12, 7 * e(0.25, 0.52));
    }),
    take(({ t, e, b, o, p, l, f }) => {
      const tap = b(0.42, 0.21) + b(0.74, 0.17);
      p(-10, 0, 0.1 * tap, () => {
        o(gold, 0, 0, 26);
        o(dark, -10, -3, 4, 6);
        o(paper, -11, -5, 1.7);
        l(brown, 3, [-16, -13], [-10, -18, -5, -15]);
        l(brown, 3, [4, -10], [9, -14, 15, -11]);
        if (t > 0.24 && t < 0.8) l(dark, 3, [5, -2], [10, -5, 15, -2]);
        else o(dark, 10, -2, 4, 6);
        l(brown, 3, [-7, 13], [4, 15, 12, 8]);
      });
      p(42 - 14 * tap, 10, -0.08 + 0.18 * tap, () => {
        o(peach, 0, 1, 11, 12);
        l(peach, 8, [-3, -4], [-16, -20]);
        l("#e48957", 2, [6, -7], [1, -4]);
        l("#7983ea", 11, [-4, 15], [7, 15]);
      });
      if (tap > 0)
        for (const s of pair)
          l(
            paper,
            3,
            [24 + 6 * s, -20],
            [24 + s * (6 + 4 * tap), -21 - 7 * tap],
          );
    }),
    take(({ t, e, b, p, l, q, o, f, star, g, ink }) => {
      const say = e(0.07, 0.2),
        turn = e(0.26, 0.47),
        nod = b(0.55, 0.1) + b(0.76, 0.095);
      const proud = e(0.39, 0.475),
        flip = cos(PI * turn);
      ink({ rotate: 0.025 * flip, y: -0.047 * b(0.44, 0.14) + 0.026 * nod });
      p(
        0,
        0,
        0,
        () => {
          p(-34, 5 + 3 * nod, -0.1 + 0.18 * proud, () => {
            q("#fa795d", 0, 19, 33, 16, 8);
            q(gold, 0, 16, 16, 7, 3);
            for (let s of pair) o(peach, s * 18, 0, 5, 6);
            o("#793c30", 0, -5, 21, 20);
            o(peach, 0, -2, 18, 18);
            for (let i = -2; i <= 2; i++)
              o("#793c30", i * 8, -18 + 1.6 * i * i, 6.8);
            l("#c67442", 3, [-12, -18], [-7, -23, -2, -20]);
            for (let s of pair) o("#ff8b75", s * 11, 5, 4, 2.5);
            f(
              "#7051bb",
              [-20, -4],
              [-31, -14],
              [-31, -6],
              [-22, -3],
              [-30, 5],
              [-26, 8],
            );
            o(lilac, -21, -3, 4);
            q("#473586", 0, -3, 40, 14, 4);
            q("#9674ea", 0, -5, 40, 10, 3);
            l("#d2b6ff", 2.5, [-15, -7], [-7, -7]);
            if (t < 0.39) o("#772844", 1, 8, 4, 3 + 1.7 * sin(t * 42));
            else l(brown, 2.8, [-4, 8], [1, 13, 7, 6]);
          });
          p(
            2,
            -10 - 2 * b(0.26, 0.12),
            -0.08,
            () => {
              f(paper, [-8, 8], [-14, 22], [4, 12]);
              o(paper, 0, 0, 20, 17);
              star(0, 0, 13, 0.16 * b(0.23, 0.15), pink);
            },
            say,
          );
          p(
            44,
            0,
            -0.13 + 0.23 * turn - 0.14 * nod,
            () => {
              q(paper, 0, 0, 34, 48, 4);
              if (flip > 0) {
                q("#328eb5", 0, 0, 28, 42, 2);
                for (let i = -1; i <= 1; i++)
                  f(
                    blue,
                    [-10, i * 12],
                    [0, i * 12 - 5],
                    [10, i * 12],
                    [0, i * 12 + 5],
                  );
              } else {
                star(0, 0, 14, 0, pink);
                for (let s of pair) star(11 * s, 18 * s, 3.7, 0, pink);
              }
            },
            0.05 + 0.95 * Math.abs(flip),
            1,
          );
          if (proud)
            p(
              9,
              17 - 0.8 * nod,
              0.04 * nod,
              () => {
                o("#167565", 0, 0, 13);
                l(mint, 4.5, [-7, 0], [-2, 5], [7, -6]);
              },
              proud + 0.09 * nod,
            );
          g(26, -23, 5 * b(0.5, 0.11));
          g(61, 17, 5 * b(0.65, 0.13));
        },
        0.92,
      );
    }),
  ],
);

const think = verb(
  "think",
  "#ffaac4",
  2410,
  "pensar|pienso|piensas|piensa|pensamos|pensando|pensé|pensaba|pensabas",
  "pensar|penso|penses|pensa|pensant|pensava|pensaves|pensem",
  "think|thinking|thought|thoughts|thinks|ponder",
  "思う|想う|おもう|思って|おもって|思った|おもった|思ってる|おもってる|考える|かんがえる|考えて|かんがえて",
  [
    take(({ t, p, q, o, l }) => {
      o("#e45a88", 0, 1, 32, 20);
      for (let i = -2; i <= 2; i++)
        o(
          "#ff92ae",
          i * 11,
          -4 + Math.abs(i) * 3 + 1.7 * sin(13 * t + i),
          13,
          18 - 2 * Math.abs(i),
        );
      l("#d54f78", 2.5, [0, -18], [4, -14, -4, -8, 0, -4]);
      for (const s of pair)
        l("#ffe6d9", 2.4, [s * 29, -4], [s * 27, -11, s * 20, -12]);
      for (const s of pair)
        p(12 * s, 0, s * t * 4, () => {
          for (let i = 0; i < 8; i++)
            p(0, 0, (i * PI) / 4, () =>
              q(i === 0 ? gold : "#96365c", 0, 11, 5, 5),
            );
          o("#96365c", 0, 0, 10);
          o(paper, 0, 0, 6);
          o("#bd5680", 0, 0, 3);
          o(gold, 7, 0, 2);
        });
    }),
    take(({ t, e, b, p, fran, cloud, o, q, f }) => {
      const dream = e(0.13, 0.47);
      fran(-22, 3, 1.14, -0.14 + 0.12 * sin(9 * t), "think");
      o(paper, -1, 3, 2.8);
      o(paper, 5, -3, 4 * e(0.06, 0.24));
      p(
        31,
        -7 + 3 * cos(t * 8),
        0,
        () => {
          cloud(0, 1, 1.24);
          q("#eda854", 0, 3, 21, 15);
          q(brown, 0, 6, 6, 9);
          f("#e74760", [-16, -2], [0, -15], [16, -2]);
          q("#ffeec4", -6, 3, 4, 5);
        },
        0.12 + 0.88 * dream + 0.06 * b(0.5, 0.15),
      );
    }),
    take(({ t, e, b, p, q, f, o }) => {
      for (let j = -2; j <= 2; j++) q(j % 2 ? paper : lilac, j * 18, 21, 18, 8);
      for (const s of pair) {
        o("#9d8bcd", 32 * s, 3, 6);
        f("#645497", [32 * s, -1], [32 * s - 9, 16], [32 * s + 9, 16]);
      }
      p(
        18 * (1 - e(0.12, 0.56)),
        -6 * b(0.36, 0.27),
        0.08 * sin(t * 10),
        () => {
          f(
            gold,
            [-13, 15],
            [-10, 3, 2, 4, -2, -5],
            [-17, 0],
            [-20, -6],
            [-10, -14],
            [-10, -22],
            [-2, -17],
            [17, -17, 9, 8, 14, 15],
          );
          o(dark, -7, -11, 2);
          q("#f88541", 0, 14, 32, 5);
        },
      );
    }),
    take(({ t, p, l, f, o, heart, star }) => {
      const r = 0.3 * sin(t * 10);
      f("#f6a44c", [-14, 22], [0, -13], [14, 22]);
      l(gold, 4, [0, -14], [0, 20]);
      p(0, -9, r, () => {
        l(gold, 4, [-32, 0], [32, 0]);
        o(paper, 0, 0, 5);
        for (const s of pair)
          p(31 * s, 0, -r, () => {
            l(paper, 2, [-12, 18], [0, 0], [12, 18]);
            if (s < 0) heart(0, 11, 0.57, pink, -r);
            else star(0, 11, 6.8, r);
            f(s < 0 ? mint : pink, [-15, 17], [0, 35, 15, 17]);
          });
      });
    }),
    take(({ t, e, b, p, q, f, l, o }) => {
      const gaze = e(0.15, 0.46) - e(0.61, 0.83),
        tap = b(0.35, 0.14) + b(0.66, 0.16);
      p(-8, 0, 0.15 - 0.32 * gaze, () => {
        o(gold, 0, 0, 25);
        for (const s of pair) {
          o(paper, 10 * s, -5, 8, 9);
          o(dark, s * 10 - 3 + 6 * gaze, -8, 4.5);
          l(
            brown,
            3,
            [10 * s - 6, -16 - 3 * gaze * s],
            [10 * s + 1, -20 - 3 * gaze * s, 10 * s + 6, -17 - 3 * gaze * s],
          );
        }
        l(brown, 3, [-7, 10], [-1, 7, 5, 11]);
      });
      p(0, 14 - 4 * tap, 0.08 - 0.54 * tap, () => {
        f(peach, [0, 0], [11, -6], [11, 6]);
        o(dark, 0, 0, 2.4);
        q("#ed7645", 24, 0, 27, 12);
        q(pink, 43, 0, 10, 12);
        q(paper, 36, 0, 5, 13);
        l(gold, 3, [13, -3], [31, -3]);
      });
    }),
  ],
);

const look = verb(
  "look",
  "#75ccff",
  2120,
  "mirar|mira|miro|miras|mírame|mirando|miraba|miraste|mirarte",
  "mirar|mira|mires|miro|mirava|miraves|mirant|mira’m|mirar-te",
  "look|looks|looking|looked|gaze at|stare|staring",
  "見つめる|みつめる|見つめて|みつめて|見つめてる|眺める|ながめる|眺めて|ながめて",
  [
    take(({ t, p, q, o, l }) => {
      p(7 * sin(t * 7), 0, 0.16 * cos(7 * t), () => {
        q("#789dcc", 0, 0, 39, 18, 5);
        for (const s of pair) {
          q("#456490", s * 16, -11, 23, 24, 5);
          o("#aacdf0", s * 20, 4, 19);
          o("#24456c", s * 20, 4, 16);
          o("#487cb2", s * 20, 5, 12);
          o("#b3fbff", s * 20 - 3 + 5 * cos(8 * t), -1, 6, 3, -0.65);
          o(paper, s * 20 + 6, 10, 2);
        }
      });
    }),
    take(({ t, e, l, o, q }) => {
      const y = -12 * e(0.05, 0.44) + 6 * (1 - e(0.1, 0.34));
      l("#7193b8", 17, [-9, 18], [-9, y - 1, -7, y - 1, 14, y - 1]);
      q(gold, 13, y - 1, 13, 26, 5);
      o("#333768", 18, y - 1, 7, 11);
      o(blue, 20, y - 3, 3, 6);
      for (let j = -2; j <= 2; j++)
        l(
          j % 2 ? blue : mint,
          5,
          [j * 18 - 9, 19],
          [j * 18, 12 + 4 * sin(t * 14 + j), j * 18 + 9, 19],
        );
    }),
    take(({ t, e, p, o, l, f }) => {
      const x = -22 + 35 * e(0.08, 0.84),
        scan = 17 * sin(10 * t) * (1 - e(0.1, 0.49)) + 6 * cos(t * 10);
      p(x, -3, 0, () => {
        o("#ff4c55", 0, 0, 15, 13);
        o(dark, 11, 0, 6, 9);
        l(dark, 2.5, [-14, 0], [7, 0]);
        for (const s of pair) {
          o(dark, -5, s * 6, 3.4);
          o(paper, 12, s * 4, 2);
          l(dark, 2, [11, s * 6], [14, s * 12]);
        }
      });
      p(x + scan, -4 + 4 * cos(9 * t), -0.17 + 0.24 * sin(t * 8), () => {
        l("#b8683e", 10, [17, 12], [35, 24]);
        l(gold, 4, [18, 11], [24, 15]);
        o("#bcffff29", 0, 0, 21);
        const ring = Array.from({ length: 37 }, (_, i) => [
          22 * cos((i * PI) / 18),
          22 * sin((i * PI) / 18),
        ]);
        l(blue, 5, ...ring);
        l(paper, 3, [-16, -6], [-13, -15, -6, -16]);
      });
    }),
    take(({ t, e, b, q, p, f, o, l, eye }) => {
      q("#476484", 0, 0, 73, 49, 8);
      q("#17294a", 0, 0, 64, 42, 4);
      p(
        0,
        12 - 10 * e(0.04, 0.35) + 7 * b(0.77, 0.14),
        0.13 * sin(8 * t),
        () => {
          for (const s of pair)
            f("#f69856", [s * 18, -3], [s * 19, -19], [s * 6, -9]);
          o("#ffb456", 0, 0, 21, 14);
          for (const s of pair) {
            o(paper, 9 * s, 0, 6);
            eye(9 * s + 3 * sin(t * 9), 0);
          }
          o("#90444a", 0, 5, 3, 2);
          for (const s of pair) l(paper, 1.8, [s * 13, 6], [s * 24, 4]);
        },
      );
      q("#bf7843", 0, 20, 80, 10);
      for (const s of pair) o(peach, 14 * s, 16, 6, 4);
    }),
    take(({ t, p, q, o, l, g }) => {
      for (const s of pair) l("#cadae4", 4, [0, 0], [s * 17, 24]);
      p(0, -3, -0.24 + 0.19 * sin(7 * t), () => {
        q("#755ed9", -17, 0, 35, 12);
        q(gold, 13, 0, 42, 20, 4);
        q("#d07842", 30, 0, 8, 25);
        q(paper, 11, -5, 23, 3);
        q(blue, 36, 0, 5, 20);
        o("#dfedff", -36, 0, 4, 9);
      });
      g(47, -14, 5 + 2 * sin(t * 11));
    }),
  ],
);

const understand = verb(
  "understand",
  "#fbe86c",
  2130,
  "entender|entiendo|entiendes|entiende|entendí|entenderte|comprender|comprendo|comprendes",
  "entendre|entenc|entens|entén|entenia|entès|comprenc|comprens|comprendre",
  "understand|understood|understands|understanding",
  "分かる|わかる|分かった|わかった|分かって|わかって|分からない|わからない|わかんない|分かってる|わかってる",
  [
    take(({ t, e, b, p, q, f, l, o, fran, heart }) => {
      const got = e(0.25, 0.45),
        yes = b(0.5, 0.16) + 0.8 * b(0.76, 0.13);
      p(
        -32,
        -6 + 3 * sin(t * 7),
        -0.1,
        () => {
          f(paper, [8, 10], [19, 19], [16, 4]);
          o(paper, 0, 0, 21, 16);
          for (let i = -1; i <= 1; i++)
            o("#564276", i * 10, -3 * b(0.19 + i * 0.09, 0.15), 3.3);
        },
        0.7 + 0.3 * e(0.03, 0.24),
      );
      fran(
        9,
        1 + 5 * yes,
        1.13,
        -0.2 * (1 - got) + 0.08 * yes,
        got > 0.45 ? "smile" : "think",
      );
      p(
        43,
        11 - 10 * got - 4 * yes,
        -0.14 + 0.2 * got,
        () => {
          q("#7887e7", -10, 5, 9, 20, 2);
          q(paper, -6, 5, 4, 19);
          f(
            peach,
            [-4, 14],
            [-4, -3],
            [2, -11],
            [2, -21, 12, -19, 9, -6],
            [13, -6],
            [20, -6, 15, 13, 11, 14],
          );
          for (let i = 0; i < 3; i++) l("#e39265", 2, [11, i * 5], [15, i * 5]);
        },
        got,
      );
    }),
    take(({ e, b, p, o, l, q, f, fran }) => {
      const write = e(0.06, 0.31),
        click = e(0.29, 0.48),
        joy = b(0.46, 0.19);
      p(21, 1, -0.09, () => {
        q("#94c3e6", 0, 1, 40, 47, 4);
        q(paper, 0, 0, 37, 44, 3);
        for (let i = 0; i < 3; i++)
          q("#9284a4", -2, -14 + 6 * i, 22 - 4 * i, 3);
        if (write > 0)
          l("#28a27c", 5, [-11, 9], [-11 + 7 * write, 9 + 6 * write]);
        if (click > 0)
          l("#28a27c", 5, [-4, 15], [-4 + 17 * click, 15 - 17 * click]);
        p(
          -11 + 7 * write + 17 * click + 4 * click,
          9 + 6 * write - 17 * click - 2 * click,
          0.56 + 0.24 * click,
          () => {
            f("#975233", [0, 0], [-5, -8], [5, -8]);
            q(gold, 0, -17, 10, 19);
            q(pink, 0, -27, 10, 6);
            q("#9aa5b8", 0, -24, 10, 3);
          },
        );
      });
      p(-24, 3 - 5 * joy, 0.19 * (1 - click), () => {
        o("#ffc84566", 0, 0, 25 * click);
        for (const s of pair) {
          l(
            gold,
            3.4,
            [18 * s * click, -12 * click],
            [26 * s * click, -18 * click],
          );
          l(gold, 3.4, [21 * s * click, 0], [28 * s * click, 0]);
        }
        fran(
          0,
          0,
          1.12,
          0,
          click < 0.35 ? "think" : joy > 0.68 ? "surprise" : "laugh",
        );
        o("#ffe48233", 0, -4, 17 * click);
      });
    }),
    take(({ t, e, b, o, l, q, g }) => {
      const light = e(0.18, 0.4);
      o("#ffd85040", 0, -5, 25 * light);
      o(light > 0.4 ? gold : "#98674c", 0, -5, 18);
      l(paper, 3, [-5, 10], [-7, -6], [0, 0], [7, -6], [5, 10]);
      q("#6a6ca1", 0, 17, 19, 17, 4);
      for (const y of [13, 19]) l("#bceffe", 3, [-9, y], [9, y - 2]);
      for (const s of pair)
        for (const y of [-1, 1])
          l(
            gold,
            4,
            [s * 24, y * 7 - 4],
            [s * (25 + 10 * light), y * (8 + 7 * light) - 4],
          );
      g(-8, -13, 6 * b(0.46, 0.2));
    }),
  ],
);

const see = verb(
  "see",
  "#98f3ef",
  2270,
  "ver|veo|ves|vimos|veía|me viste|te vi|verte|verme|viendo",
  "veure|veig|em veus|et veus|hi veus|ho veus|veiem|veia|veient|veure’t|veure’m|he vist",
  "see|sees|seeing|seen|saw you|saw me",
  "見る|みる|見える|みえる|見た|みた|見て|見えた|みえた|見えない|みえない|見てる",
  [
    take(({ t, fran, star, p, l }) => {
      fran(-13, 2, 1.13, 0.13 * sin(t * 8), "surprise");
      const x = 32 + 7 * cos(7 * t),
        y = 10 * sin(7 * t);
      l("#fffbc691", 2, [1, -6], [x - 12, y - 3]);
      l("#fffbc691", 2, [1, -6], [x - 13, y + 5]);
      star(x, y, 13, t * 3);
    }),
    take(({ t, e, f, l, o, g }) => {
      const a = 6 + 35 * e(0.03, 0.35) - 26 * e(0.72, 0.92),
        x = 8 * sin(t * 8);
      f(paper, [-41, 0], [0, -a, 41, 0], [0, a, -41, 0]);
      o("#21618a", x, 0, Math.min(17, a * 0.39));
      o(mint, x, 0, Math.min(14, a * 0.31));
      o(dark, x, 0, Math.min(8, a * 0.21));
      g(x - 4, -3, 6 * e(0.14, 0.4));
      l("#9ab9f2", 3, [-41, 0], [0, -a, 41, 0]);
    }),
    take(({ t, l, p, o, f, eye }) => {
      for (const s of pair)
        for (const h of pair)
          l(mint, 4, [s * 29, h * 23], [s * 44, h * 23], [s * 44, h * 11]);
      p(18 * sin(t * 6), 3 * cos(t * 11), 0.14 * sin(9 * t), () => {
        o(gold, 0, 0, 16, 11);
        f("#ef7337", [14, -4], [24, 0], [14, 3]);
        eye(9, -3);
        o("#f5873b", -8, -4, 12, 6, 0.8 * sin(23 * t));
        f(gold, [-14, -4], [-23, -8], [-22, 5], [-13, 3]);
      });
    }),
    take(({ t, e, q, o, f, l }) => {
      q("#6859ae", 0, 0, 72, 46, 6);
      o("#ffd993", 14, -7, 10);
      f("#329e9f", [-34, 20], [-9, -10], [4, 8], [19, 0], [34, 20]);
      const u = e(0.03, 0.52) - 0.7 * e(0.74, 0.97);
      for (let i = 0; i < 6; i++)
        q(i % 2 ? paper : "#dec39e", 0, -20 + i * (8 - 6 * u), 77, 8 - 5 * u);
      l(paper, 2, [31, -22], [31, 22 - 18 * u]);
      o(gold, 31, 23 - 18 * u, 4);
    }),
    take(({ t, e, b, p, o, l, q }) => {
      const up = e(0.13, 0.47),
        look = e(0.42, 0.71);
      for (const s of pair) {
        const open = 0.43 + 0.57 * up - 0.79 * b(0.71, 0.055);
        o(paper, s * 21, 0, 15, 14 * open);
        o("#3598a3", s * 21 - 5 + 10 * look, 0, 10, 12 * open);
        o(dark, s * 21 - 5 + 10 * look, 0, 6, 8 * open);
        o(paper, s * 21 - 7 + 10 * look, -3 * open, 2.5 * open);
      }
      p(
        0,
        13 * (1 - up),
        0.2 * (1 - up),
        () => {
          l(gold, 5, [-6, -1], [0, -7, 6, -1]);
          for (const s of pair) {
            const ring = Array.from({ length: 33 }, (_, i) => [
              21 * s + 18 * cos((i * PI) / 16),
              18 * sin((i * PI) / 16),
            ]);
            l("#ed8650", 5, ...ring);
            l(paper, 3, [21 * s - 14, -8], [21 * s - 12, -14, 21 * s - 6, -15]);
            q(gold, s * 41, -3, 10, 6);
          }
        },
        0.74 + 0.26 * up,
      );
    }),
  ],
);

const need = verb(
  "need",
  "#ff913b",
  2140,
  "necesitar|necesito|necesitas|necesita|necesitamos|necesitaba|necesitabas|necesitarte|te necesito",
  "necessitar|necessito|necessites|necessita|necessitem|necessitava|necessitar-te|et necessito",
  "need|needs|needed|needing",
  "必要|ひつよう|必要だ|必要な|必要ない|ひつようだ|要る",
  [
    take(({ t, e, b, l, q, p, o, f }) => {
      const reserve = e(0.09, 0.57),
        warn = b(0.56, 0.17) + b(0.82, 0.13);
      const nozzle = 35 + 7 * reserve,
        angle = -0.15 - 0.55 * reserve + 0.12 * warn;
      l("#7e9baf", 5, [4, 4], [30, 39, nozzle + 9, 19, nozzle, -7]);
      p(nozzle, -9, angle, () => {
        l(paper, 4, [0, -4], [-8, -12], [-18, -12]);
        q("#428baf", 0, 0, 13, 22, 4);
        q("#a9e3f8", -3, -1, 3, 11);
      });
      q("#e65850", -10, 0, 40, 48, 6);
      q("#95454c", -10, 23, 48, 7, 3);
      q(paper, -10, -9, 32, 21, 5);
      for (let j = -2; j <= 2; j++)
        o(j === -2 ? pink : dark, -10 + 6 * j, -15 + 1.5 * j * j, 1.6);
      p(-10, -3, -1.02 + 2 * (1 - reserve) + 0.14 * sin(29 * t), () => {
        l("#b33052", 3, [0, 0], [0, -11]);
        o(dark, 0, 0, 3);
      });
      q("#95454c", -10, 11, 30, 12, 4);
      for (let i = 0; i < 4; i++) {
        const on = i === 0 || reserve < 1 - i * 0.24;
        q(on ? (i === 0 ? gold : mint) : "#633d58", -20 + i * 6.5, 11, 4.8, 8);
      }
      const drop = e(0.37, 0.76);
      const lipX = nozzle - 18 * cos(angle) + 12 * sin(angle),
        lipY = -9 - 18 * sin(angle) - 12 * cos(angle);
      p(
        lipX,
        lipY + 3 + 17 * drop * drop,
        0,
        () => {
          f(gold, [0, -8], [-9, 2, -6, 7, 0, 7], [7, 7, 9, 2, 0, -8]);
          o(paper, -2, 2, 1.6, 2.5);
        },
        0.12 + 0.88 * reserve - 0.82 * e(0.73, 0.86),
      );
      for (const s of pair)
        l(gold, 3, [-38, -1 + s * 5], [-39 - 9 * warn, -1 + s * 10]);
    }),
    take(({ t, e, p, l, q, leaf, o, f }) => {
      f("#da7553", [-34, 6], [-9, 6], [-13, 24], [-30, 24]);
      q(peach, -21, 6, 32, 7);
      const grow = e(0.37, 0.74),
        angle = -0.44 * (e(0.09, 0.35) - e(0.7, 0.9));
      l(mint, 4, [-21, 4], [-21, -5 - 9 * grow]);
      leaf(-21, -4 - 6 * grow, 0.51 - 0.33 * grow, 0.51 + 0.25 * grow);
      leaf(
        -21,
        -5 - 8 * grow,
        -2.77 + 0.58 * grow,
        0.38 + 0.43 * grow,
        "#b6ef66",
      );
      p(28, -10, angle, () => {
        o(blue, 14, -2, 12, 9);
        o(dark, 14, -2, 7, 5);
        q("#48b2d0", 0, 0, 24, 20, 4);
        f(blue, [-10, 8], [-29, -12], [-27, -16], [-9, -1]);
        q(paper, 0, -6, 15, 3);
      });
      for (let j = 0; j < 5; j++) {
        const u = (t - 0.18 - 0.092 * j) / 0.25;
        if (u < 0 || u > 1) continue;
        const x0 = 28 - 28 * cos(angle) + 14 * sin(angle),
          y0 = -10 - 28 * sin(angle) - 14 * cos(angle);
        o(
          "#91eaff",
          x0 - (x0 + 21) * u,
          y0 + (3 - y0) * u * u,
          2.7 * sin(u * PI),
          3.5 * sin(u * PI),
          0.42,
        );
      }
    }),
    take(({ t, b, o, q, p, eye, f }) => {
      p(0, -5 + 6 * b(0.5, 0.16), 0.17 * sin(t * 8), () => {
        for (const s of pair) o("#98492f", s * 20, 0, 9, 17, -s * 0.37);
        o("#ffb561", 0, -1, 21, 17);
        for (const s of pair) eye(s * 9, -4, 1.45);
        o(paper, 0, 6, 11, 7);
        o(brown, 0, 3, 5, 3);
      });
      f(pink, [-18, 12], [18, 12], [23, 26], [-23, 26]);
      o("#5a3049", 0, 12, 18, 4);
      q(paper, 0, 21, 13, 4);
    }),
    take(({ t, e, b, p, l, o, q }) => {
      const stroke = b(0.26, 0.15) + b(0.56, 0.14) + b(0.79, 0.1);
      const u =
        0.44 * e(0.19, 0.32) + 0.38 * e(0.48, 0.62) + 0.18 * e(0.72, 0.84);
      l(
        "#afd7f8",
        4.2,
        [-38, 16],
        [-35, 28, -20, 27, -20, 9],
        [-20, 5, -17, 4, -13, 6],
      );
      q(pink, -39, 20, 18, 6);
      q(paper, -39, -12 + 14 * stroke, 6, 24);
      q("#4989cd", -39, 5, 12, 26, 4);
      q(mint, -39, -24 + 14 * stroke, 25, 6);
      p(8, 7 - 3 * u, 0, () => {
        o("#4d5980", 0, 0, 25, 18 + 7 * u);
        o(paper, 0, 0, 18, 14 + 4 * u);
        o("#729be4", 0, 0, 14);
        for (let i = 0; i < 5; i++)
          p(0, 0, i * 1.257, () => l(dark, 3, [0, 0], [11, 0]));
        o(gold, 0, 0, 4);
        q(gold, -22, 0, 8, 5);
        l(blue, 2.3, [3, -13 - 7 * u], [12, -12 - 7 * u, 19, -5 - 3 * u]);
      });
      for (const s of pair)
        l(
          gold,
          2.7,
          [38, 3 + 4 * s],
          [40 + 8 * stroke, 3 + s * (5 + 6 * stroke)],
        );
    }),
  ],
);

const give = verb(
  "give",
  "#ff8bad",
  2010,
  "dar|dame|doy|das|darte|darme|damos|te di|me dio|diste|dando",
  "donar|dona’m|dono|em dones|et dono|donem|dona-li|donar-te|donar-me|donaves",
  "give|gives|gave|giving|given",
  "あげる|あげた|くれる|くれた|渡す|わたす|渡した|与える|あたえる",
  [
    take(({ t, e, b, hand, heart }) => {
      const reach = e(0.08, 0.43),
        pass = e(0.29, 0.69),
        away = e(0.64, 0.93);
      hand(-35 + 18 * reach - 21 * away, 13 + 4 * away, -0.18);
      hand(39 - 19 * reach + 18 * away, 13 - 3 * away, 0.18, -1);
      heart(
        -27 + 11 * reach + 33 * pass + 12 * away,
        -3 - 10 * sin(PI * pass) - 3 * away,
        1.3 + 0.25 * b(0.65, 0.15),
        pink,
        0.32 * pass - 0.16,
      );
    }),
    take(({ t, e, q, f, l, p, o, c }) => {
      const slide = e(0.21, 0.69);
      q("#744750", -22, 13, 9, 26);
      q("#cf3257", -22, -4, 54, 29, 11);
      q("#661c44", -7, -4, 24, 27, 10);
      p(-33, -4, -1.4 * (1 - e(0.55, 0.82)), () => {
        l(paper, 3, [0, 0], [0, -18]);
        q(gold, 6, -18, 14, 8);
      });
      o(paper, -33, -4, 3);
      c.save();
      c.beginPath();
      c.rect(-10, -24, 70, 50);
      c.clip();
      p(31 - 62 * slide, 6 - 10 * slide, -0.29 + 0.29 * slide, () => {
        q(paper, 0, 0, 35, 21);
        f(peach, [-17, -10], [17, -10], [0, 3]);
        q(pink, 12, -5, 6, 6);
      });
      c.restore();
    }),
    take(({ t, e, b, q, l, o, p, hand, heart }) => {
      const inReach = e(0.04, 0.37),
        drop = e(0.35, 0.64),
        bounce = b(0.65, 0.13);
      q("#42899b", 14, 15 + bounce * 2, 46, 24, 6);
      q(mint, 14, 6 + bounce * 2, 52, 10, 4);
      q(dark, 14, 5 + bounce * 2, 28, 5);
      const x = -16 + 30 * inReach;
      hand(x - 22 - 18 * drop, -15, 0.13, 0.92);
      p(
        x,
        -12 + 25 * drop,
        0,
        () => {
          o("#df7c29", 0, 0, 11);
          o(gold, 0, 0, 8);
          l(paper, 3, [-5, -1], [-4, -6, 1, -6]);
        },
        1 - 0.42 * drop,
        1 - 0.6 * drop,
      );
      q("#42899b", 14, 17 + bounce * 2, 46, 19, 4);
      heart(14, 17 + bounce * 2, 0.85 + 0.29 * bounce);
    }),
  ],
);

const takeVerb = verb(
  "take",
  "#f7c46f",
  2070,
  "tomar|tomo|tomas|toma|tomaste|tomando|coger|coges",
  "agafar|agafo|agafes|agafa|agafat|pren|prendre|prens",
  "take|takes|taking|took|taken",
  "取る|とる|取って|取った|とった|手に取る|手に取って|てにとって",
  [
    take(({ t, e, o, l, q, p }) => {
      const lift = e(0.33, 0.74);
      o("#79c9eb", -4, 19, 37, 8);
      o(paper, -4, 17, 33, 6);
      p(-6 + 13 * lift, 7 - 17 * lift, 0, () => {
        const spread = 9 + 7 * (1 - e(0.08, 0.36));
        l("#bb7a4d", 4, [spread, 0], [41, -16]);
        q("#ffe2ba", 0, 1, 25, 15, 6);
        q(paper, 0, -1, 24, 13, 5);
        q("#ff7857", 0, -5, 30, 9, 4);
        for (const x of [-7, 0, 7]) l("#ffce98", 2, [x - 2, -8], [x + 2, -3]);
        l(brown, 4, [-spread, 3], [33, -17]);
      });
    }),
    take(({ t, e, b, p, l, o, f, eye }) => {
      const tug = e(0.32, 0.61),
        free = e(0.53, 0.75);
      const peck = e(0.09, 0.26);
      const x = -19 + 5 * peck - 7 * free,
        y = -8 + 12 * peck - 17 * tug;
      const tilt = 0.18 - 0.24 * tug;
      const tipX = x + 20 * cos(tilt) - 6 * sin(tilt),
        tipY = y + 20 * sin(tilt) + 6 * cos(tilt);
      o("#985338", 0, 20, 36, 7);
      o("#68342e", 5, 18, 10, 3);
      l(
        "#ff7eaa",
        5,
        [6 + 5 * free * sin(29 * t), 19 - 11 * free],
        [15, 13, -3, 14, tipX, 15 + (tipY - 15) * peck],
      );
      for (const s of pair)
        o("#dc9b59", 6 + s * (10 + 10 * free), 18 - 11 * b(0.56, 0.13), 2.8, 2);
      p(x, y, tilt, () => {
        f("#4382be", [-16, -3], [-31, -9], [-29, 1], [-13, 5]);
        o(blue, -3, 0, 18, 12);
        o("#4b80ca", -12, 2, 12, 6, 0.39 * sin(14 * t));
        eye(4, -4);
        f(gold, [9, -1], [21, 6], [8, 6]);
      });
    }),
    take(({ t, e, q, f, heart, p, hand }) => {
      for (let i = 0; i < 3; i++)
        q(i % 2 ? lilac : "#7057a6", -14 + i * 2, 7 - i * 2, 37, 33, 4);
      const u = e(0.11, 0.62);
      p(-10 + 27 * u, 2 - 11 * u, 0.24 * u, () => {
        q(paper, 0, 0, 35, 33, 4);
        heart(0, 0, 0.86);
      });
      hand(30 + 5 * u, 9 - 11 * u, 0.21, -0.93);
    }),
    take(({ t, e, p, l, q, o }) => {
      p(-16, 0, -0.08, () => {
        l(pink, 12, [11, -14], [-26, -18, -26, 18, 11, 14]);
        for (const s of pair) q(paper, 10, 14 * s, 11, 12);
      });
      for (let j = 0; j < 3; j++) {
        const u = e(0.06 + j * 0.14, 0.53 + j * 0.13);
        p(37 - 32 * u, (j - 1) * 17 + 2 * sin(t * 13 + j), t * 3 + j, () => {
          l("#c2d4fa", 4, [-6, 0], [6, 0]);
          l("#8fa4d4", 5, [-6, -4], [-6, 4]);
        });
      }
    }),
  ],
);

const find = verb(
  "find",
  "#ffc65b",
  2180,
  "encontrar|encuentro|encuentras|encuentra|encontré|encontraste|encontrado|encontrarte|encontrarme|hallar",
  "trobar|trobo|trobes|trobat|trobar-te|trobar-me|trobem",
  "find|found|finding|finds",
  "見つける|みつける|見つけた|みつけた|見つけて|みつけて|見つかる|みつかる|見つかった|みつかった",
  [
    take(({ t, e, b, l, o, f, g }) => {
      const x = -27 + 43 * e(0.08, 0.56),
        rise = e(0.54, 0.81);
      o("#b5824e", 0, 19, 46, 7);
      l("#87afb9", 5, [x, 9], [x - 20, -21]);
      l(gold, 8, [x - 24, -21], [x - 15, -21]);
      o("#4997aa", x, 8, 19, 6);
      o(dark, x, 8, 14, 3);
      o(gold, 21, 18 - 23 * rise, 6 + 4 * rise, 4 + 6 * rise);
      o("#cb7c21", 21, 18 - 23 * rise, 4 + 3 * rise, 2 + 5 * rise);
      for (const s of pair) g(x + 19 * s, -5, 6 * b(0.53, 0.14));
    }),
    take(({ t, e, b, c, p, l, o, g, q, f, eye, ink }) => {
      const find = e(0.22, 0.42),
        peek = e(0.29, 0.52),
        pop = b(0.5, 0.15);
      const scan = (1 - find) * sin(14 * t);
      ink({ y: -0.036 * pop, scale: 1 + 0.037 * pop });
      q("#18152d", 21, 7, 61, 36, 6);
      o("#463552", 19, 24, 39, 4.5);
      for (const x of [-7, 51]) {
        q("#6a3742", x, 4, 9, 43, 3);
        q("#b66144", x, 4, 5, 40, 2);
      }
      q("#724052", 22, -8, 68, 10, 3);
      q("#de9057", 22, -8, 65, 6, 2);
      q(paper, 22, -15, 60, 8, 3);
      o("#afa9ec", 6, -21, 14, 6, -0.13);
      o(paper, 5, -22, 14, 5, -0.13);
      q("#494984", 33, -13, 39, 18, 5);
      q("#8076da", 33, -14, 35, 14, 4);
      for (let j = 0; j < 3; j++) q("#c5baff", 21 + j * 12, -14, 4, 13, 2);
      const aim = -0.07 + scan * 0.29 + 0.11 * find + 0.03 * sin(12 * t);
      const lensY = 7 - 2 * find;
      c.save();
      c.beginPath();
      c.rect(-22, -3, 69, 30);
      c.clip();
      const glow = c.createLinearGradient(-18, 5, 46, 5);
      glow.addColorStop(0, "#fff4a5f0");
      glow.addColorStop(1, "#ffda5644");
      f(
        glow,
        [-20, lensY - 7],
        [50, lensY - 12 + 68 * aim],
        [50, lensY + 19 + 68 * aim],
        [-20, lensY + 7],
      );
      c.restore();
      p(
        24 - 5 * peek,
        14 - 2 * pop - 2 * peek,
        0.13 * sin(t * 9),
        () => {
          const coat = find > 0.55 ? "#fa9b48" : "#44334e";
          for (const s of pair) {
            f("#552c43", [s * 15, -4], [s * 15, -15], [s * 4, -9]);
            f(coat, [s * 14, -3], [s * 13, -13], [s * 4, -7]);
            if (find > 0.55)
              f("#ff9494", [s * 12, -5], [s * 12, -10], [s * 7, -7]);
          }
          o("#552c43", 0, 0, 16, 11.5);
          o(coat, 0, 0, 14.5, 10);
          if (find > 0.55) {
            for (const s of pair) o(paper, 3.2 * s, 4, 4.5, 3.6);
            for (const s of [-1, 0, 1])
              l("#ad4c36", 2.1, [4 * s, -8], [3 * s, -5]);
            o(brown, 0, 1.5, 2.6, 1.9);
            l(brown, 1.7, [-3, 4], [0, 7, 3, 4]);
          }
          for (const s of pair) {
            if (find < 0.56) {
              o(gold, 6 * s, -1, 3.3, 3.8);
              o(dark, 6 * s, -1, 1.3, 2.6);
            } else if (t > 0.63 && t < 0.8)
              l(dark, 2.4, [6 * s - 3, -1], [6 * s, -5, 6 * s + 3, -1]);
            else eye(6 * s, -1, 0.96);
            if (peek > 0.03) {
              o("#59364a", 9 * s, 8 + 4 * peek, 5.7 * peek, 4.5 * peek);
              o(paper, 9 * s, 8 + 4 * peek, 4.7 * peek, 3.6 * peek);
            }
          }
        },
        0.73 + 0.27 * peek,
      );
      p(-20, lensY, aim, () => {
        q(dark, -23, 0, 32, 16, 5);
        q(blue, -23, 0, 30, 12, 4);
        q("#315387", -33, 0, 6, 13, 2);
        f(dark, [-18, -7], [-4, -13], [0, -11], [0, 11], [-4, 13], [-18, 7]);
        f("#407cc0", [-17, -5], [-5, -10], [-5, 10], [-17, 5]);
        o(gold, -3, 0, 5, 12);
        o(paper, -2, 0, 3.5, 9);
        q(pink, -23, -6, 8, 4);
      });
      for (const s of pair)
        g(19 + 21 * s, 1 + 4 * s, 6.1 * b(0.49 + 0.055 * s, 0.15));
    }),
    take(({ t, e, b, fran, p, l, o, g, q }) => {
      const lift = e(0.15, 0.5),
        rise = e(0.38, 0.78);
      fran(-29, 4, 1.04, 0.25 * (1 - lift), lift > 0.76 ? "laugh" : "think");
      q("#935580", 19, 21, 62, 12, 6);
      p(18 + 16 * rise, 12 - 18 * rise, -1.44 + 0.91 * rise, () => {
        o(gold, 0, -9, 11);
        o(dark, 0, -9, 5.5);
        l(gold, 6, [0, 1], [0, 18], [8, 18]);
        l(gold, 4, [0, 10], [7, 10]);
      });
      p(
        17 - 17 * rise,
        7 - 24 * lift,
        -0.17 * lift,
        () => {
          q("#d45370", 0, 0, 61, 18, 8);
          q("#ff9e89", 0, -3, 60, 13, 6);
          l(paper, 2, [-20, -6], [-9, -6]);
        },
        1 - 0.52 * rise,
      );
      g(44, 0, 8 * b(0.56, 0.22));
      g(-3, 2, 6 * b(0.7, 0.19));
    }),
    take(({ t, e, b, o, p, l, eye }) => {
      const dig = b(0.33, 0.21),
        found = e(0.34, 0.61);
      const x = -8 + 10 * dig,
        y = -7 + 11 * dig,
        tilt = 0.18 * sin(11 * t);
      o("#985637", 6, 19, 37, 8);
      for (const s of pair)
        for (let i = 0; i < 2; i++) {
          const u = b(0.38 + i * 0.08, 0.15);
          o("#d28351", s * (16 + 18 * u), 14 - 14 * u, 3.3 * u, 2.6 * u);
        }
      p(x, y, tilt, () => {
        for (const s of pair) o(brown, s * 19, -2, 8, 14, -s * 0.5);
        o(paper, 0, 0, 19, 15);
        o("#e6914b", -9, -5, 8, 10, -0.43);
        for (const s of pair) eye(s * 8, -3);
        o(peach, 0, 6, 10, 7);
        o(dark, 0, 3, 4, 3);
      });
      p(
        3 + (x - 3) * found,
        18 + (y + 11 - 18) * found,
        -0.2 * (1 - found) + tilt * found,
        () => {
          l("#bc713e", 9, [-15, 0], [15, 0]);
          l(paper, 7, [-15, 0], [15, 0]);
          for (const s of pair)
            for (const h of pair) o(paper, 16 * s, h * 3.4, 4.5);
        },
      );
    }),
  ],
);
const help = verb(
  "help",
  "#ff725f",
  2260,
  "ayudar|ayuda|ayúdame|ayudas|ayudarme|ayudarte|ayudó|socorro",
  "ajudar|ajuda|ajuda’m|ajudes|ajudar-me|ajudar-te|socors",
  "help|helps|helping|helped|rescue|rescued",
  "助けて|たすけて|助ける|たすける|助けてよ|助けてくれ|救う|救って",
  [
    take(({ t, e, p, l, o, f }) => {
      const x = 27 - 43 * e(0.08, 0.73);
      l(gold, 3, [-49, 17], [-47, -16, x - 19, 21, x, 3]);
      p(x, -9 * sin(PI * t), t * 4, () => {
        o("#ef5253", 0, 0, 21);
        o(dark, 0, 0, 10);
        for (let i = 0; i < 4; i++)
          p(0, 0, (i * PI) / 2, () =>
            f(paper, [-6, -20], [6, -20], [3, -10], [-3, -10]),
          );
      });
      for (let j = -2; j < 3; j++)
        l(
          blue,
          4,
          [17 * j - 9, 18],
          [17 * j, 9 + 4 * sin(t * 11 + j), 17 * j + 9, 18],
        );
    }),
    take(({ t, e, p, l, o, q }) => {
      const y = 9 * e(0.2, 0.55) - 12 * e(0.65, 0.92);
      p(7 * sin(t * 7), -10 + sin(t * 11), 0.05 * sin(t * 12), () => {
        l(paper, 3, [0, -12], [0, -6]);
        l(mint, 3, [-32 * cos(t * 35), -13], [32 * cos(t * 35), -13]);
        l(gold, 6, [-13, 0], [-41, -5]);
        l(pink, 5, [-42, -5], [-46, -13]);
        o(gold, 0, 0, 21, 11);
        q("#346886", 9, -1, 16, 12, 5);
        q("#b4eaf5", 11, -3, 8, 3);
        q(pink, -7, 0, 11, 4);
        q(pink, -7, 0, 4, 11);
        l(paper, 2, [2, 10], [2, 20 + y]);
        q("#ec7442", 2, 24 + y, 21, 9, 4);
      });
    }),
  ],
);
const remember = verb(
  "remember",
  "#ffab77",
  2430,
  "recordar|recuerdas|recuerda|recordé|recordarás|recordando|te recuerdo|recuérdame|me acuerdo|te acuerdas|acuérdate",
  "recordar|recordes|recordo|recordem|recorda|recordant|recorda’m|me’n recordo|te’n recordes",
  "remember|remembers|remembering|remembered|recall|recalled",
  "思い出す|おもいだす|思い出して|おもいだして|思い出した|おもいだした|覚えてる|おぼえてる|覚えている|おぼえている|覚えていて",
  [
    take(({ t, e, b, p, q, o, l }) => {
      p(0, 0, 0.17 * sin(9 * t), () => {
        q(peach, 0, 11, 37, 28, 10);
        q(peach, -11, -6, 15, 40, 8);
        for (let j = 0; j < 3; j++)
          q("#eb996e", j * 9, 4 - (j % 2) * 3, 9, 20, 4);
        q(lilac, 1, 23, 31, 9);
        l("#e12f52", 6, [-19, -7], [-4, -7]);
        for (const s of pair)
          p(
            -10,
            -8,
            s * 0.21,
            () => {
              o(pink, s * 11, -3, 11, 6, -s * 0.43);
              o("#a43253", s * 12, -4, 5, 2, -s * 0.43);
              l(pink, 4, [0, 0], [s * 19, 7 + 5 * b(0.48, 0.21)]);
            },
            0.2 + 0.8 * e(0.12, 0.46),
          );
        o("#ff9095", -10, -7, 5);
      });
    }),
    take(({ t, e, p, q, o, f, l, heart }) => {
      q("#95534e", 0, 0, 74, 46, 5);
      for (const s of pair) {
        q(paper, s * 17, 0, 32, 40);
        p(s * 17, 1, s * 0.1, () => {
          q(s < 0 ? "#4781b4" : "#ff9968", 0, -1, 25, 27);
          o(gold, -4, -8, 4);
          if (s < 0) f(mint, [-12, 12], [0, -5], [12, 12]);
          else {
            q("#328cae", 0, 6, 25, 13);
            f(paper, [-1, -8], [-1, 3], [8, 3]);
            l(dark, 2, [-7, 5], [7, 5]);
          }
        });
      }
      const a = PI * e(0.15, 0.68);
      p(
        0,
        0,
        -0.13 * sin(2 * a),
        () => {
          q("#ffdcac", 17, 0, 33, 41);
          heart(17, -2, 1 + 0.16 * sin(a));
          l("#d67e72", 2, [9, 13], [24, 13]);
        },
        cos(a),
        1 + 0.1 * sin(a),
      );
      for (let j = -1; j <= 1; j++) q(brown, 0, j * 12, 8, 3);
    }),
    take(({ t, e, b, p, q, o, l, f, heart }) => {
      const lift = e(0.12, 0.49),
        smile = e(0.33, 0.62),
        nod = b(0.65, 0.22);
      function bow() {
        for (const s of pair) f("#d93559", [0, 0], [s * 8, -5], [s * 8, 5]);
        o("#ff7780", 0, 0, 2.7);
      }
      p(-24, 1.4 * nod, 0.17 * lift, () => {
        q("#6097ba", 0, 18, 37, 15, 6);
        o("#ffe5ba", 0, -3, 19, 20);
        for (const s of pair) {
          o("#eee6da", s * 16, -9, 7, 12, 0.25 * s);
          o(peach, s * 19, 0, 5);
          o(dark, s * 9, -3, 9);
          o("#c5efff", s * 9, -3, 6.6);
          if (smile > 0.36) l(dark, 2.5, [s * 6, -3], [s * 9, -7, s * 12, -3]);
          else o(dark, s * 9 + 2, -3, 2.6, 3);
        }
        l(brown, 2.6, [-5, 11], [0, 10 + 7 * smile, 5, 11]);
        for (const s of pair) o("#fffcf3", s * 6, 6, 8, 4, 0.35 * s);
        o("#fb9f73", 0, 2, 5, 4);
        p(0, 19, 0, bow);
      });
      p(
        30 - 6 * lift,
        6 - 6 * lift + 1.5 * nod,
        0.36 - 0.56 * lift,
        () => {
          q(paper, 0, 0, 36, 44, 2);
          q("#7ac5d1", 0, -2, 30, 34);
          q("#4c7188", 0, 10, 24, 10, 4);
          o(brown, 0, -6, 11, 11);
          o(peach, 0, -3, 10, 10);
          f(
            brown,
            [-11, -3],
            [-9, -20, 8, -16, 11, -9],
            [5, -11, 0, -6, -11, -3],
          );
          for (const s of pair) o(dark, 4 * s, -4, 1.7, 2);
          l(brown, 2, [-3, 1], [0, 5, 3, 1]);
          p(0, 10, 0, bow, 0.88);
          o(peach, -17, 14, 5, 7, 0.18);
        },
        0.86 + 0.14 * lift,
      );
      heart(-1, -14 - 4 * smile, 0.7 * lift + 0.25 * b(0.55, 0.17));
    }),
  ],
);
const imagine = verb(
  "imagine",
  "#e1a5ff",
  2570,
  "imaginar|imagina|imagínate|imagino|imaginas|imaginé|imaginando|imaginaba",
  "imaginar|imagina|imagina’t|imagino|imagines|imaginava|imaginant",
  "imagine|imagined|imagining|imagines|imagination",
  "想像する|そうぞうする|想像して|そうぞうして|想像|想像した|そうぞうした",
  [
    take(({ t, e, p, f, cloud, o, l, eye }) => {
      cloud(-23 + 10 * t, 15, 0.93, "#ffcadf");
      cloud(32 - 8 * t, 15, 0.73);
      p(-5 + 10 * t, -3 + 5 * sin(7 * t), 0.08 * cos(9 * t), () => {
        f(
          "#9b89e9",
          [-30, 0],
          [-28, -19, 0, -20, 19, -2],
          [29, 8, 27, -3, 34, -8],
          [35, 22, -28, 23, -30, 0],
        );
        f(lilac, [31, 2], [17, -14], [31, -10], [42, -17], [37, -4]);
        eye(-17, 0);
        l(paper, 3, [-25, 5], [-16, 15, -1, 11]);
        o("#fcd0ed", -5, -5, 13, 5, 0.6 * sin(t * 12));
      });
    }),
    take(({ t, e, q, l, f, p, cloud }) => {
      cloud(-40 + 66 * t, 13, 0.65, "#c8ecff");
      p(0, 1 + 3 * sin(7 * t), 0.09 * sin(t * 9), () => {
        for (const s of pair)
          p(15 * s, 1, s * 0.47 * sin(t * 11), () => {
            f(
              paper,
              [0, 0],
              [s * 28, -10],
              [s * 20, 0],
              [s * 26, -1],
              [s * 12, 9],
              [0, 8],
            );
          });
        q("#fdd387", 0, 7, 35, 25);
        f(pink, [-24, -3], [0, -21], [24, -3]);
        q(brown, 0, 12, 10, 15);
        for (const s of pair) q(blue, 11 * s, 6, 6, 8);
      });
    }),
  ],
);
const like = verb(
  "like",
  "#f58bac",
  1880,
  "me gusta|me gustas|te gusta|te gustan|nos gusta|me encanta|me gustan|me gustaba|me gustabas",
  "m’agrada|m’agrades|m’agraden|t’agrada|t’agraden|ens agrada|m’encanta|m’agradava",
  "i like|you like|we like|really like|he likes|she likes|liked|fond of",
  "好き|すき|大好き|だいすき|好きだ|好きだよ|すきだよ|好きです|好きだった|すきだった",
  [
    take(({ t, b, p, q, f, g, hand, heart, glass }) => {
      const tap = b(0.44, 0.2);
      glass(-8, -3, 48, 44, 12, "#9f4276");
      heart(-8, -3, 1.36 - 0.41 * tap + 0.24 * b(0.64, 0.13));
      p(26 - 15 * tap, 12 - 8 * tap, 0.63, () => {
        q(peach, 0, 0, 22, 18, 7);
        q(peach, -14, -6, 25, 8, 4);
        q(lilac, 13, 0, 9, 21, 3);
        q(paper, 10, 0, 3, 20);
      });
      for (const s of pair) g(-8 + s * 32, -10, 7 * b(0.58, 0.2));
    }),
    take(({ t, fran, heart, b }) => {
      fran(0, 3, 1.1, 0.13 * sin(t * 10), "love");
      for (const s of pair)
        heart(
          s * 33,
          -5 + 7 * sin(t * 10 + s),
          1 + 0.4 * b(0.47 + 0.15 * s, 0.16),
          pink,
          s * 0.29,
        );
    }),
    take(({ t, e, glass, q, o, p, l, heart }) => {
      glass(0, 0, 88, 45, 10, "#914dd3");
      p(-19, 0, t * 9, () => {
        o(dark, 0, 0, 18);
        o("#6c66a1", 0, 0, 14);
        o(dark, 0, 0, 12);
        o(gold, 0, 0, 7);
        o(dark, 0, 0, 2);
        for (const s of pair)
          l(paper, 2.4, [-14 * s, -5 * s], [-12 * s, -11 * s, -6 * s, -13 * s]);
      });
      const beat = 0.5 + 0.5 * sin(20 * t);
      heart(20, -6, 0.58 + 0.49 * e(0.16, 0.49) + 0.23 * beat);
      for (let j = 0; j < 7; j++) {
        const h = 4 + 6 * (0.5 + 0.5 * sin(21 * t - 1.2 * j));
        q(j < 7 * t ? mint : paper, 5 + j * 5, 16 - h / 2, 3.3, h);
      }
    }),
  ],
);

const choose = verb(
  "choose",
  "#8ac9fc",
  2100,
  "elegir|elijo|eliges|elige|elegí|elegiste|escoger|escoge|escogí",
  "triar|trio|tries|tria|triat|escollir|escull|escollit",
  "choose|chooses|choosing|chose|chosen",
  "選ぶ|えらぶ|選んで|えらんで|選んだ|えらんだ|選べない|えらべない",
  [
    take(({ t, e, b, p, o, q, l, f, g, star }) => {
      const chosen = e(0.23, 0.62),
        peek = b(0.21, 0.17);
      for (const s of pair) {
        q("#b6834e", s * 25, 1, 35, 47);
        q(s < 0 ? dark : gold, s * 25, 1, 29, 41);
        const open = s < 0 ? 0.23 * peek : chosen;
        const w = 28 * cos(1.76 * open);
        p(s * 25 - 14, 0, 0, () => {
          f(
            s < 0 ? "#676ab4" : mint,
            [0, -20],
            [w, -20 - 4 * open],
            [w, 21 + 5 * open],
            [0, 21],
          );
          l(
            "#ffffff98",
            2,
            [w * 0.16, 14],
            [w * 0.16, -14],
            [w * 0.79, -14 - 2 * open],
          );
          o(paper, w * 0.83, 2, 2.7 * (1 - 0.56 * open));
        });
      }
      if (chosen > 0.1) {
        f(
          "#ffdc7780",
          [11, 21],
          [39, 21],
          [48, 21 + 7 * chosen],
          [3, 21 + 7 * chosen],
        );
        star(
          27 + 6 * e(0.66, 0.85),
          5 - 13 * e(0.42, 0.77),
          10 * chosen,
          0.2 + 1.1 * chosen,
          pink,
        );
        g(39, -17, 6 * b(0.67, 0.23));
      }
    }),
    take(({ t, e, b, p, o, f, q, hand, l }) => {
      const left = e(0.08, 0.25),
        right = e(0.28, 0.5),
        pick = e(0.54, 0.79);
      for (const s of pair)
        p(23 * s, 1 - (s > 0 ? 10 * pick : 0), s * 0.12 * sin(9 * t), () => {
          l(paper, 5, [0, -3], [0, 25]);
          o(s < 0 ? mint : pink, 0, -5, 15);
          const swirl = Array.from({ length: 36 }, (_, j) => [
            0.33 * j * cos(0.29 * j),
            -5 + 0.33 * j * sin(0.29 * j),
          ]);
          l(paper, 3, ...swirl);
        });
      hand(33 - 46 * left + 47 * right, 19 - 11 * pick, 0.1, -0.81);
    }),
  ],
);

const learn = verb(
  "learn",
  "#ffcc73",
  2310,
  "aprender|aprendo|aprendes|aprende|aprendí|aprendiste|aprendiendo|aprendimos",
  "aprendre|aprenc|aprens|aprèn|aprenent|après|aprenem",
  "learn|learns|learning|learned|learnt",
  "学ぶ|まなぶ|学んで|まなんで|学んだ|まなんだ|習う|ならう|習った|ならった",
  [
    take(({ t, e, b, q, p, l, o, f }) => {
      p(-12, 0, -0.15 + 0.14 * sin(t * 7), () => {
        q("#9d6335", 0, 0, 58, 45, 4);
        q("#30355c", 0, 0, 50, 38);
        for (let j = -1; j <= 1; j++) {
          l(peach, 2, [-24, j * 11], [24, j * 11]);
          for (let i = 0; i < 4; i++) {
            const start = 0.06 + 0.17 * (j + 1) + 0.086 * (3 - i);
            const x = -19 + 7 * i + 17 * e(start, start + 0.155);
            o([mint, gold, pink][j + 1], x, 11 * j, 3.25, 5);
            o(paper, x - 1, 11 * j - 2, 1.2);
          }
        }
      });
      p(33, 3 - b(0.58, 0.32) * 5, 0.25, () => {
        q(gold, 0, 0, 12, 34);
        q(pink, 0, -18, 12, 7);
        f(paper, [-6, 17], [6, 17], [0, 27]);
        o(dark, 0, 25, 2);
      });
    }),
    take(({ t, e, b, p, l, o, g, q, f, eye, star, ink }) => {
      const trace = e(0.05, 0.63),
        done = e(0.63, 0.79),
        proud = b(0.74, 0.16);
      ink({ y: -0.036 * proud, scale: 1 + 0.025 * proud });
      const point = (i) => {
        const a = (i * PI) / 5,
          r = i % 2 ? 5.2 : 12;
        return [20 + sin(a) * r, 11 - cos(a) * r];
      };
      const part = trace * 10,
        n = Math.min(9, Math.floor(part)),
        u = part - n;
      const a = point(n),
        z = point(n + 1);
      const tip = [
        a[0] + u * (z[0] - a[0]) + 9 * done,
        a[1] + u * (z[1] - a[1]) - 4 * done,
      ];
      p(-8 + 4 * trace, -12 - 2 * proud, 0.09 * sin(t * 8), () => {
        for (const s of pair) {
          o("#53344e", s * 19, -1 - 3 * proud, 7, 9, s * 0.59);
          o(pink, s * 15, -5, 4.4);
        }
        o("#52344b", 0, -0.6, 17.6, 15);
        o(peach, 0, 1, 16, 13.6);
        f(
          "#563245",
          [-16, 1],
          [-19, -18, -1, -17, 2, -14],
          [13, -17, 19, -6, 16, 1],
          [5, -3, 4, -8],
          [-3, -1, -10, -6],
          [-9, -9],
          [-14, -4, -16, 1],
        );
        for (const s of pair) {
          if (done > 0.46)
            l(dark, 2.4, [s * 6 - 3, 0], [s * 6, -4, s * 6 + 3, 0]);
          else eye(6 * s + 0.14 * (tip[0] - 20), 1, 0.89);
          o("#ff9581", 11 * s, 6, 3.5, 1.9);
        }
        l(brown, 2, [-3, 7], [0, 7 + 4 * done, 3, 7]);
      });
      for (const s of pair)
        p(
          0,
          0,
          0,
          () => {
            f("#992956", [0, 0], [21, -7, 42, -3], [44, 25], [18, 23, 0, 29]);
            f("#f04f71", [0, 1], [22, -5, 41, -2], [42, 23], [18, 21, 0, 27]);
            f(paper, [0, 1], [18, -6, 39, -3], [39, 21], [16, 19, 0, 25]);
            l("#ddac6d", 2, [2, 4], [2, 22]);
          },
          s,
          1,
        );
      star(-20, 10, 13, 0, "#b96024");
      star(-20, 10, 10.8, 0, gold);
      for (let i = 0; i < 10; i++) {
        const start = point(i),
          end = point(i + 1);
        l("#cca98f", 2, start, [
          (start[0] + end[0]) * 0.5,
          (start[1] + end[1]) * 0.5,
        ]);
      }
      if (trace > 0.94) star(20, 11, 11.5, 0, gold);
      for (let i = 0; i < n; i++) l("#d65335", 2.9, point(i), point(i + 1));
      if (trace < 1) l("#d65335", 2.9, a, tip);
      o("#834042", -39, 8, 7.5, 6.5);
      o(peach, -39, 8, 6.3, 5.2);
      p(
        tip[0],
        tip[1],
        0.61 + 0.1 * sin(t * 10) + 0.28 * done,
        () => {
          f(dark, [-5, -8], [0, 1], [5, -8], [5, -36], [-5, -36]);
          q("#f09a41", 0, -18, 8, 22, 1);
          l(gold, 3, [-2, -10], [-2, -26]);
          f("#ffc895", [-4, -8], [0, -2], [4, -8]);
          q(pink, 0, -32, 9, 7, 2);
          q("#a9e8e8", 0, -28, 9, 3, 1);
        },
        0.94,
      );
      g(7, -11, 6 * proud);
    }),
  ],
);

const teach = verb(
  "teach",
  "#67d9ae",
  2390,
  "enseñar|enseño|enseñas|enseña|enséñame|enseñaste|enseñando|enseñarme",
  "ensenyar|ensenyo|ensenyes|ensenya|ensenya’m|ensenyava|ensenyar-me",
  "teach|teaching|teaches|taught",
  "教える|おしえる|教えて|おしえて|教えた|おしえた|教えてよ|おしえてよ|教えてくれた",
  [
    take(({ t, fran, q, l, f, o }) => {
      q("#dc8b52", 13, -2, 66, 45, 5);
      q("#247564", 13, -2, 58, 37, 2);
      f("#82dace", [0, 5], [10, -15], [21, 5]);
      o(gold, 31, -5, 7);
      q(paper, 31, 15, 12, 3);
      fran(-30, 5, 0.93, 0.1 * sin(8 * t), "sing");
      l("#ffdd95", 3, [-16, 12], [18 + 14 * sin(7 * t), -4]);
      o(peach, -15, 11, 5);
    }),
    take(({ t, p, o, f, eye, l, b }) => {
      for (let j = 0; j < 3; j++) {
        const x = 27 - 32 * j + 3 * sin(6 * t),
          step = sin(21 * t - j * 2);
        const flap = b(0.23 + 0.17 * j, 0.12) + b(0.61 + 0.13 * j, 0.11);
        p(
          x,
          6 - 3 * Math.abs(step) - 5 * flap + (j ? 5 : 0),
          0,
          () => {
            for (const s of pair)
              l(
                "#ff8d39",
                3,
                [s * 5, 7],
                [s * 5 + 5 * step * s, 16],
                [s * 5 + 5 * step * s + 5, 16],
              );
            o(j ? gold : paper, -3, 0, 16, 11);
            o(
              "#e79936",
              -9 - 3 * flap,
              -2 - 8 * flap,
              10,
              5,
              0.2 * step + 0.91 * flap,
            );
            o(j ? gold : "#43bf9d", 7, -12, 10);
            eye(9, -14, 0.81);
            f("#f97a32", [15, -12], [24, -9 - 3 * flap], [14, -6]);
            if (flap > 0.1)
              l(paper, 2.7, [-15, -17], [-19 - 3 * flap, -18 - 4 * flap]);
          },
          j ? 0.68 : 1,
        );
      }
    }),
  ],
);

const hide = verb(
  "hide",
  "#85dbaf",
  2320,
  "esconder|escondo|escondes|esconde|escondido|escondida|esconderme|ocultar|oculto|ocultas",
  "amagar|amago|amagues|amaga|amagat|amagada|amagar-me|ocultar",
  "hide|hiding|hides|hid|hidden",
  "隠す|かくす|隠れる|かくれる|隠して|隠れた|かくれた|隠れて|かくれて|隠した|かくした",
  [
    take(({ t, e, p, l, o, leaf, eye }) => {
      l("#b37241", 7, [-46, 18], [43, 10]);
      l(
        mint,
        5,
        [-14, 4],
        [-51, 16, -46, -24, -28, -11],
        [-21, -3, -32, 2, -34, -4],
      );
      o("#7be584", 0, 1, 23, 14);
      o("#b5f26c", 19, -2, 14, 12);
      for (const s of pair) l("#b4fa93", 5, [s * 9, 5], [s * 13, 13]);
      const hide = e(0.12, 0.49) - e(0.72, 0.95);
      leaf(-23, 16, 0.25 - 0.59 * hide, 1.92, "#3cbc77");
      leaf(37, 14, -2.4 + 0.57 * hide, 1.7, "#2b9469");
      o("#bbe563", 23, -8, 9);
      o(paper, 23, -8, 6);
      eye(23 + 3 * sin(t * 10), -8);
    }),
    take(({ t, e, b, p, f, q, o, eye }) => {
      const duck = e(0.39, 0.61) - e(0.77, 0.97);
      p(0, -3 + 16 * duck, 0.1 * sin(8 * t), () => {
        for (const s of pair)
          f("#dd8244", [s * 16, -3], [s * 20, -19], [s * 7, -13]);
        o("#e19457", 0, -1, 18, 13);
        for (const s of pair) eye(s * 8, -5);
        o(brown, 0, 0, 3, 2);
      });
      q("#c98746", 0, 14, 57, 25);
      q("#ffd685", 0, 14, 11, 25);
      for (const s of pair)
        p(28 * s, 1, s * 0.54 * (1 - duck), () => {
          f("#ffbf6e", [0, 0], [-29 * s, 0], [-30 * s, -8], [0, -8]);
        });
    }),
  ],
);

const carry = verb(
  "carry",
  "#ace96e",
  2150,
  "llevar|llevo|llevas|llevando|llévame|llevarte|llevarme|cargar",
  "portar|porto|em portes|porta’m|portar-te|portem|portant|dur-te|duc",
  "carry|carries|carried|carrying",
  "運ぶ|はこぶ|運んで|はこんで|運んだ|はこんだ|背負う|せおう|背負って|せおって",
  [
    take(({ t, p, o, l, q, eye }) => {
      p(-19 + 38 * t, 12 + 2 * sin(24 * t), 0, () => {
        for (let j = -1; j <= 1; j++)
          for (const s of pair) {
            const x = 9 * j;
            l(
              "#dc8a78",
              3,
              [x, 1],
              [x + s * 6, 6],
              [x + s * 7 + 5 * cos(25 * t + j) * s, 13],
            );
          }
        l("#bd5960", 3, [13, -6], [17, -14], [24, -15]);
        o("#a34058", -15, 0, 11, 8);
        o("#d8605c", 0, 0, 8);
        o("#f68661", 13, -2, 9);
        eye(16, -4);
        p(-9, -22, 0.16 * sin(t * 15), () => {
          q("#b86a3f", 0, 0, 34, 28, 3);
          q("#efae57", 0, -2, 34, 24, 3);
          q("#ffedac", 0, -2, 8, 24);
          q("#ffedac", 0, -3, 34, 5);
        });
      });
    }),
    take(({ t, p, o, l, f, q }) => {
      p(-9 + 18 * t, 1 + 3 * sin(9 * t), 0.08 * sin(t * 10), () => {
        q(paper, -23, -3, 20, 23);
        q("#4782aa", -23, -7, 13, 6);
        for (let i = 0; i < 3; i++)
          q([gold, mint, pink][i], i * 15 - 5, 0, 14, 15);
        q(lilac, 3, -13, 15, 10);
        f("#d14b46", [-42, 5], [42, 5], [30, 19], [-31, 19]);
        l(paper, 3, [-35, 9], [35, 9]);
        q(brown, -25, -18, 9, 8);
      });
      for (let j = -2; j <= 2; j++)
        l(
          blue,
          4,
          [18 * j - 9, 24],
          [18 * j, 16 + 4 * sin(13 * t + j), 18 * j + 9, 24],
        );
    }),
  ],
);

const wake = verb(
  "wake",
  "#ffe177",
  2030,
  "despertar|despierta|despierto|despiertas|despiértame|desperté|despertando|despertarme|despertaste",
  "despertar|desperta|desperto|despertes|desperta’m|despertar-me|despertant",
  "wake|wake up|wakes|waking|woke|awaken|awake|woken",
  "起きる|おきる|起きて|おきて|起きた|おきた|目覚める|めざめる|目覚めて|めざめて|目を覚ます",
  [
    take(({ t, b, p, o, l, f, eye }) => {
      const crow = b(0.42, 0.2) + b(0.7, 0.13);
      for (const s of pair)
        l(gold, 4, [s * 7, 12], [s * 7, 23], [s * 7 + 6, 23]);
      for (let i = 0; i < 3; i++)
        o(
          ["#336f90", mint, "#286353"][i],
          -25,
          2 - i * 4,
          16,
          6,
          0.12 + i * 0.32,
        );
      o("#f09644", -3, 6, 22, 14);
      o("#b64c35", -11, 6, 12, 7, 0.4);
      p(13, -6 - 5 * crow, -0.26 * crow, () => {
        for (let j = -1; j <= 1; j++) o(pink, j * 5, -12, 4, 6);
        o(paper, 0, 0, 12);
        eye(4, -3);
        f(gold, [9, -2], [22, 0], [10, 2]);
        f("#df6234", [10, 2], [21, 2 + 7 * crow], [9, 6]);
      });
      for (const s of pair)
        l(
          gold,
          3,
          [41, -10 + 5 * s],
          [42 + 8 * crow, -10 + s * (5 + 5 * crow)],
        );
    }),
    take(({ t, b, p, o, q, l }) => {
      const ring = b(0.49, 0.47);
      p(0, 2, 0.18 * sin(t * 47) * ring, () => {
        for (const s of pair) {
          l(lilac, 4, [11 * s, 14], [16 * s, 23]);
          o(pink, s * 18, -17, 11, 7, s * 0.65);
          l(gold, 3, [s * 32, -9], [s * (33 + 9 * ring), -15]);
          l(gold, 3, [s * 33, 0], [s * (34 + 11 * ring), 2]);
        }
        o("#478fc0", 0, 0, 22);
        o(paper, 0, 0, 17);
        l(dark, 3, [0, -12], [0, 0], [9 * sin(t * 10), 9 * cos(t * 10)]);
        o(pink, 0, 0, 3);
      });
    }),
  ],
);

const sleep = verb(
  "sleep",
  "#aeacff",
  2590,
  "dormir|duermo|duermes|duerme|duérmete|dormido|dormida|durmiendo|dormirme|dormirte",
  "dormir|dormo|dorms|dorm|dormint|adormit|adormida|adormir-me",
  "sleep|sleeps|sleeping|asleep|slept|slumber|fall asleep|falls asleep|fell asleep|falling asleep|fallen asleep|i fall asleep|you fall asleep|we fall asleep",
  "眠る|ねむる|寝る|ねる|眠って|ねむって|寝て|寝てる|ねてる|眠れない|ねむれない|おやすみ|おやすみなさい|お休みなさい",
  [
    take(({ t, p, l, f, o }) => {
      for (const s of pair) l("#b58563", 6, [45 * s, 24], [49 * s, -24]);
      const sway = sin(8 * t);
      p(7 * sway, -1 + 1.8 * cos(16 * t), 0.12 * sway, () => {
        o("#70415a", -23, -5, 11, 11);
        o("#ffbf92", -19, -4, 10, 9);
        f(
          "#70415a",
          [-30, -4],
          [-27, -18, -16, -16, -12, -10],
          [-19, -8, -21, -5, -25, -5],
        );
        l(brown, 2.2, [-19, -5], [-16, -2, -13, -5]);
        o(pink, -20, 0, 3, 1.6);
        o(lilac, 6, 4, 21, 8 + 1.7 * sin(9 * t));
      });
      const mid = 10 * sway;
      f(
        "#2fb8a3",
        [-48, -15],
        [mid, 25, 48, -15],
        [30 + mid, 32, -30 + mid, 32, -48, -15],
      );
      l(mint, 3, [-48, -15], [mid, 25, 48, -15]);
      l("#197686", 2.5, [-23, 6], [mid, 19, 23, 7]);
    }),
    take(({ t, p, f, l, o, star }) => {
      p(0, 1, 0.18 * sin(7 * t), () => {
        f(
          gold,
          [5, -24],
          [-36, -25, -31, 30, 6, 24],
          [20, 22, 26, 13, 25, 3],
          [7, 19, -14, -9, 5, -24],
        );
        l(brown, 2.6, [-15, -1], [-12, 3, -8, -1]);
        o("#ff7e67", -14, 6, 4, 2);
        o("#97daffbd", -22, 3, 3 + 2 * sin(9 * t));
      });
      star(27, -13, 8 + 3 * sin(t * 7), t * 2);
    }),
    take(({ t, e, b, p, l, f, o, eye }) => {
      const breathe = sin(t * 11),
        twitch = b(0.43, 0.1) + b(0.63, 0.09);
      o("#874766", 0, 15, 37, 12);
      o("#dfa38a", 0, 10, 37, 12);
      o("#f8b560", 7, 1, 24, 16 + 2 * breathe);
      p(-14, 1 + breathe, 0.1, () => {
        for (const s of pair)
          f(
            "#ed9358",
            [s * 16, -1],
            [s * (16 + 4 * twitch), -19 + 4 * twitch],
            [s * 5, -10],
          );
        o("#ffb664", 0, 0, 18, 13);
        for (const s of pair) l(dark, 2.3, [s * 12, -2], [s * 9, 2, s * 5, -2]);
        o(brown, 0, 3, 3, 2);
        for (let j = -1; j <= 1; j++)
          l("#d86a3e", 2.1, [j * 5, -11], [j * 4, -7]);
      });
      const tail = 13 + breathe * 2 - 6 * twitch;
      l("#db723f", 8, [28, 0], [43, 20, 5, 18, -3, tail]);
      o(paper, -5, tail, 6, 4, -0.25 * twitch);
    }),
  ],
);

const doubt = verb(
  "doubt",
  "#b298ff",
  2220,
  "dudar|dudas|dudo|duda|dudando|dudé|no sé",
  "dubtar|dubtes|dubto|dubte|dubtant|dubtava|no ho sé",
  "doubt|doubts|doubting|doubted|doubtful|unsure|uncertain",
  "疑う|うたがう|疑い|うたがい|疑って|うたがって|迷ってる|まよってる",
  [
    take(({ t, b, p, o, star, hand }) => {
      const toss = b(0.46, 0.42);
      hand(-8, 16, -0.06);
      p(
        0,
        3 - 19 * toss,
        t * 3,
        () => {
          o("#da7842", 0, 0, 14);
          o(gold, 0, 0, 12);
          star(0, 0, 9, 0, "#b96335");
        },
        0.18 + 0.82 * Math.abs(cos(20 * t)),
        1,
      );
    }),
    take(({ t, fran, hand, l, o }) => {
      const shrug = sin(9 * t);
      fran(0, 1, 1, 0.19 * shrug, "think");
      for (const s of pair) {
        const y = 5 + s * 7 * shrug;
        l("#677da9", 7, [s * 10, 14], [s * 22, 22], [s * 26, y + 4]);
        hand(s * 34, y, -s * 0.31, s * 0.68);
        l(lilac, 3, [s * 29, y - 12], [s * 38, y - 18]);
        o(paper, s * 43, y - 22, 2.5);
      }
    }),
  ],
);

export default [
  want,
  know,
  think,
  look,
  understand,
  see,
  need,
  give,
  takeVerb,
  find,
  help,
  remember,
  imagine,
  like,
  choose,
  learn,
  teach,
  hide,
  carry,
  wake,
  sleep,
  doubt,
];

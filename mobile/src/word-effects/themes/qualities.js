const { sin, cos, PI } = Math;
const tau = 2 * PI,
  both = [-1, 1];
const ink = "#302849",
  cream = "#fff8de",
  sun = "#ffcf54",
  coral = "#ff6268";
const mint = "#65ebbd",
  sky = "#70ccff",
  plum = "#8455a0",
  pink = "#ff9eac";
function ease(t, a = 0.12, b = 0.47) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, k = 0.48, r = 0.25) => 1 - ease(Math.abs(t - k), 0, r);
function pose(c, x, y, angle, paint) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  paint();
  c.restore();
}
function line(c, color, width, first, ...path) {
  c.beginPath();
  c.moveTo(...first);
  for (const p of path) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
const shape = (c, color, ...p) => line(c, color, 0, ...p);
function oval(c, color, x, y, rx, ry = rx, rot = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, tau);
  c.fill();
}
function box(c, color, x, y, w, h, r = 3) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function shine(c, x, y, r, color = cream) {
  pose(c, x, y, 0.12, () =>
    shape(
      c,
      color,
      [0, -r],
      [0.08 * r, -0.09 * r, 0.74 * r, 0],
      [0.08 * r, 0.1 * r, 0, r],
      [-0.1 * r, 0.08 * r, -0.74 * r, 0],
      [-0.1 * r, -0.1 * r, 0, -r],
    ),
  );
}
function eye(c, x, y, r = 2.8) {
  oval(c, ink, x, y, r, r * 1.16);
  oval(c, cream, x - r * 0.26, y - r * 0.42, r * 0.33);
}
function grin(c, x, y, w = 4) {
  line(c, ink, 2.3, [x - w, y], [x, y + w * 1.4, x + w, y]);
}
function leaf(c, x, y, a, s, col = mint) {
  pose(c, x, y, a, () => {
    c.scale(s, s);
    shape(c, col, [0, 0], [-8, -7, -5, -16, 3, -22], [11, -10, 7, -4, 0, 0]);
    line(c, "#25836d", 1.8, [0, -1], [2, -12]);
  });
}
function prop(id, color, duration, es, ca, en, ja, ...scenes) {
  const words = {
    es: es.split("|"),
    ca: ca.split("|"),
    en: en.split("|"),
    ja: ja.split("|"),
  };
  return { id, color, duration, words, scenes };
}

export default [
  prop(
    "good",
    mint,
    1960,
    "bueno|buena|buenos|buenas|buen|bondad",
    "bo|bona|bons|bones|bon|bondat",
    "good|goodness|great|excellent",
    "良い|いい|よい|良かった|よかった|素晴らしい|すばらしい",
    function thumbsUp({ c, t, ink: word }) {
      const lift = ease(t, 0.09, 0.39) - 0.47 * ease(t, 0.75, 0.97),
        pop = beat(t, 0.42, 0.17);
      word({ y: -0.04 * pop });
      pose(c, 0, -1, 0.28 - 0.39 * lift - 0.09 * pop, () => {
        pose(c, -6, -1, 0.83 * (1 - lift) - 0.09 * pop, () => {
          shape(
            c,
            "#dc794c",
            [-8, 5],
            [-8, -6, -2, -10, 0, -19],
            [1, -29, 14, -29, 10, -13],
            [8, 1],
          );
          shape(
            c,
            "#ffbf7a",
            [-7, 5],
            [-7, -5, -1, -10, 1, -19],
            [3, -28, 12, -27, 8, -12],
            [7, 2],
          );
          line(c, "#ffde9f", 2.6, [5, -21], [3, -15]);
        });
        box(c, "#dc794c", -18, -5, 33, 26, 8);
        box(c, "#ffbf7a", -18, -5, 31, 23, 7);
        line(c, "#e37d53", 2.2, [-9, 0], [-3, 0, -3, 8]);
        for (let i = 0; i < 4; i++) {
          box(c, "#b95445", -1, -9 + 7.3 * i, 26 - i * 2, 9.5, 5);
          box(c, "#ffd18d", 0, -9 + 7.3 * i, 24 - i * 2, 7.5, 4);
        }
        box(c, "#2875bd", -30, -6, 14, 27, 4);
        line(c, sky, 2.7, [-26, -2], [-26, 9]);
        oval(c, cream, -22, 15, 2.7);
      });
      for (const s of both)
        shine(c, s * 34, -13, 9 * beat(t, 0.45 + s * 0.05), sun);
    },
    function meritBadge({ c, t }) {
      const rise = ease(t, 0.07, 0.35);
      pose(c, 0, -5, -0.55 * (1 - rise) + 0.12 * sin(t * 10), () => {
        for (const s of both)
          shape(
            c,
            coral,
            [0, 8],
            [s * 13, 7],
            [s * 19, 30],
            [s * 10, 25],
            [s * 5, 31],
          );
        for (let i = 0; i < 10; i++)
          oval(c, sun, 16 * cos((i * tau) / 10), 16 * sin((i * tau) / 10), 6);
        oval(c, "#1cab8a", 0, 0, 17);
        const check = ease(t, 0.28, 0.49);
        line(c, cream, 6, [-10, 0], [-3, 7], [-3 + 15 * check, 7 - 15 * check]);
        shine(c, 17, -9, 8 * beat(t, 0.61));
      });
    },
    function goodDeed({ c, t, fran }) {
      const nod = beat(t, 0.32, 0.14) + beat(t, 0.63, 0.14);
      fran(0, 6 + 3 * nod, 0.91, 0.09 * nod, "wink");
      pose(c, 3 * sin(11 * t), -21 + 3 * nod, 0.13 * cos(t * 9), () => {
        oval(c, sun, 0, 0, 20, 5);
        oval(c, "#745441", 0, 0, 14, 2.3);
        shine(c, -18, -1, 5 + 3 * beat(t));
      });
    },
  ),
  prop(
    "bad",
    coral,
    2110,
    "malo|mala|malos|malas|mal|maldad|peor|peores",
    "dolent|dolenta|dolents|dolentes|malament|maldat|pitjor|pitjors",
    "bad|badly|awful|terrible|worse|worst",
    "悪い|わるい|悪く|わるく|悪かった|わるかった|最悪|さいあく",
    function spoiledFruit({ c, t }) {
      const peek = ease(t, 0.16, 0.46) - 0.9 * ease(t, 0.69, 0.91);
      line(c, "#ad7657", 5, [-4, -8], [0, -22]);
      leaf(c, -1, -18, 1.03, 0.69);
      for (const s of both)
        oval(c, s < 0 ? "#eb5150" : "#ce4359", -4 + s * 9, 6, 17, 20, s * 0.25);
      oval(c, "#ffb88f", -20, -3, 3, 6, 0.65);
      oval(c, "#69284c", 9, 2, 8, 6);
      pose(c, 10, 2, 0, () => {
        c.scale(1, peek);
        line(c, "#a7d65a", 10, [0, 0], [8, -16, 18, -4, 18, -18]);
        oval(c, "#d3f569", 18, -18, 9, 8);
        for (const s of both) eye(c, 18 + s * 4, -19, 2);
        grin(c, 18, -15, 2);
      });
    },
    function poison({ c, t }) {
      pose(c, 0, 0, 0.16 * sin(14 * t), () => {
        box(c, "#af85cc", -10, -19, 20, 20);
        box(c, "#eb9d61", -8, -26, 16, 10);
        box(c, "#e9c9ff", -13, -19, 26, 6);
        box(c, "#9a68b7", -22, -8, 44, 33, 11);
        const y = 3 * sin(t * 14);
        shape(
          c,
          "#71d85d",
          [-19, 3 + y],
          [0, -4, 19, 3 - y],
          [20, 22, 13, 22],
          [-14, 22],
          [-20, 21, -19, 3 + y],
        );
        oval(c, cream, 0, 6, 13, 10);
        box(c, cream, -7, 9, 14, 9);
        for (const s of both) oval(c, ink, s * 5.4, 6, 3.5, 4.1, s * 0.38);
        line(c, ink, 2, [0, 16], [0, 18]);
      });
      for (let i = 0; i < 3; i++) {
        const p = (t * 2 + i / 3) % 1;
        oval(c, mint, 26 + 6 * cos(p * 4), 4 - 29 * p, 4 * sin(PI * p));
      }
    },
    function failedTest({ c, t, fran }) {
      const fail = ease(t, 0.13, 0.38),
        shake = beat(t, 0.45, 0.18) * sin(43 * t);
      line(c, "#ffbc8a", 5, [-16, 15], [-7, 21], [2, 12]);
      fran(
        -24 + shake,
        2 + 3 * fail,
        1.05,
        0.11 + 0.17 * fail,
        t < 0.23 ? "smile" : "sad",
      );
      pose(c, 20 + 2 * shake, 2, 0.14 + 0.1 * shake, () => {
        box(c, "#d5a577", -17, -24, 36, 48, 3);
        box(c, cream, -18, -26, 36, 48, 3);
        for (let i = 0; i < 5; i++)
          line(
            c,
            "#b7a59a",
            2.5,
            [-11, -18 + i * 7],
            [11 - (i % 2) * 7, -18 + i * 7],
          );
        for (const s of both) {
          const p = ease(t, 0.13 + 0.065 * s, 0.33 + 0.065 * s);
          if (p > 0)
            line(
              c,
              "#e03950",
              5.5,
              [-11 * s, -14],
              [(22 * p - 11) * s, -14 + 27 * p],
            );
        }
        oval(c, "#fabe8d", -16, 12, 5, 6);
      });
      const tear = ease(t, 0.36, 0.82);
      oval(c, sky, -33, 6 + 19 * tear, 3 * sin(PI * tear), 5 * sin(PI * tear));
    },
  ),
  prop(
    "big",
    "#b5bbff",
    2250,
    "grande|grandes|gran|enorme|enormes|gigante|gigantes|inmenso|inmensa",
    "gran|grans|enorme|enormes|gegant|gegants|immens|immensa",
    "big|bigger|biggest|huge|giant|enormous",
    "大きい|おおきい|大きな|おおきな|大きく|おおきく|巨大|きょだい",
    function elephant({ c, t }) {
      const s = 0.47 + 0.53 * ease(t) - 0.04 * beat(t, 0.64, 0.13);
      pose(c, 0, 20 * (1 - s), 0, () => {
        c.scale(s, s);
        for (const a of both) {
          const flap = cos(t * 16);
          oval(c, "#9088d3", a * 26, -3, 18 + 3 * flap, 21, a * 0.34);
          oval(c, "#ed9fbf", a * 28, -3, 10 + 2 * flap, 14, a * 0.34);
        }
        oval(c, "#b7b1ec", 0, -5, 24, 21);
        for (const a of both) {
          eye(c, 11 * a, -4, 3.6);
          shape(c, cream, [a * 7, 5], [a * 17, 6], [a * 16, 17, a * 9, 21]);
        }
        line(c, "#a199dc", 11, [0, 4], [0, 24, 4, 29, 15 + 7 * sin(t * 9), 16]);
        for (let i = 0; i < 3; i++)
          line(c, "#7066b2", 1.8, [-4, i * 5 + 4], [3, i * 5 + 4]);
      });
    },
    function mushroom({ c, t }) {
      const grow = ease(t, 0.1, 0.5),
        top = 9 - 21 * grow;
      oval(c, "#377b67", 0, 23, 39, 4);
      box(c, cream, -12, top, 24, 24 - top, 9);
      pose(c, 0, top, 0.07 * sin(11 * t), () => {
        c.scale(0.37 + 0.63 * grow, 0.65 + 0.35 * grow);
        shape(
          c,
          coral,
          [-34, 9],
          [-31, -20, 27, -30, 34, 8],
          [27, 18, -27, 17, -34, 9],
        );
        for (const a of both) oval(c, cream, a * 19, 1, 5, 6, a * 0.61);
        oval(c, cream, -3, -6, 8, 6);
        oval(c, "#cd4949", 0, 10, 33, 5);
      });
      for (const a of both) eye(c, a * 5, 17, 2);
      leaf(c, 24, 21, 0.76, 0.55);
    },
  ),
  prop(
    "small",
    pink,
    2280,
    "pequeño|pequeña|pequeños|pequeñas|pequeñito|pequeñita|diminuto|diminuta",
    "petit|petita|petits|petites|petitó|petitona|menut|menuda",
    "small|smaller|smallest|tiny|little|miniature",
    "小さい|ちいさい|小さな|ちいさな|ちっちゃい|小さく|ちいさく",
    function mouse({ c, t }) {
      const sneak = ease(t, 0.04, 0.46) - 0.39 * ease(t, 0.65, 0.93);
      const nibble = beat(t, 0.49, 0.09) + beat(t, 0.63, 0.09);
      const bite = ease(t, 0.43, 0.52) + 0.65 * ease(t, 0.6, 0.7);
      const edge = 3.9 * bite;
      shape(
        c,
        sun,
        [0, -7],
        [26, -22],
        [40, -10],
        [40, 17],
        [0, 20],
        [0, 17],
        [edge, 15, edge, 10],
        [edge, 6, 0, 4],
      );
      shape(
        c,
        "#ee853e",
        [0, -6],
        [40, -10],
        [40, 17],
        [0, 20],
        [0, 17],
        [edge, 15, edge, 10],
        [edge, 6, 0, 4],
      );
      for (const [x, y] of [
        [11, 3],
        [30, 10],
        [21, -13],
      ])
        oval(c, "#a85130", x, y, 4);
      pose(
        c,
        -31 + 20 * sneak + 2 * nibble,
        10 + 1.3 * nibble,
        -0.14 * nibble,
        () => {
          line(
            c,
            pink,
            2.4,
            [-7, 1],
            [-25, 12, -24, -6 - 3 * sin(17 * t), -17, -6],
          );
          for (const s of both) oval(c, pink, 5 * s, 7, 3, 2);
          oval(c, "#c7bee7", 0, 0, 12, 8);
          oval(c, "#9489bd", 2, -6, 7);
          oval(c, pink, 2, -6, 4);
          eye(c, 8, 0, 1.9);
          oval(c, coral, 13, 2, 2);
        },
      );
      for (const s of both) {
        const q = ease(t, 0.49 + 0.06 * s, 0.8 + 0.07 * s);
        oval(
          c,
          sun,
          -3 - 8 * q,
          11 + 10 * q - 5 * sin(PI * q),
          2.2 * sin(PI * q),
        );
      }
    },
    function tinyChick({ c, t }) {
      const crack = ease(t, 0.09, 0.34),
        hop = beat(t, 0.39, 0.19);
      const step = ease(t, 0.48, 0.83),
        nod = beat(t, 0.59, 0.29);
      oval(c, "#5d6852", 2, 24, 48, 3);
      for (const x of [10, 23]) {
        line(c, "#ee9540", 3.6, [x, 12], [x, 23], [x - 6, 23]);
        line(c, "#ee9540", 2.4, [x, 22], [x - 3, 25]);
      }
      pose(c, 16, 2, 0, () => {
        for (const a of [0.4, 0.78, 1.18]) oval(c, cream, 21, -7, 5.5, 15, a);
        oval(c, "#ffe6bb", 2, 2, 22, 16);
        oval(c, cream, 0, -1, 23, 15);
        oval(c, "#efb579", 5, 2, 12, 7, -0.22);
        oval(c, "#ffcf90", 6, 0, 12, 6, -0.22);
        pose(c, -12, -11, 0.42 * nod, () => {
          for (let i = -1; i <= 1; i++)
            oval(c, coral, i * 5, -13 + Math.abs(i), 4, 6);
          oval(c, coral, -10, 8, 4, 6);
          oval(c, cream, 0, 1, 13);
          shape(c, "#ff9329", [-11, -1], [-21, 3], [-10, 6]);
          eye(c, -5, -1, 2.9);
          oval(c, pink, -6, 5, 3.6, 1.8);
        });
      });
      pose(
        c,
        -34 + 12 * step,
        22 - 6 * crack - 7 * hop - 2 * Math.abs(sin(step * PI * 2)),
        0,
        () => {
          c.scale(crack, crack);
          for (const s of both) line(c, "#f38630", 2, [s * 3, 3], [s * 3, 7]);
          oval(c, sun, 0, 0, 7, 6);
          oval(c, sun, 2, -5, 6);
          oval(c, "#f39433", -3, 0, 3.5, 2.4);
          shape(c, "#ff9340", [7, -6], [12, -4], [7, -2]);
          eye(c, 4, -6, 1.7);
        },
      );
      for (const s of both)
        pose(c, -34 + s * 10 * crack, 23, s * 0.47 * crack, () => {
          c.scale(s, 1);
          shape(
            c,
            cream,
            [0, 0],
            [-2, -4],
            [2, -7],
            [0, -11],
            [0, -17 + 12 * crack],
            [10, -17 + 11 * crack, 11, -1, 0, 0],
          );
        });
    },
  ),
  prop(
    "high",
    sky,
    2250,
    "alto|alta|altos|altas|altura|en lo alto",
    "alt|alta|alts|altes|alçada|ben amunt",
    "high|higher|highest|tall|taller|tallest|up high",
    "高い|たかい|高く|たかく|高み|たかみ",
    function kite({ c, t }) {
      const lift = ease(t, 0.04, 0.46),
        x = 13 + 11 * sin(7 * t),
        y = 4 - 12 * lift;
      line(c, cream, 2, [-45, 26], [x - 24, 29, x, y]);
      pose(c, x, y, 0.32 * sin(8 * t), () => {
        line(
          c,
          "#ff9c6e",
          2,
          [0, 15],
          [0, 24, 13, 19, 15 + 7 * sin(t * 16), 23],
        );
        shape(c, sun, [0, -18], [19, -3], [0, 19], [-19, -3]);
        shape(c, coral, [0, -18], [0, -3], [-19, -3]);
        shape(c, "#50c9ce", [0, -3], [19, -3], [0, 19]);
        line(c, cream, 2, [0, -18], [0, 18]);
        line(c, cream, 2, [-18, -3], [18, -3]);
      });
      oval(c, sky, -25, 12 * lift - 10, 14, 4);
      oval(c, sky, -22, 12 * lift - 13, 7, 6);
    },
    function giraffe({ c, t }) {
      const reach = ease(t, 0.09, 0.43) - 0.46 * ease(t, 0.73, 0.96);
      const y = 8 - 18 * reach,
        chew = beat(t, 0.52, 0.09) + beat(t, 0.7, 0.1);
      line(c, "#9a6643", 4, [43, -21], [31, -16, 22, -5 + 3 * chew]);
      leaf(c, 31, -12, 0.95, 0.76);
      leaf(c, 35, -17, -0.42, 0.5);
      line(c, sun, 16, [-8, 18], [-8, 11, -8 + 9 * reach, y]);
      for (let j = 0; j < 3; j++)
        oval(
          c,
          "#b66836",
          -11 + (j % 2) * 7 + reach * j * j * 1.2,
          21 - j * 9,
          3.6,
          2.8,
        );
      pose(c, -8 + 9 * reach, y, 0.08 + 0.11 * reach, () => {
        for (const s of both) {
          line(c, sun, 4, [s * 6, -4], [s * 7, -13]);
          oval(c, "#b8643f", s * 7, -13, 3);
          oval(c, sun, s * 14, -7, 8, 4, -s * 0.54);
        }
        oval(c, sun, 0, 0, 15, 12);
        oval(c, "#ffac68", 4, 9 + 2 * chew, 14, 8);
        for (const s of both) {
          eye(c, s * 6, -2);
          oval(c, ink, s * 5 + 4, 8, 1.6);
        }
        line(c, "#97452d", 1.8, [6, 12], [10, 15 + chew, 15, 12]);
      });
      const pluck = ease(t, 0.45, 0.56),
        eaten = ease(t, 0.56, 0.79);
      leaf(
        c,
        22 - 12 * pluck,
        -6 + 7 * pluck + 2 * chew,
        -2.52 + 3.55 * pluck,
        0.91 * (1 - eaten),
      );
    },
    function skyscraper({ c, t }) {
      const rise = ease(t, 0.02, 0.56),
        y = 7 - 26 * rise;
      oval(c, "#526b8a", 0, 26, 47, 3);
      for (const s of both) {
        box(c, "#806696", s * 23 - 8, 10, 16, 16, 1);
        box(c, "#403f70", s * 37 - 7, 17, 14, 9, 1);
        for (const q of both) box(c, sun, s * 23 + q * 4 - 1.5, 14, 3, 5, 1);
      }
      box(c, "#4471ac", -13, y + 5, 26, 21 - y, 1);
      box(c, sky, -13, y + 5, 16, 21 - y, 1);
      box(c, "#b6f5ff", -9, y, 18, 7, 1);
      box(c, "#defcff", -5, y - 5, 10, 6, 1);
      line(c, cream, 2.2, [0, y - 11], [0, y - 4]);
      oval(c, coral, 0, y - 10, 2 + beat(t, 0.59, 0.14));
      for (let j = y + 10; j < 24; j += 7)
        for (let i = -1; i <= 1; i++)
          box(c, i === 1 ? sun : "#33588a", i * 7 - 2, j, 4, 4, 1);
      for (const s of both) {
        const x = s * (27 - 16 * rise + 7 * t),
          h = s === 1 ? 7 : 0;
        oval(c, cream, x, h, 16, 4);
        oval(c, cream, x - 3, h - 3, 7, 6);
        oval(c, cream, x + 5, h - 2, 5, 5);
      }
    },
  ),
  prop(
    "low",
    "#9683ea",
    2020,
    "muy bajo|muy baja|tan bajo|tan baja|baja altura|por lo bajo|bajito|bajita",
    "baix|baixa|baixos|baixes|baixet|baixeta|ben avall",
    "low|lower|lowest|down low",
    "低い|ひくい|低く|ひくく|低め|ひくめ",
    function limbo({ c, t, fran }) {
      const duck = beat(t, 0.5, 0.44),
        travel = ease(t, 0.02, 0.98);
      const x = -25 + 49 * travel,
        y = -4 + 9 * duck,
        a = -0.94 * duck;
      const hip = x - 10 * sin(a),
        feet = sin(22 * t);
      for (const s of both) box(c, "#ff9a60", s * 39 - 3, -17, 6, 42);
      for (const s of both) {
        const foot = hip + 6 * s + 3 * feet * s;
        line(c, "#728fca", 4.8, [hip, 13], [hip + 4 + 4 * s, 17], [foot, 23]);
        line(c, sun, 3.2, [foot - 1, 24], [foot + 4, 24]);
        line(
          c,
          "#ffc598",
          3.9,
          [hip + 4 * s, 11],
          [hip + 10 * s, 11 - 3 * duck],
          [hip + 13 * s, 8 - 7 * duck],
        );
      }
      fran(x, y, 0.64 - 0.035 * duck, a, "think");
      const bar = -24 + 9 * duck;
      box(c, sun, -49, bar, 98, 6);
      for (let i = -4; i < 5; i++)
        line(c, coral, 4, [i * 11 + 2, bar + 2], [i * 11 - 1, bar + 5]);
    },
    function lowPass({ c, t }) {
      const x = -26 + 52 * t,
        y = -14.1 + 0.78 * sin(8 * t - 1),
        pitch = 0.021 * cos(9 * t);
      oval(c, "#287959", 0, 26, 55, 3.4);
      for (let i = -2; i <= 2; i++) {
        const base = i * 21,
          bend = beat(x, base + 10, 19);
        const fx = base - 8 * bend,
          fy = 13 + 2 * (i % 2) ** 2 + 2.4 * bend;
        line(c, "#48bd76", 3.2, [base, 26], [base, 20, fx, fy]);
        oval(c, "#88e363", base - 5, 22.5, 5.6, 2.5, 0.41);
        oval(c, mint, base + 4, 21, 4.3, 2.2, -0.45);
        pose(c, fx, fy, -0.64 * bend, () => {
          for (let j = 0; j < 8; j++) {
            const a = (j * PI) / 4;
            oval(
              c,
              j % 2 ? sun : "#ffa540",
              5.3 * cos(a),
              5.3 * sin(a),
              3.1,
              2.1,
              a,
            );
          }
          oval(c, "#833d2b", 0, 0, 4.4);
          oval(c, "#c27236", -1, -1, 2);
        });
      }
      pose(c, x, y, pitch, () => {
        for (const s of both) {
          line(c, "#d2dded", 2.6, [1, 3], [4 + s * 7, 10]);
          oval(c, "#9fb3d0", 4 + s * 7, 11, 4.4);
          oval(c, ink, 4 + s * 7, 11, 3.5);
          oval(c, cream, 4 + s * 7, 11, 1.6);
        }
        oval(c, "#358fc1", 3, -6, 10, 8);
        oval(c, sky, 3, -7, 9, 6.5);
        line(c, cream, 2.3, [-2, -10], [2, -12]);
        shape(
          c,
          coral,
          [-25, 2],
          [-30, -13],
          [-22, -13],
          [-16, -5],
          [16, -7],
          [22, 8, 7, 8],
        );
        line(c, "#cc455d", 2.3, [-20, 2], [10, 7, 16, 5]);
        box(c, sun, 15, -7, 7, 14);
        oval(c, "#d9fcff", 24, 0, 2.5, 5 + 8 * Math.abs(sin(40 * t)));
        oval(c, sun, 24, 0, 3);
        shape(c, sun, [10, -2], [-5, -2], [-20, 8], [-9, 8]);
        line(c, cream, 2, [-27, -9], [-21, -9]);
      });
    },
  ),
  prop(
    "long",
    "#ff995e",
    2150,
    "largo|larga|largos|largas|larguísimo|larguísima",
    "llarg|llarga|llargs|llargues|llarguíssim|llarguíssima",
    "long|longer|longest|lengthy",
    "長い|ながい|長く|ながく|長かった|ながかった",
    function dachshund({ c, t }) {
      const x = 9 + 20 * ease(t, 0.06, 0.52) - 12 * ease(t, 0.71, 0.95);
      for (const s of both)
        for (const d of both)
          line(
            c,
            "#b76646",
            5,
            [s * x + d * 4, 7],
            [s * x + d * 5 + 5 * sin(24 * t + s * d), 17],
          );
      line(
        c,
        "#df874a",
        6,
        [-x, 3],
        [-x - 15, 3, -x - 13 + 5 * cos(t * 23), -11],
      );
      box(c, "#e48c4f", -x - 7, -6, 2 * x + 14, 17, 9);
      box(c, mint, x - 6, -7, 11, 6);
      oval(c, "#f4984c", x + 4, -11, 11, 10);
      oval(c, "#ffb86b", x + 14, -8, 10, 6);
      oval(c, ink, x + 22, -10, 3.6);
      oval(c, "#924552", x - 5, -8, 6, 12, 0.29 * sin(t * 19));
      eye(c, x + 7, -14, 2.3);
    },
    function tapeMeasure({ c, t }) {
      const x = -11 + 56 * (ease(t, 0.05, 0.52) - ease(t, 0.72, 0.92));
      box(c, sun, -20, 0, x + 20, 14);
      for (let i = x - 4; i > -20; i -= 7) line(c, ink, 2, [i, 1], [i, 6]);
      box(c, cream, x, -4, 5, 19);
      box(c, "#cb4747", -47, -19, 38, 38, 11);
      box(c, coral, -46, -19, 36, 34, 11);
      oval(c, ink, -28, -2, 11);
      oval(c, sun, -28, -2, 7);
      line(
        c,
        cream,
        3,
        [-28, -2],
        [-28 + 7 * cos(0.1 * x), -2 + 7 * sin(0.1 * x)],
      );
    },
  ),
  prop(
    "short",
    "#e3a3ec",
    1850,
    "corto|corta|cortos|cortas|breve|breves|fugaz|fugaces",
    "curt|curta|curts|curtes|breu|breus|fugaç|fugaços|fugaces",
    "short|shorter|shortest|brief|fleeting",
    "短い|みじかい|短く|みじかく|短かった|みじかかった",
    function pencilStub({ c, t }) {
      const len = 50 - 31 * ease(t, 0.1, 0.48),
        x = 12 * sin(9 * t);
      pose(c, x - len * 0.3, 4, -0.46, () => {
        box(c, sun, -len / 2, -8, len, 16);
        box(c, "#ee8943", -len / 2, 3, len, 5);
        box(c, pink, -len / 2 - 10, -8, 12, 16);
        box(c, cream, -len / 2 - 3, -9, 5, 18);
        shape(c, "#ffdcaa", [len / 2, -8], [len / 2 + 17, 0], [len / 2, 8]);
        oval(c, "#938bad", len / 2 + 15, 0, 3);
      });
      for (let i = 0; i < 3; i++) {
        const p = (t + i / 3) % 1;
        oval(
          c,
          "#faba84",
          26 + 16 * p,
          4 - 25 * sin(PI * p),
          6 * sin(p * PI),
          2,
          p * 6,
        );
      }
    },
    function snip({ c, t }) {
      const cut = ease(t, 0.32, 0.49),
        p = ease(t, 0.47, 0.89);
      box(c, "#dc4288", -44, -6, 44, 13);
      pose(c, 20 + 9 * p, 16 * p, 0.21 * p, () =>
        box(c, "#ffa1bd", -20, -6, 40, 13),
      );
      for (const s of both) {
        pose(c, 0, 3, s * (0.56 - 0.35 * cut + 0.29 * p), () => {
          shape(c, s < 0 ? cream : sky, [-3, 6], [0, -30], [4, -12], [3, 6]);
          line(c, "#50bec7", 3.6, [0, 1], [s * 4, 11]);
          oval(c, "#50bec7", s * 4, 15, 6.7, 9);
          oval(c, ink, s * 4, 15, 3, 5.6);
        });
      }
      oval(c, sun, 0, 2, 4);
    },
  ),
  prop(
    "fast",
    "#ff8748",
    1770,
    "rápido|rápida|rápidos|rápidas|deprisa|de prisa|veloz|veloces",
    "ràpid|ràpida|ràpids|ràpides|de pressa|veloç|veloços|veloces",
    "fast|faster|fastest|quick|quickly|speedy",
    "速い|はやい|速く|速さ|はやさ|素早く|すばやく",
    function racer({ c, t }) {
      const x = -13 + 29 * t * t;
      pose(c, x, 2 + 1.4 * sin(41 * t), 0, () => {
        for (let i = 0; i < 3; i++)
          line(
            c,
            i === 1 ? sun : cream,
            2,
            [-30, i * 7 - 9],
            [-38 - 4 * sin(t * 15 + i), i * 7 - 9],
          );
        box(c, coral, -28, -16, 9, 20);
        box(c, sun, -35, -17, 19, 5);
        oval(c, sky, 0, -7, 11, 10);
        shape(
          c,
          coral,
          [-32, 8],
          [-29, -9],
          [-5, -10],
          [11, -4],
          [33, 0],
          [36, 9],
        );
        line(c, cream, 3, [-6, 1], [13, 2]);
        for (const s of both) {
          oval(c, ink, s * 21, 9, 11);
          oval(c, "#bbb1c7", s * 21, 9, 6);
          oval(c, ink, s * 21 + 3 * sin(30 * t), 9 + 3 * cos(30 * t), 2);
        }
      });
    },
    function speedometer({ c, t }) {
      const shift = beat(t, 0.46, 0.14),
        thrust = beat(t, 0.34, 0.23) + beat(t, 0.73, 0.26);
      const speed =
        0.07 +
        0.68 * ease(t, 0.07, 0.36) -
        0.29 * shift +
        0.23 * ease(t, 0.51, 0.75) -
        0.34 * ease(t, 0.8, 0.97);
      const needle = PI * speed + 0.022 * sin(51 * t);
      for (let i = 0; i < 3; i++) {
        const phase = (t * (3 + i * 0.5) + i * 0.37) % 1,
          x = -16 - 33 * phase;
        line(
          c,
          i === 1 ? sun : sky,
          2.5,
          [x, -9 + 10 * i],
          [x + 6 + 12 * thrust, -9 + 10 * i],
        );
      }
      pose(
        c,
        -7 + 17 * speed,
        -1 - 3 * thrust,
        0.19 - 0.29 * speed + 0.1 * shift,
        () => {
          oval(c, "#6c9dc3", 0, 3, 29, 24);
          oval(c, "#24375f", 0, 3, 26, 21);
          for (let i = 0; i < 11; i++) {
            const a = PI + (i * PI) / 10,
              lit = speed * 10 + 0.35 > i;
            line(
              c,
              lit ? (i > 7 ? coral : sun) : "#6175a1",
              3.6,
              [16 * cos(a), 6 + 16 * sin(a)],
              [22 * cos(a), 6 + 22 * sin(a)],
            );
          }
          line(
            c,
            "#ff5144",
            4.7,
            [0, 6],
            [-20 * cos(needle), 6 - 20 * sin(needle)],
          );
          oval(c, cream, 0, 6, 4.5);
          line(c, "#536583", 3.7, [-10, 15], [10, 15]);
          line(
            c,
            speed > 0.8 ? coral : mint,
            3.7,
            [-10, 15],
            [-10 + 20 * speed, 15],
          );
        },
      );
    },
  ),
  prop(
    "slow",
    "#85d78e",
    2540,
    "lento|lenta|lentos|lentas|despacio|despacito|lentamente",
    "lent|lenta|lents|lentes|a poc a poc|lentament",
    "slow|slowly|slower|slowest",
    "遅い|おそい|遅く|おそく|ゆっくり|のろのろ",
    function snail({ c, t }) {
      const x = -16 + 26 * t,
        f = sin(t * 11);
      pose(c, x, 0, 0, () => {
        const head = 21 + 4 * f;
        line(c, mint, 10, [-24, 14], [head, 18, head, 10], [head, 0]);
        for (const s of both) {
          line(c, mint, 3, [head, 1], [head + s * 5, -11 + s * f * 2]);
          oval(c, cream, head + s * 5, -11 + s * f * 2, 4);
          eye(c, head + s * 5, -11 + s * f * 2, 2);
        }
        oval(c, "#d06359", -5, -3, 19);
        oval(c, "#ffa755", -5, -4, 16);
        const spiral = [];
        for (let i = 0; i < 28; i++)
          spiral.push([
            -5 + 0.5 * i * cos(i * 0.38 + f * 0.22),
            -4 + 0.5 * i * sin(i * 0.38 + f * 0.22),
          ]);
        line(c, "#a74b58", 3, ...spiral);
      });
    },
    function sloth({ c, t }) {
      const reach = ease(t, 0, 0.96);
      line(c, "#995b42", 8, [-48, -14], [6, -10, 46, -19]);
      line(c, "#db9156", 2, [-45, -16], [4, -13, 45, -21]);
      leaf(c, -35, -14, -1.0, 0.87);
      leaf(c, 41, -18, -2.99, 0.77);
      pose(c, -7 + 5 * reach, 1, 0.08 * cos(PI * t), () => {
        oval(c, "#ad6448", -6, 6, 23, 15);
        oval(c, "#df9966", -7, 11, 18, 10);
        for (const x of [-19, 7]) {
          line(c, "#c77f56", 10, [x, 8], [x - 7, -12], [x + 1, -19]);
          for (const offset of [-2, 2])
            line(c, cream, 2.3, [x + offset, -20], [x + offset + 3, -15]);
        }
        const px = 32 + 11 * reach,
          py = 22 - 23 * reach;
        line(c, "#ad6448", 8, [8, 7], [24, 26, px, py]);
        for (const d of [-1, 1])
          line(c, cream, 2.2, [px + 2 * d, py], [px + 4 * d, py - 4]);
        pose(c, 12, 3 + 2 * reach, -0.15 + 0.27 * reach, () => {
          oval(c, "#b76f4c", 0, 0, 18, 16);
          oval(c, "#ffe0aa", 0, 1, 15, 13);
          for (const s of both) {
            oval(c, "#925044", 8 * s, 0, 7, 4.5, 0.46 * s);
            line(c, ink, 2.2, [5 * s, -1], [7 * s, 1 + 1.5 * reach, 10 * s, 0]);
          }
          oval(c, ink, 0, 3, 3.4, 2.4);
          grin(c, 0, 6);
        });
      });
    },
  ),
  prop(
    "new",
    "#a7ffdb",
    2150,
    "nuevo|nueva|nuevos|nuevas|estrenar",
    "nou|nova|nous|noves|estrenar",
    "new|newer|newest|brand new|brand-new|fresh",
    "新しい|あたらしい|新しく|あたらしく|新品|しんぴん",
    function boxFresh({ c, t }) {
      const open = ease(t, 0.08, 0.43);
      const bounce = beat(t, 0.46, 0.17);
      shape(c, "#ba524a", [-31, 6], [31, 6], [25, -2], [-25, -2]);
      pose(c, -18 * open, 5 - 10 * open, -0.64 * open, () => {
        box(c, coral, -30, -10, 60, 10);
        box(c, pink, -29, -10, 58, 3);
      });
      pose(c, 5 * open, 6 - 15 * open - 4 * bounce, -0.16 * open, () => {
        shape(
          c,
          mint,
          [-19, 6],
          [-18, -11],
          [-5, -10],
          [3, 0],
          [17, 1, 21, 7],
          [21, 10],
          [-19, 10],
        );
        box(c, cream, -21, 6, 43, 5);
        for (let i = 0; i < 3; i++)
          line(
            c,
            "#28758b",
            2.5,
            [-10 + 4 * i, -4 + 3 * i],
            [-4 + 4 * i, -7 + 3 * i],
          );
      });
      box(c, "#e96938", -31, 6, 62, 18);
      box(c, sun, -29, 7, 58, 5);
      shine(c, 26, -15, 10 * beat(t, 0.56));
    },
    function unread({ c, t, glass }) {
      const pop = ease(t, 0.18, 0.45) + 0.17 * beat(t, 0.43, 0.1);
      pose(c, 0, 0, 0.11 * beat(t, 0.32, 0.21) * sin(t * 22), () => {
        glass(0, 0, 64, 39, 7, "#287cca");
        line(c, cream, 4, [-28, -13], [0, 5], [28, -13]);
        line(c, sky, 3, [-27, 15], [-10, 0]);
        line(c, sky, 3, [27, 15], [10, 0]);
        oval(c, coral, 30, -15, 11 * pop);
        shine(c, 30, -15, 7 * pop);
      });
    },
    function freshPaint({ c, t }) {
      const x = -31 + 65 * ease(t, 0.04, 0.75);
      box(c, "#855d63", -42, -16, 84, 27, 6);
      for (let i = 0; i < 3; i++) {
        const a = -25 + i * 25;
        line(c, "#503c53", 3, [a, -13], [a - 4, -7], [a + 1, -5], [a - 2, 4]);
        oval(c, "#bd8469", a + 7, 3, 5, 3);
        oval(c, "#bd8469", a + 10, -1, 2);
      }
      box(c, mint, -40, -14, x + 41, 23, 4);
      box(c, mint, -21, 7, 7, 12 * ease(t, 0.28, 0.72));
      pose(c, x, 0, 0, () => {
        line(c, cream, 3, [0, -9], [11, -9], [11, 12], [0, 14], [0, 24]);
        box(c, coral, -4, 16, 8, 13);
        box(c, "#38b0a0", -7, -17, 14, 27, 4);
        box(c, "#b6fbce", -5, -17, 6, 26);
      });
      shine(c, -29, -7, 9 * beat(t, 0.44));
      shine(c, 2, 0, 7 * beat(t, 0.6));
      shine(c, 20, -8, 8 * beat(t, 0.76));
    },
  ),
  prop(
    "old",
    "#efb278",
    2420,
    "viejo|vieja|viejos|viejas|antiguo|antigua|antiguos|antiguas",
    "vell|vella|vells|velles|antic|antiga|antics|antigues",
    "old|older|oldest|ancient|vintage",
    "古い|ふるい|古く|ふるく|昔の|むかしの",
    function gramophone({ c, t }) {
      box(c, "#aa5c47", -24, 8, 48, 17);
      box(c, "#eeb75e", -27, 6, 54, 5);
      oval(c, ink, -4, 4, 17, 4);
      oval(c, cream, -4 + 12 * cos(16 * t), 4 + 2 * sin(16 * t), 3, 1.8);
      line(c, sun, 5, [18, 6], [27, -11, 8, -11]);
      pose(c, 9, -10, 0.12 * sin(18 * t), () => {
        shape(
          c,
          sun,
          [5, -4],
          [-10, -3, -17, -12, -28, -15],
          [-33, 7],
          [-7, 3, 2, 2],
        );
        oval(c, "#ed904c", -30, -4, 10, 15, 0.43);
        oval(c, "#874445", -31, -4, 6, 11, 0.43);
        for (let i = 0; i < 2; i++)
          oval(c, sun, -45 - i * 5, 1 - i * 6, 1.5, 3 + 2 * sin(t * 21 + i));
      });
      box(c, sun, -8, 15, 16, 4);
    },
    function parchment({ c, t }) {
      const w = 10 + 20 * (ease(t, 0.05, 0.42) - 0.57 * ease(t, 0.7, 0.99));
      box(c, "#ffd999", -w, -18, 2 * w, 36);
      for (const s of both) {
        box(c, "#dc8749", s * w - 6, -24, 12, 48, 5);
        box(c, "#ffe4a9", s * w - 4, -22, 5, 43);
        oval(c, "#804635", s * w, 20, 4, 3);
      }
      for (let i = 0; i < 4; i++)
        line(
          c,
          "#bd784e",
          2,
          [-w * 0.62, -10 + i * 6],
          [w * (i % 2 ? 0.33 : 0.57), -12 + i * 6],
        );
      oval(c, "#bd3d43", w * 0.45, 9, 7);
      oval(c, "#f46b53", w * 0.45, 8, 5);
    },
  ),
  prop(
    "beautiful",
    "#ffacdc",
    2410,
    "hermosa|hermoso|bella|bello|bonita|bonito|bonitas|bonitos|preciosa|precioso|belleza",
    "bonic|bonica|bonics|boniques|bellesa|bell|bella|preciosa|preciós",
    "beautiful|beauty|pretty|lovely|gorgeous|stunning",
    "美しい|うつくしい|綺麗|きれい|美しく|うつくしく|美しさ|うつくしさ",
    function glassSwan({ c, t }) {
      const glide = ease(t, 0.05, 0.95);
      pose(c, -19 + 37 * glide, 3 + sin(12 * t), 0, () => {
        shape(
          c,
          "#85c8f6",
          [-32, -3],
          [-9, 0],
          [16, 0],
          [21, 7],
          [6, 19],
          [-19, 16],
        );
        shape(c, "#a3f3ff", [-19, 16], [-2, 2], [6, 19]);
        line(c, "#a3dbff", 7, [12, 7], [31, 0, 5, -24, 22, -24]);
        oval(c, cream, 22, -23, 6, 5);
        eye(c, 24, -24, 1.6);
        shape(c, sun, [26, -24], [35, -20], [26, -20]);
        pose(c, 5, 4, 0.13 * sin(11 * t), () => {
          shape(c, "#e6faff", [-31, -20], [5, 0], [-5, 6], [-20, 0]);
          shape(c, "#aac4f3", [-31, -20], [1, -6], [5, 0]);
        });
        shine(c, -16, -8, 8 * beat(t, 0.52));
      });
      line(c, sky, 3, [-33, 25], [-7, 20, 8, 26], [22, 27, 36, 24]);
    },
    function pirouette({ c, t }) {
      const lift = beat(t, 0.51, 0.4),
        spin = cos(t * 12);
      const side = sin(12 * t + 0.12);
      const x = 9 * sin(t * 6);
      oval(c, "#635477", x, 25, 13 - 5 * lift, 2.4);
      pose(c, x, 1, -0.085 * spin, () => {
        const ankle = spin * 9,
          knee = spin * (11 + 12 * lift);
        line(
          c,
          "#ffb88b",
          4,
          [0, 3],
          [knee, 14 - 8 * lift],
          [ankle, 18 - 5 * lift],
        );
        line(
          c,
          coral,
          3,
          [ankle, 18 - 5 * lift],
          [ankle - 4 * spin, 21 - 5 * lift],
        );
        line(c, "#ffe2c4", 4, [0, 4], [0, 21]);
        line(c, pink, 3.6, [0, 19], [1, 24]);
        for (const s of both) {
          const palm = s * (17 - 10 * lift) + 2 * side;
          line(
            c,
            "#ffe2c4",
            3.9,
            [s * 4, -7],
            [s * (19 - 5 * lift), -4 - 11 * lift, palm, -8 - 15 * lift],
          );
          oval(c, "#ffe2c4", palm, -8 - 15 * lift, 2.2);
        }
        oval(c, "#794357", -4 * spin, -24, 4.4);
        oval(c, "#714256", 0, -16, 8.5, 8.8);
        oval(c, "#ffcea8", 2 * spin, -15, 6.9, 6.5);
        shape(
          c,
          "#714256",
          [-7, -18],
          [-5, -26, 7, -24, 7, -18],
          [1, -17, spin * 3, -20],
          [-1, -15, -7, -16],
        );
        if (side > -0.64) {
          for (const s of both)
            if (Math.abs(spin) < 0.76 || spin * s > 0)
              oval(c, ink, spin * 3 + s * 2.4, -15, 1.15, 1.4);
          line(
            c,
            "#9c4658",
            1.3,
            [spin * 3 - 1.6, -12],
            [spin * 3, -10, spin * 3 + 1.6, -12],
          );
        } else oval(c, "#714256", 0, -16, 8.5);
        line(c, pink, 2.5, [-5 - 2 * spin, -22], [4 - 2 * spin, -22]);
        shape(c, "#ef659e", [-6, -9], [0, -6, 6, -9], [5, 1], [-5, 1]);
        const w = 13 + 6 * lift;
        shape(c, pink, [-5, 0], [-w, 6], [0, 12, w, 6], [5, 0]);
        line(c, cream, 2, [-w, 6], [0, 11, w, 6]);
        shine(c, 28, -5, 7 * lift, sun);
      });
    },
    function admiration({ c, t, fran }) {
      const tilt = 0.12 * sin(t * 8);
      fran(-15, 3, 0.98, tilt, "love");
      pose(c, 20 + 3 * cos(t * 9), -3, 0.32 + tilt, () => {
        box(c, "#e18a4c", -4, 9, 8, 19);
        oval(c, sun, 0, -3, 16, 19);
        oval(c, "#6cb5d2", 0, -3, 13, 16);
        line(c, cream, 4, [-7, 1], [2, -12]);
        shine(c, 12, -9, 5 + 5 * beat(t));
      });
    },
  ),
  prop(
    "young",
    "#ffd67b",
    2210,
    "joven|jóvenes|juventud|juvenil",
    "jove|joves|joventut|juvenil",
    "young|younger|youngest|youth|youthful",
    "若い|わかい|若さ|わかさ|若かった|わかかった|青春|せいしゅん",
    function skateboard({ c, t }) {
      const jump = beat(t, 0.49, 0.32),
        crouch = beat(t, 0.18, 0.13) + beat(t, 0.8, 0.13);
      const x = -16 + 32 * t,
        pitch = 0.21 * sin((t - 0.49) * 10) * jump;
      oval(c, "#554465", x, 25, 24 - 11 * jump, 2.4);
      pose(c, x, 16 - 9 * jump, pitch, () => {
        for (const s of both) {
          oval(c, coral, s * 16, 5.5, 4.3);
          oval(c, cream, s * 16, 5.5, 1.55);
        }
        line(
          c,
          mint,
          4.6,
          [-26, -4],
          [-23, 0, -18, 0],
          [18, 0],
          [23, 0, 26, -5],
        );
        line(c, "#2487a2", 1.9, [-18, 1.8], [18, 1.8]);
        const hip = -15 + 4 * crouch + 2 * jump,
          shoulder = hip - 8 + 1.5 * crouch;
        for (const s of both) {
          const ax = s * 11,
            kx = s * (9 + 6 * jump) + 4,
            ky = hip + 3 - 3 * jump;
          line(
            c,
            s < 0 ? "#5776c2" : "#8aa8ea",
            6.4,
            [-2, hip],
            [kx, ky],
            [ax, -5],
          );
          box(c, "#ef6466", ax - 5, -7, 11, 5);
          line(c, cream, 2.1, [ax - 5, -3], [ax + 6, -3]);
          const handY = shoulder + 5 - 9 * jump + 3 * s * sin(9 * t);
          line(
            c,
            "#ffd49f",
            3.7,
            [1, shoulder],
            [s * 11, shoulder + 1],
            [s * 19, handY],
          );
          oval(c, "#ffd49f", s * 19, handY, 2.5);
          line(c, "#b383ff", 6.4, [1, shoulder], [s * 9, shoulder + 1]);
        }
        line(c, "#9460de", 12, [-2, hip - 1], [2, shoulder]);
        line(c, pink, 2, [0, shoulder], [2, shoulder + 3]);
        pose(c, 4 + 2 * crouch, shoulder - 7, -0.07 - pitch, () => {
          oval(c, "#763952", -2, -1, 8);
          oval(c, "#ffd49f", 1, 0, 7.3);
          oval(c, "#ffa689", -2, 2, 2.1, 1.2);
          eye(c, 4, 0, 1.65);
          line(c, ink, 1.3, [2, 3], [4, 5, 6, 3]);
          shape(c, sun, [-10, -1], [-10, -13, 7, -12, 7, -2]);
          line(c, "#ff8748", 3, [-8, -1], [11, -3]);
        });
      });
    },
    function sapling({ c, t }) {
      const grow = ease(t, 0.04, 0.55);
      box(c, "#bf613d", -15, 8, 30, 19, 6);
      box(c, "#ff965c", -19, 6, 38, 8);
      const y = 7 - 18 * grow;
      line(c, "#55c891", 4, [0, 8], [0, y]);
      for (const s of both)
        leaf(
          c,
          0,
          y,
          s * (0.37 + 0.64 * grow + 0.12 * sin(t * 11)),
          0.23 + 0.82 * grow,
        );
      leaf(c, 0, y, 0.08 * sin(11 * t), grow * 0.8, "#ceee73");
      for (const s of both) eye(c, s * 6, 18, 1.9);
      grin(c, 0, 20, 2.5);
    },
    function fawn({ c, t }) {
      const hop = beat(t, 0.4, 0.21) + 0.55 * beat(t, 0.75, 0.18);
      pose(c, -7 + 13 * t, 7 - 7 * hop, -0.05 * hop, () => {
        for (const s of both) {
          line(
            c,
            "#a5533f",
            4.5,
            [s * 6 - 3, 4],
            [s * 7 - 3, 12],
            [s * (6 - 5 * hop) - 3, 16],
          );
          const x = s * (12 + 7 * hop) - 3;
          line(c, "#cf7140", 4.7, [s * 12 - 3, 3], [x, 16]);
          oval(c, "#714451", x + 1, 17, 3, 1.9);
        }
        oval(c, "#e59151", -5, 0, 21, 12);
        oval(c, cream, -26, -7, 7, 4, 0.47);
        for (let i = 0; i < 3; i++)
          oval(c, cream, -17 + 7 * i, -4 + (i % 2) * 4, 2.3);
        pose(c, 16, -10, 0.22 * hop, () => {
          for (const s of both) oval(c, "#d47548", s * 10, -8, 8, 4, -s * 0.64);
          oval(c, "#ffb369", 0, 0, 13, 12);
          for (const s of both) eye(c, s * 6, -2);
          oval(c, cream, 1, 5, 7, 5);
          oval(c, ink, 1, 3, 3, 2);
        });
      });
    },
  ),
  prop(
    "perfect",
    "#ffa188",
    2050,
    "perfecto|perfecta|perfectos|perfectas|perfección",
    "perfecte|perfecta|perfectes|perfecció",
    "perfect|perfectly|perfection|flawless",
    "完璧|かんぺき|完ぺき|完璧な|かんぺきな",
    function bullseye({ c, t }) {
      const hit = ease(t, 0.16, 0.43),
        shake = beat(t, 0.44, 0.14);
      pose(c, -12 - 4 * shake, 0, 0, () => {
        for (let i = 0; i < 5; i++)
          oval(c, i % 2 ? cream : coral, 0, 0, 25 - i * 5);
        pose(c, 23 * (1 - hit), 0, -0.31 + 0.14 * sin(t * 49) * shake, () => {
          line(c, "#827fb7", 4, [0, 0], [40, 0]);
          shape(c, sky, [26, 0], [35, -7], [45, -7], [40, 0], [45, 7], [35, 7]);
          shape(c, ink, [-3, 0], [6, -5], [6, 5]);
        });
        shine(c, 0, 0, 12 * shake);
      });
    },
    function strike({ c, t }) {
      const roll = ease(t, 0.025, 0.46),
        scatter = ease(t, 0.38, 0.76);
      oval(c, "#836451", 0, 19, 52, 7);
      for (const i of [-2, 2, -1, 1, 0]) {
        const side = i < 0 ? -1 : 1,
          delay = 0.035 * Math.abs(i);
        const p = ease(t, 0.35 + delay, 0.73 + delay);
        const x = i * 13 + side * p * (i ? 15 : 5),
          y = 2 - 3 * Math.abs(i) - (i ? 16 : 19) * sin(p * PI) + 16 * p;
        pose(c, x, y, side * p * (i ? 1.64 : 1.42), () => {
          c.scale(1 - 0.065 * Math.abs(i), 1 - 0.065 * Math.abs(i));
          shape(
            c,
            "#a6cff1",
            [-6, 16],
            [-12, 4, -3, 0, -4, -8],
            [-10, -23, 10, -23, 5, -8],
            [4, -1, 13, 7, 6, 16],
          );
          shape(
            c,
            cream,
            [-6, 15],
            [-12, 4, -3, 0, -4, -8],
            [-10, -23, 9, -23, 4, -8],
            [1, -1, 10, 7, 3, 15],
          );
          line(c, coral, 4, [-4, -5], [4, -5]);
          line(c, coral, 2, [-5, -1], [5, -1]);
        });
      }
      const flash = beat(t, 0.49, 0.19);
      if (flash > 0.01)
        for (const s of both) {
          line(
            c,
            sun,
            3.2,
            [s * 33, -10],
            [s * (34 + 9 * flash), -10 - 6 * flash],
          );
          line(c, sun, 3.2, [s * 36, -3], [s * (38 + 11 * flash), -3]);
        }
      pose(
        c,
        -43 + 43 * roll + 3 * scatter,
        14 - 9 * roll + 2 * scatter,
        roll * 4 * PI,
        () => {
          const k = 1 - 0.18 * roll;
          c.scale(k, k);
          oval(c, "#5541a2", 0, 0, 16);
          oval(c, "#ab8bff", -1, -3, 14, 13);
          for (const [x, y] of [
            [-3, -7],
            [4, -7],
            [0, 0],
          ])
            oval(c, ink, x, y, 2.6);
          line(c, cream, 2.5, [-12, 0], [-12, -5, -9, -8]);
        },
      );
      shine(c, 0, -18, 10 * flash, sun);
    },
  ),
  prop(
    "easy",
    mint,
    2010,
    "fácil|fáciles|fácilmente|sencillo|sencilla|sencillos|sencillas",
    "fàcil|fàcils|fàcilment|senzill|senzilla|senzills|senzilles",
    "easy|easier|easiest|easily|effortless",
    "簡単|かんたん|簡単に|かんたんに|楽勝|らくしょう",
    function lastPiece({ c, t }) {
      const push = ease(t, 0.2, 0.62),
        release = ease(t, 0.63, 0.83),
        nod = beat(t, 0.71, 0.12);
      const gap = 20 * (1 - push),
        tip = 7 - gap - 11 * release,
        skin = "#ffca94";
      box(c, "#e28741", -55, 8, 28, 19, 8);
      box(c, sun, -55, 8, 28, 16, 8);
      oval(c, "#f29c54", -41, 9, 8, 5);
      pose(
        c,
        -41 + 2 * push,
        -6 + 2 * nod,
        -0.08 - 0.12 * push + 0.19 * nod,
        () => {
          for (const s of both) oval(c, "#f39569", 17 * s, 2, 4, 5);
          oval(c, skin, 0, 0, 17.5, 16);
          shape(
            c,
            "#944434",
            [-17, 2],
            [-24, -17, -7, -20, 0, -19],
            [-4, -23],
            [2, -24, 8, -20, 9, -17],
            [18, -16, 20, -7, 17, 0],
            [14, -2, 12, -7, 11, -10],
            [3, -4, -7, -4],
            [-3, -7],
            [-12, -5, -14, -9],
            [-14, -2, -17, 2],
          );
          line(c, "#ce7150", 2.7, [-13, -12], [-10, -16, -4, -15]);
          for (const s of both) {
            const x = 1 + 7 * s;
            oval(c, "#ff8870", 1 + 11 * s, 6, 3.8, 2.3);
            if (t < 0.16) eye(c, x + 1, 1, 2.4);
            else line(c, ink, 2.8, [x - 3.5, 0], [x, 5, x + 3.5, 0]);
          }
          grin(c, 1, 6, 5 + nod);
        },
      );
      const edge = [
        [0, -18],
        [0, -4],
        [3, -4, 4, -7, 8, -7],
        [17, -7, 17, 7, 8, 7],
        [4, 7, 3, 4, 0, 4],
        [0, 18],
      ];
      for (const s of both)
        pose(c, 34 - (s < 0 ? gap : 0), 2, 0, () => {
          shape(
            c,
            s < 0 ? "#269489" : "#c13d60",
            [0, 13],
            [27 * s, 13],
            [27 * s, 16],
            [27 * s, 21, 22 * s, 21],
            [0, 21],
          );
          shape(
            c,
            s < 0 ? mint : coral,
            ...edge,
            [22 * s, 18],
            [27 * s, 18, 27 * s, 13],
            [27 * s, -13],
            [27 * s, -18, 22 * s, -18],
          );
          line(c, cream, 2.6, [21 * s, -13], [16 * s, -13]);
          c.lineCap = "butt";
          line(c, ink, 2.7, ...edge, [0, 21]);
        });
      const y = 11 - 6 * push + 7 * release;
      line(c, skin, 7, [-31, 16], [-29, 24, tip - 12, y + 3]);
      line(c, sun, 9, [-34, 15], [-31, 18]);
      oval(c, skin, tip - 12, y + 3, 6, 5.8);
      line(c, skin, 5.6, [tip - 12, y], [tip - 2.8, y]);
      line(c, "#ee9364", 1.7, [tip - 7, y + 3], [tip - 10, y + 3]);
      shine(c, 34, -22, 9 * beat(t, 0.63, 0.15), sun);
      shine(c, 19, -22, 6 * beat(t, 0.74, 0.13));
    },
    function mouseAtTea({ c, t }) {
      const lift = ease(t, 0.07, 0.38) - 0.65 * ease(t, 0.76, 0.97);
      const sip = ease(t, 0.19, 0.44) - ease(t, 0.59, 0.84),
        swallow = beat(t, 0.56, 0.1);
      const y = 10 - 22 * lift + sin(t * 9),
        cupY = 13 - 13 * sip + swallow;
      const fur = "#c9c9e4",
        shade = "#8583ae",
        rose = "#ff8a9f";
      oval(c, "#574464", -11, 26, 24, 2.7);
      oval(c, "#41385d", 26, 26, 24 - 7 * lift, 2.4 - lift);
      line(c, rose, 3.7, [-8, 19], [9, 28, 20, 17, 14, 10 + 3 * sin(t * 11)]);
      for (const s of both) oval(c, fur, -17 + 8 * s, 24, 6, 3, s * 0.1);
      oval(c, "#268999", -17, 14, 12, 11);
      oval(c, mint, -17, 13, 11, 9);
      const arm = [
        [-9, 12],
        [11, 17 - 12 * lift],
        [30, y],
      ];
      line(c, ink, 10, ...arm);
      line(c, fur, 6.3, ...arm);
      line(c, "#329894", 8, [-9, 12], [-5, 13 - 3 * lift]);
      line(c, fur, 6, [-24, 13], [-32, 20, -33, cupY + 5]);
      pose(c, -18, -2 + swallow, 0.1 * sip, () => {
        for (const s of both) {
          oval(c, shade, s * 11, -10, 10);
          oval(c, fur, s * 11, -11, 9);
          oval(c, rose, s * 11, -11, 6);
        }
        oval(c, fur, 0, 0, 14, 13);
        shape(c, fur, [-10, -7], [-21, 3], [-16, 12, -4, 12, 1, 10]);
        for (const x of [-10, 2])
          line(c, ink, 2.2, [x - 2, -1], [x, 3, x + 3, -1]);
        oval(c, ink, -18, 3, 3.2, 2.6);
        oval(c, rose, 6, 4, 3.4, 2.1);
        grin(c, -8, 6, 2.6);
        for (const s of both)
          oval(c, coral, 10 + 4 * s, -16, 4.8, 4.5, s * 0.2);
        oval(c, sun, 10, -16, 3.1);
      });
      oval(c, cream, -44, cupY + 11, 15, 2.6);
      pose(c, -44 + 2 * sip, cupY, 0.17 * sip, () => {
        oval(c, cream, 10, 3, 6, 5.7);
        oval(c, "#70577a", 10, 3, 3);
        shape(c, "#ffda7c", [-11, -3], [10, -3], [10, 14, -11, 13, -11, -3]);
        oval(c, cream, 0, -3, 10.6, 3.6);
        oval(c, "#985136", 0, -3, 8.1, 2);
        line(c, cream, 2.6, [-6, 1], [-6, 4, -3, 5]);
        for (const s of both)
          line(
            c,
            "#a6d8f5",
            2,
            [3 * s, -10],
            [s * 3 + 5 * sin(17 * t + s), -15, 4 * s, -20],
          );
      });
      pose(c, 30, y, 0.06 * sin(11 * t), () => {
        line(c, "#b5dff9", 6, [-28, 0], [28, 0]);
        for (const s of both) {
          const x = s * 16;
          box(c, "#4c4784", x - 6, -16, 12, 32, 4);
          box(c, "#9476dd", x - 5, -15, 10, 28, 3);
          line(c, "#dfc4ff", 2.6, [x - 2, -11], [x - 2, 1]);
          box(c, "#7270b4", s * 25 - 3, -11, 6, 23, 2.5);
          box(c, "#f8bd5e", s * 9 - 1.7, -7, 3.4, 14, 1.7);
        }
        oval(c, shade, 0, 1, 6, 6);
        oval(c, fur, 0, -0.5, 6, 5.7);
        for (const s of both) line(c, shade, 1.4, [s * 2, -5], [s * 2, -1]);
      });
    },
  ),
  prop(
    "hard",
    "#ffcdae",
    2100,
    "difícil|difíciles|duro|dura|duros|duras",
    "difícil|difícils|tan dur|molt dur|és dur|dura|durs|dures",
    "hard|harder|hardest|difficult|tough|difficulties",
    "難しい|むずかしい|難しく|むずかしく|困難|難しかった|むずかしかった",
    function steepClimb({ c, t }) {
      const climb = ease(t, 0.1, 0.86);
      shape(c, "#86749a", [-41, 24], [3, -24], [19, -25], [41, 24]);
      shape(c, "#574b7d", [3, -24], [19, -25], [41, 24], [20, 24]);
      shape(
        c,
        cream,
        [-11, -9],
        [3, -24],
        [19, -25],
        [26, -10],
        [14, -14],
        [9, -10],
        [1, -17],
      );
      const x = -33 + 27 * climb,
        y = 9 - 23 * climb;
      line(c, sun, 2, [8, -24], [x + 8, y + 1]);
      pose(c, x, y, 0.58, () => {
        for (const s of both) {
          const knee = 3 * sin(25 * t) * s;
          line(c, sky, 4, [0, 4], [s * 6, 9 + knee], [s * 5, 14 + knee]);
          line(c, "#ff9361", 4, [0, 0], [s * 7, -4 + knee]);
        }
        box(c, coral, -5, -5, 10, 12);
        oval(c, cream, 0, -9, 6);
        box(c, sun, -7, -14, 14, 6);
        oval(c, ink, 3, -8, 1.65);
        line(c, ink, 2, [3, -6], [5, -6]);
      });
    },
    function hammer({ c, t }) {
      const knock = beat(t, 0.35, 0.21) + beat(t, 0.71, 0.19);
      shape(c, "#77729a", [-29, 23], [-20, 3], [-1, -1], [21, 5], [29, 23]);
      shape(c, "#b8a9da", [-29, 23], [-20, 3], [-1, -1], [-8, 12]);
      line(c, "#574767", 3, [-4, 2], [5, 10], [-3, 17]);
      pose(c, 30, -6, 0.32 * (1 - knock), () => {
        box(c, "#ef9850", -31, -5, 45, 8);
        box(c, "#8096ae", -39, -13, 16, 19);
        box(c, cream, -40, -13, 16, 5);
      });
      for (const s of both) shine(c, s * 20, -5, 9 * knock, sun);
    },
  ),
  prop(
    "strong",
    "#ffc55b",
    2220,
    "fuerte|fuertes|fortísimo|fortísima|poderoso|poderosa|poderosos|poderosas",
    "fort|forta|forts|fortes|poderós|poderosa|poderosos|poderoses",
    "strong|stronger|strongest|mighty|powerful",
    "強い|つよい|強く|つよく|強かった|つよかった",
    function barbell({ c, t, fran }) {
      const lift = ease(t, 0.11, 0.42) - 0.85 * ease(t, 0.71, 0.94);
      const y = 18 - 34 * lift + sin(45 * t) * lift;
      const bar = () => {
        line(c, cream, 4, [-44, y], [44, y]);
        for (const s of both) {
          box(c, "#5773ba", s * 33 - 5, y - 10, 10, 20);
          box(c, sky, s * 40 - 3, y - 8, 6, 16);
          line(c, "#a4e4ff", 2, [s * 33, y - 7], [s * 33, y - 1]);
        }
      };
      if (y < 12) bar();
      fran(0, 7 + 3 * (1 - lift), 0.78, 0, lift > 0.65 ? "laugh" : "angry");
      for (const s of both) {
        line(
          c,
          "#ffb576",
          6.4,
          [s * 10, 17],
          [s * 26, 21 - 19 * lift],
          [s * 21, y],
        );
        line(c, "#91a5df", 7, [s * 9, 17], [s * 13, 17]);
      }
      if (y >= 12) bar();
      for (const s of both) {
        oval(c, "#ffb576", s * 21, y, 5.2, 5);
        line(c, "#e58567", 1.5, [s * 21, y - 3], [s * 21, y]);
      }
    },
    function bendSteel({ c, t }) {
      const bend = ease(t, 0.17, 0.6);
      line(
        c,
        "#7685a3",
        10,
        [-36, -11 * bend],
        [0, 5 + 45 * bend, 36, -11 * bend],
      );
      line(
        c,
        sky,
        2,
        [-36, -11 * bend - 3],
        [0, 2 + 45 * bend, 36, -11 * bend - 3],
      );
      for (const s of both)
        pose(c, s * 33, -9 * bend, -s * bend * 0.58, () => {
          box(c, "#df7956", -10, -10, 20, 22, 6);
          for (let i = 0; i < 4; i++)
            box(c, "#ffc281", -11 + i * 5, -11, 4.8, 13 - i, 2.4);
          oval(c, "#ffb772", -6 * s, 4, 7, 4, 0.6 * s);
          shine(c, s * 15, -8, 7 * beat(t), sun);
        });
    },
    function mightyAnt({ c, t }) {
      const x = -22 + 42 * t,
        y = 3 + 2 * sin(21 * t);
      pose(c, x, y, 0, () => {
        for (const s of both)
          for (let i = 0; i < 3; i++)
            line(
              c,
              "#ff994f",
              2.6,
              [i * 7 - 8, 8],
              [i * 7 - 12 + s * 4, 13],
              [i * 7 - 8 + s * 7 + 4 * sin(23 * t + i + s), 20],
            );
        oval(c, "#cc584e", -11, 6, 9, 8);
        oval(c, "#ef8056", -1, 7, 6);
        oval(c, "#ff9a59", 9, 4, 9);
        eye(c, 12, 3);
        for (const s of both) line(c, coral, 3, [0, 6], [s * 15, -7]);
        pose(c, 0, -7, 0.1 * sin(t * 15), () => {
          shape(
            c,
            "#9384af",
            [-24, 1],
            [-29, -8],
            [-16, -18],
            [12, -19],
            [29, -12],
            [21, 1],
          );
          shape(c, "#cfc2ea", [-29, -8], [-16, -18], [12, -19], [1, -12]);
          line(c, "#605788", 3, [5, -3], [10, -10], [18, -9]);
        });
      });
    },
  ),
  prop(
    "weak",
    "#c399df",
    2260,
    "débil|débiles|debilidad|frágil|frágiles",
    "feble|febles|dèbil|dèbils|debilitat|fràgil|fràgils",
    "weak|weaker|weakest|weakness|fragile",
    "弱い|よわい|弱く|よわく|弱さ|よわさ|弱かった|よわかった",
    function battery({ c, t }) {
      const drain = ease(t, 0.04, 0.36),
        sag = ease(t, 0.23, 0.59),
        shake = sin(t * 55) * beat(t, 0.42);
      for (const s of both) {
        box(c, "#6874ad", s * 11 - 8, 20, 17, 8);
        pose(
          c,
          s * 15,
          8 + 4 * sag,
          s * (1.06 - 1.16 * sag + 0.09 * shake),
          () => {
            line(c, "#7587b6", 5, [0, 0], [s * 6, 11]);
            oval(c, sky, s * 6, 11, 5);
          },
        );
      }
      box(c, "#7992c9", -17, 2 + 4 * sag, 34, 21 - 4 * sag, 5);
      box(c, ink, -13, 9, 24, 12, 2);
      box(c, ink, 10, 12, 4, 6, 1);
      box(c, drain < 0.73 ? mint : coral, -11, 11, 19 - 14 * drain, 8, 1);
      pose(c, shake * 1.4, -11 + 6 * sag, 0.24 * sag + 0.04 * shake, () => {
        line(c, "#bfebff", 3, [0, -8], [0, -15]);
        oval(c, drain < 0.73 ? mint : coral, 0, -16, 4);
        box(c, "#7286b8", -25, -5, 50, 12, 5);
        box(c, sky, -20, -12, 40, 25, 7);
        box(c, ink, -16, -9, 32, 18, 5);
        for (const s of both)
          oval(
            c,
            drain < 0.73 ? mint : sun,
            s * 7,
            2 * sag,
            3 + sag,
            5 - 3.6 * sag,
            0.32 * s * sag,
          );
      });
    },
    function wilt({ c, t }) {
      const droop = ease(t, 0.1, 0.66) - 0.16 * ease(t, 0.73, 0.99);
      oval(c, "#8e5e51", 0, 23, 23, 5);
      line(
        c,
        "#58bc79",
        4,
        [0, 21],
        [-2, -18, 3, -19, 21 * droop, -14 + 19 * droop],
      );
      leaf(c, -1, 12, -0.69 - droop, 0.84, "#94c960");
      pose(c, 21 * droop, -14 + 19 * droop, 1.2 * droop, () => {
        for (let i = 0; i < 6; i++)
          oval(
            c,
            pink,
            8 * cos((i * PI) / 3),
            8 * sin((i * PI) / 3),
            7,
            5,
            (i * PI) / 3,
          );
        oval(c, sun, 0, 0, 7);
        for (const s of both) line(c, ink, 1.8, [s * 2, 0], [s * 4, 0]);
      });
    },
  ),
  prop(
    "full",
    "#ffb76c",
    2090,
    "lleno|llena|llenos|llenas|repleto|repleta",
    "ple|plena|plens|plenes|atapeït|atapeïda",
    "full|filled|overflowing|packed|brimming",
    "いっぱい|満ちる|みちる|満ちて|みちて|満ちた|みちた|満タン",
    function bucket({ c, t }) {
      const rise = ease(t, 0.04, 0.44),
        y = 10 - 19 * rise;
      shape(c, "#669ccc", [-25, -8], [25, -8], [17, 25], [-17, 25]);
      shape(
        c,
        "#35dae2",
        [-19 - rise * 4, y],
        [0, y + 4 * sin(17 * t), 19 + rise * 4, y],
        [15, 21],
        [-15, 21],
      );
      line(c, cream, 3, [-24, -6], [-24, -30, 24, -30, 24, -6]);
      line(c, sky, 4, [-25, -9], [25, -9]);
      for (const s of both) {
        line(
          c,
          "#67f9ff",
          5,
          [0, y],
          [s * 20, y + 1, s * (18 + 7 * rise), y + 17 * ease(t, 0.31, 0.5)],
        );
        const p = (t * 3 + 0.2 * s + 1) % 1;
        oval(
          c,
          sky,
          s * 26,
          10 + 15 * p,
          3 * rise * sin(PI * p),
          4 * rise * sin(PI * p),
        );
      }
    },
    function stuffedHamster({ c, t }) {
      const snack = ease(t, 0.11, 0.48),
        chew = sin(t * 34);
      for (const s of both) {
        oval(c, "#e08b61", s * 15, -14, 10);
        oval(c, pink, s * 15, -14, 6);
      }
      oval(c, "#ffb568", 0, 0, 23, 21);
      for (const s of both) {
        oval(c, "#ffd394", s * 17, 8, 9 + 9 * snack + chew, 12 + 3 * snack);
        oval(c, pink, s * 24, 6, 5, 2);
        eye(c, s * 10, -6);
        oval(c, "#e29a67", s * (18 - 12 * snack), 19 + chew, 6, 4);
      }
      oval(c, cream, 0, 5, 12, 8 + chew);
      oval(c, ink, 0, 1, 4, 2.5);
      grin(c, 0, 7);
      oval(c, "#ad7749", 1, 16 - 6 * snack, 6 * (1 - snack), 9 * (1 - snack));
    },
  ),
  prop(
    "empty",
    "#bba7e1",
    2330,
    "vacío|vacía|vacíos|vacías",
    "buit|buida|buits|buides",
    "empty|emptiness|hollow|vacant",
    "空っぽ|からっぽ|空虚|くうきょ|がらんと",
    function lastDrop({ c, t }) {
      const tilt = ease(t, 0.09, 0.4) - ease(t, 0.68, 0.95);
      const turn = 0.6 + 1.38 * tilt;
      pose(c, -10, -1, turn, () => {
        box(c, "#6eb6dc", -15, -15, 30, 35, 7);
        box(c, sky, -7, -26, 14, 16);
        box(c, cream, -9, -26, 18, 4);
        box(c, "#307095", -14, -1, 28, 13);
        oval(c, sky, 0, 5, 5);
        line(c, cream, 3, [-9, -8], [-9, -3]);
      });
      const gather = ease(t, 0.29, 0.56),
        fall = ease(t, 0.54, 0.71),
        hit = beat(t, 0.72, 0.09);
      const x = -10 + 24 * sin(turn) + 3 * tilt;
      const y = -1 - 24 * cos(turn) + 4.8 * tilt;
      const size = gather * (1 - ease(t, 0.68, 0.73));
      oval(c, "#72e0ff", x, y + (24 - y) * fall, 3.8 * size, 5 * size);
      oval(c, cream, x - 1, y + (24 - y) * fall, 1.1 * size, 1.8 * size);
      oval(c, sky, 16, 25, 17 * beat(t, 0.79, 0.17), 2);
      for (const s of both)
        oval(
          c,
          sky,
          16 + s * (4 + 6 * hit),
          24 - 7 * hit,
          2.1 * hit,
          3.3 * hit,
          s * 0.5,
        );
    },
    function walletMoth({ c, t }) {
      const flight = ease(t, 0.21, 0.76);
      box(c, "#aa6254", -25, -6, 50, 29, 5);
      oval(c, ink, 0, -4, 24, 7);
      pose(c, 35 * flight, -3 - 17 * flight + 3 * sin(18 * t), 0.34, () => {
        for (const s of both)
          oval(
            c,
            "#d3bbed",
            5 * s,
            0,
            5,
            3 + 4 * Math.abs(sin(t * 30)),
            s * 0.8,
          );
        oval(c, sun, 0, 0, 2, 6);
      });
      box(c, "#e18c54", -25, 0, 50, 24, 6);
      box(c, "#9c5556", 7, 6, 20, 12);
      oval(c, sun, 14, 12, 3);
    },
  ),
  prop(
    "real",
    "#88effc",
    2260,
    "real|reales|de verdad|verdadero|verdadera|auténtico|auténtica|realidad",
    "real|reals|de debò|veritable|autèntic|autèntica|realitat",
    "real|genuine|for real|authentic|reality",
    "本物|ほんもの|現実|げんじつ|リアル",
    function emboss({ c, t, ink: word }) {
      const slide = ease(t, 0.02, 0.29),
        hit = beat(t, 0.35, 0.16);
      const exit = ease(t, 0.4, 0.73),
        seal = ease(t, 0.32, 0.44);
      const paperX = -36 + 25 * slide - 15 * exit;
      word({ y: 0.039 * hit, scaleY: 1 - 0.075 * hit });
      box(c, "#52628c", -6, 17, 48, 9, 4);
      box(c, "#99bcd1", -4, 17, 43, 4, 2);
      pose(c, paperX, 7 + hit, -0.23 * exit, () => {
        box(c, "#c68a4b", -24, -17, 51, 34, 3);
        box(c, cream, -24, -19, 51, 33, 3);
        line(c, "#e3ad5b", 2, [-18, 7], [-18, -13], [20, -13], [20, 7]);
        for (let i = 0; i < 3; i++)
          line(
            c,
            "#b89778",
            2.5,
            [-12, -7 + 5 * i],
            [-2 + 5 * (i % 2), -7 + 5 * i],
          );
        pose(c, 13, 2, 0, () => {
          c.scale(seal, seal);
          for (const s of both)
            shape(
              c,
              coral,
              [s * 2, 0],
              [s * 6, 0],
              [s * 10, 17],
              [s * 5, 14],
              [s * 2, 17],
            );
          for (let i = 0; i < 9; i++)
            oval(
              c,
              "#ce8137",
              8 * cos((i * tau) / 9),
              8 * sin((i * tau) / 9),
              3.5,
            );
          oval(c, sun, 0, 0, 9.5);
          line(c, ink, 3.5, [-5, 0], [-1, 4], [5, -4]);
        });
      });
      line(c, "#6479a2", 8, [36, 21], [36, -4], [27, -4]);
      pose(c, 33, -5, 0.34 - 0.75 * hit, () => {
        box(c, "#dd863e", -35, -4, 54, 8, 4);
        box(c, "#ffc272", -33, -4, 44, 3);
        box(c, "#b75852", 8, -7, 17, 14, 7);
        box(c, sun, -42, 1, 22, 7);
        box(c, "#a7654e", -43, 7, 24, 4);
      });
      oval(c, ink, 33, -5, 6);
      oval(c, sun, 33, -5, 3);
      shine(c, -6, -4, 9 * beat(t, 0.72, 0.16));
    },
    function comesAlive({ c, t }) {
      const flight = ease(t, 0.11, 0.71);
      function butterfly(drawing) {
        for (const s of both)
          pose(c, 0, 0, 0, () => {
            c.scale(s, 1);
            const wing = [
              [0, 0],
              [7, -20, 26, -20, 18, -4],
              [16, 0, 12, 1],
              [21, 9, 11, 18, 5, 12],
              [1, 9, 0, 0],
            ];
            if (drawing) line(c, "#81758a", 2.6, ...wing);
            else {
              shape(c, ink, ...wing);
              oval(c, "#ff795c", 10, -6, 9, 5, -0.67);
              oval(c, sun, 9, 7, 6, 5, 0.35);
              oval(c, cream, 13, -8, 2.7);
              oval(c, coral, 7, 6, 2);
            }
            line(c, drawing ? "#81758a" : ink, 2, [0, -3], [2, -11, 5, -11]);
          });
        oval(c, drawing ? "#81758a" : "#9c4967", 0, 1, 2.4, 10);
      }
      pose(c, -17, 2, -0.13, () => {
        box(c, "#ab6b52", -26, -22, 53, 47);
        box(c, cream, -26, -23, 52, 45);
        for (let i = -2; i <= 2; i++)
          box(c, "#8da9de", i * 9 - 1.7, -27, 3.4, 8);
        butterfly(true);
      });
      const x = -17 + 46 * flight,
        y = 2 - 6 * flight - 3 * sin(11 * t) * flight;
      pose(c, x, y, -0.13 + 0.48 * flight, () => {
        c.scale(1 + flight * (0.08 + 0.39 * sin(30 * t)), 1 + 0.1 * flight);
        butterfly(false);
      });
    },
  ),
  prop(
    "crazy",
    "#ff80c2",
    1990,
    "loco|loca|locos|locas|locura|locuras",
    "boig|boja|bojos|boges|bogeria|bogeries",
    "crazy|crazier|craziest|insane|madness",
    "狂う|くるう|狂ってる|くるってる|クレイジー|狂った|くるった|狂いそう|くるいそう",
    function windUpEyes({ c, t }) {
      const launch = beat(t, 0.44, 0.29) + 0.46 * beat(t, 0.81, 0.16);
      oval(c, "#9946b1", 0, 4, 24, 21);
      for (const s of both) {
        const x = s * (10 + 21 * launch),
          y = -5 + 4 * sin(t * 17 + s);
        const coil = [];
        for (let i = 0; i < 16; i++)
          coil.push([s * 10 + ((x - s * 10) * i) / 15, y + 5 * sin(i * 1.52)]);
        line(c, sky, 3, ...coil);
        oval(c, cream, x, y, 11);
        oval(c, ink, x + 4 * cos(25 * t + s), y + 4 * sin(25 * t + s), 5);
      }
      oval(c, ink, 0, 12, 11, 8);
      oval(c, coral, 5 + 3 * sin(t * 22), 19, 6, 10, 0.48);
    },
    function dizzy({ c, t, fran }) {
      const theta = t * tau * 1.76;
      fran(6 * sin(theta), 9, 0.89, 0.38 * sin(theta), "surprise");
      c.beginPath();
      c.ellipse(0, -17, 32, 7, 0, 0, tau);
      c.strokeStyle = "#ffb64c92";
      c.lineWidth = 2;
      c.stroke();
      for (let i = 0; i < 3; i++) {
        const a = theta + (i * tau) / 3,
          side = sin(a);
        pose(c, 32 * cos(a), -17 + 7 * side, 0.1 * sin(29 * t), () => {
          const k = 0.9 + 0.18 * side;
          c.scale(side > 0 ? -k : k, k);
          oval(c, sun, 0, 0, 8, 6);
          oval(c, sun, 5, -3, 5);
          shape(c, coral, [9, -4], [15, -2], [9, 0]);
          oval(c, ink, 6, -4, 1.5);
          oval(c, "#ff8d45", -4, -1, 6, 3, 0.7 * sin(39 * t + i));
        });
      }
    },
    function madScientist({ c, t }) {
      const zap = beat(t, 0.41, 0.19) + beat(t, 0.73, 0.12);
      pose(c, -9, 4, 0.09 * sin(28 * t), () => {
        const tufts = [];
        for (let j = 0; j < 15; j++) {
          const a = -0.32 + (j * (PI + 0.64)) / 14;
          const r = j % 2 === 0 ? 1 : 1.49 + 0.18 * zap;
          tufts.push([-21 * r * cos(a), -3 - 18 * r * sin(a)]);
        }
        shape(c, "#d5e8ff", ...tufts, [4, 10]);
        oval(c, "#fdb888", 0, 2, 19, 18);
        for (const s of both) {
          oval(c, "#5664a4", 9 * s, -1 - 3 * zap, 11);
          oval(c, "#c8fbff", 9 * s, -1 - 3 * zap, 8.4);
          oval(
            c,
            ink,
            9 * s + 4 * cos(30 * t + s),
            -1 - 3 * zap + 4 * sin(30 * t + s),
            3,
          );
        }
        shape(c, ink, [-11, 9], [0, 12, 12, 6], [9, 20, -6, 21, -11, 9]);
        line(c, cream, 3, [-7, 11], [1, 12, 8, 9]);
      });
      pose(c, 29 + 2 * sin(31 * t), 7 - 6 * zap, 0.14 * sin(28 * t), () => {
        shape(
          c,
          cream,
          [-6, -12],
          [6, -12],
          [6, -3],
          [21, 15, 12, 18],
          [-12, 18],
          [-21, 15, -6, -3],
        );
        shape(
          c,
          "#5edb72",
          [-6, 1],
          [1, 5 + 3 * zap, 7, 0],
          [16, 14, 11, 15],
          [-11, 15],
          [-15, 12, -6, 1],
        );
        box(c, sky, -9, -15, 18, 5);
        oval(c, "#ffba90", -12, 10, 5, 6);
      });
      for (let i = 0; i < 3; i++) {
        const p = (2 * t + i / 3) % 1;
        oval(c, mint, 29 + (i - 1) * 12 * p, -9 - 19 * p, 4.5 * sin(PI * p));
      }
    },
  ),
  prop(
    "different",
    "#ae94ef",
    2300,
    "diferente|diferentes|distinto|distinta|distintos|distintas",
    "diferent|diferents|distint|distinta|distints|distintes|divers|diversa",
    "different|differently|distinct|unlike",
    "違う|ちがう|違った|ちがった|異なる|ことなる",
    function oddDuck({ c, t }) {
      for (let i = -1; i <= 1; i++) {
        if (!i) {
          const rise = ease(t, 0.09, 0.48) - 0.29 * ease(t, 0.75, 0.94);
          pose(c, 0, 12, 0.04 * sin(20 * t), () => {
            line(
              c,
              pink,
              7,
              [-6, 0],
              [10, -18 * rise, -15, -21 * rise, -7, -30 * rise],
            );
            oval(c, pink, 0, 0, 13, 8);
            oval(c, "#e14a84", 4, -1, 8, 4, -0.54);
            oval(c, pink, -7, -30 * rise, 7);
            eye(c, -9, -30 * rise - 2, 2);
            line(
              c,
              cream,
              4,
              [-13, -30 * rise + 1],
              [-17, -30 * rise + 2],
              [-18, -30 * rise + 6],
            );
          });
          continue;
        }
        const color = sun,
          hop = 2 * sin(11 * t + i);
        pose(c, 32 * i, 9 - hop, 0, () => {
          oval(c, color, 0, 4, 13, 9);
          oval(c, color, 6, -6, 8);
          eye(c, 8, -8, 2);
          oval(c, coral, 15, -4, 5, 2.5);
          oval(c, "#ef9749", -3, 4, 7, 4, 0.1);
        });
      }
      line(c, sky, 3, [-46, 22], [-28, 18, 0, 23], [23, 26, 45, 20]);
    },
    function oddSocks({ c, t }) {
      line(c, "#ab8f7f", 3, [-49, -21], [0, -14, 49, -21]);
      for (const s of both)
        pose(c, s * 19, -18, 0.22 * sin(t * 10 + s), () => {
          c.scale(s, 1);
          const color = s > 0 ? mint : coral;
          const len = s < 0 ? 15 : 28;
          box(c, color, -10, 0, 20, len + 10, 5);
          box(c, color, -10, len, 34, 17, 8);
          box(c, cream, -11, 0, 22, 6);
          box(c, sun, -3, -8, 6, 13, 2);
          if (s > 0)
            for (let i = 0; i < 4; i++)
              box(c, "#3d92cb", -10, 10 + 6 * i, 20, 3);
          else
            for (const [x, y] of [
              [-4, 11],
              [4, 15],
              [-3, 22],
              [12, 22],
            ])
              oval(c, cream, x, y, 3);
        });
    },
  ),
];

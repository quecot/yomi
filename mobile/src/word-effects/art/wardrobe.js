const tau = 2 * Math.PI;
const ease = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, at, width) => 1 - ease(0, width, Math.abs(t - at));
function sketch({ ctx, em, t, w }, draw) {
  if (t <= 0 || t >= 1) return;
  const fade = ease(0, 0.119, t) * (1 - ease(0.86, 1, t));
  ctx.save();
  ctx.globalAlpha *= fade;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.scale(em / 100, em / 100);
  draw(ctx, fade, (50 * w) / em);
  ctx.restore();
}

function path(c, fill, stroke, width, first, ...segments) {
  c.beginPath();
  c.moveTo(...first);
  for (const p of segments) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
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
const shape = (c, color, ...segments) => path(c, color, null, 0, ...segments);
const line = (c, color, width, ...segments) =>
  path(c, null, color, width, ...segments);
function oval(c, color, x, y, rx, ry, rotation = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rotation, 0, tau);
  c.fill();
}

const hat = {
  id: "hat",
  color: "#ffc960",
  duration: 2140,
  words: {
    es: ["sombrero", "sombreros", "sombrerito", "sombrero de paja", "boina"],
    ca: ["barret", "barrets", "barretet", "barret de palla", "boina"],
    en: ["hat", "hats", "fedora", "beret", "straw hat"],
    ja: ["帽子", "ぼうし", "麦わら帽子", "ハット", "むぎわらぼうし"],
  },
  draw(frame) {
    const { t, ink, em, ruby, accent } = frame;
    sketch(frame, (c, fade, half) => {
      const drop = ease(0.03, 0.34, t);
      const bounce = pulse(t, 0.425, 0.085);
      const tip = pulse(t, 0.723, 0.16);
      const dip = pulse(t, 0.353, 0.07) + 0.38 * pulse(t, 0.524, 0.06);
      ink({
        y: em * (0.059 * dip - 0.036 * tip),
        scaleY: 1 - 0.074 * dip,
        rotate: -0.023 * tip * fade,
      });
      const size =
        Math.min(ruby ? 0.67 : 0.95, (half + 43) / 86) *
        (1 - 0.22 * (1 - drop) - (ruby ? 0.16 : 0.07) * tip);
      c.translate(
        -Math.min(half * 0.39, 67) * drop + 30 * (1 - drop),
        (ruby ? -111 : -63) -
          (ruby ? 16 : 29) * (1 - drop) -
          7 * bounce -
          (ruby ? 10 : 21) * tip +
          5 * dip,
      );
      c.rotate(
        (ruby ? 0.35 : 0.54) * (1 - drop) -
          0.095 +
          0.13 * bounce -
          (ruby ? 0.21 : 0.36) * tip,
      );
      c.scale(size, size);
      oval(c, "#7a3d3e88", 0, 3, 68, 9);
      shape(
        c,
        "#c26940",
        [-69, -9],
        [-25, -3, 32, -3, 69, -10],
        [64, 16, -61, 18, -69, -9],
      );
      shape(
        c,
        accent,
        [-69, -9],
        [-40, -20, 42, -17, 69, -10],
        [61, 10, -62, 12, -69, -9],
      );
      shape(
        c,
        accent,
        [-42, -8],
        [-39, -32],
        [-36, -62, -18, -38, 4, -45],
        [27, -53, 34, -51, 36, -33],
        [42, -8],
        [10, 2, -18, 1, -42, -8],
      );
      shape(
        c,
        "#de8b3e",
        [14, -43],
        [33, -55, 36, -44, 36, -31],
        [42, -8],
        [26, -4],
        [30, -33, 14, -43],
      );
      line(c, "#fff1ac", 4, [-33, -30], [-32, -44, -19, -40]);
      line(c, "#fff1ac", 3, [-63, -8], [-54, -5, -43, -5]);
      shape(
        c,
        "#c52b57",
        [-41, -21],
        [-20, -15, 17, -15, 39, -22],
        [42, -10],
        [17, -2, -16, -2, -42, -10],
      );
      line(c, "#ff7081", 3, [-34, -17], [-22, -14, -11, -14]);
      c.translate(28, -12);
      c.rotate(0.32 * bounce - 0.25 * tip + 0.094 * Math.sin(18 * t));
      shape(
        c,
        "#56ded5",
        [0, 0],
        [-1, -24, 12, -41, 32, -44],
        [32, -32, 26, -23],
        [18, -19],
        [25, -20],
        [20, -10, 0, 0],
      );
      line(c, "#217082", 3, [0, 0], [12, -22, 24, -34]);
      oval(c, "#fff3b2", 0, 0, 6, 6);
    });
  },
};

const scarf = {
  id: "scarf",
  color: "#ff5c66",
  duration: 2320,
  words: {
    es: ["bufanda", "bufandas", "bufandita"],
    ca: ["bufanda", "bufandes", "bufandeta"],
    en: ["scarf", "scarves", "neck scarf", "silk scarf"],
    ja: ["マフラー", "襟巻き", "スカーフ", "えりまき"],
  },
  draw(frame) {
    const { t, em, ink, accent } = frame;
    sketch(frame, (c, fade, half) => {
      const stretch = ease(0.01, 0.38, t);
      const cinch = pulse(t, 0.443, 0.113);
      const flutter = Math.sin(15 * t);
      const span = Math.min(half + 6, 190);
      ink({
        y: -em * (0.057 * cinch + 0.013 * flutter * fade),
        scaleX: 1 - 0.052 * cinch,
        scaleY: 1 + 0.042 * cinch,
      });
      const knot = -0.42 * span;
      const left = knot - 0.58 * span * stretch;
      const right = knot + 1.42 * span * stretch;
      const y = 71 - 6 * cinch;
      line(
        c,
        "#8d2849",
        21,
        [left, 52],
        [left + 1, y + 18, right - 5, y + 18, right, 52],
      );
      line(
        c,
        accent,
        18,
        [left, 48],
        [left + 1, y + 16, right - 5, y + 16, right, 48],
      );
      line(
        c,
        "#ffadaa",
        4,
        [left + 3, 47],
        [left + 6, y + 9, right - 8, y + 9, right - 3, 47],
      );
      c.translate(knot, y + 4);
      function tail(length, depth, angle, color) {
        c.save();
        c.rotate(angle);
        const point = (u) => [
          length * u,
          depth * u + (4 * flutter - 5) * stretch * Math.sin(tau * u),
        ];
        const spine = Array.from({ length: 21 }, (_, i) => point(i / 20));
        const [x, end] = point(1);
        for (let i = -1; i <= 1; i++) {
          line(
            c,
            "#ffd796",
            4,
            [x - 2, end + 9 * i],
            [x + 12, end + 10 * i + 6 * flutter],
          );
        }
        c.lineCap = "butt";
        line(c, "#912747", 27, ...spine);
        line(c, color, 23, ...spine);
        for (const u of [0.61, 0.78, 0.92]) {
          const [a, b] = point(u);
          const slope =
            (point(u + 0.01)[1] - point(u - 0.01)[1]) /
            Math.max(0.01, length * 0.02);
          const dy = 11 / Math.hypot(1, slope);
          const dx = -slope * dy;
          line(c, "#ffe4b0", 5, [a - dx, b - dy], [a + dx, b + dy]);
        }
        c.restore();
      }
      tail(46 * stretch, 4, 1.07 + 0.15 * flutter, "#d13452");
      tail(
        Math.min(127, 1.42 * span + 33) * stretch,
        30 + 10 * flutter,
        0.045,
        accent,
      );
      c.rotate(-0.34 + 0.1 * flutter);
      c.scale(0.66 + 0.34 * stretch + 0.1 * cinch, 0.66 + 0.34 * stretch);
      path(
        c,
        "#ff746e",
        "#a93150",
        3,
        [-18, -12],
        [-6, -20, 14, -16, 20, -10],
        [20, 6, 15, 17],
        [-4, 21, -20, 10],
        [-22, -5, -18, -12],
      );
      line(c, "#ffe5af", 5, [-7, -13], [-10, -1, -7, 13]);
    });
  },
};

const sneakers = {
  id: "sneakers",
  color: "#ff7055",
  duration: 2130,
  words: {
    es: ["zapatillas", "zapatilla", "zapatillas de deporte", "zapatillitas"],
    ca: ["vambes", "vamba", "sabatilles", "sabatilles d’esport"],
    en: [
      "sneakers",
      "sneaker",
      "trainers",
      "high-tops",
      "tennis shoes",
      "running shoes",
    ],
    ja: ["スニーカー", "運動靴", "ズック靴", "うんどうぐつ", "ずっくぐつ"],
  },
  draw(frame) {
    const { t, ink, em, accent } = frame;
    sketch(frame, (c, fade, half) => {
      const slide = ease(0.01, 0.26, t);
      const loops = ease(0.18, 0.47, t);
      const tug = pulse(t, 0.553, 0.095);
      const spring = pulse(t, 0.676, 0.113);
      const depart = ease(0.78, 1, t);
      ink({
        scaleX: 1 - 0.064 * tug + 0.022 * spring,
        x: em * 0.085 * (slide - 1 + depart) * fade,
        y: em * (0.054 * tug - 0.032 * spring),
      });
      const size = Math.min(1, (half + 50) / 114);
      c.translate((-44 * (1 - slide) + 44 * depart) * size, 136);
      c.scale(size, size);
      oval(c, "#d37e6552", 0, 4, 67, 5);
      c.rotate(
        -0.15 * (1 - slide) + 0.08 * tug - 0.095 * spring + 0.18 * depart,
      );
      c.scale(1, 1 - 0.055 * tug);
      shape(
        c,
        "#ba3c55",
        [-56, -15],
        [-55, -64],
        [-25, -55, -15, -67],
        [3, -57, 1, -40],
        [26, -28],
        [64, -24, 64, -7],
      );
      shape(
        c,
        accent,
        [-56, -11],
        [-57, -55],
        [-35, -45, -15, -58],
        [1, -32, 27, -29],
        [60, -27, 65, -12],
        [27, -1, -33, -5, -56, -11],
      );
      line(c, "#ffeeba", 6, [-54, -62], [-30, -53, -16, -64]);
      shape(c, "#862e50", [-55, -35], [-40, -31, -39, -11], [-55, -10]);
      oval(c, "#fff5cd", -30, -32, 10, 10);
      oval(c, "#356f89", -30, -32, 5, 5);
      shape(
        c,
        "#fff2cf",
        [25, -10],
        [27, -32, 42, -28],
        [56, -26, 65, -13, 63, -11],
      );
      shape(
        c,
        "#fff2cf",
        [-58, -17],
        [-13, -14, 39, -7, 65, -16],
        [69, 1, 54, 1],
        [-3, 4, -55, -2],
        [-60, -4, -58, -17],
      );
      line(c, "#863456", 3, [-52, -8], [-15, -6, 50, 0, 60, -8]);
      for (const [x, y] of [
        [-11, -46],
        [0, -37],
        [12, -30],
      ]) {
        oval(c, "#773e51", x, y, 4.5, 4.5);
        line(c, "#fff9dc", 4, [x, y], [x + 9, y - 9]);
      }
      c.translate(-3, -55);
      c.scale(1 + 0.25 * tug - 0.1 * spring, 1 - 0.17 * tug);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        line(
          c,
          "#fff5cd",
          4,
          [0, 0],
          [15, -5, 18, 12 + 5 * spring, 29 + 5 * tug, 8 + 9 * spring],
        );
        c.scale(loops, loops);
        line(c, "#fff5cd", 4.5, [0, 0], [28, -39, 42, 0, 0, 0]);
        c.restore();
      }
      oval(c, "#ffcf69", 0, 0, 5, 5);
    });
  },
};

const dress = {
  id: "dress",
  color: "#ff85b8",
  duration: 2410,
  words: {
    es: ["vestido", "vestidos", "vestidito", "vestido de novia"],
    ca: ["vestit", "vestits", "vestidet", "vestit de núvia"],
    en: ["dress", "dresses", "sundress", "gown", "wedding dress"],
    ja: [
      "ワンピース",
      "ドレス",
      "サマードレス",
      "ウェディングドレス",
      "ウエディングドレス",
    ],
  },
  draw(frame) {
    const { t, em, count, glyph, ink, accent } = frame;
    sketch(frame, (c, fade) => {
      const gather = pulse(t, 0.145, 0.13);
      const turn = ease(0.14, 0.77, t);
      const flare = Math.sin(Math.PI * turn);
      const sway =
        -0.3 * gather +
        0.51 * Math.sin(tau * turn) -
        0.16 * pulse(t, 0.81, 0.12);
      ink({ rotate: 0.064 * sway, x: 0.078 * em * sway });
      for (let i = 0; i < count; i++) {
        const phase = (i + 0.5) / count;
        glyph(i, { y: 0.062 * em * flare * Math.sin(tau * (phase - turn)) });
      }
      c.translate(-20 * sway, 65 + 4 * gather);
      c.rotate(-sway * 0.52);
      c.scale(0.89 + 0.22 * fade, 1.035);
      const width = 35 + 23 * flare - 4 * gather;
      const trail = 20 * sway;
      c.save();
      c.scale(0.71 + 0.29 * Math.abs(Math.cos(tau * turn)), 1);
      shape(
        c,
        "#f6599b",
        [-12, 33],
        [-18, 17],
        [-28, 22],
        [-34, 11],
        [-28, 0, -12, -1],
        [-9, 15, 9, 15, 12, -1],
        [29, 1, 34, 11],
        [28, 22],
        [18, 17],
        [12, 33],
      );
      line(c, "#ffe6bd", 4, [-12, 0], [-5, 15, 6, 15, 12, 0]);
      c.restore();
      c.translate(0, 29);
      c.save();
      c.transform(1, 0, trail / 47, 1, 0, 0);
      const left = 48 + 4 * Math.sin(tau * turn);
      const right = 96 - left;
      shape(
        c,
        "#b6366d",
        [-width, left - 5],
        [0, 66, width, right - 5],
        [0, 26],
      );
      shape(
        c,
        accent,
        [-13, 0],
        [-21, 19, -width, left - 6],
        [-width * 0.54, left + 1, 0, 50],
        [width * 0.54, right + 1, width, right - 6],
        [21, 19, 13, 0],
      );
      for (const offset of [-1, 1]) {
        const fold = 0.52 * width * offset;
        shape(c, "#da427d", [offset * 8, 0], [fold - 6, 47], [fold + 6, 47]);
      }
      for (let row = 0; row < 2; row++) {
        for (let k = 0; k < 8; k++) {
          const a = tau * (k / 8 + turn + row / 16);
          if (Math.cos(a) <= 0) continue;
          oval(
            c,
            "#fff3d0",
            (13 + (width - 19) * (0.33 + row * 0.43)) * Math.sin(a),
            14 + 18 * row + 2 * Math.cos(a),
            4 * Math.cos(a),
            3.7,
          );
        }
      }
      line(c, "#ffe0b4", 4, [-width, left - 6], [0, 56, width, right - 6]);
      c.restore();
      line(c, "#743063", 7, [-13, 1], [0, 4, 13, 1]);
      oval(c, "#ffc85a", 10 * Math.sin(turn * tau), 2, 5, 5);
    });
  },
};

const glasses = {
  id: "glasses",
  color: "#75f3d6",
  duration: 2010,
  words: {
    es: ["gafas", "anteojos", "lentes", "gafas de sol", "lentes de sol"],
    ca: ["ulleres", "ulleretes", "ulleres de sol"],
    en: ["sunglasses", "glasses", "spectacles", "eyeglasses"],
    ja: ["眼鏡", "めがね", "サングラス", "伊達眼鏡", "だてめがね"],
  },
  draw(frame) {
    const { t, em, ink, glyph, count, accent, ruby } = frame;
    sketch(frame, (c, fade, half) => {
      const tilt = 1 - ease(0.08, 0.34, t) - 0.18 * pulse(t, 0.385, 0.085);
      const gleam = ease(0.28, 0.79, t);
      const fit = Math.min(1, (half + 48) / 86, ruby ? 0.81 : 1);
      ink({ rotate: -0.05 * tilt * fade, y: em * 0.03 * pulse(t, 0.31, 0.07) });
      for (let i = 0; i < count; i++) {
        const shine = pulse(gleam, (i + 0.5) / count, 0.29);
        glyph(i, {
          scale: 1 + 0.058 * shine,
          color: `rgb(${Math.round(219 + 36 * shine)},255,${Math.round(119 + 136 * shine)})`,
        });
      }
      c.translate(0, (ruby ? -125 : -82) - 8 * tilt);
      c.rotate((ruby ? -0.145 : -0.24) * tilt);
      c.scale(fit, fit * (0.68 + 0.32 * fade));
      line(c, accent, 7, [-17, -5], [0, -23, 17, -5]);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        line(
          c,
          "#2f9f92",
          7,
          [71, -12],
          [55 - 40 * tilt, -28],
          [50 - 43 * tilt, -26],
        );
        shape(c, accent, [62, -20], [83, -21], [80, -9], [66, -6]);
        const lens = [
          [9, -15],
          [22, -24, 52, -24, 73, -18],
          [73, 8, 67, 21, 48, 22],
          [24, 24, 13, 16, 9, -15],
        ];
        path(c, "#19204f", accent, 6, ...lens);
        c.save();
        c.clip();
        shape(c, "#46469d", [6, 9], [37, -9, 52, 12, 75, 0], [75, 25], [6, 25]);
        const x = side * (-103 + 206 * gleam);
        c.translate(x, 0);
        c.transform(1, 0, -0.45 * side, 1, 0, 0);
        line(c, "#d2faff", 12, [0, -30], [0, 30]);
        line(c, "#d2faff", 5, [14, -30], [14, 30]);
        c.restore();
        oval(c, "#fff6c1", 76, -15, 3.1, 3.1);
        c.restore();
      }
    });
  },
};

const glove = {
  id: "glove",
  color: "#b496ff",
  duration: 2080,
  words: {
    es: ["guante", "guantes", "manopla", "manoplas"],
    ca: ["guant", "guants", "manyopla", "manyoples"],
    en: ["glove", "gloves", "mitten", "mittens"],
    ja: [
      "ミトン",
      "手袋",
      "手ぶくろ",
      "毛糸の手袋",
      "てぶくろ",
      "けいとのてぶくろ",
    ],
  },
  draw(frame) {
    const { t, em, glyph, count, accent } = frame;
    sketch(frame, (c, fade) => {
      const lift = ease(0.02, 0.22, t) - ease(0.77, 0.98, t);
      const swing = lift * Math.sin(((t - 0.18) * tau) / 0.31);
      const angle = 0.48 * swing - 0.24 * (1 - lift);
      for (let i = 0; i < count; i++) {
        const lag = 0.06 + (0.064 * i) / count;
        const answer = fade * lift * Math.sin(((t - lag - 0.18) * tau) / 0.31);
        glyph(i, {
          x: 0.031 * em * answer,
          rotate: 0.063 * answer,
          y: -0.032 * em * Math.abs(answer),
        });
      }
      c.translate(0, 145 + 6 * (1 - lift));
      for (const side of [-1, 1]) {
        const echo = pulse(Math.abs(swing), 1, 0.36);
        c.save();
        c.scale(side, 1);
        c.globalAlpha *= echo * (swing * side > 0 ? 1 : 0.45);
        line(c, "#ffe3ab", 4, [53, -72], [64, -65, 65, -52]);
        line(c, "#e6b5fc", 3, [67, -78], [74, -71, 76, -63]);
        c.restore();
      }
      c.rotate(angle);
      c.scale(0.78 + 0.22 * lift, 0.81 + 0.19 * lift);
      path(
        c,
        accent,
        "#f2dbff",
        2.6,
        [-19, -11],
        [-26, -41, -32, -85, -4, -87],
        [16, -90, 24, -76, 19, -49],
        [28, -67, 45, -61, 40, -46],
        [39, -35, 20, -27, 19, -11],
      );
      shape(
        c,
        "#8157cb",
        [-19, -11],
        [-27, -46, -23, -63],
        [-19, -35, -6, -17],
      );
      line(c, "#e8c6ff", 4, [-15, -66], [-14, -76, -6, -77]);
      line(c, "#8753bb", 4, [20, -47], [17, -41, 20, -38]);
      line(
        c,
        "#ffecb7",
        6,
        [-23, -51],
        [-14, -44],
        [-5, -52],
        [4, -44],
        [13, -51],
      );
      for (let x = -14; x <= 4; x += 9) oval(c, "#fff6de", x, -35, 2.4, 3);
      path(
        c,
        "#ff9f83",
        "#742f75",
        3,
        [-21, -19],
        [21, -19],
        [28, -18, 24, -3],
        [20, 2, -20, 2],
        [-26, 1, -26, -16, -21, -19],
      );
      for (let x = -16; x <= 16; x += 8)
        line(c, "#ffdeae", 3, [x, -14], [x, -5]);
    });
  },
};

const zipper = {
  id: "zipper",
  color: "#72c9ff",
  duration: 2220,
  words: {
    es: ["cremallera", "cremalleras", "zíper"],
    ca: ["cremallera", "cremalleres"],
    en: ["zipper", "zippers", "zipped up", "unzipped"],
    ja: ["ファスナー", "チャック", "ジッパー"],
  },
  draw(frame) {
    const { t, em, glyph, count, accent } = frame;
    sketch(frame, (c, fade, half) => {
      const track = Math.min(half + 8, 187);
      const progress = ease(0.12, 0.765, t);
      const slider = track * (2 * progress - 1);
      const clink = pulse(t, 0.788, 0.049);
      const pull = pulse(t, 0.444, 0.334);
      const swing = 1.13 * pull - 0.44 * pulse(t, 0.833, 0.066);
      for (let i = 0; i < count; i++) {
        const place = (i + 0.5) / count;
        const click = pulse(place, progress, 0.15) * fade;
        const gap = ease(progress - 0.1, progress + 0.1, place) * fade;
        glyph(i, {
          x: em * (place - 0.5) * 0.105 * gap,
          y: em * (0.048 * click - 0.018 * clink),
          scaleY: 1 - 0.06 * click,
        });
      }
      const teeth = Math.max(5, Math.round(track / 6.6));
      const pitch = (2 * track) / teeth;
      c.translate(0, 86);
      function gapAt(x) {
        return 9 + ease(0, track * 1.25, x - slider) * (19 + 2 * pull);
      }
      for (const side of [-1, 1]) {
        const strip = Array.from({ length: teeth + 1 }, (_, i) => {
          const x = -track + i * pitch;
          return [x, side * gapAt(x)];
        });
        line(c, "#1c507c", 14, ...strip);
        line(c, accent, 4, ...strip.map(([x, y]) => [x, y + 4 * side]));
        for (let i = 0; i < teeth; i++) {
          const x = -track + (i + 0.5 + side * 0.23) * pitch;
          const edge = side * gapAt(x);
          line(
            c,
            "#eef1ff",
            Math.min(5, pitch * 0.43),
            [x, edge - side * 2],
            [x, edge - side * 9],
          );
        }
      }
      c.translate(slider, 0);
      path(
        c,
        "#ffb93d",
        "#603651",
        3,
        [-16, -10],
        [9, -18],
        [17, -16, 17, 0],
        [17, 17, 9, 18],
        [-16, 10],
        [-21, 0, -16, -10],
      );
      line(c, "#fff6bc", 4, [-12, -7], [8, -13]);
      c.rotate(swing);
      path(
        c,
        "#ffca58",
        "#864545",
        3,
        [-6, -2],
        [6, -2],
        [11, 38],
        [13, 49, -11, 45],
        [-11, 36],
      );
      line(c, "#7c3c45", 8, [0, 28], [0, 37]);
      line(c, "#ffe9a5", 3, [-6, 24], [-6, 40]);
      oval(c, "#fff6c2", 0, 1, 5.3, 6);
    });
  },
};

const pocket = {
  id: "pocket",
  color: "#5caff5",
  duration: 2260,
  words: {
    es: ["bolsillo", "bolsillos", "bolsillito"],
    ca: ["butxaca", "butxaques", "butxaqueta"],
    en: ["pocket", "pockets", "back pocket", "coat pocket"],
    ja: [
      "ポケット",
      "胸ポケット",
      "むねぽけっと",
      "ポッケ",
      "ポケットの中",
      "ぽけっとのなか",
    ],
  },
  draw(frame) {
    const { t, em, ink, accent } = frame;
    sketch(frame, (c, fade) => {
      const pinch = pulse(t, 0.175, 0.104);
      const leap = Math.max(0, 1 - ((t - 0.461) / 0.236) ** 2);
      const catchCoin = pulse(t, 0.69, 0.07);
      const rebound = pulse(t, 0.777, 0.09);
      ink({
        y: em * (-0.073 * leap + 0.054 * catchCoin - 0.028 * rebound),
        scaleX: 1 - 0.024 * pinch + 0.037 * catchCoin,
        scaleY: 1 + 0.035 * leap - 0.057 * catchCoin,
      });
      c.translate(0, 94 + 2 * pinch + 4 * catchCoin - 4 * rebound);
      c.rotate(0.075 * (rebound - catchCoin) - 0.04 * leap);
      c.scale(1.14, 1.07);
      oval(c, "#293c76", 0, 2, 43, 9 + 4 * catchCoin);
      c.save();
      c.translate((t - 0.461) * 114 * leap, 18 - 44 * leap - 10 * rebound);
      c.rotate(-0.28 + 0.64 * leap);
      const turn = Math.cos((t - 0.464) * tau * 3.45);
      const radius = 16 * Math.abs(turn);
      oval(c, "#d26a2b", 3, 0, Math.max(radius, 3.5), 17);
      oval(c, "#ffca46", 0, 0, Math.max(radius, 2), 17);
      c.scale(turn, 1);
      oval(c, "#f49322", 0, 0, 11, 12);
      line(c, "#fff4a9", 3.5, [-12, -5], [-9, -13, 0, -14]);
      shape(
        c,
        "#fff4ac",
        [0, -9],
        [2, -2],
        [9, 0],
        [2, 2],
        [0, 9],
        [-2, 2],
        [-9, 0],
        [-2, -2],
      );
      c.restore();
      c.scale(
        1 + 0.115 * catchCoin - 0.095 * pinch,
        1 + 0.025 * pinch - 0.093 * catchCoin,
      );
      path(
        c,
        "#3967be",
        accent,
        3,
        [-43, 0],
        [-19, 9, 22, 9, 43, 0],
        [39, 43],
        [4, 63, 0, 62],
        [-5, 63, -39, 43],
      );
      shape(c, "#4789df", [-42, 1], [0, 8], [-23, 46], [-38, 39]);
      line(c, accent, 6, [-40, 5], [0, 18, 40, 5]);
      line(
        c,
        "#ffd583",
        2.5,
        [-37, 10],
        [-34, 39],
        [0, 56],
        [34, 39],
        [37, 10],
      );
      line(c, "#92d9ff", 3, [-33, 21], [-9, 20, 0, 35], [9, 20, 33, 21]);
      for (const side of [-1, 1]) oval(c, "#ffca68", side * 36, 8, 4, 4);
      shape(c, "#ff694f", [33, 14], [45, 12], [45, 26], [33, 29]);
    });
  },
};

export default [hat, scarf, sneakers, dress, glasses, glove, zipper, pocket];

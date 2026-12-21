function flavour(id, color, duration, draw, words) {
  return { id, color, duration, draw, words };
}

export default [
  flavour("coffee", "#ffbb87", 2380, pourCoffee, {
    es: ["café", "cafés", "cafecito", "capuchino", "café con leche"],
    ca: ["cafè", "cafès", "cafetó", "caputxino", "cafè amb llet"],
    en: ["coffee", "coffees", "espresso", "latte", "cappuccino", "iced coffee"],
    ja: ["珈琲", "コーヒー", "カプチーノ", "カフェラテ", "アイスコーヒー"],
  }),
  flavour("honey", "#ffc54a", 2280, spinHoney, {
    es: ["miel", "mieles", "miel de azahar"],
    ca: ["mel", "mels", "mel de romaní"],
    en: ["honey", "honeycomb", "honeyed"],
    ja: ["蜂蜜", "はちみつ"],
  }),
  flavour("cherry", "#ff5678", 2060, swingCherries, {
    es: ["cerezas", "cereza", "guinda", "guindas"],
    ca: ["cireres", "cirera", "cirereta", "cireretes"],
    en: ["cherries", "cherry", "cherry-red"],
    ja: ["さくらんぼ", "チェリー"],
  }),
  flavour("bread", "#ffcb73", 1980, popToast, {
    es: ["pan", "panes", "tostada", "tostadas", "panecillo", "panecillos"],
    ca: ["pa", "pans", "torrada", "torrades", "panet", "panets"],
    en: ["bread", "toast", "loaf", "loaves"],
    ja: ["パン", "トースト", "食パン", "しょくぱん"],
  }),
  flavour("lemon", "#ffeb60", 1840, squeezeLemon, {
    es: ["limón", "limones", "limonada"],
    ca: ["llimona", "llimones", "llimonada"],
    en: ["lemon", "lemons", "lemonade"],
    ja: ["檸檬", "レモン", "レモネード"],
  }),
  flavour("wine", "#ff7595", 2110, toastWine, {
    es: [
      "vino tinto",
      "vinos",
      "vino blanco",
      "vino rosado",
      "copa de vino",
      "botella de vino",
      "brindis",
    ],
    ca: [
      "vi negre",
      "vins",
      "vi blanc",
      "vi rosat",
      "de vi",
      "el vi",
      "brindis",
    ],
    en: ["wine", "wines", "merlot", "champagne"],
    ja: [
      "赤ワイン",
      "白ワイン",
      "しろわいん",
      "ワイン",
      "乾杯",
      "シャンパン",
      "あかわいん",
      "かんぱい",
    ],
  }),
  flavour("icecream", "#ffa4ca", 2440, scoopIce, {
    es: ["helado", "helados", "cucurucho"],
    ca: ["gelat", "gelats", "cucurutxo"],
    en: ["ice cream", "ice creams", "ice-cream", "icecream", "gelato"],
    ja: ["アイス", "アイスクリーム", "ジェラート", "ソフトクリーム"],
  }),
  flavour("chocolate", "#d89369", 2250, unwrapBar, {
    es: ["chocolate", "chocolates", "bombón", "bombones", "cacao"],
    ca: ["xocolata", "xocolates", "bombons", "cacau"],
    en: ["chocolate", "chocolates", "cocoa", "cacao"],
    ja: ["チョコ", "チョコレート", "カカオ"],
  }),
];

const { sin, cos, PI } = Math;
const tau = 2 * PI;
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const bump = (t, at, spread) => Math.exp(-Math.pow((t - at) / spread, 2));
function tint(rgb, a) {
  return (
    "rgb(" +
    [219, 255, 119].map((v, i) => Math.round(v + (rgb[i] - v) * a)).join(",") +
    ")"
  );
}

function table({ ctx: c, t, em, w }, paint) {
  const alpha = ease(t, 0, 0.12) * ease(t, 1, 0.85);
  if (!alpha) return;
  const unit = em / 32;
  c.save();
  c.scale(unit, unit);
  c.globalAlpha *= alpha;
  c.lineCap = c.lineJoin = "round";
  paint(c, alpha, unit, w / unit);
  c.restore();
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function tile(c, color, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function path(c, color, width, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const segment of segments) {
    if (segment.length === 2) c.lineTo(...segment);
    else if (segment.length === 4) c.quadraticCurveTo(...segment);
    else c.bezierCurveTo(...segment);
  }
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
}

function pourCoffee(frame) {
  const { t, count, glyph, accent } = frame;
  table(frame, (c, alpha, unit, width) => {
    const travel = Math.min(width * 0.48, 36);
    const slide =
      travel * (ease(t, 0, 0.28) - 1 + ease(t, 0.77, 1)) +
      2 * bump(t, 0.29, 0.06);
    const swish = sin(21 * t - 4) * bump(t, 0.3, 0.19);
    for (let i = 0; i < count; i++) {
      const x = width * ((i + 0.5) / count - 0.5);
      const heat = alpha * bump(x, slide, 23) * (0.75 + 0.25 * cos(12 * t - i));
      glyph(i, {
        y: -unit * 2.2 * heat,
        rotate: 0.035 * heat * sin(14 * t - i),
        color: tint([255, 213, 169], heat),
      });
    }
    c.translate(slide - 2, 44);
    oval(c, "#a956383d", 2, 2.6, 24, 3.4);
    oval(c, "#b4614c", 1, 0.8, 21, 3.8);
    oval(c, accent, 1, -0.1, 21, 3);
    oval(c, "#754134", 1, -0.2, 15, 2);
    c.rotate(0.056 * swish);
    path(c, "#f8e1c2", 3.4, [11, -12], [24, -18, 23, -5, 11, -5]);
    path(
      c,
      "#d6a97d",
      0,
      [-14, -14],
      [-14, -4, -8, 1, 0, 1],
      [9, 1, 14, -5, 14, -14],
    );
    path(
      c,
      "#fff0d5",
      0,
      [-14, -14],
      [-13, -6, -9, -2, 0, -2],
      [6, -2, 10, -8, 10, -14],
    );
    path(c, "#e97b51", 1.6, [-12, -9], [-1, -5, 12, -9]);
    oval(c, "#ffefd4", 0, -14, 14.1, 4.7);
    oval(c, "#642e21", 0, -14, 12, 3.4);
    oval(c, "#b85d32", 1, -13.5, 10, 2.6, 0.085 * swish);
    path(
      c,
      "#ffd08c",
      1.25,
      [-7, -14],
      [-4, -11, 9, -13, 5, -14.3],
      [2, -15.6, -2, -14.8, -1, -14],
    );
    for (let i = -1; i <= 1; i++) {
      c.save();
      const steam = (1.6 * t + 0.28 * (i + 1)) % 1;
      c.globalAlpha *= sin(PI * steam) * 0.92;
      c.translate(i * 7 - 3 * swish, -17 - 5 * steam);
      const bend = 4 * sin(11 * t + i);
      path(c, "#ffe0b7", 1.6, [0, 0], [bend, -3, -bend, -5, 0.45 * bend, -8]);
      c.restore();
    }
  });
}

function spinHoney(frame) {
  const { t, ink, accent } = frame;
  table(frame, (c, alpha, unit) => {
    const wind = ease(t, 0, 0.26);
    const lift = ease(t, 0.2, 0.54);
    const stretch = ease(t, 0.23, 0.59);
    const release = ease(t, 0.55, 0.69);
    const splash = bump(t, 0.7, 0.063);
    const hang = alpha * (stretch - release);
    ink({
      y: unit * (2.3 * hang - 1.4 * splash),
      scaleY: 1 + 0.09 * hang - 0.045 * splash,
      color: tint([255, 196, 76], alpha * (0.45 + 0.55 * stretch)),
    });
    const x = -12 + 6 * wind + 10 * ease(t, 0.71, 1);
    const y = 33 - 5 * lift;
    const end = y + 5 + 9 * stretch + 6 * release;
    const puddle = ease(t, 0.63, 0.82);
    oval(c, "#fb8c1838", -4, 48, 18, 2.4);
    if (puddle) {
      oval(c, "#d56a16", -5, 46.5, 17 * puddle, 2.6);
      oval(c, accent, -6, 45.8, 15 * puddle, 2);
      oval(c, "#fff2ac", -11, 45.4, 5 * puddle, 0.8);
    }
    c.save();
    c.translate(x, y);
    c.rotate(-0.17 + 0.34 * (1 - wind) - 0.095 * ease(t, 0.68, 1));
    tile(c, "#d37632", 3, -2.5, 26, 5, 2.5);
    tile(c, "#ffd699", 4, -2.2, 24, 1.7, 0.85);
    oval(c, "#b85610", 0, 0, 12, 6);
    for (let i = -2; i <= 2; i++) {
      const r = 7.8 - i * i * 0.55;
      tile(c, "#ed8a1a", i * 4.8 - 2, -r, 4.1, r * 2, 2);
      tile(c, accent, i * 4.8 - 2, -r, 3.5, r * 1.64, 1.7);
      oval(
        c,
        "#fff6ad",
        i * 4.8 - 0.5,
        -r * 0.48 + 1.5 * sin(i * 0.45 + 17 * t),
        0.94,
        1.68,
      );
    }
    c.restore();
    if (t < 0.62) {
      const thin = 1.8 - 1.15 * ease(t, 0.36, 0.58);
      const gap = ease(t, 0.54, 0.62);
      path(
        c,
        accent,
        0,
        [x - 8, y + 3],
        [x - 2, y + 4, x - thin, end - 9 * gap],
        [x + thin, end - 9 * gap],
        [x + 2, y + 4, x + 8, y + 3],
      );
    }
    const drop = (1 - ease(t, 0.666, 0.72)) * (0.5 + 0.5 * stretch);
    oval(c, "#ee8514", x, end, 4 * drop, 4.9 * drop);
    oval(c, accent, x - 0.4, end - 0.9, 3.7 * drop, 4.4 * drop);
    oval(c, "#fff6ae", x - 1.8, end - 1, 1 * drop, 2 * drop);
    for (const side of [-1, 1]) {
      const arc = ease(t, 0.655, 0.87);
      oval(
        c,
        accent,
        -6 + side * (4 + 14 * arc),
        46 - 6 * sin(PI * arc),
        1.6 * sin(PI * arc),
        2 * sin(PI * arc),
        side * 0.6,
      );
    }
  });
}

function swingCherries(frame) {
  const { t, ink, accent } = frame;
  table(frame, (c, alpha, unit) => {
    const pendulum = 0.56 * sin(13 * t - 1.5) * Math.exp(-2.25 * t);
    const knock = bump(t, 0.39, 0.065);
    ink({
      rotate: pendulum * 0.19 * alpha,
      x: -pendulum * unit * 4 * alpha,
      y: unit * knock,
      color: tint([255, 165, 184], alpha * (0.42 + 0.52 * knock)),
    });
    c.translate(0, 22);
    c.rotate(pendulum);
    path(c, "#73bd59", 0, [0, 0], [7, -6, 14, -4, 21, 1], [15, 7, 7, 7, 0, 0]);
    path(c, "#c9ed82", 1.3, [0, 0], [9, 0, 15, 2]);
    path(c, "#aed362", 2, [0, -2], [0, 3]);
    for (const side of [-1, 1]) {
      c.save();
      const split =
        0.72 -
        0.28 * ease(t, 0.1, 0.39) +
        0.22 * bump(t, 0.54, 0.102) +
        0.08 * sin(23 * t) * bump(t, 0.6, 0.19);
      c.rotate(-side * split);
      const length = side === 1 ? 21 : 23;
      path(c, "#a6cf58", 1.9, [0, 0], [side * -3, 11, 0, length]);
      c.translate(0, length);
      c.rotate(side * 0.42);
      path(
        c,
        "#af174e",
        0,
        [0, -6],
        [-13, -12, -13, 8, -1, 9],
        [11, 10, 13, -11, 0, -6],
      );
      path(
        c,
        side < 0 ? accent : "#f73854",
        0,
        [0, -6],
        [-12, -11, -12, 6, -2, 6],
        [7, 7, 11, -9, 0, -6],
      );
      path(c, "#92143c", 1.4, [-2, -5], [0, -3.8, 2, -5]);
      oval(c, "#ffdbca", -4, -2, 1.7, 2.7, 0.6);
      oval(c, "#ffb39e", -5, 2, 0.83);
      c.restore();
    }
    for (const side of [-1, 1]) {
      c.save();
      c.globalAlpha *= knock;
      path(c, "#ffd3ad", 1.8, [21 * side, 20], [26 * side, 18]);
      c.restore();
    }
  });
}

function popToast(frame) {
  const { t, glyph, count, ruby, accent } = frame;
  table(frame, (c, alpha, unit) => {
    const push = bump(t, 0.23, 0.065);
    const jump = ease(t, 0.26, 0.7);
    const lift = 14 * 4 * jump * (1 - jump) + 3 * bump(t, 0.77, 0.062);
    const impact = bump(t, 0.687, 0.049);
    const dir = ruby ? 1 : -1;
    for (let i = 0; i < count; i++) {
      const f = (i + 0.5) / count - 0.5;
      const weight = 1 - 3 * f * f;
      glyph(i, {
        y: unit * dir * weight * alpha * (lift * 0.18 - push - 1.6 * impact),
        rotate: -dir * f * lift * 0.012,
        color: tint([255, 206, 134], alpha * weight),
      });
    }
    c.translate(0, ruby ? 54 : -18);
    oval(c, "#372827a1", 0, 0, 23, 2);
    tile(c, "#256e71", -18, -12, 36, 11, 5);
    oval(c, "#132927", 0, -10, 15.5, 2.7);
    c.save();
    c.beginPath();
    c.rect(-28, -46, 56, 40);
    c.clip();
    c.translate(0, -8 - lift + 3 * push);
    c.rotate(((0.19 * lift) / 14) * sin(t * 8));
    for (const crust of [true, false]) {
      if (!crust) c.scale(0.83, 0.8);
      path(
        c,
        crust ? "#c36a32" : accent,
        0,
        [-10, -3],
        [-16, -8, -10, -13, 0, -13],
        [11, -13, 16, -8, 10, -3],
        [10, 6],
        [10, 9, 7, 9],
        [-7, 9],
        [-10, 9, -10, 6],
      );
    }
    oval(c, "#ffe1a0", -1, -2, 7, 6);
    tile(c, "#fff7b9", -4, -5, 8, 6, 1.6);
    tile(c, "#ffe665", -4, -4, 8, 5, 1.6);
    for (const [x, y] of [
      [-7, -4],
      [6, -6],
      [5, 4],
      [-5, 2],
    ])
      oval(c, "#df9848", x, y, 0.95);
    c.restore();
    c.translate(0, push * 1.6 + impact);
    tile(c, "#94e5d5", -18, -10, 36, 10, 3.7);
    tile(c, "#59ada9", -17, -4.8, 34, 5.2, 2.6);
    tile(c, "#25484a", -12, -8, 2, 6, 1);
    tile(c, "#fe675f", -14, -8 + 4 * push, 6, 2.6, 1.3);
    oval(c, "#245e60", 11, -5, 3.6);
    oval(c, "#fff4bc", 11, -5, 2.3);
    path(c, "#fffad9", 1.35, [-5, -8], [5, -8]);
    for (let i = 0; i < 5; i++) {
      const a = ease(t, 0.31 + i * 0.03, 0.77 + i * 0.03);
      const side = i % 2 ? -1 : 1;
      oval(
        c,
        accent,
        side * (10 + (8 + i) * a),
        -11 + 5 * a - (11 + i) * sin(PI * a),
        1.4 * sin(PI * a),
        1.8 * sin(PI * a),
        6 * a,
      );
    }
  });
}

function squeezeLemon(frame) {
  const { t, ink, accent, ruby } = frame;
  table(frame, (c, alpha, unit) => {
    const press = ease(t, 0.195, 0.44) - ease(t, 0.52, 0.74);
    const recoil = bump(t, 0.77, 0.064);
    const shiver = sin(40 * t) * bump(t, 0.66, 0.13);
    ink({
      scaleX: 1 - 0.085 * press + 0.024 * recoil,
      scaleY: 1 + 0.065 * press,
      x: unit * shiver * 1.36,
      color: tint([255, 242, 118], alpha),
    });
    c.translate(0, ruby ? 25 : -40);
    c.save();
    c.rotate(
      -0.48 * (1 - ease(t, 0.01, 0.32)) +
        0.1 * sin(8 * t) +
        0.28 * ease(t, 0.82, 1),
    );
    c.scale(1 - 0.28 * press + 0.07 * recoil, 0.84 + 0.13 * press);
    for (const [r, color] of [
      [22, "#e4ab27"],
      [20.6, accent],
      [18, "#fffad1"],
    ]) {
      c.beginPath();
      c.arc(0, 0, r, 0, PI);
      c.fillStyle = color;
      c.fill();
    }
    for (let i = 0; i < 5; i++) {
      c.save();
      c.rotate(((i + 0.5) * PI) / 5);
      path(
        c,
        i % 2 ? "#ffbe31" : "#ffda38",
        0,
        [3, 0],
        [13, -5.6, 15, -3.7],
        [17, 0, 15, 3.7],
        [13, 5.6, 3, 0],
      );
      oval(c, "#fff5a1", 12, -1.2, 2.6, 0.8, -0.2);
      c.restore();
    }
    path(c, "#fffcd3", 2, [-21, 0], [21, 0]);
    c.restore();
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? -1 : 1;
      const q = ease(t, 0.285 + i * 0.031, 0.66 + i * 0.04);
      const r = sin(PI * q) * (i < 2 ? 1.85 : 1.35);
      c.save();
      c.translate(
        side * (13 + q * (17 - i)),
        4 + (14 + i) * q * q - (8 - i) * sin(PI * q),
      );
      c.rotate(side * (1.3 + 1.5 * q));
      oval(c, i % 3 ? accent : "#fffddd", 0, 0, r, r * 1.84);
      c.restore();
    }
  });
}

function toastWine(frame) {
  const { t, ink, accent } = frame;
  table(frame, (c, alpha, unit, width) => {
    const approach = ease(t, 0.12, 0.452) - 0.76 * ease(t, 0.465, 0.85);
    const hit = ease(t, 0.419, 0.45) * ease(t, 0.66, 0.45);
    const ring =
      sin(46 * (t - 0.45)) * ease(t, 0.425, 0.45) * ease(t, 0.78, 0.45);
    c.translate(0, 4);
    ink({
      y: -unit * 2.1 * hit,
      rotate: 0.033 * ring,
      scaleX: 1 + 0.039 * hit,
      color: tint([255, 175, 198], alpha * (0.32 + 0.66 * hit)),
    });
    for (const side of [-1, 1]) {
      c.save();
      c.translate(
        side * (13.45 + (1 - approach) * Math.min(width * 0.14, 10)),
        48 - 1.7 * approach,
      );
      c.rotate(-side * (0.235 * approach + 0.024 * ring));
      oval(c, "#b3dce6", 0, 0, 7.1, 1.6);
      path(c, "#e6f5fb", 1.8, [0, 0], [0, -13]);
      path(c, "#c9ebff42", 0, [-7, -27], [-14, -6, 14, -6, 7, -27]);
      c.save();
      c.clip();
      const sway =
        side * (2 * approach + 4 * sin(23 * t - 2) * bump(t, 0.54, 0.2));
      path(
        c,
        "#b32453",
        0,
        [-11, -20 - sway],
        [-2, -23, 11, -20 + sway],
        [11, 0],
        [-11, 0],
      );
      oval(c, accent, 0, -20, 11, 1.7, sway / 11);
      c.restore();
      path(c, "#d4f0f6", 1.4, [-7, -27], [-14, -6, 14, -6, 7, -27]);
      oval(c, "#deffff", 0, -27, 7.6, 1.5);
      oval(c, "#729aae", 0, -27, 6.2, 0.65);
      path(c, "#fff9e4", 1.56, [-5.4, -24], [-6.5, -20, -4.5, -18]);
      c.restore();
    }
    c.save();
    c.globalAlpha *= hit;
    for (const a of [-0.91, 0, 0.91]) {
      path(
        c,
        "#ffe59a",
        1.6,
        [3.8 * sin(a), 21 - 3.8 * cos(a)],
        [8 * sin(a), 21 - 8 * cos(a)],
      );
    }
    c.restore();
  });
}

function scoopIce(frame) {
  const { t, count, glyph, accent } = frame;
  table(frame, (c, alpha, unit) => {
    const land = ease(t, 0.01, 0.36);
    const rebound = ease(t, 0.36, 0.56);
    const squash = bump(t, 0.368, 0.047) + 0.45 * bump(t, 0.566, 0.043);
    const melt = ease(t, 0.57, 0.94);
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) / count;
      const soft = alpha * ease(t, 0.35 + 0.28 * x, 0.72 + 0.16 * x);
      glyph(i, {
        y: unit * (soft * (1 + sin(x * 9)) - squash * 1.7),
        scaleY: 1 + 0.06 * soft - 0.04 * squash,
        color: tint([255, 183, 212], 0.85 * soft + 0.15 * land * alpha),
      });
    }
    c.translate(0, 53);
    c.rotate(
      0.37 * (1 - land) +
        0.11 * sin(t * 16) * bump(t, 0.44, 0.16) -
        0.12 * melt,
    );
    path(c, "#e99640", 0, [-10, -19], [10, -19], [1, 0], [0, 1, -1, 0]);
    c.save();
    c.clip();
    for (let i = -2; i <= 2; i++) {
      for (const side of [-1, 1]) {
        path(
          c,
          side < 0 ? "#c26930" : "#ffe194",
          1.25,
          [-11, -10 + 6 * i - 8 * side],
          [11, -10 + 6 * i + 8 * side],
        );
      }
    }
    c.restore();
    tile(c, "#ffce71", -11, -21, 22, 4, 2);
    c.translate(-12 * (1 - land), -22 - 3 * sin(PI * rebound) + 2 * melt);
    const size = 0.28 + 0.72 * land;
    c.scale(
      size * (1 + 0.17 * squash),
      size * (1 - 0.23 * squash - 0.13 * melt),
    );
    oval(c, "#cf5684", 0, -0.8, 11.9, 10.3);
    tile(c, "#ed759b", 4, 0, 4.6, 6 + 8 * melt, 2.25);
    oval(c, accent, 6.3, 4 + 8 * melt, 2.65, 3);
    oval(c, accent, -1, -2, 10.9, 9.4);
    for (let i = -2; i <= 2; i++)
      oval(c, accent, i * 4.9, 4 - 0.28 * i * i, 3.45, 3.3);
    oval(c, "#ffd5e8", -5, -7, 4, 2, -0.53);
    for (const [x, y, a, color] of [
      [4, -7, 0.7, "#b62163"],
      [-7, 1, -0.8, "#bb3157"],
      [6, 0, -0.7, "#fff072"],
      [-2, -3, 0.4, "#48a5a9"],
      [0, 3, -0.6, "#fff6d3"],
    ]) {
      oval(c, color, x, y, 2, 0.87, a + t * 0.25);
    }
  });
}

function unwrapBar(frame) {
  const { t, count, glyph, ruby, accent } = frame;
  table(frame, (c, alpha, unit) => {
    const open = ease(t, 0.03, 0.41);
    const snap = ease(t, 0.45, 0.645);
    const flex = bump(t, 0.433, 0.065);
    const kick = bump(t, 0.548, 0.065);
    for (let i = 0; i < count; i++) {
      const right = i >= count * 0.66;
      glyph(i, {
        x: (right ? 1 : -0.33) * unit * 2 * kick,
        y: unit * ((right ? -2 : 1) * kick + flex),
        rotate: (right ? 0.05 : -0.024) * kick,
        color: tint([255, 194, 149], alpha * open),
      });
    }
    c.translate(-3, ruby ? 32 : -32);
    c.rotate(-0.24 + 0.15 * open + 0.06 * flex);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(-12 + i * 10, 0);
      if (i === 3) {
        c.translate(7 * snap, -5 * sin(PI * snap) + 4 * snap);
        c.rotate(-0.25 * flex + 0.56 * snap);
      }
      tile(c, "#632f2c", -5, -10, 10.1, 21, 1);
      for (const y of [-5, 5]) {
        tile(c, "#a95537", -4.55, y - 4.7, 9.1, 9.3, 1);
        path(
          c,
          accent,
          0,
          [-4.3, y + 4],
          [-4.3, y - 4.4],
          [4.35, y - 4.4],
          [2.56, y - 2.65],
          [-2.5, y - 2.65],
          [-2.5, y + 2.4],
        );
        path(
          c,
          "#7f3e31",
          0,
          [-4, y + 4.2],
          [4.25, y + 4.2],
          [4.25, y - 4],
          [2.5, y - 2.5],
          [2.5, y + 2.5],
          [-2.5, y + 2.5],
        );
        tile(c, "#bd7046", -2.8, y - 2.8, 5.6, 5.6, 1.1);
      }
      c.restore();
    }
    const seam = 22 - 26 * open;
    tile(c, "#da3459", -22, -11, seam + 22, 22, 1.5);
    tile(c, "#ff6474", -20, -10, seam + 20, 15, 1.5);
    for (let i = 0; i < 3; i++) {
      path(c, "#9e284b", 1, [-22 + i * 1.7, -10], [-22 + i * 1.7, 10]);
    }
    for (const side of [-1, 1]) {
      path(
        c,
        "#a8bed2",
        0,
        [seam - 1, 0],
        [seam + 4, side * 11],
        [seam - 7, side * (11 + 3 * open)],
      );
      path(
        c,
        "#edf7fd",
        0,
        [seam - 1, 0],
        [seam + 4, side * 11],
        [seam - 1, side * 10],
      );
    }
    oval(c, "#fff1b4", -11, 0, 3.6, 5, 0.52);
    path(c, "#ed996a", 1, [-10, -3], [-13, -2, -9, 2, -13, 3]);
    for (let i = 0; i < 3; i++) {
      const u = ease(t, 0.477 + i * 0.033, 0.765 + i * 0.04);
      oval(
        c,
        accent,
        13 + (i - 1) * 8 * u,
        -2 + 15 * u - 8 * sin(PI * u),
        1.6 * sin(PI * u),
        1.1 * sin(PI * u),
        i + u * 5,
      );
    }
  });
}

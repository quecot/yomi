const { PI, sin, cos, exp } = Math;
function ease(a, b, t) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, peak, width) => exp(-(((t - peak) / width) ** 2));
const mix = (a, b, k) => a + (b - a) * k;
function tint(rgb, k) {
  const base = [219, 255, 119];
  return (
    "rgb(" + rgb.map((v, i) => Math.round(mix(base[i], v, k))).join(",") + ")"
  );
}

const diamond = {
  id: "diamond",
  color: "#8ee9ff",
  duration: 1930,
  words: {
    es: ["diamante", "diamantes", "gema", "gemas"],
    ca: ["diamant", "diamants", "diamantet", "gemmes"],
    en: ["diamond", "diamonds", "gem", "gems"],
    ja: ["金剛石", "こんごうせき", "ダイヤモンド", "ダイアモンド"],
  },
  draw: cutStone,
};
const pearl = {
  id: "pearl",
  color: "#ffcdc5",
  duration: 2260,
  words: {
    es: ["perla", "perlas", "nácar"],
    ca: ["perla", "perles", "nacre"],
    en: ["pearl", "pearls", "pearly"],
    ja: ["真珠", "しんじゅ", "パール"],
  },
  draw: seashell,
};
const key = {
  id: "key",
  color: "#ffcf65",
  duration: 1950,
  words: {
    es: ["llave", "llaves", "llavero", "bajo llave"],
    ca: ["clau", "claus", "clauer", "sota clau"],
    en: ["key", "keys", "keyring", "under lock and key", "lock and key"],
    ja: ["鍵", "かぎ", "合鍵", "あいかぎ"],
  },
  draw: turnKey,
};
const mirror = {
  id: "mirror",
  color: "#a0e7f1",
  duration: 2210,
  words: {
    es: ["espejo", "espejos", "reflejo", "reflejos"],
    ca: ["mirall", "miralls", "reflex", "reflexos"],
    en: ["mirror", "mirrors", "reflection", "reflections"],
    ja: ["鏡", "かがみ", "手鏡", "てかがみ", "鏡の中", "かがみのなか"],
  },
  draw: lookingGlass,
};
const book = {
  id: "book",
  color: "#fff0b8",
  duration: 2450,
  words: {
    es: ["libro", "libros", "página", "páginas", "novela", "novelas"],
    ca: ["llibre", "llibres", "pàgina", "pàgines", "novel·la", "novel·les"],
    en: ["book", "books", "page", "pages", "novel", "novels"],
    ja: [
      "本",
      "ページ",
      "小説",
      "しょうせつ",
      "ほん",
      "絵本",
      "えほん",
      "文庫本",
      "ぶんこぼん",
    ],
  },
  draw: leafThrough,
};
const camera = {
  id: "camera",
  color: "#ffc870",
  duration: 2230,
  words: {
    es: ["cámara", "cámaras", "foto", "fotos", "fotografía", "fotografías"],
    ca: ["càmera", "càmeres", "foto", "fotos", "fotografia", "fotografies"],
    en: [
      "camera",
      "cameras",
      "photo",
      "photos",
      "photograph",
      "photographs",
      "snapshot",
      "snapshots",
    ],
    ja: ["写真", "しゃしん", "カメラ", "ポラロイド"],
  },
  draw: instantPrint,
};
const perfume = {
  id: "perfume",
  color: "#ffa1c1",
  duration: 2350,
  words: {
    es: ["perfume", "perfumes", "fragancia", "aroma", "fragancias", "aromas"],
    ca: ["perfum", "perfums", "fragància", "aroma", "fragàncies", "aromes"],
    en: ["perfume", "perfumes", "fragrance", "scent", "fragrances", "scents"],
    ja: ["香水", "こうすい", "香り", "かおり"],
  },
  draw: atomizer,
};
const thread = {
  id: "thread",
  color: "#ff646a",
  duration: 2540,
  words: {
    es: ["hilo", "hilos", "ovillo", "hilo rojo", "hilo del destino"],
    ca: ["fil", "fils", "rodet de fil", "fil vermell", "fil del destí"],
    en: [
      "thread",
      "threads",
      "spool of thread",
      "red thread",
      "thread of fate",
    ],
    ja: [
      "赤い糸",
      "糸",
      "あかいいと",
      "糸巻き",
      "いと",
      "いとまき",
      "運命の赤い糸",
    ],
  },
  draw: fate,
};

function stage({ ctx: c, em, t }) {
  c.scale(em / 32, em / 32);
  c.lineCap = c.lineJoin = "round";
  const opacity = ease(0, 0.14, t) * (1 - ease(0.78, 1, t));
  c.globalAlpha *= opacity;
  return opacity;
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function path(c, color, width, from, ...points) {
  c.beginPath();
  c.moveTo(...from);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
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
function glint(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  path(
    c,
    color,
    0,
    [0, -1.3],
    [0.1, -0.12, 1, 0],
    [0.1, 0.1, 0, 1.3],
    [-0.1, 0.1, -1, 0],
    [-0.1, -0.12, 0, -1.3],
  );
  c.restore();
}
function tracks({ count, glyph, em }, fn) {
  for (let i = 0; i < count; i++)
    glyph(i, fn(count === 1 ? 0.5 : i / (count - 1), em));
}

function cutStone(frame) {
  const { ctx: c, t, ruby } = frame;
  const alpha = stage(frame);
  const rise = ease(0.05, 0.35, t) - ease(0.72, 0.98, t);
  const spin = sin(PI * (ease(0.05, 0.84, t) * 1.7 - 0.69));
  const sweep = ease(0.24, 0.74, t);
  tracks(frame, (p, em) => {
    const k = beat(p, sweep * 1.65 - 0.325, 0.28) * alpha;
    return {
      y: (ruby ? -1 : 1) * 0.05 * em * k,
      color: tint([190, 247, 255], k),
    };
  });
  c.translate(0, (ruby ? 1 : -1) * (29 + 5 * rise));
  c.rotate(0.21 * spin);
  const size = 0.54 + 0.46 * rise + 0.1 * beat(t, 0.29, 0.09);
  c.scale(size, size);
  oval(c, "#369df329", 0, 0, 20, 12);
  const left = [-17, -3],
    right = [17, -3],
    tip = [0, 14];
  const topL = [-10, -11],
    topR = [10, -11],
    peak = [spin * 5, -11];
  const a = [-7 + spin * 4, -3],
    b = [7 + spin * 4, -3];
  path(c, "#68befc", 0, left, topL, topR, right, tip);
  path(c, "#ccfcff", 0, left, topL, a);
  path(c, "#77dcff", 0, topL, a, peak);
  path(c, "#efffff", 0, peak, a, b);
  path(c, "#4ba3ef", 0, peak, b, topR);
  path(c, "#9df1ff", 0, topR, b, right);
  path(c, "#5264be", 0, left, a, tip);
  path(c, "#7be0ff", 0, a, b, tip);
  path(c, "#347fd4", 0, b, right, tip);
  path(c, "#cdffff", 0, a, [mix(a[0], b[0], 0.41), -3], tip);
  path(c, "#edffff", 1.3, left, topL, topR);
  path(c, "#ecffff", 1, left, right);
  c.save();
  path(c, "#ffffff03", 0, left, topL, topR, right, tip);
  c.clip();
  const x = -32 + 64 * sweep;
  path(c, "#ffffff96", 5, [x - 6, 15], [x + 6, -12]);
  c.restore();
  glint(c, 12, -8, 6 * beat(t, 0.54, 0.1), "#fffce8");
  glint(c, -18, 3, 4 * beat(t, 0.37, 0.09), "#c6f9ff");
}

function seashell(frame) {
  const { ctx: c, t, ink, em } = frame;
  const alpha = stage(frame);
  const open = ease(0.1, 0.39, t) - ease(0.74, 0.97, t);
  const leap = beat(t, 0.48, 0.105) + 0.26 * beat(t, 0.69, 0.044);
  ink({
    y: -em * 0.067 * leap * alpha,
    scaleX: 1 + alpha * (0.03 * open - 0.045 * leap),
    color: tint([255, 231, 218], open),
  });
  c.translate(0, 41 + 1.6 * beat(t, 0.14, 0.08) - 1.8 * beat(t, 0.59, 0.058));
  c.rotate(0.065 * sin(PI * 4 * t));
  oval(c, "#e8628740", 0, 5, 17, 4);
  c.save();
  c.scale(1, 0.23 + 0.77 * open);
  path(
    c,
    "#ffb1a3",
    0,
    [0, 4],
    [-23, -5, -21, -16, -15, -16],
    [-15, -22, -9, -23, -6, -21],
    [-5, -28, 5, -28, 6, -21],
    [11, -24, 16, -20, 15, -16],
    [21, -16, 23, -5, 0, 4],
  );
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.rotate(i * 0.365);
    const height = 22 - Math.abs(i) * 1.9;
    path(
      c,
      i % 2 ? "#e76983" : "#fb8d97",
      0,
      [0, 2],
      [-5, -height, -5, -height, 0, -height],
      [5, -height, 5, -height, 0, 2],
    );
    path(
      c,
      "#ffe6c4",
      1.25,
      [-2.4, -height + 2],
      [-1, -height - 1, 1, -height + 1],
    );
    c.restore();
  }
  c.restore();
  oval(c, "#983c65", 0, -1, 16.5, 4);
  c.save();
  c.translate(0, -2 - 4 * open - leap * 6);
  c.scale(open, open);
  oval(c, "#ba79a4", 0, 0, 8.1);
  oval(c, "#e5d1fc", 0, -0.8, 7.5);
  oval(c, "#fff4dc", -0.7, -1.6, 6.5);
  oval(c, "#ffdcdd", 1.7, 1.3, 3.9);
  oval(c, "#ffffff", -3, -3, 2.4, 1.6, -0.68);
  oval(c, "#faffff", 3, 3.5, 1.25);
  c.restore();
  path(
    c,
    "#dd576b",
    0,
    [-18, -2],
    [-9, 1, 9, 1, 18, -2],
    [10, 11, -10, 11, -18, -2],
  );
  path(c, "#ffd4af", 2.5, [-18, -2], [-7, 2, 7, 2, 18, -2]);
  path(c, "#ff9c90", 1.5, [-8, 3], [0, 6, 8, 3]);
  glint(c, 6, -16, 4.3 * beat(t, 0.53, 0.1), "#fff9cd");
}

function turnKey(frame) {
  const { ctx: c, t, ink, em, ruby } = frame;
  const alpha = stage(frame);
  const push = ease(0.08, 0.35, t) - ease(0.72, 0.98, t);
  const roll = ease(0.48, 0.67, t) - ease(0.77, 0.96, t);
  const click = beat(t, 0.65, 0.045);
  ink({
    x: em * 0.054 * alpha * (push - roll),
    y: -0.06 * em * click,
    rotate: 0.04 * (roll - click),
    color: tint([255, 219, 123], push),
  });
  c.translate(0, ruby ? 33 : -32);
  c.rotate(-0.48 + 0.26 * push - 0.16 * click);
  c.translate(-6 + 6 * push, 0);
  const face = cos(PI * roll);
  c.save();
  c.scale(1, face);
  path(
    c,
    "#cd7536",
    0,
    [8, -1],
    [20, -1],
    [20, 10],
    [16, 10],
    [16, 6],
    [13, 6],
    [13, 8],
    [8, 8],
  );
  path(
    c,
    "#ffcb56",
    0,
    [8, -2],
    [19, -2],
    [19, 8],
    [16, 8],
    [16, 4],
    [12, 4],
    [12, 7],
    [8, 7],
  );
  c.restore();
  box(c, "#b96130", -9, -2, 30, 5.4, 2);
  box(c, "#ffcf63", -9, -2.5, 30, 4.2, 2);
  path(c, "#fff1a6", 1.4, [-3, -1.1], [18, -1.1]);
  box(c, "#e5983e", -6, -4, 4, 8, 1);
  box(c, "#ffe793", -6, -4, 2, 8, 1);
  c.save();
  c.scale(1, 0.16 + 0.84 * Math.abs(face));
  for (const [x, y] of [
    [-13, -4],
    [-17, 0],
    [-13, 4],
  ]) {
    oval(c, "#bb6131", x, y + 1, 6.4);
    oval(c, "#ffce61", x, y, 6);
    oval(c, "#86452e", x, y, 3);
    oval(c, "#222537", x, y + 0.7, 2.5);
  }
  oval(c, "#ffeea7", -11, 0, 4.1);
  oval(c, "#1b988f", -11, 0, 2.9);
  oval(c, "#bbfff6", -12, -1, 1.3);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.globalAlpha *= click;
    path(c, "#ffe3a0", 1.9, [9, side * 8], [6, side * 12]);
    path(c, "#ffcd61", 1.6, [15, side * 9], [16, side * 14]);
    c.restore();
  }
}

function lookingGlass(frame) {
  const { ctx: c, t, w, em } = frame;
  const alpha = stage(frame);
  const tilt = ease(0.1, 0.49, t) - ease(0.51, 0.92, t);
  const track = ease(0.06, 0.89, t);
  const travel = Math.min(32, (w * 12) / em);
  tracks(frame, (p, unit) => {
    const distance = p - track;
    const reflection = beat(distance, 0, 0.25) * alpha;
    return {
      y: -unit * 0.049 * reflection,
      rotate: distance * 0.43 * reflection,
      color: tint([206, 252, 255], reflection),
    };
  });
  c.translate((track * 2 - 1) * travel - 5, 32.3 - 0.6 * tilt);
  c.rotate(-0.43 + 0.41 * tilt);
  path(c, "#975043", 8, [6, 8], [16, 15, 23, 14]);
  path(c, "#ffc565", 5, [6, 8], [16, 15, 23, 14]);
  oval(c, "#ffdd8c", 23, 14, 4.5, 3.5, -0.15);
  oval(c, "#247c91", 23, 14, 2.5, 1.9, -0.15);
  oval(c, "#75e8e1", 22, 13, 1);
  c.scale(0.86 + 0.14 * tilt, 1);
  oval(c, "#aa5540", 0, 1, 13.6, 14.6);
  oval(c, "#ffdc8a", 0, 0, 13.6, 14.6);
  for (const d of [-1, 1]) {
    oval(c, "#ffcd6b", d * 5, -13, 3, 2.5);
    oval(c, "#fff3cc", d * 5, -13.6, 1.3);
  }
  oval(c, "#ffdc8a", 0, -14, 4, 3.6);
  oval(c, "#ed5f7b", 0, -14.6, 2.1);
  oval(c, "#88533e", 0, 0, 11.6, 12.3);
  oval(c, "#65badb", 0, 0, 10.7, 11.6);
  c.save();
  c.clip();
  oval(c, "#96e1eb", 0, 3, 12, 11.8);
  c.save();
  c.translate(29 * (track - 0.5), 3 + 0.9 * sin(11 * t));
  oval(c, "#4c3135", 0, 0, 10, 10);
  oval(c, "#ffbc8d", 0, 1, 8.7, 8);
  path(
    c,
    "#673b40",
    0,
    [-10, -1],
    [-5, -12, 7, -14, 9, -1],
    [3, -2, 3, -5],
    [1, -1, -6, -3],
    [-7, -1],
  );
  oval(c, "#30233a", -3.7, 0.5, 1.35, 1.85);
  if (t > 0.44 && t < 0.64) path(c, "#30233a", 1.7, [2, 1], [3.7, -1, 5, 1]);
  else oval(c, "#30233a", 3.7, 0.5, 1.35, 1.85);
  path(c, "#9c3a52", 1.6, [-2, 3.6], [0, 6, 2, 3.6]);
  c.restore();
  const stripe = -22 + 44 * ease(0.1, 0.48, t);
  c.globalAlpha *= 0.78;
  path(c, "#e6ffff", 4.5, [stripe - 7, 12], [stripe + 8, -12]);
  path(c, "#c5fbff", 1.7, [stripe, 12], [stripe + 15, -12]);
  c.restore();
  path(c, "#fff4c9", 1.5, [-12, -3], [-10, -9, -6, -10]);
  glint(c, 10, -8, 4.8 * beat(t, 0.48, 0.12), "#ffffea");
}

function leafThrough(frame) {
  const { ctx: c, t } = frame;
  const alpha = stage(frame);
  const open = ease(0.01, 0.31, t) - ease(0.81, 1, t);
  const turn = ease(0.21, 0.72, t);
  tracks(frame, (p, em) => {
    const bend = beat(p, 1.4 - turn * 1.8, 0.27) * alpha;
    return {
      y: -em * 0.06 * bend,
      rotate: -0.045 * bend,
      color: tint([255, 237, 182], bend),
    };
  });
  c.translate(0, 39 - 3 * open);
  c.scale(0.44 + 0.56 * open, 0.72 + 0.28 * open);
  c.rotate(-0.05 * sin(2 * PI * turn));
  box(c, "#225582", -4, 3, 8, 9, 3);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    path(
      c,
      "#28659d",
      0,
      [0, 11],
      [5, 8, 14, 7, 23, 10],
      [23, -5],
      [7, -9, 0, -5],
    );
    path(c, "#76cafd", 1.9, [1, 10], [10, 5, 23, 9], [23, -6]);
    path(c, "#e7a869", 0, [0, 8], [11, 3, 21, 7], [21, -7], [6, -12, 0, -5]);
    path(c, "#fff2c4", 0, [0, 6], [9, 1, 21, 5], [21, -9], [9, -13, 0, -7]);
    path(c, "#d0ae80", 1.25, [4, -5], [10, -8, 17, -6]);
    path(c, "#d0ae80", 1.25, [4, -1], [10, -4, 15, -3]);
    path(c, "#cc874d", 1, [0, 6], [0, -6]);
    c.restore();
  }
  const ribbon = ease(0.34, 0.65, t);
  path(
    c,
    "#d93c4b",
    0,
    [8, 1],
    [12, 1],
    [13, 6 + 9 * ribbon],
    [10, 3 + 9 * ribbon],
    [8, 6 + 9 * ribbon],
  );
  for (let i = 0; i < 3; i++) {
    const u = ease(0.18 + i * 0.12, 0.57 + i * 0.12, t);
    const x = cos(u * PI) * 20;
    const lift = sin(PI * u);
    const corner = 4 - lift * 10;
    const curl = x * 0.56 + 6 * lift;
    path(
      c,
      u < 0.5 ? "#ffe7a6" : "#ffefbe",
      0,
      [0, 6],
      [curl, -2 - lift * 7, x, corner],
      [x, corner - 13],
      [curl, -15 - lift * 6, 0, -7],
    );
    path(
      c,
      "#fffce8",
      1.35,
      [0, -7],
      [curl, -15 - lift * 6, x, corner - 13],
      [x, corner],
    );
    path(c, "#ce9962", 0.95, [0, 6], [curl, -2 - lift * 7, x, corner]);
  }
}

function instantPrint(frame) {
  const { ctx: c, t, w, ink, em, ruby } = frame;
  const alpha = stage(frame);
  const focus = ease(0.07, 0.29, t) - ease(0.54, 0.9, t);
  const shutter = beat(t, 0.34, 0.052);
  const print = ease(0.32, 0.54, t) - ease(0.83, 1, t);
  const spread = Math.min((w * 16) / em + 2, 17);
  ink({
    scale: 1 + 0.036 * focus - 0.058 * shutter,
    color: tint([255, 255, 231], shutter),
    rotate: -0.012 * print,
  });
  c.translate(0, ruby ? 34 : -33);
  c.save();
  c.translate(-spread * print, 1);
  c.rotate(-0.24 * print);
  c.scale(0.7 + 0.3 * print, 0.7 + 0.3 * print);
  box(c, "#faf3da", -12, -14, 24, 28, 1);
  box(c, "#33507b", -10, -12, 20, 20, 0.6);
  c.globalAlpha *= ease(0.34, 0.55, t);
  box(c, "#ee9170", -10, -12, 20, 20, 0.6);
  oval(c, "#ffdf8c", 4, -6, 3.5);
  path(c, "#6b6096", 0, [-10, 2], [-3, -6], [9, 6], [10, 8], [-10, 8]);
  path(c, "#344366", 0, [-10, 5], [0, 0, 6, 5, 10, -1], [10, 8], [-10, 8]);
  c.restore();
  c.translate(spread * print, -2 * shutter);
  c.rotate(0.105 * print - 0.13 * shutter);
  box(c, "#eb6362", -13, -14 + 2 * shutter, 7, 5, 1.4);
  box(c, "#f9ca7c", -6, -15, 15, 8, 2.2);
  box(c, "#86503f", -3, -13, 9, 4, 1.6);
  box(c, "#b26842", -18, -10, 36, 24, 4);
  box(c, "#ffe0a6", -18, -11, 36, 23, 4);
  box(c, "#dd724a", -18, -4, 36, 13, 1.5);
  box(c, "#503447", 9, -9, 7, 4, 1);
  box(c, "#f9f7cf", 10, -8, 5, 2, 0.75);
  path(c, "#a34838", 1.8, [-14, -1], [-14, 5]);
  c.save();
  c.scale(1 + 0.09 * focus, 1 + 0.09 * focus);
  oval(c, "#903f38", 0, 2, 10);
  oval(c, "#fff4cd", 0, 1, 10);
  oval(c, "#253553", 0, 1, 8);
  oval(c, "#4086a3", 0, 1, 6);
  oval(c, "#1a2036", 0, 1, 4.4 - shutter * 4);
  oval(c, "#9ff8ef", -2.7, -2, 2);
  oval(c, "#d1ffff", 3, 3.6, 1.1);
  c.restore();
  glint(c, 12, -7, 12 * shutter, "#fffce9");
}

function atomizer(frame) {
  const { ctx: c, t, w, em } = frame;
  const alpha = stage(frame);
  const puff = beat(t, 0.3, 0.08) + 0.75 * beat(t, 0.57, 0.074);
  const reach = Math.min((w * 16) / em + 13, 55);
  tracks(frame, (p, unit) => {
    const scent =
      alpha *
      (beat(t, 0.35 + p * 0.28, 0.105) + 0.56 * beat(t, 0.61 + p * 0.24, 0.08));
    return { y: -0.06 * unit * scent, color: tint([255, 204, 226], scent) };
  });
  c.translate(-reach * 0.27, 34);
  c.rotate(-0.05 * puff);
  path(c, "#f5b967", 2, [-1, -11], [-13, -17, -18, -11, -18, -6]);
  oval(c, "#cf5276", -18, -2, 5.5 - 2 * puff, 7 + 1.5 * puff, -0.13);
  oval(c, "#ff9eaa", -19 + puff, -4, 2, 3.7, 0.16);
  box(c, "#955047", -4, -14, 9, 10, 1.3);
  box(c, "#ffcf72", -4, -15, 9, 6, 1.8);
  box(c, "#ffde93", 3, -14, 6, 3, 1);
  path(c, "#fff8ce", 1.6, [-2, -13], [-2, -11]);
  path(
    c,
    "#ffd1da",
    0,
    [-4, -7],
    [-16, -6, -14, 8, -8, 13],
    [8, 13],
    [14, 8, 16, -6, 4, -7],
  );
  path(
    c,
    "#ed6998",
    0,
    [-11, 0],
    [-5, -4, 4, 4, 11, -1],
    [11, 5, 10, 8, 7, 11],
    [-7, 11],
    [-10, 8, -11, 4, -11, 0],
  );
  box(c, "#e8a95d", -6, -9, 12, 3, 1);
  oval(c, "#ffeba8", 0, 3, 5, 5.5);
  oval(c, "#ca4b7c", 0, 3, 3, 3.5);
  path(c, "#fff6ea", 1.8, [-9, 3], [-11, -3, -6, -4]);
  for (let i = 0; i < 2; i++) {
    const u = ease(0.22 + i * 0.27, 0.73 + i * 0.27, t);
    const x = 9 + (reach - 10) * u;
    c.save();
    c.globalAlpha *= sin(PI * u);
    const shade = i ? "#ffe7ae" : "#ffc1df";
    for (let j = 0; j < 10; j++) {
      const spread = (j - 4.5) / 4.5;
      const dx = (x - 9) * (0.84 + 0.21 * cos(j * 7));
      const px = 9 + dx,
        py = -12 + spread * 15 * u + 8 * u * u;
      if (j % 3 === 1)
        path(c, shade, 1.7, [px - 0.33 * dx, py - spread * 6 * u], [px, py]);
      oval(c, j % 2 ? shade : "#ffeefe", px, py, 1.7 + 0.64 * sin(j * 6), 1.55);
    }
    glint(c, x + 4, -6 + 5 * u, 4.5 * sin(PI * u), shade);
    c.restore();
  }
}

function fate(frame) {
  const { ctx: c, t, em, w } = frame;
  const alpha = stage(frame);
  const unwind = ease(0.02, 0.52, t);
  const pull = ease(0.53, 0.73, t);
  const reach = Math.min((w * 16) / em + 7, 54);
  const x = mix(1 - reach, reach - 9, unwind);
  const knot = -0.29 * reach;
  const slack = 8 * sin(PI * unwind) - 4 * beat(t, 0.67, 0.08);
  tracks(frame, (p, unit) => {
    const tension = beat(t, 0.61 + 0.12 * p, 0.07) * alpha;
    return {
      x: (0.5 - p) * unit * 0.11 * tension,
      y: unit * 0.04 * tension,
      color: tint([255, 185, 173], tension),
    };
  });
  c.translate(0, 33);
  path(
    c,
    "#ff6369",
    2.5,
    [-reach, -4],
    [-reach + 3, 11, knot - 5, 0, knot, 2],
    [mix(knot, x, 0.46), 4 + slack, x, 4],
  );
  c.save();
  c.translate(knot, 2);
  const tie = ease(0.23, 0.49, t) + 0.14 * beat(t, 0.47, 0.07) - 0.19 * pull;
  c.scale(tie, tie);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.rotate(0.11 * sin(t * 12 + s));
    path(c, "#e94755", 2.5, [0, 1], [4, 6, 9, 7, 9, 12]);
    path(c, "#ff696c", 3, [0, 0], [11, -23, 25, 0, 0, 0]);
    path(c, "#ffb19a", 1.3, [5, -7], [10, -13, 13, -9]);
    c.restore();
  }
  oval(c, "#c63049", 0, 0, 4, 3.7);
  oval(c, "#ff9182", -1, -1, 2.6);
  c.restore();
  c.translate(x, -2 - 3 * beat(t, 0.42, 0.1));
  c.rotate(0.25 - 0.58 * unwind + 0.12 * pull);
  box(c, "#aa543b", -8, -11, 16, 22, 3);
  for (const y of [-13, 8]) {
    box(c, "#d88c54", -11, y, 22, 5, 2.4);
    box(c, "#ffcf86", -11, y, 22, 3.2, 1.6);
  }
  box(c, "#b42e48", -9, -8, 18, 16, 2);
  for (let j = 0; j < 5; j++) {
    const y = -6 + j * 3;
    path(c, "#ff565d", 2.4, [-8, y + 1], [8, y - 1]);
    path(
      c,
      "#ffada2",
      1.3,
      [-5 + sin(j + unwind * 13), y],
      [-2 + sin(j + unwind * 13), y - 0.4],
    );
  }
}

export default [diamond, pearl, key, mirror, book, camera, perfume, thread];

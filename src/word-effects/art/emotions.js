const emotions = [];
export default emotions;

function add(id, color, duration, words, draw) {
  emotions.push({ id, color, duration, words, draw });
}

const sides = [-1, 1];
const { min, max, sin, cos, PI } = Math;
const mix = (a, b, u) => a + (b - a) * u;
function ease(t, from, to) {
  const u = min(1, max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
}
const envelope = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
const pulse = (t, a, b, c) => envelope(t, a, b, b, c);
const tint = (amount, r, g, b) =>
  `rgb(${Math.round(mix(219, r, amount))},${Math.round(mix(255, g, amount))},${Math.round(mix(119, b, amount))})`;

function stage(c, em, alpha) {
  c.save();
  c.scale(em / 32, em / 32);
  c.globalAlpha *= alpha;
  c.lineCap = "round";
  c.lineJoin = "round";
}

function path(c, start, segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const points of segments) {
    if (points.length === 2) c.lineTo(...points);
    else if (points.length === 4) c.quadraticCurveTo(...points);
    else c.bezierCurveTo(...points);
  }
}
function shape(c, fill, start, ...segments) {
  path(c, start, segments);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function line(c, color, width, start, ...segments) {
  path(c, start, segments);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function oval(c, fill, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, 2 * PI);
  c.fillStyle = fill;
  c.fill();
}
function wash(c, y1, y2, ...colors) {
  const paint = c.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, index) =>
    paint.addColorStop(index / (colors.length - 1), color),
  );
  return paint;
}

function drawSmile({ ctx: c, t, em, count, glyph, ink }) {
  const show = envelope(t, 0, 0.117, 0.82, 1);
  if (!show) return;
  const laugh = (u) =>
    0.82 * pulse(u, 0.097, 0.224, 0.347) +
    pulse(u, 0.36, 0.482, 0.63) +
    0.52 * pulse(u, 0.62, 0.717, 0.832);
  const open = laugh(t);
  const squeeze = pulse(t, 0.24, 0.33, 0.437) + 0.7 * pulse(t, 0.5, 0.61, 0.7);
  ink({ color: tint(show, 255, 223, 127), scaleX: 1 + 0.036 * open });
  for (let i = 0; i < count; ++i) {
    const x = count === 1 ? 0 : (i * 2) / (count - 1) - 1;
    const rise = laugh(t - 0.047 * x);
    glyph(i, {
      y: em * (0.027 * squeeze - rise * (0.068 + 0.067 * x * x)),
      rotate: -0.075 * rise * x,
      scaleY: 1 + 0.055 * rise,
    });
  }
  stage(c, em, show);
  c.translate(0, 34 - 2.1 * open + 1.4 * squeeze);
  c.rotate(0.073 * sin(7 * PI * t) * show);
  const size = 0.5 + 0.5 * show;
  c.scale(
    size * (1 + squeeze * 0.09),
    size * (0.94 + 0.09 * open - 0.115 * squeeze),
  );
  const flick = laugh(t - 0.043);
  for (const side of sides) {
    const earX = side * (11.76 + flick);
    const earY = -8.08 - 1.47 * flick;
    oval(c, "#efa15c", earX, earY, 5.66, 5.54, side * 0.57);
    oval(c, "#ffbbab", earX, earY, 3.82, 3.69);
  }
  oval(
    c,
    wash(c, -11.15, 12.56, "#ffd879", "#f7a251", "#fff1d1"),
    0,
    1.85,
    16.67,
    13.32,
  );
  shape(
    c,
    "#fff2d4",
    [-13, 7],
    [-11.8, 1.1, -4.11, 3.36, -2.83, -2.84],
    [-1.33, -6.78, 1.69, -6.73, 2.85, -2.82],
    [4.33, 3.46, 10.68, 1.14, 13, 7],
    [10.45, 17.87, -10.53, 17.38, -13, 7],
  );
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    oval(
      c,
      "#fff1cc",
      10.21 + 0.6 * squeeze,
      5.19,
      8.59 + 0.73 * squeeze,
      7.73,
      -0.24,
    );
    oval(c, "#ffaf97", 12.24, 4.13, 3.79, 2.28, -0.14);
    line(c, "#fff5e2", 0.98, [11.35, 3.57], [10.42, 4.45]);
    line(c, "#fff5e2", 0.98, [13.89, 3.48], [12.96, 4.36]);
    line(c, "#78352b", 2.09, [4.4, -0.96], [7.01, -5.28 - open, 10.13, -1.19]);
    c.restore();
  }
  const depth = 5.7 + open * 5.61;
  shape(
    c,
    "#743041",
    [-6.48, 2.12],
    [0, 4.24, 6.48, 2.12],
    [5.17, depth + 2.37, -5.17, depth + 2.37, -6.48, 2.12],
  );
  oval(
    c,
    "#ff8086",
    0,
    5.46 + open * 4.17,
    2.35 + 0.92 * open,
    0.85 + 0.6 * open,
  );
  for (const side of sides) {
    shape(
      c,
      "#fffdf3",
      [0.24 * side, 2.57],
      [2.71 * side, 2.38],
      [2.62 * side, 5.48],
      [0.21 * side, 5.48],
    );
  }
  oval(c, "#bf6056", 0, -0.35, 2.15, 1.31);
  oval(c, "#ffc0ad", -0.61, -0.82, 0.69, 0.4);
  c.restore();
}

add(
  "smile",
  "#ffd17c",
  1960,
  {
    es: [
      "sonrisa",
      "sonrisas",
      "risa",
      "risas",
      "sonreír",
      "sonrío",
      "sonríes",
      "sonríe",
      "sonriendo",
      "reír",
      "me río",
      "ríes",
      "ríe",
      "riendo",
      "alegría",
    ],
    ca: [
      "somriure",
      "somriures",
      "somric",
      "somrius",
      "somriu",
      "somrient",
      "riure",
      "ric amb tu",
      "riu amb mi",
      "riu de mi",
      "rient",
      "rialla",
      "rialles",
      "alegria",
    ],
    en: [
      "smile",
      "smiles",
      "smiled",
      "smiling",
      "laugh",
      "laughs",
      "laughing",
      "laughed",
      "joy",
      "laughter",
    ],
    ja: [
      "笑顔",
      "えがお",
      "笑う",
      "わらう",
      "笑って",
      "わらって",
      "笑った",
      "わらった",
      "笑ってる",
      "わらってる",
      "微笑み",
      "ほほえみ",
      "微笑む",
      "ほほえむ",
      "微笑",
    ],
  },
  drawSmile,
);

function teardrop(c, age, x, radius, ground) {
  if (age <= 0 || age >= 1) return;
  const grow = ease(age, 0, 0.555);
  const fall = max(0, (age - 0.54) / 0.202);
  const impact = ease(age, 0.712, 0.763);
  const r = radius * (0.24 + 0.76 * grow);
  const y = min(ground - 0.6 * r, 15.9 + 1.44 * r + 11.2 * fall * fall);
  const point = mix(14.9, y - 1.52 * r, ease(age, 0.495, 0.66));
  const splash = max(0, (age - 0.69) / 0.31);
  c.save();
  c.translate(x, 0);
  if (age < 0.763) {
    c.save();
    c.globalAlpha *= (1 - impact) * ease(age, 0, 0.097);
    c.translate(0, y);
    c.scale(r * (1 + 0.46 * impact), r * (1 - 0.66 * impact));
    const tip = (point - y) / r;
    const blue = wash(
      c,
      tip,
      1.1,
      "#76cfff88",
      "#489eff",
      "#8386f3",
      "#a1f9ff",
    );
    shape(
      c,
      blue,
      [0, tip],
      [-0.12, tip * 0.39, -1.04, -0.89, -1, 0.02],
      [-0.99, 1.34, 1, 1.34, 1, 0.01],
      [1.02, -0.75, 0.24, tip * 0.48, 0, tip],
    );
    c.lineWidth = 0.093;
    c.strokeStyle = "#b8f4ff";
    c.stroke();
    oval(c, "#e3fbff", -0.49, -0.276, 0.18, 0.38, 0.46);
    oval(c, "#ffffff", -0.577, 0.215, 0.095);
    line(c, "#a3fcff", 0.128, [-0.23, 0.76], [0.47, 0.92, 0.69, 0.23]);
    c.restore();
  }
  if (splash > 0) {
    const spread = 1 - (1 - splash) ** 2;
    const height = sin(PI * splash);
    c.save();
    c.translate(0, ground);
    c.scale(radius, radius);
    c.globalAlpha *= height;
    oval(c, "#83e8ff63", 0, 0, 2.37 * spread, 0.34);
    line(c, "#a9f8ff", 0.15, [-2.37 * spread, 0], [0, 0.72, 2.37 * spread, 0]);
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      const lip = 1.69 * spread;
      shape(
        c,
        "#6ebaff",
        [-0.07, 0.04],
        [0.54, -0.19, lip, -0.96 * height],
        [0.96 * lip, -0.38 * height, 1.76 * spread, 0.01],
      );
      oval(c, "#aef3ff", 2.31 * spread, -1.34 * height, 0.145, 0.27, 0.72);
      oval(c, "#73d4ff", 0.93 * spread, -1.93 * height, 0.16);
      c.restore();
    }
    c.restore();
  }
  c.restore();
}

function drawTears({ ctx: c, t, w, em, ink, count, glyph }) {
  const show = envelope(t, 0, 0.14, 0.795, 1);
  if (!show) return;
  const heavy = pulse(t, 0.023, 0.47, 0.671);
  const sob =
    pulse(t, 0.55, 0.644, 0.741) + 0.63 * pulse(t, 0.715, 0.767, 0.86);
  ink({
    color: tint(show, 169, 219, 255),
    y: em * (0.056 * heavy - 0.045 * sob),
    scaleY: 1 + 0.05 * heavy - 0.055 * sob,
  });
  for (let i = 0; i < count; ++i) {
    const u = count === 1 ? 0.62 : i / (count - 1);
    const tug = max(0, 1 - 3 * Math.abs(u - 0.62));
    glyph(i, {
      y: em * (0.043 * heavy * tug),
      rotate: 0.027 * sob * (u - 0.5),
    });
  }
  stage(c, em, show);
  const shut =
    0.74 * pulse(t, 0.195, 0.292, 0.36) + 0.81 * pulse(t, 0.615, 0.683, 0.79);
  const gaze = -3.5 + 3.8 * ease(t, 0.28, 0.54);
  c.translate(0, 26 + 1.7 * sob);
  c.save();
  c.translate(0, 5.6 * shut);
  c.scale(1, 1 - shut);
  shape(
    c,
    "#f2f8ff",
    [-20, 0],
    [-8, -12, 8, -12, 20, 0],
    [10, 10, -11, 11, -20, 0],
  );
  oval(c, "#4e87bf", gaze, -0.3, 8.1, 8);
  oval(c, "#262448", gaze, -0.8, 5.6, 6);
  oval(c, "#fff", gaze - 2.2, -3, 2.1, 2);
  oval(c, "#d9f5ff", gaze + 2, 2, 1.1);
  line(c, "#926e93", 2.4, [-20, 0], [-8, -12, 8, -12, 20, 0]);
  for (const side of sides)
    line(c, "#d7a3ab", 1.8, [15 * side, -4], [18 * side, -7]);
  c.restore();
  line(c, "#7de7ff", 2.7 + heavy, [-16, 3], [-11, 8, 8, 9, 16, 3]);
  c.translate(0, 0.6);
  c.scale(0.5, 0.46);
  teardrop(c, (t - 0.026) / 0.66, -19, 6.5, 40.8);
  teardrop(c, t / 0.99, 14, 10.6, 45.3);
  c.restore();
}

add(
  "tears",
  "#80d3ff",
  2190,
  {
    es: [
      "lágrimas",
      "lágrima",
      "llanto",
      "llorar",
      "lloro",
      "lloras",
      "llora",
      "llorando",
      "lloré",
    ],
    ca: [
      "llàgrimes",
      "llàgrima",
      "plor",
      "plorar",
      "ploro",
      "plores",
      "plora",
      "plorant",
    ],
    en: ["tears", "teardrop", "teardrops", "cry", "cries", "crying", "cried"],
    ja: [
      "涙",
      "なみだ",
      "泣く",
      "泣いて",
      "ないて",
      "泣いてる",
      "ないてる",
      "泣いた",
      "ないた",
      "泣かないで",
      "なかないで",
    ],
  },
  drawTears,
);

function lovebird(c, side, approach, hop, snuggle, blink, span) {
  const peach = side === 1;
  const crown = peach ? "#ffb28b" : "#7be9cd";
  const back = peach ? "#fa7394" : "#35b1b6";
  const belly = peach ? "#fff0c6" : "#e7fff1";
  c.save();
  c.scale(side, 1);
  c.translate(-(1 - approach) * span, -hop * 4.6);
  c.rotate(0.045 - hop * 0.17 + snuggle * (peach ? 0.12 : 0.065));
  c.translate(-13, 0);
  shape(
    c,
    back,
    [-6, 1],
    [-12, 6, -17, 5.3],
    [-15, 9, -10, 9],
    [-13, 11.5],
    [-4, 10],
    [2, 5],
  );
  line(c, "#ffbc66", 2.1, [-2, 11.6], [1.25, 11.6]);
  line(c, "#ffbc66", 2.1, [4, 11.6], [6.5, 11.6]);
  oval(c, back, -1, 2.3, 9.86, 9.1);
  oval(c, belly, 2.1, 3, 7.42, 7.87, 0.38);
  c.save();
  c.translate(1.7, -3.25);
  c.rotate(0.043 + 0.107 * snuggle);
  shape(
    c,
    back,
    [-4, -5],
    [-12, -12, -6, -13, -1, -8],
    [-4, -14.5, 1, -14, 2, -6.3],
  );
  oval(c, wash(c, -9, 6.2, crown, crown, belly), 0, 0, 9.2, 8.7);
  oval(c, "#fc929a", 1.1, 2.8, 3.3, 1.7, 0.14);
  if (blink < 0.85) {
    oval(c, "#443348", 3.93, -0.29, 1.46, 2.13 * (1 - blink));
    oval(c, "#ffffff", 4.28, -0.89, 0.54, 0.54 * (1 - blink));
  } else {
    line(c, "#443348", 1.4, [2, -0.44], [3.75, 2.02, 6.1, -0.44]);
  }
  c.restore();
  shape(c, "#ffc043", [8.1, -2.5], [10.8, -2.6, 13, 0], [10.8, 2.4, 8.3, 1.2]);
  shape(c, "#ee8651", [8.3, 1.2], [13, 0], [8.4, 0.09]);
  c.save();
  c.translate(-2.3, 0.53);
  c.rotate(-0.4 + 1.2 * hop + 0.17 * snuggle);
  shape(
    c,
    back,
    [1, 4.5],
    [-5, 7, -11.8, 3.8, -11.7, -1.6],
    [-8, -0.65, -3, -7.7, 1.5, -2.8],
    [4, -0.28, 1, 4.5],
  );
  line(c, crown, 1.4, [-6.8, 0.77], [-4.7, 3.3, -1, 1.6]);
  c.restore();
  c.restore();
}

function drawLove({ ctx: c, t, em, w, ink, ruby }) {
  const show = envelope(t, 0, 0.128, 0.83, 1);
  if (!show) return;
  const meet = ease(t, 0.126, 0.444);
  const cuddle =
    pulse(t, 0.408, 0.537, 0.694) + 0.53 * pulse(t, 0.633, 0.752, 0.916);
  const blink = envelope(t, 0.396, 0.459, 0.677, 0.75);
  const half = (w / em) * 16;
  const span = min(half * 0.77, 21);
  const size = min(1, (half + 18.4) / (30 + (1 - meet) * span));
  ink({
    color: tint(show, 255, 204, 194),
    scaleX: 1 - 0.036 * cuddle,
    y: (ruby ? -1 : 1) * em * (0.042 * cuddle - 0.022 * sin(PI * meet)),
  });
  stage(c, em, show);
  c.translate(0, (ruby ? 1 : -1) * (33.25 - 1.73 * cuddle));
  c.scale(size, size);
  lovebird(c, 1, meet, pulse(t, 0.128, 0.262, 0.424), cuddle, blink, span);
  lovebird(c, -1, meet, pulse(t, 0.17, 0.321, 0.445), cuddle, blink, span);
  c.restore();
}

add(
  "love",
  "#ffb8a8",
  2390,
  {
    es: [
      "amor",
      "amores",
      "amar",
      "amo",
      "amarte",
      "amarme",
      "amas",
      "amando",
      "amé",
      "te amo",
      "te quiero",
      "enamorado",
      "enamorada",
      "enamoré",
    ],
    ca: [
      "amor",
      "amors",
      "estimar",
      "estimo",
      "estimes",
      "t’estimo",
      "estimar-te",
      "estimar-me",
      "t’estimava",
      "enamorats",
      "enamorat",
      "enamorada",
    ],
    en: [
      "love",
      "loved",
      "loving",
      "loves",
      "lover",
      "lovers",
      "in love",
      "fall in love",
      "falls in love",
      "falling in love",
      "fell in love",
      "fallen in love",
      "i fall in love",
      "you fall in love",
      "we fall in love",
    ],
    ja: [
      "愛",
      "恋",
      "恋する",
      "こいする",
      "愛してる",
      "あいしてる",
      "あい",
      "こい",
      "愛している",
      "あいしている",
      "愛する",
      "あいする",
      "愛す",
      "愛して",
      "あいして",
      "愛した",
      "あいした",
      "愛し合う",
      "あいしあう",
      "愛しい",
      "いとしい",
      "恋に落ちる",
      "こいにおちる",
    ],
  },
  drawLove,
);

function hugArm(c, direction, half, reach, squeeze) {
  const near = direction === -1;
  const sleeve = near ? "#c399f6" : "#7969cc";
  const cuff = near ? "#e4caff" : "#ac9bed";
  const seam = near ? "#9063bc" : "#544798";
  const fur = near ? "#fff2db" : "#ffd3aa";
  const x = mix(-half + 5.5, 7.5, reach);
  const y = 31.7 + 1.3 * reach + (near ? 3.1 : -3.1) - 1.95 * squeeze;
  const elbow = -half - 4.1 + 3.6 * squeeze;
  c.save();
  c.scale(direction, 1);
  const start = [elbow, 22.8];
  const arc = [elbow - 1, 36, x - 17.4, y + 3.4, x - 8, y + 1.2];
  line(c, seam, 13.15, start, arc);
  line(c, sleeve, 11.1, start, arc);
  line(
    c,
    cuff,
    1.9,
    [elbow - 2.5, 20],
    [elbow - 2.8, 27.5, elbow + 1.1, 30.65],
  );
  c.translate(x, y);
  c.rotate(-1.05 * (1 - reach) - 0.08 - 0.17 * squeeze);
  c.scale(1 + 0.073 * squeeze, 1 - 0.075 * squeeze);
  shape(
    c,
    fur,
    [-9, -6.2],
    [-6.5, -12, -2.9, -13, -0.8, -11.6],
    [1, -10.7, -0.1, -8.1],
    [6.2, -10.7, 7.8, -7.1, 7.1, -5.05],
    [12.7, -5.7, 13.8, 0.4, 9.7, 1.95],
    [11.2, 6.5, 7.7, 8.7, 4.8, 7.1],
    [1.3, 10.8, -6.6, 8, -9.1, 6.1],
  );
  c.lineWidth = 1.13;
  c.strokeStyle = "#c48079";
  c.stroke();
  const pink = near ? "#ff92a1" : "#ed8190";
  oval(c, pink, 4.26, -5.2, 1.8, 1.47, -0.52);
  oval(c, pink, 8.25, -1.08, 1.73, 1.58);
  oval(c, pink, 6.39, 4.1, 1.68, 1.56, 0.24);
  shape(
    c,
    pink,
    [-5.4, -0.6],
    [-7, -5, -0.5, -5.8, 1.3, -2.65],
    [5.3, 1.9, 0.8, 6.7, -3.3, 4.5],
    [-6, 3.5, -4.2, 1.8, -5.4, -0.6],
  );
  line(c, seam, 8.2, [-10.1, -5.9], [-10.6, 5.5]);
  line(c, cuff, 6.1, [-10.1, -5.9], [-10.6, 5.5]);
  for (let i = -1; i <= 1; i++)
    line(c, sleeve, 1.28, [-12.6, 4.3 * i], [-8.6, 4.3 * i + 0.33]);
  c.restore();
}

function drawHug({ ctx: c, t, w, em, ink }) {
  const show = envelope(t, 0, 0.136, 0.85, 1);
  if (!show) return;
  const reach = (u) => envelope(u, 0.096, 0.43, 0.768, 0.979);
  const squeeze =
    pulse(t, 0.336, 0.49, 0.641) + 0.52 * pulse(t, 0.605, 0.703, 0.85);
  const release = pulse(t, 0.77, 0.875, 0.98);
  ink({
    color: tint(show, 255, 219, 186),
    scaleX: 1 - 0.073 * squeeze + 0.019 * release,
    scaleY: 1 + 0.065 * squeeze,
    y: -0.047 * em * squeeze,
  });
  stage(c, em, show);
  c.translate(0, 4.75 * (1 - show));
  const size = 0.88 + 0.12 * show;
  c.scale(size, size);
  const half = min(58, (16 * w) / em);
  hugArm(c, 1, half, reach(t), squeeze);
  hugArm(c, -1, half, reach(t - 0.056), squeeze);
  c.restore();
}

add(
  "hug",
  "#d4afff",
  2250,
  {
    es: [
      "abrazo",
      "abrazos",
      "abrazar",
      "abrazas",
      "abraza",
      "abrazarte",
      "abrazarme",
      "abrázame",
      "abrazando",
    ],
    ca: [
      "abraçada",
      "abraçades",
      "abraçar",
      "abraces",
      "abraça",
      "abraça’m",
      "abraçar-te",
      "abraçats",
    ],
    en: [
      "hug",
      "hugs",
      "hugged",
      "hugging",
      "cuddle",
      "cuddles",
      "embrace",
      "embraced",
    ],
    ja: [
      "抱擁",
      "ほうよう",
      "抱きしめて",
      "だきしめて",
      "抱きしめる",
      "だきしめる",
      "抱きしめた",
      "だきしめた",
      "ハグ",
    ],
  },
  drawHug,
);

function drawFear({ ctx: c, t, em, w, ink, count, glyph }) {
  const show = envelope(t, 0, 0.105, 0.87, 1);
  if (!show) return;
  const peek =
    envelope(t, 0.042, 0.285, 0.539, 0.68) +
    0.82 * pulse(t, 0.678, 0.803, 0.94);
  const startle = pulse(t, 0.3, 0.396, 0.574);
  const shake =
    (sin(t * 38 * PI) + 0.38 * sin(t * 57 * PI)) * pulse(t, 0.3, 0.439, 0.743);
  const glance =
    ease(t, 0.185, 0.279) -
    2 * ease(t, 0.302, 0.373) +
    1.5 * ease(t, 0.478, 0.553);
  ink({
    color: tint(show, 184, 240, 239),
    x: -0.032 * em * shake,
    y: -0.062 * em * startle,
  });
  for (let i = 0; i < count; i++) {
    const sign = i % 2 ? 1 : -1;
    glyph(i, { rotate: 0.038 * shake * sign, y: 0.028 * em * shake * sign });
  }
  stage(c, em, show);
  const hands = min(13.3, (10.5 * w) / em);
  c.save();
  c.translate(1.03 * shake + 1.54 * glance, 16.8);
  c.scale(
    0.61 + 0.39 * peek + 0.05 * startle,
    0.18 + 0.82 * peek + 0.027 * startle,
  );
  c.rotate(-0.074 * glance + 0.03 * shake);
  c.translate(0, 14);
  shape(
    c,
    wash(c, -14, 16, "#adffeb", "#68c3cb", "#5c6fb3"),
    [-1.33, -11.46],
    [2.48, -15.06, 8.38, -13.55],
    [6.42, -11.49],
    [13.94, -12.02, 17.63, -6.33],
    [14.08, -6.66],
    [18.64, -4.8, 20.41, 0.47],
    [16.22, -0.55],
    [20.19, 3.76, 18.25, 8.72],
    [15.41, 6.03],
    [15.17, 11.87, 9.74, 14.98],
    [9.26, 11.26],
    [6.6, 15.01, 2.59, 16.02],
    [2.69, 13.08],
    [-0.67, 16.55, -5.78, 16.1],
    [-4.71, 12.51],
    [-9.98, 15.04, -14.81, 12.78],
    [-12.84, 10.46],
    [-17.14, 9.32, -19.93, 4.98],
    [-17.31, 4.63],
    [-20.56, -0.95, -19.13, -4.6],
    [-16.6, -2.41],
    [-16.55, -7.43, -12.07, -9.82],
    [-12, -7.71],
    [-8.65, -13.2, -4.91, -13.58],
    [-6.17, -10.82],
  );
  for (const side of sides) {
    const x = side * 5.97;
    oval(c, "#eeffec", x, -0.29, 5.49, 6.29 + 0.61 * startle, -0.11 * side);
    oval(c, "#243555", x + glance, -0.61, 3.32 - 0.45 * startle, 4.54);
    oval(c, "#f4ffff", x + glance - 0.79, -2.64, 1.44);
    oval(c, "#91e2ff", x + glance + 0.69, 1.48, 0.76);
    oval(c, "#ffb4b5", 11.35 * side, 5.39, 2.87, 1.38, -0.19 * side);
    line(
      c,
      "#3b7792",
      1.49,
      [side * 3.37, -9.08],
      [side * 6.12, -7.04, side * 8.36, -7.43],
    );
  }
  line(
    c,
    "#243555",
    1.82,
    [-4.04, 8.4],
    [-2.27, 5.72, 0.14, 8.67 + 0.7 * shake],
    [2.21, 5.87, 4.29, 8.63],
  );
  c.restore();

  for (const side of sides) {
    c.save();
    c.translate(side * hands - 0.76 * shake, 19.88 - 1.76 * startle);
    c.rotate(-side * 0.13);
    oval(c, "#5d8ab3", 0, 0.82, 5.24, 3.81);
    for (let j = -1; j <= 1; j++) {
      oval(
        c,
        "#b3ffe7",
        2.89 * j,
        -0.31 + 0.48 * j * j,
        1.86,
        3.35 - 0.36 * j * j,
      );
    }
    c.restore();
  }
  const bead = pulse(t, 0.324, 0.472, 0.686);
  if (bead > 0) {
    c.save();
    c.translate(
      19.7 + 6.76 * ease(t, 0.33, 0.69),
      22.77 + 8.67 * ease(t, 0.48, 0.68),
    );
    c.rotate(1.15 - 0.58 * t);
    c.scale(bead, bead);
    shape(
      c,
      "#72bfff",
      [0, -6],
      [-0.8, -2.8, -6.7, 2.5, -1.2, 4.05],
      [2.96, 5.2, 5.69, 1.7, 0, -6],
    );
    oval(c, "#faffff", -1.19, 0.27, 0.76, 1.54, 0.27);
    c.restore();
  }
  c.restore();
}

add(
  "fear",
  "#a4eeeb",
  2260,
  {
    es: [
      "miedo",
      "susto",
      "temor",
      "asusta",
      "asustado",
      "asustada",
      "temo",
      "temes",
      "pánico",
    ],
    ca: ["por", "ensurt", "espanta", "espantat", "espantada", "temor", "pànic"],
    en: [
      "fear",
      "fears",
      "afraid",
      "scare",
      "scares",
      "scared",
      "frightened",
      "panic",
    ],
    ja: [
      "怖い",
      "こわい",
      "怖くて",
      "こわくて",
      "恐怖",
      "きょうふ",
      "恐れ",
      "おそれ",
      "怯えて",
      "おびえて",
    ],
  },
  drawFear,
);

function steamCloud(c, age) {
  if (age <= 0 || age >= 1) return;
  const swell = ease(age, 0, 0.47);
  const fade = 1 - ease(age, 0.51, 1);
  c.save();
  c.globalAlpha *= fade;
  c.translate(12.4 + 10.86 * swell + 2.76 * age, 1 - 8.2 * age - 2.45 * swell);
  c.rotate(-0.45 - 0.24 * age);
  c.scale(0.07 + 0.95 * swell, 0.07 + 0.95 * swell);
  shape(
    c,
    "#ffe4cc",
    [-11 * fade, 1],
    [-5, 0.05, -5.3, -1.7, -4.8, -2.5],
    [-7.1, -5.6, -3.5, -8.8, -0.6, -6.2],
    [3.85, -10, 9, -5.65, 6.62, -2.25],
    [11.7, 1.2, 7.2, 7.03, 3.2, 5.04],
    [0.46, 8.76, -5.1, 6.5, -3.32, 3.2],
    [-4.7, 0.54, -8.02 * fade, 0.84, -11 * fade, 1],
  );
  oval(c, "#fffff4", 2.23, -2.69, 3.52, 3.06);
  oval(c, "#fffff4", -1.93, -3.04, 2.08);
  c.restore();
}

function drawAnger({ ctx: c, t, em, ink }) {
  const show = envelope(t, 0, 0.117, 0.835, 1);
  if (!show) return;
  const pressure =
    envelope(t, 0.062, 0.302, 0.333, 0.513) +
    0.64 * pulse(t, 0.488, 0.636, 0.737);
  const stomp =
    pulse(t, 0.288, 0.395, 0.541) + 0.57 * pulse(t, 0.639, 0.724, 0.856);
  const rumble = pressure * sin(31.6 * PI * t);
  ink({
    color: tint(show, 255, 164, 140),
    y: em * (0.039 * pressure - 0.078 * stomp),
    x: 0.024 * em * rumble,
    scaleY: 1 - 0.047 * pressure + 0.088 * stomp,
    scaleX: 1 + 0.04 * pressure,
    rotate: 0.013 * rumble,
  });
  stage(c, em, show);
  c.translate(0.69 * rumble, 35.35 + 1.14 * pressure - 1.01 * stomp);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    steamCloud(c, (t - 0.299 - side * 0.014) / 0.362);
    steamCloud(c, (t - 0.646 + side * 0.021) / 0.306);
    c.restore();
  }
  const size = 0.54 + 0.46 * show;
  c.scale(
    size * (1 + 0.096 * pressure),
    size * (1 - 0.113 * pressure + 0.061 * stomp),
  );
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    shape(c, "#fd7057", [10, -0.1], [20, -5.8], [17, 4.75, 12, 4.67]);
    shape(c, "#ffd176", [13, -0.12], [17, -2.16], [14, 1.93]);
    c.restore();
  }
  oval(
    c,
    wash(c, -9, 12, "#ffb070", "#fb684d", "#ed5366"),
    0,
    1.86,
    14.73,
    11.71,
  );
  for (let i = -2; i <= 2; i++) {
    oval(
      c,
      i % 2 ? "#50395a" : "#613f67",
      i * 5.1,
      -9 + 0.92 * i * i,
      4.99,
      4.72,
    );
  }
  shape(
    c,
    "#ffdf72",
    [-4, -9.6],
    [-0.45, -19, 1.25, -17.67],
    [3.34, -14.79, 3.7, -9.9],
    [0, -8.44, -4, -9.6],
  );
  line(c, "#da8145", 1.34, [-1.73, -13.36], [2.03, -14.47]);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    oval(c, "#fff5c9", 6, 0.55, 3.53, 2.58, -0.35);
    oval(c, "#462844", 5.12, 0.93, 1.39, 1.79);
    line(
      c,
      "#43243e",
      2.56,
      [2.28, -0.07 + 0.55 * pressure],
      [6.98, -1.62, 9.77, -4.21],
    );
    oval(
      c,
      "#ffaf84",
      10.24,
      4.4,
      2.91 + 0.41 * pressure,
      1.53 + 0.71 * pressure,
    );
    c.restore();
  }
  const roar = 2.36 + 3.12 * stomp;
  shape(
    c,
    "#682441",
    [-6.28, 7.97],
    [-3.8, 2.16, 3.8, 2.16, 6.28, 7.97],
    [1.2, 4.97 + roar, -2.8, 4.97 + roar, -6.28, 7.97],
  );
  for (const side of sides) {
    shape(
      c,
      "#fff8df",
      [side * 1.45, 4.36],
      [side * 5.28, 5.64],
      [side * 3.94, 8.66],
    );
  }
  c.restore();
}

add(
  "anger",
  "#ff8067",
  1940,
  {
    es: [
      "rabia",
      "enfado",
      "enfadado",
      "enfadada",
      "furia",
      "la ira",
      "de ira",
      "con ira",
      "mi ira",
    ],
    ca: ["ràbia", "fúria", "ira", "enuig", "enfadat", "enfadada"],
    en: ["anger", "angry", "rage", "fury", "furious"],
    ja: [
      "怒り",
      "いかり",
      "怒る",
      "怒った",
      "怒って",
      "怒ってる",
      "おこってる",
      "腹が立つ",
      "はらがたつ",
    ],
  },
  drawAnger,
);

function drawLonely({ ctx: c, t, w, em, ink }) {
  const show = envelope(t, 0, 0.112, 0.79, 1);
  if (!show) return;
  const drag = ease(t, 0.126, 0.454);
  const rock =
    pulse(t, 0.305, 0.482, 0.614) - 0.44 * pulse(t, 0.554, 0.644, 0.763);
  const quiet = envelope(t, 0.169, 0.601, 0.792, 0.984);
  ink({
    color: tint(show, 176, 192, 236),
    opacity: 1 - 0.068 * quiet,
    x: -0.033 * em * rock,
    y: 0.045 * em * quiet,
  });
  stage(c, em, show);
  c.scale(min(1, ((16 * w) / em + 17.8) / 35.8), 1);
  oval(c, "#8899d132", 1, 47.7, 28.6, 1.56);

  c.save();
  c.translate(9.8 + 17.5 * drag + 1.9 * rock, 46.7 - Math.abs(rock));
  c.rotate(0.145 * rock);
  line(c, "#b39189", 2.31, [-5.6, -10], [-7, 0.15]);
  line(c, "#b39189", 2.31, [5.6, -10], [7, 0.15]);
  line(c, "#d5ae93", 2.15, [6.24, -10.2], [8.97, -25.37]);
  line(c, "#d5ae93", 1.86, [2.22, -10.14], [4.94, -25.35]);
  line(c, "#ffcc9d", 4.63, [4.28, -24.82], [7.01, -26.21, 10.1, -25.62]);
  line(c, "#925f7e", 4.56, [-6.97, -10.83], [6.4, -10.83]);
  line(c, "#ea9090", 2.54, [-6.82, -11.68], [6.3, -11.68]);
  c.restore();

  c.save();
  c.translate(-28, 22.7 + 1.36 * quiet);
  c.scale(1.12, 1.12);
  c.rotate(0.05 + 0.2 * quiet);
  oval(c, "#727ec3", -0.4, 12.1, 7.9, 7.7);
  line(c, "#9fafea", 4, [-4, 12], [-4, 15, 4, 13]);
  oval(c, "#fcc494", 0, 0, 7.1, 7.8);
  shape(
    c,
    "#85536e",
    [-7, 1],
    [-13, -11, 4, -13, 7, -6],
    [10, -3, 7, 1],
    [4, -4],
    [2, -2, -2, -2],
    [0, -5],
    [-4, -2, -7, 1],
  );
  for (const side of sides)
    oval(c, "#30253e", side * 3 + 1.4, 0.4 + quiet, 1, 1.5 - 0.52 * quiet);
  line(c, "#8c4457", 1.35, [-1, 5], [1, 3.4, 3, 4.7]);
  c.restore();
  line(c, "#7b77a3", 3.65, [-8.8, 33.11], [-8.8, 45.68]);
  shape(
    c,
    "#aaaadc",
    [-16.13, 47.46],
    [-10.7, 42.57, -5.44, 42.57, -1.96, 47.46],
  );
  shape(
    c,
    "#7884b2",
    [-27.2, 32.4],
    [9.7, 32.4],
    [9.7, 35.8],
    [1.41, 40.27, -18.73, 40.27, -27.2, 35.8],
  );
  oval(c, "#d2d8f5", -8.75, 32.38, 18.57, 3.37);
  oval(c, "#7588b5", -1.76, 32.64, 5.45, 1.38);
  oval(c, "#f7eeeb", -1.55, 32.04, 5.08, 1.27);
  oval(c, "#f6f7fe", -15.48, 33.11, 6.83, 1.36);

  line(
    c,
    "#ffb879",
    1.74,
    [-20.02, 26.81],
    [-25.7, 25.56, -23.04, 31.6, -18.8, 30.34],
  );
  shape(
    c,
    wash(c, 25, 33, "#ffebae", "#ffab71", "#eb7b6b"),
    [-20.89, 25.24],
    [-20.11, 35.92, -10.62, 35.92, -10.14, 25.24],
  );
  oval(c, "#ffe3ae", -15.52, 25.2, 5.39, 1.69);
  oval(c, "#8d5353", -15.52, 25.37, 4.23, 1.02);
  line(c, "#fff7cf", 1.09, [-18.89, 27.7], [-18.68, 29.12, -17.8, 29.49]);
  for (let i = 0; i < 2; ++i) {
    const wave = sin(4.15 * PI * t + 2.17 * i);
    const lean = cos(4.15 * PI * t + 2.17 * i);
    const x = -17.1 + 3.51 * i;
    c.save();
    c.globalAlpha *= (0.78 - 0.41 * i) * (1 - 0.47 * ease(t, 0.58, 0.925));
    line(
      c,
      "#ffe4cc",
      1.27 - 0.32 * i,
      [x, 23.1],
      [
        x - 3.1 * wave,
        21.04,
        x + 2.87 * lean,
        19.94,
        x + 1.45 * wave,
        16.53 + i * 1.99,
      ],
    );
    c.restore();
  }
  c.restore();
}

add(
  "lonely",
  "#adbdf2",
  2550,
  {
    es: [
      "soledad",
      "solo",
      "sola",
      "solitario",
      "solitaria",
      "a solas",
      "estoy solo",
      "estoy sola",
      "me siento solo",
      "me siento sola",
    ],
    ca: [
      "soledat",
      "tot sol",
      "tota sola",
      "sola",
      "solitari",
      "solitària",
      "estic sol",
      "estic sola",
      "em sento sol",
      "em sento sola",
      "et sents sol",
      "et sents sola",
    ],
    en: ["lonely", "alone", "solitude", "lonesome", "loneliness"],
    ja: [
      "孤独",
      "こどく",
      "ひとり",
      "一人",
      "独り",
      "寂しい",
      "さびしい",
      "さみしい",
      "淋しい",
      "寂しくて",
      "さびしくて",
      "さみしくて",
      "一人ぼっち",
      "独りぼっち",
      "ひとりぼっち",
    ],
  },
  drawLonely,
);

function drawHope({ ctx: c, t, em, ink, glyph, count }) {
  const show = envelope(t, 0, 0.101, 0.85, 1);
  if (!show) return;
  const doorway = ease(t, 0.164, 0.342);
  const light = envelope(t, 0.248, 0.48, 0.815, 0.984);
  const angle =
    1.19 * ease(t, 0.267, 0.538) +
    0.14 * pulse(t, 0.38, 0.546, 0.719) +
    0.115 * ease(t, 0.743, 0.982);
  ink({
    color: tint(light, 255, 232, 168),
    y: -0.043 * em * light,
    shadow: `0 0 ${0.51 * em}px rgba(255,215,132,${0.41 * light})`,
  });
  for (let i = 0; i < count; i++) {
    const lag = count === 1 ? 0 : i / (count - 1);
    const lift = pulse(t - lag * 0.198, 0.245, 0.418, 0.696);
    glyph(i, { y: -0.068 * em * lift, scaleY: 1 + 0.045 * lift });
  }
  stage(c, em, show);
  for (let step = 4; step >= 0; step--) {
    const rise = ease(t, 0.034 * step, 0.034 * step + 0.133);
    if (!rise) continue;
    c.save();
    c.globalAlpha *= rise;
    c.translate(-7.3 + 3.39 * step, 46.6 - 3.09 * step + 1.18 * (1 - rise));
    c.scale(0.55 + 0.45 * rise, rise);
    const left = -12.85 + 1.24 * step;
    const right = -left;
    shape(c, "#776fac", [left, 0], [right, 0], [right, 2.29], [left, 2.29]);
    shape(
      c,
      step < 2 ? "#b7b4e6" : "#d6cbea",
      [left, 0],
      [left + 4.6, -1.78],
      [right + 2.1, -1.78],
      [right, 0],
    );
    shape(
      c,
      "#464c81",
      [right, 0],
      [right + 2.1, -1.78],
      [right + 2.1, 0.6],
      [right, 2.29],
    );
    c.globalAlpha *= ease(
      t,
      0.277 + 0.036 * (4 - step),
      0.384 + 0.036 * (4 - step),
    );
    shape(
      c,
      "#ffe39d",
      [left + 1.4, 0],
      [left + 5.94, -1.78],
      [right - 0.45, -1.78],
      [right - 3.6, 0],
    );
    line(c, "#fff5c2", 0.83, [left + 1.4, 0.24], [right - 3.6, 0.24]);
    c.restore();
  }
  if (doorway > 0) {
    c.save();
    c.globalAlpha *= doorway;
    c.translate(6.34, 33.65);
    c.scale(1, doorway);
    shape(c, "#7572af", [-8.6, 0], [-8.6, -17.17], [8.4, -17.17], [8.4, 0]);
    line(c, "#d6dcff", 1.23, [-8.6, 0], [-8.6, -17.17], [8.4, -17.17]);
    c.save();
    c.shadowColor = `rgba(255,200,99,${0.94 * light})`;
    c.shadowBlur = em * 0.36;
    shape(
      c,
      wash(c, -16, 0, "#ffb451", "#ffe687", "#fff9c7"),
      [-7.25, 0],
      [-7.25, -15.9],
      [7.25, -15.9],
      [7.25, 0],
    );
    c.restore();
    const edge = 7.25 - 14.5 * cos(angle);
    const swing = 2.6 * sin(angle);
    shape(
      c,
      "#5d588e",
      [7.25, 0],
      [7.25, -15.9],
      [edge, -15.9 - 0.44 * swing],
      [edge, swing],
    );
    line(c, "#ffd274", 0.93, [edge, -15.9 - 0.44 * swing], [edge, swing]);
    oval(c, "#ffeab4", mix(edge, 7.25, 0.22), -6.06, 0.88);
    c.restore();
  }

  for (let i = 0; i < 2; i++) {
    const u = ease(t, 0.254 + 0.196 * i, 0.787 + 0.172 * i);
    const flare = (i ? 2.42 : 3.38) * sin(PI * u);
    if (flare < 0.01) continue;
    c.save();
    c.translate(-5.23 - 7.76 * u - i * 5.09, 31.26 - 12.09 * u + 1.86 * i);
    c.scale(flare, flare);
    shape(
      c,
      "#ffe9a7",
      [0, -1.3],
      [0.05, -0.13, 1, 0],
      [0.04, 0.089, 0, 1.3],
      [-0.08, 0.09, -1, 0],
      [-0.07, -0.12, 0, -1.3],
    );
    c.restore();
  }
  c.restore();
}

add(
  "hope",
  "#ffde90",
  2430,
  {
    es: ["esperanza", "fe", "ilusión", "esperanzas", "espero que"],
    ca: ["esperança", "esperances", "fe", "il·lusió", "espero que"],
    en: ["hope", "hopeful", "hoping", "hopes", "hoped"],
    ja: ["希望", "きぼう", "望み", "のぞみ", "希望の光", "きぼうのひかり"],
  },
  drawHope,
);

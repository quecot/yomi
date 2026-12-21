const { sin, cos, PI, max, min, abs } = Math;
const tau = 2 * PI;
const night = "#272342",
  cream = "#fff5d8",
  coral = "#ff625f",
  pink = "#ff689f";
const gold = "#ffc348",
  cyan = "#60daee",
  mint = "#5fedbf",
  plum = "#8f6cde";
const tan = "#eda06e",
  peach = "#ffc899",
  cocoa = "#b96c51",
  beige = "#ffe0ae";
const auburn = "#9e4143",
  coffee = "#592f41",
  indigo = "#343055",
  silver = "#d9d8ec";
const ease = (t, a, b) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, x, w) => 1 - ease(abs(t - x), 0, w);
const hold = (t, a = 0.04, b = 0.35, d = 0.71, e = 0.97) =>
  ease(t, a, b) - ease(t, d, e);
const toss = (u) => 4 * u * (1 - u);
const cycle = (t) => t - Math.floor(t);
function at(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
}
function paint(c, fill, edge, w = 2.35) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.lineWidth = w;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function oval(c, fill, x, y, rx, ry = rx, edge, w, tilt = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, tau);
  paint(c, fill, edge, w);
}
function box(c, fill, x, y, w, h, r, edge, l) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(c, fill, edge, l);
}
function path(c, fill, edge, width, start, ...points) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, edge, width);
}
function line(c, color, w, ...p) {
  path(c, null, color, w, ...p);
}
function flat(c, color, ...p) {
  path(c, color, null, 0, ...p);
}
function form(c, color, ...p) {
  path(c, color, night, 2.4, ...p);
}
function cord(c, color, w, ...p) {
  line(c, night, w + 3.6, ...p);
  line(c, color, w, ...p);
}
function burst(c, x, y, k, color = gold, tilt = 0) {
  if (k < 0.02) return;
  at(c, x, y, tilt, k);
  flat(
    c,
    color,
    [0, -1],
    [0.17, -0.16, 0.96, 0],
    [0.17, 0.16, 0, 1],
    [-0.17, 0.16, -0.96, 0],
    [-0.17, -0.16, 0, -1],
  );
  c.restore();
}
function rays(c, x, y, angle, strength, color = gold) {
  if (strength < 0.015) return;
  at(c, x, y, angle, strength);
  for (const a of [-0.75, 0, 0.75]) {
    const d = a ? 11 : 14;
    line(c, color, 3.4, [6 * cos(a), 6 * sin(a)], [d * cos(a), d * sin(a)]);
  }
  c.restore();
}
function heart(c, x, y, r, color = coral, angle = 0) {
  if (r < 0.05) return;
  at(c, x, y, angle, r / 10);
  form(c, color, [0, 10], [-21, -4, -6, -15, 0, -7], [6, -15, 21, -4, 0, 10]);
  line(c, cream, 2.3, [-7, -3], [-6, -6, -4, -6]);
  c.restore();
}
function bloom(c, x, y, r, color, angle = 0) {
  if (r < 0.05) return;
  at(c, x, y, angle, r / 10);
  for (let j = 0; j < 5; j++) {
    oval(c, color, 0, -5.4, 4, 5, night, 1.45);
    c.rotate(tau / 5);
  }
  oval(c, gold, 0, 0, 4, 4, night, 1.6);
  c.restore();
}
function bow(c, x, y, s, color, tilt = 0) {
  at(c, x, y, tilt, s);
  for (const side of [-1, 1]) {
    form(
      c,
      color,
      [0, 0],
      [side * 12, -10, side * 10, -2],
      [side * 11, 9, 0, 0],
    );
    line(c, cream, 1.8, [side * 4, -1], [side * 6, -2]);
  }
  oval(c, gold, 0, 0, 3.4, 3.4, night, 1.9);
  c.restore();
}
function face(c, mood = "grin", gaze = 0) {
  for (const s of [-1, 1]) {
    const x = 5.5 * s + gaze;
    if (mood === "laugh" || (mood === "wink" && s === 1))
      line(c, night, 2.5, [x - 2.5, 1], [x, -2.5, x + 2.5, 1]);
    else if (mood === "nap")
      line(c, night, 2.1, [x - 2, -0.8], [x, 2.2, x + 2, -0.8]);
    else {
      oval(c, night, x, 0, 1.95, 2.55);
      oval(c, "#fff", x - 0.45, -0.93, 0.71);
    }
    oval(c, "#ff816e", 8.5 * s, 3, 2.5, 1.6);
  }
  if (mood === "oh") oval(c, night, gaze, 5, 2.2, 2.55);
  else if (mood === "laugh") {
    flat(c, night, [-4, 3], [4, 3], [3.5, 10, -3, 10, -4, 3]);
    oval(c, pink, 0, 6, 2, 1);
  } else if (mood !== "nap") line(c, night, 1.8, [-2.4, 4], [0, 7, 2.4, 4]);
}
function head(c, x, y, s, angle, skin, hair, style, mood, gaze = 0, swing = 0) {
  at(c, x, y, angle, s);
  if (style === "bob" || style === "long") {
    const h = style === "bob" ? 9 : 17;
    form(
      c,
      hair,
      [-15, 0],
      [-15, -20, 15, -20, 15, -1],
      [16 + swing, h - 3, 19 + swing, h],
      [5, h + 4, -17 + swing, h],
      [-14 + swing, h - 6, -15, 0],
    );
  }
  if (style === "tails") {
    for (const d of [-1, 1]) {
      at(c, d * 12, -5, swing * 0.18 - 0.28 * d, 1);
      form(
        c,
        hair,
        [0, 0],
        [9 * d, 0, 12 * d, 11, 5 * d, 15],
        [5 * d, 9, -7 * d, 7, 0, 0],
      );
      oval(c, pink, d * 1.6, 0, 3.2, 3.2, night, 1.7);
      c.restore();
    }
  }
  if (style === "bun") oval(c, hair, -6, -13, 8, 6.4, night, 2.2);
  for (const d of [-1, 1]) oval(c, skin, 12 * d, 1, 3.1, 3.6, night, 2);
  oval(c, skin, 0, -1, 13.1, 12, night, 2.4);
  if (style === "baby") {
    line(
      c,
      hair,
      2.35,
      [-4, -9],
      [-4, -16, 4, -16, 3, -12],
      [2, -10, 0.3, -11, 0.5, -12],
    );
  } else if (style === "curly") {
    for (let i = -2; i <= 2; i++) {
      const yy = -13 + 1.35 * i * i;
      oval(c, hair, i * 5.2, yy, 5.6, 5.4, night, 1.9);
    }
    for (let i = -2; i <= 2; i++)
      oval(c, hair, i * 5.2, -13 + 1.35 * i * i, 5.6, 5.4);
    line(c, "#a46b69", 2, [-11, -10], [-9, -14, -6, -13]);
  } else if (style === "crop" || style === "beard") {
    form(
      c,
      hair,
      [-13, 0],
      [-17, -7, -11, -13],
      [-13, -16],
      [-3, -15],
      [3, -18],
      [2, -15],
      [14, -16, 14, -1],
      [8, -11, 1, -6],
      [-5, -4, -8, -8],
    );
    line(c, "#ffffff58", 2.1, [-9, -11], [-5, -13, -3, -12]);
  } else if (style === "cap") {
    form(
      c,
      coral,
      [-14, -6],
      [-13, -21, 10, -20, 13, -6],
      [19, -4],
      [15, -2, 6, -4],
      [-14, -4],
    );
    line(c, gold, 2.2, [-9, -11], [-7, -14, -4, -14]);
  } else {
    form(
      c,
      hair,
      [-13, 0],
      [-18, -21, 17, -22, 13, 0],
      [9, -1, 6, -8],
      [3, -3, -7, -4],
      [-4, -7],
      [-10, -3, -13, 0],
    );
    line(c, "#ffffff60", 2.2, [-8, -10], [-5, -13, -2, -12]);
  }
  if (style === "beard") {
    flat(
      c,
      hair,
      [-13, 1],
      [-9, 8, -5, 6],
      [0, 10, 5, 6],
      [10, 6, 13, 1],
      [10, 18, -9, 18, -13, 1],
    );
  }
  face(c, mood, gaze);
  c.restore();
}
function torso(c, x, y, s, shirt, skin = peach, tilt = 0) {
  at(c, x, y, tilt, s);
  form(
    c,
    shirt,
    [-15, 18],
    [-15, 4, -10, 0, 0, 0],
    [10, 0, 15, 4, 15, 18],
    [0, 21, -15, 18],
  );
  path(c, skin, night, 1.8, [-5, 1], [0, 12, 5, 1]);
  line(c, "#ffffff60", 2.6, [-10, 13], [-9, 8, -7, 8]);
  c.restore();
}
function arm(c, shirt, skin, start, elbow, hand, width = 5.7) {
  cord(c, shirt, width, start, elbow, hand);
  oval(c, skin, ...hand, width * 0.78, width * 0.78, night, 2);
}
function glasses(c, x, y, s = 1, angle = 0, color = "#8fe8ff4d") {
  at(c, x, y, angle, s);
  line(c, night, 2.4, [-3, 0], [3, 0]);
  for (const d of [-1, 1]) {
    oval(c, color, d * 6, 0, 4.9, 4.9, night, 2.2);
    line(c, cream, 1.6, [d * 6 - 2, -1], [d * 6 - 1, -2]);
  }
  c.restore();
}
function indexHand(c, x, y, angle, size, skin, flip = 1) {
  at(c, x, y, angle, flip * size, size);
  form(
    c,
    skin,
    [-5, 2],
    [-3, -2, 1, -3],
    [7, -9, 11, -7, 8, -3],
    [22, -3],
    [27, -3, 27, 4, 22, 4],
    [15, 4],
    [18, 6, 14, 9],
    [15, 13, 11, 13],
    [9, 17, 1, 14],
    [-5, 11],
  );
  line(c, "#b35d4c", 1.9, [8, 4], [14, 4]);
  line(c, "#b35d4c", 1.9, [8, 9], [13, 9]);
  c.restore();
}
function openPalm(c, x, y, angle, size, skin, flip = 1) {
  at(c, x, y, angle, flip * size, size);
  form(
    c,
    skin,
    [-7, 5],
    [-14, -3],
    [-16, -9, -12, -11, -8, -6],
    [-8, -15],
    [-8, -21, -3, -21, -3, -16],
    [-3, -19],
    [-3, -24, 3, -24, 3, -19],
    [3, -16],
    [4, -21, 9, -19, 9, -14],
    [9, -10],
    [11, -14, 15, -12, 14, -7],
    [12, 1, 8, 6, 4, 7],
    [-3, 7],
  );
  line(c, "#b15e4f", 1.75, [-7, -6], [-1, -5, -1, 0]);
  line(c, "#b15e4f", 1.75, [-3, -15], [-3, -9]);
  line(c, "#b15e4f", 1.75, [3, -15], [3, -9]);
  c.restore();
}
function wheel(c, x, y, r, a) {
  at(c, x, y, a, r / 10);
  oval(c, "#84ddfb6e", 0, 0, 9, 9, night, 3);
  for (let j = 0; j < 3; j++) {
    line(c, cream, 1.6, [-7, 0], [7, 0]);
    c.rotate(PI / 3);
  }
  oval(c, night, 0, 0, 2.55);
  c.restore();
}

export default [
  {
    id: "you",
    color: "#ffa48b",
    duration: 2160,
    words: {
      es: [
        "tú",
        "usted",
        "ti",
        "contigo",
        "sin ti",
        "por ti",
        "para ti",
        "a ti",
        "solo tú",
      ],
      ca: ["tu", "vostè", "amb tu", "sense tu", "per tu", "a tu", "només tu"],
      en: [
        "you",
        "yourself",
        "only you",
        "for you",
        "you're",
        "you'll",
        "you've",
        "you'd",
      ],
      ja: [
        "君",
        "きみ",
        "君たち",
        "きみたち",
        "あなた",
        "貴方",
        "お前",
        "おまえ",
        "あんた",
      ],
    },
    scenes: [
      function pointToYou({ c, t, fran, ink }) {
        const point = hold(t, 0.055, 0.348, 0.72, 0.944),
          tap = pulse(t, 0.343, 0.116);
        const nod = pulse(t, 0.537, 0.142);
        ink({ scale: 1 + 0.036 * tap });
        fran(
          -32 + 4 * point,
          0,
          1.05,
          0.07 * point,
          point > 0.5 ? "sing" : "smile",
        );
        torso(c, 31, 3, 1.05, coral, cocoa);
        head(
          c,
          31,
          -4 + 4 * nod,
          1.08,
          -0.18 * point,
          cocoa,
          coffee,
          "curly",
          point > 0.59 ? "laugh" : "oh",
          -2,
        );
        const x = -17 + 9 * point,
          y = 12 - 7 * point;
        cord(c, "#59678c", 8, [-21, 14], [-17, 20], [x, y + 5]);
        indexHand(c, x, y, -0.14 + 0.11 * point, 0.83 + 0.12 * point, peach);
        rays(c, 31, -21, -PI / 2, 0.39 * point + 0.31 * nod, gold);
      },
      function waveBack({ c, t }) {
        const wave = hold(t, 0.048, 0.287, 0.716, 0.945);
        const answer = hold(t, 0.194, 0.434, 0.767, 0.977),
          turn = sin(25 * t);
        box(c, "#50709c", -18, -24, 64, 48, 7, night);
        box(c, "#ffcc80", -14, -20, 56, 37, 4);
        flat(c, "#ed715c", [-13, -19], [1, -19], [-10, -4, 1, 13], [-13, 13]);
        torso(c, 10, 4, 1.02, mint, tan);
        head(
          c,
          10,
          -4,
          1.065,
          -0.115 * wave,
          tan,
          indigo,
          "bob",
          wave > 0.65 ? "laugh" : "grin",
          -1,
        );
        const x = 31 + 3 * turn,
          y = 11 - 11 * wave;
        cord(c, mint, 6, [21, 9], [35, 16], [x, y]);
        openPalm(c, x, y, 0.32 * turn, 0.63, tan);
        box(c, "#ab5e4a", -21, 15, 70, 8, 3, night);
        box(c, "#ffcc81", -20, 16, 68, 3, 1);
        const px = -37 + 3 * turn * answer,
          py = 21 - 12 * answer;
        cord(c, plum, 12, [-42, 23], [px, py + 2]);
        openPalm(c, px, py, 0.21 - 0.32 * turn * answer, 1.018, peach, -1);
        rays(c, -48, py - 11, -2.56, 0.74 * answer);
      },
      function spotlight({ c, t }) {
        const pick = hold(t, 0.035, 0.382, 0.713, 0.965),
          nod = pulse(t, 0.462, 0.125);
        const x = -34 + 34 * pick + 68 * ease(t, 0.713, 0.965);
        for (const s of [-1, 1]) {
          at(c, s * 32, 1);
          c.globalAlpha *= 0.78 - 0.36 * pick;
          torso(c, 0, 7, 0.9, s > 0 ? plum : cyan, tan);
          head(
            c,
            0,
            1,
            0.885,
            -s * 0.09,
            tan,
            indigo,
            s > 0 ? "bun" : "crop",
            "grin",
            -s * 1.7,
          );
          c.restore();
        }
        flat(
          c,
          "#ffdd7954",
          [x - 6, -26],
          [x + 6, -26],
          [x + 22, 23],
          [x - 22, 23],
        );
        oval(c, "#ffce6388", x, 23, 22, 4.8, "#ffe788", 1.9);
        box(c, "#e67853", x - 9, -29, 18, 7, 3, night);
        line(c, cream, 3, [x - 5, -23], [x + 5, -23]);
        torso(c, 0, 7, 0.85 + 0.15 * pick, gold, peach);
        head(
          c,
          0,
          3 - 5 * pick + 2 * nod,
          0.84 + 0.22 * pick,
          0.11 * nod,
          peach,
          coffee,
          "bob",
          pick > 0.73 ? "laugh" : "oh",
        );
        arm(c, gold, peach, [10, 14], [12, 19], [2, 13], 4.4);
        heart(c, 16, -12 - 4 * nod, 7.5 * pick, pink);
      },
      function kissForYou({ c, t, ink }) {
        const send = ease(t, 0.184, 0.673),
          blow = hold(t, 0.05, 0.25, 0.542, 0.749);
        const swell = Math.sin(PI * send);
        ink({ y: -0.027 * blow, scale: 1 + 0.043 * swell });
        torso(c, -16, 4, 1.25, plum, tan);
        head(
          c,
          -17,
          -6,
          1.25,
          0.195 * blow,
          tan,
          auburn,
          "long",
          blow > 0.58 ? "oh" : "wink",
          2,
          4 * send,
        );
        bloom(c, -29, -18, 6.5, cream);
        const x = -8 + 16 * send,
          y = 3 + 9 * send;
        cord(c, plum, 7, [-5, 14], [-2, 23], [x, y + 6]);
        at(c, x, y, 0.27 - 0.51 * send, 0.84);
        form(
          c,
          tan,
          [-6, 3],
          [-3, -3],
          [6, -8, 7, -4],
          [17, -4],
          [21, 1, 13, 4],
          [3, 8, -3, 8],
        );
        c.restore();
        for (let i = 0; i < 2; i++) {
          const u = ease(t, 0.19 + 0.127 * i, 0.7 + 0.127 * i);
          const size = sin(PI * u * 0.937);
          heart(
            c,
            1 + 39 * u,
            1 - (i ? 14 : -6) * u - (i ? 16 : 1) * size,
            (i ? 7 : 15) * size,
            i ? pink : coral,
            0.29 * u,
          );
        }
        burst(c, 43, -15, 6 * pulse(t, 0.53, 0.135), gold);
      },
      function flowersForYou({ c, t }) {
        const give = ease(t, 0.08, 0.59),
          accept = ease(t, 0.369, 0.662),
          stir = sin(tau * t * 1.65);
        const x = -20 + 18 * give + 3 * accept;
        torso(c, 30, 4, 1.074, cyan, peach);
        head(
          c,
          31,
          -5 + 3 * accept,
          1.09,
          -0.168 * accept,
          peach,
          auburn,
          "tails",
          accept > 0.35 ? "laugh" : "oh",
          -1.6,
          stir,
        );
        at(
          c,
          x,
          5 - 5 * give,
          -0.294 + 0.19 * give + 0.045 * stir,
          0.77 + 0.127 * give,
        );
        form(c, "#fff2bb", [-21, -4], [21, -4], [3, 27], [-5, 27]);
        flat(c, "#f29d74", [21, -4], [2, 26], [-4, 26], [-10, 16]);
        for (const i of [-1, 1, 0]) {
          const px = 16 * i + stir * 1.6,
            py = i ? -7 : -15;
          line(c, "#157a72", 4, [0, 12], [px, py]);
          bloom(
            c,
            px,
            py,
            (i ? 10 : 12) * (0.68 + 0.32 * give),
            i > 0 ? pink : i < 0 ? cream : coral,
            stir * 0.33 + i,
          );
        }
        bow(c, -1, 11, 0.82, mint);
        c.restore();
        const release = ease(t, 0.62, 0.95);
        arm(
          c,
          plum,
          cocoa,
          [-49, 20],
          [-27, 22],
          [x - 2 - 34 * release, 17 + 6 * release],
          8,
        );
        arm(
          c,
          cyan,
          peach,
          [22, 12],
          [19, 22],
          [16 - 10 * accept, 16 - 4 * accept],
          5.5,
        );
        heart(c, 14, -17 - 5 * accept, 6.1 * accept, pink, 0.2);
      },
    ],
  },
  {
    id: "myself",
    color: "#ffbb79",
    duration: 2080,
    words: {
      es: ["yo", "yo mismo", "yo misma", "conmigo", "mí mismo", "mí misma"],
      ca: [
        "jo",
        "jo mateix",
        "jo mateixa",
        "amb mi",
        "per mi",
        "a mi",
        "mi mateix",
        "mi mateixa",
      ],
      en: [
        "i",
        "myself",
        "just me",
        "only me",
        "by myself",
        "i'm",
        "i'll",
        "i've",
        "i'd",
      ],
      ja: [
        "僕",
        "ぼく",
        "私",
        "わたし",
        "あたし",
        "俺",
        "おれ",
        "僕自身",
        "私自身",
        "自分",
        "じぶん",
      ],
    },
    scenes: [
      function whoMe({ c, t, fran }) {
        const tap = pulse(t, 0.393, 0.114) + pulse(t, 0.624, 0.115);
        const shy = hold(t, 0.091, 0.347, 0.735, 0.953);
        const x = 26 - 11 * shy - 3 * tap;
        fran(
          -4,
          -3 + tap,
          1.184,
          0.091 * shy,
          t < 0.369 ? "surprise" : t < 0.692 ? "think" : "wink",
        );
        cord(c, "#59678c", 7.35, [8, 13], [28, 19], [26, 23], [x, 19]);
        indexHand(c, x, 15, 0.062 + 0.078 * tap, 0.676, peach, -1);
        rays(c, -11, 16, PI, 0.41 * shy + 0.51 * tap);
        for (const s of [-1, 1])
          line(c, gold, 2.6, [19 + s * 3, -12], [20 + s * 6, -13 - 5 * shy]);
      },
      function mirrorCheck({ c, t }) {
        const turn = hold(t, 0.09, 0.34, 0.76, 0.96),
          blink = pulse(t, 0.58, 0.11);
        const angle = -0.38 + 0.5 * turn + 0.06 * sin(tau * t);
        at(c, -3, -5, angle, 1, 0.94);
        box(c, "#f79044", -4, 15, 8, 19, 3.7, night);
        oval(c, "#ffc753", 0, 0, 21, 21, night, 2.7);
        oval(c, "#b9e9f8", 0, 0, 17.7, 18, night, 1.8);
        c.save();
        c.clip();
        torso(c, 0, 11, 0.95, mint);
        head(
          c,
          -25 + 25 * turn,
          4,
          0.99,
          0.14 * blink,
          tan,
          indigo,
          "bob",
          blink > 0.5 ? "wink" : "grin",
          1,
        );
        const x = -26 + 54 * ease(t, 0.18, 0.8);
        line(c, "#fffdf87d", 5, [x - 4, 17], [x + 9, -18]);
        c.restore();
        c.restore();
        burst(c, 15, -15, 8 * blink);
      },
      function selfie({ c, t }) {
        const extend = hold(t, 0.044, 0.326, 0.734, 0.962);
        const snap = pulse(t, 0.515, 0.087),
          angle = 0.14 * extend + 0.065 * sin(14 * t);
        const x = 20 + 13 * extend,
          y = 8 - 11 * extend;
        torso(c, -10, 5, 1.13, coral, tan);
        head(
          c,
          -10,
          -3,
          1.23,
          angle,
          tan,
          coffee,
          "curly",
          extend > 0.71 ? "laugh" : "oh",
          2,
        );
        const handY = 15 - 13 * extend;
        cord(c, coral, 5.2, [-20, 12], [-30, 21], [-36, handY + 6]);
        at(c, -36, handY, -0.165);
        for (const d of [-1, 1]) cord(c, tan, 3.5, [0, 1], [5 * d, -10]);
        oval(c, tan, 0, 3, 6.42, 6.1, night, 2);
        c.restore();
        arm(c, coral, tan, [2, 13], [16, 20], [x - 5, y + 8], 6.7);
        at(c, x, y, 0.267 - 0.096 * extend);
        box(c, "#4b5995", -10, -17, 20, 34, 4, night);
        box(c, "#7fbed7", -9, -16, 16.55, 31, 3.4);
        box(c, indigo, -7.8, -14, 9.3, 10.5, 3);
        oval(c, cream, -3, -9.2, 2.6);
        heart(c, 0, 5, 4.9, pink);
        oval(c, tan, 8, 7, 4.3, 5.8, night, 2);
        c.restore();
        burst(c, x - 3, y - 9, 14 * snap, cream);
        rays(c, x + 9, y - 11, -0.67, snap, gold);
      },
      function pickMe({ c, t, ink }) {
        const up = hold(t, 0.062, 0.359, 0.704, 0.963),
          reach = pulse(t, 0.351, 0.146) + pulse(t, 0.656, 0.113);
        ink({ scaleY: 1 + 0.033 * up, y: -0.041 * reach });
        for (const d of [-1, 1]) {
          const x = 37 * d,
            y = 8 + sin(t * 11 + d);
          torso(c, x, y + 5, 0.799, d < 0 ? mint : plum, tan);
          head(
            c,
            x,
            y,
            0.8,
            d * 0.13 * up,
            d < 0 ? peach : cocoa,
            coffee,
            d < 0 ? "tails" : "curly",
            "grin",
            -2 * d,
          );
        }
        const y = 2 - 7 * up - 2 * reach;
        torso(c, -5, y + 5, 1.13, gold, peach);
        head(
          c,
          -5,
          y,
          1.16,
          0.081 * up,
          peach,
          auburn,
          "crop",
          up > 0.78 ? "laugh" : "oh",
        );
        box(c, "#a95643", -53, 19, 106, 9, 3, night);
        line(c, "#ffc28a", 2.5, [-47, 21], [47, 21]);
        const handX = 15 + 4 * up + 1.7 * sin(21 * t),
          handY = 13 - 22 * up - 2 * reach;
        cord(c, gold, 6.3, [6, y + 12], [16, y + 14], [handX, handY]);
        openPalm(c, handX, handY, 0.17 * sin(21 * t), 0.787, peach);
        oval(c, peach, -17, 18, 5.4, 4.1, night, 2.05);
        rays(c, handX + 9, handY - 5, -0.442, 0.79 * up);
      },
      function selfHug({ c, t, ink }) {
        const close = hold(t, 0.07, 0.42, 0.73, 0.93);
        const sway = 0.11 * sin(tau * t * 1.3);
        ink({ rotate: 0.2 * sway, scale: 1 + 0.025 * close });
        at(c, 0, 0, sway);
        torso(c, 0, 1, 1.3, plum, tan);
        head(
          c,
          0,
          -6 + close * 2,
          1.3,
          -0.1 * close,
          tan,
          auburn,
          "long",
          close > 0.7 ? "nap" : "grin",
          0,
          3 * sin(11 * t),
        );
        for (const s of [-1, 1]) {
          const y = 15 + 3.5 * s;
          cord(
            c,
            plum,
            7.1,
            [14 * s, 10],
            [20 * s, 20],
            [s * (20 - 36 * close), y],
          );
        }
        for (const s of [-1, 1]) {
          const x = s * (20 - 35 * close),
            y = 15 + 3.5 * s - 2 * close;
          oval(c, tan, x, y, 5.92, 5.19, night, 2.2, -0.5 * s);
          line(c, "#bd5e51", 1.52, [x, y + 2], [x + 2 * s, y]);
        }
        c.restore();
        heart(c, 31, -7 - 8 * close, 7 * close, pink, 0.26);
        heart(c, -29, -7 + 4 * cos(11 * t), 5 * close, gold, -0.32);
      },
    ],
  },
  {
    id: "together",
    color: "#ff82ad",
    duration: 2380,
    words: {
      es: [
        "juntos",
        "juntas",
        "los dos",
        "los dos juntos",
        "las dos juntas",
        "tú y yo",
        "lado a lado",
      ],
      ca: [
        "junts",
        "juntes",
        "tots dos",
        "totes dues",
        "tu i jo",
        "plegats",
        "plegades",
      ],
      en: [
        "together",
        "us both",
        "both of us",
        "side by side",
        "you and i",
        "you and me",
        "the two of us",
      ],
      ja: [
        "一緒",
        "いっしょ",
        "僕ら",
        "ぼくら",
        "僕たち",
        "ぼくたち",
        "私たち",
        "わたしたち",
        "二人",
        "ふたり",
        "二人きり",
        "ふたりきり",
        "ともに",
        "共に",
      ],
    },
    scenes: [
      function jigsaw({ c, t, ink }) {
        const join = hold(t, 0.02, 0.39, 0.78, 0.99),
          click = pulse(t, 0.4, 0.1);
        ink({ scaleX: 1 - 0.038 * click, y: -0.018 * click });
        for (const s of [1, -1]) {
          at(
            c,
            s * (18 * (1 - join) - 1.6 * click),
            -s * 6 * (1 - join),
            s * 0.24 * (1 - join),
          );
          const p = [
            [-1, -17],
            [-1, -6],
            [11, -13, 11, 12, -1, 6],
            [-1, 17],
          ];
          if (s === 1)
            form(
              c,
              mint,
              ...p,
              [26, 17],
              [26, 5],
              [15, 9, 15, -10, 26, -5],
              [26, -17],
            );
          else
            form(
              c,
              pink,
              ...p,
              [-26, 17],
              [-26, -17],
              [-17, -17],
              [-22, -27, -6, -27, -11, -17],
            );
          line(c, cream, 2.5, [s * 5, -12], [s * 10, -12]);
          at(c, s === 1 ? 12 : -13, 3, 0.04 * s, 0.64);
          face(c, click > 0.3 ? "laugh" : "grin", -s);
          c.restore();
          c.restore();
        }
        rays(c, 8, -18, -1.25, 0.72 * click);
        burst(c, -7, 22, 5 * pulse(t, 0.5, 0.11));
      },
      function handInHand({ c, t, ink }) {
        const step = tau * t * 2.4,
          link = hold(t),
          stride = sin(step);
        ink({ y: -0.032 * abs(stride) });
        oval(c, "#41507087", 0, 25, 42, 3);
        for (const s of [-1, 1]) {
          const x = s * (26 - 8 * link) + 3 * stride,
            y = -7 - 3 * abs(stride);
          const color = s === 1 ? gold : cyan,
            skin = s === 1 ? tan : beige;
          for (const d of [-1, 1]) {
            const foot = x + 5 * d + 6 * d * s * stride,
              fy = 22 - 6 * max(0, d * s * cos(step));
            cord(c, indigo, 3.7, [x + d * 4, y + 18], [foot, fy]);
            line(c, cream, 4.5, [foot - 1, fy], [foot + 3, fy]);
          }
          torso(c, x, y + 5, 0.8, color, skin);
          arm(
            c,
            color,
            skin,
            [x + 9 * s, y + 10],
            [x + 14 * s, y + 11],
            [x + 17 * s, 4 + 6 * s * stride],
            4.8,
          );
          arm(
            c,
            color,
            skin,
            [x - 9 * s, y + 10],
            [x - 13 * s, y + 15],
            [x - 17 * s, 10 - 3 * abs(stride)],
            4.8,
          );
          head(
            c,
            x,
            y,
            0.87,
            -0.09 * s * link,
            skin,
            s === 1 ? coffee : auburn,
            s === 1 ? "tails" : "crop",
            link > 0.5 ? "laugh" : "grin",
            -s,
            stride,
          );
        }
        heart(c, 2 * stride, -16 - 3 * link, 6 * link, pink, 0.1 * stride);
      },
      function swans({ c, t }) {
        const meet = hold(t, 0.03, 0.42, 0.64, 0.98),
          bob = sin(tau * t * 2);
        for (const s of [-1, 1]) {
          at(c, s * (6 * (1 - meet)), bob * s, 0, s, 1);
          const neck = [
            [23, 14],
            [33, 2, 22, -26, 9, -13],
          ];
          cord(c, s === 1 ? cream : "#d4f4ff", 8, ...neck);
          form(
            c,
            s === 1 ? cream : "#d4f4ff",
            [40, 4],
            [39, 23, 19, 25, 10, 13],
            [7, 4, 25, 3, 31, 10],
          );
          flat(
            c,
            s === 1 ? "#ffcf96" : "#80cedf",
            [15, 12],
            [22, 8, 32, 15, 35, 10],
            [31, 19, 22, 18, 15, 12],
          );
          oval(c, cream, 10, -12, 7.6, 6, night, 2);
          form(c, "#ff963d", [5, -13], [0, -9], [6, -8]);
          oval(c, night, 9, -13, 1.8);
          line(c, cyan, 2.5, [8, 22], [18, 19 + bob, 28, 23], [36, 25, 45, 22]);
          c.restore();
        }
        heart(c, 0, -16 - 5 * meet, 5.5 * meet, pink);
      },
      function pinkyPromise({ c, t }) {
        const link = hold(t, 0.026, 0.372, 0.71, 0.972),
          tight = pulse(t, 0.423, 0.121);
        const tilt = sin(tau * t * 1.17);
        for (const s of [-1, 1]) {
          const skin = s < 0 ? peach : cocoa;
          at(
            c,
            s * (31 - 13 * link),
            5 + s * (3 - 2 * link) * tilt - 0.8 * tight,
            s * (0.239 - 0.187 * link),
            s,
            1,
          );
          box(c, s < 0 ? mint : plum, 8, -4, 17, 22, 4, night);
          line(c, cream, 2.8, [20, -1], [20, 14]);
          form(
            c,
            skin,
            [12, 15],
            [-7, 17],
            [-14, 14, -11, 4],
            [-11, -4],
            [-6, -8, -2, -2],
            [0, -11, 6, -7],
            [8, -10, 12, -6],
            [17, -2, 12, 15],
          );
          line(c, "#9d5754", 1.7, [-2, -1], [-2, 4]);
          line(c, "#9d5754", 1.7, [5, -4], [5, 2]);
          cord(
            c,
            skin,
            6.6,
            [-8, 9],
            [-12, -15, -21, -11],
            [-25, -10, -21, -1],
          );
          c.restore();
        }
        heart(
          c,
          0,
          -13 - 5 * link,
          8.6 * link + 1.5 * tight,
          coral,
          0.062 * tilt,
        );
        for (const s of [-1, 1]) burst(c, s * 15, -17, 4.8 * tight);
      },
      function tandem({ c, t }) {
        const turn = 3 * t * tau,
          hop = sin(2 * turn);
        at(c, -5 + 10 * t, -0.1 * hop);
        for (const x of [-33, 32]) wheel(c, x, 15, 11.7, turn);
        cord(
          c,
          coral,
          3,
          [-33, 15],
          [-19, -1],
          [-11, 15],
          [14, 15],
          [25, -1],
          [-19, -1],
        );
        cord(c, coral, 3, [32, 15], [23, -7], [30, -7]);
        for (const x of [-17, 10]) {
          const color = x > 0 ? gold : mint;
          const fx = x + 4 + cos(turn) * 5.6,
            fy = 14 + sin(turn) * 5.6;
          line(c, night, 4, [x, 6], [fx + 3, 5], [fx, fy]);
          line(c, cream, 3.8, [fx - 2, fy], [fx + 3, fy]);
          torso(c, x, -8 + hop, 0.62, color, peach, 0.2);
          arm(
            c,
            color,
            peach,
            [x + 4, -5 + hop],
            [x + 7, -2],
            [x + 14, -5],
            3.6,
          );
          head(
            c,
            x + 3,
            -15 + 0.9 * hop,
            0.68,
            0.12,
            x > 0 ? peach : tan,
            indigo,
            x > 0 ? "cap" : "tails",
            "grin",
            1,
            hop,
          );
        }
        c.restore();
        line(c, mint, 2.5, [-53, -2], [-43 + 4 * hop, -2]);
        line(c, cyan, 2, [-49, 4], [-44 + hop, 4]);
      },
    ],
  },
  {
    id: "friend",
    color: "#ffcd70",
    duration: 2280,
    words: {
      es: [
        "amigo",
        "amiga",
        "amigos",
        "amigas",
        "amistad",
        "amistades",
        "mejor amigo",
        "mejor amiga",
      ],
      ca: [
        "amic",
        "amiga",
        "amics",
        "amigues",
        "amistat",
        "amistats",
        "millor amic",
        "millor amiga",
      ],
      en: [
        "friend",
        "friends",
        "friendship",
        "buddy",
        "buddies",
        "best friend",
        "best friends",
      ],
      ja: [
        "絆",
        "きずな",
        "友",
        "友よ",
        "友達",
        "ともだち",
        "友だち",
        "友人",
        "ゆうじん",
        "親友",
        "しんゆう",
        "仲間",
        "なかま",
      ],
    },
    scenes: [
      function fistBump({ c, t, ink }) {
        const bump = hold(t, 0.07, 0.426, 0.58, 0.92),
          recoil = pulse(t, 0.476, 0.078);
        ink({ y: -0.05 * recoil, scale: 1 + 0.035 * recoil });
        for (const s of [-1, 1]) {
          at(
            c,
            s * (29 - 14 * bump - 2 * recoil),
            5 - 4 * bump,
            -s * (0.29 - 0.17 * bump),
            s * 0.96,
            0.96,
          );
          const skin = s === 1 ? tan : beige;
          box(c, s === 1 ? cyan : coral, 7, -8, 17, 19, 4, night);
          line(c, cream, 3, [18, -6], [18, 9]);
          form(
            c,
            skin,
            [10, -8],
            [11, 10],
            [-8, 12],
            [-14, 12, -13, 6],
            [-17, 3, -13, 0],
            [-16, -6, -11, -7],
            [-9, -13, -1, -10],
            [5, -15, 12, -7],
          );
          line(c, "#a45b52", 2, [-12, 0], [-6, 0]);
          line(c, "#a45b52", 2, [-12, 6], [-7, 6]);
          path(
            c,
            skin,
            night,
            2,
            [9, -8],
            [5, -15, -5, -11],
            [-11, -6, -4, -4],
            [1, -7, 4, -3],
          );
          c.restore();
        }
        for (const s of [-1, 1])
          rays(c, 0, s * 12, PI * s * 0.5, 0.4 * bump + 0.69 * recoil);
      },
      function splitEarbuds({ c, t, fran }) {
        const beat = tau * 3.2 * t,
          move = sin(beat),
          k = hold(t);
        fran(-25, 2 + 2 * move, 0.95, 0.105 * move, k > 0.6 ? "sing" : "smile");
        torso(c, 25, 5 + 2 * move, 1.02, mint, cocoa);
        head(
          c,
          25,
          -5 + 2 * move,
          1.15,
          0.13 * move,
          cocoa,
          coffee,
          "curly",
          k > 0.6 ? "laugh" : "grin",
        );
        cord(
          c,
          cream,
          2.1,
          [-11, 1 + 2 * move],
          [-10, 14, 0, 15],
          [11, 14, 10, 2 + 2 * move],
        );
        for (const s of [-1, 1])
          oval(c, cream, 11 * s, 1 + 2 * move, 3.3, 4.3, night, 1.8);
        line(c, cream, 2.6, [0, 15], [1, 22, 4, 23]);
        for (let i = -1; i <= 1; i++) {
          const h = 2 + (4 + 3 * max(0, cos(beat - i))) * k;
          box(c, i ? pink : gold, 4 * i - 1.5, -13 - h, 3, h * 2, 1.5);
        }
      },
      function friendshipBands({ c, t }) {
        const join = hold(t, 0.06, 0.418, 0.716, 0.937),
          wave = sin(17 * t);
        for (const s of [-1, 1]) {
          const x = s * (22 - 7 * join);
          cord(
            c,
            s < 0 ? plum : coral,
            6.3,
            [x - 8 * s, 13],
            [-x, 1],
            [-x - s * 11, 9],
          );
        }
        for (const s of [-1, 1]) {
          const x = s * (22 - 7 * join),
            shirt = s < 0 ? plum : coral,
            skin = s < 0 ? tan : beige;
          const y = -4 + wave * s;
          torso(c, x, 4, 1.048, shirt, skin);
          head(
            c,
            x,
            y,
            1.031,
            -0.146 * s * join,
            skin,
            s < 0 ? coffee : auburn,
            s < 0 ? "curly" : "bob",
            join > 0.67 ? "laugh" : "grin",
            -s,
          );
          const wx = x + s * (16 + 6 * join),
            wy = 13 - 9 * join + wave * s * 2.1;
          cord(c, shirt, 5.86, [x + 9 * s, 14], [wx, 23], [wx, wy + 2]);
          openPalm(c, wx, wy, 0.274 * wave, 0.586, skin, s);
          for (let j = -1; j <= 1; j++)
            oval(
              c,
              [cyan, gold, pink][j + 1],
              wx + j * 4.1,
              wy + 5.7 - j * j,
              2.83,
              2.83,
              night,
              1.2,
            );
        }
        for (const s of [-1, 1])
          oval(
            c,
            s < 0 ? beige : tan,
            s * (33 - 7 * join),
            10,
            4.8,
            4.1,
            night,
            1.8,
          );
        heart(c, 0, -18 - 3 * join, 6.7 * join, pink);
      },
      function sharePizza({ c, t, ink }) {
        const pull = ease(t, 0.09, 0.71),
          gap = 2 + 19 * pull;
        const snap = pulse(t, 0.69, 0.095);
        ink({ scaleX: 1 + 0.049 * pull - 0.047 * snap });
        for (const s of [-1, 1]) {
          const x = s * (22 + 13 * pull);
          torso(c, x, -6, 0.86, s > 0 ? mint : plum);
          head(
            c,
            x,
            -12 + 0.9 * sin(16 * t + s),
            0.83,
            -s * (0.17 - 0.12 * pull),
            s > 0 ? cocoa : peach,
            s > 0 ? coffee : indigo,
            s > 0 ? "curly" : "cap",
            pull > 0.66 ? "laugh" : "oh",
            -s,
          );
        }
        at(c, 0, 10, 0, 0.82, 0.74);
        if (t < 0.69) {
          const sag = 2 + 13 * pull;
          for (const i of [-1, 1])
            line(
              c,
              cream,
              3.5 - pull,
              [-gap - 3, 3 * i],
              [0, sag + 4 * i, gap + 3, 3 * i],
            );
        }
        for (const s of [-1, 1]) {
          at(c, s * gap, 0, s * (0.08 + 0.14 * pull - 0.09 * snap), s, 1);
          form(c, gold, [0, 0], [26, -17], [34, 0, 26, 17]);
          path(
            c,
            "#d8743c",
            night,
            2,
            [24, -16],
            [28, -22, 32, -16],
            [40, -3, 34, 15, 31, 18],
            [27, 22, 24, 17],
            [31, 0, 24, -16],
          );
          line(c, "#ffcd87", 2.4, [29, -13], [32, -7, 32, -4]);
          for (const [x, y] of [
            [13, 0],
            [22, -7],
            [22, 7],
          ])
            oval(c, "#db4743", x, y, 3.7);
          oval(c, "#469765", 15, 6, 3.5, 1.6, null, 0, 0.45);
          if (t >= 0.69) line(c, cream, 2.8, [1, 0], [1, 4, -4, 9 - 6 * snap]);
          c.restore();
        }
        c.restore();
        for (const s of [-1, 1])
          oval(
            c,
            s > 0 ? cocoa : peach,
            s * (29 + 14 * pull),
            16,
            5,
            5,
            night,
            2,
          );
        heart(c, 0, -12 - 8 * pull, 7 * hold(t, 0.16, 0.44, 0.75, 0.96), pink);
        rays(c, 0, 5, PI / 2, snap * 0.8);
      },
      function cheers({ c, t }) {
        const lift = hold(t, 0.062, 0.395, 0.595, 0.917),
          fizz = pulse(t, 0.463, 0.131);
        for (const s of [-1, 1]) {
          const x = s * (34 - 5 * lift),
            skin = s < 0 ? tan : cocoa,
            shirt = s < 0 ? mint : plum;
          torso(c, x, 4, 1.09, shirt, skin);
          head(
            c,
            x,
            -6 + 1.51 * sin(16 * t + s),
            1.119,
            -0.09 * s,
            skin,
            s < 0 ? indigo : coffee,
            s < 0 ? "beard" : "bun",
            lift > 0.65 ? "laugh" : "grin",
            -s * 2,
          );
          const cx = s * (21 - 10 * lift),
            cy = 14 - 8 * lift;
          arm(
            c,
            shirt,
            skin,
            [x - s * 5, 15],
            [x - s * 9, 22],
            [cx + 6 * s, cy + 4],
            5.1,
          );
          at(
            c,
            cx,
            cy,
            s * (-0.054 - 0.237 * lift + 0.131 * fizz),
            s * 0.665,
            0.665,
          );
          cord(c, cream, 4, [8, -7], [25, -10, 25, 8, 9, 9]);
          box(c, s === 1 ? "#ff9560" : gold, -12, -12, 25, 30, 5, night, 3);
          line(c, cream, 3.6, [-7, 14], [7, 14]);
          form(
            c,
            cream,
            [-12, -7],
            [-19, -14, -9, -17],
            [-7, -25, 3, -20],
            [13, -21, 14, -13],
            [16, -6, 9, -8],
            [5, -3, -2, -9],
            [-8, -4, -12, -7],
          );
          line(c, "#fff3a5", 3.5, [-7, -2], [-7, 6]);
          oval(c, skin, 18, 5, 6.45, 5.8, night, 2.7);
          c.restore();
        }
        for (const s of [-1, 1])
          oval(c, cream, s * (4 + 3 * fizz), -14 - 8 * fizz, 1.43 + fizz);
        burst(c, 0, -12, 8 * fizz, gold);
      },
    ],
  },
  {
    id: "wedding",
    color: "#ffdfa1",
    duration: 2450,
    words: {
      es: [
        "boda",
        "bodas",
        "matrimonio",
        "casarnos",
        "nos casamos",
        "cásate conmigo",
        "casarme contigo",
      ],
      ca: [
        "casament",
        "casaments",
        "noces",
        "matrimoni",
        "ens casem",
        "casar-nos",
        "casa’t amb mi",
      ],
      en: [
        "wedding",
        "weddings",
        "marriage",
        "marry",
        "married",
        "marry me",
        "get married",
      ],
      ja: [
        "結婚",
        "けっこん",
        "結婚式",
        "けっこんしき",
        "ウェディング",
        "花嫁",
        "はなよめ",
        "花婿",
        "はなむこ",
      ],
    },
    scenes: [
      function flowerArch({ c, t, ink }) {
        const part = hold(t, 0.02, 0.41, 0.69, 0.98);
        ink({ scaleX: 1 + 0.034 * part });
        cord(c, gold, 4, [-35, 24], [-35, -27, 35, -27, 35, 24]);
        for (const s of [-1, 1]) {
          at(c, 0, 0, 0, s, 1);
          const d = 31 * part;
          form(
            c,
            "#fce8f6",
            [0, -13],
            [31, -7],
            [35, 10],
            [41, 25],
            [d - 2, 25],
            [d + 1, 13, d, 9],
            [d * 0.65, 6, 0, -13],
          );
          line(c, "#ffa3a5", 3, [21 + d * 0.3, 10], [35, 10]);
          bow(c, 31, 10, 0.73, pink, 0.1 * sin(15 * t));
          for (let i = 0; i < 3; i++) {
            const f = cycle(t + i / 3);
            oval(
              c,
              i === 0 ? cream : pink,
              44 + 6 * cos(8 * f),
              44 * f - 22,
              2,
              4,
              null,
              0,
              9 * f,
            );
          }
          for (let j = 0; j < 3; j++)
            bloom(
              c,
              10 + 11 * j,
              -18 + j * j * 3,
              7.3,
              j === 1 ? pink : cream,
              0.3 * sin(10 * t + j),
            );
          c.restore();
        }
        bloom(c, 0, -21, 8, coral, 0.24 * sin(12 * t));
        heart(c, 0, 6, 12 * part, coral, 0.08 * sin(15 * t));
      },
      function vows({ c, t }) {
        const lean = hold(t, 0.09, 0.44, 0.63, 0.96);
        for (const s of [-1, 1]) {
          const x = s * (23 - 6 * lean);
          if (s > 0) {
            path(
              c,
              "#cdecfff2",
              "#88b5df",
              2,
              [x - 9, 0],
              [x - 10, -29, x + 17, -26, x + 21, -2],
              [x + 31, 24],
              [x + 14, 27, x - 9, 18],
            );
          }
          torso(c, x, 5, 1.02, s < 0 ? indigo : cream, peach);
          head(
            c,
            x,
            -2,
            1.01,
            -s * 0.17 * lean,
            peach,
            s < 0 ? coffee : auburn,
            s < 0 ? "crop" : "bun",
            lean > 0.65 ? "nap" : "grin",
            -s,
          );
          if (s < 0) bow(c, x, 13, 0.68, coral);
          else {
            for (const i of [-1, 0, 1])
              bloom(c, x + 8 * i, -15 + 3 * abs(i), 4.1, i ? cream : pink);
          }
        }
        heart(c, 0, -17, 5 + 4 * lean, coral);
        for (let i = 0; i < 6; i++) {
          const f = cycle(t * 1.3 + i / 6);
          oval(
            c,
            i % 2 ? pink : gold,
            (i % 2 ? 1 : -1) * (34 + 10 * cos(9 * f + i)),
            f * 48 - 24,
            2,
            3,
            null,
            0,
            6 * f,
          );
        }
      },
    ],
  },
  {
    id: "people",
    color: "#8fe8df",
    duration: 2290,
    words: {
      es: [
        "gente",
        "persona",
        "personas",
        "multitud",
        "la gente",
        "muchedumbre",
      ],
      ca: ["gent", "persona", "persones", "multitud", "la gent", "gentada"],
      en: ["people", "person", "crowd", "crowds", "the crowd", "passersby"],
      ja: [
        "人",
        "ひと",
        "人々",
        "ひとびと",
        "人たち",
        "ひとたち",
        "人混み",
        "ひとごみ",
        "群衆",
        "ぐんしゅう",
      ],
    },
    scenes: [
      function crosswalk({ c, t }) {
        for (let j = 0; j < 6; j++)
          flat(
            c,
            "#afd3eaae",
            [-54 + j * 18, 25],
            [-48 + j * 18, 16],
            [-36 + j * 18, 16],
            [-42 + j * 18, 25],
          );
        for (let j = 0; j < 5; j++) {
          const s = 1 - 2 * (j % 2),
            q = cycle(0.7 * t + j * 0.225);
          const x = s * (82 * q - 41),
            step = sin(22 * t + j),
            y = j % 2 ? -3 : 6;
          at(c, x, y - 2 * abs(step), 0, s * 0.84, 0.86);
          c.globalAlpha *= min(1, 9 * q, 9 * (1 - q));
          for (const d of [-1, 1])
            cord(
              c,
              indigo,
              3,
              [3 * d, 7],
              [d * 8 * step, 17],
              [d * 8 * step + 3, 17],
            );
          arm(c, plum, tan, [0, 0], [-3, 4], [8 * step, 7], 3);
          box(c, [mint, coral, plum, gold, cyan][j], -7, -7, 14, 16, 4, night);
          head(
            c,
            0,
            -11,
            0.64,
            0.04 * step,
            j % 2 ? peach : tan,
            coffee,
            j % 2 ? "bob" : "crop",
            "grin",
            2,
          );
          c.restore();
        }
      },
      function audience({ c, t, ink }) {
        const p = tau * t * 2;
        ink({ y: -0.025 * abs(sin(p)) });
        for (let j = 0; j < 7; j++) {
          const front = j >= 4,
            x = front ? (j - 5) * 28 : (j - 1.5) * 24;
          const k = max(0, cos(p - j * 0.89)),
            y = (front ? 7 : -8) - 6 * k;
          const shirt = [pink, mint, cyan, coral, gold, plum, mint][j],
            skin = [tan, peach, cocoa][j % 3];
          if (front) {
            for (const s of [-1, 1])
              arm(
                c,
                shirt,
                skin,
                [x + 7 * s, y + 8],
                [x + 11 * s, y + 3],
                [x + 13 * s, y - 9 * k],
                3.7,
              );
          }
          torso(c, x, y + 2, front ? 0.86 : 0.77, shirt, skin);
          head(
            c,
            x,
            y,
            front ? 0.83 : 0.71,
            0.11 * sin(p - j),
            skin,
            j % 2 ? indigo : auburn,
            ["crop", "bob", "cap", "curly"][j % 4],
            k > 0.32 ? "laugh" : "oh",
          );
        }
      },
      function upstairs({ c, t }) {
        const ramp = [
          [-50, 23],
          [-31, 23],
          [31, 0],
          [50, 0],
        ];
        cord(c, "#506283", 8.4, ...ramp);
        for (let i = 0; i < 4; i++) {
          const u = cycle(i / 4 + t * 0.65);
          const x = 102 * u - 51,
            y = 23 - 23 * max(0, min(1, (x + 31) / 62));
          const skin = [peach, cocoa, tan, beige][i],
            hue = [gold, pink, cyan, mint][i];
          at(c, x, y);
          c.globalAlpha *= min(1, 9 * u, 9 * (1 - u));
          box(c, "#9edbed", -11, -4, 22, 5, 2, night, 1.42);
          torso(c, 0, -16, 0.65, hue, skin);
          head(
            c,
            0,
            -19,
            0.631,
            0.076 * sin(15 * t + i),
            skin,
            coffee,
            ["cap", "curly", "bob", "crop"][i],
            "grin",
            1.5,
          );
          arm(c, hue, skin, [5, -12], [7, -10], [9, -11], 3.2);
          c.restore();
        }
        cord(c, "#ff8063", 3.55, [-50, 16], [-30, 16], [31, -7], [50, -7]);
      },
      function neighbors({ c, t }) {
        box(c, "#4b518c", -48, -21, 96, 45, 5, night);
        line(c, mint, 3, [-49, -22], [49, -22]);
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 30,
            u = hold(
              t,
              0.015 + 0.08 * i,
              0.26 + 0.08 * i,
              0.63 + 0.075 * i,
              0.84 + 0.08 * i,
            );
          box(
            c,
            u > 0.4 ? "#ffc057" : indigo,
            x - 12,
            -16,
            24,
            33,
            3,
            night,
            2,
          );
          c.save();
          c.clip();
          const y = 1 + 31 * (1 - u);
          torso(c, x, y + 3, 0.74, [coral, mint, plum][i]);
          head(
            c,
            x,
            y,
            0.71,
            0.13 * sin(14 * t + i),
            i ? peach : cocoa,
            coffee,
            ["curly", "bun", "cap"][i],
            i === 1 ? "laugh" : "grin",
          );
          c.restore();
          box(c, "#8fafda", x - 13, 16, 26, 4, 1, night, 1.4);
          line(c, cream, 2, [x - 7, -10], [x - 9, -6]);
        }
      },
    ],
  },
  {
    id: "baby",
    color: "#ffadd8",
    duration: 2350,
    words: {
      es: [
        "bebé",
        "bebés",
        "bebita",
        "bebito",
        "mi bebé",
        "bebecito",
        "bebecita",
      ],
      ca: ["bebè", "bebès", "nadó", "nadons", "el meu bebè"],
      en: ["baby", "babies", "babe", "little baby"],
      ja: [
        "赤ちゃん",
        "あかちゃん",
        "赤ん坊",
        "あかんぼう",
        "ベイビー",
        "ベビー",
      ],
    },
    scenes: [
      function swaddle({ c, t }) {
        const p = sin(11 * t),
          sleep = hold(t, 0.23, 0.47, 0.78, 0.96);
        at(c, 2 * p, 1, 0.25 * p, 0.91);
        box(c, "#7bd8f5", -20, -27, 40, 55, 19, night, 3);
        oval(c, cream, 0, -9, 17.4, 16.4);
        head(
          c,
          0,
          -8,
          1.04,
          0.07 * p,
          peach,
          coffee,
          "baby",
          sleep > 0.7 ? "nap" : "oh",
        );
        form(
          c,
          mint,
          [-18, 0],
          [0, 12, 18, -1],
          [20, 27, 0, 28],
          [-18, 27, -18, 0],
        );
        line(c, "#279cac", 2.5, [17, 1], [1, 11, -10, 21]);
        oval(c, pink, 0, -1, 5.4, 3.7, night, 2);
        oval(c, null, 0, 2, 3.4 + sin(24 * t) * 0.5, 3.6, gold, 2.8);
        c.restore();
        for (let j = 0; j < 2; j++)
          heart(
            c,
            28 + j * 10,
            -4 - 9 * j + 2 * p,
            6 * sleep * (1 - j * 0.35),
            pink,
            0.3,
          );
      },
      function pram({ c, t }) {
        const x = -12 + 25 * ease(t, 0, 1),
          a = t * tau * 2.8;
        at(c, x, 0);
        for (const s of [-1, 1]) wheel(c, 16 * s, 18, 8.4, a);
        at(c, 0, 0.7 * cos(a), 0.035 * sin(a));
        cord(c, mint, 3, [-21, 1], [-28, -15], [-37, -15]);
        form(c, "#f275a7", [3, -2], [3, -30, 28, -32, 28, -2]);
        flat(
          c,
          "#ffbdcc",
          [8, -3],
          [9, -17, 16, -22, 19, -20],
          [14, -14, 16, -6, 16, -3],
        );
        head(
          c,
          7,
          -6,
          0.8,
          -0.17,
          beige,
          coffee,
          "baby",
          cos(a) > 0.6 ? "laugh" : "grin",
        );
        form(
          c,
          plum,
          [-25, -3],
          [28, -3],
          [26, 13, 11, 13],
          [-6, 13],
          [-23, 12, -25, -3],
        );
        line(c, cream, 3, [-22, 1], [24, 1]);
        heart(c, 0, 6, 4, pink);
        c.restore();
        c.restore();
      },
      function bathTime({ c, t }) {
        const splash = pulse(t, 0.28, 0.15) + pulse(t, 0.62, 0.14),
          b = sin(t * 14);
        head(
          c,
          -8,
          -6 - 3 * splash,
          1.1,
          0.1 * b,
          peach,
          auburn,
          "baby",
          splash > 0.45 ? "laugh" : "grin",
        );
        for (const s of [-1, 1])
          arm(
            c,
            peach,
            peach,
            [-8 + 11 * s, 8],
            [-8 + 15 * s, 9],
            [-8 + 17 * s, 6 - 10 * splash],
            5,
          );
        form(
          c,
          cyan,
          [-35, 7],
          [35, 7],
          [30, 23, 21, 24],
          [-20, 24],
          [-30, 24, -35, 7],
        );
        for (let i = 0; i < 7; i++)
          oval(
            c,
            "#e5fbff",
            -29 + i * 9,
            7 + 1.4 * sin(i + 12 * t),
            4 + (i % 3),
          );
        box(c, mint, -37, 7, 74, 6, 3, night);
        at(c, 21, -2 + 2 * b, 0.15 * b);
        form(c, gold, [-10, 0], [0, -2, 7, 4, 11, 0], [7, 14, -9, 10, -10, 0]);
        oval(c, gold, -5, -2, 6, 6, night, 2);
        oval(c, night, -6, -3, 1.6);
        oval(c, coral, -11, 0, 4, 2.1);
        c.restore();
        for (let i = 0; i < 4; i++) {
          const u = cycle(1.6 * t + i * 0.24);
          oval(
            c,
            "#a3efff99",
            (i % 2 ? 1 : -1) * (22 + 10 * u),
            -23 * u,
            3 + (i % 2),
            3 + (i % 2),
            cream,
            1.5,
          );
        }
      },
      function milkAndRattle({ c, t }) {
        const shake = sin(31 * t) * hold(t);
        at(c, -16, 2, -0.28 + 0.09 * sin(8 * t));
        box(c, "#bcf0ff", -12, -10, 24, 32, 6, night, 2.7);
        box(c, cream, -9, -3, 18, 22, 4);
        for (let i = 0; i < 3; i++)
          line(c, "#497598", 2.1, [-9, 2 + i * 5], [-4, 2 + i * 5]);
        form(
          c,
          "#ffa85a",
          [-8, -11],
          [-8, -17, -3, -17],
          [-5, -27, 5, -27, 3, -17],
          [9, -17, 8, -11],
        );
        box(c, pink, -12, -14, 24, 7, 3, night);
        heart(c, 4, 7, 4.6, coral);
        c.restore();
        at(c, 14, 15, 0.38 + 0.29 * shake);
        cord(c, mint, 6, [0, 4], [0, -18]);
        oval(c, pink, 0, -23, 13, 13, night, 2.6);
        line(c, gold, 4, [-11, -26], [0, -20, 11, -26]);
        oval(c, cream, -5, -30, 3, 2);
        oval(c, gold, 0, 5, 6, 5, night);
        c.restore();
        rays(c, 34, -7, -0.35, 0.35 + 0.58 * abs(shake));
      },
    ],
  },
  {
    id: "girl",
    color: "#ff86ad",
    duration: 2240,
    words: {
      es: ["chica", "chicas", "muchacha", "muchachas", "niña", "niñas"],
      ca: ["noia", "noies", "nena", "nenes", "xica", "xiques"],
      en: ["girl", "girls", "little girl", "young girl"],
      ja: [
        "女の子",
        "おんなのこ",
        "少女",
        "しょうじょ",
        "女の子たち",
        "少女たち",
        "おんなのこたち",
      ],
    },
    scenes: [
      function rollerSkates({ c, t }) {
        const glide = ease(t, 0.02, 0.97),
          kick = max(0, sin(13 * t - 0.9));
        at(c, -21 + 42 * glide, 1 - kick * 2);
        for (const d of [-1, 1]) {
          const x = d * (7 + 4 * kick),
            y = 19 - 8 * kick * (d < 0);
          cord(c, peach, 4, [-2 + d * 4, 8], [x, y]);
          at(c, x, y, d < 0 ? kick * 0.48 : 0);
          box(c, pink, -5, -3, 14, 7, 3, night, 2);
          for (const i of [-2, 6]) oval(c, cyan, i, 5, 2.8, 2.8, night, 1.6);
          c.restore();
        }
        form(c, plum, [-7, -5], [4, -5], [11, 11], [-16, 9]);
        line(c, mint, 2.8, [-12, 6], [6, 8]);
        arm(c, plum, peach, [-5, -2], [-16, 1], [-22, -2 - 5 * kick], 4.4);
        arm(c, plum, peach, [4, -1], [13, 1], [19, -9 * kick], 4.4);
        head(
          c,
          2,
          -12,
          0.86,
          0.12 + 0.14 * kick,
          peach,
          auburn,
          "tails",
          "laugh",
          1,
          2.7 * kick,
        );
        bow(c, -6, -20, 0.5, mint, -0.42);
        c.restore();
        for (let j = 0; j < 2; j++)
          line(c, cyan, 2.3, [-46, 5 + 9 * j], [-39 + 9 * glide, 5 + 9 * j]);
      },
      function butterflyVisit({ c, t }) {
        const u = hold(t, 0.04, 0.53, 0.65, 0.96);
        const flutter = cos(43 * t),
          x = 32 - 14 * u,
          y = -11 - 5 * sin(15 * t) * (1 - u);
        torso(c, -11, 5, 1.1, gold, tan);
        head(
          c,
          -11,
          -3,
          1.27,
          0.18 * u,
          tan,
          indigo,
          "bob",
          u > 0.74 ? "oh" : "grin",
          2,
        );
        bloom(c, -23, -14, 6, pink);
        arm(c, gold, tan, [1, 12], [13, 15], [18, -2 + 7 * (1 - u)], 6.2);
        at(c, x, y, 0.22 * sin(16 * t), 0.85);
        for (const s of [-1, 1]) {
          const a = 0.72 + 0.28 * flutter;
          oval(c, pink, s * 7 * a, -4, 7 * a, 8, night, 2, 0.4 * s);
          oval(c, cyan, s * 5 * a, 4, 5 * a, 5, night, 2);
          oval(c, cream, s * 9 * a, -6, 2);
        }
        line(c, night, 3.4, [0, -6], [0, 5]);
        c.restore();
      },
    ],
  },
  {
    id: "boy",
    color: "#64d7ff",
    duration: 2110,
    words: {
      es: ["chico", "chicos", "chaval", "chavales", "muchacho", "muchachos"],
      ca: ["noi", "nois", "xicot", "xiquet", "xiquets", "vailet", "vailets"],
      en: ["boy", "boys", "little boy", "young boy"],
      ja: [
        "男の子",
        "おとこのこ",
        "少年",
        "しょうねん",
        "男の子たち",
        "少年たち",
        "おとこのこたち",
      ],
    },
    scenes: [
      function skateboard({ c, t, ink }) {
        const u = ease(t, 0.18, 0.79),
          air = toss(u),
          squat = pulse(t, 0.17, 0.12) + pulse(t, 0.805, 0.13);
        const x = -20 + 39 * ease(t, 0, 1);
        ink({ y: -0.054 * air + 0.02 * squat });
        oval(c, "#45668d88", x, 25, 23 - 8 * air, 2.5);
        at(c, x, 19 - 8 * air, 0.23 * sin(tau * u), 1, cos(tau * u));
        for (const d of [-1, 1]) oval(c, gold, 12 * d, 4, 3.4, 3.4, night, 2);
        cord(c, mint, 4, [-22, -3], [-17, 0, 17, 0], [22, -3]);
        c.restore();
        at(c, x, -6 * air + 3 * squat, -0.15 + 0.25 * air, 0.87);
        for (const d of [-1, 1]) {
          const x = d * (10 + 3 * air);
          cord(
            c,
            indigo,
            5,
            [d * 4, 8],
            [x, 11 - 3 * squat],
            [x, 17 - 3 * air - 3 * squat],
          );
          line(
            c,
            cream,
            4.4,
            [x - 2, 17 - 3 * air - 3 * squat],
            [x + 4, 17 - 3 * air - 3 * squat],
          );
          arm(
            c,
            cyan,
            cocoa,
            [6 * d, -3],
            [13 * d, 2 - 4 * air],
            [20 * d, 5 - 12 * air],
            5,
          );
        }
        torso(c, 0, -6, 0.86, cyan, cocoa);
        head(
          c,
          0,
          -11,
          0.82,
          0.12,
          cocoa,
          indigo,
          "cap",
          air > 0.7 ? "laugh" : "grin",
          1,
        );
        c.restore();
        if (air > 0.1) burst(c, x - 26, 11, 5 * air, gold);
      },
      function paperPilot({ c, t }) {
        const launch = ease(t, 0.32, 0.8),
          follow = hold(t, 0.12, 0.39, 0.62, 0.89);
        torso(c, -20, 4, 1.09, mint, beige);
        head(
          c,
          -20,
          -5,
          1.1,
          -0.13 * follow,
          beige,
          coffee,
          "crop",
          launch > 0.65 ? "laugh" : "grin",
          1.5,
        );
        arm(
          c,
          mint,
          beige,
          [-8, 9],
          [3, 14 - 5 * follow],
          [9 + 8 * follow, 5 - 9 * follow],
          6,
        );
        at(
          c,
          11 + 8 * follow + 24 * launch,
          -3 - 10 * follow - 7 * toss(launch),
          -0.35 + 0.6 * launch,
          0.92,
        );
        form(c, cream, [-13, -8], [16, 0], [-8, 8], [-4, 1]);
        flat(c, "#76cce3", [-8, 7], [-4, 0], [12, 0]);
        line(c, "#3671ad", 1.9, [-4, 0], [12, 0]);
        c.restore();
        line(
          c,
          "#72e6ff",
          2.3,
          [11 + 18 * launch, 7],
          [14 + 25 * launch, 5 - 8 * launch],
        );
      },
    ],
  },
  {
    id: "woman",
    color: "#ffad8f",
    duration: 2320,
    words: {
      es: ["mujer", "mujeres", "dama", "damas", "señora", "señoras"],
      ca: ["dona", "dones", "dama", "dames", "senyora", "senyores"],
      en: ["woman", "women", "lady", "ladies"],
      ja: [
        "女性",
        "じょせい",
        "女の人",
        "おんなのひと",
        "女",
        "おんな",
        "女性たち",
        "じょせいたち",
      ],
    },
    scenes: [
      function leadSinger({ c, t }) {
        const phrase = sin(19 * t),
          lean = hold(t);
        at(c, -11, 0, 0.065 * phrase);
        torso(c, 0, 4, 1.15, coral, cocoa);
        head(
          c,
          1,
          -5,
          1.17,
          0.14 * lean,
          cocoa,
          auburn,
          "long",
          phrase > 0.44 ? "laugh" : "oh",
          1,
          3 * phrase,
        );
        for (const s of [-1, 1])
          oval(c, gold, 15 * s, -1 + 2 * s * phrase, 2.8, 4, night, 1.7);
        for (let i = -2; i <= 2; i++)
          oval(c, cream, i * 4, 17 - 0.9 * i * i, 2.2);
        c.restore();
        arm(c, coral, cocoa, [1, 16], [12, 22], [21, 17], 5.6);
        at(c, 18, 4, -0.34 + phrase * 0.07);
        cord(c, plum, 5, [0, 1], [0, 20]);
        box(c, "#b7ebfc", -9, -14, 18, 21, 7, night, 2.7);
        for (let j = -1; j <= 1; j++)
          line(c, indigo, 2.5, [-5, -4 + j * 4], [4, -4 + j * 4]);
        oval(c, cocoa, 0, 13, 5.6, 5.3, night, 2.1);
        c.restore();
        rays(c, 30, -5, -0.45, 0.58 + 0.29 * phrase, mint);
      },
      function portraitPainter({ c, t }) {
        const move = sin(15 * t),
          paint = ease(t, 0.17, 0.78);
        torso(c, -19, 5, 1.08, plum, tan);
        head(c, -19, -3, 1.04, 0.1 * move, tan, indigo, "bob", "grin", 1);
        oval(c, coral, -22, -18, 15, 6.9, night, 2.6, -0.16);
        line(c, night, 3.5, [-22, -24], [-24, -27]);
        for (const s of [-1, 1])
          cord(c, "#b96b42", 3, [29, 3], [29 + 15 * s, 24]);
        box(c, cream, 9, -20, 39, 34, 3, night);
        oval(c, gold, 36, -10, 6.5);
        flat(
          c,
          mint,
          [11, 5],
          [17, -8, 29, 6],
          [41, -5, 46, 2],
          [46, 11],
          [11, 11],
        );
        line(c, plum, 4.4, [13, 7], [17, 2, 18 + 18 * paint, 1 + 4 * move]);
        const x = 11 + 10 * paint,
          y = 7 + 3 * move;
        cord(c, gold, 3.2, [x - 11, y + 7], [x + 6, y - 5]);
        oval(c, plum, x + 7, y - 6, 3.5, 5, null, 0, 0.9);
        arm(c, plum, tan, [-8, 10], [-2, 19], [x - 7, y + 4], 5.7);
      },
    ],
  },
  {
    id: "man",
    color: "#86caff",
    duration: 2120,
    words: {
      es: [
        "hombre",
        "hombres",
        "caballero",
        "caballeros",
        "un señor",
        "los señores",
      ],
      ca: [
        "home",
        "homes",
        "cavaller",
        "cavallers",
        "un senyor",
        "els senyors",
      ],
      en: ["man", "men", "gentleman", "gentlemen"],
      ja: ["男性", "だんせい", "男の人", "おとこのひと", "男", "おとこ"],
    },
    scenes: [
      function hatTip({ c, t }) {
        const tip = hold(t, 0.06, 0.42, 0.6, 0.9);
        torso(c, -4, 6, 1.08, "#437da6", tan);
        bow(c, -4, 18, 0.82, coral);
        head(
          c,
          -4,
          -2,
          1.18,
          -0.12 * tip,
          tan,
          coffee,
          "beard",
          tip > 0.72 ? "wink" : "grin",
        );
        at(c, -5 + 9 * tip, -11 - 4 * tip, -0.09 - 0.23 * tip);
        box(c, indigo, -13, -9, 26, 12, 4, night, 2.6);
        line(c, gold, 3.6, [-12, -1], [12, -1]);
        box(c, "#4a527b", -20, 0, 40, 5, 2.5, night, 2);
        c.restore();
        arm(
          c,
          "#437da6",
          tan,
          [9, 15],
          [30, 13],
          [15 + 8 * tip, -9 - 10 * tip],
          6.7,
        );
        burst(c, 35, -14, 6 * pulse(t, 0.48, 0.17));
      },
      function chef({ c, t }) {
        const flip = ease(t, 0.17, 0.79),
          loft = toss(flip),
          tossPan = pulse(t, 0.2, 0.13) - 0.57 * pulse(t, 0.8, 0.11);
        torso(c, -20, 6, 1.05, cream, cocoa);
        head(
          c,
          -20,
          -2,
          1.05,
          -0.08 * loft,
          cocoa,
          indigo,
          "curly",
          loft > 0.43 ? "oh" : "grin",
          2,
        );
        at(c, -20, -15, -0.09 * loft);
        form(
          c,
          cream,
          [-12, 5],
          [-12, -1],
          [-24, -9, -9, -12],
          [-3, -18, 5, -15, 8, -11],
          [19, -14, 23, -3, 12, -1],
          [12, 5],
        );
        line(c, "#cfbcd9", 2, [-9, 1], [9, 1]);
        c.restore();
        bow(c, -20, 14, 0.72, coral);
        at(c, 0, 12 - 4 * tossPan, -0.16 * tossPan);
        cord(c, "#6876ae", 4, [0, 0], [17, 2]);
        form(c, indigo, [13, -1], [50, -1], [47, 9, 17, 9, 13, -1]);
        line(c, silver, 3, [14, -1], [49, -1]);
        at(c, 31 - 4 * sin(tau * flip), -6 - 22 * loft, PI * flip);
        oval(c, cream, 0, 0, 12, 5, night, 1.7);
        oval(c, gold, 0, -2, 5, 4);
        c.restore();
        c.restore();
        arm(c, cream, cocoa, [-10, 14], [-4, 21], [2, 12 - 4 * tossPan], 6);
        burst(c, 47, -16, 6 * pulse(t, 0.49, 0.13));
      },
    ],
  },
  {
    id: "child",
    color: "#ffe47c",
    duration: 2300,
    words: {
      es: [
        "niño",
        "niños",
        "infancia",
        "crío",
        "críos",
        "de pequeño",
        "de pequeña",
      ],
      ca: ["nen", "nens", "infant", "infants", "infància", "canalla"],
      en: ["child", "children", "kid", "kids", "childhood"],
      ja: [
        "子供",
        "子ども",
        "こども",
        "子供たち",
        "子どもたち",
        "こどもたち",
        "幼い頃",
        "おさないころ",
      ],
    },
    scenes: [
      function rockingHorse({ c, t, ink }) {
        const rock = 0.25 * sin(15 * t),
          rise = abs(rock);
        ink({ rotate: rock * 0.19, y: -0.05 * rise });
        oval(c, "#443c5c", 0, 26, 40, 3);
        at(c, -3, 0, rock);
        for (const s of [-1, 1]) cord(c, tan, 5, [12 * s, 10], [18 * s, 21]);
        cord(c, "#ec8761", 5, [-35, 13], [-17, 29, 17, 29, 35, 13]);
        form(
          c,
          coral,
          [-15, 8],
          [-34, -5, -34, 12],
          [-28, 7, -26, 15],
          [-22, 8, -15, 11],
        );
        form(
          c,
          beige,
          [-20, 7],
          [-19, -1, 14, 2],
          [20, -12],
          [22, -21],
          [27, -14],
          [42, -6, 37, 0],
          [33, 4, 25, 0],
          [21, 14, 12, 15],
          [-13, 15, -22, 13, -20, 7],
        );
        oval(c, night, 27, -8, 2);
        cord(c, coral, 3, [19, -12], [13, -7], [11, 1]);
        torso(c, -5, -3, 0.7, cyan);
        head(c, -5, -11, 0.85, 0.08, peach, coffee, "bob", "laugh", 1);
        arm(c, cyan, peach, [0, 0], [8, 2], [14, -3], 4);
        cord(c, plum, 5, [-7, 6], [3, 7], [6, 15]);
        box(c, coral, 3, 12, 11, 6, 3, night, 2);
        c.restore();
      },
      function playBlocks({ c, t }) {
        const lift = hold(t, 0.03, 0.32, 0.55, 0.82),
          reach = ease(t, 0.24, 0.65);
        torso(c, -18, 4, 1.06, pink, tan);
        head(
          c,
          -18,
          -4,
          1.02,
          0.11 * lift,
          tan,
          coffee,
          "curly",
          t > 0.67 ? "laugh" : "grin",
          1,
        );
        for (let i = 0; i < 2; i++) {
          box(c, i ? mint : coral, 20, 9 - 15 * i, 17, 16, 2.4, night, 2.5);
          oval(c, cream, 28.5, 17 - 15 * i, 3.7);
        }
        const x = 5 + 23 * reach,
          y = 14 - 27 * lift - 25 * (1 - lift) * reach;
        arm(c, pink, tan, [-7, 9], [-3, 20 - 19 * lift], [x - 9, y + 5], 5);
        at(c, x, y, 0.23 * (1 - reach));
        form(c, gold, [-12, 5], [0, -10], [12, 5]);
        line(c, cream, 2.3, [-5, 1], [0, -5]);
        c.restore();
        rays(c, 39, -11, -0.22, pulse(t, 0.8, 0.16), mint);
      },
    ],
  },
  {
    id: "family",
    color: "#ffc899",
    duration: 2490,
    words: {
      es: [
        "familia",
        "familias",
        "mi familia",
        "nuestra familia",
        "mis familiares",
        "mis padres",
        "tus padres",
        "los padres",
      ],
      ca: [
        "família",
        "famílies",
        "la família",
        "la meva família",
        "els meus familiars",
        "els meus pares",
        "els teus pares",
        "els pares",
      ],
      en: [
        "family",
        "families",
        "my family",
        "our family",
        "relatives",
        "parents",
      ],
      ja: [
        "家族",
        "かぞく",
        "家族みんな",
        "かぞくみんな",
        "ファミリー",
        "両親",
      ],
    },
    scenes: [
      function underOurRoof({ c, t }) {
        const nest = hold(t, 0.1, 0.45, 0.74, 0.98);
        at(c, 0, -2 * nest);
        cord(c, "#ffc587", 4, [-39, 24], [-39, 3], [0, -20], [39, 3], [39, 24]);
        cord(c, coral, 6, [-47, 6], [0, -22], [47, 6]);
        c.restore();
        for (const s of [-1, 1]) {
          const x = s * (27 - 8 * nest);
          torso(c, x, 11, 0.75, s === 1 ? mint : plum);
          head(
            c,
            x,
            6,
            0.78,
            -s * 0.19 * nest,
            s === 1 ? peach : tan,
            s > 0 ? coffee : auburn,
            s > 0 ? "crop" : "bob",
            nest > 0.8 ? "laugh" : "grin",
          );
        }
        head(
          c,
          0,
          20 - 6 * nest,
          0.73,
          0.06 * sin(12 * t),
          peach,
          indigo,
          "tails",
          "laugh",
        );
        line(c, gold, 3.6, [-43, 26], [43, 26]);
        heart(c, 0, -7, 5 * nest, pink);
      },
      function familyWalk({ c, t }) {
        const stride = sin(tau * t * 2),
          swing = hold(t, 0.075, 0.466, 0.601, 0.946);
        const lift = 16 * swing,
          dx = 4 * sin(tau * t);
        oval(c, "#36516a99", 0, 26, 53, 3);
        for (const s of [-1, 1]) {
          const x = 35 * s + dx,
            y = -10 - 1.9 * abs(stride);
          const color = s < 0 ? plum : mint;
          for (const d of [-1, 1]) {
            const foot = x + d * (5 + 4 * stride),
              fy = 24 - 5 * max(0, cos(tau * t * 2) * d);
            cord(c, indigo, 4.9, [x + 4 * d, 9], [foot, fy]);
            line(c, cream, 4.1, [foot - 2, fy], [foot + 2, fy]);
          }
          torso(c, x, y + 6, 0.91, color, tan);
          head(
            c,
            x,
            y,
            0.966,
            -0.097 * s,
            tan,
            coffee,
            s < 0 ? "bob" : "beard",
            swing > 0.52 ? "laugh" : "grin",
            -s,
          );
          arm(
            c,
            color,
            tan,
            [x + s * 10, y + 12],
            [x + s * 11, y + 17],
            [x + s * (16 + 3 * stride), y + 16 - 4 * swing],
            4.62,
          );
          arm(
            c,
            color,
            tan,
            [x - s * 10, y + 12],
            [x - s * 15, y + 19 - 13 * swing],
            [dx + s * 16, 6 - lift],
            5.2,
          );
        }
        at(c, dx, 6 - lift, 0.107 * sin(13 * t));
        for (const d of [-1, 1]) {
          const toe = d * (6 + 6 * swing),
            y = 18 - 8 * swing;
          cord(c, indigo, 3.4, [d * 3, 9], [toe, y]);
          line(c, cream, 3.8, [toe - 1.5, y], [toe + 1.5, y]);
          arm(c, gold, tan, [d * 6, 6], [d * 12, 5], [d * 16, 0], 3.8);
        }
        torso(c, 0, 1, 0.57, gold, tan);
        head(
          c,
          0,
          -3,
          0.67,
          -0.069,
          tan,
          coffee,
          "cap",
          swing > 0.4 ? "laugh" : "grin",
        );
        c.restore();
      },
    ],
  },
  {
    id: "mother",
    color: "#ff8db3",
    duration: 2440,
    words: {
      es: ["mamá", "madre", "mamita", "mami", "madres"],
      ca: ["mare", "mama", "mares", "mareta", "mare meva"],
      en: ["mother", "mothers", "mom", "mum", "mama", "mommy", "moms", "mums"],
      ja: [
        "母",
        "お母さん",
        "お母ちゃん",
        "おかあちゃん",
        "おかあさん",
        "母さん",
        "かあさん",
        "ママ",
        "母親",
        "ははおや",
      ],
    },
    scenes: [
      function lullaby({ c, t }) {
        const rock = sin(tau * t * 1.55),
          nod = hold(t, 0.1, 0.42, 0.68, 0.94);
        at(c, -2, 0, 0.063 * rock);
        torso(c, -6, 4, 1.18, pink, tan);
        head(
          c,
          -10,
          -6 + 2 * nod,
          1.04,
          0.25 * nod,
          tan,
          indigo,
          "bun",
          nod > 0.5 ? "nap" : "grin",
        );
        at(c, 6 + 3 * rock, 11 - 2 * nod, -0.31 + 0.09 * rock);
        box(c, mint, -15, -9, 37, 21, 10, night);
        line(c, cream, 3, [-8, -3], [-2, 7]);
        head(c, 12, -2, 0.72, -0.4, peach, coffee, "baby", "nap");
        c.restore();
        arm(c, pink, tan, [-19, 10], [-6, 21], [13, 18 - 2 * nod], 6);
        c.restore();
        heart(c, 24, -12 + rock * 3, 7 * nod, coral, 0.15);
      },
      function brushingHair({ c, t }) {
        const pass = cycle(2 * t + 0.15),
          down = ease(pass, 0.05, 0.66) - ease(pass, 0.72, 0.98);
        const dx = 7 * pulse(pass, 0.82, 0.2);
        torso(c, -19, 6, 1.01, cyan, cocoa);
        head(c, -20, -7, 1.03, 0.11, cocoa, coffee, "bob", "grin", 1);
        torso(c, 19, 12, 0.67, gold, tan);
        head(
          c,
          19,
          5,
          0.91,
          0.075 * down,
          tan,
          auburn,
          "long",
          "nap",
          0,
          2 * down,
        );
        bow(c, 26, -6, 0.6, pink, 0.23);
        at(c, 3 - dx, -12 + 21 * down, -0.18);
        box(c, pink, -5, -6, 8, 18, 3, night, 2);
        for (let i = 0; i < 4; i++)
          line(c, cream, 2.4, [2, -4 + i * 3], [7, -4 + i * 3]);
        c.restore();
        arm(c, cyan, cocoa, [-12, 9], [-6, 17], [1 - dx, -4 + 21 * down], 5);
        burst(c, 37, -4, 5 * pulse(pass, 0.62, 0.21), gold);
      },
    ],
  },
  {
    id: "father",
    color: "#8fc7ff",
    duration: 2320,
    words: {
      es: ["papá", "padre", "papi", "papito", "mi papá"],
      ca: ["pare", "papa", "el pare", "el meu pare", "pare meu"],
      en: ["father", "fathers", "dad", "dads", "daddy", "papa"],
      ja: [
        "父",
        "お父さん",
        "お父ちゃん",
        "おとうちゃん",
        "おとうさん",
        "父さん",
        "とうさん",
        "パパ",
        "父親",
        "ちちおや",
      ],
    },
    scenes: [
      function shoulderRide({ c, t, ink }) {
        const step = sin(t * 18),
          y = 2 * abs(step);
        ink({ y: -0.03 * abs(step) });
        at(c, 4 * step, y, 0.07 * step, 0.94);
        for (const s of [-1, 1]) {
          cord(c, plum, 5, [6 * s, -8], [16 * s, -2], [16 * s, 11]);
          arm(
            c,
            gold,
            peach,
            [7 * s, -12],
            [13 * s, -13],
            [21 * s, -15 + s * 7 * step],
            4,
          );
        }
        torso(c, 0, -14, 0.78, gold);
        head(
          c,
          0,
          -19,
          0.658,
          0.09 * step,
          peach,
          coffee,
          "tails",
          "laugh",
          0,
          step,
        );
        torso(c, 0, 12, 0.8, mint, tan);
        head(c, 0, 8, 0.961, 0.06 * step, tan, coffee, "beard", "grin");
        for (const s of [-1, 1])
          oval(c, coffee, 3 * s, 11.6, 4.07, 2.12, null, 0, 0.28 * s);
        line(c, cream, 1.82, [-2, 15], [0, 16.6, 2, 15]);
        for (const s of [-1, 1])
          arm(c, mint, tan, [9 * s, 19], [20 * s, 19], [14 * s, 10], 4.8);
        c.restore();
      },
      function bedtimeBook({ c, t }) {
        const turn = hold(t, 0.1, 0.58, 0.75, 1),
          flip = sin(turn * PI);
        head(c, -16, -7, 1.12, 0.087, tan, coffee, "beard", "oh", 1);
        for (const s of [-1, 1]) {
          const x = -16 + 6.85 * s;
          box(c, "#96f3ff36", x - 5.7, -10.5, 11.4, 8.5, 3, night, 1.65);
          line(c, cream, 1.3, [x - 3, -7], [x - 1.8, -8.7]);
          oval(
            c,
            coffee,
            -16 + 3 * s,
            -1.83 + 0.27 * s,
            3.81,
            1.83,
            null,
            0,
            0.22 * s,
          );
        }
        line(c, night, 1.9, [-18, -7], [-14, -7]);
        oval(c, cream, -16, 1, 1.42, 1.24);
        head(
          c,
          18,
          -1 + 3 * flip,
          0.87,
          -0.16,
          peach,
          auburn,
          "bob",
          turn > 0.5 ? "laugh" : "oh",
          -1,
        );
        for (const s of [-1, 1]) {
          at(c, 0, 0, 0, s, 1);
          form(c, plum, [0, 10], [8, 5, 30, 6], [30, 23], [6, 19, 0, 25]);
          flat(c, cream, [1, 9], [9, 4, 27, 4], [27, 8], [8, 8, 1, 13]);
          oval(c, tan, 29, 17, 5, 5, night, 2);
          c.restore();
        }
        form(
          c,
          "#fff0b5",
          [0, 11],
          [15 - 28 * turn, 5 - 8 * flip],
          [23 - 46 * turn, 6 - 9 * flip],
          [20 - 40 * turn, 18 - 7 * flip],
          [0, 23],
        );
        burst(c, 2, -10, 6 * flip, gold);
      },
    ],
  },
  {
    id: "brother",
    color: "#87ceff",
    duration: 2220,
    words: {
      es: [
        "hermano",
        "hermanos",
        "hermanito",
        "mi hermano",
        "hermano mayor",
        "hermano pequeño",
      ],
      ca: [
        "germà",
        "germans",
        "germanet",
        "el meu germà",
        "germà gran",
        "germà petit",
      ],
      en: ["brother", "brothers", "bro", "big brother", "little brother"],
      ja: [
        "兄",
        "あに",
        "お兄ちゃん",
        "おにいちゃん",
        "兄さん",
        "にいさん",
        "お兄さん",
        "おにいさん",
        "弟",
        "おとうと",
        "兄弟",
        "きょうだい",
      ],
    },
    scenes: [
      function kickabout({ c, t }) {
        const u = ease(t, 0.1, 0.81) - 0.42 * ease(t, 0.81, 1),
          a = toss(u);
        for (const s of [-1, 1]) {
          const size = s < 0 ? 0.93 : 0.74,
            shirt = s < 0 ? mint : coral;
          const kick = pulse(t, s < 0 ? 0.145 : 0.81, 0.134);
          at(c, 34 * s, 23 - 28 * size, 0, -s * size, size);
          cord(c, indigo, 5, [-4, 14], [-7, 25]);
          cord(c, indigo, 5, [5, 14], [10 + 7 * kick, 24 - 8 * kick]);
          line(c, cream, 4.1, [-8, 25], [-4, 25]);
          line(
            c,
            cream,
            4.1,
            [8 + 7 * kick, 24 - 8 * kick],
            [13 + 7 * kick, 24 - 8 * kick],
          );
          torso(c, 0, 0, 0.86, shirt, tan);
          arm(c, shirt, tan, [-9, 7], [-14, 8], [-17, 13 - 8 * kick], 4);
          line(c, cream, 3, [-9, 11], [10, 11]);
          head(
            c,
            1,
            -7,
            0.91,
            0.08,
            tan,
            coffee,
            "crop",
            a > 0.8 ? "laugh" : "grin",
            1,
          );
          c.restore();
        }
        const x = -18 + 36 * u,
          y = 15 - 24 * a;
        oval(c, "#51345177", x, 24, 10 - 4 * a, 2.1);
        at(c, x, y, 9 * u);
        oval(c, cream, 0, 0, 8, 8, night, 2.4);
        flat(c, night, [-4, -2], [0, -4], [4, -2], [3, 3], [-2, 4]);
        for (let i = 0; i < 3; i++) {
          line(c, night, 2.5, [0, -4], [0, -8]);
          c.rotate(tau / 3);
        }
        c.restore();
      },
      function multiplayer({ c, t }) {
        const tap = sin(27 * t);
        box(c, "#885d98", -44, -9, 88, 30, 10, night);
        for (const s of [-1, 1]) {
          box(c, "#b77195", s * 43 - 6, 7, 12, 19, 5, night);
          const k = max(0, tap * s),
            x = s * (17 + 3 * abs(tap));
          torso(c, x, 1, s < 0 ? 1.05 : 0.896, mint, tan);
          head(
            c,
            x,
            (s < 0 ? -7 : -2) - 3 * k,
            s < 0 ? 1.08 : 0.88,
            -0.12 * s,
            tan,
            coffee,
            "curly",
            k > 0.75 ? "laugh" : "oh",
          );
          at(c, x, 14 - 2 * k, 0.13 * tap, 0.95);
          form(
            c,
            s < 0 ? cyan : gold,
            [-14, -6],
            [-7, -9, 7, -9, 14, -6],
            [23, 15, 14, 14, 8, 6],
            [-8, 6],
            [-14, 14, -23, 15, -14, -6],
          );
          line(c, night, 3.3, [-12, 0], [-5, 0]);
          line(c, night, 3.3, [-8.5, -3.5], [-8.5, 3.5]);
          oval(c, coral, 10, -2, 2.7);
          oval(c, plum, 6, 2, 2.1);
          for (const d of [-1, 1])
            oval(c, tan, d * (15 - 3 * k), 2, 4.2, 4.2, night, 1.9);
          c.restore();
        }
        burst(c, 0, -13, 4 + 3 * abs(tap), gold);
      },
    ],
  },
  {
    id: "sister",
    color: "#ff85ae",
    duration: 2210,
    words: {
      es: [
        "hermana",
        "hermanas",
        "hermanita",
        "mi hermana",
        "hermana mayor",
        "hermana pequeña",
      ],
      ca: [
        "germana",
        "germanes",
        "germaneta",
        "la meva germana",
        "germana gran",
        "germana petita",
      ],
      en: ["sister", "sisters", "sis", "big sister", "little sister"],
      ja: [
        "姉",
        "あね",
        "お姉ちゃん",
        "おねえちゃん",
        "姉さん",
        "ねえさん",
        "お姉さん",
        "おねえさん",
        "妹",
        "いもうと",
        "姉妹",
      ],
    },
    scenes: [
      function linkedArms({ c, t }) {
        const rock = sin(tau * t * 2),
          lift = abs(rock);
        for (const s of [-1, 1]) {
          const x = s * 16 + rock * 5,
            color = s < 0 ? pink : plum;
          at(c, x, 1 - 3 * lift, 0.17 * rock, s < 0 ? 1 : 0.91);
          for (const d of [-1, 1]) {
            const kick = max(0, d * rock);
            cord(c, peach, 4, [d * 5, 13], [d * (7 + 5 * kick), 23 - 6 * kick]);
            line(
              c,
              night,
              4.8,
              [d * (6 + 5 * kick), 23 - 6 * kick],
              [d * (10 + 5 * kick), 23 - 6 * kick],
            );
          }
          form(c, color, [-6, -1], [6, -1], [14, 16], [0, 20, -14, 16]);
          arm(
            c,
            color,
            peach,
            [7 * s, 1],
            [12 * s, -2],
            [20 * s, -6 + 6 * rock * s],
            4.8,
          );
          head(
            c,
            0,
            -8,
            0.88,
            0.06 * rock,
            peach,
            auburn,
            s < 0 ? "bob" : "tails",
            "laugh",
            0,
            2 * rock,
          );
          bow(c, -7 * s, -17, 0.57, gold, -0.31 * s);
          c.restore();
        }
        arm(
          c,
          pink,
          peach,
          [-8 + 5 * rock, 4],
          [2 + 5 * rock, 11],
          [6 + 5 * rock, 3],
          4,
        );
        arm(
          c,
          plum,
          peach,
          [8 + 5 * rock, 5],
          [-1 + 5 * rock, 10],
          [-5 + 5 * rock, 1],
          4,
        );
      },
      function matchingFlowers({ c, t }) {
        const pin = ease(t, 0.1, 0.52),
          letGo = ease(t, 0.5, 0.84),
          tilt = sin(10 * t);
        torso(c, -20, 4, 1.01, plum, cocoa);
        head(
          c,
          -20,
          -5,
          0.99,
          0.146,
          cocoa,
          coffee,
          "tails",
          "grin",
          1.4,
          tilt,
        );
        bloom(c, -30, -14, 6.7, gold, -0.3);
        torso(c, 20, 8, 0.897, mint, cocoa);
        head(
          c,
          20,
          1,
          0.947,
          -0.16 * pin,
          cocoa,
          coffee,
          "tails",
          letGo > 0.15 ? "laugh" : "grin",
          -1,
          tilt,
        );
        const x = -2 + 15 * pin,
          y = 9 - 18 * pin;
        arm(
          c,
          plum,
          cocoa,
          [-9, 12],
          [-4, 16],
          [x - 4 - 11 * letGo, y + 3 + 21 * letGo],
          5,
        );
        bloom(c, x, y, 7.77 - 1.1 * pin, gold, 1.8 * pin);
        rays(c, 19, -14, -0.8, pulse(t, 0.6, 0.145), gold);
      },
    ],
  },
  {
    id: "grandma",
    color: "#e9bcff",
    duration: 2450,
    words: {
      es: ["abuela", "abuelas", "abuelita", "abuelita mía", "mi abuela"],
      ca: ["àvia", "àvies", "iaia", "iaies", "la meva àvia"],
      en: ["grandma", "grandmother", "grandmothers", "granny", "grandmas"],
      ja: [
        "祖母",
        "そぼ",
        "おばあちゃん",
        "お婆ちゃん",
        "おばあさん",
        "ばあちゃん",
      ],
    },
    scenes: [
      function knitting({ c, t }) {
        const loop = sin(31 * t),
          grow = ease(t, 0, 0.8);
        torso(c, -7, 4, 1.03, mint);
        head(c, -7, -5 + loop, 1.02, 0.09, peach, silver, "bun", "grin");
        glasses(c, -7, -3 + loop, 1.06, 0.09);
        box(c, pink, -18, 13, 23, 8 + 5 * grow, 2, night, 2);
        for (let i = 0; i < 3; i++)
          line(c, cream, 1.9, [-15 + 7 * i, 16], [-12 + 7 * i, 21]);
        line(c, pink, 2.5, [5, 18], [18, 22, 22, 8 + 5 * loop, 33, 16]);
        for (const s of [-1, 1]) {
          const x = -7 + 14 * s;
          cord(c, cream, 2.2, [x, 19], [-7 - s * 8, 5 + 3 * s * loop]);
          oval(c, peach, x, 17 + 2 * s * loop, 5, 5, night, 2.1);
        }
        at(c, 35 - 4 * grow, 16, 0.3 * loop - grow);
        oval(c, pink, 0, 0, 10, 10, night);
        for (const i of [-3, 2])
          line(c, "#ac365f", 2, [-7, i + 2], [-1, i - 4, 7, i - 3]);
        c.restore();
      },
      function bakedCookies({ c, t }) {
        const serve = hold(t),
          scent = sin(19 * t);
        torso(c, -16, 6, 1.04, coral, beige);
        head(
          c,
          -16,
          -5 + serve,
          1.07,
          0.086 * serve,
          beige,
          silver,
          "bun",
          serve > 0.65 ? "laugh" : "grin",
        );
        glasses(c, -16, -3 + serve, 1.1, 0.086 * serve);
        at(
          c,
          7 + 12 * serve,
          16 - 2 * serve,
          -0.15 + 0.16 * serve,
          0.84 + 0.19 * serve,
        );
        oval(c, cream, 0, 3, 27, 6, night, 2.4);
        for (const i of [-1, 1, 0]) {
          at(c, i * 12, i ? -1 : -5, 0.24 * i);
          oval(c, "#ee974a", 0, 0, 9.5, 7.5, night, 2.1);
          for (const [x, y] of [
            [-4, -2],
            [3, -2],
            [0, 3],
          ])
            oval(c, coffee, x, y, 1.65);
          c.restore();
        }
        oval(c, gold, -21, 6, 7, 4.4, night, 2.2);
        c.restore();
        for (const i of [0, 1])
          line(
            c,
            "#ffedcdce",
            2.4,
            [19 + 10 * i, -3],
            [14 + 10 * i, -9, 25 + 10 * i, -11, 19 + 10 * i + scent * 2, -19],
          );
      },
    ],
  },
  {
    id: "daughter",
    color: "#ffaecc",
    duration: 2260,
    words: {
      es: ["hija", "hijas", "hijita", "mi hija", "hija mía"],
      ca: ["filla", "filles", "filleta", "la meva filla", "filla meva"],
      en: ["daughter", "daughters", "my daughter", "my little girl"],
      ja: ["娘", "むすめ", "娘たち", "むすめたち", "愛娘", "まなむすめ"],
    },
    scenes: [
      function littleDancer({ c, t }) {
        const turn = ease(t, 0.06, 0.85),
          lift = sin(PI * turn),
          p = cos(tau * turn);
        torso(c, -24, 4, 1.07, mint, cocoa);
        head(c, -24, -5, 1.155, 0.14, cocoa, coffee, "bob", "laugh", 2);
        bloom(c, -35, -14, 5.2, cream, 0.21);
        arm(
          c,
          mint,
          cocoa,
          [-12, 11],
          [-6, 7],
          [2 + 2 * lift, -10 - 8 * lift],
          5.8,
        );
        at(c, 19, 1 - 6 * lift, 0.15 * lift);
        cord(c, tan, 3.4, [-3, 9], [-4, 21]);
        cord(c, tan, 3.4, [3, 10], [9 + 8 * lift, 18 - 4 * lift]);
        line(c, pink, 4.4, [-6, 22], [1, 22]);
        line(
          c,
          pink,
          3.96,
          [9 + 8 * lift, 18 - 4 * lift],
          [13 + 8 * lift, 18 - 3 * lift],
        );
        arm(c, pink, tan, [-7, 0], [-13, -5], [-17, -11], 3.9);
        arm(c, pink, tan, [6, 0], [12, 2], [17 + 5 * lift, 3 - 6 * lift], 4.2);
        form(
          c,
          pink,
          [-5, -2],
          [5, -2],
          [7, 5],
          [16, 10],
          [0, 17, -16, 10],
          [-6, 5],
        );
        line(c, cream, 2, [-4, 4], [4, 4]);
        head(c, 0, -7, 0.76, 0.15 * p, tan, coffee, "bun", "grin", 2 * p);
        bloom(c, -5 * p, -15, 4.3, cream);
        c.restore();
        burst(c, 41, -11, 7 * lift, gold);
      },
      function daisyForDad({ c, t }) {
        const give = hold(t, 0.03, 0.46, 0.76, 0.95),
          nod = pulse(t, 0.56, 0.23);
        torso(c, 21, 4, 1.06, cyan, tan);
        head(
          c,
          21,
          -6 + 3 * nod,
          1.08,
          -0.1 * give,
          tan,
          indigo,
          "beard",
          nod > 0.52 ? "nap" : "grin",
          -2,
        );
        torso(c, -23, 10, 0.78, coral, tan);
        head(c, -23, 3, 0.86, 0.16, tan, indigo, "tails", "laugh", 1);
        const x = -10 + 12 * give;
        at(c, x, 9, 0.23 * give);
        line(c, mint, 3, [0, 10], [0, -15]);
        flat(c, "#83dc65", [0, 1], [1, -7, 10, -6], [7, 0, 0, 1]);
        bloom(c, 0, -14, 8.5, cream, 0.32 * give);
        c.restore();
        arm(c, coral, tan, [-16, 15], [-12, 19], [x - 2, 14], 4);
        arm(c, cyan, tan, [12, 14], [9, 19], [9 - 6 * give, 9], 5);
        heart(c, 3, -19, 5.7 * give, pink);
      },
    ],
  },
  {
    id: "son",
    color: "#75c9ff",
    duration: 2230,
    words: {
      es: ["hijo", "hijos", "hijito", "mi hijo", "hijo mío"],
      ca: ["fill", "fills", "fillet", "el meu fill", "fill meu"],
      en: ["son", "sons", "my son", "my little boy"],
      ja: [
        "息子",
        "むすこ",
        "息子たち",
        "むすこたち",
        "一人息子",
        "ひとりむすこ",
      ],
    },
    scenes: [
      function ourLittleBoy({ c, t, ink }) {
        const stretch = hold(t, 0.11, 0.37, 0.71, 0.9),
          mark = ease(t, 0.34, 0.52);
        const h = 5 * stretch,
          bob = sin(12 * t) * 0.4;
        ink({ y: -0.042 * stretch, scaleY: 1 + 0.032 * stretch });
        box(c, "#efbb79", -35, -27, 15, 55, 3, night);
        for (let i = 0; i < 7; i++) {
          const y = 23 - 7 * i;
          line(c, "#92544c", 2.2, [-34, y], [-30 + 3 * (i % 2), y]);
        }
        line(c, indigo, 3, [-34, -7], [-22, -7]);
        if (mark) line(c, coral, 3.7, [-34, -21], [-34 + 13 * mark, -21]);
        const step = 2 * stretch;
        at(c, 2, -h + bob);
        for (const s of [-1, 1]) {
          cord(c, indigo, 6, [6 * s, 17], [s * (7 + step), 22 + h]);
          at(c, s * (8 + step), 24 + h, -s * stretch * 0.39);
          box(c, coral, -6, -3.5, 12, 7, 3, night, 2);
          line(c, cream, 1.9, [-4, 2], [4, 2]);
          c.restore();
        }
        torso(c, 0, 5, 0.85, gold);
        box(c, "#528ddd", -10, 11, 20, 8, 2, night, 1.9);
        for (const s of [-1, 1]) {
          line(c, "#528ddd", 3, [7 * s, 9], [7 * s, 14]);
          oval(c, gold, 7 * s, 13, 1.5);
          arm(
            c,
            gold,
            peach,
            [s * 10, 10],
            [s * 15, 16],
            [s * 16, 18 - 4 * stretch],
            4,
          );
        }
        head(
          c,
          0,
          -0.3,
          1.01,
          -0.06 * stretch,
          peach,
          coffee,
          "crop",
          stretch > 0.7 ? "laugh" : "grin",
          -1,
        );
        c.restore();
        at(c, 4 + 14 * ease(t, 0.61, 0.91), -16 - h - 0.7 * mark, 0.05);
        form(
          c,
          peach,
          [26, -4],
          [7, -8],
          [1, -8],
          [-24, -5],
          [-29, 1, -24, 2],
          [1, 2],
          [0, 6, 5, 7],
          [11, 5],
          [16, 9, 21, 5],
          [28, 4],
        );
        line(c, cocoa, 1.9, [0, 2], [8, 2]);
        line(c, cocoa, 1.9, [11, 5], [12, 1]);
        box(c, mint, 24, -7, 15, 15, 3, night, 2);
        line(c, cream, 2.2, [29, -4], [29, 5]);
        c.restore();
        heart(
          c,
          34,
          4 - 5 * stretch,
          8 * hold(t, 0.2, 0.5, 0.67, 0.9),
          pink,
          0.13,
        );
      },
      function homeFromSchool({ c, t, ink }) {
        const run = ease(t, 0.03, 0.43),
          hug = hold(t, 0.26, 0.48, 0.83, 0.985),
          bounce = pulse(t, 0.47, 0.135);
        ink({ x: -0.048 * bounce, scale: 1 + 0.033 * hug });
        const step = sin(t * 32) * (1 - run);
        const x = -30 + 37 * run;
        const y = -5 - 5 * abs(step) + 3 * bounce + sin(t * 14);
        const knee = 27 + 1 * bounce;
        for (const side of [1, -1]) {
          const leg = knee + 13.2 * (side + 1);
          box(c, tan, leg - 6, -17, 12, 40, 5, night);
          form(
            c,
            auburn,
            [leg - 6, 16],
            [leg + 6, 16],
            [leg + 7, 25],
            [leg - 17, 25],
            [leg - 18, 18, leg - 6, 16],
          );
          line(c, coral, 2, [leg - 12, 21], [leg - 8, 19]);
        }
        form(c, "#ce75cb", [23, -29], [53, -29], [61, -4], [45, 0, 14, -4]);
        line(c, "#ffcbdd", 3, [19, -9], [36, -6, 57, -9]);
        for (let i = 0; i < 3; i++)
          oval(c, cream, 28 + 12 * i, -18 - (i % 2) * 4, 2.4);
        if (hug > 0.32) {
          const reach = (hug - 0.32) / 0.68;
          oval(
            c,
            peach,
            knee + 5 + 3 * reach,
            2,
            4 * reach,
            4.5 * reach,
            night,
            1.8,
          );
        }
        at(c, x, y);
        for (const side of [-1, 1]) {
          const dx = 5 * side + step * 6 * side;
          cord(c, indigo, 6, [side * 4, 17], [dx, 21], [dx, 26]);
          box(c, cream, dx - 4, 24, 11, 5, 2.5, night, 2);
        }
        box(c, "#359dd1", -19, 4, 15, 18, 5, night);
        box(c, cyan, -20, 11, 9, 8, 2);
        torso(c, 0, 7, 0.8, gold);
        line(c, "#267bbf", 4, [-7, 9], [-6, 17]);
        head(
          c,
          0,
          0,
          1.06,
          0.1 + 0.16 * hug,
          peach,
          coffee,
          "cap",
          hug > 0.35 ? "laugh" : "grin",
          1.5,
        );
        arm(
          c,
          gold,
          peach,
          [0, 12],
          [13, 18],
          [14 + 12 * hug, 5 + 9 * hug],
          5.1,
        );
        c.restore();
        heart(c, -13, -18 - pulse(t, 0.69, 0.25) * 3, hug * 8, coral, -0.15);
      },
    ],
  },
  {
    id: "stranger",
    color: "#989bff",
    duration: 2450,
    words: {
      es: [
        "un extraño",
        "una extraña",
        "desconocido",
        "desconocida",
        "desconocidos",
        "desconocidas",
        "dos extraños",
      ],
      ca: [
        "desconegut",
        "desconeguda",
        "desconeguts",
        "desconegudes",
        "un estrany",
        "una estranya",
      ],
      en: ["stranger", "strangers", "a stranger", "total stranger"],
      ja: [
        "知らない人",
        "しらないひと",
        "見知らぬ人",
        "みしらぬひと",
        "他人",
        "たにん",
      ],
    },
    scenes: [
      function passerby({ c, t }) {
        const x = 29 - 50 * ease(t, 0.04, 0.97),
          step = sin(21 * t);
        line(c, "#7191bf", 4, [27, 23], [27, -22], [9, -22]);
        flat(c, "#fff09a3d", [3, -13], [14, -13], [34, 23], [-18, 23]);
        oval(c, "#ffdc8059", 9, 23, 28, 3.4);
        oval(c, "#fff6b3", 9, -15, 7, 6);
        form(c, plum, [0, -16], [5, -23], [13, -23], [18, -16]);
        at(c, x, 2 - 2 * abs(step), 0.05 * step);
        for (const s of [-1, 1])
          line(c, night, 5.8, [s * 5, 11], [s * 8 * step, 21]);
        form(c, "#60739b", [-9, -1], [8, -1], [14, 16], [-15, 16]);
        oval(c, indigo, 0, -7, 11, 9, night);
        for (const s of [-1, 1]) oval(c, cream, 4 * s - 1, -6, 1.6, 2.1);
        box(c, coral, -11, -2, 23, 5, 2.5, night);
        flat(
          c,
          coral,
          [9, -2],
          [19, -7 + 3 * step],
          [26, -4 + 4 * step],
          [16, 3],
        );
        form(
          c,
          "#687692",
          [-17, -11],
          [-10, -13],
          [-7, -22],
          [9, -21],
          [12, -13],
          [17, -10],
        );
        line(c, night, 3.7, [-9, -15], [10, -14]);
        c.restore();
      },
      function whoWasThat({ c, t }) {
        const wave = hold(t, 0.01, 0.27, 0.71, 0.92);
        const recoil = hold(t, 0.17, 0.4, 0.67, 0.93),
          tilt = sin(t * 10) * recoil;
        const stranger = 35 - 9 * ease(t, 0.03, 0.53);
        at(c, stranger, 1.1 * cos(10 * t) - 0.8, -0.045 * wave);
        arm(
          c,
          "#8f8edd",
          peach,
          [-11, 17],
          [-26, 23],
          [-26, 17 - 16 * wave],
          7,
        );
        openPalm(c, -26, 16 - 16 * wave, 0.48 * sin(22 * t), 0.64, peach);
        form(
          c,
          "#756abc",
          [-22, 24],
          [-21, 10, -11, 5],
          [12, 5],
          [20, 11, 22, 24],
        );
        oval(c, indigo, -2, -4, 15, 15.6, night);
        const eyes = 1 - 0.9 * pulse(t, 0.63, 0.05);
        for (const s of [-1, 1]) oval(c, cream, -5 + s * 6, -4, 2, 2.5 * eyes);
        form(
          c,
          "#8a82d4",
          [-17, 3],
          [-24, -17, -8, -24, 2, -23],
          [16, -20, 20, -3, 13, 7],
          [9, -6, 1, -14],
          [-14, -12, -17, 3],
        );
        form(c, mint, [-19, 2], [-5, 6, 15, 1], [15, 10], [-12, 15, -19, 9]);
        flat(c, "#27b998", [6, 10], [16, 4], [22, 17], [14, 15], [13, 20]);
        c.restore();
        at(c, -29 - 4 * recoil, 2);
        torso(c, 0, 8, 0.88, coral);
        head(c, 0, -4, 1.16, 0.22 * tilt, peach, coffee, "crop", "oh", 2);
        for (const side of [-1, 1]) {
          const y = 17 - 16 * recoil + side * tilt * 3;
          arm(
            c,
            coral,
            peach,
            [side * 10, 15],
            [side * 18, 22],
            [side * 21, y + 2],
            4.9,
          );
          oval(c, peach, side * 22, y, 6, 3, night, 1.7, -0.12 * side);
        }
        c.restore();
        if (recoil > 0.02) {
          at(c, -9, -20, -0.17 * tilt, 0.95 * recoil);
          line(
            c,
            gold,
            3.9,
            [-5, -3],
            [-4, -11, 8, -8, 5, -2],
            [3, 1, 0, 0, 0, 3],
          );
          oval(c, gold, 0, 9, 2.2);
          c.restore();
        }
      },
    ],
  },
  {
    id: "someone",
    color: "#a4cfff",
    duration: 2150,
    words: {
      es: ["alguien", "alguien más", "alguna persona", "alguien como tú"],
      ca: ["algú", "algú altre", "alguna persona", "algú com tu", "algú més"],
      en: [
        "someone",
        "somebody",
        "someone else",
        "somebody else",
        "someone like you",
      ],
      ja: ["誰か", "だれか", "何者か", "なにものか", "誰かが", "だれかが"],
    },
    scenes: [
      function atTheDoor({ c, t }) {
        const open = hold(t, 0.15, 0.45, 0.68, 0.95),
          peek = pulse(t, 0.56, 0.22);
        const knock = pulse(t, 0.12, 0.06) + pulse(t, 0.24, 0.06);
        box(c, "#d27948", -24, -25, 48, 51, 4, night, 3);
        box(c, "#464066", -20, -21, 40, 47, 2, night);
        c.save();
        c.clip();
        const x = -5 + 13 * peek;
        torso(c, x, 6, 0.928, plum, cocoa);
        head(
          c,
          x,
          -1,
          0.919,
          0.143 * peek,
          cocoa,
          coffee,
          "curly",
          peek > 0.31 ? "oh" : "grin",
          1,
        );
        c.restore();
        const w = 39 - 23 * open;
        form(
          c,
          gold,
          [-20, -21],
          [-20 + w, -21 + 4 * open],
          [-20 + w, 26 + open],
          [-20, 26],
        );
        line(
          c,
          "#ee8b50",
          2,
          [-16, -16],
          [-24 + w, -16 + 4 * open],
          [-24 + w, 0],
          [-16, 0],
          [-16, -16],
        );
        oval(c, "#fff4b3", -25 + w, 8, 3.6, 3.6, night, 2);
        if (open > 0.07)
          oval(c, cocoa, -20 + w, 13, 4.58 * open, 5.7 * open, night, 1.93);
        rays(c, 28, -5, 0.07, 0.22 + 0.76 * knock, mint);
      },
      function guessWho({ c, t, fran }) {
        const cover = hold(t, 0.082, 0.343, 0.466, 0.718),
          peek = hold(t, 0.2, 0.484, 0.78, 0.963);
        const x = 4 + 20 * peek,
          y = -3 - 6 * peek;
        const center = -5 - 7 * peek;
        torso(c, x, y + 3, 0.94, plum, tan);
        head(
          c,
          x,
          y,
          0.954,
          -0.122 * peek,
          tan,
          coffee,
          "tails",
          peek > 0.61 ? "laugh" : "grin",
          -1,
          sin(11 * t),
        );
        for (const s of [-1, 1]) {
          cord(
            c,
            plum,
            6.45,
            [x + 6 * s, y + 8],
            [center + s * 24, 16],
            [center + s * 23, 4],
          );
        }
        fran(
          center,
          3 + sin(11 * t),
          1.062,
          0.056 * (1 - cover),
          cover > 0.72 ? "surprise" : peek > 0.83 ? "laugh" : "smile",
        );
        for (const s of [-1, 1]) {
          const wx = center + s * (21 - 8.5 * cover),
            wy = 6 - 7.5 * cover;
          cord(c, plum, 6.44, [center + s * 23, 4], [wx, wy]);
          at(c, wx, wy, 0.18 * (1 - cover) * s, s * 0.693, 0.69);
          form(
            c,
            tan,
            [0, 7],
            [-11, 7],
            [-18, 6, -14, 3],
            [-20, 1, -15, -2],
            [-19, -6, -12, -7],
            [-5, -6],
            [-8, -12, -3, -11],
            [5, -6],
            [6, 4, 0, 7],
          );
          line(c, "#a75140", 1.36, [-13, -2], [-5, -2]);
          line(c, "#a75140", 1.36, [-13, 2], [-5, 2]);
          c.restore();
        }
        rays(c, x + 16, y - 7, -0.42, 0.771 * peek, gold);
      },
    ],
  },
  {
    id: "everyone",
    color: "#9cefc6",
    duration: 2270,
    words: {
      es: [
        "todos",
        "todas",
        "todo el mundo",
        "todos juntos",
        "cada uno",
        "cada una",
      ],
      ca: ["tothom", "tots", "totes", "tot el món", "tots junts", "cadascú"],
      en: [
        "everyone",
        "everybody",
        "all of us",
        "all of you",
        "every one of us",
      ],
      ja: [
        "みんな",
        "皆",
        "皆さん",
        "みなさん",
        "全員",
        "ぜんいん",
        "みんなで",
      ],
    },
    scenes: [
      function singAlong({ c, t, fran, ink }) {
        const k = sin(14 * t);
        ink({ y: -0.03 * abs(k) });
        for (const i of [-2, 2, -1, 1]) {
          const beat = max(0, cos(t * 15 - i)),
            x = i * 20;
          const y = 2 - 7 * beat + 2 * (abs(i) - 1),
            color = [gold, mint, cream, coral, plum][i + 2];
          const skin = i > 0 ? peach : cocoa;
          if (abs(i) === 2)
            arm(
              c,
              color,
              skin,
              [x, y + 9],
              [x * 1.2, y + 8],
              [x * 1.25, y - 10 * beat],
              4.8,
            );
          torso(c, x, y + 5, 0.74, color, skin);
          head(
            c,
            x,
            y,
            0.76,
            0.12 * k,
            skin,
            i > 0 ? auburn : coffee,
            ["cap", "curly", "bun", "tails", "crop"][i + 2],
            beat > 0.37 ? "laugh" : "oh",
            0,
            k,
          );
        }
        fran(0, 1 + 2 * k, 1, 0.065 * k, k > 0.6 ? "laugh" : "sing");
      },
      function aroundTheWorld({ c, t, ink }) {
        const join = hold(t, 0.031, 0.395, 0.762, 0.98),
          beat = sin(tau * 2 * t);
        ink({ scale: 1 + 0.036 * join });
        for (const d of [-1, 1]) {
          const x = (23 - 8 * join) * d,
            y = -7 - 4 * join + 1.42 * d * beat;
          const color = d < 0 ? plum : coral,
            skin = d < 0 ? peach : cocoa;
          torso(c, x, y + 4, 0.788, color, skin);
          arm(
            c,
            color,
            skin,
            [x + 6 * d, y + 9],
            [x + 14 * d, y + 2],
            [x + 17 * d, y - 8 * join],
            4.02,
          );
          head(
            c,
            x,
            y,
            0.799,
            0.113 * d * beat,
            skin,
            d < 0 ? indigo : coffee,
            d < 0 ? "tails" : "curly",
            join > 0.51 ? "laugh" : "grin",
          );
        }
        at(c, 0, 12, 0, 1.052 - 0.116 * (1 - join));
        oval(c, "#4abded", 0, 0, 16.36, 16.36, night);
        c.save();
        c.clip();
        for (let i = 0; i < 2; i++) {
          at(c, 8 - 34 * t + 39 * i, 0);
          flat(
            c,
            "#97e472",
            [-15, -16],
            [0, -15],
            [7, -9],
            [-2, -6],
            [0, -1],
            [-6, -1],
            [-5, 4],
            [2, 6],
            [-5, 16],
            [-9, 5],
            [-8, -3],
            [-14, -7],
          );
          flat(c, "#a9ee89", [12, 0], [16, -4], [21, 0], [20, 7], [14, 10]);
          c.restore();
        }
        line(c, "#cdefff", 2.25, [-11, -8], [-8, -13, -5, -13]);
        c.restore();
        c.restore();
        for (const d of [-1, 1]) {
          const x = d * (39 - 6 * join),
            y = 1 + 1.64 * d * beat;
          const shirt = d < 0 ? gold : mint,
            skin = d < 0 ? cocoa : beige;
          torso(c, x, y + 5, 0.904, shirt, skin);
          arm(
            c,
            shirt,
            skin,
            [x + 10 * d, y + 10],
            [x + 16 * d, y + 9],
            [x + 16 * d, y - 8 * join + 3 * d * beat],
            4.63,
          );
          head(
            c,
            x,
            y,
            0.912,
            -0.093 * d * join,
            skin,
            indigo,
            d < 0 ? "cap" : "bob",
            join > 0.46 ? "laugh" : "grin",
          );
          arm(
            c,
            shirt,
            skin,
            [x - 10 * d, y + 11],
            [x - 16 * d, y + 18],
            [x - 18 * d, 12],
            4.3,
          );
        }
      },
    ],
  },
];

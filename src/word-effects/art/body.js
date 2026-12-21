const ease = (start, end, t) => {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, peak, left, right = left) =>
  t < peak ? ease(peak - left, peak, t) : 1 - ease(peak, peak + right, t);
const life = (t) => ease(0, 0.125, t) * (1 - ease(0.83, 1, t));
const tau = Math.PI * 2;
function stage(ctx, em, alpha) {
  ctx.scale(em / 100, em / 100);
  ctx.globalAlpha *= alpha;
  ctx.lineCap = ctx.lineJoin = "round";
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function curve(c, fill, stroke, width, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const points of segments) {
    if (points.length === 2) c.lineTo(...points);
    else if (points.length === 4) c.quadraticCurveTo(...points);
    else c.bezierCurveTo(...points);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
const paint = (c, fill, ...path) => curve(c, fill, null, 0, ...path);
const line = (c, color, width, ...path) =>
  curve(c, null, color, width, ...path);

const eyes = {
  id: "eyes",
  color: "#71ebdb",
  duration: 2180,
  words: {
    es: ["ojos", "ojo", "ojitos", "mirada", "miradas", "pupilas", "párpados"],
    ca: [
      "ulls",
      "ull",
      "ullets",
      "mirada",
      "mirades",
      "pupil·les",
      "parpelles",
    ],
    en: ["eyes", "eye", "gaze", "eyelid", "eyelids"],
    ja: [
      "瞳",
      "ひとみ",
      "目",
      "眼",
      "眼差し",
      "まなざし",
      "両目",
      "りょうめ",
      "まぶた",
      "瞼",
    ],
  },
  draw({ ctx: c, t, w, em, ruby, ink, accent }) {
    const a = life(t);
    const blink = pulse(t, 0.305, 0.052, 0.09) + pulse(t, 0.785, 0.053, 0.08);
    const look =
      -ease(0.04, 0.18, t) + 2 * ease(0.28, 0.38, t) - ease(0.57, 0.71, t);
    const open =
      (0.07 + 0.93 * ease(0, 0.15, t)) * (1 - blink) * (1 - ease(0.89, 1, t));
    ink({
      x: look * em * 0.054 * a,
      scaleY: 1 - 0.115 * blink,
      y: em * 0.025 * blink,
    });
    stage(c, em, a);
    c.translate(0, ruby ? 105 : -99);
    const size = Math.min(1, ((100 * w) / em + 114) / 152);
    c.scale(size, size);
    const top = 6 - 54 * open,
      bottom = 6 + 36 * open;
    const lid = [
      [-70, 2],
      [-31, top, 31, top, 70, 2],
    ];
    c.save();
    paint(c, "#f7ffec", ...lid, [35, bottom, -35, bottom, -70, 2]);
    c.clip();
    c.translate(look * 20, -4);
    oval(c, "#14384e", 0, 0, 31);
    oval(c, accent, 0, 2, 26);
    oval(c, "#28999e", 0, -6, 24, 20);
    for (let i = 0; i < 7; i++) {
      const ang = 0.35 + i * 0.4;
      line(
        c,
        "#c6ffdb",
        2.5,
        [19 * Math.cos(ang), 19 * Math.sin(ang)],
        [24 * Math.cos(ang), 24 * Math.sin(ang)],
      );
    }
    oval(c, "#0e2238", 0, 0, 15.5);
    oval(c, "#ffffff", -8, -10, 7);
    oval(c, "#dffffe", 10, 7, 3.3);
    c.restore();
    line(c, "#206673", 10, ...lid);
    line(c, accent, 5, ...lid);
    for (let i = -1; i <= 1; i++) {
      const y = 2 + 0.75 * (top - 2) * (1 - i * i * 0.22);
      line(c, accent, 5, [i * 37, y], [i * 44, y - 6 - open * 8]);
    }
  },
};

const hair = {
  id: "hair",
  color: "#ffb262",
  duration: 2440,
  words: {
    es: [
      "cabello",
      "cabellos",
      "pelo",
      "melena",
      "mechón",
      "mechones",
      "rizos",
      "trenzas",
    ],
    ca: [
      "cabells",
      "cabell",
      "cabellera",
      "floc de cabells",
      "rínxols",
      "trena",
      "dues trenes",
    ],
    en: ["hair", "tresses", "curls", "braid", "braids", "locks of hair"],
    ja: [
      "髪",
      "髪の毛",
      "黒髪",
      "前髪",
      "かみのけ",
      "くろかみ",
      "まえがみ",
      "長い髪",
      "ながいかみ",
    ],
  },
  draw({ ctx: c, t, w, em, count, glyph, accent }) {
    const a = life(t);
    const swing = (x) => Math.sin(tau * (t * 1.53 - x * 0.42));
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) / count;
      glyph(i, {
        y: em * 0.055 * a * swing(along),
        rotate: 0.045 * a * swing(along - 0.36),
      });
    }
    stage(c, em, a);
    c.translate(0, 104);
    const size = Math.min(1.18, ((w / em) * 100 + 112) / 237);
    c.scale(size, 0.98);
    c.translate(-37, 2 * swing(0.13));
    oval(c, "#9a364b", -29, -2, 38, 36);
    oval(c, "#ffca95", -39, 9, 28, 29);
    oval(c, "#ffca95", -64, 12, 7, 5);
    oval(c, "#ff8d77", -43, 17, 8, 4);
    oval(c, "#4f2643", -54, 6, 4.2, 6.1 - 5 * pulse(t, 0.487, 0.071));
    line(c, "#954040", 3, [-62, 23], [-58, 25, -54, 22]);
    const tuft = 5 * swing(0.38);
    paint(
      c,
      "#e86741",
      [-70, -5 + tuft],
      [-64, -50, -1, -52, 5, -9],
      [6, 14, -6, 26, -22, 27],
      [-18, 8, -33, 5, -37, -12],
      [-43, -5, -50, -2, -55, -3 + tuft],
      [-51, -10],
      [-61, -4 + tuft, -70, -5 + tuft],
    );
    oval(c, "#ffbc89", -26, 11, 8, 9);
    line(c, accent, 6, [-57, -20 + tuft], [-47, -31, -32, -30]);
    line(c, "#ffe7ac", 4, [-42, -27], [-36, -28]);
    c.rotate(swing(0) * 0.07);
    const mid = 10 * swing(0.45),
      tip = 17 * swing(1);
    c.scale(0.42 + 0.58 * ease(0, 0.26, t), 1);
    paint(
      c,
      "#9a364b",
      [-6, 1],
      [37, -98, 102, 44 + mid, 147, tip - 19],
      [131, tip + 48, 71, 20 + mid, 45, 14 + mid],
      [25, 8, 9, 25, -6, 1],
    );
    paint(
      c,
      "#e86741",
      [-6, 0],
      [32, -89, 106, 44 + mid, 147, tip - 19],
      [116, tip + 32, 64, mid + 4, 29, 0],
      [10, -2, 14, 20, -6, 0],
    );
    paint(
      c,
      accent,
      [0, -7],
      [53, -75, 90, 39 + mid, 141, tip - 13],
      [92, 32 + mid, 45, -47, 0, -7],
    );
    line(c, "#ffe7ac", 5, [18, -22], [31, -29, 48, -22]);
    line(c, "#fff4cd", 4, [56, -19], [59, -18]);
    line(c, "#ff9c53", 4, [6, 8], [37, -6, 88, 53 + mid, 129, tip + 12]);
    line(c, "#bd5341", 3, [5, 8], [33, 38, 49, 19 + mid, 72, 36 + mid]);
    c.rotate(0.24 * swing(0.16));
    c.scale(0.76, 0.76);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, side);
      paint(
        c,
        "#ac2862",
        [0, 0],
        [-32, 0, -42, -11, -28, -27],
        [-12, -40, -5, -13, 0, 0],
      );
      paint(
        c,
        "#ff6089",
        [0, -2],
        [-34, -6, -39, -17, -26, -29],
        [-15, -39, -4, -12, 0, -2],
      );
      line(c, "#ffb4aa", 4, [-25, -23], [-27, -17, -15, -13]);
      c.restore();
    }
    oval(c, "#ffd992", 0, 0, 10);
    oval(c, "#fff4dc", -3, -3, 4);
  },
};

const clap = {
  id: "clap",
  color: "#ffd06c",
  duration: 1920,
  words: {
    es: [
      "aplauso",
      "aplausos",
      "aplaudir",
      "aplaude",
      "aplaudes",
      "aplaudo",
      "aplaudiendo",
      "dar palmas",
      "dando palmas",
    ],
    ca: [
      "aplaudiment",
      "aplaudiments",
      "aplaudir",
      "aplaudeix",
      "aplaudeixes",
      "aplaudint",
      "picar de mans",
      "picant de mans",
    ],
    en: [
      "applause",
      "clap",
      "claps",
      "clapped",
      "clapping",
      "applaud",
      "applauding",
    ],
    ja: [
      "拍手",
      "はくしゅ",
      "手を叩く",
      "手拍子",
      "てをたたく",
      "てびょうし",
      "手を叩いて",
      "手をたたいて",
      "てをたたいて",
    ],
  },
  draw({ ctx: c, t, w, em, ink, accent }) {
    const a = life(t);
    const hits = [0.235, 0.43, 0.69];
    let closed = 0,
      flash = 0,
      bounce = 0;
    for (const hit of hits) {
      closed += pulse(t, hit, 0.082, 0.108);
      flash += pulse(t, hit + 0.052, 0.055, 0.088);
      bounce +=
        pulse(t, hit + 0.052, 0.052, 0.088) -
        0.4 * pulse(t, hit - 0.012, 0.04, 0.022);
    }
    ink({
      y: -em * 0.089 * bounce,
      scaleY: 1 + 0.062 * bounce,
      scaleX: 1 - 0.048 * closed,
    });
    stage(c, em, a);
    c.translate(0, 103);
    const size = Math.min(1, ((w / em) * 100 + 110) / 215);
    c.scale(size, size);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      c.translate(-45 + 18 * closed, 34 - 3 * closed);
      c.rotate(-0.29 + 0.47 * closed);
      paint(
        c,
        sign === 1 ? "#de4f6d" : "#327b9e",
        [-19, -6],
        [17, -6],
        [18, 11],
        [-18, 11],
      );
      line(c, sign === 1 ? "#ff97a2" : "#81e7d9", 6, [-16, 0], [15, 0]);
      curve(
        c,
        "#e67955",
        "#8d443d",
        2,
        [-14, -6],
        [-22, -25, -24, -39, -21, -59],
        [-20, -66, -15, -66, -13, -61],
        [-12, -70, -8, -77, -3, -71],
        [0, -84, 7, -81, 8, -74],
        [10, -80, 15, -77, 14, -69],
        [12, -43],
        [21, -55, 26, -49, 23, -40],
        [19, -22, 12, -17, 12, -6],
        [-14, -6],
      );
      paint(
        c,
        "#ffc078",
        [-11, -7],
        [-19, -33, -14, -47, -13, -61],
        [-12, -71, -8, -76, -3, -71],
        [0, -83, 7, -81, 8, -74],
        [11, -79, 15, -77, 14, -69],
        [11, -38],
        [16, -50, 25, -55, 23, -40],
        [19, -22, 12, -17, 12, -7],
      );
      line(c, "#dc714a", 3, [-3, -69], [-6, -46]);
      line(c, "#dc714a", 3, [7, -72], [4, -46]);
      line(c, "#e98b55", 4, [-1, -23], [0, -34, 11, -40]);
      line(c, "#ffeaab", 3, [11, -71], [9, -55]);
      c.restore();
      c.save();
      c.scale(sign, 1);
      c.globalAlpha *= flash;
      for (let i = -1; i <= 1; i++) {
        const x = 48 + 15 * flash;
        line(
          c,
          i === 0 ? "#ff8770" : accent,
          6,
          [x, -13 + 14 * i],
          [x + 18 * flash, -13 + 25 * i],
        );
      }
      c.restore();
    }
  },
};

const breath = {
  id: "breath",
  color: "#ff9eaa",
  duration: 2560,
  words: {
    es: [
      "aliento",
      "respirar",
      "respiro",
      "respira",
      "respiras",
      "respirando",
      "respiración",
      "suspiro",
      "suspiros",
    ],
    ca: [
      "alè",
      "respirar",
      "respiro",
      "respira",
      "respires",
      "respirant",
      "respiració",
      "sospir",
      "sospirs",
    ],
    en: [
      "breath",
      "breaths",
      "breathe",
      "breathes",
      "breathed",
      "breathing",
      "exhale",
      "inhale",
      "breathless",
    ],
    ja: [
      "息",
      "呼吸",
      "こきゅう",
      "寝息",
      "吐息",
      "ねいき",
      "といき",
      "息をして",
      "いきをして",
      "いきをする",
    ],
  },
  draw({ ctx: c, t, em, w, ink, accent }) {
    const a = life(t);
    const fill = ease(0.055, 0.435, t) * (1 - ease(0.51, 0.87, t));
    const sigh = pulse(t, 0.715, 0.2, 0.24);
    ink({
      scaleX: 1 + 0.067 * fill,
      scaleY: 1 + 0.081 * fill,
      y: em * (0.023 * sigh - 0.055 * fill),
    });
    stage(c, em, a);
    c.translate(0, 103);
    c.scale(Math.min(1, ((w / em) * 100 + 112) / 182), 1);
    line(c, "#61acae", 14, [0, -40], [0, -12]);
    line(c, "#c1f6e9", 8, [0, -40], [0, -15]);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(7, -16);
      c.scale(0.68 + 0.38 * fill, 0.77 + 0.27 * fill);
      paint(
        c,
        "#b23e6d",
        [2, 0],
        [4, -27, 14, -35, 27, -24],
        [44, -8, 67, 46, 47, 56],
        [37, 62, 7, 53, 3, 39],
        [0, 29, 2, 0],
      );
      paint(
        c,
        accent,
        [3, 0],
        [6, -29, 16, -32, 27, -22],
        [41, -8, 58, 35, 46, 46],
        [39, 52, 8, 44, 4, 34],
        [1, 20, 3, 0],
      );
      line(c, "#ffe2c8", 5, [18, -19], [26, -16, 32, -3]);
      line(c, "#cb5772", 8, [-7, 5], [10, 18, 21, 19], [34, 25]);
      line(c, "#fff1d7", 5, [-7, 2], [10, 15, 21, 16], [34, 22]);
      line(c, "#fff1d7", 4, [17, 14], [23, 6, 23, 1]);
      line(c, "#fff1d7", 4, [15, 14], [15, 24, 23, 32]);
      c.restore();
      c.save();
      c.globalAlpha *= sigh;
      c.scale(side, 1);
      const x = 20 + 56 * ease(0.51, 0.95, t);
      line(
        c,
        "#a2f5f0",
        5,
        [x - 6, -26],
        [x + 3, -38, x + 12, -34],
        [x + 21, -30, x + 20, -41],
      );
      oval(c, "#d0fff6", x + 5, -17, 3);
      c.restore();
    }
  },
};

const footprints = {
  id: "footprints",
  color: "#9defbd",
  duration: 2230,
  words: {
    es: ["huellas", "huella", "pisadas", "pisada"],
    ca: ["petjades", "petjada", "empremta", "empremtes"],
    en: ["footprints", "footprint", "footsteps", "footstep"],
    ja: ["足跡", "あしあと", "足音", "あしおと"],
  },
  draw({ ctx: c, t, w, em, count, glyph, accent }) {
    const a = life(t);
    const span = Math.min(345, (w / em) * 100 + 39);
    const steps = span >= 236 ? 5 : span >= 158 ? 4 : 3;
    const stride = span / (steps - 1);
    const size = Math.min(1, stride / 54);
    const beat = (i) => 0.094 + (0.555 * i) / (steps - 1);
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : i / (count - 1);
      let lift = 0;
      for (let j = 0; j < steps; j++) {
        const distance = Math.abs(x - j / (steps - 1));
        lift +=
          pulse(t, beat(j) + 0.03, 0.067, 0.12) *
          Math.exp(-distance * distance * 16);
      }
      glyph(i, { y: -em * 0.09 * lift, scaleY: 1 + 0.058 * lift });
    }
    stage(c, em, a);
    for (let i = 0; i < steps; i++) {
      const age = t - beat(i);
      if (age < -0.08) continue;
      const foot = i % 2 ? 1 : -1;
      const press = pulse(age, 0, 0.08, 0.09);
      c.save();
      c.globalAlpha *= ease(-0.08, 0, age) * (1 - ease(0.51, 0.89, age));
      c.translate(-span / 2 + stride * i, 105 + foot * 13 + press * 3);
      c.rotate(1.2 + 0.13 * foot);
      c.scale(size * foot * (1 + press * 0.12), size * (1 - 0.12 * press));
      const color = foot < 0 ? accent : "#62cbd1";
      oval(c, color, 0, 21, 10, 11);
      paint(
        c,
        color,
        [-10, -25],
        [-24, -20, -14, -6, -12, 4],
        [-10, 13, -5, 9, -3, 5],
        [3, -4, 14, 0, 17, -12],
        [21, -26, 3, -29, -10, -25],
      );
      const toes = [
        [11, -35, 7],
        [0, -37, 4.8],
        [-9, -35, 4],
        [-16, -30, 3.4],
        [-21, -24, 3],
      ];
      for (const [x, y, r] of toes) oval(c, color, x, y, r * 0.88, r);
      line(c, "#e1ffdb", 3, [9, -19], [4, -22, 0, -21]);
      oval(c, "#d3fff0", 4, 18, 2.4);
      c.restore();
    }
  },
};

const blush = {
  id: "blush",
  color: "#ff7f92",
  duration: 2240,
  words: {
    es: [
      "sonrojo",
      "rubor",
      "sonrojar",
      "sonroja",
      "sonrojas",
      "sonrojado",
      "sonrojada",
      "mejillas",
    ],
    ca: [
      "rubor",
      "enrojolament",
      "enrojolar",
      "enrojola",
      "t’enrojoles",
      "m’enrojolo",
      "galtes",
    ],
    en: ["blush", "cheeks", "blushing", "blushes", "blushed"],
    ja: [
      "頬",
      "ほっぺ",
      "ほっぺた",
      "赤面",
      "照れる",
      "照れて",
      "頬を染めて",
      "ほお",
      "せきめん",
      "てれる",
      "てれて",
      "ほおをそめて",
    ],
  },
  draw({ ctx: c, t, em, w, ink, accent }) {
    const a = life(t);
    const shy = ease(0.14, 0.39, t) * (1 - ease(0.61, 0.89, t));
    const turn = -pulse(t, 0.13, 0.13, 0.19) + pulse(t, 0.72, 0.33, 0.23);
    const warmth = ease(0.15, 0.44, t) * (1 - ease(0.69, 0.97, t));
    ink({
      x: em * 0.054 * turn,
      scale: 1 - 0.075 * shy,
      rotate: 0.032 * turn,
      color:
        warmth > 0
          ? "rgb(" +
            Math.round(219 + 36 * warmth) +
            "," +
            Math.round(255 - 75 * warmth) +
            "," +
            Math.round(119 + 62 * warmth) +
            ")"
          : undefined,
    });
    stage(c, em, a);
    c.translate(0, 102 + 6 * shy);
    const size = Math.min(1, ((w / em) * 100 + 106) / 170);
    c.scale(size, size);
    c.rotate(turn * 0.17 + 0.09 * shy);
    for (const side of [-1, 1]) {
      oval(c, "#d67661", side * 48, 4, 12, 14);
      oval(c, "#ffc082", side * 48, 3, 10, 10);
    }
    oval(c, "#cc685e", 0, 1, 51, 44);
    oval(c, "#ffd8a3", 0, -2, 51, 43);
    paint(
      c,
      "#523b6e",
      [-51, 1],
      [-62, -47, -7, -58, 16, -45],
      [48, -43, 58, -27, 50, 4],
      [43, -3, 37, -8, 32, -25],
      [20, -13, 8, -15],
      [13, -22, 13, -28],
      [-1, -12, -27, -13],
      [-19, -22, -20, -27],
      [-40, -11, -45, -15, -51, 1],
    );
    line(c, "#aa83b1", 5, [-35, -32], [-25, -41, -8, -40]);
    c.translate(7 * turn, 6 * shy);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      oval(c, "#482d52", 18, 0, 4.5, 7 - 5 * shy);
      line(c, "#482d52", 3.4, [15, 2 * shy], [19, 3 * shy, 23, 0]);
      c.translate(31, 12);
      c.scale(0.32 + 0.73 * warmth, 0.38 + 0.7 * warmth);
      oval(c, accent, 0, 0, 15, 10);
      for (let i = -1; i <= 1; i++)
        line(c, "#d94062", 2.9, [i * 6 - 2, 3], [i * 6 + 1, -3]);
      c.restore();
    }
    oval(c, "#874056", 0, 15, 4, 3 + 2 * shy);
    for (const side of [-1, 1]) {
      c.save();
      c.globalAlpha *= warmth;
      c.scale(side, 1);
      const curl = Math.sin(t * tau * 2.4 + side);
      line(c, "#ffb6a5", 4, [64, 0], [77, -13, 59 + curl * 5, -14, 72, -26]);
      c.restore();
    }
  },
};

const ear = {
  id: "ear",
  color: "#ffb58b",
  duration: 2040,
  words: {
    es: ["oreja", "orejas", "oídos", "el oído", "mi oído", "tu oído"],
    ca: ["orella", "orelles", "oïda"],
    en: ["ear", "ears", "earlobe", "earlobes"],
    ja: ["耳", "みみ", "耳元", "耳たぶ", "みみもと", "みみたぶ"],
  },
  draw({ ctx: c, t, em, w, ink, accent }) {
    const a = life(t);
    const listen = ease(0.12, 0.39, t) * (1 - ease(0.69, 0.95, t));
    const vibration = pulse(t, 0.42, 0.11, 0.22) + pulse(t, 0.69, 0.11, 0.19);
    ink({
      x: em * 0.076 * listen,
      rotate: -0.054 * listen,
      scale: 1 + 0.045 * vibration,
    });
    stage(c, em, a);
    c.translate(0, 103);
    const size = Math.min(1, ((w / em) * 100 + 105) / 174);
    c.scale(size, size);
    for (let i = 0; i < 2; i++) {
      const progress = (t - 0.018 - i * 0.268) / 0.54;
      c.save();
      c.globalAlpha *= ease(0, 0.23, progress) * (1 - ease(0.82, 1, progress));
      c.translate(80 - 74 * ease(0, 1, progress), 0);
      const r = 22 + 10 * ease(0.2, 0.8, progress);
      line(c, i ? "#9bdbff" : "#85f7d7", 7, [0, -r], [-19, 0, 0, r]);
      c.restore();
    }
    c.translate(-28 + 6 * listen, -1);
    c.rotate(-0.31 + 0.47 * listen);
    c.scale(1 + 0.07 * vibration, 1);
    paint(
      c,
      "#c05855",
      [32, -2],
      [56, -55, -22, -69, -38, -24],
      [-49, 10, -30, 17, -19, 36],
      [-11, 55, 16, 51, 17, 31],
      [18, 23, 8, 18, 21, 13],
    );
    paint(
      c,
      accent,
      [32, -7],
      [44, -52, -22, -66, -36, -23],
      [-47, 8, -25, 19, -17, 33],
      [-8, 51, 14, 46, 14, 29],
      [14, 22, 5, 13, 20, 9],
    );
    paint(
      c,
      "#d86556",
      [21, -11],
      [24, -39, -17, -47, -26, -19],
      [-34, 3, -17, 7, -13, 19],
      [-5, 31, 3, 18, 0, 13],
      [-6, 4, 3, -7, 12, -4],
    );
    line(c, "#ffe2a8", 5, [-31, -24], [-24, -41, -3, -43, 10, -39]);
    line(c, "#ffbf89", 8, [-10, 16], [-3, -1, -22, -3, -12, -21]);
    line(c, "#ffbf89", 6, [-12, -7], [-4, -21, 5, -19]);
    oval(c, "#933e4a", 4, 4, 8, 10, 0.54);
    oval(c, "#ffe3a3", -3, 33, 9);
    oval(c, "#47bda7", -3, 33, 6.5);
    oval(c, "#d6fff9", -5, 31, 3.4);
  },
};

const fist = {
  id: "fist",
  color: "#ff995f",
  duration: 1770,
  words: {
    es: ["puño", "puños", "puñetazo", "puñetazos"],
    ca: ["puny", "punys", "cop de puny", "cops de puny"],
    en: ["fist", "fists", "clenched fist", "clenched fists"],
    ja: [
      "拳",
      "こぶし",
      "握り拳",
      "にぎりこぶし",
      "拳を握る",
      "こぶしをにぎる",
    ],
  },
  draw({ ctx: c, t, w, em, ruby, ink, accent }) {
    const a = life(t);
    const windup = pulse(t, 0.185, 0.18, 0.105);
    const up = ease(0.185, 0.335, t) * (1 - ease(0.68, 0.98, t));
    const recoil =
      pulse(t, 0.341, 0.045, 0.082) - 0.36 * pulse(t, 0.449, 0.045, 0.079);
    const burst = pulse(t, 0.409, 0.105, 0.325);
    ink({
      y: em * (0.043 * windup - 0.065 * up - 0.069 * recoil),
      scaleY: 1 - 0.085 * windup + 0.074 * up,
      rotate: -0.035 * up,
    });
    stage(c, em, a);
    c.translate(0, (ruby ? 117 : -91) + 5 * windup - 13 * up - 3 * recoil);
    const size = Math.min(1, ((w / em) * 100 + 116) / 188);
    c.scale(size, size);
    c.rotate(-0.18 + 0.32 * windup + 0.08 * up);
    c.save();
    c.globalAlpha *= burst;
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      for (let i = -1; i <= 1; i++) {
        const x = 46 + 6 * burst;
        paint(
          c,
          i === 0 ? "#ff655b" : "#ffcf5d",
          [x, i * 18 - 9],
          [x + burst * (i ? 27 : 41), i * 36 - 4],
          [x - 3, i * 18 + 1],
        );
      }
      c.restore();
    }
    c.restore();
    const zoom = 0.65 + 0.34 * up - 0.12 * windup + 0.06 * recoil;
    c.scale(zoom, zoom);
    const edge = "#843445";
    curve(
      c,
      "#dc6042",
      edge,
      3,
      [-35, -18],
      [-35, 2, -31, 12, -19, 23],
      [-18, 40],
      [20, 40],
      [21, 23],
      [39, 5, 35, -21],
      [-35, -18],
    );
    paint(
      c,
      accent,
      [-26, 2],
      [32, -12],
      [26, 14, 12, 20],
      [13, 31],
      [-11, 31],
      [-10, 18],
    );
    for (let i = 0; i < 4; i++) {
      const x = -35 + i * 17;
      const y = [-29, -39, -43, -39][i];
      curve(
        c,
        accent,
        edge,
        3,
        [x, y + 8],
        [x, y - 1, x + 9, y - 1],
        [x + 19, y - 1, x + 19, y + 8],
        [x + 19, -11],
        [x + 19, -1, x + 10, -2],
        [x, -1, x, -11],
        [x, y + 8],
      );
      line(c, "#ffdc93", 4, [x + 5, y + 8], [x + 6, y + 4, x + 11, y + 5]);
    }
    curve(
      c,
      "#ffac66",
      edge,
      3,
      [24, 13],
      [35, 9, 43, -15, 29, -20],
      [11, -26],
      [-7, -24],
      [-16, -22, -13, -10, -6, -8],
      [7, -5],
      [4, 1, 2, 7],
    );
    line(c, "#ffe3a5", 4, [-6, -18], [10, -20]);
    curve(
      c,
      "#e43550",
      edge,
      3,
      [-22, 26],
      [23, 23],
      [25, 43],
      [-20, 46],
      [-22, 26],
    );
    line(c, "#ff8890", 5, [-16, 32], [17, 30]);
    oval(c, "#ffe88d", 11, 36, 5);
  },
};

export default [eyes, hair, clap, breath, footprints, blush, ear, fist];

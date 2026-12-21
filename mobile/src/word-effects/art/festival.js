const tau = Math.PI * 2;
const cream = "#fff4cf";
const gold = "#ffcb54";
const coral = "#ff6158";
const aqua = "#5ce3db";
const pink = "#ff93ba";
const plum = "#692b4d";

function ease(a, b, t) {
  const v = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}
const windowed = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t));
const mix = (a, b, p) => a + (b - a) * p;

function paint(c, fill, stroke, weight) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke && weight > 0) {
    c.lineWidth = weight;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

function path(c, points, fill, stroke, weight = 0.032) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) c.closePath();
  paint(c, fill, stroke, weight);
}

function oval(c, x, y, rx, ry, fill, stroke, weight = 0.032, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  paint(c, fill, stroke, weight);
}

function group(c, x, y, angle = 0, sx = 1, sy = sx, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
  c.globalAlpha *= alpha;
}

function diamond(c, x, y, width, height, fill) {
  path(
    c,
    [
      [x, y - height],
      [x + width, y],
      [x, y + height],
      [x - width, y],
    ],
    fill,
  );
}

function twinkle(c, x, y, size, fill) {
  group(c, x, y, 0, size);
  path(
    c,
    [
      [0, -1],
      [0.07, -0.13, 0.78, 0],
      [0.07, 0.13, 0, 1],
      [-0.07, 0.13, -0.78, 0],
      [-0.07, -0.13, 0, -1],
    ],
    fill,
  );
  c.restore();
}

function glow(c, x, y, radius, color, alpha) {
  const wash = c.createRadialGradient(x, y, 0, x, y, radius);
  wash.addColorStop(0, color);
  wash.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= alpha;
  oval(c, x, y, radius, radius, wash);
  c.restore();
}

function colorAt(goal, p) {
  const base = [219, 255, 119];
  return (
    "rgb(" +
    base.map((channel, i) => Math.round(mix(channel, goal[i], p))).join(",") +
    ")"
  );
}

function frame({ ctx: c, t, em, w, count, ruby, glyph, ink, accent }, art) {
  const visible = windowed(t, 0, 0.096, 0.837, 1);
  const side = ruby ? 1 : -1;
  const span = w / em;
  const letters = (motion) => {
    for (let i = 0; i < count; i++)
      glyph(i, motion(i, count === 1 ? 0.5 : i / (count - 1)));
  };
  group(c, 0, 0, 0, em, em, visible);
  c.lineCap = "round";
  c.lineJoin = "round";
  art({ c, t, em, span, side, y: side * 1.025, visible, accent, ink, letters });
  c.restore();
}

function entry(id, color, duration, draw, words) {
  return { id, color, duration, words, draw: (input) => frame(input, draw) };
}

const effects = [];
export default effects;

function shell(c, x, y, size, t, start, length, petals, color, rotation) {
  const age = (t - start) / length;
  if (age <= 0 || age >= 1) return;
  const bloom = 1 - (1 - age) ** 3;
  const drift = 0.139 * age * age;
  group(c, x, y, 0, size, size, windowed(age, 0, 0.08, 0.67, 1));
  glow(c, 0, drift, 1.02, color, 0.41 * (1 - age));
  for (let i = 0; i < petals; i++) {
    const a = (tau * i) / petals + rotation;
    const dx = Math.sin(a) * (i % 2 ? 0.87 : 1);
    const dy = Math.cos(a) * (i % 2 ? 0.87 : 1);
    const tail = bloom * (0.17 + 0.78 * age);
    const tipX = dx * bloom;
    const tipY = dy * bloom + drift;
    path(
      c,
      [
        [dx * tail, dy * tail + drift * age * age],
        [
          (dx * (tail + bloom)) / 2,
          (dy * (tail + bloom)) / 2 + drift * age,
          tipX,
          tipY,
        ],
      ],
      null,
      i % 2 ? color : gold,
      0.104 * (1 - 0.36 * age),
    );
    oval(c, tipX, tipY, 0.072, 0.095, i % 2 ? cream : color, null, 0, -a);
    if (!(i % 2)) {
      const inner = bloom * 0.47;
      oval(c, dx * inner, dy * inner + drift, 0.064, 0.094, cream, null, 0, -a);
    }
  }
  twinkle(c, 0, drift, 0.19 + 0.39 * (1 - bloom), cream);
  c.restore();
}

function fireworks({ c, t, em, y, side, span, visible, ink, letters }) {
  const launch = ease(0, 0.265, t);
  const shock = windowed(t, 0.245, 0.33, 0.33, 0.52);
  const spread = Math.min(1.34, 0.39 + span * 0.32);
  ink({
    color: colorAt([255, 220, 149], visible),
    scaleX: 1 + 0.046 * shock,
    y: em * side * (0.043 * Math.sin(launch * Math.PI) - 0.055 * shock),
  });
  letters((i, u) => {
    const wave = t - Math.abs(u - 0.5) * 0.26;
    return {
      y: em * side * 0.075 * windowed(wave, 0.285, 0.38, 0.38, 0.56),
      rotate: (u - 0.5) * 0.092 * shock,
    };
  });
  if (t < 0.34) {
    group(c, 0, y, 0, 1, 1, 1 - ease(0.25, 0.34, t));
    const px = -spread * 0.59 * (1 - launch);
    const py = 0.47 * (1 - launch) ** 2;
    path(
      c,
      [
        [-spread * 0.6, 0.47],
        [-spread * 0.35, 0.02 + py, px, py],
      ],
      null,
      "#ff8a4c",
      0.045,
    );
    glow(c, px, py, 0.19, gold, 0.6);
    twinkle(c, px, py, 0.114, cream);
    c.restore();
  }
  shell(c, 0, y - 0.024, 0.499, t, 0.235, 0.66, 16, coral, 0.085);
  shell(c, -spread, y + 0.085, 0.356, t, 0.324, 0.56, 10, aqua, 0.27);
  shell(c, spread, y - 0.063, 0.399, t, 0.39, 0.59, 12, pink, -0.14);
}

effects.push(
  entry("fireworks", "#ffad58", 2320, fireworks, {
    es: ["fuegos artificiales", "pirotecnia", "castillo de fuegos"],
    ca: ["focs artificials", "pirotècnia", "castell de focs"],
    en: [
      "fireworks",
      "firework",
      "sparklers",
      "firecrackers",
      "sparkler",
      "firecracker",
    ],
    ja: [
      "花火",
      "はなび",
      "線香花火",
      "打ち上げ花火",
      "せんこうはなび",
      "うちあげはなび",
      "打上花火",
    ],
  }),
);

function festival({ c, t, y, side, em, visible, span, ink, letters }) {
  const open = ease(0.025, 0.315, t);
  const bounce = Math.sin(Math.PI * ease(0.22, 0.46, t));
  const half = Math.min(2.29, span * 0.5 + 0.42);
  const flags = half > 1.65 ? 7 : 5;
  const step = (half * 2) / flags;
  const palette = [coral, gold, aqua, pink];
  ink({
    color: colorAt([255, 233, 143], visible),
    y: 0.036 * em * side * bounce,
  });
  letters((i, u) => {
    const pop = windowed(t - u * 0.18, 0.12, 0.22, 0.22, 0.36);
    const hop = windowed(t - (1 - u) * 0.16, 0.44, 0.56, 0.56, 0.71);
    return {
      y: em * side * (pop + hop) * 0.092,
      rotate: (i % 2 ? 1 : -1) * (pop - hop) * 0.078,
      scaleY: 1 + 0.053 * (pop + hop),
    };
  });
  const dip = 0.265 + bounce * 0.086 + Math.sin(tau * 2 * t) * 0.033;
  group(c, 0, y - 0.315, 0, 0.18 + open * 0.82, 1 - ease(0.79, 1.06, t) * 0.85);
  path(
    c,
    [
      [-half, 0],
      [0, dip * 2, half, 0],
    ],
    null,
    cream,
    0.036,
  );
  for (let i = 0; i < flags; i++) {
    const u = ((i + 0.5) * 2) / flags - 1;
    const central = Math.abs(u) < 0.001;
    const wave = Math.sin(t * tau * 2.32 - 1.42 * i);
    const len = (central ? 0.516 : 0.404) * (1 + wave * 0.06);
    const flap = ease((i / flags) * 0.14, 0.21 + (i / flags) * 0.13, t);
    const halfFlag = step * 0.414;
    group(
      c,
      u * half,
      dip * (1 - u * u),
      Math.atan((-2 * u * dip) / half),
      1,
      0.12 + flap * 0.88,
    );
    const x = wave * 0.063 + (1 - flap) * 0.32;
    const fill = central ? coral : palette[(i + 1) % palette.length];
    if (central || i % 2) {
      path(
        c,
        [
          [-halfFlag, 0],
          [halfFlag, 0],
          [halfFlag * 0.76 + x, len],
          [x * 0.72, len * 0.76],
          [-halfFlag * 0.76 + x, len],
        ],
        fill,
      );
    } else {
      path(
        c,
        [
          [-halfFlag, 0],
          [halfFlag, 0],
          [x, len],
        ],
        fill,
      );
    }
    path(
      c,
      [
        [-halfFlag, 0],
        [halfFlag, 0],
        [halfFlag * 0.89, 0.067],
        [-halfFlag * 0.94, 0.053],
      ],
      "#ffffff55",
    );
    if (central) oval(c, x * 0.36, len * 0.4, 0.09, 0.09, cream);
    c.restore();
  }
  c.restore();
  for (const s of [-1, 1]) {
    const roll = windowed(t, 0.06, 0.36, 0.62, 0.9);
    const curl = 0.12 * Math.sin(tau * 2.1 * t + s);
    group(c, s * half, y - 0.32, 0, s * roll, roll, roll);
    path(
      c,
      [
        [0, 0],
        [0.16, 0.06, -0.26, 0.16, -0.07, 0.25],
        [0.1, 0.33, 0.15, 0.12, -0.02, 0.25],
        [-0.19, 0.35, 0.13, 0.48, curl, 0.66],
      ],
      null,
      s < 0 ? pink : aqua,
      0.049,
    );
    c.restore();
  }
  for (let i = 0; i < 11; i++) {
    const f = (t - 0.105 - (i % 4) * 0.049) / 0.676;
    if (f <= 0 || f >= 1) continue;
    const x =
      (i % 2 ? 1 : -1) * half * (0.43 + 0.56 * f) * (0.34 + (i % 6) * 0.125);
    const py = y + 0.36 - (0.65 + (i % 3) * 0.096) * 4 * f * (1 - f);
    group(
      c,
      x,
      py,
      f * 7 + i,
      0.38 + 0.62 * Math.abs(Math.cos(f * 9 + i)),
      1,
      0.88 * Math.sin(f * Math.PI),
    );
    path(
      c,
      [
        [-0.041, -0.064],
        [0.041, -0.064],
        [0.041, 0.064],
        [-0.041, 0.064],
      ],
      palette[(i + 2) % 4],
    );
    c.restore();
  }
}

effects.push(
  entry("festival", "#ff8ca7", 2230, festival, {
    es: ["fiesta", "fiestas", "festival", "verbena", "festivales", "carnaval"],
    ca: ["festa", "festes", "festival", "revetlla", "festivals", "carnaval"],
    en: ["festival", "festivals", "party", "carnival", "parties"],
    ja: ["祭り", "まつり", "夏祭り", "お祭り", "なつまつり", "おまつり"],
  }),
);

function paperLamp(c, warm, light) {
  const edge = warm ? "#d93538" : "#e9963b";
  const paper = c.createRadialGradient(-0.055, -0.03, 0.036, 0, 0, 0.437);
  paper.addColorStop(0, warm ? "#ffcd72" : "#fffde0");
  paper.addColorStop(0.55, warm ? "#ff7551" : "#ffe599");
  paper.addColorStop(1, edge);
  glow(
    c,
    0,
    0,
    warm ? 0.554 : 0.461,
    warm ? "#ff663b" : gold,
    0.21 + light * 0.25,
  );
  path(
    c,
    [
      [-0.146, -0.353],
      [-0.408, -0.314, -0.408, 0.283, -0.16, 0.346],
      [0.16, 0.346],
      [0.408, 0.283, 0.408, -0.314, 0.146, -0.353],
    ],
    paper,
    edge,
    0.027,
  );
  for (let rib = -3; rib <= 3; rib++) {
    const y = rib * 0.092;
    const x = 0.329 - 0.08 * (rib / 3) ** 2;
    path(
      c,
      [
        [-x, y],
        [0, y + 0.047, x, y],
      ],
      null,
      warm ? "#a32c2f92" : "#c9734d9c",
      0.02,
    );
  }
  for (const s of [-1, 1]) {
    const y = s * 0.347;
    path(
      c,
      [
        [-0.164, y],
        [0.164, y],
      ],
      null,
      "#50253b",
      0.092,
    );
    path(
      c,
      [
        [-0.146, y + s * 0.02],
        [0.146, y + s * 0.02],
      ],
      null,
      gold,
      0.024,
    );
  }
  if (warm) {
    oval(c, 0, 0, 0.167, 0.167, "#d93836");
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      oval(
        c,
        Math.sin(a) * 0.082,
        -Math.cos(a) * 0.082,
        0.042,
        0.059,
        cream,
        null,
        0,
        a,
      );
    }
    oval(c, 0, 0, 0.035, 0.035, gold);
  } else {
    diamond(c, 0, 0, 0.14, 0.176, "#eb5440");
    diamond(c, 0, 0, 0.062, 0.089, cream);
  }
  path(
    c,
    [
      [0, 0.38],
      [0.065, 0.52],
      [0, 0.499],
      [-0.065, 0.52],
    ],
    warm ? gold : coral,
  );
  oval(c, 0, 0.402, 0.043, 0.044, warm ? coral : gold);
}

function lantern({ c, t, y, em, span, visible, ink, letters }) {
  const wind = Math.sin(tau * (1.42 * t - 0.08));
  const light = windowed(t, 0.084, 0.385, 0.652, 0.915);
  const gap = Math.min(1.285, Math.max(0.65, span * 0.375));
  ink({
    x: em * wind * 0.034 * visible,
    color: colorAt([255, 212, 135], light),
    shadow: "0 0 " + em * 0.34 + "px rgba(255,120,46," + light * 0.55 + ")",
  });
  letters((i, u) => ({
    y: em * visible * 0.028 * Math.sin(tau * (t * 1.82 - u * 0.4)),
  }));
  for (const s of [-1, 1, 0]) {
    const phase = t - (s === 0 ? 0 : s < 0 ? 0.064 : 0.106);
    const drop = ease(0, 0.234, phase);
    const settle = Math.sin(ease(0.133, 0.367, phase) * Math.PI);
    const swing = Math.sin(tau * 1.64 * phase + s * 0.5) * (0.23 - 0.084 * t);
    const length = (s ? 0.559 : 0.515) * (0.31 + drop * 0.69) + 0.053 * settle;
    const scale = (s ? 0.716 : 1) * (0.21 + 0.79 * drop);
    group(c, s * gap, y - 0.526, swing, 1, 1, drop);
    path(
      c,
      [
        [0, 0],
        [0, length - 0.342 * scale],
      ],
      null,
      "#e9b77e",
      0.031,
    );
    group(c, 0, length, -swing * 0.46, scale);
    paperLamp(c, s === 0, light * (0.84 + 0.16 * Math.cos(phase * tau * 2)));
    c.restore();
    c.restore();
  }
}

effects.push(
  entry("lantern", "#ff8954", 2500, lantern, {
    es: ["farol", "faroles", "farolillo", "farolillos"],
    ca: ["fanal", "fanals", "fanalet", "fanalets"],
    en: ["lantern", "lanterns", "paper lantern", "paper lanterns"],
    ja: ["提灯", "ちょうちん", "赤提灯", "行灯", "あかちょうちん", "あんどん"],
  }),
);

function bell({ c, t, y, em, visible, ink, letters }) {
  const swing =
    Math.sin(tau * (t - 0.064) * 1.83) * windowed(t, 0, 0.152, 0.64, 1);
  const gust =
    Math.sin(tau * (t - 0.025) * 1.83) * windowed(t, 0, 0.146, 0.67, 1);
  const ring =
    windowed(t, 0.16, 0.23, 0.23, 0.38) +
    windowed(t, 0.432, 0.505, 0.505, 0.65);
  ink({
    x: em * swing * 0.034,
    color: colorAt([181, 250, 250], visible),
    rotate: 0.013 * swing,
  });
  letters((i, u) => {
    const age = t - Math.abs(u - 0.5) * 0.21;
    const vibration =
      Math.sin(tau * 5.22 * age) * windowed(age, 0.15, 0.22, 0.47, 0.78);
    return { y: em * 0.034 * vibration, scaleY: 1 + 0.034 * vibration };
  });
  const size = 0.55 + 0.45 * ease(0, 0.18, t);
  group(c, 0, y - 0.553, -swing * 0.123, size);
  path(
    c,
    [
      [0, 0],
      [0, 0.153],
    ],
    null,
    gold,
    0.025,
  );
  oval(c, 0, 0.09, 0.052, 0.053, coral, cream, 0.018);
  group(c, 0, 0.47, 0);
  glow(c, 0, -0.14, 0.358, aqua, 0.19 + ring * 0.15);
  group(c, 0, -0.25, -swing * 0.64);
  path(
    c,
    [
      [0, 0],
      [0, 0.487],
    ],
    null,
    "#ffe3a6",
    0.026,
  );
  oval(c, 0, 0.315, 0.068, 0.061, gold, cream, 0.018);
  group(c, 0, 0.447, -gust * 0.72 + swing * 0.27);
  const curl = 0.104 * gust;
  path(
    c,
    [
      [-0.091, 0],
      [0.091, 0],
      [0.082 - curl, 0.161, 0.094 + curl, 0.39],
      [curl - 0.097, 0.352],
      [-0.118 - curl, 0.207, -0.091, 0],
    ],
    "#ff7162",
    "#ffc990",
    0.017,
  );
  path(
    c,
    [
      [-0.052, 0.049],
      [0.05, 0.049],
    ],
    null,
    cream,
    0.024,
  );
  diamond(c, -curl * 0.23, 0.164, 0.044, 0.059, cream);
  c.restore();
  c.restore();
  const glass = c.createLinearGradient(-0.31, 0, 0.32, -0.1);
  glass.addColorStop(0, "#8adaffc9");
  glass.addColorStop(0.4, "#4cbbd972");
  glass.addColorStop(0.72, "#3689b46b");
  glass.addColorStop(1, "#95f7ecbf");
  path(
    c,
    [
      [-0.321, 0.035],
      [-0.372, -0.208, -0.244, -0.35, 0, -0.35],
      [0.244, -0.35, 0.372, -0.208, 0.321, 0.035],
      [0, 0.118, -0.321, 0.035],
    ],
    glass,
    "#baf8ff",
    0.035,
  );
  oval(c, 0, 0.037, 0.318, 0.045, "#4cb6ce36", "#defeff", 0.023);
  path(
    c,
    [
      [-0.235, -0.152],
      [-0.213, -0.23, -0.143, -0.25],
    ],
    null,
    "#edffff",
    0.046,
  );
  path(
    c,
    [
      [0.063, -0.106],
      [0.148, -0.224, 0.23, -0.162],
      [0.177, -0.114],
      [0.244, -0.028],
      [0.131, -0.026, 0.063, -0.106],
    ],
    "#ffad62",
  );
  oval(c, -0.017, -0.104, 0.135, 0.083, coral, "#ffd186", 0.012, -0.098);
  oval(c, -0.084, -0.125, 0.024, 0.024, cream);
  oval(c, -0.198, -0.065, 0.018, 0.018, cream);
  c.restore();
  c.restore();
  for (const strike of [0.157, 0.43, 0.703]) {
    const age = (t - strike) / 0.285;
    if (age <= 0 || age >= 1) continue;
    const side = strike === 0.43 ? -1 : 1;
    group(c, 0, y - 0.176, 0, side, 1, Math.sin(Math.PI * age));
    for (let i = 0; i < 2; i++) {
      const x = 0.435 + age * 0.34 + i * 0.146;
      const h = 0.106 + 0.059 * i;
      path(
        c,
        [
          [x, -h],
          [x + h * 0.84, 0, x, h],
        ],
        null,
        i ? aqua : cream,
        0.047 - i * 0.01,
      );
    }
    c.restore();
  }
}

effects.push(
  entry("bell", "#91ecee", 2430, bell, {
    es: ["campana", "campanas", "campanilla", "campanillas"],
    ca: ["campana", "campanes", "campaneta", "campanetes"],
    en: ["bell", "bells", "wind chime", "chimes", "wind chimes"],
    ja: ["風鈴", "ふうりん", "鈴", "鐘", "すず", "鐘の音", "かねのね", "ベル"],
  }),
);

function mask({ c, t, em, y, side, visible, ink, letters }) {
  const rise = ease(0, 0.235, t);
  const bow = windowed(t, 0.335, 0.463, 0.463, 0.59);
  const lean = windowed(t, 0.205, 0.426, 0.514, 0.74);
  const wink = windowed(t, 0.407, 0.459, 0.525, 0.603);
  const retreat = ease(0.768, 1, t);
  const tilt = 0.173 * lean - 0.224 * (1 - rise) - 0.105 * retreat;
  ink({
    color: colorAt([255, 226, 185], visible),
    rotate: -0.024 * lean,
    x: em * 0.037 * lean,
    scaleY: 1 - 0.038 * bow,
  });
  letters((i, u) => ({
    y: em * side * 0.048 * Math.sin(Math.PI * u) * (bow - retreat * visible),
    rotate: (u - 0.5) * 0.072 * bow,
  }));
  const zoom = (0.55 + 0.45 * rise - 0.33 * retreat) * (1 + 0.05 * bow);
  group(
    c,
    -0.075 * lean,
    y + 0.031 * bow - side * 0.128 * (1 - rise + retreat),
    tilt,
    zoom * (1 - 0.058 * lean),
    zoom * (1 - 0.079 * bow),
  );
  for (const s of [-1, 1]) {
    group(c, 0.39 * s, -0.035, -tilt * 0.55, s, 1);
    const swing = 0.078 * Math.sin(tau * 1.9 * t + 0.94 * s);
    path(
      c,
      [
        [0, 0],
        [0.235, -0.16, 0.22, 0.081],
        [0.199, 0.156, 0.217 + swing, 0.245],
      ],
      null,
      coral,
      0.044,
    );
    oval(c, 0.218 + swing, 0.241, 0.056, 0.054, gold);
    path(
      c,
      [
        [0.212 + swing, 0.26],
        [0.3 + swing * 1.28, 0.42],
        [0.227 + swing, 0.397],
        [0.156 + swing, 0.421],
      ],
      coral,
    );
    c.restore();
  }
  path(
    c,
    [
      [0, -0.306],
      [0.122, -0.319, 0.226, -0.272],
      [0.431, -0.514, 0.482, -0.502],
      [0.554, -0.354, 0.449, -0.088],
      [0.49, 0.199, 0.263, 0.274, 0.152, 0.395],
      [0.102, 0.475, -0.102, 0.475, -0.152, 0.395],
      [-0.263, 0.274, -0.49, 0.199, -0.449, -0.088],
      [-0.554, -0.354, -0.482, -0.502],
      [-0.431, -0.514, -0.226, -0.272],
      [-0.122, -0.319, 0, -0.306],
    ],
    "#fff4dc",
    "#ffd4a4",
    0.034,
  );
  for (const s of [-1, 1]) {
    group(c, 0, 0, 0, s, 1);
    path(
      c,
      [
        [0.277, -0.209],
        [0.333, -0.277, 0.431, -0.389],
        [0.477, -0.239, 0.396, -0.125],
        [0.343, -0.191, 0.277, -0.209],
      ],
      "#f25143",
    );
    path(
      c,
      [
        [0.087, -0.148],
        [0.16, -0.216, 0.26, -0.15],
        [0.16, -0.141, 0.08, -0.06],
      ],
      coral,
    );
    path(
      c,
      [
        [0.12, 0.132],
        [0.252, 0.108, 0.398, -0.023],
        [0.327, 0.153, 0.12, 0.132],
      ],
      "#e53c39",
    );
    path(
      c,
      [
        [0.176, 0.2],
        [0.28, 0.198, 0.346, 0.125],
        [0.272, 0.247, 0.176, 0.2],
      ],
      "#e53c39",
    );
    const closed = s === 1 ? wink : 0;
    path(
      c,
      [
        [0.078, 0.036],
        [
          0.178,
          -0.093 + 0.117 * closed,
          0.284,
          -0.051 + closed * 0.063,
          0.356,
          -0.091,
        ],
        [
          0.259,
          0.018 + closed * 0.04,
          0.195,
          0.097 - closed * 0.045,
          0.078,
          0.036,
        ],
      ],
      "#3e2637",
    );
    if (closed < 1) oval(c, 0.2, 0.002, 0.022, 0.042 * (1 - closed), gold);
    path(
      c,
      [
        [0, 0.295],
        [0.056, 0.351, 0.105, 0.291],
      ],
      null,
      plum,
      0.022,
    );
    c.restore();
  }
  diamond(c, 0, -0.184, 0.052, 0.102, "#db3633");
  diamond(c, 0, -0.184, 0.021, 0.043, gold);
  path(
    c,
    [
      [-0.076, 0.226],
      [-0.085, 0.186, 0.085, 0.186, 0.076, 0.226],
      [0, 0.341, -0.076, 0.226],
    ],
    "#4d2634",
  );
  c.restore();
  if (wink > 0) twinkle(c, 0.645, y - 0.236, wink * 0.127, gold);
}

effects.push(
  entry("mask", "#ff7462", 2090, mask, {
    es: ["máscara", "máscaras", "careta", "antifaz", "caretas", "antifaces"],
    ca: ["màscara", "màscares", "careta", "antifaç", "caretes", "antifaços"],
    en: ["mask", "masks", "fox mask", "masked"],
    ja: ["狐面", "お面", "おめん", "仮面", "きつねめん", "かめん"],
  }),
);

function umbrella({ c, t, em, y, span, visible, side, ink, letters }) {
  const opening = ease(0.046, 0.258, t);
  const snap = windowed(t, 0.163, 0.262, 0.262, 0.386);
  const closing = ease(0.767, 0.977, t);
  const open = opening * (1 - closing);
  const spread =
    (0.115 + 0.832 * open + 0.085 * snap) *
    Math.min(1, (span / 2 + 0.598) / 1.18);
  const tilt =
    0.158 * Math.sin(tau * (t - 0.084) * 1.74) + 0.186 * (1 - opening);
  const height = 0.705 - open * 0.228;
  ink({
    color: colorAt([255, 215, 166], visible),
    y: -side * em * 0.05 * snap,
    scaleX: 1 + 0.038 * snap,
    rotate: tilt * 0.118 * visible,
  });
  letters((i, u) => {
    const push = windowed(
      t - Math.abs(u - 0.5) * 0.22,
      0.117,
      0.194,
      0.195,
      0.368,
    );
    return { y: em * 0.045 * push, rotate: (u - 0.5) * 0.092 * push };
  });
  group(c, 0, y, tilt);
  const top = -0.378;
  path(
    c,
    [
      [0, top - 0.028],
      [0, 0.443],
    ],
    null,
    "#d68c47",
    0.063,
  );
  path(
    c,
    [
      [0, 0.261],
      [0, 0.463],
    ],
    null,
    "#8c4446",
    0.093,
  );
  path(
    c,
    [
      [-0.044, 0.302],
      [0.044, 0.302],
    ],
    null,
    gold,
    0.027,
  );
  oval(c, 0, 0.465, 0.046, 0.024, gold);
  const rib = (u, p) => [
    u * spread * p * (1.18 - 0.18 * p),
    top + (height - open * u * u * 0.109) * p - open * p * (1 - p) * 0.198,
  ];
  const panels = 10;
  for (let i = 0; i < panels; i++) {
    const a = (i * 2) / panels - 1;
    const b = ((i + 1) * 2) / panels - 1;
    const mid = (a + b) / 2;
    const rim = rib(mid, 1);
    const low = rib(b, 1);
    const shade = ["#cd3544", "#ff7251", "#f1423f", "#ff8258"][i % 4];
    path(
      c,
      [
        [0, top],
        rib(a, 0.45),
        rib(a, 1),
        [rim[0], rim[1] - 0.053 * open, ...low],
        rib(b, 0.45),
      ],
      shade,
    );
    path(
      c,
      [rib(a, 0.602), rib(b, 0.602), rib(b, 0.727), rib(a, 0.727)],
      i % 2 ? cream : "#ffcda2",
    );
    path(c, [[0, top], rib(a, 0.45), rib(a, 1)], null, "#9c233bcc", 0.018);
    oval(c, ...low, 0.02, 0.02, gold);
  }
  path(c, [[0, top], rib(1, 0.45), rib(1, 1)], null, "#a33740", 0.018);
  path(
    c,
    [
      [-0.116 * spread, top + 0.04],
      [0, top - 0.071],
      [0.116 * spread, top + 0.04],
    ],
    "#79334a",
  );
  oval(c, 0, top - 0.07, 0.04, 0.043, gold);
  for (let i = 0; i < 5; i++) {
    const p = (t - 0.17 - 0.093 * i) / 0.35;
    if (p <= 0 || p >= 1) continue;
    const s = i % 2 ? -1 : 1;
    const falling = Math.max(0, (p - 0.65) / 0.35);
    const along = Math.min(1, p / 0.65);
    const [x, py] = rib(s, 0.28 + along * 0.72);
    const dy =
      py - 0.054 - 0.102 * (1 - along) ** 4 + falling * falling * 0.376;
    group(
      c,
      x + s * falling * 0.153,
      dy,
      s * -0.41 * along,
      1,
      1,
      windowed(p, 0, 0.12, 0.82, 1),
    );
    oval(
      c,
      0,
      0,
      0.041,
      0.047 + 0.029 * (1 - along + falling),
      "#8ceaff",
      "#e0fcff",
      0.017,
    );
    c.restore();
  }
  c.restore();
}

effects.push(
  entry("umbrella", "#ff7358", 2180, umbrella, {
    es: ["paraguas", "sombrilla", "parasol", "sombrillas", "parasoles"],
    ca: ["paraigua", "paraigües", "para-sol", "ombrel·la", "para-sols"],
    en: ["umbrella", "umbrellas", "parasol", "parasols"],
    ja: [
      "傘",
      "かさ",
      "和傘",
      "日傘",
      "番傘",
      "わがさ",
      "ひがさ",
      "ばんがさ",
      "相合傘",
      "相合い傘",
      "あいあいがさ",
    ],
  }),
);

function bow(c, lift) {
  for (const s of [-1, 1]) {
    group(c, 0, 0, 0, s, 1);
    path(
      c,
      [
        [0, 0],
        [0.17, -0.187, 0.353, -0.207, 0.319, -0.054],
        [0.299, 0.037, 0.184, 0.029, 0, 0],
      ],
      "#ffc13f",
      "#ffe79a",
      0.02,
    );
    path(
      c,
      [
        [0.058, -0.018],
        [0.153, -0.103, 0.283, -0.152, 0.268, -0.076],
        [0.248, -0.027, 0.169, -0.01, 0.058, -0.018],
      ],
      "#d85c34",
    );
    group(c, 0.032, 0, -0.25 * lift);
    path(
      c,
      [
        [0, 0],
        [0.104, 0.025, 0.191, 0.119],
        [0.11, 0.108],
        [0.106, 0.154],
        [0.041, 0.089, 0, 0],
      ],
      "#ffdf75",
    );
    c.restore();
    c.restore();
  }
  oval(c, 0, 0, 0.073, 0.061, cream, gold, 0.027);
}

function gift({ c, y, side, t, em, visible, ink, letters }) {
  const anticipation = windowed(t, 0.054, 0.215, 0.215, 0.331);
  const lift = windowed(t, 0.23, 0.43, 0.612, 0.82);
  const jolt = windowed(t, 0.233, 0.328, 0.328, 0.488);
  const impact = windowed(t, 0.749, 0.821, 0.821, 0.938);
  const shake = Math.sin(tau * 6.58 * t) * anticipation;
  ink({
    color: colorAt([255, 203, 196], visible),
    x: em * 0.027 * shake,
    scaleY: 1 - 0.038 * (anticipation + impact) + 0.033 * jolt,
  });
  letters((i, u) => {
    const age = t - Math.abs(u - 0.5) * 0.207;
    const pop = windowed(age, 0.256, 0.348, 0.348, 0.509);
    return {
      y: em * side * (0.076 * pop - 0.026 * impact),
      rotate: (i % 2 ? 1 : -1) * 0.055 * pop,
    };
  });
  const width = 1 + 0.069 * (anticipation + impact) - 0.045 * jolt;
  const rise = 0.79 + 0.21 * ease(0, 0.13, t);
  group(
    c,
    0,
    y + 0.435 + lift * 0.041,
    0.082 * shake,
    width * rise,
    (2 - width) * rise * 0.937,
  );
  group(c, 0, -0.445);
  path(
    c,
    [
      [-0.408, 0.012],
      [0.408, 0.012],
      [0.382, 0.412],
      [0.38, 0.46, 0.329, 0.46],
      [-0.329, 0.46],
      [-0.38, 0.46, -0.382, 0.412],
    ],
    "#fb5876",
  );
  path(
    c,
    [
      [0.218, 0.012],
      [0.408, 0.012],
      [0.382, 0.412],
      [0.38, 0.46, 0.329, 0.46],
      [0.204, 0.46],
    ],
    "#d43762",
  );
  path(
    c,
    [
      [-0.092, 0.002],
      [0.092, 0.002],
      [0.088, 0.46],
      [-0.088, 0.46],
    ],
    gold,
  );
  path(
    c,
    [
      [-0.073, 0.02],
      [-0.073, 0.449],
    ],
    null,
    "#fff1c1",
    0.023,
  );
  for (const s of [-1, 1])
    diamond(c, s * 0.243, 0.287, 0.039, 0.055, "#ffe1cf");
  path(
    c,
    [
      [-0.401, 0.01],
      [0.401, 0.01],
      [0.364, 0.105],
      [-0.364, 0.105],
    ],
    "#9d2648",
  );
  if (lift > 0) {
    glow(c, 0, -0.03, 0.536 * lift, "#ffcc4e", 0.65 * lift);
    for (let i = 0; i < 5; i++) {
      const f = (t - 0.246 - i * 0.037) / 0.428;
      if (f <= 0 || f >= 1) continue;
      const s = i % 2 ? -1 : 1;
      const x = s * (0.104 + f * (0.654 + (i % 3) * 0.125));
      const ySpark =
        0.026 - 4 * f * (1 - f) * (0.297 + 0.05 * (i % 3)) + f * 0.179;
      twinkle(
        c,
        x,
        ySpark,
        (0.093 + (i % 3) * 0.027) * Math.sin(f * Math.PI),
        i % 2 ? aqua : cream,
      );
    }
    twinkle(c, 0.053, -0.094, lift * 0.174, "#fff5bb");
  }
  group(
    c,
    -0.118 * lift,
    -0.013 - lift * 0.229 - 0.032 * jolt,
    -0.171 * lift + shake * 0.052,
  );
  path(
    c,
    [
      [-0.46, -0.082],
      [0.46, -0.082],
      [0.452, 0.088],
      [-0.452, 0.088],
    ],
    "#ff8190",
  );
  path(
    c,
    [
      [0.228, -0.082],
      [0.46, -0.082],
      [0.452, 0.088],
      [0.228, 0.088],
    ],
    "#e84060",
  );
  path(
    c,
    [
      [-0.105, -0.082],
      [0.105, -0.082],
      [0.105, 0.088],
      [-0.105, 0.088],
    ],
    gold,
  );
  path(
    c,
    [
      [-0.423, -0.063],
      [0.421, -0.063],
    ],
    null,
    "#ffe9d991",
    0.026,
  );
  group(c, 0, -0.087);
  bow(c, lift);
  c.restore();
  c.restore();
  c.restore();
  c.restore();
}

effects.push(
  entry("gift", "#ff7996", 2170, gift, {
    es: ["regalo", "regalos", "obsequio", "obsequios"],
    ca: ["regal", "regals", "obsequi", "obsequis"],
    en: [
      "gift",
      "gifts",
      "a present for you",
      "a present for me",
      "birthday present",
      "christmas presents",
    ],
    ja: ["贈り物", "おくりもの", "プレゼント", "お土産", "おみやげ"],
  }),
);

function partyBalloon(c, color, shadow) {
  path(
    c,
    [
      [0, 0.28],
      [-0.057, 0.375],
      [0.065, 0.37],
    ],
    color,
  );
  const lacquer = c.createRadialGradient(
    -0.103,
    -0.148,
    0.022,
    -0.025,
    -0.065,
    0.401,
  );
  lacquer.addColorStop(0, "#fffae4");
  lacquer.addColorStop(0.234, color);
  lacquer.addColorStop(0.675, color);
  lacquer.addColorStop(1, shadow);
  path(
    c,
    [
      [0, 0.318],
      [-0.14, 0.268, -0.288, 0.104, -0.288, -0.061],
      [-0.288, -0.401, 0.288, -0.401, 0.288, -0.061],
      [0.288, 0.104, 0.14, 0.268, 0, 0.318],
    ],
    lacquer,
  );
  path(
    c,
    [
      [-0.208, -0.084],
      [-0.2, -0.164, -0.122, -0.203],
    ],
    null,
    "#fffcecce",
    0.054,
  );
  oval(c, -0.203, 0.004, 0.021, 0.023, "#fff8d9db");
  path(
    c,
    [
      [0.115, 0.176],
      [0.214, 0.103, 0.215, 0.011],
    ],
    null,
    "#fff4da74",
    0.027,
  );
  path(
    c,
    [
      [-0.024, 0.319],
      [0.023, 0.319],
    ],
    null,
    cream,
    0.022,
  );
}

function balloon({ c, t, y, side, span, em, visible, ink, letters }) {
  const tug = windowed(t, 0.1, 0.415, 0.699, 0.95);
  const wind = Math.sin(t * tau * 1.272);
  const spacing = Math.min(0.766, Math.max(0.473, span * 0.253));
  ink({
    y: em * -0.067 * tug,
    x: em * 0.035 * tug * wind,
    color: colorAt([255, 210, 219], visible),
    rotate: tug * wind * 0.021,
  });
  letters((i, u) => {
    const bob = Math.sin(tau * (t * 1.658 - u * 0.33));
    return { y: em * 0.032 * bob * tug, rotate: 0.029 * bob * tug };
  });
  const balloons = [];
  const knot = side < 0 ? 0.55 - tug * 0.056 : 0.462;
  for (const s of [-1, 1, 0]) {
    const age = t - (s === 0 ? 0 : s < 0 ? 0.05 : 0.107);
    const lift = ease(0, 0.282, age);
    const away = ease(0.659, 0.978, age);
    const wave = Math.sin(tau * 1.316 * age + s);
    const x = s * spacing * (0.54 + 0.46 * lift + away * 0.16) + 0.074 * wave;
    const py =
      (s === 0 ? -0.118 : 0.005) +
      0.226 * (1 - lift) -
      0.136 * away +
      0.047 * Math.cos(tau * age * 1.613 + s);
    const scale =
      (s ? 0.866 : 0.978) * (0.33 + lift * 0.67) * (1 - away * 0.39);
    const angle = s * 0.215 + wave * 0.116;
    const tx = x - Math.sin(angle) * 0.325 * scale;
    const ty = py + Math.cos(angle) * 0.325 * scale;
    const anchor = 0.037 * wind + away * s * spacing * 0.41;
    const slack = 0.119 * (1 - tug) * (s || 1);
    group(c, 0, y, 0, 1, 1, lift);
    path(
      c,
      [
        [tx, ty],
        [
          tx + slack,
          mix(ty, knot, 0.557),
          anchor - 0.12 * wave,
          knot - 0.128,
          anchor,
          knot - 0.108 * away,
        ],
      ],
      null,
      "#f0e3d7bf",
      0.026,
    );
    c.restore();
    balloons.push({ s, x, py, angle, scale, lift });
  }
  for (const { s, x, py, angle, scale, lift } of balloons) {
    group(c, x, y + py, angle, scale, scale, lift);
    if (s === 0) partyBalloon(c, "#ff7197", "#ca285d");
    else if (s < 0) partyBalloon(c, "#64e3d2", "#078caa");
    else partyBalloon(c, "#ffda5b", "#e68335");
    c.restore();
  }
  if (tug > 0) {
    group(c, 0.037 * wind, y + knot, wind * 0.28, tug);
    path(
      c,
      [
        [0, 0],
        [-0.091, -0.078],
        [-0.102, 0.024],
        [0.103, -0.061],
        [0.089, 0.036],
      ],
      pink,
    );
    oval(c, 0, 0, 0.03, 0.03, cream);
    c.restore();
  }
}

effects.push(
  entry("balloon", "#ff91b8", 2510, balloon, {
    es: ["globo", "globos", "globito", "globitos"],
    ca: ["globus", "globus de festa", "globus de colors"],
    en: ["balloon", "balloons", "party balloon", "party balloons"],
    ja: ["風船", "ふうせん", "ゴム風船", "ごむふうせん"],
  }),
);

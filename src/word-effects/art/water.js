const smooth = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const foam = "#edfffa";

function bead(c, x, y, rx, ry, angle, color, glint = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(rx, ry);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-0.06, -1);
  c.bezierCurveTo(0.24, -0.35, 1.02, -0.14, 1, 0.37);
  c.bezierCurveTo(0.95, 1.19, -0.86, 1.24, -1, 0.4);
  c.bezierCurveTo(-1.08, -0.09, -0.39, -0.49, -0.06, -1);
  c.fill();
  if (glint) {
    c.fillStyle = "#2773cd";
    c.beginPath();
    c.moveTo(0.91, 0.21);
    c.bezierCurveTo(0.84, 0.74, -0.13, 0.97, -0.83, 0.55);
    c.bezierCurveTo(-0.55, 1.19, 1.23, 1.02, 0.91, 0.21);
    c.fill();
    c.fillStyle = foam;
    c.beginPath();
    c.ellipse(-0.41, 0.18, 0.19, 0.27, 0.48, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

const showers = [
  { at: 0.214, fall: 0.222, pos: 0.19, size: 0.92 },
  { at: 0.334, fall: 0.242, pos: -0.048, size: 0.84 },
  { at: 0.406, fall: 0.252, pos: -0.35, size: 1.06 },
  { at: 0.554, fall: 0.267, pos: 0.015, size: 1.12 },
  { at: 0.681, fall: 0.253, pos: -0.259, size: 0.88 },
  { at: 0.758, fall: 0.328, pos: 0.35, size: 0.91 },
  { at: 0.864, fall: 0.265, pos: 0.03, size: 1.03 },
];

function splash(c, age, size, accent) {
  const spread = smooth(0, 0.105, age);
  const crown = Math.sin(Math.PI * smooth(0, 0.173, age) ** 0.56);
  c.save();
  c.scale(size, size);
  c.globalAlpha *= 1 - smooth(0.11, 0.214, age);
  c.fillStyle = accent;
  c.beginPath();
  c.ellipse(
    0,
    0,
    0.09 + spread * 0.2,
    0.036 - spread * 0.017,
    0,
    0,
    Math.PI * 2,
  );
  c.fill();
  c.save();
  c.scale(0.61 + spread * 0.49, crown + 0.01);
  c.beginPath();
  c.moveTo(-0.18, 0.008);
  c.quadraticCurveTo(-0.15, -0.078, -0.29, -0.171);
  c.bezierCurveTo(-0.16, -0.174, -0.076, -0.028, -0.015, -0.124);
  c.bezierCurveTo(0.041, 0.018, 0.13, -0.177, 0.254, -0.203);
  c.quadraticCurveTo(0.13, -0.079, 0.168, 0.008);
  c.fill();
  c.restore();
  c.restore();

  for (const dir of [-1, 1]) {
    const p = age / (dir < 0 ? 0.185 : 0.232);
    if (p >= 1) continue;
    const rise = (dir < 0 ? 0.31 : 0.42) * size;
    const speed = dir * 0.49;
    const r = (dir < 0 ? 0.064 : 0.078) * size;
    c.save();
    c.globalAlpha *= smooth(0, 0.11, p) * (1 - smooth(0.66, 1, p));
    bead(
      c,
      dir * 0.09 + speed * p,
      -4 * rise * p * (1 - p),
      r,
      r * (1.15 + Math.abs(p - 0.5)),
      Math.atan2(-speed, 4 * rise * (2 * p - 1)),
      dir < 0 ? foam : accent,
    );
    c.restore();
  }
}

function rain({ ctx: c, t, w, em, ruby, ink, glyph, count, accent }) {
  const width = w / em;
  const top = ruby ? -1.043 : -0.393;
  const visible = smooth(0, 0.074, t) * (1 - smooth(0.91, 1, t));
  ink({
    shadow: "0 0 " + 0.26 * em + "px rgba(105,207,255," + 0.25 * visible + ")",
  });
  c.save();
  c.scale(em, em);
  c.lineCap = "round";
  c.globalAlpha *= visible;
  for (const { at, fall, pos, size } of showers) {
    const age = t - at;
    if (age < -fall || age > 0.232) continue;
    const x = pos * width;
    c.save();
    c.translate(x, top);
    if (age < 0) {
      const p = 1 + age / fall;
      const height = (ruby ? 0.133 : 0.197) * size * (0.84 + 0.2 * p);
      const d = (1 - p * p) * (ruby ? 0.455 : 0.93);
      c.globalAlpha *= smooth(0, 0.24, p);
      c.translate(0.119 * d, -d - height);
      if (!ruby) {
        c.strokeStyle = "#82ceff";
        c.lineWidth = 0.038;
        c.beginPath();
        c.moveTo(height * 0.16, -height * 1.25);
        c.lineTo(height * 0.16 + 0.021, -height * 1.25 - 0.138);
        c.stroke();
      }
      bead(c, 0, 0, (ruby ? 0.102 : 0.132) * size, height, 0.119, accent, true);
    } else {
      c.translate(0, 0.075 * Math.sin(Math.PI * smooth(0, 0.079, age)));
      splash(c, age, size * (ruby ? 0.82 : 1), accent);
    }
    c.restore();
  }
  c.restore();

  for (let i = 0; i < count; i++) {
    let press = 0,
      splashLight = 0;
    for (const { at, pos, size } of showers) {
      const age = t - at;
      const distance = count === 1 ? 0 : i + 0.5 - (pos + 0.5) * count;
      const impulse =
        Math.sin(Math.PI * smooth(0, 0.079, age)) -
        0.53 * Math.sin(Math.PI * smooth(0.079, 0.198, age));
      press += impulse * size * Math.exp(-distance * distance * 0.98);
      splashLight +=
        smooth(-0.06, 0.03, age) *
        (1 - smooth(0.04, 0.36, age)) *
        Math.exp(-distance * distance * 0.45);
    }
    const wet = visible * (0.56 + 0.44 * Math.min(1, splashLight));
    glyph(i, {
      color:
        "rgb(" +
        Math.round(217 - 69 * wet) +
        "," +
        Math.round(254 - 31 * wet) +
        "," +
        Math.round(117 + 138 * wet) +
        ")",
      y: 0.06 * em * press,
      scaleY: 1 - (ruby ? 0.026 : 0.069) * press,
      scaleX: 1 + 0.032 * press,
    });
  }
}

function breaker(c, left, right, curl, accent) {
  c.fillStyle = "#2261ab";
  c.beginPath();
  c.moveTo(left, 0.82);
  c.bezierCurveTo(left * 0.52, 0.87, -0.79, 0.53, -0.614, 0.329);
  c.bezierCurveTo(-0.234, -0.119, 0.234, -0.049, 0.371, 0.231);
  c.lineTo(0.328, 0.278);
  c.bezierCurveTo(0.06, 0.136, -0.143, 0.456, 0.146, 0.69);
  c.bezierCurveTo(0.288, 0.815, right * 0.63, 0.838, right, 0.751);
  c.bezierCurveTo(right * 0.7, 0.929, 0.193, 1.075, -0.07, 0.987);
  c.bezierCurveTo(-0.436, 0.881, left * 0.51, 1.115, left, 0.82);
  c.fill();

  c.fillStyle = accent;
  c.beginPath();
  c.moveTo(left, 0.82);
  c.bezierCurveTo(left * 0.54, 0.85, -0.834, 0.48, -0.618, 0.288);
  c.bezierCurveTo(-0.176, -0.132, 0.195, -0.03, 0.318, 0.197);
  c.bezierCurveTo(-0.154, 0.095, -0.23, 0.621, -0.657, 0.733);
  c.quadraticCurveTo(-0.478, 0.689, -0.304, 0.543);
  c.bezierCurveTo(-0.53, 0.871, left * 0.37, 0.956, left, 0.82);
  c.fill();

  c.fillStyle = "#60e3d4";
  c.beginPath();
  c.moveTo(Math.max(left, -1.25), 0.758);
  c.bezierCurveTo(-0.733, 0.61, -0.457, -0.019, 0.05, 0.075);
  c.bezierCurveTo(-0.47, 0.174, -0.358, 0.56, Math.max(left, -1.25), 0.758);
  c.fill();
  c.beginPath();
  c.moveTo(0.096, 0.25);
  c.bezierCurveTo(-0.286, 0.549, 0.051, 0.953, right, 0.751);
  c.bezierCurveTo(right * 0.56, 0.948, -0.46, 0.941, 0.096, 0.25);
  c.fill();

  c.save();
  c.scale(1, 0.68 + 0.32 * curl);
  c.fillStyle = foam;
  c.beginPath();
  c.moveTo(-0.746, 0.423);
  c.bezierCurveTo(-0.61, 0.197, -0.46, 0.146, -0.41, 0.096);
  c.quadraticCurveTo(-0.371, 0.03, -0.28, 0.059);
  c.quadraticCurveTo(-0.219, -0.037, -0.141, -0.005);
  c.bezierCurveTo(0.048, -0.085, 0.235, -0.007, 0.318, 0.064);
  c.quadraticCurveTo(0.492, 0.11, 0.508, 0.283);
  c.quadraticCurveTo(0.488, 0.371, 0.425, 0.262);
  c.quadraticCurveTo(0.365, 0.177, 0.354, 0.24);
  c.bezierCurveTo(0.488, 0.447, 0.301, 0.463, 0.308, 0.324);
  c.quadraticCurveTo(0.256, 0.164, 0.176, 0.238);
  c.bezierCurveTo(0.1, 0.31, 0.043, 0.229, 0.15, 0.163);
  c.quadraticCurveTo(0.015, 0.076, -0.142, 0.129);
  c.quadraticCurveTo(-0.029, 0.029, -0.34, 0.193);
  c.quadraticCurveTo(-0.388, 0.104, -0.746, 0.423);
  c.fill();
  c.restore();
}

function ocean({ ctx: c, t, w, em, glyph, count, accent }) {
  const width = w / em;
  const half = width * 0.5;
  const progress = smooth(0.018, 0.872, t);
  const swell = smooth(0, 0.44, t) * (1 - smooth(0.57, 0.992, t));
  const crest = width * (progress - 0.5) * 0.86;
  const sx = Math.min(1.07, 0.63 + 0.177 * width, (half + 0.45 + crest) / 0.84);
  const visible = smooth(0, 0.138, t) * (1 - smooth(0.753, 0.995, t));
  const curl = smooth(0.27, 0.56, t) * (1 - smooth(0.64, 0.89, t));
  const top = 1.06 - 0.657 * swell;
  c.save();
  c.scale(em, em);
  c.globalAlpha *= visible;
  c.translate(crest, top);
  c.scale(sx, 0.2 + 0.712 * swell);
  breaker(
    c,
    (-half - 0.41 - crest) / sx,
    (half + 0.35 - crest) / sx,
    curl,
    accent,
  );
  for (let i = 0; i < 3; i++) {
    const p = (t - 0.29 - 0.094 * i) / 0.35;
    if (p < 0 || p > 1) continue;
    c.save();
    c.globalAlpha *= smooth(0, 0.14, p) * (1 - smooth(0.74, 1, p));
    const r = 0.043 + 0.009 * i;
    bead(
      c,
      0.254 + 0.419 * p,
      0.096 - (0.49 + 0.16 * i) * p + 1.168 * p * p,
      r,
      r * 1.42,
      Math.atan2(-0.419, 2.336 * p - 0.49 - 0.16 * i),
      foam,
    );
    c.restore();
  }
  c.restore();

  for (let i = 0; i < count; i++) {
    const x = width * ((i + 0.5) / count - 0.5);
    const d = (x - crest) / (0.78 * sx);
    const lift = Math.exp(-d * d) * swell;
    glyph(i, {
      y:
        em *
        (0.025 * Math.sin(2 * Math.PI * progress) * visible - 0.156 * lift),
      rotate: 0.208 * d * lift,
      scaleY: 1 + 0.034 * lift,
    });
  }
}

export default [
  {
    id: "rain",
    color: "#72ceff",
    duration: 2320,
    words: {
      es: [
        "lluvia",
        "llueve",
        "llovía",
        "lloviendo",
        "llovizna",
        "aguacero",
        "chaparrón",
        "llover",
        "llovió",
        "lloverá",
        "lluvias",
      ],
      ca: [
        "pluja",
        "plou",
        "plovia",
        "plovent",
        "plugim",
        "ruixat",
        "xàfec",
        "ploure",
        "plourà",
        "plogut",
        "pluges",
      ],
      en: [
        "rain",
        "rains",
        "raining",
        "rainy",
        "raindrop",
        "raindrops",
        "drizzle",
        "downpour",
        "rained",
        "drizzling",
      ],
      ja: [
        "雨",
        "あめ",
        "小雨",
        "こさめ",
        "大雨",
        "おおあめ",
        "雨粒",
        "あまつぶ",
        "雨降り",
        "あめふり",
        "雨音",
        "あまおと",
        "雨の日",
      ],
    },
    draw: rain,
  },
  {
    id: "ocean",
    color: "#239fcf",
    duration: 2460,
    words: {
      es: [
        "mar",
        "mares",
        "océano",
        "océanos",
        "ola",
        "olas",
        "oleaje",
        "marea",
        "mareas",
      ],
      ca: [
        "mar",
        "mars",
        "oceà",
        "oceans",
        "ona",
        "ones",
        "onatge",
        "marea",
        "marees",
      ],
      en: [
        "sea",
        "seas",
        "ocean",
        "oceans",
        "wave",
        "waves",
        "tide",
        "surf",
        "tides",
        "tidal wave",
      ],
      ja: [
        "海",
        "うみ",
        "波",
        "なみ",
        "海原",
        "うなばら",
        "大波",
        "おおなみ",
        "波音",
        "なみおと",
        "波しぶき",
        "なみしぶき",
      ],
    },
    draw: ocean,
  },
];

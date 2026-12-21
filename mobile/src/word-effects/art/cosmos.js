const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, k) => a + (b - a) * k;
function smooth(a, b, t) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}

function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function glint(c, x, y, r, tilt, color) {
  if (r < 0.002) return;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(0.82 * r, r);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -1);
  c.quadraticCurveTo(0.1, -0.1, 1, 0);
  c.quadraticCurveTo(0.1, 0.1, 0, 1);
  c.quadraticCurveTo(-0.1, 0.1, -1, 0);
  c.quadraticCurveTo(-0.1, -0.1, 0, -1);
  c.fill();
  c.restore();
}

function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + "88");
  g.addColorStop(1, color + "00");
  dot(c, x, y, r, g);
}

function stars({ ctx: c, t, w, em, ruby, count, glyph, accent }) {
  const visible = smooth(0, 0.085, t) * (1 - smooth(0.77, 1, t));
  if (!visible) return;
  const span = w / em + 0.15;
  const heights =
    span < 1.85 ? [0, 1, 0.16, 0.91] : [0, 0.87, 0.39, 0.68, 0.07, 1];
  const last = heights.length - 1;
  const travel = clamp((t - 0.01) / 0.46);
  const progress = 1 - (1 - travel) ** 1.3;
  const depart = smooth(0.65, 0.92, t);
  const points = heights.map((h, i) => [
    (i / last - 0.5) * span,
    (ruby ? 1.24 : -0.73) - 0.46 * h + 0.023 * Math.sin(9 * t - i),
  ]);

  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const dt = t - (0.01 + 0.46 * (1 - (1 - u) ** (1 / 1.3)));
    const lift = smooth(-0.095, 0.018, dt) * (1 - smooth(0.018, 0.205, dt));
    const bounce = smooth(0.105, 0.205, dt) * (1 - smooth(0.205, 0.315, dt));
    const light = lift * visible;
    glyph(i, {
      y: (ruby ? 1 : -1) * em * (0.085 * light - 0.021 * bounce),
      rotate: 0.043 * light * Math.sin(12 * dt - 1),
      scale: 1 + 0.057 * light,
      color: `rgb(${219 + light * 35},255,${119 + light * 136})`,
      shadow: `0 0 ${0.31 * em}px rgba(157,198,255,${0.78 * light})`,
    });
  }

  c.save();
  c.scale(em, em);
  c.globalAlpha *= visible;
  c.lineCap = "round";
  let [x, y] = points[0];
  for (let i = 0; i <= last; i++) {
    const [px, py] = points[i];
    const phase = progress * last - i;
    if (i) {
      const k = clamp(phase + 1);
      const [ax, ay] = points[i - 1];
      x = mix(ax, px, k);
      y = mix(ay, py, k);
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(x, y);
      c.lineWidth = 0.076;
      c.strokeStyle = "#80abff30";
      c.stroke();
      c.lineWidth = 0.035;
      c.strokeStyle = "#b4d4ffda";
      c.stroke();
    }
    if (phase < 0) break;
    const size = (i % 2 ? 0.072 : 0.111) + 0.045 * (1 - smooth(0, 0.6, phase));
    glow(c, x, y, 0.16, accent);
    if (i % 2) dot(c, x, y, size * 0.68, "#f8faff");
    else glint(c, x, y, size, -0.16, "#f8faff");
  }

  x += 0.31 * depart;
  y -= 0.32 * depart;
  const flare = smooth(0.34, 0.48, t) * (1 - smooth(0.57, 0.8, t));
  const tail =
    Math.min(0.84, 0.5 * span) * smooth(0.01, 0.13, t) * (1 - 0.8 * depart);
  c.globalAlpha *= 1 - depart;
  c.beginPath();
  c.moveTo(x, y - 0.039);
  c.quadraticCurveTo(x - tail * 0.42, y + 0.24, x - tail, y + 0.175);
  c.quadraticCurveTo(x - tail * 0.38, y + 0.34, x + 0.01, y + 0.025);
  c.fillStyle = "#ffe5a3";
  c.fill();
  glow(c, x, y, 0.35, "#ffcc73");
  glint(c, x, y, 0.192 + 0.083 * flare, 0.28, "#ffcf75");
  glint(c, x, y, 0.133 + 0.066 * flare, 0.28, "#fffdf1");
  glint(c, x + 0.21, y - 0.13, 0.072 * flare, 0.12, "#fff1c3");
  glint(c, x - 0.25, y - 0.11, 0.052 * flare, 0.26, "#e3f4ff");
  c.restore();
}

function moon({ ctx: c, t, w, em, ruby, count, ink, glyph, accent }) {
  const visible = smooth(0, 0.1, t) * (1 - smooth(0.81, 1, t));
  if (!visible) return;
  const rise = smooth(0.045, 0.4, t);
  const fall = smooth(0.68, 1, t);
  const tide = rise - fall;
  const dip = smooth(0, 0.09, t) - smooth(0.09, 0.23, t);
  const float = Math.sin((t - 0.46) * 10);
  const mx = Math.min(0.72, (0.17 * w) / em) + 0.12 * (t - 0.5);
  const my =
    (ruby ? 1.39 : -0.68) - (ruby ? 0.37 : 0.47) * tide + 0.036 * float;
  const radius = 0.398 * (0.24 + 0.76 * tide);
  ink({
    y: em * (0.035 * dip - 0.051 * tide),
    rotate: -0.024 * tide,
    shadow: `0 0 ${0.29 * em}px rgba(255,209,118,${0.42 * tide})`,
  });
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(9 * t - (2.8 * (i + 0.5)) / count);
    const light = tide * (0.86 + 0.14 * wave);
    glyph(i, {
      y: 0.028 * em * wave * tide,
      color: `rgb(${219 + light * 36},${255 - light * 14},${119 + light * 51})`,
    });
  }
  c.save();
  c.scale(em, em);
  c.globalAlpha *= visible;
  c.save();
  c.translate(mx, my);
  c.rotate(-0.56 * (1 - rise) + 0.15 * float + 0.38 * fall);
  c.scale(radius, radius);
  glow(c, 0, 0, 1.5, accent);
  const gold = c.createLinearGradient(-0.35, -0.8, 0.33, 1);
  gold.addColorStop(0, "#fffbe2");
  gold.addColorStop(0.65, accent);
  gold.addColorStop(1, "#f6aa56");
  c.fillStyle = gold;
  c.beginPath();
  c.moveTo(0.12, -0.99);
  c.bezierCurveTo(-0.57, -0.55, -0.07, 0.57, 0.89, 0.44);
  c.bezierCurveTo(0.52, 1.28, -0.76, 1.11, -0.97, 0.17);
  c.bezierCurveTo(-1.12, -0.47, -0.56, -1.09, 0.12, -0.99);
  c.fill();
  dot(c, -0.66, -0.16, 0.108, "#ecad557f");
  dot(c, -0.52, -0.38, 0.051, "#ecad5599");
  dot(c, 0.06, 0.67, 0.072, "#ef984ea6");
  c.restore();

  glint(c, mx + 0.22, my - 0.115, 0.112 * tide, -0.15, "#fffbd9");
  glint(
    c,
    mx - 0.65,
    my - 0.11,
    0.113 * tide * (0.86 + 0.14 * float),
    0.18,
    accent,
  );
  glint(c, mx + 0.62, my + 0.12, 0.072 * tide, -0.12, "#dae4ff");

  c.translate(
    mx - 0.51 + 0.41 * smooth(0, 1, t),
    (ruby ? 1.395 : -0.78) + 0.018 * float,
  );
  const cloud = c.createLinearGradient(0, -0.225, 0, 0.065);
  cloud.addColorStop(0, "#f3f4ff");
  cloud.addColorStop(1, "#95adea");
  c.fillStyle = cloud;
  c.beginPath();
  c.moveTo(-0.52, 0.048);
  c.quadraticCurveTo(-0.51, -0.055, -0.36, -0.073);
  c.bezierCurveTo(-0.315, -0.264, -0.07, -0.277, -0.002, -0.11);
  c.quadraticCurveTo(0.142, -0.18, 0.225, -0.033);
  c.quadraticCurveTo(0.404, -0.044, 0.452, 0.043);
  c.bezierCurveTo(0.34, 0.083, -0.35, 0.09, -0.52, 0.048);
  c.fill();
  c.strokeStyle = "#b7caff";
  c.lineCap = "round";
  c.lineWidth = 0.036;
  c.beginPath();
  c.moveTo(-0.607, 0.142);
  c.lineTo(-0.28, 0.142);
  c.stroke();
  c.restore();
}

export default [
  {
    id: "star",
    color: "#aaccff",
    duration: 2280,
    words: {
      es: [
        "estrella",
        "estrellas",
        "estrellita",
        "estrellitas",
        "lucero",
        "luceros",
        "estrella fugaz",
        "estrellas fugaces",
        "constelación",
        "constelaciones",
      ],
      ca: [
        "estrella",
        "estrelles",
        "estel",
        "estels",
        "estrelleta",
        "estrelletes",
        "estel fugaç",
        "estels fugaços",
        "estrella fugaç",
        "estrelles fugaces",
        "constel·lació",
        "constel·lacions",
      ],
      en: [
        "star",
        "stars",
        "starlight",
        "starry",
        "starshine",
        "starfall",
        "shooting star",
        "shooting stars",
        "constellation",
        "constellations",
      ],
      ja: [
        "星",
        "ほし",
        "星々",
        "ほしぼし",
        "流れ星",
        "ながれぼし",
        "星座",
        "せいざ",
        "星空",
        "ほしぞら",
        "星屑",
        "ほしくず",
      ],
    },
    draw: stars,
  },
  {
    id: "moon",
    color: "#ffdf8a",
    duration: 2460,
    words: {
      es: [
        "luna",
        "lunas",
        "lunita",
        "lunitas",
        "media luna",
        "luna llena",
        "luz de luna",
        "rayo de luna",
        "eclipse lunar",
        "plenilunio",
        "novilunio",
      ],
      ca: [
        "lluna",
        "llunes",
        "lluneta",
        "llunetes",
        "lluna plena",
        "clar de lluna",
        "mitja lluna",
        "eclipsi lunar",
        "pleniluni",
        "noviluni",
      ],
      en: [
        "moon",
        "moons",
        "moonlit",
        "moonlight",
        "moonbeam",
        "moonbeams",
        "lunar",
        "crescent",
      ],
      ja: [
        "月",
        "つき",
        "三日月",
        "みかづき",
        "満月",
        "まんげつ",
        "月明かり",
        "つきあかり",
        "月明り",
        "月光",
        "げっこう",
        "月夜",
        "つきよ",
      ],
    },
    draw: moon,
  },
];

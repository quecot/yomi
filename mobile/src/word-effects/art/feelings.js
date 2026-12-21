function ease(a, b, t) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

function swell(a, peak, b, t) {
  return ease(a, peak, t) * (1 - ease(peak, b, t));
}

function blush(weight) {
  return `rgb(${Math.round(219 + 36 * weight)}, ${Math.round(255 - 76 * weight)}, ${Math.round(119 + 87 * weight)})`;
}

function oval(ctx, color, x, y, rx, ry, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function wing(c, side, lift, spread) {
  c.save();
  c.scale(side, 1);
  c.translate(10, 1.7);
  c.rotate(0.93 - lift * 1.22);
  c.scale(spread, 1);
  c.beginPath();
  c.moveTo(-2, 2);
  c.bezierCurveTo(0, -7, 6, -4, 15, -10);
  c.bezierCurveTo(18, -12, 17, -4, 12, -2);
  c.bezierCurveTo(16, -3, 14, 3, 8, 3.5);
  c.bezierCurveTo(10, 7, 3, 9, -2, 4);
  c.closePath();
  c.fillStyle = "#ecd4ff";
  c.fill();
  c.beginPath();
  c.moveTo(-1, 1);
  c.bezierCurveTo(1, -6, 7, -4, 15.5, -10);
  c.quadraticCurveTo(16, -5, 7, -1);
  c.quadraticCurveTo(10, -1, 13, -2);
  c.quadraticCurveTo(11, 2, 4, 2);
  c.lineTo(7, 3.5);
  c.quadraticCurveTo(3, 6, -1, 3);
  c.fillStyle = "#fffaef";
  c.fill();
  c.restore();
}

function littleHeart(c, joy) {
  const glaze = c.createLinearGradient(0, -12, 3, 12);
  glaze.addColorStop(0, "#ffb1c3");
  glaze.addColorStop(0.4, "#ff698e");
  glaze.addColorStop(1, "#ec3365");
  c.beginPath();
  c.moveTo(0, -7.4);
  c.bezierCurveTo(-4.8, -15.4, -15.4, -11.8, -14.7, -2.9);
  c.bezierCurveTo(-14.2, 4.2, -6.8, 9.3, -1.2, 12.7);
  c.quadraticCurveTo(0, 13.5, 1.2, 12.7);
  c.bezierCurveTo(6.8, 9.3, 14.2, 4.2, 14.7, -2.9);
  c.bezierCurveTo(15.4, -11.8, 4.8, -15.4, 0, -7.4);
  c.closePath();
  c.save();
  c.shadowColor = "#ff397d90";
  c.shadowBlur = 6;
  c.fillStyle = glaze;
  c.fill();
  c.restore();
  c.lineWidth = 0.85;
  c.strokeStyle = "#ffacc4";
  c.stroke();

  oval(c, "#fff9ec", -9, -7.4, 3.1, 1.45, -0.64);
  oval(c, "#fff5ef", -12, -3.85, 0.86, 0.94);
  oval(c, "#ffdfde", 8.2, -8.1, 1.95, 0.95, 0.43);
  for (const side of [-1, 1]) {
    const x = side * 5.3;
    oval(c, "#ffadab", side * 8, 2, 2.3, 1.28);
    c.beginPath();
    c.moveTo(x - 1.5, 0.15 - joy * 0.55);
    c.quadraticCurveTo(x, -2.7 - joy * 1.8, x + 1.5, 0.15 - joy * 0.55);
    c.strokeStyle = "#652340";
    c.lineWidth = 1.6;
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-2.35, 1.45);
  c.quadraticCurveTo(0, 2.1, 2.35, 1.45);
  c.bezierCurveTo(2, 5.3 + joy * 2, -2, 5.3 + joy * 2, -2.35, 1.45);
  c.fillStyle = "#6e203e";
  c.fill();
  oval(c, "#ffb9af", 0, 3.5 + joy * 1.35, 1.32, 0.56 + joy * 0.28);
}

function drawHeart({ ctx: c, t, w, em, ink }) {
  const visible = ease(0, 0.12, t) * (1 - ease(0.82, 1, t));
  if (!visible) return;
  const first = swell(0.105, 0.202, 0.325, t);
  const second = swell(0.36, 0.477, 0.68, t);
  const beat = 0.75 * first + second;
  const gather =
    0.6 * swell(0.03, 0.105, 0.17, t) + swell(0.257, 0.355, 0.412, t);
  const breath = swell(0.55, 0.74, 0.99, t);
  const lift = 0.42 * visible + 0.58 * beat - 0.21 * gather + 0.14 * breath;

  ink({
    y: em * (-0.076 * beat + 0.03 * gather - 0.021 * breath),
    scaleX: 1 + 0.052 * beat - 0.021 * gather,
    scaleY: 1 + 0.107 * beat - 0.049 * gather + 0.02 * breath,
    color: blush(0.26 * visible + 0.74 * beat),
    shadow: `0 0 ${em * 0.47}px rgba(255, 93, 142, ${0.56 * beat})`,
  });

  c.save();
  c.globalAlpha *= visible;
  const size = (em / 30) * (0.42 + 0.58 * visible) * (0.93 + 0.19 * beat);
  c.translate(0, em * (1.04 + 0.055 * gather - 0.054 * beat - 0.033 * breath));
  c.scale(size * (1 + gather * 0.064), size * (1 - gather * 0.18));
  c.lineCap = "round";
  const spread = Math.min(1, (w / em + 0.85) / 1.9);
  wing(c, -1, lift, spread);
  wing(c, 1, lift, spread);
  littleHeart(c, beat);
  c.restore();
}

function lipPrint(c) {
  const top = c.createLinearGradient(0, -9, 0, 1);
  top.addColorStop(0, "#ff978f");
  top.addColorStop(1, "#f34066");
  c.beginPath();
  c.moveTo(-17.6, -0.4);
  c.bezierCurveTo(-10, -1, -7.2, -12.6, -1.7, -7.5);
  c.quadraticCurveTo(0, -5.7, 1.9, -7.5);
  c.bezierCurveTo(7.1, -12.8, 10.9, -1.1, 17.6, -0.4);
  c.bezierCurveTo(11, 1.6, 7.2, -2.5, 3.3, -1.3);
  c.quadraticCurveTo(0, 0.2, -3.8, -1.4);
  c.bezierCurveTo(-7.5, -2.6, -11, 1.6, -17.6, -0.4);
  c.fillStyle = top;
  c.fill();
  const bottom = c.createLinearGradient(0, 0, 0, 9.5);
  bottom.addColorStop(0, "#ed2e5c");
  bottom.addColorStop(0.58, "#ff526e");
  bottom.addColorStop(1, "#ff9497");
  c.beginPath();
  c.moveTo(-16.3, 1.1);
  c.bezierCurveTo(-10.7, 2.5, -7.7, -0.7, -4.3, 0.3);
  c.quadraticCurveTo(0, 1.7, 4.8, 0.2);
  c.bezierCurveTo(8, -0.6, 11, 2.7, 16.4, 1);
  c.bezierCurveTo(9.7, 4.4, 10.5, 9.5, 0.6, 9.6);
  c.bezierCurveTo(-9.7, 9.7, -10.2, 4.1, -16.3, 1.1);
  c.fillStyle = bottom;
  c.fill();

  c.beginPath();
  c.moveTo(-9.6, -3.4);
  c.lineTo(-6.8, -4.3);
  c.lineTo(-5.6, -7.6);
  c.quadraticCurveTo(-8.2, -6.1, -9.6, -3.4);
  c.moveTo(4.4, -7.5);
  c.lineTo(6.7, -4.9);
  c.lineTo(7.1, -5.6);
  c.closePath();
  c.fillStyle = "#ffd4bb";
  c.fill();
  c.beginPath();
  c.moveTo(-8.8, 4.5);
  c.quadraticCurveTo(-5, 6.3, -1.6, 5.2);
  c.quadraticCurveTo(-4.8, 9.8, -8.8, 4.5);
  c.fillStyle = "#ffe3c9";
  c.fill();
  oval(c, "#fff3ec", 0.9, 6, 0.98, 0.63, -0.22);
  oval(c, "#ffaaa6", 7.3, 4.4, 0.7, 2.4, 0.77);
}

function kissPuff(c, x, y, size, angle, color) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(0, -0.48);
  c.bezierCurveTo(-0.62, -1.72, -2, -0.36, 0, 1);
  c.bezierCurveTo(2, -0.36, 0.62, -1.72, 0, -0.48);
  c.fillStyle = color;
  c.fill();
  c.restore();
}

function drawKiss({ ctx: c, t, w, em, count, ink, glyph }) {
  const visible = ease(0, 0.113, t) * (1 - ease(0.8, 1, t));
  if (!visible) return;
  const pucker = swell(0.04, 0.148, 0.275, t);
  const glide = ease(0.132, 0.476, t);
  const pop = swell(0.37, 0.484, 0.598, t);
  const rebound = swell(0.495, 0.607, 0.82, t);
  const blushWave = swell(0.302, 0.498, 0.96, t);
  ink({
    color: blush(0.15 * visible + 0.85 * blushWave),
    x: em * (0.035 * pop - 0.017 * rebound),
    rotate: -0.025 * pop + 0.011 * rebound,
    shadow: `0 0 ${em * 0.36}px rgba(255, 112, 125, ${0.54 * blushWave})`,
  });
  for (let i = 0; i < count; i++) {
    const delay = (0.16 * (count - i - 1)) / Math.max(1, count - 1);
    const hop = swell(0.405, 0.496, 0.65, t - delay);
    const settle = swell(0.58, 0.65, 0.767, t - delay);
    glyph(i, {
      y: em * (-0.111 * hop + 0.028 * settle),
      scaleY: 1 + 0.058 * hop - 0.035 * settle,
      rotate: 0.044 * hop,
    });
  }

  c.save();
  c.globalAlpha *= visible;
  c.scale(em / 30, em / 30);
  c.lineCap = "round";
  const span = (30 * w) / em;
  const start = -0.5 * span + 3;
  const end = 0.5 * span - 8;
  const arcX = (p) => start + (end - start) * p;
  const arcY = (p) => 28.4 + 7.4 * Math.sin(Math.PI * p) - 1.6 * p;

  const tail = ease(0.243, 0.651, t);
  if (tail < glide) {
    for (const offset of [0, 1]) {
      const from = tail + (glide - tail) * offset * 0.25;
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = from + ((glide - from) * i) / 24;
        c.lineTo(arcX(p), arcY(p) + offset * 4);
      }
      for (let i = 24; i >= 0; i--) {
        const p = from + ((glide - from) * i) / 24;
        const width = (2.8 - offset * 1.35) * Math.sin((i / 24) * Math.PI);
        c.lineTo(arcX(p), arcY(p) + offset * 4 + width);
      }
      c.fillStyle = offset ? "#ffd6a8" : "#ff8aa5";
      c.fill();
    }
  }

  const x = arcX(glide) - pucker * 2.5;
  const y = arcY(glide) - 1.7 * pop + 1.5 * rebound;
  const size =
    (0.5 + 0.43 * visible + 0.23 * pop - 0.09 * rebound) *
    (1 - 0.42 * ease(0.73, 1, t));
  c.save();
  c.translate(x, y);
  c.rotate(0.15 - 0.44 * glide - 0.05 * pop + 0.08 * rebound);
  c.scale(size * (1 - 0.32 * pucker), size * (1 + 0.28 * pucker));
  c.shadowColor = "#ff52784d";
  c.shadowBlur = 4;
  lipPrint(c);
  c.restore();

  for (let i = 0; i < 2; i++) {
    const age = ease(0.28 + i * 0.205, 0.763 + i * 0.209, t);
    const amount = Math.sin(Math.PI * age);
    if (amount <= 0.001) continue;
    const drift = Math.min(span * 0.54 + 5, 44);
    const px = end - 15 - (drift - 15) * ((i ? 0.1 : 0.4) + 0.49 * age);
    const py = 32 + i * 7 - age * 14;
    kissPuff(
      c,
      px,
      py,
      amount * (i ? 4.2 : 5.4),
      -0.36 + age * 0.7,
      i ? "#ffd3a4" : "#ff809c",
    );
  }
  c.restore();
}

export default [
  {
    id: "heart",
    color: "#ff799e",
    duration: 1790,
    words: {
      es: [
        "corazón",
        "corazones",
        "latido",
        "latidos",
        "latir",
        "palpitar",
        "palpita",
        "latiendo",
        "me late",
        "palpitando",
      ],
      ca: [
        "cor",
        "cors",
        "batec",
        "batecs",
        "bategar",
        "batega",
        "bategant",
        "bateguen",
        "bategava",
      ],
      en: ["heart", "hearts", "heartbeat", "heartbeats"],
      ja: [
        "心",
        "こころ",
        "心臓",
        "しんぞう",
        "鼓動",
        "こどう",
        "ときめき",
        "ドキドキ",
        "ハート",
        "胸が高鳴る",
      ],
    },
    draw: drawHeart,
  },
  {
    id: "kiss",
    color: "#ff746f",
    duration: 2030,
    words: {
      es: [
        "beso",
        "besos",
        "besito",
        "besitos",
        "besar",
        "bésame",
        "besarte",
        "besando",
        "besa",
        "besas",
        "besarme",
        "besamos",
        "besaste",
        "besándote",
        "besándome",
      ],
      ca: [
        "petó",
        "petons",
        "petonet",
        "petonets",
        "bes",
        "besos",
        "besar",
        "besa’m",
        "besa",
        "beses",
        "besar-te",
        "besar-me",
        "besant",
        "besant-nos",
      ],
      en: ["kiss", "kisses", "kissing", "kissed", "smooch", "smooches"],
      ja: [
        "口づけ",
        "くちづけ",
        "口付け",
        "接吻",
        "せっぷん",
        "キス",
        "チュー",
        "ちゅっ",
        "キスして",
        "キスした",
        "口づけて",
        "くちづけて",
      ],
    },
    draw: drawKiss,
  },
];

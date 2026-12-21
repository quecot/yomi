const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (x, start, peak, end) =>
  smooth(start, peak, x) * (1 - smooth(peak, end, x));
const tint = (r, g, b, k) => {
  const mix = (from, to) => Math.round(from + k * (to - from));
  return `rgb(${mix(219, r)},${mix(255, g)},${mix(119, b)})`;
};

function cloud(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, Math.abs(scale));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-0.57, 0);
  ctx.bezierCurveTo(-0.49, -0.07, -0.41, -0.03, -0.32, -0.07);
  ctx.bezierCurveTo(-0.27, -0.21, -0.14, -0.22, -0.05, -0.16);
  ctx.bezierCurveTo(0.04, -0.36, 0.31, -0.29, 0.31, -0.11);
  ctx.bezierCurveTo(0.47, -0.13, 0.42, -0.04, 0.59, 0);
  ctx.quadraticCurveTo(0.1, 0.047, -0.57, 0);
  ctx.fill();
  ctx.restore();
}

function sunrise({ ctx, t, w, em, ruby, count, ink, glyph }) {
  const reveal = smooth(0, 0.14, t) * (1 - smooth(0.78, 1, t));
  const rise = smooth(0.025, 0.43, t) - smooth(0.68, 0.99, t);
  const warmth = smooth(0.04, 0.39, t) * (1 - smooth(0.69, 1, t));
  ink({
    y: em * (0.023 * pulse(t, 0, 0.1, 0.22) - 0.028 * rise),
    color: tint(255, 231, 146, warmth),
    shadow: `0 0 ${0.42 * em}px rgba(255,151,59,${0.36 * warmth})`,
  });
  for (let i = 0; i < count; i++) {
    const delay = count === 1 ? 0 : (0.21 * i) / (count - 1);
    const lift = pulse(t - delay, 0.1, 0.31, 0.59);
    glyph(i, { y: -em * 0.038 * lift, scaleY: 1 + 0.044 * lift });
  }

  ctx.save();
  ctx.scale(em, em);
  ctx.globalAlpha *= reveal;
  const horizon = ruby ? -1.065 : -0.605;
  const size = ruby ? 0.67 : 1;
  const spread = Math.min(1.22, 0.36 + (w / em) * 0.24);
  const shift = spread * (0.68 + 0.36 * rise + 0.18 * t);
  cloud(ctx, -shift, horizon - 0.065, 0.79 * size, "#ff9862");

  ctx.save();
  ctx.translate((t - 0.47) * 0.36, horizon);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.rect(-1.1, -1.2, 2.2, 1.2);
  ctx.clip();
  ctx.translate(0, 0.39 - 0.565 * rise);
  const fan = smooth(0.09, 0.41, t) * (1 - smooth(0.7, 0.93, t));
  for (let i = -4; i <= 4; i++) {
    ctx.save();
    ctx.rotate(i * 0.372 * (0.62 + 0.38 * fan) + (t - 0.48) * 0.34);
    const length = (i % 2 ? 0.164 : 0.257) * fan;
    ctx.fillStyle = i % 2 ? "#ffab55" : "#ffdb75";
    ctx.beginPath();
    ctx.moveTo(-0.046 * fan, -0.546);
    ctx.quadraticCurveTo(0, -0.59 - length * 1.64, 0.046 * fan, -0.546);
    ctx.quadraticCurveTo(0, -0.505, -0.046 * fan, -0.546);
    ctx.fill();
    ctx.restore();
  }
  const disk = ctx.createLinearGradient(0, -0.455, 0, 0.22);
  disk.addColorStop(0, "#fff6af");
  disk.addColorStop(0.47, "#ffca50");
  disk.addColorStop(1, "#ff794b");
  ctx.fillStyle = disk;
  ctx.beginPath();
  ctx.arc(0, 0, 0.455, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#fff9ca";
  ctx.lineWidth = 0.044;
  ctx.beginPath();
  ctx.arc(0, 0, 0.366, 3.62, 4.25);
  ctx.stroke();
  ctx.restore();

  cloud(ctx, 0.92 * shift, horizon + 0.008, -0.94 * size, "#ffc182");
  cloud(ctx, -0.73 * shift, horizon + 0.019, 0.6 * size, "#ffe097");
  ctx.restore();
}

function arc(ctx, points, progress, width) {
  if (progress <= 0) return;
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let remaining = progress * lengths.reduce((a, b) => a + b, 0);
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 0; i < lengths.length; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    const k = Math.min(1, remaining / lengths[i]);
    ctx.lineTo(x + (nx - x) * k, y + (ny - y) * k);
    remaining -= lengths[i];
    if (remaining <= 0) break;
  }
  ctx.lineJoin = "bevel";
  ctx.strokeStyle = "#706aff";
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = "#b8faff";
  ctx.lineWidth = width * 0.46;
  ctx.stroke();
}

function lightning({ ctx, t, w, em, ruby, count, ink, glyph }) {
  const charge = smooth(0, 0.13, t) * (1 - smooth(0.64, 1, t));
  const hit = pulse(t, 0.2, 0.345, 0.56);
  ink({
    y: em * (-0.025 * pulse(t, 0, 0.16, 0.28) + 0.042 * hit),
    color: tint(172, 239, 255, charge),
    shadow: `0 0 ${0.29 * em}px rgba(98,138,255,${charge * 0.48})`,
  });
  for (let i = 0; i < count; i++) {
    const dx = count === 1 ? 0 : (2 * i) / (count - 1) - 1;
    const phase = t - 0.19 * Math.abs(dx);
    const kick = pulse(phase, 0.24, 0.335, 0.47);
    const release = pulse(phase, 0.34, 0.48, 0.68);
    glyph(i, {
      y: em * (0.046 * kick - 0.071 * release),
      rotate: 0.056 * dx * (kick - release),
      scaleY: 1 - 0.073 * kick + 0.042 * release,
    });
  }

  ctx.save();
  ctx.scale(em, em);
  ctx.globalAlpha *= charge;
  const edge = w / (2 * em);
  const floor = ruby ? -1.075 : -0.6;
  const size = ruby ? 0.62 : 1;
  const sway = 0.046 * Math.sin(13 * t);
  const open = smooth(0.21, 0.52, t);
  const reach = edge + 0.27;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    const y = floor - size * (dir === 1 ? 0.49 : 0.36);
    const elbow = y - size * (0.18 + sway * dir);
    const bend = 0.16 + reach * 0.52;
    const tip = reach - 0.075 * (1 - open);
    arc(
      ctx,
      [
        [0.09, y],
        [0.14 + 0.24 * reach, y + 0.087 * size],
        [bend, elbow],
        [bend - 0.05, y + 0.041 * size],
        [tip - 0.117, y + 0.004],
        [tip, floor + 0.014],
        [edge + 0.075, floor - 0.049],
      ],
      smooth(0.18, 0.47, t),
      0.091,
    );
    arc(
      ctx,
      [
        [bend, elbow],
        [bend + 0.075, elbow - 0.111 * size],
        [bend + 0.19, elbow - 0.084 * size],
        [bend + 0.36 + 1.4 * dir * sway, elbow - (0.25 - sway) * size],
      ],
      smooth(0.31, 0.54, t) * (1 - smooth(0.61, 0.8, t)),
      0.057,
    );
    const echo = smooth(0.36, 0.6, t);
    ctx.globalAlpha *= 1 - smooth(0.54, 0.83, t);
    arc(
      ctx,
      [
        [edge + 0.16, 0.39],
        [reach, 0.655],
        [reach * 0.68, 0.61],
        [reach * 0.75, 0.79 + dir * sway],
        [reach * 0.39, 0.63],
        [reach * 0.13, 0.72],
      ],
      echo,
      0.053,
    );
    ctx.restore();
  }

  const strike = smooth(0, 0.275, t) - smooth(0.68, 1, t);
  ctx.translate(0, floor - size * (0.04 + 0.27 * (1 - strike) - 0.073 * hit));
  ctx.scale(size * (0.58 + 0.42 * strike), size * (0.25 + 0.75 * strike));
  const blade = ctx.createLinearGradient(0, -0.97, 0, 0);
  blade.addColorStop(0, "#b5ffff");
  blade.addColorStop(0.47, "#76d6ff");
  blade.addColorStop(1, "#a294ff");
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(0.036, -0.97);
  ctx.lineTo(0.386, -0.97);
  ctx.lineTo(0.086, -0.566);
  ctx.lineTo(0.36, -0.607);
  ctx.lineTo(-0.25, 0);
  ctx.lineTo(-0.074, -0.413);
  ctx.lineTo(-0.35, -0.366);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#edffff";
  ctx.beginPath();
  ctx.moveTo(0.036, -0.97);
  ctx.lineTo(0.18, -0.97);
  ctx.lineTo(-0.18, -0.47);
  ctx.lineTo(-0.35, -0.366);
  ctx.fill();
  ctx.restore();
}

export default [
  {
    id: "sunrise",
    color: "#ffca60",
    duration: 2460,
    words: {
      es: [
        "sol",
        "amanecer",
        "amanece",
        "amaneció",
        "alba",
        "aurora",
        "rayo de sol",
        "rayos de sol",
      ],
      ca: [
        "sol",
        "alba",
        "albada",
        "aurora",
        "sortida de sol",
        "surt el sol",
        "raig de sol",
        "raigs de sol",
      ],
      en: ["sun", "sunrise", "sunlight", "sunshine", "dawn", "daybreak"],
      ja: [
        "太陽",
        "たいよう",
        "日の出",
        "ひので",
        "朝日",
        "あさひ",
        "夜明け",
        "よあけ",
        "朝焼け",
        "あさやけ",
        "日差し",
        "ひざし",
      ],
    },
    draw: sunrise,
  },
  {
    id: "lightning",
    color: "#86dcff",
    duration: 1660,
    words: {
      es: ["rayo", "relámpago", "rayos", "relámpagos"],
      ca: ["llamp", "llampec", "llamps", "llampecs", "llampega"],
      en: [
        "lightning",
        "thunderbolt",
        "thunderbolts",
        "lightning bolt",
        "lightning bolts",
      ],
      ja: [
        "雷",
        "かみなり",
        "稲妻",
        "いなずま",
        "いなづま",
        "稲光",
        "いなびかり",
      ],
    },
    draw: lightning,
  },
];

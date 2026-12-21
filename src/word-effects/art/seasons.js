const tau = Math.PI * 2;

function ease(a, b, t) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

function wave(t, peak, halfWidth) {
  return 1 - ease(0, halfWidth, Math.abs(t - peak));
}

function tint(ink, amount, red, green, blue) {
  const mix = (a, b) => Math.round(a + (b - a) * amount);
  ink({
    color: `rgb(${mix(219, red)},${mix(255, green)},${mix(119, blue)})`,
    shadow: `0 1px 9px rgba(${red},${green},${blue},${0.22 * amount})`,
  });
}

function petal(ctx, color) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.31, -0.16, -0.87, -0.93, -0.17, -1);
  ctx.quadraticCurveTo(-0.07, -1.01, 0, -0.84);
  ctx.quadraticCurveTo(0.13, -1.09, 0.31, -0.94);
  ctx.bezierCurveTo(0.73, -0.63, 0.24, -0.12, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -0.84);
  ctx.quadraticCurveTo(0.23, -1.19, 0.43, -0.76);
  ctx.quadraticCurveTo(0.26, -0.91, 0.04, -0.32);
  ctx.fillStyle = "#fff3e6aa";
  ctx.fill();
}

function drawBloom({ ctx, t, w, em, count, ink, glyph, accent }) {
  const show = ease(0, 0.13, t) * (1 - ease(0.82, 1, t));
  const rise = ease(0.02, 0.29, t);
  tint(ink, ease(0.06, 0.42, t) * (1 - ease(0.7, 1, t)), 255, 173, 201);
  for (let i = 0; i < count; i++) {
    const phase = t - (1 - (i + 1) / count) * 0.32;
    const lift = wave(phase, 0.35, 0.19) - 0.38 * wave(phase, 0.15, 0.11);
    glyph(i, {
      y: -em * 0.085 * lift,
      rotate: 0.052 * lift,
      scaleY: 1 + 0.065 * lift,
    });
  }

  ctx.save();
  ctx.scale(em, em);
  ctx.globalAlpha *= show;
  const edge = Math.min(0.65, w / (4 * em));
  const x = edge + 0.06 - 0.22 * (1 - rise);
  const y = 0.96 + 0.16 * (1 - rise) - 0.047 * wave(t, 0.39, 0.14);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(edge - 0.87 * rise, 0.61);
  ctx.bezierCurveTo(edge - 0.63 * rise, 1.15, x - 0.12, 1.07, x, y);
  ctx.strokeStyle = "#93be81";
  ctx.lineWidth = 0.038;
  ctx.stroke();
  ctx.save();
  ctx.translate(edge - 0.38, 0.95);
  ctx.rotate(-0.2 + 0.34 * rise);
  ctx.scale(rise, rise);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.11, 0.33, -0.61, 0.23);
  ctx.quadraticCurveTo(-0.37, -0.06, 0, 0);
  ctx.fillStyle = "#acda89";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.11, 0.33, -0.61, 0.23);
  ctx.fillStyle = "#699d77";
  ctx.fill();
  ctx.restore();

  const colors = ["#ffcad9", accent, "#ff91b6", "#ffb7d1", "#ffe0e6"];
  for (let i = 0; i < 5; i++) {
    const open = ease(0.12 + i * 0.032, 0.37 + i * 0.027, t);
    const drift =
      i === 4 ? ease(0.54, 1, t) : i === 3 ? ease(0.68, 1.08, t) : 0;
    const radius =
      (0.28 + 0.19 * open + 0.04 * wave(t, 0.44, 0.11)) * (1 - 0.29 * drift);
    const angle = ((i > 2 ? i - 5 : i) * tau) / 5;
    ctx.save();
    ctx.translate(
      x - Math.min(2 * edge + 0.22, 2.7) * drift,
      y + (i === 4 ? 0.17 : 0.36) * Math.sin(Math.PI * drift) + drift * 0.1,
    );
    ctx.rotate(angle * (0.095 + 0.905 * open) + 0.16 * open - 4.1 * drift);
    ctx.scale(
      radius * (0.48 + 0.52 * open) * (1 - 0.67 * Math.sin(tau * drift) ** 2),
      radius,
    );
    petal(ctx, colors[i]);
    ctx.restore();
  }

  ctx.translate(x, y);
  const center = ease(0.24, 0.45, t);
  ctx.scale(center, center);
  ctx.beginPath();
  ctx.arc(0, 0, 0.125, 0, tau);
  ctx.fillStyle = "#dd567d";
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.rotate(tau / 5);
    ctx.beginPath();
    ctx.arc(0, -0.106, 0.03, 0, tau);
    ctx.fillStyle = "#fff1bd";
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 0.061, 0, tau);
  ctx.fillStyle = "#ffd36c";
  ctx.fill();
  ctx.restore();
}

function maple(ctx, x, y, size, angle, turn, gold) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0.15);
  ctx.quadraticCurveTo(0, 0.46, -0.105, 0.65);
  ctx.lineWidth = 0.053;
  ctx.strokeStyle = gold ? "#ffcc81" : "#ee9650";
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(
      side * (0.78 + 0.22 * Math.cos(turn) + side * 0.34 * Math.sin(turn)),
      1,
    );
    ctx.beginPath();
    ctx.moveTo(0, -0.69);
    ctx.lineTo(0.17, -0.32);
    ctx.lineTo(0.125, -0.33);
    ctx.lineTo(0.16, -0.14);
    ctx.lineTo(0.44, -0.42);
    ctx.lineTo(0.385, -0.18);
    ctx.lineTo(0.46, -0.21);
    ctx.lineTo(0.33, 0.015);
    ctx.lineTo(0.64, -0.05);
    ctx.lineTo(0.48, 0.12);
    ctx.lineTo(0.54, 0.135);
    ctx.lineTo(0.26, 0.22);
    ctx.lineTo(0.385, 0.36);
    ctx.quadraticCurveTo(0.13, 0.34, 0, 0.23);
    ctx.closePath();
    ctx.fillStyle = gold
      ? side < 0
        ? "#ffe097"
        : "#ed9d36"
      : side < 0
        ? "#ff9851"
        : "#e75036";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0.225);
    ctx.lineTo(0.44, -0.42);
    ctx.lineTo(0.16, -0.14);
    ctx.lineTo(0, -0.69);
    ctx.fillStyle = gold ? "#ffbe53" : side < 0 ? "#ff723a" : "#ffb05b";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0.225);
    ctx.lineTo(0.48, 0.025);
    ctx.moveTo(0, 0.225);
    ctx.lineTo(0.31, -0.24);
    ctx.strokeStyle = "#ffe0a6ae";
    ctx.lineWidth = 0.024;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, 0.24);
  ctx.lineTo(0, -0.55);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = "#ffe1a2";
  ctx.stroke();
  ctx.restore();
}

function drawAutumn({ ctx, t, w, em, ruby, count, ink, glyph }) {
  const show = ease(0, 0.11, t) * (1 - ease(0.81, 1, t));
  const land = ease(0, 0.49, t);
  const bounce = wave(t, 0.59, 0.082);
  const sway = Math.sin(tau * land);
  const settle = ease(0.51, 0.85, t);
  const edge = w / (2 * em);
  tint(ink, ease(0.08, 0.5, t) * (1 - ease(0.75, 1, t)), 255, 193, 114);
  for (let i = 0; i < count; i++) {
    const phase = t - 0.23 * Math.abs((i + 0.5) / count - 0.73);
    const dip = wave(phase, 0.52, 0.075) - 0.48 * wave(phase, 0.62, 0.095);
    glyph(i, {
      y: em * 0.058 * dip,
      scaleY: 1 - 0.078 * dip,
      rotate: -0.054 * dip,
    });
  }

  ctx.save();
  ctx.scale(em, em);
  ctx.globalAlpha *= show;
  const fall = ease(0, 0.52, t);
  const glide = ease(0.32, 0.91, t);
  const spin = 2.8 * Math.PI * fall + 1.3 * glide;
  maple(
    ctx,
    -edge - 0.28 + 0.41 * (1 - ease(0, 0.16, t)) + (0.42 + 0.66 * edge) * glide,
    -1.21 + 2.08 * fall + 0.078 * Math.sin(glide * tau),
    0.415,
    spin,
    1.53 * spin,
    true,
  );

  const size = ruby ? 0.625 : 0.76;
  const angle =
    -0.29 - 0.72 * sway + 1.15 * (1 - land) + 0.54 * bounce - 0.32 * settle;
  const x = edge * (0.13 + 0.33 * land - 0.48 * sway) + 0.06 * settle;
  const y =
    (ruby ? -0.95 : -0.38) - size * 0.6 - (ruby ? 0.18 : 0.48) * (1 - land);
  maple(
    ctx,
    x,
    y + 0.067 * wave(t, 0.52, 0.062) - 0.09 * bounce + 0.05 * settle,
    size,
    angle,
    (1 - land) * tau + 0.35 * bounce - 0.38 * settle,
    false,
  );
  ctx.restore();
}

export default [
  {
    id: "bloom",
    color: "#ffadc9",
    duration: 2350,
    words: {
      es: [
        "flores",
        "flor",
        "florecer",
        "florece",
        "florecen",
        "floreció",
        "floreciendo",
        "pétalo",
        "pétalos",
        "cerezo",
      ],
      ca: [
        "flors",
        "flor",
        "florir",
        "floreix",
        "floreixen",
        "florint",
        "florit",
        "pètal",
        "pètals",
        "cirerer",
      ],
      en: [
        "flowers",
        "flower",
        "blossom",
        "blossoms",
        "blossoming",
        "bloom",
        "blooms",
        "bloomed",
        "blooming",
        "petal",
        "petals",
      ],
      ja: [
        "花",
        "はな",
        "桜",
        "さくら",
        "花びら",
        "はなびら",
        "咲く",
        "さく",
        "咲いて",
        "さいて",
        "咲いた",
        "さいた",
        "咲き誇る",
        "さきほこる",
      ],
    },
    draw: drawBloom,
  },
  {
    id: "autumn",
    color: "#ffc172",
    duration: 2450,
    words: {
      es: ["otoño", "otoños", "otoñal", "otoñales", "arce", "arces"],
      ca: ["tardor", "tardors", "tardorenc", "tardorenca", "auró", "aurons"],
      en: [
        "autumn",
        "autumns",
        "autumnal",
        "maple",
        "maples",
        "in the fall",
        "fall leaves",
      ],
      ja: [
        "秋",
        "あき",
        "紅葉",
        "もみじ",
        "こうよう",
        "落ち葉",
        "おちば",
        "秋風",
        "あきかぜ",
      ],
    },
    draw: drawAutumn,
  },
];

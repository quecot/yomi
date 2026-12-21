const tau = Math.PI * 2;

function ease(a, b, t) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

function tint(to, amount) {
  const base = [219, 255, 119];
  return (
    "rgb(" +
    base.map((c, i) => Math.round(c + (to[i] - c) * amount)).join(",") +
    ")"
  );
}

function tongue(c, x, y, width, height, sway, flip, accent) {
  c.save();
  c.translate(x, y);
  c.scale(width * flip, -height);
  c.beginPath();
  c.moveTo(-0.44, 0);
  c.bezierCurveTo(-0.88, 0.21, -0.2, 0.34, -0.52, 0.59);
  c.quadraticCurveTo(-0.23, 0.52, -0.17, 0.36);
  c.bezierCurveTo(-0.32, 0.69, 0.31 + sway, 0.79, 0.11 + sway, 1.04);
  c.bezierCurveTo(0.66 + sway, 0.82, 0.18, 0.58, 0.38, 0.43);
  c.quadraticCurveTo(0.51, 0.47, 0.57, 0.61);
  c.bezierCurveTo(0.65, 0.4, 0.45, 0.37, 0.56, 0.24);
  c.bezierCurveTo(0.71, -0.03, 0.05, -0.13, -0.44, 0);
  c.fillStyle = "#ff5339";
  c.fill();
  c.beginPath();
  c.moveTo(-0.34, 0.02);
  c.bezierCurveTo(-0.55, 0.23, -0.21, 0.23, -0.33, 0.4);
  c.quadraticCurveTo(-0.15, 0.36, -0.09, 0.21);
  c.bezierCurveTo(
    -0.1,
    0.53,
    0.26 + sway * 0.53,
    0.54,
    0.18 + sway * 0.75,
    0.8,
  );
  c.bezierCurveTo(0.4 + sway * 0.45, 0.57, 0.12, 0.39, 0.37, 0.28);
  c.bezierCurveTo(0.61, 0.03, 0.18, -0.11, -0.34, 0.02);
  c.fillStyle = accent;
  c.fill();
  c.beginPath();
  c.moveTo(-0.19, 0);
  c.bezierCurveTo(-0.26, 0.17, 0.11, 0.24, 0.04 + sway * 0.26, 0.45);
  c.bezierCurveTo(0.33, 0.23, 0.36, -0.11, -0.19, 0);
  c.fillStyle = "#ffed9c";
  c.fill();
  c.restore();
}

function fire({ ctx: c, t, em, w, ruby, count, ink, glyph, accent }) {
  const span = w / em;
  const lit = ease(0, 0.095, t) * (1 - ease(0.73, 1, t));
  const pulse = Math.sin(t * tau * 3.2);
  const kick = ease(0.025, 0.11, t) - ease(0.11, 0.26, t);
  const top = ruby ? -1.045 : -0.355;
  ink({
    color: tint([255, 208, 112], lit),
    scaleY: 1 - kick * 0.048 + lit * 0.014 * pulse,
    shadow: "0 0 " + em * 0.27 + "px rgba(255,92,27," + lit * 0.51 + ")",
  });
  for (let i = 0; i < count; i++) {
    const wave = t * tau * 3 - i * 1.15;
    glyph(i, {
      y: em * (0.03 * kick - 0.026 * lit * Math.sin(wave)),
      rotate: 0.018 * lit * Math.cos(wave),
    });
  }
  c.save();
  c.scale(em, em);
  c.globalAlpha *= lit;
  const n = ruby ? 3 : Math.max(3, Math.min(7, Math.round(span / 0.52)));
  const step = (span * 0.93) / n;
  const y = top + 0.03 * kick;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * step;
    const phase = tau * t * 3.45 + i * 2.27;
    const grow = ease(0.025 + i * 0.019, 0.18 + i * 0.019, t);
    const shrink = 1 - ease(0.72 + 0.022 * (i % 3), 0.98, t);
    const size = (0.16 + grow * 0.84) * (0.1 + shrink * 0.9);
    const high = i === Math.floor(n / 2) ? 1 : i % 2 ? 0.8 : 0.59;
    const height =
      (ruby ? 0.49 : 0.91) * high * size * (1 + 0.104 * Math.sin(phase));
    tongue(
      c,
      x,
      y + 0.016 * Math.sin(phase),
      Math.min(0.73, step * 1.11) * Math.sqrt(size),
      height,
      0.29 * Math.cos(phase * 0.82),
      i % 2 ? 1 : -1,
      accent,
    );
  }
  for (let i = 0; i < 6; i++) {
    const p = (t * 2.35 + 0.38 * i) % 1;
    const side = i % 2 ? 1 : -1;
    const x =
      side *
      (span * (0.25 + 0.11 * (i % 3)) + p * 0.22 + 0.06 * Math.sin(tau * p));
    const py = ruby ? -1.14 - p * 0.49 : y - 0.3 - p * 0.97;
    c.save();
    c.translate(x, py);
    c.rotate(side * (0.5 - 0.83 * p));
    c.beginPath();
    c.ellipse(
      0,
      0,
      0.032 * Math.sin(p * Math.PI),
      0.073 * Math.sin(p * Math.PI),
      0,
      0,
      tau,
    );
    c.fillStyle = i % 3 ? "#ffbc55" : "#ff6941";
    c.fill();
    c.restore();
  }
  c.restore();
}

function crystal(c, x, y, r, spin) {
  c.save();
  c.translate(x, y);
  c.rotate(spin);
  c.lineWidth = Math.min(0.043, r * 0.21);
  c.lineCap = "round";
  c.strokeStyle = "#defaff";
  c.beginPath();
  for (let arm = 0; arm < 6; arm++) {
    c.moveTo(0, 0);
    c.lineTo(0, -r);
    c.moveTo(-0.25 * r, -0.78 * r);
    c.lineTo(0, -0.55 * r);
    c.lineTo(0.25 * r, -0.78 * r);
    c.rotate(tau / 6);
  }
  c.stroke();
  c.restore();
}

function drift(c, x, y, width, height, roll, side, accent) {
  c.save();
  c.translate(x, y);
  c.rotate(roll);
  c.scale(side * width, height);
  c.beginPath();
  c.moveTo(-0.51, 0);
  c.bezierCurveTo(-0.48, -0.58, -0.3, -0.43, -0.24, -0.56);
  c.bezierCurveTo(-0.08, -1.12, 0.18, -0.94, 0.25, -0.58);
  c.bezierCurveTo(0.46, -0.63, 0.58, -0.15, 0.5, 0.17);
  c.bezierCurveTo(0.46, 0.44, 0.35, 0.44, 0.31, 0.18);
  c.bezierCurveTo(0.24, -0.07, 0.16, 0.18, 0.05, 0.13);
  c.bezierCurveTo(-0.24, -0.02, -0.5, 0.36, -0.51, 0);
  c.fillStyle = accent;
  c.fill();
  c.beginPath();
  c.moveTo(-0.51, 0);
  c.bezierCurveTo(-0.48, -0.58, -0.3, -0.43, -0.24, -0.56);
  c.bezierCurveTo(-0.08, -1.12, 0.18, -0.94, 0.25, -0.58);
  c.bezierCurveTo(0.46, -0.63, 0.55, -0.21, 0.5, -0.02);
  c.bezierCurveTo(0.45, 0.16, 0.38, 0.13, 0.33, 0.01);
  c.bezierCurveTo(0.24, -0.24, 0.17, 0.02, 0.04, -0.06);
  c.bezierCurveTo(-0.16, -0.21, -0.44, 0.11, -0.51, 0);
  c.fillStyle = "#f3fdff";
  c.fill();
  c.restore();
}

function snow({ ctx: c, t, em, w, ruby, room, count, ink, glyph, accent }) {
  const span = w / em;
  const cold = ease(0, 0.14, t) * (1 - ease(0.79, 1, t));
  const weight = ease(0.17, 0.54, t) - ease(0.63, 0.79, t);
  const spring = ease(0.71, 0.8, t) - ease(0.8, 0.96, t);
  const y = weight * 0.044 - spring * 0.031;
  ink({
    y: y * em,
    scaleY: 1 - weight * 0.026 + spring * 0.024,
    color: tint([189, 234, 255], cold),
    shadow: "0 0 " + 0.21 * em + "px rgba(114,194,255," + cold * 0.37 + ")",
  });
  for (let i = 0; i < count; i++) {
    const p = t * tau * 2.35 - 0.79 * i;
    glyph(i, {
      rotate: 0.019 * cold * Math.sin(p),
      y: em * 0.016 * cold * Math.cos(p),
    });
  }
  c.save();
  c.scale(em, em);
  c.globalAlpha *= cold;
  const roof = (ruby ? -1.055 : -0.342) + y;
  const spaceAt = (side) =>
    room ? (side < 0 ? room.left : room.right) / em : Infinity;
  const n = Math.max(2, Math.min(5, Math.round(span / 0.87)));
  const step = span / n;
  for (let i = 0; i < n; i++) {
    const edge = i === 0 || i === n - 1;
    const side = i < n / 2 ? -1 : 1;
    const start = 0.055 + 0.046 * ((i * 2) % 3);
    const pile = ease(start, 0.46 + start * 0.5, t);
    const slip = ease(0.56 + start, 0.83 + start, t);
    const fall = slip * slip * slip;
    const x = step * (i + 0.5 - n / 2);
    const height = (0.29 + 0.052 * (i % 2)) * pile;
    if (pile === 0 || slip === 1) continue;
    c.save();
    c.globalAlpha *= 1 - ease(0.76, 1, slip);
    if (edge) {
      const overhang = Math.min(0.3, Math.max(0, spaceAt(side) - 0.26));
      drift(
        c,
        x + side * (step * 0.5 + overhang) * slip,
        roof + fall * (ruby ? 1.79 : 1.24),
        (step + 0.15) * (0.41 + 0.59 * pile) * (1 - 0.78 * slip),
        height * (1 - 0.45 * slip),
        side * 1.9 * fall,
        side,
        accent,
      );
    } else {
      drift(
        c,
        x,
        roof,
        (step + 0.14) * (0.41 + 0.59 * pile) * (1 - slip),
        height * (1 - slip),
        0,
        side,
        accent,
      );
    }
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const p = (t * 1.04 + [0.07, 0.78, 0.48, 0.17][i]) % 1;
    const space = spaceAt(side);
    const r = Math.min(
      (i < 2 ? 0.197 : 0.131) * (ruby ? 0.81 : 1),
      space * 0.39,
    );
    if (r < 0.035) continue;
    const offset = Math.min(
      space - r - 0.035,
      0.31 + 0.084 * Math.sin(tau * p + i),
    );
    c.save();
    c.globalAlpha *=
      ease(0, 0.13, p) *
      (1 - ease(0.76, 1, p)) *
      (ruby ? 1 - 0.96 * ease(0.25, 0.37, p) * (1 - ease(0.75, 0.89, p)) : 1);
    crystal(
      c,
      side * (span / 2 + offset),
      -1.36 + 2.24 * p,
      r,
      side * (p * 2.21 + i),
    );
    c.restore();
  }
  for (let i = 0; i < 7; i++) {
    const p = (t * 2.46 + i * 0.43) % 1;
    const x = (i / 6 - 0.5) * span * 0.96 + Math.sin(p * 4 + i) * 0.081;
    const py = -1.52 + p * (1.52 + roof - 0.12);
    c.save();
    c.globalAlpha *= Math.sin(Math.PI * p) * (1 - ease(0.49, 0.67, t));
    c.beginPath();
    c.arc(x, py, 0.031 + 0.013 * (i % 2), 0, tau);
    c.fillStyle = "#eafaff";
    c.fill();
    c.restore();
  }
  c.restore();
}

export default [
  {
    id: "fire",
    color: "#ff9a38",
    duration: 2090,
    words: {
      es: [
        "fuego",
        "fuegos",
        "hoguera",
        "arde",
        "arder",
        "ardiendo",
        "la llama",
        "las llamas",
        "una llama",
        "en llamas",
        "quema",
      ],
      ca: [
        "foc",
        "focs",
        "flama",
        "flames",
        "foguera",
        "cremar",
        "cremant",
        "ardent",
        "cremen",
        "em crema",
      ],
      en: [
        "fire",
        "fires",
        "flame",
        "flames",
        "blaze",
        "burn",
        "burning",
        "bonfire",
        "burns",
      ],
      ja: [
        "炎",
        "ほのお",
        "火",
        "火炎",
        "かえん",
        "燃える",
        "もえる",
        "業火",
        "ごうか",
        "燃えて",
        "もえて",
        "焚き火",
        "たきび",
      ],
    },
    draw: fire,
  },
  {
    id: "snow",
    color: "#8ad6ff",
    duration: 2540,
    words: {
      es: [
        "nieve",
        "nieva",
        "nevar",
        "nevando",
        "nevada",
        "nevadas",
        "ventisca",
        "copos de nieve",
        "copo de nieve",
        "nevó",
      ],
      ca: [
        "neu",
        "neva",
        "nevar",
        "nevant",
        "nevada",
        "nevades",
        "borrufa",
        "flocs de neu",
        "floc de neu",
      ],
      en: [
        "snow",
        "snowing",
        "snowy",
        "snowfall",
        "snowflake",
        "snowflakes",
        "blizzard",
        "flurries",
        "snows",
      ],
      ja: [
        "雪",
        "ゆき",
        "吹雪",
        "ふぶき",
        "粉雪",
        "こなゆき",
        "初雪",
        "はつゆき",
        "雪が降る",
        "ゆきがふる",
      ],
    },
    draw: snow,
  },
];

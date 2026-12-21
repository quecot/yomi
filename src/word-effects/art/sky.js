const collection = [];
export default collection;

function register(effect) {
  collection.push(effect);
}

const turn = 2 * Math.PI;
const ease = (a, b, t) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const beat = (t, a, b, c) => ease(a, b, t) * (1 - ease(b, c, t));
const fade = (t, enter = 0.13, exit = 0.78) =>
  ease(0, enter, t) * (1 - ease(exit, 1, t));
const position = (i, count) => (count < 2 ? 0.5 : i / (count - 1));

function tint(rgb, amount) {
  const [r, g, b] = rgb;
  const mix = (a, b) => Math.round(a + (b - a) * amount);
  return `rgb(${mix(217, r)},${mix(254, g)},${mix(117, b)})`;
}

function trace(p, [start, ...segments]) {
  p.beginPath();
  p.moveTo(...start);
  for (const s of segments) {
    if (s.length === 2) p.lineTo(...s);
    else if (s.length === 4) p.quadraticCurveTo(...s);
    else p.bezierCurveTo(...s);
  }
}
function fill(p, paint, ...segments) {
  trace(p, segments);
  p.closePath();
  p.fillStyle = paint;
  p.fill();
}
function stroke(p, paint, width, ...segments) {
  trace(p, segments);
  p.strokeStyle = paint;
  p.lineWidth = width;
  p.stroke();
}
function oval(p, paint, x, y, rx, ry = rx, angle = 0) {
  p.fillStyle = paint;
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, turn);
  p.fill();
}
function shade(p, x, y, x2, y2, ...colors) {
  const gradient = p.createLinearGradient(x, y, x2, y2);
  colors.forEach((color, i) =>
    gradient.addColorStop(i / (colors.length - 1), color),
  );
  return gradient;
}
function scene(p, em, alpha) {
  p.save();
  p.scale(em, em);
  p.globalAlpha *= alpha;
  p.lineJoin = p.lineCap = "round";
}

register({
  id: "wind",
  color: "#7be4ce",
  duration: 2230,
  words: {
    es: [
      "viento",
      "brisa",
      "vendaval",
      "ráfaga de viento",
      "vientos",
      "brisas",
    ],
    ca: [
      "vent",
      "brisa",
      "mestral",
      "tramuntana",
      "vents",
      "brises",
      "ventada",
    ],
    en: ["wind", "breeze", "gust", "gale", "winds", "breezes", "gusts"],
    ja: [
      "風",
      "そよ風",
      "かぜ",
      "そよかぜ",
      "夜風",
      "よかぜ",
      "海風",
      "うみかぜ",
    ],
  },
  draw({ ctx: p, t, em, w, count, ink, glyph, ruby }) {
    const air = fade(t);
    const gust = beat(t, 0.035, 0.36, 0.86);
    const recoil = beat(t, 0.63, 0.79, 1);
    const lean = 0.15 * gust - 0.044 * recoil;
    ink({ x: em * 0.038 * gust, color: tint([153, 245, 218], air) });
    for (let i = 0; i < count; i++) {
      const phase = t - 0.24 * position(i, count);
      const sail = beat(phase, 0.05, 0.25, 0.58);
      const returnSwing = beat(phase, 0.38, 0.56, 0.75);
      glyph(i, {
        rotate: 0.107 * sail - 0.042 * returnSwing,
        y: -em * 0.045 * sail,
      });
    }

    scene(p, em, air);
    const span = Math.min(2.1, w / em / 2 + 0.31);
    const x = span * 0.21 + lean;
    const y = ruby ? -1.372 : -1.077;
    const s = ruby ? 0.65 : 1;
    p.save();
    p.translate(0, y);
    p.scale(1, s);
    const flow = span * ((t - 0.48) * 0.34);
    stroke(
      p,
      "#85dcca",
      0.055,
      [-span + flow, 0.023],
      [-0.79 * span + flow, -0.32, x - 0.79, 0.16, x - 0.45, -0.023],
      [x - 0.29, -0.15, x - 0.48, -0.32, x - 0.58, -0.18],
    );
    stroke(
      p,
      "#b9f6de",
      0.036,
      [-span * 0.79 + flow, 0.17],
      [-span * 0.62 + flow, 0.082, x - 0.8, 0.31, x - 0.56, 0.18],
    );
    if (span - x > 0.57) {
      stroke(
        p,
        "#6fb8ba",
        0.044,
        [x + 0.39, 0.18],
        [span - 0.21, 0.05, span - 0.18, 0.27, span + flow, 0.01],
      );
    }
    p.restore();

    p.translate(x, y);
    p.scale(s, s);
    stroke(p, "#cf9161", 0.074, [-lean, 0.535], [-lean * 0.78, 0.19, 0, 0]);
    p.rotate(0.15 + 1.77 * turn * (0.31 * t + 0.69 * ease(0.075, 0.86, t)));
    const blades = [
      ["#ffb052", "#e66742"],
      ["#77f0d4", "#229eaf"],
      ["#ff8075", "#c84b69"],
      ["#ffdc70", "#ed8a39"],
    ];
    for (const [paper, fold] of blades) {
      fill(
        p,
        paper,
        [0, 0],
        [-0.237, -0.106, -0.195, -0.425],
        [-0.036, -0.401, 0.176, -0.256],
        [0.162, -0.059, 0, 0],
      );
      fill(
        p,
        fold,
        [0, 0],
        [-0.195, -0.425],
        [-0.003, -0.286, 0.176, -0.256],
        [0.162, -0.059, 0, 0],
      );
      p.rotate(turn / 4);
    }
    oval(p, "#803e4d", 0, 0.01, 0.102);
    oval(p, "#ffed9b", 0, 0, 0.077);
    oval(p, "#fffdf1", -0.024, -0.024, 0.027);
    p.restore();
  },
});

function billow(p, size, stretch, x, y, front) {
  p.save();
  p.translate(x, y);
  p.scale(size * stretch, size);
  const wool = front
    ? shade(p, -0.21, -0.44, 0.05, 0.32, "#fffdf2", "#d3f2ff", "#89aff0")
    : shade(p, -0.23, -0.4, 0.07, 0.28, "#bcebf1", "#799ae0");
  fill(
    p,
    wool,
    [-0.66, 0.29],
    [-1, 0.29, -1.01, -0.12, -0.68, -0.12],
    [-0.68, -0.32, -0.5, -0.39, -0.35, -0.29],
    [-0.23, -0.67, 0.36, -0.6, 0.39, -0.2],
    [0.64, -0.3, 0.91, -0.16, 0.86, 0.11],
    [0.82, 0.37, 0.59, 0.31, 0.32, 0.3],
    [0.11, 0.4, -0.13, 0.34, -0.24, 0.29],
    [-0.43, 0.35, -0.57, 0.34, -0.66, 0.29],
  );
  if (front) {
    fill(
      p,
      "#ffffff",
      [-0.32, -0.18],
      [-0.22, -0.52, 0.16, -0.51, 0.26, -0.28],
      [0.09, -0.414, -0.17, -0.4, -0.32, -0.18],
    );
    fill(
      p,
      "#adcbf7",
      [-0.67, 0.205],
      [-0.46, 0.2, -0.41, 0.093],
      [-0.29, 0.198, -0.077, 0.219],
      [-0.27, 0.27, -0.53, 0.25, -0.67, 0.205],
    );
  }
  p.restore();
}

register({
  id: "cloud",
  color: "#c1e5ff",
  duration: 2550,
  words: {
    es: ["nubes", "nube", "nublado", "nublada", "nuboso", "nubarrones"],
    ca: ["núvols", "núvol", "ennuvolat", "ennuvolada", "ennuvolats", "nuvolós"],
    en: ["clouds", "cloud", "cloudy", "overcast"],
    ja: [
      "雲",
      "くも",
      "雨雲",
      "入道雲",
      "あまぐも",
      "にゅうどうぐも",
      "曇り",
      "くもり",
      "曇った",
      "くもった",
    ],
  },
  draw({ ctx: p, t, em, ruby, w, count, ink, glyph }) {
    const alpha = fade(t, 0.17, 0.74);
    const lift = beat(t, 0, 0.44, 0.98);
    ink({ y: -0.032 * em * lift, color: tint([210, 239, 255], alpha) });
    for (let i = 0; i < count; i++) {
      const swell =
        Math.sin(turn * (1.42 * t - 0.64 * position(i, count))) * alpha;
      glyph(i, {
        y: 0.041 * em * swell,
        rotate: 0.024 * swell,
        scaleY: 1 - 0.03 * swell,
      });
    }
    scene(p, em, alpha);
    const span = Math.min(2.2, w / em / 2 + 0.41);
    const drift = (ease(-0.2, 1.2, t) - 0.5) * span;
    const size = ruby ? 0.67 : 1;
    const top = ruby ? -1.318 : -0.976;
    const body = 0.71 + 0.24 * lift + 0.08 * beat(t, 0.14, 0.31, 0.54);
    const stretch = Math.min(1.18, span * 0.8) / size;
    billow(
      p,
      size * (0.46 + 0.23 * lift),
      stretch,
      0.49 * span - drift * 0.32,
      top + size * 0.06 * Math.cos(turn * t),
      false,
    );
    billow(
      p,
      size * body,
      stretch,
      drift - 0.143 * span,
      top - 0.018 * lift + 0.025 * Math.sin(turn * t),
      true,
    );
    p.restore();
  },
});

function gleam(p, x, y, r, color) {
  p.save();
  p.translate(x, y);
  p.scale(r * 0.74, r);
  fill(
    p,
    color,
    [0, -1],
    [0.14, -0.15, 1, 0],
    [0.14, 0.15, 0, 1],
    [-0.14, 0.15, -1, 0],
    [-0.14, -0.15, 0, -1],
  );
  p.restore();
}

register({
  id: "rainbow",
  color: "#ffa19d",
  duration: 2340,
  words: {
    es: ["arcoíris", "arco iris", "doble arcoíris"],
    ca: ["arc de Sant Martí", "arc iris", "arcs de Sant Martí"],
    en: ["rainbow", "rainbows", "double rainbow"],
    ja: ["虹", "にじ", "虹色", "にじいろ", "虹の橋", "にじのはし"],
  },
  draw({ ctx: p, t, em, w, count, glyph, ruby }) {
    const alpha = fade(t, 0.11, 0.83);
    const colors = ["#ff737b", "#ffb65e", "#ffe875", "#65e9bd", "#8a9bff"];
    const pigments = [
      [255, 157, 161],
      [255, 203, 119],
      [255, 242, 144],
      [128, 243, 208],
      [172, 183, 255],
    ];
    for (let i = 0; i < count; i++) {
      const u = position(i, count);
      const arrival = 0.029 + (0.32 * Math.acos(1 - 2 * u)) / Math.PI;
      const color =
        ease(arrival, arrival + 0.12, t) * (1 - ease(0.66 + 0.14 * u, 1, t));
      const bump = beat(t, arrival, arrival + 0.09, arrival + 0.24);
      const arch = 4 * u * (1 - u);
      glyph(i, {
        y: -em * (0.065 * bump + 0.042 * color * arch),
        rotate: 0.04 * color * (u - 0.5),
        color: tint(pigments[Math.round(4 * u)], color),
      });
    }

    scene(p, em, alpha);
    const size = ruby ? 0.63 : 1;
    const center = ruby ? -1.088 : -0.6;
    const span = Math.min(2.25, w / em / 2 + 0.15);
    p.translate(0, center);
    p.scale(1, size);
    for (let i = 0; i < colors.length; i++) {
      const start = ease(0.665 + i * 0.011, 0.98, t);
      const end = ease(0.008 + i * 0.022, 0.385 + i * 0.02, t);
      if (start >= end) continue;
      const rx = span * (1 - 0.088 * i);
      const ry = 0.89 - 0.102 * i + 0.028 * beat(t, 0.2, 0.43, 0.62);
      p.strokeStyle = colors[i];
      p.lineWidth = 0.102;
      p.beginPath();
      p.ellipse(0, 0, rx, ry, 0, Math.PI * (1 + start), Math.PI * (1 + end));
      p.stroke();
    }
    const shine = ease(0.02, 0.425, t);
    gleam(
      p,
      -span * Math.cos(Math.PI * shine),
      -0.902 * Math.sin(Math.PI * shine),
      0.157 + 0.088 * beat(t, 0.35, 0.47, 0.62),
      "#fffdea",
    );
    gleam(p, span - 0.05, -0.44, 0.134 * beat(t, 0.32, 0.51, 0.71), "#fff1b0");
    p.restore();
  },
});

function owlWing(p, side, spread) {
  p.save();
  p.scale(side, 1);
  p.translate(0.276, -0.01);
  p.rotate(0.89 - 1.09 * spread);
  p.scale(0.69 + 0.31 * spread, 0.92);
  fill(
    p,
    "#8976dc",
    [0, -0.113],
    [0.16, -0.18, 0.45, -0.08, 0.68, -0.315],
    [0.675, -0.15, 0.589, -0.037, 0.49, 0.01],
    [0.53, 0.025, 0.568, 0.02],
    [0.51, 0.136, 0.34, 0.151],
    [0.37, 0.175, 0.418, 0.17],
    [0.246, 0.315, 0.03, 0.241, 0, 0.11],
  );
  fill(
    p,
    "#c5baff",
    [0, -0.113],
    [0.16, -0.18, 0.45, -0.08, 0.68, -0.315],
    [0.6, -0.122, 0.45, -0.006, 0.26, -0.034],
    [0.13, -0.008, 0.055, 0.063],
  );
  p.restore();
}

register({
  id: "night",
  color: "#c9b8ff",
  duration: 2580,
  words: {
    es: ["noche", "noches", "medianoche", "anochecer", "nocturno", "nocturna"],
    ca: ["nit", "nits", "mitjanit", "nocturn", "nocturna"],
    en: ["night", "nights", "midnight", "nighttime"],
    ja: [
      "夜",
      "よる",
      "真夜中",
      "夜道",
      "まよなか",
      "よみち",
      "夜中",
      "よなか",
    ],
  },
  draw({ ctx: p, t, ruby, em, w, count, ink, glyph }) {
    const alpha = fade(t, 0.125, 0.83);
    const weight = ease(0.132, 0.408, t) - ease(0.686, 0.944, t);
    const land = beat(t, 0.275, 0.379, 0.56);
    const spring = beat(t, 0.62, 0.714, 0.853);
    const closure = beat(t, 0.27, 0.588, 0.855);
    const spread =
      0.95 -
      0.92 * closure +
      0.17 * Math.sin(turn * (3.35 * t - 0.09)) * (1 - closure);
    ink({
      color: tint([207, 191, 255], alpha),
      y: em * (0.028 * weight + 0.03 * land),
    });
    for (let i = 0; i < count; i++) {
      const distance = Math.abs(position(i, count) - 0.5) * 2;
      const wobble = beat(t - 0.102 * distance, 0.244, 0.37, 0.544);
      glyph(i, {
        y: em * (0.052 * wobble - 0.033 * spring) * (1 - 0.48 * distance),
        scaleY: 1 - 0.05 * wobble,
      });
    }

    scene(p, em, alpha);
    const scale = (ruby ? 0.64 : 1) * (0.81 + 0.19 * weight);
    const floor =
      (ruby ? -1.021 : -0.525) -
      (1 - weight) * 0.308 +
      0.036 * land -
      0.038 * spring;
    const x =
      Math.min(0.83, (w / em) * 0.35) *
      (ease(0.686, 1, t) - 1 + ease(0, 0.375, t));
    p.translate(x, floor);
    p.scale(scale, scale);
    p.translate(0, -0.464);
    p.save();
    p.translate(1.03 + 0.32 * spread, 0.11 - 0.32 * weight);
    p.rotate(-0.22 * weight);
    fill(
      p,
      "#ffe38b",
      [0.07, -0.331],
      [-0.456, -0.385, -0.478, 0.326, 0.017, 0.33],
      [0.196, 0.326, 0.292, 0.211, 0.323, 0.126],
      [-0.001, 0.219, -0.169, -0.141, 0.07, -0.331],
    );
    p.restore();
    gleam(
      p,
      -0.92 - 0.14 * spread,
      -0.247,
      0.134 + 0.047 * Math.cos(17 * t),
      "#fff6c3",
    );
    gleam(p, -1.19, 0.16, 0.086 + 0.029 * Math.sin(17 * t), "#d8e7ff");
    owlWing(p, -1, spread);
    owlWing(p, 1, spread);
    for (const side of [-1, 1]) {
      oval(p, "#ffba5a", side * 0.145, 0.429, 0.099, 0.052);
      oval(p, "#ffe182", side * 0.118, 0.421, 0.032, 0.045);
    }
    p.translate(0, 0.059 * (land + spring));
    p.scale(1 + 0.056 * land, 1 - 0.135 * (land + spring));
    oval(p, "#6a56ba", 0, 0.055, 0.396, 0.38);
    oval(p, "#b19bf2", 0, 0.115, 0.281, 0.268);
    fill(
      p,
      "#f2dcff",
      [-0.117, 0.222],
      [0, 0.27, 0.117, 0.222],
      [0, 0.394, -0.117, 0.222],
    );
    p.rotate(0.17 * beat(t, 0.426, 0.6, 0.79) - 0.092 * (1 - weight));
    fill(
      p,
      "#8a70df",
      [-0.433, -0.495],
      [-0.197, -0.368],
      [-0.059, -0.403, 0.059, -0.403, 0.197, -0.368],
      [0.433, -0.495],
      [0.4, -0.276],
      [0.575, 0.273, -0.575, 0.273, -0.4, -0.276],
    );
    for (const side of [-1, 1]) {
      const xEye = side * 0.166;
      const blink = side === 1 ? beat(t, 0.515, 0.585, 0.662) : 0;
      oval(p, "#f4e0ff", xEye, -0.11, 0.203, 0.212);
      oval(p, "#ffcb6b", xEye, -0.103, 0.14, 0.143 * (1 - blink) + 0.012);
      oval(
        p,
        "#252449",
        xEye - 0.012,
        -0.1,
        0.097,
        0.095 * (1 - blink) + 0.013,
      );
      oval(
        p,
        "#fffded",
        xEye - 0.047,
        -0.1 - 0.041 * (1 - blink),
        0.035 * (1 - blink),
      );
    }
    fill(p, "#ffa846", [-0.068, 0.021], [0, -0.026, 0.068, 0.021], [0, 0.135]);
    p.restore();
  },
});

function balloon(p, swing) {
  p.save();
  p.translate(0, 0.218);
  p.rotate(swing);
  for (const side of [-1, 1]) {
    stroke(p, "#ffeab2", 0.031, [side * 0.135, -0.067], [side * 0.083, 0.147]);
  }
  fill(
    p,
    "#cd733a",
    [-0.115, 0.125],
    [0.115, 0.125],
    [0.084, 0.254],
    [0, 0.28, -0.084, 0.254],
  );
  stroke(p, "#ffcf72", 0.052, [-0.115, 0.129], [0.115, 0.129]);
  p.restore();

  const silk = shade(
    p,
    -0.19,
    -0.49,
    0.248,
    0.218,
    "#ffc261",
    "#ff7160",
    "#cf4360",
  );
  fill(
    p,
    silk,
    [0, -0.577],
    [-0.404, -0.577, -0.513, -0.201, -0.307, 0.017],
    [-0.213, 0.116, -0.123, 0.227],
    [0.123, 0.227],
    [0.213, 0.116, 0.307, 0.017],
    [0.513, -0.201, 0.404, -0.577, 0, -0.577],
  );
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    fill(
      p,
      side < 0 ? "#fff4bb" : "#ffda85",
      [0, -0.577],
      [0.266, -0.577, 0.327, -0.199, 0.18, 0.031],
      [0.09, 0.197, 0.074, 0.223],
      [0.033, 0.223],
      [0.117, -0.122, 0.124, -0.539, 0, -0.577],
    );
    p.restore();
  }
  fill(
    p,
    "#4dbfbb",
    [-0.241, 0.083],
    [-0.162, 0.137, -0.121, 0.078],
    [0, 0.171, 0.121, 0.078],
    [0.162, 0.137, 0.241, 0.083],
    [0.115, 0.229],
    [-0.115, 0.229],
  );
  stroke(p, "#75455a", 0.05, [-0.102, 0.225], [0.102, 0.225]);
  stroke(
    p,
    "#fff6cc",
    0.046,
    [-0.318, -0.245],
    [-0.314, -0.326, -0.266, -0.384],
  );
}

register({
  id: "sky",
  color: "#ff9466",
  duration: 2590,
  words: {
    es: ["cielo", "cielos", "firmamento", "cielo azul"],
    ca: ["cel", "cels", "firmament", "cel blau"],
    en: ["sky", "skies", "heavens", "blue sky", "blue skies"],
    ja: [
      "空",
      "そら",
      "青空",
      "大空",
      "あおぞら",
      "おおぞら",
      "夜空",
      "よぞら",
      "夕空",
      "ゆうぞら",
    ],
  },
  draw({ ctx: p, t, em, w, ruby, count, ink, glyph }) {
    const alpha = fade(t, 0.165, 0.804);
    const float = ease(0.065, 0.47, t) - ease(0.695, 1, t);
    const lift = 0.036 * beat(t, 0, 0.134, 0.28) - 0.064 * float;
    const travel = ease(-0.16, 1.155, t) - 0.5;
    const roll = Math.sin(turn * (t - 0.225));
    ink({
      y: em * lift,
      rotate: -0.018 * roll * alpha,
      color: tint([151, 228, 255], alpha),
    });
    for (let i = 0; i < count; i++) {
      const u = position(i, count) - 0.5;
      const pull = Math.max(0, 1 - Math.abs(u - travel) * 2.3);
      glyph(i, {
        y: -0.029 * em * pull * float,
        scaleY: 1 + 0.05 * pull * float,
      });
    }

    scene(p, em, alpha);
    const reach = Math.min(2.6, w / em);
    const x = travel * reach;
    const size = 0.64 + 0.285 * float + 0.054 * beat(t, 0.26, 0.42, 0.58);
    const y = ruby ? 1.45 - float * 0.374 : -0.85 - 0.236 * float;
    const tilt = 0.11 * roll - 0.106 * float;
    const span = Math.min(1.48, 0.53 + (w / em) * 0.26);
    p.save();
    p.translate(0, ruby ? 1.055 : -1.052);
    p.scale(span + 0.12, ruby ? 0.76 : 1);
    p.globalAlpha *= 0.97 * float;
    const sky = shade(p, 0, -0.53, 0, 0.4, "#3473d4", "#64bfee", "#b2ecf1");
    fill(
      p,
      sky,
      [-1, 0.19],
      [-0.94, -0.686, 0.72, -0.946, 1, 0.093],
      [0.87, 0.465, -0.81, 0.486, -1, 0.19],
    );
    p.restore();
    for (const side of [-1, 1]) {
      const cx = side * span - travel * 0.49;
      const cy = ruby ? 1.09 + side * 0.18 : -1.07 + side * 0.19;
      p.save();
      p.translate(cx, cy);
      p.scale(side, 1);
      p.globalAlpha *= 0.8 * float;
      fill(
        p,
        "#d9f8ff",
        [-0.36, 0.07],
        [-0.34, -0.035, -0.22, -0.03],
        [-0.16, -0.21, 0.09, -0.2, 0.125, -0.065],
        [0.29, -0.09, 0.36, 0.063],
        [0.21, 0.127, -0.11, 0.115, -0.36, 0.07],
      );
      stroke(
        p,
        "#e3ffff",
        0.055,
        [-0.18, -0.067],
        [-0.03, -0.234, 0.093, -0.071],
      );
      p.restore();
    }
    p.translate(x, y + 0.037 * Math.sin(turn * (1.56 * t + 0.212)));
    p.rotate(tilt);
    p.scale(size * 1.09, size);
    balloon(p, 0.247 * Math.sin(turn * (1.65 * t - 0.085)) - tilt);
    p.restore();
  },
});

register({
  id: "comet",
  color: "#77e7ff",
  duration: 1980,
  words: {
    es: ["cometa", "cometas", "meteoro", "meteoros"],
    ca: ["cometa", "meteor", "meteors", "els cometes"],
    en: ["comet", "comets", "meteor", "meteors"],
    ja: ["彗星", "流星", "りゅうせい", "流星群", "りゅうせいぐん"],
  },
  draw({ ctx: p, t, em, w, ruby, count, glyph, ink }) {
    const life = fade(t, 0.143, 0.72);
    const span = Math.min(2.72, w / em / 2 + 0.313);
    const fly = ease(-0.148, 0.955, t);
    const head = (2 * fly - 1) * span;
    const size = ruby ? 0.68 : 1;
    ink({ color: tint([149, 225, 255], life * 0.84) });
    for (let i = 0; i < count; i++) {
      const u = position(i, count);
      const phase = (head - ((u - 0.5) * w) / em) / span;
      const pass = beat(phase, -0.32, 0.075, 0.66) * life;
      const wake = beat(phase, 0.15, 0.55, 1.12) * life;
      glyph(i, {
        y: em * (0.066 * pass - 0.05 * wake),
        rotate: -0.071 * pass + 0.028 * wake,
        color: tint([210 + 42 * pass, 241 + 13 * pass, 255], life),
        shadow: `0 0 ${0.32 * em}px rgba(76,205,255,${pass * 0.65})`,
      });
    }

    scene(p, em, life);
    const offset = ruby ? -1.049 : -0.539;
    p.translate(head, offset);
    p.scale(1, size);
    const y = -0.95 + 0.59 * Math.sin(fly * Math.PI * 0.805);
    const tail =
      Math.min(2.04 * span * fly + 0.137, 2.73) * (1 - 0.51 * ease(0.57, 1, t));
    const hue = shade(p, -tail, 0, 0, 0, "#b886ff00", "#a987f4", "#ffe2f8");
    fill(
      p,
      hue,
      [-tail, -1.035],
      [-tail * 0.52, -1.028, -tail * 0.194, y - 0.354, 0, y - 0.134],
      [0.116, y + 0.103, -0.028, y + 0.158],
      [-tail * 0.342, y + 0.035, -tail * 0.496, -0.723, -tail, -1.035],
    );
    const mist = shade(p, -tail, 0, 0, 0, "#69daff00", "#4cd7ea", "#acfffa");
    fill(
      p,
      mist,
      [-tail * 1.01, -0.804],
      [-tail * 0.47, -0.712, -tail * 0.35, y - 0.151, 0, y - 0.091],
      [0.062, y + 0.219, -0.067, y + 0.167],
      [-tail * 0.436, y + 0.097, -tail * 0.612, -0.645, -tail * 1.01, -0.804],
    );
    const peach = shade(
      p,
      -tail * 0.73,
      0,
      0,
      0,
      "#ff926400",
      "#ffa970",
      "#ffebb1",
    );
    fill(
      p,
      peach,
      [-tail * 0.773, -0.492],
      [-tail * 0.29, y + 0.034, -0.218, y + 0.003, 0, y + 0.005],
      [0, y + 0.175],
      [-tail * 0.417, y + 0.138, -tail * 0.773, -0.492],
    );
    p.translate(0, y);
    p.scale(size, 1);
    const halo = p.createRadialGradient(0, 0, 0.09, 0, 0, 0.384);
    halo.addColorStop(0, "#c9ffffae");
    halo.addColorStop(1, "#6edffd00");
    oval(p, halo, 0, 0, 0.384);
    oval(p, "#8ae7ff", 0, 0, 0.204);
    oval(p, "#fffce8", 0.022, -0.025, 0.144);
    gleam(
      p,
      0.114,
      -0.098,
      0.136 + 0.102 * beat(t, 0.275, 0.493, 0.68),
      "#ffffff",
    );
    p.restore();
  },
});

function orbit(p, far, tilt, depth, phase) {
  p.save();
  p.rotate(tilt);
  const start = far ? Math.PI : 0;
  const band = shade(p, -0.9, 0, 0.9, 0, "#f18d71", "#fff1b2", "#ffbb71");
  p.globalAlpha *= far ? 0.63 : 1;
  for (const [radius, width] of [
    [0.811, 0.082],
    [0.966, 0.026],
  ]) {
    p.beginPath();
    p.ellipse(0, 0, radius, radius * depth, 0, start, start + Math.PI);
    p.lineWidth = width;
    p.strokeStyle = band;
    p.stroke();
  }
  if (Math.sin(phase) < 0 === far) {
    const x = 0.965 * Math.cos(phase);
    const y = depth * 0.965 * Math.sin(phase);
    oval(p, "#f6896a", x, y, 0.106);
    oval(p, "#ffdc8d", x - 0.023, y - 0.023, 0.081);
  }
  p.restore();
}

register({
  id: "planet",
  color: "#bcacff",
  duration: 2520,
  words: {
    es: ["planeta", "planetas", "universo", "cosmos", "saturno"],
    ca: ["planeta", "planetes", "univers", "cosmos", "saturn"],
    en: ["planet", "planets", "universe", "cosmos", "saturn"],
    ja: ["惑星", "わくせい", "宇宙", "うちゅう", "土星", "どせい"],
  },
  draw({ ctx: p, t, em, w, ruby, count, ink, glyph }) {
    const alpha = fade(t, 0.139, 0.78);
    const orbitPhase = turn * (1.21 * t - 0.497);
    const tilt = -0.269 + 0.114 * Math.sin(turn * t + 0.38);
    const depth = 0.173 + 0.084 * beat(t, 0.16, 0.582, 0.86);
    const arrival = ease(0, 0.28, t) - ease(0.76, 1, t);
    const scale =
      (ruby ? 0.67 : 1) *
      (0.58 + 0.42 * arrival + 0.067 * beat(t, 0.131, 0.26, 0.364));
    ink({ color: tint([202, 191, 255], alpha) });
    for (let i = 0; i < count; i++) {
      const wave = orbitPhase - position(i, count) * 3.18;
      glyph(i, {
        y: 0.056 * em * alpha * Math.sin(wave),
        rotate: 0.047 * alpha * Math.cos(wave),
        scale: 1 + 0.042 * alpha * Math.cos(wave),
      });
    }

    scene(p, em, alpha);
    const x = Math.min((w / em) * 0.089, 0.32) * Math.sin(turn * (t - 0.53));
    p.translate(
      x,
      (ruby ? -1.382 : -1.061) + 0.032 * Math.cos(turn * (t - 0.095)),
    );
    p.scale(scale, scale);
    orbit(p, true, tilt, depth, orbitPhase);
    p.save();
    p.rotate(tilt + 0.047);
    const sphere = shade(
      p,
      -0.121,
      -0.444,
      0.14,
      0.422,
      "#b0f6ef",
      "#8c9fed",
      "#784daf",
    );
    oval(p, sphere, 0, 0, 0.422);
    p.clip();
    fill(
      p,
      "#a0cbf7",
      [-0.46, -0.338],
      [-0.251, -0.16, 0.253, -0.16, 0.465, -0.338],
      [0.465, -0.235],
      [0.22, -0.037, -0.224, -0.037, -0.46, -0.235],
    );
    fill(
      p,
      "#7c73d9",
      [-0.461, -0.116],
      [-0.16, 0.049, 0.14, 0.049, 0.471, -0.116],
      [0.471, 0.044],
      [0.217, 0.193, -0.19, 0.193, -0.461, 0.044],
    );
    stroke(p, "#cac0f4", 0.037, [-0.45, 0.002], [0, 0.223, 0.45, 0.002]);
    const drift = (t - 0.5) * 0.99;
    oval(p, "#6255b8", drift + 0.089, 0.051, 0.108, 0.045);
    oval(p, "#b4ebf7", drift - 0.195, -0.175, 0.085, 0.029);
    fill(
      p,
      "#34297354",
      [0.106, -0.469],
      [0.427, -0.169, 0.256, 0.305, -0.315, 0.37],
      [0.46, 0.782, 0.741, -0.323, 0.106, -0.469],
    );
    p.restore();
    orbit(p, false, tilt, depth, orbitPhase);
    p.restore();
  },
});

register({
  id: "light",
  color: "#ffda79",
  duration: 2420,
  words: {
    es: [
      "luz",
      "luces",
      "resplandor",
      "claridad",
      "destello",
      "rayo de luz",
      "rayos de luz",
    ],
    ca: [
      "llum",
      "llums",
      "claror",
      "resplendor",
      "feix de llum",
      "raig de llum",
    ],
    en: ["light", "lights", "glow", "shine", "beam of light", "rays of light"],
    ja: ["光", "ひかり", "明かり", "あかり", "灯り", "木漏れ日", "こもれび"],
  },
  draw({ ctx: p, t, em, w, ruby, count, glyph, ink }) {
    const alpha = fade(t, 0.119, 0.841);
    const on = ease(0.1, 0.287, t) * (1 - ease(0.746, 0.941, t));
    const drop = ease(0, 0.22, t) - ease(0.778, 1, t);
    const pendulum = Math.sin(turn * (1.51 * t - 0.185)) * Math.exp(-1.62 * t);
    const angle = 0.541 * pendulum;
    const span = Math.min(2.45, w / em / 2 + 0.185);
    const pivot = (ruby ? -1.718 : -1.585) - 0.38 * (1 - drop);
    const size = ruby ? 0.63 : 1;
    const projection = pivot * Math.tan(angle);
    const beam = span * 0.96 + 0.21;
    ink({ y: -0.034 * em * on, color: tint([254, 197, 81], on) });
    for (let i = 0; i < count; i++) {
      const dx = (((position(i, count) - 0.5) * w) / em - projection) / beam;
      const bright = on * Math.exp(-1.86 * dx * dx);
      glyph(i, {
        y: -0.032 * em * bright,
        scale: 1 + 0.039 * bright,
        color: tint([255, 196 + 47 * bright, 93 + 84 * bright], on),
        shadow: `0 0 ${em * 0.37}px rgba(255,173,57,${0.68 * bright})`,
      });
    }

    scene(p, em, alpha);
    p.translate(0, pivot);
    p.rotate(angle);
    const bulbY = size * 0.777;
    const floor = -pivot + 0.488;
    p.save();
    p.globalAlpha *= on;
    const cone = shade(
      p,
      0,
      bulbY,
      0,
      floor,
      "#ffe28d72",
      "#ffc05a20",
      "#ffb44200",
    );
    fill(
      p,
      cone,
      [-0.342 * size, bulbY],
      [-beam, floor],
      [beam, floor],
      [0.342 * size, bulbY],
    );
    const haze = p.createRadialGradient(0, bulbY, 0, 0, bulbY, 0.592 * size);
    haze.addColorStop(0, "#ffdd78af");
    haze.addColorStop(1, "#ffc05900");
    oval(p, haze, 0, bulbY, 0.592 * size);
    p.restore();

    p.scale(size, size);
    stroke(p, "#87b5b6", 0.043, [0, 0], [0, 0.393]);
    oval(p, "#eba95a", 0, 0.327, 0.097, 0.101);
    const enamel = shade(
      p,
      -0.311,
      0.489,
      0.296,
      0.707,
      "#85ecd0",
      "#41b9ac",
      "#178d93",
    );
    fill(
      p,
      enamel,
      [-0.433, 0.746],
      [-0.273, 0.663, -0.37, 0.37, -0.079, 0.337],
      [0.079, 0.337],
      [0.37, 0.37, 0.273, 0.663, 0.433, 0.746],
    );
    stroke(p, "#c3ffed", 0.04, [-0.239, 0.595], [-0.22, 0.468, -0.134, 0.434]);
    oval(p, "#ffd282", 0, 0.749, 0.439, 0.081);
    oval(p, "#a85e34", 0, 0.757, 0.352, 0.046);
    oval(p, tint([255, 253, 195], on), 0, 0.769, 0.134, 0.127);
    p.restore();
  },
});

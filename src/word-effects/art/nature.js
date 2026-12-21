const effects = [];
export default effects;

function scene(id, color, duration, draw, words) {
  effects.push({ id, color, duration, draw, words });
}

const tau = Math.PI * 2;
const mix = (a, b, u) => a + (b - a) * u;

function ease(t, start, end) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

function peak(t, center, radius) {
  return 1 - ease(Math.abs(t - center), 0, radius);
}

function stage({ ctx, t, em, w, accent, ink }, strength, motion = {}) {
  const alpha = ease(t, 0, 0.115) * (1 - ease(t, 0.84, 1));
  const rgb = [217, 254, 117].map((base, index) =>
    Math.round(
      mix(
        base,
        parseInt(accent.slice(1 + index * 2, 3 + index * 2), 16),
        strength * alpha,
      ),
    ),
  );
  ink({ color: "rgb(" + rgb.join(",") + ")", ...motion });
  ctx.scale(em, em);
  ctx.globalAlpha *= alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  return w / (2 * em);
}

function pose(ctx, x, y, angle = 0, sx = 1, sy = sx) {
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.scale(sx, sy);
}

function oval(ctx, color, x, y, rx, ry = rx, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}

function path(ctx, start, segments) {
  ctx.beginPath();
  ctx.moveTo(...start);
  for (const segment of segments) {
    if (segment.length === 2) ctx.lineTo(...segment);
    else if (segment.length === 4) ctx.quadraticCurveTo(...segment);
    else ctx.bezierCurveTo(...segment);
  }
}

function shape(ctx, color, start, ...segments) {
  path(ctx, start, segments);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function line(ctx, color, width, start, ...segments) {
  path(ctx, start, segments);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function cloud(ctx, x, y, size) {
  pose(ctx, x, y, 0, size);
  shape(
    ctx,
    "#ffedda",
    [-0.59, 0],
    [-0.61, -0.09, -0.4, -0.09],
    [-0.33, -0.21, -0.17, -0.15],
    [-0.06, -0.34, 0.13, -0.26, 0.16, -0.13],
    [0.27, -0.16, 0.34, -0.08],
    [0.57, -0.09, 0.6, 0],
  );
  line(ctx, "#f0c1b8", 0.047, [-0.37, 0.062], [0.24, 0.062]);
  ctx.restore();
}

function mountain(args) {
  const { ctx, t, em, ruby, count, glyph } = args;
  const rise = ease(t, 0.03, 0.39);
  const release = ease(t, 0.78, 1);
  const edge = stage(args, rise * (1 - release));
  const ridge = Math.min(1.22, edge + 0.32);
  const below = ruby || count === 1;
  const base = below ? 1.45 : -0.5;
  const spread = ease(t, 0.09, 0.76);
  for (let i = 0; i < count; i++) {
    const distance = Math.abs((2 * i + 1) / count - 1);
    const push =
      peak(t, 0.32 + 0.14 * distance, 0.18) - 0.34 * peak(t, 0.095, 0.09);
    glyph(i, {
      y: em * 0.044 * push * (below ? -1 : 1),
      scaleY: 1 - 0.083 * push,
    });
  }

  pose(ctx, 0, base);
  const sun = ease(t, 0.18, 0.55);
  oval(ctx, "#ff8d79", ridge * 0.4, -0.3 - 0.37 * sun, 0.225 * sun);
  cloud(ctx, ridge * (0.1 + 0.7 * spread), -0.32 - 0.09 * spread, 0.53);
  pose(
    ctx,
    0,
    0,
    0,
    ridge,
    (0.22 + 0.7 * rise + 0.043 * peak(t, 0.37, 0.13)) * (1 - 0.41 * release),
  );
  shape(
    ctx,
    "#759de9",
    [-1, 0],
    [-0.46, -0.31, -0.25, -0.79, -0.127, -0.96],
    [0.11, -0.96],
    [0.39, -0.46, 0.57, -0.24, 1, 0],
  );
  shape(
    ctx,
    "#464da3",
    [-1, 0],
    [-0.46, -0.31, -0.25, -0.79, -0.127, -0.96],
    [0.066, -0.96],
    [-0.23, 0],
  );
  shape(ctx, "#5873c1", [-0.57, 0], [-0.14, -0.75], [-0.31, 0]);
  shape(ctx, "#9ccaff", [0.17, -0.67], [0.47, -0.14], [0.76, 0], [0.43, 0]);
  shape(
    ctx,
    "#f9f6e9",
    [-0.42, -0.49],
    [-0.29, -0.67, -0.17, -0.96, -0.127, -0.96],
    [0.11, -0.96],
    [0.24, -0.75, 0.4, -0.51],
    [0.23, -0.62],
    [0.27, -0.41],
    [0.067, -0.68],
    [-0.087, -0.4],
    [-0.083, -0.65],
    [-0.28, -0.48],
    [-0.24, -0.63],
  );
  shape(
    ctx,
    "#c6dafa",
    [-0.42, -0.49],
    [-0.16, -0.96],
    [0.06, -0.96],
    [-0.087, -0.4],
    [-0.083, -0.65],
    [-0.28, -0.48],
    [-0.24, -0.63],
  );
  ctx.restore();
  cloud(ctx, ridge * (-0.1 - 0.73 * spread), -0.14 + 0.07 * spread, 0.65);
  ctx.restore();
}

scene("mountain", "#a5cbff", 2470, mountain, {
  es: [
    "montaña",
    "montañas",
    "cumbre",
    "cumbres",
    "cima",
    "cimas",
    "cordillera",
  ],
  ca: ["muntanya", "muntanyes", "cim", "cims", "serralada", "la serra"],
  en: ["mountain", "mountains", "summit", "summits", "peak", "peaks"],
  ja: [
    "山",
    "やま",
    "富士山",
    "峰",
    "ふじさん",
    "みね",
    "山々",
    "山頂",
    "さんちょう",
  ],
});
function fir(ctx, x, y, size, sway, phase, palette) {
  if (phase < 0) return;
  const stretch =
    0.15 + 0.85 * ease(phase, 0, 0.24) + 0.1 * peak(phase, 0.215, 0.085);
  pose(ctx, x, y, sway, size, size * stretch);
  shape(
    ctx,
    "#dfa371",
    [-0.057, 0],
    [-0.031, -0.55],
    [0.031, -0.55],
    [0.057, 0],
  );
  for (let tier = 0; tier < 3; tier++) {
    const furl = ease(phase, tier * 0.045, 0.14 + tier * 0.045);
    pose(
      ctx,
      0,
      -0.15 - tier * 0.197,
      0,
      (1 - 0.18 * tier) * (0.07 + 0.93 * furl),
      1,
    );
    shape(
      ctx,
      palette[0],
      [0, -0.445],
      [0.14, -0.16, 0.37, 0],
      [0.17, -0.019],
      [0.19, 0.047],
      [0, 0.016],
      [-0.23, 0.047],
      [-0.16, -0.024],
      [-0.37, 0],
      [-0.17, -0.15, 0, -0.445],
    );
    shape(
      ctx,
      palette[1],
      [0, -0.445],
      [-0.008, -0.17, -0.07, 0.018],
      [-0.23, 0.047],
      [-0.16, -0.024],
      [-0.37, 0],
      [-0.17, -0.15, 0, -0.445],
    );
    ctx.restore();
  }
  ctx.restore();
}

function forest(args) {
  const { ctx, em, t, count, glyph, ruby } = args;
  const edge = stage(args, ease(t, 0, 0.43));
  const floor = ruby ? 1.46 : -0.544;
  const breath = Math.sin((t - 0.35) * tau * 1.6);
  const span = Math.min(1.36, edge + 0.035);
  const depth = ["#1b7467", "#48a981"];
  const moss = ["#46a374", "#c8e97d"];
  const pine = ["#24866c", "#7cdb93"];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const wind =
      peak(t, 0.39 + u * 0.31, 0.175) - 0.35 * peak(t, 0.58 + u * 0.25, 0.145);
    glyph(i, {
      rotate: 0.072 * wind,
      x: 0.059 * em * wind,
      y: -0.039 * em * wind,
    });
  }

  pose(ctx, 0, floor, 0, 1, ruby ? 1 : 0.94);
  if (span > 0.86) {
    fir(ctx, -span * 0.49, -0.028, 0.6, 0.1 * breath, t - 0.12, depth);
    fir(ctx, span * 0.51, -0.028, 0.72, 0.13 * breath, t - 0.04, depth);
  }
  fir(ctx, -span, 0, 0.68, 0.11 * Math.sin(tau * t * 1.7), t - 0.024, pine);
  fir(
    ctx,
    span,
    0,
    0.56,
    0.13 * Math.sin(tau * (t * 1.7 - 0.36)),
    t - 0.16,
    moss,
  );
  fir(ctx, -0.018, 0.031, 0.94, 0.12 * breath, t, moss);
  const gust = ease(t, 0.28, 0.89);
  const flare = Math.sin(gust * Math.PI);
  if (flare > 0) {
    pose(
      ctx,
      span * (2 * gust - 1),
      -0.73 - 0.15 * flare,
      0.5 * Math.sin(gust * tau),
      flare,
    );
    oval(ctx, "#ffee8e", 0, 0, 0.115, 0.043, -0.45);
    oval(ctx, "#adf391", -0.18, -0.07, 0.064, 0.033, 0.61);
    ctx.restore();
  }
  ctx.restore();
}

scene("forest", "#96eeb0", 2360, forest, {
  es: ["bosque", "bosques", "pinar", "arboleda"],
  ca: ["bosc", "boscos", "pineda", "arbreda"],
  en: ["forest", "forests", "woods", "grove", "woodland"],
  ja: ["森", "もり", "林", "はやし", "森林", "しんりん"],
});

function river(args) {
  const { ctx, em, count, t, glyph } = args;
  const edge = stage(args, ease(t, 0, 0.37));
  const reach = Math.min(1.55, Math.max(0.96, edge + 0.18));
  for (let i = 0; i < count; i++) {
    const phase = t - ((i + 0.5) * 0.47) / count;
    const rock = peak(phase, 0.195, 0.126) - 0.47 * peak(phase, 0.305, 0.12);
    glyph(i, { y: -0.078 * em * rock, rotate: 0.049 * rock });
  }

  pose(ctx, 0, 0, 0, reach, 1);
  shape(
    ctx,
    "#388867",
    [-1, 1.315],
    [-0.91, 0.81, -0.43, 0.89, -0.14, 0.802],
    [0.57, 0.597, 0.96, 0.849, 1, 1.255],
    [0.82, 1.63, -0.59, 1.7, -1, 1.315],
  );
  shape(
    ctx,
    "#91cb64",
    [-1, 1.315],
    [-0.93, 0.981, -0.42, 0.851, -0.1, 0.82],
    [0.68, 0.624, 0.94, 0.931, 1, 1.255],
    [0.52, 1.48, -0.66, 1.51, -1, 1.315],
  );
  const mid = (q) => 0.335 * Math.cos(0.56 + 2.04 * Math.PI * q);
  const width = (q) => 0.086 + 0.37 * q;
  const course = (q, side = 0) => [mid(q) + side * width(q), 0.77 + 0.84 * q];
  const bank = (d) => {
    const points = [];
    for (let i = 0; i <= 32; i++) points.push(course(i / 32, d));
    return points;
  };
  const left = bank(-1),
    right = bank(1);
  shape(ctx, "#2e99da", left[0], ...left.slice(1), ...right.slice().reverse());
  line(ctx, "#8ce7ee", 0.045, left[0], ...left.slice(1));
  line(ctx, "#65d1f6", 0.041, right[0], ...right.slice(1));
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.91 + i * 0.25) % 1,
      side = i % 2 ? -0.63 : 0.5;
    const length = 0.076 * Math.sin(u * Math.PI);
    line(
      ctx,
      "#dcfeff",
      0.031,
      course(u - length, side),
      course(u - length / 2, side),
      course(u, side),
    );
  }
  for (const [x, y, k] of [
    [-0.62, 1.19, 0.89],
    [-0.78, 1.272, 0.62],
    [0.62, 1.061, 0.772],
  ]) {
    line(ctx, "#67383c", 0.055, [x, y], [x, y - 0.18 * k]);
    shape(
      ctx,
      "#12654e",
      [x - 0.159 * k, y - 0.094 * k],
      [x, y - 0.552 * k],
      [x + 0.151 * k, y - 0.094 * k],
    );
    shape(
      ctx,
      "#48b878",
      [x - 0.117 * k, y - 0.262 * k],
      [x, y - 0.584 * k],
      [x + 0.12 * k, y - 0.262 * k],
    );
  }
  oval(ctx, "#506c76", 0.52, 1.19, 0.099, 0.061);
  oval(ctx, "#bdcecb", 0.49, 1.17, 0.071, 0.034);
  oval(ctx, "#687882", -0.43, 1.48, 0.105, 0.049);
  ctx.restore();

  const travel = ease(t, 0.01, 0.97),
    u = 0.074 + travel * 0.908;
  const [x, y] = course(u);
  const scale = 0.62 + 0.47 * travel;
  pose(ctx, x * reach, y, 0.112 * Math.sin(4 * Math.PI * u), scale);
  oval(ctx, "#0e649e", 0, -0.012, 0.278, 0.047);
  shape(ctx, "#fff6c9", [-0.22, -0.099], [-0.025, -0.319], [0.113, -0.104]);
  shape(ctx, "#edb37b", [-0.025, -0.319], [0.143, -0.097], [0.027, -0.11]);
  shape(
    ctx,
    "#fe6459",
    [-0.28, -0.17],
    [0.265, -0.17],
    [0.135, -0.009],
    [-0.162, -0.009],
  );
  shape(
    ctx,
    "#ffab72",
    [-0.28, -0.17],
    [0.052, -0.074],
    [0.265, -0.17],
    [0, -0.019],
  );
  line(ctx, "#ecffff", 0.039, [-0.201, 0.016], [0.125, 0.016]);
  ctx.restore();
}

scene("river", "#80deff", 2490, river, {
  es: ["río", "ríos", "arroyo", "arroyos", "riachuelo", "el río"],
  ca: ["riu", "rius", "riera", "rierol", "el riu"],
  en: ["river", "rivers", "stream", "brook", "riverbank"],
  ja: ["川", "かわ", "河", "小川", "おがわ", "川辺", "かわべ"],
});
function palmFrond(ctx, tilt, length, side, light, shade) {
  pose(ctx, 0, 0, tilt, side * length, length);
  shape(
    ctx,
    light,
    [0, 0],
    [0.13, -0.41, 0.84, -0.49, 1, 0.179],
    [0.84, 0.045],
    [0.77, -0.1],
    [0.79, 0.01],
    [0.64, -0.022],
    [0.53, -0.146],
    [0.562, -0.025],
    [0.364, -0.05],
    [0.29, -0.135],
    [0.286, -0.044],
    [0.05, 0.032],
  );
  shape(
    ctx,
    shade,
    [0, 0],
    [0.26, -0.19, 0.67, -0.28, 1, 0.179],
    [0.84, 0.045],
    [0.77, -0.1],
    [0.79, 0.01],
    [0.64, -0.022],
    [0.53, -0.146],
    [0.562, -0.025],
    [0.364, -0.05],
    [0.29, -0.135],
    [0.286, -0.044],
  );
  ctx.restore();
}

function island(args) {
  const { ctx, t, em, ruby } = args;
  const arrival = ease(t, 0.01, 0.29);
  const rock =
    Math.sin(2.1 * t * tau) * ease(t, 0, 0.24) * (1 - ease(t, 0.76, 1));
  const edge = stage(args, arrival, {
    rotate: 0.027 * rock,
    y: em * 0.028 * rock,
  });
  const size = Math.min(1.04, edge + 0.34);
  const horizon = ruby ? 1.411 : -0.617;
  pose(ctx, -0.058 * edge, horizon, 0, 1, ruby ? 1 : 0.926);
  const tide = Math.sin(t * 1.63 * tau);
  oval(ctx, "#2f9bb2", 0, 0.015, size * (1 + 0.062 * tide), 0.081);
  oval(ctx, "#80efde", 0, -0.013, size * (0.855 - 0.075 * tide), 0.065);
  line(
    ctx,
    "#d3fbf3",
    0.026,
    [-size * 0.62 + 0.063 * tide, 0.092],
    [-size * 0.35 + 0.063 * tide, 0.092],
  );
  line(
    ctx,
    "#d3fbf3",
    0.026,
    [size * 0.49 - 0.09 * tide, 0.081],
    [size * 0.72 - 0.09 * tide, 0.081],
  );
  pose(ctx, 0, 0, 0.025 * rock, 0.65 + 0.35 * arrival, 0.19 + 0.81 * arrival);
  shape(
    ctx,
    "#db8757",
    [-0.65, 0],
    [-0.29, -0.256, 0.18, -0.215, 0.65, 0],
    [0.27, 0.069, -0.45, 0.065, -0.65, 0],
  );
  shape(
    ctx,
    "#ffda8b",
    [-0.65, 0],
    [-0.32, -0.254, 0.119, -0.238, 0.65, 0],
    [0.231, -0.074, -0.34, 0.101, -0.65, 0],
  );
  oval(ctx, "#c98645", 0.21, -0.053, 0.055, 0.018);
  oval(ctx, "#cb9551", -0.416, -0.044, 0.033, 0.015);

  const breeze = 0.13 * Math.sin(tau * (1.7 * t + 0.07));
  pose(ctx, -0.104, -0.108, 0.15 * (1 - arrival) + breeze * 0.67);
  shape(
    ctx,
    "#9b582f",
    [-0.085, 0],
    [-0.016, -0.29, 0.046, -0.402, 0.28, -0.571],
    [0.326, -0.517],
    [0.129, -0.374, 0.054, -0.157, 0.072, 0],
  );
  shape(
    ctx,
    "#eead60",
    [-0.085, 0],
    [-0.016, -0.29, 0.046, -0.402, 0.28, -0.571],
    [0.097, -0.362, 0.027, -0.209, -0.014, 0],
  );
  line(ctx, "#a7673b", 0.03, [-0.032, -0.137], [0.052, -0.114]);
  line(ctx, "#a7673b", 0.027, [0.04, -0.29], [0.104, -0.25]);
  const fan = 0.24 + 0.76 * ease(t, 0.129, 0.354) + 0.08 * peak(t, 0.36, 0.099);
  pose(ctx, 0.285, -0.531, breeze, fan);
  palmFrond(ctx, 0.48 + breeze, 0.36, -1, "#b0df75", "#65b875");
  palmFrond(ctx, -0.35 + breeze, 0.401, 1, "#93d871", "#349f73");
  palmFrond(ctx, 0.036 - breeze, 0.547, -1, "#85d881", "#35a17a");
  palmFrond(ctx, 0.153 - breeze, 0.499, 1, "#bfee75", "#62bc66");
  palmFrond(ctx, -0.708 + breeze, 0.402, -1, "#63c579", "#269576");
  oval(ctx, "#975135", 0.08, 0.069, 0.084, 0.075);
  oval(ctx, "#cd7d43", -0.061, 0.096, 0.082, 0.09);
  ctx.restore();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

scene("island", "#81edce", 2510, island, {
  es: ["isla", "islas", "islote", "isla desierta"],
  ca: ["illa", "illes", "illot", "illa deserta"],
  en: ["island", "islands", "isle", "isles", "islet"],
  ja: [
    "島",
    "しま",
    "小島",
    "島々",
    "こじま",
    "しまじま",
    "無人島",
    "むじんとう",
  ],
});

function spring(args) {
  const { ctx, t, count, em, glyph, room, ruby } = args;
  const grow = ease(t, 0.142, 0.449);
  const edge = stage(args, 0.19 + 0.81 * grow);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const sprout =
      peak(t - 0.14 * Math.abs(u - 0.5), 0.414, 0.142) -
      0.46 * peak(t, 0.168, 0.11);
    glyph(i, {
      scaleY: 1 + 0.108 * sprout,
      y: -0.071 * em * sprout,
      x: (u - 0.5) * 0.07 * em * sprout,
    });
  }

  const reach = Math.min(1.12, 0.92 + edge * 0.17);
  const offset = room
    ? Math.max(0, reach - edge - room.left / em) -
      Math.max(0, reach - edge - room.right / em)
    : 0;
  pose(ctx, offset, 1.36, 0, reach, ruby ? 0.77 : 0.92);
  const breeze = Math.sin(tau * (t - 0.27) * 1.85) * grow;
  const thaw = ease(t, 0.08, 0.42);

  pose(ctx, 0.755, -0.175 - 0.314 * thaw, t * 0.85, 0.35 + 0.65 * thaw);
  for (let i = 0; i < 8; i++) {
    line(ctx, "#ffd462", 0.036, [0, -0.176], [0, -0.208 - 0.013 * breeze]);
    ctx.rotate(tau / 8);
  }
  oval(ctx, "#ffb442", 0, 0, 0.139);
  oval(ctx, "#ffe785", -0.011, -0.016, 0.122);
  ctx.restore();
  shape(
    ctx,
    "#418d5c",
    [-1, -0.063],
    [-0.74, -0.34, 0.35, -0.07, 0.57, -0.19],
    [0.81, -0.225, 0.94, -0.17, 1, -0.071],
    [0.74, 0.029, -0.64, 0.039, -1, -0.063],
  );
  shape(
    ctx,
    "#a2e366",
    [-1, -0.063],
    [-0.74, -0.36, 0.22, -0.192, 0.45, -0.237],
    [0.71, -0.295, 0.91, -0.201, 1, -0.071],
    [0.38, -0.16, -0.36, 0.025, -1, -0.063],
  );
  if (thaw < 1) {
    pose(ctx, 0, -0.121, 0, 1 - thaw);
    oval(ctx, "#b5e5ff", 0, 0, 0.99, 0.134);
    oval(ctx, "#f1fbff", -0.37, -0.045, 0.59, 0.129);
    oval(ctx, "#f1fbff", 0.47, -0.054, 0.51, 0.123);
    ctx.restore();
  }

  pose(ctx, -0.416, -0.081, 0.11 * breeze);
  shape(
    ctx,
    "#a75545",
    [-0.109, 0],
    [-0.021, -0.072, -0.065, -0.351],
    [0.04, -0.351],
    [0.027, -0.118, 0.105, 0],
  );
  line(ctx, "#ed9c63", 0.037, [0.022, -0.036], [-0.024, -0.172, 0.011, -0.399]);
  for (const side of [-1, 1]) {
    line(
      ctx,
      "#b3694a",
      0.062,
      [0, -0.165],
      [side * 0.195, -0.238, side * 0.303, -0.343],
    );
    line(ctx, "#c48056", 0.044, [side * 0.132, -0.231], [side * 0.182, -0.491]);
  }
  for (const [x, y, r, start, color] of [
    [-0.176, -0.491, 0.16, 0.125, "#ff87ae"],
    [0.182, -0.491, 0.159, 0.232, "#ff8eb5"],
    [-0.314, -0.343, 0.176, 0.074, "#ffb7cd"],
    [0.306, -0.343, 0.164, 0.298, "#ffbed2"],
    [0, -0.429, 0.234, 0.179, "#ffe1e7"],
  ]) {
    const open = ease(t, start, start + 0.165);
    const radius =
      r * (0.22 + 0.78 * open + 0.075 * peak(t, start + 0.165, 0.07));
    pose(ctx, x, y, x + 0.77 * (1 - open) + 0.16 * breeze, radius);
    for (let i = 0; i < 5; i++) {
      shape(
        ctx,
        color,
        [0, 0],
        [-0.66, -0.53, -0.51, -1.35, 0, -0.79],
        [0.51, -1.35, 0.66, -0.53, 0, 0],
      );
      ctx.rotate(tau / 5);
    }
    oval(ctx, "#ed5084", 0, 0, 0.342);
    oval(ctx, "#ffea8e", 0, 0, 0.195 * open);
    ctx.restore();
  }
  ctx.restore();

  for (const [x, y, color] of [
    [0.19, -0.22, "#fffddc"],
    [0.396, -0.26, "#ff8080"],
    [0.713, -0.21, "#fffddc"],
  ]) {
    const stem = ease(t, 0.194 + x * 0.18, 0.34 + x * 0.18);
    pose(ctx, x, -0.103, 0.23 * breeze, stem);
    line(ctx, "#328261", 0.035, [0, 0], [0, y + 0.103]);
    oval(ctx, color, 0, y + 0.103, 0.058);
    oval(ctx, "#ffb238", 0, y + 0.103, 0.026);
    ctx.restore();
  }

  const arrival = ease(t, 0.217, 0.502);
  const departure = ease(t, 0.55, 0.956);
  const wings = 0.665 + 0.335 * Math.cos((t - 0.48) * tau * 7);
  const flight =
    0.51 - 0.242 * arrival + 0.052 * departure + 0.059 * Math.sin(t * 17);
  pose(
    ctx,
    flight,
    -0.263 - 0.254 * arrival + 0.027 * departure + 0.042 * Math.sin(t * 19),
    -0.32 + 0.73 * departure,
    ease(t, 0.161, 0.364),
  );
  for (const side of [-1, 1]) {
    pose(ctx, 0, 0, 0, side * wings, 1);
    shape(
      ctx,
      "#64ebff",
      [0, 0],
      [0.066, -0.176, 0.244, -0.22, 0.192, -0.055],
      [0.167, 0.046, 0.059, 0.034, 0, 0],
    );
    oval(ctx, "#579fff", 0.078, 0.061, 0.079, 0.062, 0.62);
    oval(ctx, "#edfff9", 0.131, -0.069, 0.031);
    ctx.restore();
  }
  line(ctx, "#623659", 0.044, [0, -0.059], [0, 0.082]);
  ctx.restore();
  ctx.restore();
}

scene("spring", "#b8ef72", 2460, spring, {
  es: ["primavera", "primaveras", "primaveral", "primaverales"],
  ca: ["primavera", "primaveres", "primaveral", "primaverals"],
  en: ["spring", "springtime", "early spring"],
  ja: ["春", "はる", "芽吹き", "新芽", "めぶき", "しんめ", "春風", "はるかぜ"],
});
function melonLayer(ctx, color, half, depth, bite) {
  shape(
    ctx,
    color,
    [-half, 0],
    [-0.87 * half, 1.32 * depth, 0.87 * half, 1.32 * depth, half, 0],
    [0.535, 0],
    [0.502, 0.168 * bite, 0.38, 0.114 * bite],
    [0.311, 0.286 * bite, 0.183, 0.129 * bite],
    [0.062, 0.166 * bite, 0.019, 0],
  );
}

function summer(args) {
  const { ctx, t, em, count, glyph, ruby } = args;
  const jump = ease(t, 0, 0.337);
  const bite = ease(t, 0.544, 0.59);
  const chomp = peak(t, 0.577, 0.049);
  const kick = peak(t, 0.666, 0.095);
  const edge = stage(args, (0.32 + 0.68 * jump) * (1 - 0.32 * kick));
  const hop = 4 * jump * (1 - jump);
  for (let i = 0; i < count; i++) {
    const phase = t - 0.094 * Math.abs((i + 0.5) / count - 0.54);
    const spring =
      peak(phase, 0.329, 0.067) +
      0.85 * peak(phase, 0.58, 0.062) -
      0.64 * peak(phase, 0.684, 0.09);
    glyph(i, {
      scaleY: 1 - 0.13 * spring,
      y: em * 0.048 * spring * (ruby ? -1 : 1),
    });
  }

  const sunshine = ease(t, 0.061, 0.35);
  pose(
    ctx,
    -0.642 - 0.074 * sunshine,
    ruby ? 0.931 : -1.154,
    -0.23 + 0.105 * Math.sin(10 * t),
    0.67 + 0.33 * sunshine,
  );
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10 + t * 0.69;
    const r = 0.394 + 0.038 * Math.sin(16 * t + 2 * i);
    line(
      ctx,
      "#ffc64d",
      0.058,
      [0.298 * Math.cos(angle), 0.298 * Math.sin(angle)],
      [r * Math.cos(angle), r * Math.sin(angle)],
    );
  }
  oval(ctx, "#ff9a2c", 0, 0, 0.264);
  oval(ctx, "#ffdd57", 0, -0.018, 0.249);
  line(ctx, "#302344", 0.04, [-0.237, -0.065], [0.217, -0.065]);
  for (const s of [-1, 1]) {
    oval(ctx, "#292845", 0.106 * s, -0.054, 0.098, 0.083);
    line(
      ctx,
      "#a6e8fa",
      0.022,
      [0.106 * s - 0.041, -0.061],
      [0.106 * s - 0.022, -0.089],
    );
  }
  line(ctx, "#79354b", 0.03, [-0.055, 0.066], [0.003, 0.135, 0.077, 0.065]);
  ctx.restore();
  const size = 0.54 + 0.46 * jump;
  const tilt =
    -0.382 * (1 - jump) + 0.079 * Math.sin(t * 2.24 * tau) - 0.21 * kick;
  const top =
    (ruby ? 0.724 - 0.021 * hop : -1.281 - 0.086 * hop) + 0.055 * chomp;
  pose(
    ctx,
    0.314 + (jump - 1) * Math.min(edge * 0.37, 0.32) - 0.062 * bite,
    top,
    tilt * (ruby ? 0.71 : 1),
    size,
    size * (1 - 0.119 * chomp),
  );
  melonLayer(ctx, "#37ab72", 0.766, 0.785, bite);
  melonLayer(ctx, "#d9ef8b", 0.691, 0.706, bite);
  melonLayer(ctx, "#ff5267", 0.616, 0.628, bite);
  line(ctx, "#ff99a0", 0.035, [-0.524, 0.144], [-0.421, 0.397, -0.249, 0.453]);
  for (const [x, y, angle] of [
    [-0.37, 0.161, 0.83],
    [-0.218, 0.336, 0.44],
    [-0.092, 0.139, 0.21],
    [0.046, 0.4, -0.24],
    [0.296, 0.289, -0.67],
  ]) {
    pose(ctx, x, y, angle);
    shape(
      ctx,
      "#4b283c",
      [0, -0.073],
      [-0.126, 0.073, 0.126, 0.073, 0, -0.073],
    );
    ctx.restore();
  }
  ctx.restore();

  const juice = Math.max(0, Math.min(1, (t - 0.544) / 0.255));
  const pop = 4 * juice * (1 - juice);
  if (pop) {
    for (const [dx, dy, angle] of [
      [0.5, -0.18, 0.62],
      [0.671, -0.032, 1.25],
      [0.45, 0.021, 0.916],
    ]) {
      oval(
        ctx,
        "#ff8394",
        0.58 + dx * Math.sqrt(juice),
        top + dy * pop * (ruby ? 0.56 : 1) + 0.35 * juice * juice,
        0.041 * pop,
        0.09 * pop,
        angle + 1.09 * juice,
      );
    }
  }
}

scene("summer", "#ffa09a", 2080, summer, {
  es: ["verano", "veranos", "estival", "veraniego", "veraniega"],
  ca: ["estiu", "estius", "estival", "estiuenc", "estiuenca"],
  en: ["summer", "summers", "summertime", "midsummer"],
  ja: ["夏", "なつ", "真夏", "まなつ", "夏休み", "なつやすみ"],
});

function snowball(ctx, x, y, radius, stretch) {
  pose(ctx, x, y, 0, radius * (2 - stretch), radius * stretch);
  oval(ctx, "#9ccbe8", 0, 0, 1);
  oval(ctx, "#f5fbff", 0.102, -0.084, 0.893);
  ctx.restore();
}

function twig(ctx, side, wave) {
  pose(ctx, side * 0.199, -0.091, side * wave, side, 1);
  line(ctx, "#c8825d", 0.046, [0, 0], [0.129, -0.052], [0.248, -0.209]);
  line(ctx, "#e7a56d", 0.037, [0.139, -0.065], [0.261, -0.098]);
  ctx.restore();
}

function winter(args) {
  const { ctx, t, em, ruby, count, glyph } = args;
  const roll = ease(t, 0.023, 0.295);
  const stack = ease(t, 0.128, 0.366);
  const land = peak(t, 0.36, 0.061);
  const bounce = peak(t, 0.43, 0.079);
  const edge = stage(args, 0.35 + 0.65 * roll);
  const reach = Math.min(1.19, edge * 0.85);
  const wave = Math.sin((t - 0.461) * tau * 3.09) * ease(t, 0.408, 0.554);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const press =
      peak(t, 0.078 + 0.481 * u, 0.127) * (1 - roll * 0.65) +
      (1 - Math.abs(u - 0.5)) * (land - 0.5 * bounce);
    glyph(i, {
      y: em * 0.061 * press * (ruby ? -1 : 1),
      scaleY: 1 - 0.101 * press,
    });
  }

  const below = ruby || count === 1;
  pose(ctx, 0, below ? 1.466 : -0.538, 0, 1, below ? 0.849 : 0.959);
  const baseX = -reach * (1 - roll);
  const baseY = -0.245 + 0.056 * land;
  const settle = ease(t, 0.23, 0.421);
  oval(ctx, "#b6e8ff", baseX, 0, 0.28 + 0.292 * roll, 0.047);
  oval(ctx, "#f7ffff", baseX + 0.169, -0.02, 0.203, 0.051);
  if (settle) {
    pose(ctx, baseX, baseY, 0, settle);
    twig(ctx, -1, 0.33);
    twig(ctx, 1, -0.119 + 0.359 * wave);
    ctx.restore();
  }
  snowball(ctx, baseX, baseY, 0.277, 1 - 0.203 * land + 0.036 * bounce);
  pose(ctx, baseX, baseY, -3.85 * (1 - roll));
  oval(ctx, "#385371", 0.027, 0.108, 0.031);
  oval(ctx, "#385371", 0.027, -0.007, 0.032);
  ctx.restore();

  const headX = reach * (1 - stack);
  const headY =
    -0.188 -
    0.425 * stack -
    0.277 * Math.sin(stack * Math.PI) +
    0.079 * land -
    0.027 * bounce;
  const scarf = ease(t, 0.281, 0.403);
  if (scarf) {
    pose(ctx, 0, headY + 0.172, 0, scarf);
    shape(
      ctx,
      "#eb4a4f",
      [-0.109, -0.026],
      [-0.165, 0.082, -0.213 - 0.03 * wave, 0.249],
      [-0.094 - 0.028 * wave, 0.283],
      [-0.016, 0.047],
      [0.147, 0.033],
      [0.23, 0.099, 0.223, -0.075, 0.178, -0.065],
    );
    line(ctx, "#ff9273", 0.081, [-0.181, 0], [-0.013, 0.063, 0.173, 0.015]);
    ctx.restore();
  }

  pose(ctx, headX, headY, 2.658 * (1 - stack) + 0.081 * wave);
  snowball(ctx, 0, 0, 0.228, 1 - 0.104 * land);
  const blink = 1 - 0.85 * peak(t, 0.663, 0.034);
  oval(ctx, "#293149", -0.069, -0.017, 0.032, 0.04 * blink);
  oval(ctx, "#293149", 0.105, -0.017, 0.032, 0.04 * blink);
  oval(ctx, "#ff9893", -0.125, 0.048, 0.045, 0.024);
  line(ctx, "#37455c", 0.022, [-0.045, 0.087], [0.008, 0.14, 0.067, 0.1]);
  shape(
    ctx,
    "#fc812b",
    [0.032, 0.014],
    [0.258, 0.046],
    [0.041, 0.085],
    [-0.03, 0.059, 0.032, 0.014],
  );
  const hat = ease(t, 0.296, 0.444);
  if (hat > 0) {
    pose(
      ctx,
      -0.013,
      -0.134 - 0.104 * (1 - hat),
      -0.169 - 0.65 * (1 - hat),
      hat,
    );
    shape(
      ctx,
      "#ed505d",
      [-0.217, 0.029],
      [-0.216, -0.279, 0.136, -0.24, 0.205, 0.029],
    );
    line(
      ctx,
      "#ae344e",
      0.026,
      [-0.094, 0.006],
      [-0.107, -0.119, -0.04, -0.156],
    );
    line(ctx, "#ab324e", 0.026, [0.06, -0.008], [0.063, -0.083, 0.011, -0.149]);
    line(ctx, "#ff916e", 0.074, [-0.209, 0.019], [-0.029, -0.02, 0.203, 0.021]);
    oval(ctx, "#ffedcc", -0.061 - 0.021 * wave, -0.193, 0.067);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

scene("winter", "#b6dfff", 2270, winter, {
  es: ["invierno", "inviernos", "invernal", "invernales"],
  ca: ["hivern", "hiverns", "hivernal", "hivernals"],
  en: ["winter", "winters", "wintry", "wintertime", "midwinter"],
  ja: ["冬", "ふゆ", "真冬", "まふゆ", "冬空", "ふゆぞら"],
});
function turret(ctx, x, base, height, half, front) {
  if (height <= 0.002) return;
  pose(ctx, x, base, 0, half, height);
  const sand = front ? "#ffcf7b" : "#edaa61";
  shape(
    ctx,
    sand,
    [-1, 0],
    [-0.82, -0.808],
    [-0.984, -0.81],
    [-0.984, -1],
    [-0.595, -1],
    [-0.595, -0.879],
    [-0.19, -0.879],
    [-0.19, -1],
    [0.19, -1],
    [0.19, -0.879],
    [0.595, -0.879],
    [0.595, -1],
    [0.984, -1],
    [0.984, -0.81],
    [0.82, -0.808],
    [1, 0],
  );
  shape(
    ctx,
    front ? "#cc7749" : "#b96846",
    [0.4, -0.81],
    [0.82, -0.81],
    [1, 0],
    [0.065, 0],
  );
  shape(
    ctx,
    "#ffe6a0",
    [-0.984, -0.81],
    [0.984, -0.81],
    [0.984, -0.748],
    [-0.984, -0.748],
  );
  if (front) {
    shape(
      ctx,
      "#683c40",
      [-0.392, 0],
      [-0.392, -0.263],
      [-0.392, -0.535, 0.392, -0.535, 0.392, -0.263],
      [0.392, 0],
    );
    shape(
      ctx,
      "#93503e",
      [-0.392, 0],
      [-0.392, -0.263],
      [-0.382, -0.453, 0.032, -0.521, 0.274, -0.398],
      [-0.168, -0.408, -0.162, -0.248],
      [-0.162, 0],
    );
    oval(ctx, "#a45635", -0.1, -0.607, 0.12, 0.043);
  } else {
    shape(
      ctx,
      "#703f3a",
      [-0.216, -0.38],
      [-0.216, -0.65, 0.216, -0.65, 0.216, -0.38],
    );
  }
  ctx.restore();
}

function beach(args) {
  const { ctx, t, em, count, glyph, ruby } = args;
  const edge = stage(args, ease(t, 0.04, 0.395));
  const far = Math.min(1.185, edge + 0.35);
  const build = ease(t, 0.107, 0.39);
  const sink = ease(t, 0.761, 0.985);
  const wave = ease(t, 0.491, 0.921);
  const below = ruby || count === 1;
  const base = below ? 1.442 : -0.604;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const step = 0.085 * peak(t, 0.122 + 0.25 * Math.abs(u - 0.5), 0.11);
    const wash = peak(t, 0.569 + 0.235 * u, 0.151);
    glyph(i, {
      scaleY: 1 - step + 0.047 * wash,
      y: em * (step * 0.55 - wash * 0.056),
      rotate: 0.039 * wash,
    });
  }

  pose(ctx, 0.12 * edge, base, 0, 1, below ? 1 : 0.922);
  const mound = 0.62 + 0.38 * ease(t, 0, 0.184);
  oval(ctx, "#dc8451", 0, 0, far * mound, 0.067);
  oval(ctx, "#ffe098", 0, -0.031, far * mound * 0.97, 0.073);
  const height = (below ? 0.592 : 0.64) * build * (1 - 0.68 * sink);
  const pole = ease(t, 0.263, 0.452) * (1 - sink);
  if (pole > 0) {
    pose(ctx, 0, -height, 0, pole, pole * (below ? 0.819 : 1));
    line(ctx, "#ffe4be", 0.038, [0, 0.018], [0, -0.355]);
    const flutter = Math.sin(t * tau * 3.84);
    shape(
      ctx,
      "#ff5965",
      [0, -0.345],
      [
        0.132,
        -0.41,
        0.24,
        -0.21 - flutter * 0.108,
        0.437,
        -0.242 - 0.073 * flutter,
      ],
      [0.221, -0.181 + flutter * 0.061, 0.125, -0.206, 0, -0.134],
    );
    shape(
      ctx,
      "#ffad83",
      [0, -0.345],
      [0.1, -0.382, 0.131, -0.34],
      [0, -0.134],
    );
    ctx.restore();
  }
  const scale = 1 - 0.8 * sink;
  turret(
    ctx,
    -0.406,
    -0.04,
    (0.121 + 0.316 * ease(t, 0.016, 0.221)) * scale,
    0.208,
    false,
  );
  turret(
    ctx,
    0.406,
    -0.04,
    (0.074 + 0.352 * ease(t, 0.059, 0.273)) * scale,
    0.208,
    false,
  );
  turret(ctx, 0, -0.022, height, 0.294, true);
  oval(ctx, "#f9c572", -0.551, -0.037, 0.151, 0.061);
  oval(ctx, "#ecaa58", 0.398, -0.025, 0.121, 0.042);

  if (wave > 0) {
    const crest = Math.sin(Math.PI * wave);
    const end = mix(-0.94, 1.047, wave);
    pose(ctx, end * far, 0.017, 0, far * (1 + end), crest);
    shape(
      ctx,
      "#66dbdc",
      [0, 0],
      [-0.073, -0.185, -0.241, -0.19, -0.343, -0.102],
      [-0.461, -0.011, -0.715, -0.115, -1, 0],
      [-0.679, 0.072, -0.202, 0.092, 0, 0],
    );
    shape(
      ctx,
      "#cefaff",
      [0, 0],
      [-0.073, -0.185, -0.241, -0.19, -0.343, -0.102],
      [-0.171, -0.146, -0.121, 0.012, 0, 0],
    );
    ctx.restore();
  }
  ctx.restore();
}

scene("beach", "#ffce8c", 2580, beach, {
  es: ["playa", "playas", "orilla del mar", "arena", "playa desierta"],
  ca: ["platja", "platges", "vora del mar", "sorra", "la costa"],
  en: ["beach", "beaches", "shore", "sand", "seashore", "seaside"],
  ja: ["浜辺", "はまべ", "砂浜", "浜", "ビーチ", "すなはま", "海辺", "うみべ"],
});

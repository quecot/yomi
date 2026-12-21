const tau = Math.PI * 2;
const { sin, cos, abs, min, max } = Math;
const clamp = (x) => min(1, max(0, x));
function ease(a, b, t) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
const bell = (t, mid, width) => Math.exp(-(((t - mid) / width) ** 2));
function tint(target, amount) {
  const values = [219, 255, 119].map((v, i) =>
    Math.round(v + (target[i] - v) * clamp(amount)),
  );
  return "rgb(" + values.join(",") + ")";
}

function stage({ ctx: c, t, w, em }, paint) {
  const a = ease(0, 0.105, t) * ease(1, 0.87, t);
  if (!a) return;
  const u = em / 28;
  c.save();
  c.scale(u, u);
  c.globalAlpha *= a;
  c.lineCap = c.lineJoin = "round";
  paint(c, w / (2 * u), a, u);
  c.restore();
}
function box(c, color, x, y, w, h, r = 1) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function oval(c, color, x, y, rx, ry = rx, tilt = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, tau);
  c.fill();
}
function curve(c, color, width, [x, y], ...segments) {
  c.beginPath();
  c.moveTo(x, y);
  for (const p of segments) {
    if (p.length === 2) c.lineTo(...p);
    if (p.length === 4) c.quadraticCurveTo(...p);
    if (p.length === 6) c.bezierCurveTo(...p);
  }
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function glow(c, color, x, y, radius, intensity) {
  c.save();
  c.globalAlpha *= intensity;
  for (let i = 3; i > 0; --i) {
    c.globalAlpha *= 0.65;
    oval(c, color, x, y, radius * (1 + 0.3 * i));
  }
  c.restore();
}

function traffic(args) {
  const { t, ink, count, glyph } = args;
  stage(args, (c, half, a, u) => {
    const yellow = ease(0.16, 0.26, t),
      green = ease(0.34, 0.44, t);
    const launch = bell(t, 0.56, 0.105);
    ink({
      x: u * a * (3 * launch - 1.45 * bell(t, 0.33, 0.08)),
      scaleX: 1 + a * (0.026 * launch - 0.026 * bell(t, 0.32, 0.07)),
      color: tint(
        [255 - 105 * green, 143 + 85 * yellow + 27 * green, 127 + 87 * green],
        a,
      ),
    });
    for (let i = 0; i < count; i++) {
      const kick = bell(t, 0.44 + (0.19 * i) / count, 0.067);
      glyph(i, { y: -2 * kick * a * u, rotate: -0.044 * kick * a });
    }
    const s = min(1, (half + 15) / 32);
    c.translate(
      0,
      28 + 7 * (1 - ease(0, 0.21, t)) - 1.35 * bell(t, 0.24, 0.06),
    );
    c.scale(s, s);
    c.rotate(0.042 * bell(t, 0.36, 0.06) - 0.045 * launch);
    box(c, "#69949c", -26, -2, 9, 4);
    box(c, "#a2c9c7", -27, -8, 4, 22, 1.6);
    box(c, "#4a626e", -28, 8, 6, 6);
    box(c, "#54727e", -20, -8, 43, 18, 5);
    box(c, "#c3e1dd", -20, -9, 43, 17, 5);
    box(c, "#24323f", -18.7, -7.5, 40.4, 14, 4);
    const lamps = [
      [-11, "#48ffbb", "#145957", green],
      [1.5, "#ffca48", "#805634", yellow * (1 - green)],
      [14, "#ff6758", "#7e3745", 1 - yellow],
    ];
    for (const [x, color, off, amount] of lamps) {
      curve(
        c,
        "#77919d",
        1.5,
        [x - 5, -3],
        [x - 3, -7.5, x + 3, -7.5, x + 5, -3],
      );
      oval(c, off, x, 0.3, 4.7);
      glow(c, color, x, 0.3, 5.5, 0.39 * amount);
      c.save();
      c.globalAlpha *= amount;
      oval(c, color, x, 0.3, 4.8);
      oval(c, "#ffffcd", x - 1.25, -1.1, 1.9, 1.25, -0.52);
      c.restore();
    }
    for (const side of [-1, 1]) {
      const k = bell(t, 0.49, 0.11);
      c.save();
      c.globalAlpha *= k;
      const x = side < 0 ? -29 : 25;
      for (const dy of [-1, 1]) {
        curve(c, "#96ffcf", 1.6, [x, 2 * dy], [x + side * (2 + 3 * k), 4 * dy]);
      }
      c.restore();
    }
  });
}

function bench(args) {
  const { t, ink, count, glyph } = args;
  stage(args, (c, half, a, u) => {
    const length = min(38, half + 9);
    const hit = bell(t, 0.434, 0.044) + 0.37 * bell(t, 0.595, 0.045);
    const drift = ease(0.02, 0.43, t);
    ink({
      y: u * a * (hit * 1.35 - bell(t, 0.2, 0.12)),
      rotate: 0.012 * a * hit,
    });
    for (let i = 0; i < count; i++) {
      const near = bell(i / count, 0.59, 0.29);
      glyph(i, { scaleY: 1 - 0.07 * hit * near, y: u * near * a * hit });
    }
    c.translate(0, 42);
    c.scale(
      1,
      0.65 + 0.35 * ease(0, 0.25, t) + 0.05 * bell(t, 0.28, 0.06) - 0.06 * hit,
    );
    oval(c, "#193b37", 0, 0.1, length + 4, 2.1);
    for (const side of [-1, 1]) {
      const x = side * (length - 5);
      curve(c, "#72aa95", 2.6, [x, -21], [x - side * 1.4, -7], [x + side, 0]);
      curve(c, "#488278", 2.4, [x, -8], [x, -3, x - side * 4, -0.2]);
      for (let j = 0; j < 3; j++) {
        const tip = length + 3 + (j - 1) * 3 + sin(tau * t + j) * 1.2;
        curve(
          c,
          ["#428e79", "#aaca64", "#6eb663"][j],
          1.45,
          [side * (length + 2), 0],
          [side * (length + j), -3, side * tip, -4 - 2 * j],
        );
      }
    }
    for (const y of [-22, -16, -9]) {
      const l = length + (y === -9 ? 1.5 : 0);
      box(c, "#99442c", -l, y, l * 2, 5.6, 1.8);
      box(c, "#eb8847", -l, y, l * 2, 4.2, 1.6);
      box(c, "#ffcf89", -l + 1, y, l * 2 - 2, 1.3);
      for (const side of [-1, 1])
        oval(c, "#713d39", side * (length - 5), y + 2.6, 0.92);
    }
    for (const side of [-1, 1]) {
      const x = side * (length - 3);
      curve(
        c,
        "#99d8b8",
        2,
        [x - side * 3, -15],
        [x + side * 5, -18, x + side * 4, -10, x, -8],
      );
    }
    const depart = ease(0.72, 1, t);
    const flap = 1.6 * sin(tau * 3 * t) + 4 * depart;
    c.translate(
      length * (0.92 - 0.72 * drift - 0.88 * depart),
      -9 - 9 * (1 - drift) - 2.1 * bell(t, 0.51, 0.044) - 9 * depart,
    );
    c.rotate(0.21 * (1 - drift) - 0.22 * depart);
    curve(c, "#c7bbaa", 0, [-9, 0], [-6, -6], [9, -6], [9, 0]);
    curve(
      c,
      "#fff5cf",
      0,
      [-11, -1],
      [-9, -2, -8, -8 - flap],
      [8, -8],
      [7, -3, 5, -1],
    );
    curve(c, "#ae5646", 1.6, [-5.8, -6 - flap * 0.6], [4.8, -6]);
    curve(c, "#56747b", 1, [-6.1, -3.5], [-2.4, -3.5]);
    curve(c, "#56747b", 1, [0.2, -3.5], [3.7, -3.5]);
  });
}

function bridge(args) {
  const { t, count, glyph, ink } = args;
  stage(args, (c, half, a, u) => {
    const end = min(68, half + 11);
    const rise = ease(0, 0.25, t) * ease(1, 0.84, t);
    const span = end * (0.57 + 0.43 * ease(0.05, 0.32, t));
    const tower = span * 0.57;
    const top = 35 - 18 * rise;
    const runner = span * (2 * ease(0.1, 0.86, t) - 1);
    ink({ y: -u * 1.35 * rise * a, scaleX: 1 + 0.022 * rise * a });
    for (let i = 0; i < count; i++) {
      const position = (2 * (i + 0.5)) / count - 1;
      const arch = (1 - position * position) * rise;
      const crossing = bell(position * half, runner, 11);
      glyph(i, {
        y: a * u * (1.35 * crossing - 1.7 * arch),
        rotate: 0.042 * position * rise,
        color: tint([255, 216, 162], a * crossing),
      });
    }
    const sag =
      12.6 * rise + 2.6 * bell(t, 0.3, 0.06) - 1.3 * bell(t, 0.39, 0.065);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      for (let i = 1; i <= 3; i++) {
        const x = i / 4;
        curve(
          c,
          "#d77d59",
          1.1,
          [tower * x, top + sag * (1 - x * x)],
          [tower * x, 35],
        );
      }
      curve(
        c,
        "#ffb47d",
        1.65,
        [0, top + sag],
        [tower / 2, top + sag, tower, top],
        [tower + (span - tower) * 0.45, 32, span, 35],
      );
      box(c, "#c55246", tower - 2.35, top - 1.5, 4.7, 42 - top, 1.1);
      box(c, "#ff996e", tower - 2.35, top - 1.5, 2.1, 41 - top, 1);
      box(c, "#ffd990", tower - 3.4, top - 1.1, 6.8, 2.4);
      box(c, "#476577", tower - 4.3, 38, 8.6, 3.8);
      for (let j = 0; j < 3; ++j) {
        const x = ((j + 0.4) * span) / 3 + 3 * sin(t * 7 + j);
        const y = 41.3 + 1.4 * sin(t * 9 + j * 2);
        curve(
          c,
          j === 1 ? "#568ca3" : "#75ced0",
          1.4,
          [x - 4, y],
          [x + 3 + 2 * cos(t * 7 + j), y],
        );
      }
      c.restore();
    }
    box(c, "#ac473b", -span, 34, 2 * span, 3.8, 1.8);
    box(c, "#ff9b68", -span, 33.4, 2 * span, 2.1);
    c.globalAlpha *= ease(0.13, 0.22, t) * ease(0.88, 0.8, t);
    for (let i = 2; i >= 0; --i) {
      const x = runner - 4 * i;
      if (x < -span) continue;
      glow(c, "#ffb13b", x, 32, 3.2 - 0.65 * i, 0.32);
      oval(c, "#fff5bf", x, 32, 2.5 - 0.55 * i, 1.4);
    }
  });
}

function fountain(args) {
  const { t, ink, count, glyph } = args;
  stage(args, (c, half, a, u) => {
    const pressure = ease(0, 0.29, t) * ease(1, 0.78, t);
    const toss = ease(0.13, 0.68, t);
    const plink = bell(t, 0.68, 0.045);
    const width = min(25, half + 7);
    ink({
      y: u * a * (plink - 1.65 * pressure),
      scaleY: 1 + 0.03 * a * pressure,
    });
    for (let i = 0; i < count; i++) {
      const offset = abs((i + 0.5) / count - 0.5);
      const ripple = bell(t, 0.65 + offset * 0.35, 0.063);
      glyph(i, {
        y: -u * a * ripple * 2.15,
        color: tint([136, 245, 255], a * (pressure * 0.54 + ripple)),
      });
    }
    oval(c, "#517f95", 0, 41, width, 3);
    oval(c, "#add6ce", 0, 39, width, 3.7);
    oval(c, "#338cb5", 0, 38.5, width - 2, 2.35);
    curve(c, "#73a5ae", 0, [-3, 30], [-1, 36, -9, 39], [9, 39], [1, 36, 3, 30]);
    curve(c, "#c3e3d5", 1.9, [-1.4, 31], [-1, 35, -4, 37]);
    curve(c, "#7da5a8", 0, [-10, 27.5], [-7, 35, 7, 35, 10, 27.5]);
    oval(c, "#dce4c8", 0, 27.5, 10.5, 2.4);
    oval(c, "#51d1f5", 0, 27.2, 8.7, 1.5);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const peak = 27 - pressure * (11 + 0.9 * sin(t * tau * 3 + side));
      curve(c, "#41afd9", 2.8, [0, 27], [1, peak, 8, peak, 7, 27.2]);
      curve(
        c,
        "#beffff",
        1.35,
        [-0.5, 26.6],
        [1, peak - 1, 8, peak, 7.3, 26.7],
      );
      const x = min(width - 3, 16 + 2 * pressure);
      const control = 27.3 - pressure * 6;
      curve(c, "#3daadd", 2.5, [6, 28], [x - 1, control, x, 38]);
      curve(c, "#a9f6ff", 1.1, [6, 27.2], [x, control - 1, x + 0.7, 37.5]);
      for (let i = 0; i < 3; ++i) {
        const p = (t * 3.7 + i / 3 + 0.2 * side + 1) % 1;
        const dx = x + p * (i === 0 ? -4 : 4);
        oval(
          c,
          "#91ecff",
          dx,
          38 - (13 + 10 * plink) * p * (1 - p),
          1.15 * sin(p * Math.PI),
        );
      }
      c.restore();
    }
    c.save();
    c.globalAlpha *= ease(0.09, 0.16, t) * ease(0.71, 0.65, t);
    const x = -width - 4 + (width + 14) * toss;
    c.translate(x, 36 + 2 * toss - 71 * toss * (1 - toss));
    c.rotate(0.4 - 0.95 * toss);
    c.scale(0.26 + 0.74 * abs(cos(2 * Math.PI * toss + 1)), 1);
    oval(c, "#e68636", 0, 0, 3.9, 4.2);
    oval(c, "#ffdd75", -0.38, -0.65, 3.5, 3.6);
    oval(c, "#d99239", -0.38, -0.65, 2, 2.2);
    curve(c, "#fff3b7", 1.15, [-2.8, -1.4], [-2.2, -3.2, -0.5, -3.3]);
    c.restore();
    c.globalAlpha *= ease(0.63, 0.7, t) * ease(0.9, 0.74, t);
    const wave = ease(0.63, 0.92, t);
    c.beginPath();
    c.ellipse(10, 38, 1 + 11 * wave, 1 + 2.8 * wave, 0, 0, tau);
    c.lineWidth = 1.3;
    c.strokeStyle = "#c5fafa";
    c.stroke();
  });
}

function neon(args) {
  const { t, ink, glyph, count } = args;
  stage(args, (c, half, a, u) => {
    const current = ease(0.04, 0.24, t) * ease(1, 0.81, t);
    const hum = 0.88 + 0.12 * sin(12 * t);
    const lift = bell(t, 0.34, 0.075);
    ink({
      y: -u * a * (0.8 * current + lift),
      shadow:
        "0 0 " + 7 * u + "px rgba(255,53,158," + 0.68 * a * current * hum + ")",
    });
    for (let i = 0; i < count; i++) {
      const d = (i + 0.5) / count;
      const light =
        ease(0.02 + 0.22 * d, 0.14 + 0.22 * d, t) *
        ease(0.97, 0.69 + 0.13 * d, t);
      glyph(i, {
        color: tint([255, 155, 206], a * light),
        y: -a * u * bell(t, 0.2 + d * 0.21, 0.055),
      });
    }
    function tube(color, core, power, ...path) {
      curve(c, "#564456", 2.6, ...path);
      c.save();
      c.globalAlpha *= power;
      for (const [size, opacity] of [
        [7, 0.13],
        [4.3, 0.27],
        [2.5, 0.95],
      ]) {
        c.save();
        c.globalAlpha *= opacity;
        curve(c, color, size, ...path);
        c.restore();
      }
      curve(c, core, 1.12, ...path);
      c.restore();
    }
    const water = ease(0, 0.11, t),
      pink = current * hum,
      gold = ease(0.14, 0.34, t);
    const ripple = sin(t * tau * 1.5);
    tube("#16c5fc", "#afffff", water, [-19, 40], [-6 + ripple, 40]);
    tube("#16c5fc", "#afffff", water, [-11 + ripple, 43], [16, 43]);
    tube("#16c5fc", "#afffff", water, [6 + ripple * 2, 40], [22, 40]);
    c.translate(-1, 41);
    c.rotate(-0.055 * sin(7 * t));
    tube("#ff5aa5", "#ffd2df", pink, [-1, -0.7], [-1, -7.5]);
    tube("#ff5aa5", "#ffd2df", pink, [2, -7], [9, -4], [6, -1.4]);
    tube(
      "#ff168e",
      "#ffbddd",
      pink,
      [16, -19],
      [17, -27, 5, -27, 7, -20],
      [10, -13, 9, -8, 1, -8],
      [-7, -8, -8, -13, -15, -12],
      [-9, -19, -3, -19, 4, -16],
    );
    tube("#ffb526", "#fff5b3", gold, [15, -20], [12, -20], [12, -17]);
    tube("#ff9c2f", "#fffacc", gold, [-7, -14], [-2, -10, 3, -13]);
  });
}

function cinema(args) {
  const { t, ink, glyph, count } = args;
  stage(args, (c, half, a, u) => {
    const hit = bell(t, 0.565, 0.034);
    const open =
      0.1 +
      0.27 * ease(0.02, 0.39, t) -
      0.37 * ease(0.465, 0.56, t) +
      0.085 * bell(t, 0.62, 0.034);
    ink({
      scaleY: 1 - 0.075 * hit * a,
      y: u * a * (2.3 * hit - bell(t, 0.43, 0.09)),
    });
    for (let i = 0; i < count; ++i) {
      const after = bell(t, 0.58 + (i / count) * 0.13, 0.056);
      glyph(i, {
        y: -2.7 * a * after * u,
        color: tint([255, 249, 224], a * (hit + after)),
      });
    }
    const span = min(half + 8, 48) * (0.48 + 0.52 * ease(0, 0.26, t));
    const offset = 14 * ease(0.04, 0.9, t);
    for (let i = -5; i <= 5; i++) {
      const x = i * 13 + offset;
      if (abs(x) > span + 4) continue;
      c.save();
      c.globalAlpha *= ease(span + 4, span - 3, abs(x));
      c.translate(x, 36 - 7 * (x / span) ** 2);
      c.rotate(Math.atan((-14 * x) / (span * span)));
      box(c, "#a77457", -6.9, -5.9, 13.8, 11.8);
      box(c, i % 2 ? "#f7b967" : "#ffdd99", -5.5, -3.6, 11, 7.2);
      for (const y of [-4.7, 4.7])
        for (const dx of [-4.5, 0, 4.5]) {
          box(c, "#302636", dx - 1.15, y - 0.68, 2.3, 1.36, 0.35);
        }
      c.restore();
    }
    c.translate(0, 42 + 1.45 * hit - 1.3 * bell(t, 0.62, 0.036));
    c.rotate(0.16 * (1 - ease(0.02, 0.34, t)) - 0.04 * hit);
    box(c, "#9cbabf", -15.4, -15.3, 30.8, 16.1, 2.4);
    box(c, "#24313e", -14.2, -13.8, 28.4, 13.4, 1.8);
    curve(c, "#edf9de", 1.25, [-11, -7], [11, -7]);
    curve(c, "#edf9de", 1.25, [-11, -4], [2, -4]);
    curve(c, "#ec917d", 1.25, [6, -4], [10, -4]);
    function stripes(dir) {
      box(c, "#1e2934", 0, -2.25, 31, 4.5);
      for (const x of [5, 13, 21, 29]) {
        const end = x - dir * 2;
        curve(
          c,
          "#fff6e2",
          0,
          [x - 2, -2.2],
          [x + 1.5, -2.2],
          [min(31, end + 1.5), 2.2],
          [end - 2, 2.2],
        );
      }
    }
    c.translate(-15.5, -12.6);
    stripes(1);
    c.translate(0, -4.6);
    c.rotate(-open);
    stripes(-1);
    oval(c, "#fa805b", 1.5, 2.1, 3.3);
    oval(c, "#ffe9ae", 1.5, 2.1, 1.4);
    c.globalAlpha *= bell(t, 0.59, 0.046);
    for (const j of [-1, 0, 1]) {
      curve(c, "#ffdc87", 1.6, [33, 1 + 2 * j], [38 - abs(j) * 2, 1 + 6 * j]);
    }
  });
}

function graffiti(args) {
  const { t, ink, count, glyph } = args;
  stage(args, (c, half, a, u) => {
    const sweep = ease(0.09, 0.71, t);
    const reach = min(46, half + 2);
    const x = (reach * 2 - 18) * sweep - reach + 3;
    const shake = sin(36 * t) * bell(t, 0.095, 0.072);
    const hiss = ease(0.06, 0.2, t) * ease(0.8, 0.68, t);
    ink({ rotate: 0.021 * a * shake, y: -u * a * hiss });
    for (let i = 0; i < count; ++i) {
      const position = (i + 0.5) / count;
      const edge = position - sweep;
      const painted = ease(0.13, -0.08, edge) * ease(0.96, 0.78, t);
      glyph(i, {
        y: -u * a * 2 * bell(edge, 0.03, 0.14),
        rotate: -0.055 * bell(edge, -0.01, 0.14) * a,
        color: tint([91, 247, 222], a * painted),
      });
    }
    c.save();
    c.translate(-reach, 32);
    c.scale((reach * 2 - 14) / 54, 1);
    c.beginPath();
    c.rect(-6, -15, 7 + 59 * sweep, 30);
    c.clip();
    const tag = [
      [1, -3],
      [17, -14, 28, -10, 12, 0],
      [5, 5],
      [24, -4, 41, -10, 26, 3],
      [33, -1, 47, -12, 39, 2],
      [48, -4, 51, -2, 54, -4],
    ];
    curve(c, "#de458a", 6.4, ...tag);
    curve(c, "#6bf4ce", 3.7, ...tag);
    curve(c, "#c0ff86", 1.6, [17, 7], [27, 3, 38, 5, 49, 4]);
    for (const [p, y] of [
      [10, 3],
      [20, -3],
      [39, 1],
    ]) {
      const drip = ease(0.18 + p / 90, 0.55 + p / 90, t);
      const bottom = y + drip * 7;
      curve(c, "#6bf4ce", 1.35, [p, y], [p, bottom]);
      oval(c, "#6bf4ce", p, bottom, 1.2, 1.7);
    }
    c.restore();
    c.translate(x + 13, 32 + sin(sweep * 12) * 1.9 + shake * 3);
    c.rotate(-0.29 + 0.14 * shake + 0.25 * ease(0.73, 0.9, t));
    c.save();
    c.translate(-3, -10);
    c.globalAlpha *= hiss;
    for (let i = 0; i < 18; ++i) {
      const p = (t * 5.1 + i * 0.618) % 1;
      const y = (4 + sin(i * 4.2) * 6) * p;
      oval(
        c,
        i % 3 ? "#84ffe1" : "#ff89b4",
        -12 * p,
        y,
        (0.65 + 0.72 * (i % 2)) * sin(p * Math.PI),
      );
    }
    c.restore();
    box(c, "#c5f9f3", -2.4, -11.6, 4.8, 4.8);
    box(c, "#203444", -2.9, -10.6, 2.1, 1.75);
    curve(c, "#93a7bd", 0, [-6, -5], [-4, -11, 4, -11, 6, -5]);
    box(c, "#ffd676", -6, -6.7, 12, 16.6, 1.6);
    box(c, "#ff567b", -6, -3.7, 12, 10.3);
    curve(
      c,
      "#ffe8bc",
      2.2,
      [-3.1, 3.4],
      [-0.5, -1.7],
      [0.7, 3.8],
      [3.4, -0.8],
    );
    box(c, "#afd1da", -6.4, 8.5, 12.8, 2.3);
    box(c, "#fff8de99", -5.2, -6.1, 1.6, 13.8);
  });
}

function swing(args) {
  const { t, ink, count, glyph } = args;
  stage(args, (c, half, a, u) => {
    const spread = min(17, half * 0.72);
    const length = 23.7;
    const phase = tau * (1.7 * t - 0.065);
    const theta = 0.66 * cos(phase) * (1 - 0.22 * t);
    const x = length * sin(theta);
    const weight = sin(phase) ** 2;
    const lean = -0.083 * sin(theta);
    ink({
      x: -a * u * x * 0.11,
      rotate: a * lean * 0.55,
      y: a * u * (weight - 1),
    });
    for (let i = 0; i < count; ++i) {
      const anchor = abs(half * (((i + 0.5) / count) * 2 - 1));
      glyph(i, { y: a * u * 1.5 * weight * bell(anchor, spread, 10) });
    }
    oval(
      c,
      "#3b3942",
      x * 0.72,
      43,
      spread * (0.66 + weight * 0.38),
      0.95 + weight * 0.65,
    );
    const y = length * cos(theta);
    c.translate(-x * 0.11, 15 + weight);
    for (const side of [-1, 1]) {
      const pin = side * spread;
      const endX = x + pin * 0.88;
      const endY = y + lean * pin * 0.88;
      curve(c, "#be7635", 2.3, [pin, 0], [endX, endY]);
      curve(c, "#fddd96", 1.1, [pin + 0.4, 0], [endX + 0.4, endY]);
      oval(c, "#90c3c6", pin, 0, 2.6, 2.5);
      oval(c, "#294859", pin, 0, 1.2);
      oval(c, "#ffce68", endX, endY - 0.9, 2.15, 1.6);
    }
    c.translate(x, y);
    c.rotate(lean);
    const seat = spread * 0.88 + 3.5;
    box(c, "#b64639", -seat, -0.3, seat * 2, 4.3, 1.9);
    box(c, "#ff8254", -seat, -0.9, seat * 2, 3.3, 1.4);
    box(c, "#ffcb83", -seat + 1, -0.8, seat * 2 - 2, 1.15);
    for (const side of [-1, 1])
      oval(c, "#743827", side * (seat - 3.5), 1.1, 0.85);
  });
}

export default [
  {
    id: "traffic",
    color: "#48ffbb",
    duration: 2160,
    words: {
      es: ["semáforo", "semáforos", "semáforo en rojo", "semáforo en verde"],
      ca: ["semàfor", "semàfors", "semàfor vermell", "semàfor verd"],
      en: ["traffic light", "traffic lights", "stoplight", "stoplights"],
      ja: [
        "信号",
        "しんごう",
        "赤信号",
        "青信号",
        "あかしんごう",
        "あおしんごう",
      ],
    },
    draw: traffic,
  },
  {
    id: "bench",
    color: "#ffaf62",
    duration: 2440,
    words: {
      es: [
        "banco del parque",
        "banco de madera",
        "bancos de la plaza",
        "banco de la plaza",
        "bancos del parque",
      ],
      ca: [
        "banc del parc",
        "banc de fusta",
        "bancs de la plaça",
        "banc de la plaça",
        "bancs del parc",
      ],
      en: ["park bench", "bench", "benches", "park benches"],
      ja: [
        "ベンチ",
        "木のベンチ",
        "公園のベンチ",
        "きのべんち",
        "こうえんのべんち",
      ],
    },
    draw: bench,
  },
  {
    id: "bridge",
    color: "#ff996e",
    duration: 2460,
    words: {
      es: ["puente", "puentes", "puente colgante"],
      ca: ["pont", "ponts", "pont penjant"],
      en: ["bridge", "bridges", "footbridge"],
      ja: [
        "橋",
        "吊り橋",
        "鉄橋",
        "歩道橋",
        "つりばし",
        "てっきょう",
        "ほどうきょう",
        "はしを渡る",
        "はしをわたる",
        "架け橋",
        "かけはし",
      ],
    },
    draw: bridge,
  },
  {
    id: "fountain",
    color: "#68deff",
    duration: 2380,
    words: {
      es: [
        "fuente de la plaza",
        "fuentes de agua",
        "fontana",
        "fuente de agua",
        "fuente del parque",
        "fuente del pueblo",
      ],
      ca: [
        "font de la plaça",
        "font del parc",
        "font del poble",
        "font d’aigua",
      ],
      en: ["fountain", "fountains"],
      ja: ["噴水", "ふんすい", "噴水広場", "ふんすいひろば"],
    },
    draw: fountain,
  },
  {
    id: "neon",
    color: "#ff69bd",
    duration: 2040,
    words: {
      es: ["neón", "neones", "luz de neón", "luces de neón"],
      ca: ["neó", "neons", "llum de neó", "llums de neó"],
      en: ["neon", "neon sign", "neon lights", "neon light", "neon signs"],
      ja: ["ネオン", "ネオン街", "ネオンサイン", "ねおんがい"],
    },
    draw: neon,
  },
  {
    id: "cinema",
    color: "#ffca83",
    duration: 1920,
    words: {
      es: ["cine", "cines", "película", "pelis", "películas", "peli"],
      ca: [
        "cinema",
        "cinemes",
        "pel·lícula",
        "cine",
        "pel·lícules",
        "pel·li",
        "pel·lis",
      ],
      en: ["cinema", "movie", "movies", "film", "films", "cinemas"],
      ja: ["映画", "えいが", "映画館", "えいがかん"],
    },
    draw: cinema,
  },
  {
    id: "graffiti",
    color: "#6bf4ce",
    duration: 2110,
    words: {
      es: ["grafiti", "grafitis", "graffiti"],
      ca: [
        "grafits",
        "pintades",
        "graffiti",
        "grafit al mur",
        "grafit a la paret",
      ],
      en: ["graffiti", "spray paint", "street art"],
      ja: ["落書き", "らくがき", "グラフィティ", "グラフィティー"],
    },
    draw: graffiti,
  },
  {
    id: "swing",
    color: "#ff925c",
    duration: 2580,
    words: {
      es: [
        "columpio",
        "columpios",
        "columpiarme",
        "columpiarse",
        "columpiarnos",
      ],
      ca: ["gronxador", "gronxadors", "gronxar", "gronxar-me", "gronxar-nos"],
      en: [
        "rusty swing",
        "park swings",
        "swing set",
        "on a swing",
        "on the swings",
        "playground swing",
      ],
      ja: ["ブランコ", "ブランコをこぐ"],
    },
    draw: swing,
  },
];

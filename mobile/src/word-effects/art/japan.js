const { sin, cos, PI, exp, min } = Math;
function ease(t, start, end) {
  const u = Math.max(0, min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}
const pulse = (t, peak, spread) => exp(-(((t - peak) / spread) ** 2));
function trace(c, [x, y], ...segments) {
  c.beginPath();
  c.moveTo(x, y);
  for (const segment of segments) {
    if (segment.length === 2) c.lineTo(...segment);
    else if (segment.length === 4) c.quadraticCurveTo(...segment);
    else c.bezierCurveTo(...segment);
  }
}
function fill(c, color, ...segments) {
  trace(c, ...segments);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function line(c, color, width, ...segments) {
  trace(c, ...segments);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, radius = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fillStyle = color;
  c.fill();
}
function shade(c, y1, y2, light, dark) {
  const grad = c.createLinearGradient(0, y1, 0, y2);
  grad.addColorStop(0, light);
  grad.addColorStop(1, dark);
  return grad;
}
function tint([r, g, b], amount) {
  return (
    "rgb(" +
    [
      219 + (r - 219) * amount,
      255 + (g - 255) * amount,
      119 + (b - 119) * amount,
    ]
      .map(Math.round)
      .join(",") +
    ")"
  );
}
const paper = "#fff4d6",
  gold = "#ffce63",
  plum = "#42213b",
  blue = "#172942";
function scene({ ctx: c, t, em, w }, render) {
  const alpha = ease(t, 0, 0.126) * ease(t, 1, 0.835);
  if (!alpha) return;
  const unit = em / 32;
  c.save();
  c.scale(unit, unit);
  c.lineJoin = c.lineCap = "round";
  c.globalAlpha *= alpha;
  render(c, unit * alpha, alpha, w / unit);
  c.restore();
}

function torii(env) {
  const { t, ink, accent } = env;
  scene(env, (c, px, alpha) => {
    const lift = ease(t, 0.01, 0.31) * ease(t, 0.99, 0.83);
    const strike = pulse(t, 0.354, 0.046);
    const ring = sin(24 * (t - 0.35)) * pulse(t, 0.39, 0.19);
    ink({
      y: px * (-2.1 * lift + 2 * strike - 0.75 * ring),
      scaleY: 1 + alpha * (0.05 * lift - 0.115 * strike),
      color: tint([255, 217, 153], lift * alpha),
    });
    c.translate(0, 48);
    oval(c, "#a9523c55", 0, 0, 23 * lift, 1.9);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      box(c, "#a9b0bd", 8, -2.3, 9, 2.9, 0.75);
      box(c, "#646685", 9, -4.2, 7, 2.3, 0.55);
      c.translate(12.5, -3);
      c.rotate(-0.055);
      const h = (21 - 1.6 * strike) * ease(t, side < 0 ? 0.015 : 0.065, 0.3);
      box(c, "#b43134", -2.55, -h, 5.1, h, 0.6);
      box(c, accent, -2.45, -h, 3.6, h, 0.6);
      box(c, "#ffa260", -2.3, -h, 0.9, h, 0.4);
      box(c, blue, -2.8, -5, 5.6, 5, 0.5);
      box(c, gold, -2.8, -5, 5.6, 1);
      c.restore();
    }
    c.translate(
      0,
      -10 - 14 * lift - 2.7 * pulse(t, 0.273, 0.056) + 1.7 * strike,
    );
    const spread = 0.28 + 0.72 * ease(t, 0.06, 0.26);
    c.scale(spread, 1);
    line(c, "#9e2a32", 3.9, [-18, 9], [18, 9]);
    line(c, accent, 2.8, [-18, 8.45], [18, 8.45]);
    box(c, "#bb3a31", -2.7, 0.6, 5.4, 8.6);
    box(c, gold, -1.75, 2.1, 3.5, 5.7, 0.4);
    box(c, blue, -1, 3, 2, 3.8);
    fill(c, accent, [-22, -2], [0, 2.4, 22, -2], [19, 2], [0, 5.8, -19, 2]);
    fill(
      c,
      "#384367",
      [-25, -5.4],
      [0, 0.5, 25, -5.4],
      [23, -1.4],
      [0, 3.1, -23, -1.4],
    );
    line(c, "#f9bf87", 1.15, [-24, -5.1], [0, 0.45, 24, -5.1]);
    c.globalAlpha *= ease(t, 0.27, 0.41) * ease(t, 0.842, 0.76);
    const sag = 4.2 + 2 * ring;
    line(c, gold, 1.3, [-10, 11], [0, 11 + 2 * sag, 10, 11]);
    for (const x of [-6, 0, 6]) {
      c.save();
      c.translate(x, 11 + sag * (1 - (x * x) / 100));
      c.rotate(0.45 * ring + 0.17 * sin(t * 14 + x * 0.17));
      fill(
        c,
        paper,
        [-1, 0],
        [1.6, 0],
        [0.8, 2],
        [1.7, 2],
        [0.5, 5.9],
        [-1.5, 5.2],
        [-0.3, 3.4],
        [-1.6, 3.1],
      );
      c.restore();
    }
  });
}

function ramen(env) {
  const { t, ink, glyph, count, ruby, accent } = env;
  scene(env, (c, px, alpha) => {
    const pull = ease(t, 0.13, 0.46) * ease(t, 0.8, 0.57);
    const slurp = pulse(t, 0.78, 0.054);
    ink({
      y: px * ((ruby ? -1 : 1) * (1.9 * pull - 1.35 * slurp)),
      scaleX: 1 - 0.024 * alpha * pull,
    });
    for (let i = 0; i < count; i++) {
      const phase = (i + 0.5) / count;
      glyph(i, {
        y: -px * 1.8 * pull * sin(8 * phase + 16 * t),
        color: tint(
          [255, 213, 113],
          alpha * pulse(phase, t * 1.7 - 0.28, 0.38),
        ),
      });
    }
    c.translate(0, ruby ? 48 : -18);
    const arrive =
      0.62 + 0.38 * ease(t, 0, 0.2) + 0.055 * pulse(t, 0.235, 0.057);
    c.scale(arrive, arrive);
    c.rotate(-0.14 * (1 - ease(t, 0.03, 0.22)) + 0.065 * slurp);
    oval(c, "#6a436f77", 0, 0.3, 14, 1.7);
    box(c, "#5fc2ce", -8, -4, 16, 4, 1);
    oval(c, "#fffdf2", 0, -14, 18.6, 4.8);
    oval(c, "#c15b27", 0, -14, 17.1, 3.75);
    oval(c, "#f99333", 0, -13, 15.5, 2.8);
    fill(c, "#31705b", [-16, -14], [-17, -22], [-10, -21], [-9, -14]);
    line(c, "#64ae78", 1.2, [-15, -20], [-14.5, -16]);
    oval(c, paper, -9, -15.8, 5.1, 4.3, -0.47);
    oval(c, "#ffae14", -8.6, -15.6, 2.8);
    for (const x of [7, 10, 13])
      oval(c, "#aade6a", x, -14.3 + cos(x), 1.75, 1.15, -0.47);
    const x = -2 + 4 * pull,
      y = -15.5 - 8.4 * pull;
    for (let i = 0; i < 4; i++) {
      const u = x + 1.65 * i - 2.5;
      line(
        c,
        i % 2 ? "#ffd26b" : "#fff3ae",
        1.42,
        [u, y],
        [u - 3, y + 4 * pull, u + 3, -16, u - 1.5, -13],
        [u - 3, -11, u + 1, -11.6],
      );
    }
    for (const side of [-1, 1]) {
      const endY = y - 3 + 2 * side;
      line(c, "#a52f2d", 2.1, [x - 4, y + 0.4 * side], [x + 22, endY]);
      line(
        c,
        "#ffd38e",
        1.25,
        [x - 4, y + 0.4 * side],
        [x + 12, y - 1.9 + 1.44 * side],
      );
      line(
        c,
        gold,
        1.5,
        [x + 17, y - 2.45 + 1.7 * side],
        [x + 18, y - 2.56 + 1.8 * side],
      );
    }
    fill(
      c,
      shade(c, -14, -2, paper, "#7cd2e4"),
      [-18.6, -14],
      [0, -6.4, 18.6, -14],
      [16, -5, 9, -2.5, 0, -2.5],
      [-9, -2.5, -16, -5, -18.6, -14],
    );
    line(c, "#21748d", 2, [-16, -11], [0, -5, 16, -11]);
    for (let i = -2; i <= 2; i++)
      oval(c, "#23849b", 5 * i, -5.8 - 0.45 * i * i, 1.25, 1, -0.12 * i);
    line(c, accent, 1.1, [-17.7, -13], [0, -6.6, 17.7, -13]);
    for (let i = 0; i < 2; i++) {
      const a = (t * 1.8 + i * 0.37) % 1,
        h = -18.5 - 5.6 * a,
        x = -13 + i * 6;
      c.save();
      c.globalAlpha *= 0.65 * sin(a * PI);
      line(c, paper, 1.3, [x, h], [x + 4, h - 2, x - 3, h - 4, x + 1, h - 7]);
      c.restore();
    }
  });
}

const toriiData = {
  id: "torii",
  color: "#ff613d",
  duration: 2260,
  words: {
    es: ["torii", "santuario", "santuarios"],
    ca: ["torii", "santuari", "santuaris"],
    en: ["torii", "torii gate", "shrine", "shrines"],
    ja: ["鳥居", "とりい", "神社", "じんじゃ"],
  },
  draw: torii,
};
const ramenData = {
  id: "ramen",
  color: "#ff9451",
  duration: 2110,
  words: {
    es: ["ramen", "fideos", "fideo"],
    ca: ["ramen", "fideus", "fideu"],
    en: ["ramen", "noodles", "noodle"],
    ja: ["拉麺", "ラーメン", "麺", "カップ麺", "かっぷめん"],
  },
  draw: ramen,
};

function origami(env) {
  const { t, ink, glyph, count, accent, ruby } = env;
  scene(env, (c, px, alpha, width) => {
    const fold = ease(t, 0.085, 0.36);
    const dip = pulse(t, 0.19, 0.065);
    const flap = sin(5 * PI * (t - 0.36)) * ease(t, 0.3, 0.57);
    const lift = fold * (1.7 - 1.45 * flap);
    const go = ease(t, 0.73, 1);
    const x =
      (width * 0.46 - 6) * (1 - ease(t, 0.04, 0.43)) - go * (width * 0.43 - 4);
    ink({
      x: -1.55 * px * go,
      scaleX: 1 + alpha * (0.052 * dip - 0.022 * fold),
    });
    for (let i = 0; i < count; i++) {
      const f = (i + 0.5) / count;
      const turn = pulse(f, 1.26 - 1.57 * t, 0.22);
      glyph(i, {
        rotate: alpha * 0.095 * turn,
        y: px * (ruby ? -1 : 1) * (dip - 2.15 * turn),
        color: tint([160, 233, 255], alpha * fold * (0.5 + 0.5 * turn)),
      });
    }
    c.translate(x, (ruby ? 34 : -30) + (ruby ? dip : -dip) - lift * 0.5);
    c.rotate(0.32 * (1 - fold) + 0.055 * flap - 0.08 * go);
    const top = [2 + 8 * fold + 3 * flap, -12 + fold * (2 + flap * 4.4)];
    const bottom = [0, 13 - 5 * fold];
    const left = [-14 - 7 * fold, -9 * fold],
      right = [14 + 10 * fold, -8 * fold];
    const hinge = [0, 5 * fold];
    c.save();
    c.globalAlpha *= 1 - ease(t, 0.21, 0.33);
    fill(c, "#6879d4", left, top, right, bottom);
    fill(c, "#8fcffb", left, top, hinge);
    fill(c, accent, top, right, hinge);
    fill(c, "#4664b7", right, bottom, hinge);
    fill(c, "#e4fbff", left, bottom, hinge);
    c.restore();
    c.save();
    c.globalAlpha *= ease(t, 0.14, 0.29);
    fill(c, "#bfefff", [0, 4], top, [12, 2]);
    fill(c, "#62a8f5", [0, 4], [12, 2], right, [6, 6]);
    fill(c, "#4164ae", [2, 4], [12, 2], right);
    fill(c, "#94d5f8", [-14, 5], [-21, -9], [-8, 1], [1, 5]);
    fill(c, "#f4ffff", [-21, -9], [-10, 3], [-14, 5]);
    fill(c, "#f9feff", [-21, -9], [-16.2, -5], [-25, -4]);
    fill(c, "#6589d7", [-14, 5], [4, 9], [13, 2], [-1, 3]);
    fill(c, paper, [-14, 5], [-1, 3], [4, 9]);
    const wing = [-8 + 5 * flap, -11.5 + 9 * flap];
    fill(c, accent, [-8, 3], wing, [6, 5], [2, 7]);
    fill(c, "#f6ffff", [-8, 3], wing, [-2, 4]);
    line(c, "#d7fbff", 0.92, wing, [6, 5]);
    c.restore();
  });
}

function sushi(env) {
  const { t, ink, glyph, count, accent } = env;
  scene(env, (c, px, alpha, width) => {
    const arrive = ease(t, 0, 0.255);
    const cap = ease(t, 0.135, 0.397);
    const squash = pulse(t, 0.407, 0.049);
    const slide = ease(t, 0.715, 0.985);
    const x = (width * 0.42 - 6) * (arrive - 1 + slide);
    ink({
      y: px * (2.05 * squash - 1.45 * cap),
      scaleY: 1 - 0.1 * alpha * squash,
      x: 1.8 * px * (arrive - 1 + slide),
    });
    for (let i = 0; i < count; i++) {
      const dist = width * ((i + 0.5) / count - 0.5) - x;
      glyph(i, { color: tint([255, 183, 141], alpha * pulse(dist, 0, 18)) });
    }
    c.translate(x, 47);
    oval(c, "#2e748c", 0, -1, 24, 3.5);
    oval(c, "#a7edf1", 0, -2.6, 25, 3.6);
    oval(c, "#5285aa", 0, -2.6, 20, 2.4);
    c.scale(1 + 0.084 * squash, 1 - 0.115 * squash);
    box(c, shade(c, -15, -4, paper, "#ddced0"), -15, -17, 30, 13, 5);
    for (let i = 0; i < 7; i++) {
      oval(
        c,
        paper,
        i * 4 - 12,
        -7.8 + cos(i * 4),
        2.2,
        1.12,
        sin(i * 2) * 0.76,
      );
      if (i % 2 === 1) oval(c, "#cdafb4", i * 4 - 12, -10.4, 1.45, 0.68, -0.4);
    }
    c.save();
    c.translate(8 * (1 - cap), -6.4 * (1 - cap));
    c.rotate(0.27 * (1 - cap) - 0.053 * squash);
    const curl = 2.45 * pulse(t, 0.42, 0.053);
    fill(
      c,
      shade(c, -23, -10, "#ffb783", "#f34b43"),
      [-19, -10 - curl],
      [-19, -18, -13, -22, 0, -22],
      [14, -22, 20, -18, 19, -10 - curl],
      [14, -14, 7, -13, -1, -12],
      [-12, -11, -15, -13, -19, -10 - curl],
    );
    c.clip();
    for (let i = -2; i <= 2; i++) {
      const x = i * 7.4;
      line(
        c,
        "#ffe5b6",
        1.65,
        [x + 5, -23],
        [x - 2, -19, x + 2, -15, x - 5, -10],
      );
    }
    line(c, accent, 2.4, [-18, -11], [-11, -15, 12, -11, 20, -14]);
    c.restore();
    const wrap = ease(t, 0.406, 0.54);
    c.save();
    c.scale(0.2 + 0.8 * wrap, 1);
    c.globalAlpha *= wrap;
    fill(c, "#193c43", [-3, -22], [3.1, -22.2], [3.8, -4], [1, -3.4, -3, -4]);
    line(c, "#3d7466", 1.35, [-1.6, -21], [-1, -14]);
    c.restore();
    for (let i = 0; i < 3; i++) {
      const a = ease(t, 0.45 + 0.038 * i, 0.625 + 0.038 * i);
      const dx = (i - 1) * 4;
      oval(
        c,
        i === 1 ? "#64bc53" : "#bade59",
        dx,
        -23 - 5 * (1 - a),
        3.6 * a,
        1.45 * a,
        (i - 1) * 0.57,
      );
    }
  });
}

const origamiData = {
  id: "origami",
  color: "#92dfff",
  duration: 2450,
  words: {
    es: ["origami", "grulla de papel", "grullas de papel", "papiroflexia"],
    ca: ["origami", "grua de paper", "grues de paper", "papiroflèxia"],
    en: ["origami", "paper crane", "paper cranes"],
    ja: [
      "折り紙",
      "折紙",
      "おりがみ",
      "折り鶴",
      "おりづる",
      "千羽鶴",
      "せんばづる",
    ],
  },
  draw: origami,
};
const sushiData = {
  id: "sushi",
  color: "#ff765e",
  duration: 2250,
  words: {
    es: ["sushi", "nigiri", "nigiris"],
    ca: ["sushi", "nigiri", "nigiris"],
    en: ["sushi", "sushi roll", "sushi rolls", "nigiri", "salmon nigiri"],
    ja: ["寿司", "すし", "お寿司", "おすし", "鮨", "握り寿司", "にぎりずし"],
  },
  draw: sushi,
};

function fan(env) {
  const { t, ink, count, glyph, ruby, accent } = env;
  scene(env, (c, px, alpha) => {
    const open = ease(t, 0.102, 0.378) * ease(t, 0.945, 0.733);
    const snap = pulse(t, 0.39, 0.047) - 0.45 * pulse(t, 0.49, 0.06);
    const arc = 0.095 + open * 1.07 + 0.071 * snap;
    const tilt = -0.53 * (1 - open) + 0.17 * sin(4 * PI * t) - 0.12 * snap;
    ink({
      scaleX: 1 + alpha * (0.03 * open + 0.037 * snap),
      rotate: 0.055 * tilt * alpha,
      y: (ruby ? -1 : 1) * px * (0.91 * open + 0.72 * snap),
    });
    for (let i = 0; i < count; i++) {
      const p = ((i + 0.5) * 2) / count - 1;
      const gust = pulse(p, tilt * 4, 0.46) * open;
      glyph(i, {
        x: px * p * 0.95 * open,
        y: px * (ruby ? -1 : 1) * gust * 1.6,
        color: tint([255, 185, 214], alpha * gust),
      });
    }
    c.translate(0, ruby ? 47 : -18);
    c.rotate(tilt);
    const point = (r, a) => [r * sin(a), -r * cos(a)];
    for (let i = 0; i < 12; i++) {
      const a = ((i - 6) * arc) / 6,
        b = ((i - 5) * arc) / 6;
      const bright = i % 2 === 0;
      const wedge = (color, r1, r2) =>
        fill(
          c,
          color,
          point(r1, a),
          point(r2, a),
          point(r2, b + 0.005),
          point(r1, b + 0.005),
        );
      wedge(bright ? "#f79fba" : "#da5b91", 11.5, 27);
      wedge(bright ? paper : "#ffdbaf", 23.85, 27);
      wedge(bright ? accent : "#a93d79", 19.5, 23.85);
      wedge(bright ? "#fbd27f" : "#d49560", 11.5, 13.25);
      line(c, bright ? gold : "#ae6753", 1.05, [0, 0], point(12.2, a));
      if (bright && i > 0) {
        const pos = point(17.35, a);
        c.save();
        c.translate(...pos);
        c.rotate(a + t * 0.9);
        c.scale(0.3 + 0.7 * open, 0.3 + 0.7 * open);
        for (let k = 0; k < 5; k++) {
          oval(c, paper, 0, -1.6, 1.03, 1.23);
          c.rotate((PI * 2) / 5);
        }
        oval(c, "#9f366b", 0, 0, 1);
        c.restore();
      }
    }
    for (const side of [-1, 1]) {
      line(c, gold, 1.95, [0, 0], point(27, arc * side));
      line(c, paper, 0.88, point(12, arc * side), point(24, arc * side));
    }
    oval(c, "#ae6241", 0, 0, 2.76);
    oval(c, gold, 0, 0, 1.68);
    oval(c, paper, -0.48, -0.53, 0.75);
  });
}

function daruma(env) {
  const { t, ink, accent } = env;
  scene(env, (c, px, alpha) => {
    const roll =
      -0.78 * (1 - ease(t, 0.04, 0.23)) +
      0.54 * pulse(t, 0.263, 0.068) -
      0.23 * pulse(t, 0.385, 0.055) +
      0.11 * pulse(t, 0.488, 0.047) -
      0.24 * pulse(t, 0.74, 0.067) +
      0.16 * pulse(t, 0.84, 0.063);
    const blink = pulse(t, 0.305, 0.033);
    const second = ease(t, 0.364, 0.462);
    const thump =
      pulse(t, 0.185, 0.036) +
      0.6 * pulse(t, 0.333, 0.026) +
      pulse(t, 0.458, 0.043);
    ink({
      rotate: -0.116 * roll * alpha,
      x: px * 3 * roll,
      y: px * (thump * 1.45 - 1.32 * second),
      scaleY: 1 - 0.085 * alpha * thump,
      color: tint([255, 202, 130], second * alpha),
    });
    c.translate(0, 48);
    oval(c, "#ab334155", 0, 0, 15 + thump, 2.25);
    c.translate(roll * 5, -14 + thump);
    c.rotate(roll);
    c.scale(1 + 0.075 * thump, 1 - 0.068 * thump);
    fill(
      c,
      shade(c, -15, 14, "#ff7554", "#b81130"),
      [0, -15],
      [9, -15, 14, -7, 14.5, 3.5],
      [14.5, 11, 9, 14, 0, 14],
      [-9, 14, -14.5, 11, -14.5, 3.5],
      [-14, -7, -9, -15, 0, -15],
    );
    fill(
      c,
      "#ffebc5",
      [0, -12.2],
      [9, -12.2, 14, -3, 10, 1.4],
      [7, 5, -7, 5, -10, 1.4],
      [-14, -3, -9, -12.2, 0, -12.2],
    );
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      oval(c, "#ffffff", 4.8, -3.6, 4.32, 3.87);
      const radius =
        side === 1 ? 2.65 * (second + 0.18 * pulse(t, 0.468, 0.028)) : 2.65;
      oval(c, plum, 4.75, -3.68, radius, radius * (1 - 0.95 * blink));
      if (radius > 0)
        oval(
          c,
          paper,
          4.71 - 0.82 * side,
          -4.32,
          0.26 * radius,
          0.26 * radius * (1 - blink),
        );
      fill(
        c,
        plum,
        [0.4, -6.9],
        [3, -11.7, 7, -7.8, 9.9, -8.3],
        [7, -5.5, 4.5, -8, 0.4, -6.9],
      );
      line(c, plum, 1.34, [0.5, 0.28], [3, -0.2, 3.8, 3.6, 8.6, 1.1]);
      line(c, gold, 1.56, [3.4, 6.8], [3.1, 10.7]);
      line(c, gold, 1.56, [8.15, 5.42], [7, 9]);
      c.restore();
    }
    oval(c, accent, 0, -0.68, 1.34, 0.8);
    oval(c, gold, 0, 8.8, 1.21, 2.68);
    line(c, "#ffb38b", 1.34, [-12.45, -1], [-12.04, -5.3, -9.5, -8.25]);
    if (second > 0) {
      c.save();
      c.globalAlpha *= pulse(t, 0.475, 0.062);
      for (const a of [-0.56, 0.07, 0.66]) {
        c.save();
        c.translate(14, -5);
        c.rotate(a);
        line(c, gold, 1.7, [2 + 3 * second, 0], [7 + 3 * second, 0]);
        c.restore();
      }
      c.restore();
    }
  });
}

const fanData = {
  id: "fan",
  color: "#ff6594",
  duration: 2070,
  words: {
    es: ["abanico", "abanicos", "abanico de seda"],
    ca: ["ventall", "ventalls", "ventallet"],
    en: [
      "paper fan",
      "paper fans",
      "folding fan",
      "folding fans",
      "silk fan",
      "hand fan",
      "hand fans",
    ],
    ja: ["扇子", "扇", "おうぎ", "団扇"],
  },
  draw: fan,
};
const darumaData = {
  id: "daruma",
  color: "#ff644c",
  duration: 2360,
  words: {
    es: ["daruma", "darumas"],
    ca: ["daruma", "darumes"],
    en: ["daruma", "darumas", "daruma doll", "daruma dolls"],
    ja: ["達磨", "だるま", "だるまさん", "だるま人形", "だるまにんぎょう"],
  },
  draw: daruma,
};

function bamboo(env) {
  const { t, ink, glyph, count, accent, ruby } = env;
  scene(env, (c, px, alpha, width) => {
    const gust = sin(3.6 * PI * t) * ease(t, 0.1, 0.5);
    const spread = min(width * 0.35, 30);
    const growth = ease(t, 0.05, 0.44);
    ink({
      x: 1.8 * px * gust,
      rotate: 0.03 * alpha * gust,
      y: px * (ruby ? -1 : 1) * growth,
    });
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count;
      const spring = pulse(t, 0.14 + 0.24 * p, 0.066);
      glyph(i, {
        y: -px * 2.2 * spring,
        rotate: 0.035 * alpha * sin(13 * t - 5 * p),
        color: tint(
          [133, 254, 185],
          alpha * ease(t, 0.23 * p, 0.23 * p + 0.17),
        ),
      });
    }
    c.translate(0, ruby ? 48 : -19);
    for (const [base, lean, height, delay, thickness] of [
      [spread * 0.75, 0.25, 22, 0.095, 4.25],
      [-spread * 0.21, -0.28, 25, 0.055, 5.2],
      [spread * 0.25, 0.12, 30, 0, 6.2],
    ]) {
      c.save();
      c.translate(base, 0);
      c.rotate(lean + 0.115 * gust);
      const h = height * ease(t, delay, delay + 0.29);
      const r = thickness / 2;
      for (let i = 0; i < 3; i++) {
        const len = h / 3,
          top = -len * (i + 1);
        if (len < 0.1) continue;
        box(c, "#328158", -r, top, 2 * r, len + 0.35, 1);
        box(c, "#7fce6d", -r, top, 1.32 * r, len, 0.6);
        line(
          c,
          "#c7e677",
          1,
          [-r + 0.86, top + 0.3],
          [-r + 0.86, top + len - 0.33],
        );
        oval(c, "#164d4a", 0, top, r + 0.48, 0.95);
        line(
          c,
          accent,
          1.1,
          [-r - 0.24, top - 0.44],
          [0.15, top + 0.52, r + 0.24, top - 0.44],
        );
        if (i === 2 || len < 2) continue;
        c.save();
        const unfurl = ease(
          t,
          delay + 0.105 + i * 0.106,
          delay + 0.323 + i * 0.106,
        );
        const side = i === 0 ? -1 : 1;
        c.translate(side * r, top);
        c.scale(side * unfurl, unfurl);
        c.rotate(0.14 * sin(t * 17 + i + base));
        line(c, "#9fc857", 1.1, [0, 0], [4, -5, 9, -4.5]);
        fill(c, "#48b67c", [3, -2.85], [4, -8, 11, -9.5], [9, -4.3, 3, -2.85]);
        fill(c, accent, [6, -4], [12, -6.9, 18, -2], [11, -1.8, 6, -4]);
        fill(c, "#73d696", [6, -4], [13, -3.6, 15, 4.2], [9, 0.4, 6, -4]);
        c.restore();
      }
      c.restore();
    }
  });
}

function kimono(env) {
  const { t, ink, count, glyph, accent } = env;
  scene(env, (c, px, alpha) => {
    const open = ease(t, 0.11, 0.41) * ease(t, 0.98, 0.83);
    const knot = pulse(t, 0.45, 0.064);
    const sway = 0.1 * sin(10 * t) * open;
    ink({
      y: px * (-1.9 * open + 1.6 * knot),
      scaleX: 1 - 0.034 * alpha * knot,
      rotate: -0.23 * alpha * sway,
      color: tint([214, 195, 255], open * alpha),
    });
    for (let i = 0; i < count; i++) {
      const distance = Math.abs(((i + 0.5) * 2) / count - 1);
      glyph(i, { y: -1.88 * px * pulse(distance, open, 0.31) * sin(PI * t) });
    }
    c.translate(0, 18.5 + 1.5 * (1 - open));
    c.rotate(sway);
    c.scale(1, 0.79 + 0.21 * ease(t, 0, 0.25));
    const silk = shade(c, 0, 31, "#9987ed", "#474296");
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(7, 2);
      c.rotate(0.74 * (1 - open) + 0.13 * sin(13 * t + side) * open);
      const hem = 15 + 2.1 * sin(t * 10 + side);
      fill(
        c,
        silk,
        [-3, -0.7],
        [14, 1],
        [14, hem],
        [14, hem + 3, 11, hem + 3],
        [5, hem + 3],
        [3, hem + 3, 3, hem],
        [3, 8],
        [-2, 8],
      );
      line(c, "#ffb5dd", 1.66, [13, 2], [13, 9]);
      line(c, accent, 1.14, [5, hem + 0.94], [11, hem + 0.94]);
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(8 + j, hem - 2.2 * j);
        c.rotate(j * 1.25 + side);
        fill(
          c,
          j === 1 ? paper : "#ff97c1",
          [-0.45, 0],
          [-3.6, -1.55, -0.12, -4],
          [2.5, -1.46, -0.45, 0],
        );
        c.restore();
      }
      c.restore();
    }
    fill(
      c,
      silk,
      [-4, 0],
      [-9, 1],
      [-7, 12],
      [-10, 30],
      [0, 32, 10, 30],
      [7, 12],
      [9, 1],
      [4, 0],
    );
    fill(c, "#352d72", [-4, 0], [4, 0], [0, 8]);
    fill(c, "#6050af", [-8, 16], [8, 16], [-5, 31], [-10, 30]);
    line(c, "#ffb9c7", 2.75, [-4, 1], [4, 13]);
    line(c, paper, 2.75, [4, 1], [-4, 13]);
    line(c, "#f18dc4", 1.5, [-9, 28], [1, 30, 9, 28]);
    for (const [x, y] of [
      [3, 24],
      [-5, 25],
      [-1, 20.7],
    ]) {
      for (let i = 0; i < 5; i++) {
        const a = i * PI * 0.4;
        oval(
          c,
          x > 0 ? "#ff91ce" : paper,
          x + 1.55 * sin(a),
          y + 1.55 * cos(a),
          1,
        );
      }
      oval(c, gold, x, y, 0.81);
    }
    const band = ease(t, 0.235, 0.435);
    box(c, "#e94671", -8 * band, 11, 16 * band, 6, 0.8);
    line(c, gold, 1.61, [-8 * band, 14], [8 * band, 14]);
    c.translate(0, 14);
    c.scale(0.11 + band + 0.25 * knot, 0.11 + band + 0.25 * knot);
    oval(c, gold, 0, 0, 2.37, 2.01);
    oval(c, paper, -0.54, -0.32, 0.89);
  });
}

const bambooData = {
  id: "bamboo",
  color: "#beec73",
  duration: 2340,
  words: {
    es: ["bambú", "bambúes", "bambús"],
    ca: ["bambú", "bambús", "canya de bambú"],
    en: ["bamboo", "bamboo grove", "bamboo leaves"],
    ja: ["竹", "竹林", "竹やぶ", "たけやぶ", "竹藪", "たけ", "ちくりん"],
  },
  draw: bamboo,
};
const kimonoData = {
  id: "kimono",
  color: "#c6acff",
  duration: 2410,
  words: {
    es: ["kimono", "kimonos", "quimono", "quimonos", "yukata"],
    ca: ["quimono", "quimonos", "kimono", "kimonos", "yukata"],
    en: ["kimono", "kimonos", "yukata"],
    ja: ["着物", "きもの", "浴衣", "ゆかた", "振袖", "ふりそで"],
  },
  draw: kimono,
};
export default [
  toriiData,
  ramenData,
  origamiData,
  sushiData,
  fanData,
  darumaData,
  bambooData,
  kimonoData,
];

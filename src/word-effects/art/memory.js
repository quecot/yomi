const effects = [];
export default effects;

const turn = 2 * Math.PI;
const lerp = (a, b, u) => a + (b - a) * u;
const clamp = (u) => Math.max(0, Math.min(1, u));
function ease(start, end, t) {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}
const pulse = (start, peak, end, t) =>
  ease(start, peak, t) - ease(peak, end, t);
const tint = (amount, red, green, blue) =>
  `rgb(${lerp(219, red, amount)},${lerp(255, green, amount)},${lerp(119, blue, amount)})`;

function addEffect(id, color, duration, words, paint) {
  effects.push({
    id,
    color,
    duration,
    words,
    draw(input) {
      const { ctx: c, t, w, em, ruby } = input;
      const alpha = ease(0, 0.095, t) * (1 - ease(0.825, 1, t));
      if (!alpha) return;
      c.save();
      c.scale(em, em);
      c.translate(0, ruby ? 1.075 : -1.075);
      c.lineCap = c.lineJoin = "round";
      c.globalAlpha *= alpha;
      paint({ ...input, c, width: w / em, side: ruby ? 1 : -1, alpha });
      c.restore();
    },
  });
}

function path(c, fill, stroke, weight, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const part of segments) {
    if (part.length === 2) c.lineTo(...part);
    else if (part.length === 4) c.quadraticCurveTo(...part);
    else c.bezierCurveTo(...part);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = weight;
    c.stroke();
  }
}
const shape = (c, color, ...points) => path(c, color, null, 0, ...points);
const line = (c, color, weight, ...points) =>
  path(c, null, color, weight, ...points);

function circle(c, color, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, turn);
  c.fillStyle = color;
  c.fill();
}
function arc(c, color, weight, x, y, r, a, b) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.strokeStyle = color;
  c.lineWidth = weight;
  c.stroke();
}
function paper(c, color, x, y, w, h, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function gradient(c, x1, y1, x2, y2, ...colors) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function halo(c, color, x, y, r) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + "70");
  g.addColorStop(1, color + "00");
  circle(c, g, x, y, r);
}
function gleam(c, color, x, y, r) {
  shape(
    c,
    color,
    [x, y - r],
    [x + r * 0.1, y, x + r * 0.8, y],
    [x + r * 0.1, y, x, y + r],
    [x - r * 0.1, y, x - r * 0.8, y],
    [x - r * 0.1, y, x, y - r],
  );
}

addEffect(
  "clock",
  "#ffca72",
  2210,
  {
    es: [
      "tiempo",
      "tiempos",
      "reloj",
      "hora",
      "horas",
      "segundos",
      "relojes",
      "cada segundo",
    ],
    ca: [
      "temps",
      "rellotge",
      "hora",
      "hores",
      "rellotges",
      "cada segon",
      "uns segons",
      "dos segons",
    ],
    en: [
      "time",
      "clock",
      "hour",
      "hours",
      "seconds",
      "clocks",
      "a second",
      "every second",
      "one second",
    ],
    ja: ["時間", "じかん", "時計", "とけい", "時", "とき"],
  },
  ({ c, t, em, alpha, count, ink, glyph, accent, side }) => {
    const wind = ease(0.025, 0.46, t);
    const click =
      pulse(0.415, 0.465, 0.56, t) + 0.72 * pulse(0.63, 0.675, 0.76, t);
    const run = pulse(0.015, 0.26, 0.61, t);
    const twist = 0.13 * Math.sin(12 * t) * run - 0.074 * click;
    const size =
      0.63 + 0.37 * ease(0, 0.16, t) + 0.045 * click - 0.28 * ease(0.82, 1, t);
    ink({ scaleY: 1 - 0.065 * click, y: -side * em * 0.032 * click });
    for (let i = 0; i < count; i++) {
      const beat = Math.sin(5 * Math.PI * wind - i * 0.95);
      glyph(i, {
        y: em * 0.036 * beat * run,
        rotate: 0.055 * beat * run + (i % 2 ? -0.043 : 0.043) * click,
        color: tint(alpha * (0.72 * run + 0.57 * click), 255, 218, 140),
      });
    }
    c.rotate(twist);
    c.scale(size, size);
    halo(c, accent, 0, 0, 0.52);
    c.save();
    c.globalAlpha *= 0.8 * run + 0.18 * click;
    for (const angle of [0, Math.PI]) {
      const a = angle + 0.9 * wind - 0.96;
      arc(c, "#edab59", 0.031, 0, 0, 0.502, a, a + 0.93);
      arc(c, "#ffefac", 0.047, 0, 0, 0.561, a + 0.15, a + 0.57);
    }
    c.restore();
    paper(c, "#e8a750", -0.085, -0.478, 0.17, 0.11, 0.025);
    line(c, "#ffe9a4", 0.025, [-0.052, -0.446], [0.052, -0.446]);
    circle(
      c,
      gradient(c, -0.22, -0.35, 0.23, 0.37, "#ffefbd", accent, "#cc7838"),
      0,
      0,
      0.401,
    );
    circle(c, "#844f34", 0, 0, 0.347);
    circle(c, "#fff4d4", 0, 0, 0.313);
    for (let i = 0; i < 12; i++) {
      const a = (i * turn) / 12;
      const long = !(i % 3);
      const at = (r) => [r * Math.sin(a), -r * Math.cos(a)];
      line(
        c,
        long ? "#754d41" : "#b99673",
        long ? 0.051 : 0.031,
        at(0.277),
        at(long ? 0.212 : 0.246),
      );
    }
    const minute =
      1.02 - 2 * turn * (1 - wind) + 0.18 * click + 0.45 * ease(0.64, 0.68, t);
    const hour = -0.98 - ((1 - wind) * turn) / 6;
    line(
      c,
      "#373141",
      0.064,
      [0, 0],
      [0.164 * Math.sin(hour), -0.164 * Math.cos(hour)],
    );
    line(
      c,
      "#db5050",
      0.054,
      [-0.052 * Math.sin(minute), 0.052 * Math.cos(minute)],
      [0.237 * Math.sin(minute), -0.237 * Math.cos(minute)],
    );
    circle(c, "#58393c", 0, 0, 0.052);
    circle(c, "#ffe198", 0, 0, 0.024);
  },
);
addEffect(
  "dream",
  "#b4aeff",
  2540,
  {
    es: [
      "sueño",
      "sueños",
      "soñar",
      "soñé",
      "sueñas",
      "sueña",
      "soñando",
      "soñaba",
    ],
    ca: [
      "somni",
      "somnis",
      "somiar",
      "somiat",
      "somio",
      "somies",
      "somia",
      "somiant",
    ],
    en: ["dream", "dreams", "dreaming", "dreamt", "dreamed"],
    ja: [
      "夢",
      "ゆめ",
      "夢見る",
      "ゆめみる",
      "夢見て",
      "ゆめみて",
      "夢見た",
      "ゆめみた",
      "夢を見た",
      "ゆめをみた",
    ],
  },
  ({ c, t, count, em, glyph, side, accent }) => {
    const float = ease(0.01, 0.25, t) - ease(0.71, 0.93, t);
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const drift = Math.sin(7.8 * t - 4 * u);
      glyph(i, {
        y: side * em * float * (0.052 + 0.039 * drift),
        rotate: float * 0.045 * drift,
        scale: 1 + float * 0.035 * drift,
        color: tint(0.95 * float, 198, 226, 255),
        shadow: `0 0 ${em * 0.34}px rgba(158,154,255,${0.62 * float})`,
      });
    }

    const flight = Math.sin(turn * t * 1.4);
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 0.5) % 1;
      c.save();
      c.translate(1.04 - 2.08 * u, 0.34 - 0.1 * i);
      c.globalAlpha *= Math.sin(Math.PI * u);
      paper(c, "#b2d7ff", -0.32, -0.03, 0.64, 0.14, 0.07);
      circle(c, "#b2d7ff", -0.04, -0.045, 0.132);
      c.restore();
    }
    c.translate(0.25 * t - 0.125, -0.042 + 0.05 * flight);
    c.rotate(-0.135 + 0.07 * Math.cos(turn * t * 1.4));
    halo(c, accent, 0, 0, 0.445);
    paper(c, "#fff9ec", -0.642, 0.02, 1.27, 0.176, 0.07);
    paper(c, "#ffe9f8", -0.62, -0.105, 0.54, 0.19, 0.087);
    circle(c, "#694062", -0.364, -0.115, 0.22);
    circle(c, "#ffc58f", -0.296, -0.087, 0.181);
    line(
      c,
      "#4a284f",
      0.046,
      [-0.393, -0.093],
      [-0.352, -0.026, -0.294, -0.083],
    );
    line(
      c,
      "#4a284f",
      0.042,
      [-0.227, -0.096],
      [-0.188, -0.048, -0.154, -0.094],
    );
    shape(
      c,
      "#a082ef",
      [-0.196, 0.134],
      [-0.15, -0.24, 0.3, -0.201, 0.55, 0.05],
      [0.58, 0.154],
    );
    line(c, "#dac5ff", 0.101, [-0.2, 0.13], [-0.177, -0.032, -0.054, -0.078]);
    line(c, "#da8451", 0.086, [-0.626, -0.348], [-0.626, 0.294]);
    line(c, "#da8451", 0.086, [0.622, -0.087], [0.622, 0.294]);
    line(c, "#ffb067", 0.107, [-0.626, 0.191], [0.622, 0.191]);
    circle(c, "#ffda6b", -0.626, -0.347, 0.076);
    circle(c, "#ffda6b", 0.622, -0.106, 0.076);
    gleam(c, "#fff1a8", 0.32, -0.279, 0.115 + 0.044 * flight);
    gleam(c, "#ffa7d2", 0.094, -0.293, 0.072 - 0.023 * flight);
  },
);

function instantPrint(c, exposure) {
  paper(c, "#34223f52", -0.385, -0.413, 0.809, 0.904, 0.045);
  paper(c, "#fff6df", -0.397, -0.46, 0.794, 0.92, 0.04);
  paper(c, "#70566a", -0.337, -0.397, 0.674, 0.658, 0.009);
  c.save();
  c.globalAlpha *= exposure;
  paper(
    c,
    gradient(c, 0, -0.4, 0, 0.17, "#788fdd", "#f89889", "#ffdf99"),
    -0.337,
    -0.397,
    0.674,
    0.658,
  );
  circle(c, "#fff4b5", 0.111, -0.126, 0.106);
  shape(
    c,
    "#89618a",
    [-0.337, 0.141],
    [-0.337, -0.111],
    [-0.211, -0.193],
    [0.109, 0.038],
    [0.337, -0.084],
    [0.337, 0.163],
  );
  paper(c, "#62b6bb", -0.337, 0.052, 0.674, 0.209);
  line(c, "#ffdc9d", 0.022, [0.015, 0.087], [0.2, 0.087]);
  line(c, "#ffdc9d", 0.017, [0.063, 0.139], [0.154, 0.139]);
  shape(
    c,
    "#274959",
    [-0.337, 0.261],
    [-0.337, -0.069],
    [-0.196, 0.025],
    [-0.094, 0.158],
    [0.042, 0.261],
  );
  shape(
    c,
    "#3e5662",
    [0.337, 0.261],
    [0.337, 0.102],
    [0.241, 0.132],
    [0.112, 0.261],
  );
  c.restore();
  line(
    c,
    "#b07b76",
    0.034,
    [-0.208, 0.355],
    [-0.007, 0.341],
    [0.069, 0.363],
    [0.196, 0.35],
  );
}

addEffect(
  "memory",
  "#ffbd9c",
  2390,
  {
    es: ["recuerdo", "recuerdos", "memoria", "nostalgia", "memorias"],
    ca: ["record", "records", "memòria", "nostàlgia", "memòries"],
    en: ["memory", "memories", "nostalgia", "flashback", "flashbacks"],
    ja: ["思い出", "おもいで", "記憶", "きおく", "面影", "おもかげ", "想い出"],
  },
  ({ c, t, count, em, glyph, ink, side }) => {
    const eject = ease(0.014, 0.334, t);
    const develop = ease(0.043, 0.565, t);
    const settle = pulse(0.17, 0.335, 0.54, t);
    const leave = ease(0.759, 1, t);
    ink({ scale: 1 + 0.021 * settle, y: -side * em * 0.027 * settle });
    for (let i = 0; i < count; i++) {
      const time = t - ((i + 0.5) / count) * 0.171;
      const warmth = ease(0.045, 0.476, time) * (1 - ease(0.622, 0.829, time));
      glyph(i, { y: -em * 0.034 * warmth, color: tint(warmth, 255, 212, 169) });
    }
    c.translate(
      -0.355 * (1 - eject) - 0.13 * eject + 0.31 * leave,
      -side * (0.17 * (1 - eject) + 0.12 * leave),
    );
    c.rotate(0.245 - 0.385 * eject - 0.105 * settle + 0.39 * leave);
    const size = 0.55 + 0.344 * eject - 0.25 * leave;
    c.scale(size, size);
    c.save();
    c.translate(0.32 * eject, 0.01);
    c.rotate(0.37 * eject);
    paper(c, "#c49789", -0.369, -0.431, 0.74, 0.857, 0.041);
    paper(c, "#524985", -0.325, -0.382, 0.651, 0.62);
    circle(c, "#ffe184", 0.17, -0.22, 0.087);
    circle(c, "#524985", 0.201, -0.257, 0.083);
    shape(
      c,
      "#788fc2",
      [-0.32, 0.23],
      [0.17, -0.028],
      [0.32, 0.114],
      [0.32, 0.23],
    );
    c.restore();
    instantPrint(c, develop);
  },
);

function envelope(c, open, insert, t) {
  const edge = "#df996d";
  const flap = 0.327 * Math.cos(open * Math.PI);
  const left = [-0.535, -0.093],
    right = [0.535, -0.093];
  paper(c, "#b85d51", -0.535, -0.093, 1.07, 0.5, 0.047);
  if (flap < 0) shape(c, "#d37e61", left, [0, -0.093 + flap], right);
  c.save();
  c.translate(0.021 * insert, -0.054 - 0.421 * insert);
  c.rotate(0.06 * insert * Math.sin(9 * t));
  paper(c, "#fff8de", -0.414, 0, 0.828, 0.439, 0.04);
  line(c, "#94aab6", 0.023, [-0.32, 0.106], [-0.019, 0.106]);
  line(c, "#94aab6", 0.023, [-0.32, 0.183], [-0.096, 0.183]);
  line(c, "#94aab6", 0.023, [-0.32, 0.26], [0.043, 0.26]);
  shape(
    c,
    "#f26365",
    [0.203, 0.296],
    [0.149, 0.244, 0.021, 0.145, 0.112, 0.092],
    [0.15, 0.063, 0.197, 0.095, 0.203, 0.13],
    [0.259, 0.032, 0.389, 0.116, 0.3, 0.214],
    [0.203, 0.296],
  );
  c.restore();

  shape(
    c,
    "#ffd799",
    left,
    [0, 0.197],
    right,
    [0.535, 0.378],
    [0.534, 0.406, 0.49, 0.406],
    [-0.49, 0.406],
    [-0.535, 0.406, -0.535, 0.36],
  );
  shape(
    c,
    edge,
    [-0.52, 0.385],
    [-0.135, 0.122],
    [0, 0.175],
    [0.135, 0.122],
    [0.519, 0.385],
  );
  shape(
    c,
    "#ffe4af",
    [-0.528, 0.395],
    [-0.131, 0.157],
    [0, 0.233],
    [0.134, 0.157],
    [0.528, 0.395],
    [0.5, 0.408],
    [-0.5, 0.408],
  );
  for (let i = 0; i < 6; i++) {
    const x = -0.421 + 0.16 * i;
    line(
      c,
      i % 2 ? "#629ebf" : "#e36d61",
      0.036,
      [x, 0.353],
      [x + 0.043, 0.315],
    );
  }
  if (flap > 0) {
    shape(c, "#ffe8be", left, [0, -0.093 + flap], right);
    line(c, edge, 0.025, left, [0, -0.093 + flap], right);
    circle(c, "#cb4848", 0, -0.093 + 0.82 * flap, (0.067 * flap) / 0.327);
  }
}

addEffect(
  "letter",
  "#ffb18e",
  2300,
  {
    es: ["carta", "cartas", "buzón", "postal", "postales", "buzones"],
    ca: ["carta", "cartes", "bústia", "postal", "postals", "bústies"],
    en: [
      "letter",
      "letters",
      "envelope",
      "postcard",
      "postcards",
      "envelopes",
      "mailbox",
    ],
    ja: [
      "手紙",
      "てがみ",
      "封筒",
      "絵葉書",
      "ふうとう",
      "えはがき",
      "葉書",
      "はがき",
      "絵はがき",
    ],
  },
  ({ c, t, em, ink, glyph, count, side, width }) => {
    const arrive = ease(0.01, 0.238, t);
    const leave = ease(0.793, 1, t);
    const open = ease(0.128, 0.305, t) - ease(0.739, 0.888, t);
    const insert = ease(0.227, 0.435, t) - ease(0.643, 0.797, t);
    const tug = pulse(0.271, 0.429, 0.562, t);
    const flight = 1 - arrive + leave;
    const reach = Math.min(0.69, width * 0.29);
    ink({ scaleY: 1 - 0.053 * pulse(0.089, 0.169, 0.259, t) + 0.04 * tug });
    for (let i = 0; i < count; i++) {
      const u = (2 * (i + 0.5)) / count - 1;
      const unfold =
        ease(0.195, 0.408, t - Math.abs(u) * 0.087) - ease(0.635, 0.828, t);
      glyph(i, {
        x: em * 0.044 * u * unfold,
        y: side * em * (0.072 - 0.074 * Math.abs(u)) * unfold,
        rotate: u * 0.045 * unfold,
        color: tint((1 - 0.33 * Math.abs(u)) * unfold, 255, 214, 171),
      });
    }
    c.translate(
      reach * (arrive - 1 + leave),
      -0.054 * (1 - insert) * (1 - flight) - 0.027 * tug,
    );
    c.rotate(-0.31 * (1 - arrive) + 0.265 * leave - 0.04 * insert);
    const size = 0.955 - 0.305 * flight;
    c.scale(size, size);
    envelope(c, open, insert, t);
    c.globalAlpha *= tug;
    line(c, "#ffe0ae", 0.042, [-0.53, -0.253], [-0.615, -0.344]);
    line(c, "#ffe0ae", 0.033, [0.54, -0.201], [0.656, -0.256]);
  },
);

function combination(c, angle, open) {
  c.save();
  c.translate(0, 0.138);
  circle(c, "#12575e", 0, 0.011, 0.239);
  circle(c, "#dbfff3", 0, 0, 0.233);
  circle(c, "#223946", 0, 0, 0.209);
  c.rotate(angle);
  for (let i = 1; i < 10; i++) {
    const a = (turn * i) / 10;
    const point = (r) => [r * Math.sin(a), -r * Math.cos(a)];
    line(c, "#a7d2d6", 0.022, point(0.173), point(i % 2 ? 0.147 : 0.131));
  }
  shape(c, "#ffd575", [-0.047, -0.137], [0, -0.201], [0.047, -0.137]);
  circle(
    c,
    gradient(c, -0.063, -0.079, 0.077, 0.073, "#ffecaf", "#e8933e"),
    0,
    0,
    0.106,
  );
  line(c, "#7f462a", 0.029, [0, -0.064], [0, 0.041]);
  c.globalAlpha *= open;
  circle(c, "#9bffcf", 0, 0, 0.104);
  line(c, "#1e615d", 0.029, [-0.054, -0.005], [-0.014, 0.036], [0.057, -0.047]);
  c.restore();
}

addEffect(
  "secret",
  "#80e8d6",
  2360,
  {
    es: [
      "secreto",
      "secretos",
      "misterio",
      "candado",
      "secreta",
      "secretas",
      "misterios",
    ],
    ca: [
      "secret",
      "secrets",
      "misteri",
      "cadenat",
      "secreta",
      "secretes",
      "misteris",
    ],
    en: ["secret", "secrets", "mystery", "padlock", "secrecy", "secretly"],
    ja: ["秘密", "ひみつ", "内緒", "南京錠", "ないしょ", "なんきんじょう"],
  },
  ({ c, t, em, count, glyph, ink, side, accent }) => {
    const dial =
      -2.22 +
      4.71 * ease(0.009, 0.161, t) -
      3.82 * ease(0.169, 0.302, t) +
      1.33 * ease(0.31, 0.393, t);
    const open = ease(0.388, 0.48, t);
    const recoil = pulse(0.386, 0.476, 0.61, t);
    const leave = ease(0.731, 1, t);
    const squeeze = pulse(0.055, 0.341, 0.478, t);
    ink({
      scaleX: 1 - 0.041 * squeeze + 0.038 * recoil,
      y: side * em * (0.054 * recoil - 0.017 * squeeze),
    });
    for (let i = 0; i < count; i++) {
      const p = i / Math.max(1, count - 1);
      const bounce = pulse(0.351, 0.461, 0.676, t - 0.127 * p);
      glyph(i, {
        y: side * em * 0.047 * bounce,
        rotate: 0.037 * bounce - dial * 0.019 * squeeze,
        color: tint(0.77 * open * (1 - leave) + 0.2 * bounce, 163, 255, 227),
      });
    }
    const arrival = 1 - ease(0, 0.19, t);
    const size = 0.949 - 0.24 * arrival - 0.185 * leave;
    c.translate(-0.036 * recoil, -0.016 * recoil + 0.044 * arrival);
    c.scale(size, size);
    c.rotate(-0.078 * recoil - 0.031 * dial);
    c.save();
    c.translate(-0.18, 0.022);
    c.rotate(-0.86 * open - 0.064 * recoil);
    const steel = gradient(
      c,
      0,
      -0.387,
      0,
      0.014,
      "#e8f3fb",
      "#98adc7",
      "#7290af",
    );
    line(
      c,
      steel,
      0.1,
      [0, 0.039],
      [0, -0.217],
      [0, -0.458, 0.36, -0.458, 0.36, -0.217],
      [0.36, 0.039],
    );
    line(
      c,
      "#fffdf4",
      0.024,
      [-0.012, -0.208],
      [-0.012, -0.344, 0.126, -0.397],
    );
    c.restore();

    paper(c, "#318e93", -0.375, -0.126, 0.75, 0.589, 0.105);
    paper(
      c,
      gradient(c, -0.24, -0.147, 0.214, 0.398, "#bafae2", accent, "#41aba9"),
      -0.375,
      -0.147,
      0.75,
      0.567,
      0.106,
    );
    for (const x of [-0.298, 0.298]) circle(c, "#14757a", x, 0.131, 0.021);
    combination(c, dial, open);
    c.globalAlpha *= pulse(0.389, 0.494, 0.695, t);
    line(c, accent, 0.039, [-0.47, -0.167], [-0.568, -0.192]);
    line(c, "#ffe092", 0.039, [-0.448, -0.248], [-0.511, -0.336]);
    line(c, "#ffe092", 0.043, [0.275, -0.254], [0.34, -0.36]);
    line(c, accent, 0.031, [0.361, -0.195], [0.479, -0.228]);
  },
);

addEffect(
  "goodbye",
  "#acdfff",
  2340,
  {
    es: [
      "adiós",
      "hasta luego",
      "despedida",
      "hasta pronto",
      "me despido",
      "despedidas",
    ],
    ca: [
      "adeu",
      "comiat",
      "a reveure",
      "fins aviat",
      "fins després",
      "adeu-siau",
    ],
    en: [
      "goodbye",
      "farewell",
      "bye",
      "see you soon",
      "good-bye",
      "good bye",
      "see you later",
    ],
    ja: [
      "別れ",
      "さよなら",
      "さようなら",
      "またね",
      "バイバイ",
      "わかれ",
      "お別れ",
      "じゃあね",
      "じゃあまた",
      "おわかれ",
    ],
  },
  ({ c, t, em, width, count, glyph, side, alpha, accent }) => {
    const entrance = ease(0, 0.151, t);
    const exit = ease(0.715, 1, t);
    const wave = entrance - exit;
    const phase = turn * 2.6 * t - 0.901;
    const swing = Math.sin(phase);
    for (let i = 0; i < count; i++) {
      const p = phase - (2.72 * (i + 0.5)) / count;
      glyph(i, {
        y: side * em * wave * (0.03 + 0.061 * Math.sin(p)),
        rotate: 0.068 * wave * Math.cos(p),
        x: 0.025 * wave * em * Math.cos(p),
        color: tint(alpha * (0.73 + 0.18 * Math.sin(p)), 182, 227, 255),
      });
    }
    const travel = ease(0.07, 1, t);
    const step = Math.sin(turn * 3 * t);
    c.translate((travel - 0.44) * Math.min(1.07, width * 0.46), 0.04 * step);
    const scale = 1 - 0.39 * ease(0.38, 1, t);
    c.scale(scale, scale);
    for (const s of [-1, 1]) {
      const foot = 0.08 * s + 0.131 * step * s;
      line(c, "#7b94d0", 0.108, [0.075 * s, 0.142], [foot, 0.37]);
      line(c, "#fff4d7", 0.077, [foot - 0.02, 0.389], [foot + 0.061, 0.389]);
    }
    line(c, accent, 0.052, [-0.218, 0.04], [-0.384, 0.055], [-0.438, 0.23]);
    c.save();
    c.translate(-0.49, 0.235 - 0.042 * step);
    c.rotate(0.255);
    paper(c, "#ef674d", -0.164, -0.19, 0.328, 0.363, 0.063);
    for (const s of [-1, 1]) {
      line(c, "#ffd46c", 0.039, [s * 0.087, -0.153], [s * 0.087, 0.128]);
      circle(c, "#a5b3ce", s * 0.09, 0.192, 0.044);
    }
    c.restore();
    const face = "#ffca92";
    circle(c, face, -0.222, 0.037, 0.068);
    line(c, "#54d6c7", 0.11, [-0.203, 0.024], [0.014, -0.04], [0.27, 0.031]);
    paper(c, "#42c7b8", -0.165, -0.12, 0.33, 0.336, 0.081);
    circle(c, "#844b42", -0.025, -0.265, 0.267);
    circle(c, face, 0, -0.222, 0.224);
    shape(
      c,
      "#783d3b",
      [-0.226, -0.195],
      [-0.264, -0.531, 0.211, -0.609, 0.246, -0.241],
      [0.149, -0.368],
      [-0.017, -0.238, -0.226, -0.195],
    );
    for (const s of [-1, 1]) circle(c, "#382b4a", s * 0.091, -0.192, 0.033);
    line(c, "#8e4439", 0.03, [-0.045, -0.098], [0, -0.045, 0.049, -0.098]);
    c.translate(0.29, 0.039);
    c.rotate(0.51 * swing + 0.472);
    line(c, "#66e5d1", 0.108, [0, 0], [0, -0.204]);
    paper(c, face, -0.09, -0.371, 0.18, 0.212, 0.08);
    line(c, face, 0.057, [-0.062, -0.231], [-0.123, -0.301]);
    line(c, accent, 0.034, [0.124, -0.36], [0.183, -0.307, 0.161, -0.211]);
    line(c, "#fff8d5", 0.03, [0.207, -0.394], [0.263, -0.328, 0.247, -0.268]);
  },
);

function goldBand(c, x, pale, phase, overpass = false) {
  const r = 0.335;
  const start = overpass ? -1.52 : 0;
  const end = overpass ? -0.044 : turn;
  const light = 0.148 * Math.sin(phase);
  const metal = gradient(
    c,
    x - 0.09 + light,
    -0.357,
    x + 0.139 + light,
    0.374,
    ...(pale
      ? ["#f8b451", "#fff8b9", "#e3a345", "#fff5ab", "#e39640"]
      : ["#f69f48", "#fff1a0", "#cd7335", "#ffd671", "#f49f4b"]),
  );
  arc(c, "#713b27", 0.136, x, 0, r, start, end);
  arc(c, metal, 0.106, x, 0, r, start, end);
  arc(c, "#fff4b48c", 0.018, x, 0, r + 0.032, start, end);
  if (!overpass) {
    arc(c, "#fffae1", 0.029, x, 0, r + 0.014, 3.597 + light, 4.183 + light);
    arc(c, "#fff3b1", 0.019, x, 0, r - 0.03, 0.444 + light, 1.263 + light);
  }
}

addEffect(
  "promise",
  "#ffd671",
  2440,
  {
    es: [
      "promesa",
      "promesas",
      "prometo",
      "prometí",
      "prometer",
      "prometes",
      "prometiste",
      "te juro",
      "juramento",
    ],
    ca: [
      "promesa",
      "promeses",
      "prometo",
      "promès",
      "prometre",
      "promets",
      "jurament",
      "t’ho juro",
    ],
    en: ["promise", "promises", "promised", "vow", "vows", "i swear"],
    ja: [
      "約束",
      "やくそく",
      "誓い",
      "ちかいを",
      "誓う",
      "ちかう",
      "約束して",
      "やくそくして",
    ],
  },
  ({ c, t, em, side, width, count, glyph, ink, accent }) => {
    const approach = ease(0.048, 0.43, t);
    const settle = pulse(0.325, 0.437, 0.617, t);
    const leave = ease(0.765, 1, t);
    const joined = approach * (1 - leave);
    const spread = Math.min(0.85, 0.377 + width * 0.22);
    const offset = lerp(spread, 0.229, approach) - 0.035 * settle;
    const size = 0.719 + 0.273 * ease(0, 0.292, t) - 0.238 * leave;

    ink({
      scaleX: 1 - 0.026 * joined,
      shadow: `0 0 ${0.272 * em}px rgba(255,192,88,${0.49 * joined})`,
    });
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count - 0.5;
      const p = t - Math.abs(u) * 0.283;
      const pull = pulse(0.281, 0.439, 0.704, p);
      glyph(i, {
        x: -0.121 * em * u * pull,
        y: em * side * (0.076 * pull - 0.021 * pulse(0.511, 0.638, 0.773, p)),
        rotate: 0.076 * u * pull,
        color: tint(0.731 * joined + 0.231 * pull, 255, 224, 144),
      });
    }

    c.scale(size, size);
    c.rotate(
      0.107 * (1 - approach) - 0.147 * approach - 0.104 * settle + 0.23 * leave,
    );
    c.save();
    c.globalAlpha *= joined;
    halo(c, accent, 0, 0, 0.372);
    c.restore();
    goldBand(c, -offset, true, t * 8);
    goldBand(c, offset, false, t * 8 + 2);
    goldBand(c, -offset, true, t * 8, true);

    const shine = pulse(0.337, 0.501, 0.769, t);
    const a = -0.987 + 0.558 * ease(0.351, 0.739, t);
    gleam(
      c,
      "#fffde4",
      offset + 0.346 * Math.cos(a),
      0.346 * Math.sin(a),
      0.156 * shine,
    );
    gleam(
      c,
      "#ffdc7b",
      offset + 0.453 * Math.cos(a),
      0.345 * Math.sin(a) - 0.111,
      0.068 * shine,
    );
  },
);

function seed(c, x, y, angle, length, loose) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const stem = loose ? "#ffe1a8" : "#e2ffd5";
  const tuft = loose ? "#ffffe4" : "#fffed5";
  line(
    c,
    stem,
    loose ? 0.039 : 0.029,
    [0, 0],
    [0.021, -length * 0.53, 0, -length],
  );
  if (loose) line(c, "#db9b58", 0.04, [0, 0.023], [0.005, -0.025]);
  const r = loose ? 0.124 : 0.083;
  for (let i = -1; i <= 1; i++) {
    const angle = 1.1 * i;
    const tipX = r * Math.sin(angle),
      tipY = -length - r * Math.cos(angle);
    line(
      c,
      tuft,
      loose ? 0.037 : 0.032,
      [0, -length],
      [tipX * 0.826, -length - 0.022, tipX, tipY],
    );
  }
  c.restore();
}

addEffect(
  "wish",
  "#faf3b4",
  2580,
  {
    es: [
      "deseo",
      "deseos",
      "anhelo",
      "ojalá",
      "pedir un deseo",
      "pide un deseo",
    ],
    ca: ["desig", "desitjos", "anhel", "desitjo", "tant de bo"],
    en: ["wish", "wishes", "wishing", "wished"],
    ja: [
      "願い",
      "ねがい",
      "願う",
      "ねがう",
      "願って",
      "ねがって",
      "願い事",
      "ねがいごと",
    ],
  },
  ({ c, t, width, em, count, glyph, ink, accent }) => {
    const grow = ease(0, 0.205, t);
    const breath = pulse(0.106, 0.36, 0.684, t);
    const end = ease(0.773, 1, t);
    const span = Math.min(1.26, 0.82 + width * 0.2);
    const base = -0.52 * span;
    const sway = 0.192 * breath - 0.045 * Math.sin(10 * t) + 0.043 * end;
    const x = base + sway,
      y = -0.101 + 0.057 * breath + 0.185 * (1 - grow);
    ink({ x: 0.038 * em * breath, rotate: -0.014 * breath });
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const time = t - 0.348 * u;
      const lift = pulse(0.203, 0.365, 0.595, time);
      glyph(i, {
        x: 0.052 * em * lift,
        y: -0.073 * em * lift + 0.02 * em * pulse(0.134, 0.229, 0.355, time),
        rotate: 0.058 * lift,
        color: tint(lift, 255, 255, 211),
      });
    }

    line(
      c,
      "#a9dc69",
      0.062,
      [base - 0.129, 0.416],
      [base - 0.074, 0.26, x + 0.073, 0.186, x, y],
    );
    shape(
      c,
      "#a7df73",
      [base - 0.079, 0.326],
      [base - 0.278, 0.303, base - 0.29, 0.107],
      [base - 0.095, 0.13, base - 0.079, 0.326],
    );
    shape(
      c,
      "#56ab72",
      [base - 0.109, 0.37],
      [base + 0.04, 0.226, base + 0.18, 0.264],
      [base + 0.123, 0.375, base - 0.109, 0.37],
    );
    halo(c, accent, x, y, 0.327);
    const scale = 0.46 + 0.54 * grow - 0.24 * end;
    for (let i = 0; i < 15; i++) {
      const a = (i * turn) / 15 - 0.263 + 0.225 * sway;
      const moving = i > 0 && i < 7;
      const takeoff = 0.174 + (i - 1) * 0.079;
      const flight = moving ? clamp((t - takeoff) / 0.519) : 0;
      const drift = 1 - (1 - flight) ** 1.64;
      const sx = x + 0.043 * Math.sin(a),
        sy = y - 0.043 * Math.cos(a);
      const finalX = 0.6 * span + 0.114 * Math.sin(5 * i);
      const finalY = 0.096 + 0.173 * Math.cos(3.87 * i);
      const height =
        0.082 * Math.sin(8.2 * flight + i) * Math.sin(flight * Math.PI);
      const tilt = lerp(
        a,
        0.465 + 0.402 * Math.sin(i + 6 * flight),
        ease(0, 0.318, flight),
      );
      const len = (0.198 + 0.03 * Math.sin(i * 3.69)) * scale;
      c.save();
      c.globalAlpha *= 1 - ease(0.65, 1, flight);
      seed(
        c,
        lerp(sx, finalX, drift),
        lerp(sy, finalY, drift) + height,
        tilt,
        len,
        flight > 0.08,
      );
      c.restore();
    }
    circle(c, "#eda953", x, y, 0.074 * scale);
    circle(c, "#ffee9c", x - 0.012, y - 0.019, 0.044 * scale);
  },
);

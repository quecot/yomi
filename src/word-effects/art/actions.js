const { sin, cos, PI } = Math;
const tau = PI * 2;
const dark = "#302335",
  cream = "#fff4cd";
function ease(a, b, t) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}
function pulse(a, b, c, t) {
  return ease(a, b, t) * (1 - ease(b, c, t));
}
function layer(c, x, y, angle, paint) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  paint();
  c.restore();
}
function shape(c, fill, stroke, width, ...points) {
  c.beginPath();
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function line(c, color, weight, ...points) {
  shape(c, null, color, weight, ...points);
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function glint(c, x, y, r) {
  shape(
    c,
    cream,
    null,
    0,
    [x, y - r],
    [x + 1, y - 1, x + r, y],
    [x + 1, y + 1, x, y + r],
    [x - 1, y + 1, x - r, y],
    [x - 1, y - 1, x, y - r],
  );
}
function action(id, color, duration, words, paint) {
  return {
    id,
    color,
    duration,
    words,
    draw(args) {
      const { ctx: c, t, em, w } = args;
      const visible = ease(0, 0.125, t) * (1 - ease(0.83, 1, t));
      if (!visible) return;
      c.save();
      c.scale(em / 100, em / 100);
      c.lineCap = c.lineJoin = "round";
      c.globalAlpha *= visible;
      paint(c, args, (50 * w) / em, visible);
      c.restore();
    },
  };
}

const jump = action(
  "jump",
  "#a1ec64",
  1900,
  {
    es: [
      "saltar",
      "salta",
      "saltas",
      "salto",
      "saltamos",
      "saltando",
      "yo salté",
    ],
    ca: ["saltar", "salta", "saltes", "salto", "saltem", "saltant"],
    en: ["jump", "jumped", "jumps", "jumping", "leap", "leaping", "leapt"],
    ja: [
      "跳ぶ",
      "跳んで",
      "跳んだ",
      "跳び越す",
      "とびこす",
      "跳ねる",
      "はねる",
      "跳ねて",
      "はねて",
      "ジャンプ",
    ],
  },
  (c, { t, ink, em, accent }, half) => {
    const push = pulse(0.02, 0.165, 0.255, t) + pulse(0.69, 0.765, 0.86, t);
    const lift = Math.max(0, 1 - ((t - 0.48) / 0.245) ** 2);
    const kick = pulse(0.215, 0.39, 0.71, t);
    const bed =
      11 * push -
      5 * pulse(0.21, 0.28, 0.38, t) -
      3 * pulse(0.79, 0.86, 0.95, t);
    ink({
      y: em * (0.044 * push - 0.13 * lift),
      scaleY: 1 - 0.09 * push + 0.045 * lift,
      scaleX: 1 + 0.04 * push - 0.015 * lift,
      rotate: 0.036 * lift * sin(tau * t),
    });
    const span = Math.min(78, half + 33);
    oval(c, "#235450", 0, 150, span * 0.86, 4);
    for (const side of [-1, 1]) {
      line(
        c,
        "#86b7cd",
        5,
        [side * span * 0.78, 132],
        [side * span * 0.86, 149],
      );
      line(
        c,
        "#ffae85",
        6,
        [side * span * 0.88, 149],
        [side * span * 0.78, 149],
      );
    }
    shape(
      c,
      "#365788",
      "#6ee8e0",
      4,
      [-span, 130],
      [0, 116 + bed * 2, span, 130],
      [0, 147 + bed * 2, -span, 130],
    );
    oval(c, "#21385b", 0, 131 + bed, 31 - 13 * lift, 4 - 2 * lift);
    layer(c, 0, 105 - 34 * lift + bed + 6 * push, -0.09 * lift, () => {
      c.scale(1 + 0.14 * push, 1 - 0.26 * push + 0.04 * kick);
      for (const side of [-1, 1]) {
        const toe = side * (32 + 20 * kick);
        line(
          c,
          "#6cc958",
          11,
          [side * 19, 13],
          [side * 41, 1 - 4 * kick],
          [toe, 21 + 11 * kick],
        );
        oval(c, accent, toe + side * 4, 21 + 11 * kick, 10, 4, side * 0.14);
      }
      oval(c, "#5db459", 0, 8, 29, 18);
      oval(c, "#fff0a4", 0, 12, 20, 13);
      oval(c, accent, 0, -5, 33, 20);
      for (const side of [-1, 1]) {
        const x = side * 19;
        oval(c, accent, x, -19, 13);
        oval(c, cream, x, -19, 9.5);
        oval(c, dark, x, -20, 5, 5 - 4 * push);
        oval(c, "#ff8c83", side * 24, -3, 5, 3);
        line(
          c,
          accent,
          6,
          [side * 21, 7],
          [side * (15 + 26 * kick), 17 - 32 * kick],
        );
        oval(c, "#cffa80", side * (15 + 26 * kick), 17 - 32 * kick, 5, 4);
      }
      line(c, dark, 3.3, [-10, -5], [0, 3 + 6 * kick, 10, -5]);
    });
  },
);

const run = action(
  "run",
  "#ffc358",
  2140,
  {
    es: [
      "correr",
      "corro",
      "corres",
      "corre",
      "corremos",
      "corriendo",
      "corrimos",
    ],
    ca: ["córrer", "corro", "corres", "corre", "corrent", "correm"],
    en: ["run", "running", "ran", "runs"],
    ja: [
      "走る",
      "はしる",
      "走って",
      "はしって",
      "走った",
      "はしった",
      "走り出す",
      "はしりだす",
      "走り出した",
      "はしりだした",
      "走ってる",
      "はしってる",
    ],
  },
  (c, { t, em, ink, glyph, count, accent }, half, fade) => {
    const phase = (t - 0.48) * tau * 3.25;
    const stride = cos(phase);
    const x = (ease(0.08, 0.89, t) * 2 - 1) * Math.max(12, half - 42);
    const y = 96 - 6 * stride;
    ink({
      x: em * 0.064 * fade,
      rotate: -0.038 * fade,
      scaleX: 1 + 0.022 * stride * fade,
    });
    for (let i = 0; i < count; i++) {
      const step = Math.max(0, sin(phase * 2 - i * 0.83));
      glyph(i, { y: -em * 0.059 * step * fade, rotate: 0.044 * step * fade });
    }
    oval(c, "#64422e", x, 144, 42 - 8 * stride, 3.5);
    layer(c, x, y, 0, () => {
      const flick = 9 * sin(phase);
      line(c, accent, 7, [-26, -2], [-53, -24, -72, 13, -85, -12 + flick]);
      line(
        c,
        "#ac5d40",
        8,
        [-77, -5 + flick * 0.63],
        [-82, -6 + flick, -85, -12 + flick],
      );
      for (const depth of [-1, 1]) {
        const a = phase + (depth < 0 ? -0.95 : 0);
        const fur = depth < 0 ? "#cb6c41" : accent;
        for (const side of [-1, 1]) {
          const reach = cos(a);
          const kneeX = side * (22 + 14 * reach) + 6;
          const footX = side * (22 + 39 * reach);
          const footY = 29 - 10 * reach + side * 5 * sin(a);
          line(
            c,
            fur,
            10,
            [side * 22, 5],
            [kneeX, 17 + 5 * sin(a)],
            [footX, footY],
          );
          oval(c, fur, footX + 3, footY, 8, 4, -side * 0.25 * reach);
        }
        if (depth === -1) {
          shape(
            c,
            accent,
            null,
            0,
            [-34, 4],
            [-33, -24, 8, -9 + 9 * stride, 29, -16],
            [46, -14, 32, 19, 15, 14],
            [-5, 6, -25, 29, -34, 4],
          );
          shape(
            c,
            cream,
            null,
            0,
            [-19, 11],
            [1, 9, 27, 1],
            [25, 19, 6, 11, -19, 14],
          );
        }
      }
      for (const [sx, sy] of [
        [-25, -4],
        [-13, 3],
        [-7, -6],
        [6, 0],
        [20, -6],
      ])
        oval(c, "#653835", sx, sy, 3.5, 3);
      layer(c, 36, -12, -0.09 * sin(phase), () => {
        oval(c, "#a24c35", 7, -14, 7);
        oval(c, accent, -11, -13, 8);
        oval(c, dark, -11, -13, 4.5);
        oval(c, accent, 1, 0, 18, 16);
        oval(c, cream, 13, 6, 13, 8);
        oval(c, dark, 23, 2, 4, 3);
        line(c, dark, 3, [6, -3], [4, 6, 9, 11]);
        oval(c, dark, 7, -4, 3.5);
        oval(c, dark, -6, 2, 2.7);
      });
    });
  },
);

const swim = action(
  "swim",
  "#4dddda",
  2280,
  {
    es: ["nadar", "nado", "nadas", "nadando", "nadamos", "nadé"],
    ca: ["nedar", "nedo", "nedes", "neda", "nedant", "nedàvem", "nedem"],
    en: ["swim", "swam", "swimming", "swims"],
    ja: [
      "泳ぐ",
      "およぐ",
      "泳いで",
      "およいで",
      "泳いだ",
      "およいだ",
      "泳いでる",
      "およいでる",
    ],
  },
  (c, { t, glyph, count, em, accent }, half, fade) => {
    const phase = (t - 0.48) * tau * 2.1;
    const span = Math.min(half + 30, 130);
    const advance = (2 * ease(0.04, 0.95, t) - 1) * Math.max(13, span - 78);
    for (let i = 0; i < count; i++) {
      const ripple = phase - i * 0.86;
      glyph(i, {
        y: -0.067 * em * fade * cos(ripple),
        rotate: -0.038 * fade * sin(ripple),
      });
    }
    for (let n = -Math.floor(span / 18); n <= Math.floor(span / 18); n++) {
      const dy = 2.5 * sin(phase - n * 0.65);
      oval(c, n % 2 ? "#e76157" : "#fff4cb", 18 * n, 145 + dy, 8, 5);
    }
    layer(c, advance, 120, 0, () => {
      const lift = Math.max(0, cos(phase));
      const reach = sin(phase);
      oval(c, "#257dba", 0, 5, span * 0.79, 13);
      const back = Math.max(0, -cos(phase));
      const farHand = 6 - reach * 52;
      line(
        c,
        "#dd6c4d",
        13,
        [-5, -3],
        [-25 - reach * 24, -4 - 39 * back],
        [farHand, 4 - 18 * back],
      );
      oval(c, "#ffad68", farHand + 4, 4 - 18 * back, 10, 5, 0.34);
      oval(c, "#fb8252", -14, -1, 42, 11, -0.04);
      layer(c, 29, -19 - 8 * lift, -0.24 * lift, () => {
        c.scale(1.23, 1.23);
        oval(c, "#ffb479", 0, 0, 21, 20);
        shape(
          c,
          "#fc5a67",
          null,
          0,
          [-19, 10],
          [-34, -19, 9, -37, 21, -10],
          [-1, -11, -5, 8],
          [-10, 18, -19, 10],
        );
        line(c, "#ffcf8c", 4, [-17, -10], [-12, -19, 0, -18]);
        line(c, dark, 5, [-21, -1], [20, -5]);
        oval(c, dark, 7, -3, 12, 9);
        oval(c, "#65edf3", 7, -3, 8, 5.5);
        oval(c, cream, 10, -5, 3, 1.5, -0.5);
        oval(c, "#ffb479", 20, 3, 5, 4);
        oval(c, dark, 15, 10, 4, 2.7);
      });
      const elbowX = -38 + reach * 30;
      const elbowY = -4 - 39 * lift;
      const palmX = -7 + reach * 62;
      const palmY = 4 - 24 * lift;
      line(
        c,
        "#ce623f",
        15,
        [-13, -1],
        [elbowX, elbowY + 2],
        [palmX, palmY + 2],
      );
      line(c, "#ffb479", 14, [-13, -3], [elbowX, elbowY], [palmX, palmY]);
      oval(c, "#ffc18a", palmX + 4, palmY, 11, 6, 0.44);
      for (let i = 0; i < 3; i++) {
        const q = (t * 2.1 + i * 0.31) % 1;
        oval(c, accent, -42 - 31 * q, -35 * sin(PI * q), 3.5, 6, -0.48);
      }
      shape(
        c,
        accent,
        null,
        0,
        [-span * 0.84, 1],
        [-38, -8, -20, 1],
        [5, 10, 22, 1],
        [42, -8, span * 0.84, 1],
        [43, 18, 14, 11],
        [-21, 6, -38, 20, -span * 0.84, 1],
      );
      line(c, "#c5fff6", 4, [-53, 0], [-35, -5, -17, 3]);
      line(c, "#c5fff6", 4, [24, 1], [38, -6, 52, -2]);
    });
  },
);

const fall = action(
  "fall",
  "#ff927a",
  2100,
  {
    es: [
      "caer",
      "caigo",
      "caes",
      "cayendo",
      "cae",
      "caen",
      "caí",
      "cayó",
      "caerme",
    ],
    ca: ["caure", "caic", "caus", "caient", "cau", "cauen", "caigut"],
    en: [
      "tumble",
      "falling",
      "falls",
      "fell",
      "fallen",
      "fall down",
      "i fall",
      "you fall",
      "we fall",
    ],
    ja: [
      "落ちる",
      "おちる",
      "落ちて",
      "おちて",
      "落ちた",
      "おちた",
      "落ちていく",
      "おちていく",
      "転ぶ",
      "ころぶ",
    ],
  },
  (c, { t, count, glyph, em, accent }, half, fade) => {
    const width = Math.min(2 * half + 84, 257);
    const size = Math.min(width / 210, 1.13);
    const toppling = (u) => {
      const start = 0.11 + 0.51 * u;
      return (
        ease(start, start + 0.21, t) -
        0.07 * pulse(start + 0.21, start + 0.25, start + 0.3, t)
      );
    };
    for (let i = 0; i < count; i++) {
      const f = toppling(count === 1 ? 0.5 : i / (count - 1));
      glyph(i, {
        y: em * 0.066 * f * fade,
        rotate: fade * (0.072 * f + 0.1 * sin(f * PI)),
        scaleY: 1 - 0.06 * f * fade,
      });
    }
    layer(c, -95 * size, 143, 0, () => {
      c.scale(size, size);
      const colors = [accent, cream, "#6cddd1", cream, accent];
      for (let i = 4; i >= 0; i--) {
        const roll = toppling(i / 4);
        const pivot = i * 34 + 17;
        oval(c, "#60444e", pivot - 10 + roll * 31, 2, 20 + 11 * roll, 4);
        layer(c, pivot, 0, roll * (i === 4 ? PI / 2 : 1.03), () => {
          shape(
            c,
            "#954454",
            null,
            0,
            [-20, 0],
            [-26, -4],
            [-26, -61],
            [-20, -65],
            [-5, -61],
            [-5, -1],
          );
          line(c, colors[i], 21, [-10.5, -54], [-10.5, -10.5]);
          shape(
            c,
            colors[i],
            null,
            0,
            [-21, -57],
            [0, -57],
            [0, -3],
            [-21, -3],
          );
          line(c, "#64424b", 2.6, [-18, -32], [-3, -32]);
          const pips = (v, y) => {
            if (v % 2) oval(c, dark, -10.5, y, 3.2);
            if (v > 1) {
              oval(c, dark, -15, y - 7, 3);
              oval(c, dark, -6, y + 7, 3);
            }
          };
          pips(1 + (i % 3), -48);
          pips(1 + ((i + 2) % 3), -16);
        });
      }
    });
  },
);

const crack = action(
  "break",
  "#62d4fc",
  2250,
  {
    es: [
      "romper",
      "rompo",
      "rompes",
      "rompe",
      "rompió",
      "rompiste",
      "rompiendo",
      "quiebra",
    ],
    ca: [
      "trencar",
      "trenco",
      "trenques",
      "trenca",
      "trenquen",
      "trencant",
      "trencat",
      "trencada",
    ],
    en: [
      "break",
      "breaks",
      "breaking",
      "broke down",
      "broke apart",
      "shatter",
      "shatters",
      "shattered",
      "shattering",
    ],
    ja: [
      "壊れる",
      "こわれる",
      "壊れた",
      "こわれた",
      "壊れて",
      "こわれて",
      "壊す",
      "こわす",
      "壊して",
      "こわして",
      "割れる",
      "われる",
      "割れた",
      "われた",
    ],
  },
  (c, { t, em, count, glyph, ink, accent }, half, fade) => {
    const split = ease(0.21, 0.43, t) * (1 - ease(0.58, 0.76, t));
    const impact = pulse(0.17, 0.22, 0.28, t) + pulse(0.73, 0.765, 0.83, t);
    const bind = ease(0.69, 0.84, t);
    ink({
      scaleY: 1 - 0.08 * impact,
      y: em * 0.045 * impact,
      rotate: count === 1 ? -0.085 * split : 0,
    });
    for (let i = 0; i < count; i++) {
      const dir = Math.sign(i - (count - 1) / 2);
      glyph(i, { x: dir * 0.09 * em * split, rotate: dir * 0.055 * split });
    }
    const fracture = [
      [-3, -39],
      [5, -21],
      [-8, -7],
      [9, 7],
      [-5, 20],
      [3, 39],
    ];
    oval(c, "#304769", 0, 145, 43 + 17 * split, 4);
    for (const side of [-1, 1]) {
      layer(
        c,
        side * 21 * split,
        106 - 9 * split + side * 4 * split,
        0.34 * side * split,
        () => {
          const p = (n) => n * side;
          shape(
            c,
            side < 0 ? accent : "#419edb",
            "#285b99",
            2,
            ...fracture,
            [p(20), 39],
            [p(20), 33],
            [p(45), 17, p(39), -1, p(23), -14],
            [p(11), -24, p(19), -35],
            [p(20), -39],
          );
          shape(
            c,
            "#225795",
            null,
            0,
            [p(35), 2],
            [p(29), 4, 6.6, 5],
            [9, 7],
            [-0.7, 16],
            [p(30), 15, p(35), 11],
          );
          line(c, cream, 4, [-2, -37], [p(21), -37]);
          line(c, cream, 4, [3, 37], [p(21), 37]);
          line(c, "#bff9ff", 3, [p(10), -15], [p(20), -10, p(27), -1]);
          oval(c, cream, p(21), 9, 3);
          line(c, "#e6ffff", 2, ...fracture);
          if (bind) line(c, "#ffc65d", 4.5 * bind, ...fracture);
        },
      );
      const drift = Math.min(half + 18, 87);
      if (split > 0)
        layer(
          c,
          side * drift * split,
          102 - 26 * sin(PI * split) - 14 * side * split,
          side * split * 3,
          () => {
            c.scale(split, split);
            shape(c, cream, null, 0, [-6, -8], [8, -3], [0, 9]);
            shape(c, accent, null, 0, [1, 17], [9, 18], [5, 26]);
          },
        );
    }
    if (bind) glint(c, 1, 129 - 52 * bind, 16 * sin(bind * PI));
  },
);

const search = action(
  "search",
  "#86e1fc",
  2440,
  {
    es: [
      "busco",
      "buscar",
      "buscando",
      "buscas",
      "busca",
      "busqué",
      "buscarte",
      "buscándote",
    ],
    ca: [
      "busco",
      "buscar",
      "buscant",
      "busques",
      "busca",
      "buscar-te",
      "buscant-te",
      "cercar",
      "cerco",
      "cerques",
    ],
    en: [
      "search",
      "searches",
      "searching",
      "searched",
      "look for",
      "looks for",
      "looking for",
      "looked for",
    ],
    ja: [
      "探す",
      "さがす",
      "探して",
      "さがして",
      "探した",
      "さがした",
      "探してる",
      "さがしてる",
      "探している",
      "さがしている",
    ],
  },
  (c, { t, em, count, glyph, accent }, half, fade) => {
    const range = Math.min(100, half * 0.78);
    const bug =
      range * (-0.83 + 1.06 * ease(0.11, 0.4, t) - 1.05 * ease(0.68, 0.9, t));
    const lens =
      range * (-0.94 + 1.17 * ease(0.18, 0.46, t) - 0.85 * ease(0.76, 0.99, t));
    const y = 97 + 8 * sin(tau * (t - 0.48));
    const focus = 1 - ease(6, 37, Math.abs(bug - lens));
    for (let i = 0; i < count; i++) {
      const dx = (((i + 0.5) / count) * 2 - 1) * half - lens;
      const amount = fade * Math.exp((-dx * dx) / 950);
      glyph(i, { scale: 1 + 0.116 * amount, y: -em * 0.052 * amount });
    }
    layer(c, lens, y, -0.3 * sin(tau * (t - 0.48)), () => {
      line(c, "#513346", 17, [21, 21], [49, 49]);
      line(c, "#ee7c46", 12, [24, 24], [48, 48]);
      line(c, "#ffd483", 5, [21, 29], [29, 21]);
      line(c, "#ffbc71", 3, [33, 30], [47, 44]);
      oval(c, "#215482", 0, 0, 37);
      oval(c, accent, 0, -2, 35);
      oval(c, "#143453", 0, -2, 29);
      oval(c, "#286484", 0, -2, 26);
      line(c, "#d8feff", 4, [-21, -8], [-18, -19, -6, -22]);
    });
    layer(
      c,
      bug,
      99 + 3 * sin(8 * PI * t),
      0.14 * sin(11 * PI * t) + PI * ease(0.56, 0.68, t),
      () => {
        c.scale(0.53 + 0.51 * focus, 0.53 + 0.51 * focus);
        for (const side of [-1, 1]) {
          line(c, cream, 2.5, [13, side * 4], [20, side * 10]);
          for (const x of [-10, -2, 6])
            line(c, dark, 3, [x, 8 * side], [x - 3, 15 * side]);
        }
        oval(c, dark, 10, 0, 8, 9);
        oval(c, "#ff554d", -3, 0, 15, 13);
        line(c, dark, 2, [-16, 0], [10, 0]);
        for (const side of [-1, 1]) {
          oval(c, dark, -7, side * 6, 3.3);
          oval(c, dark, 3, side * 5, 2.8);
          oval(c, cream, 12, side * 4, 1.8);
        }
      },
    );
  },
);

const escape = action(
  "escape",
  "#c6b6ff",
  2380,
  {
    es: [
      "escapar",
      "escapas",
      "escapa",
      "escapo",
      "escapamos",
      "escaparme",
      "huir",
      "huye",
      "huyo",
      "huyes",
      "huimos",
    ],
    ca: [
      "escapar",
      "escapes",
      "escapa",
      "escapo",
      "escapem",
      "fugir",
      "fuig",
      "fujo",
      "fugim",
    ],
    en: [
      "escape",
      "escapes",
      "escaped",
      "escaping",
      "flee",
      "fleeing",
      "fled",
      "run away",
      "running away",
      "runs away",
      "ran away",
    ],
    ja: [
      "逃げる",
      "にげる",
      "逃げて",
      "にげて",
      "逃げた",
      "にげた",
      "逃げよう",
      "にげよう",
      "逃げ出す",
      "にげだす",
    ],
  },
  (c, { t, em, ink, accent }, half, fade) => {
    const pry = ease(0.15, 0.43, t) * (1 - ease(0.72, 0.86, t));
    const pop = pulse(0.26, 0.48, 0.81, t);
    const dash = ease(0.56, 0.85, t);
    const wobble = pulse(0.76, 0.86, 0.98, t) * sin((t - 0.76) * 47);
    ink({
      scaleX: 1 + 0.045 * pry - 0.024 * wobble,
      x: em * fade * (0.1 * dash - 0.045 * pop),
      y: -0.048 * em * pop,
      rotate: -0.049 * pop,
    });
    const bars = () => {
      for (const side of [-1, 1]) {
        const bend = side * (16 + 43 * pry + 7 * wobble);
        const bar = [
          [side * 16, 63],
          [bend, 73, bend, 131, side * 16, 144],
        ];
        line(c, "#605477", 10, ...bar);
        line(c, accent, 5, ...bar);
        line(c, "#8582b3", 8, [side * 64, 63], [side * 64, 144]);
      }
      for (const y of [61, 146]) {
        line(c, "#736b9c", 9, [-70, y], [70, y]);
        line(c, "#d9d4ff", 3, [-70, y - 3], [70, y - 3]);
        for (const x of [-63, 63]) oval(c, dark, x, y, 2.5);
      }
    };
    const raccoon = () =>
      layer(
        c,
        Math.min(half + 14, 102) * dash,
        107 - 10 * pop + 6 * dash,
        -0.19 * pop + 0.3 * dash,
        () => {
          const scale = (0.82 + 0.38 * pop) * (1 - ease(0.69, 0.88, t));
          c.scale(scale, scale);
          for (const side of [-1, 1]) {
            shape(
              c,
              "#bbb5cf",
              dark,
              2,
              [side * 9, -14],
              [side * 29, -40, side * 31, -29],
              [side * 29, 1],
            );
            oval(c, "#735673", side * 23, -17, 5, 9, side * 0.36);
          }
          shape(
            c,
            "#a4a4bc",
            null,
            0,
            [-36, 9],
            [-28, -34, 28, -34, 36, 9],
            [18, 28, -18, 28, -36, 9],
          );
          for (const side of [-1, 1]) {
            oval(c, dark, side * 17, 3, 18, 10, side * 0.42);
            oval(c, cream, side * 13 + 2, 2, 4.8);
            oval(c, dark, side * 13 + 3, 2, 2.3);
            oval(c, "#d9d1e6", side * 29, 22, 9, 7);
            line(c, "#807994", 2, [side * 30, 22], [side * 30, 28]);
          }
          oval(c, cream, 0, 14, 14, 10);
          oval(c, dark, 2, 10, 6, 4);
          line(c, dark, 2, [1, 17], [4, 20, 8, 16]);
        },
      );
    if (t < 0.405) {
      raccoon();
      bars();
    } else {
      bars();
      raccoon();
    }
  },
);

const win = action(
  "win",
  "#ffce58",
  2200,
  {
    es: [
      "ganar",
      "gano",
      "tú ganas",
      "ganamos",
      "gané",
      "ganaste",
      "ganando",
      "victoria",
    ],
    ca: [
      "guanyar",
      "guanyo",
      "guanyes",
      "guanyem",
      "guanyat",
      "guanyant",
      "victòria",
    ],
    en: ["win", "wins", "winning", "won", "winner", "winners", "victory"],
    ja: [
      "勝つ",
      "勝とう",
      "勝った",
      "勝って",
      "勝ちたい",
      "かちたい",
      "勝利",
      "しょうり",
      "勝者",
    ],
  },
  (c, { t, em, ink, glyph, count, accent }, half, fade) => {
    const hoist = ease(0.16, 0.44, t);
    const settle = ease(0.44, 0.62, t);
    const lift = 1.22 * hoist - 0.22 * settle;
    const dip = pulse(0.04, 0.165, 0.255, t);
    const tilt = 0.13 * sin((t - 0.3) * 13) * (1 - ease(0.42, 0.77, t));
    ink({
      y: em * fade * (0.05 * dip - 0.105 * lift),
      scale: 1 + 0.038 * lift * fade,
    });
    for (let i = 0; i < count; i++) {
      const q = t - 0.37 - (i * 0.19) / count;
      glyph(i, { y: -em * 0.051 * pulse(0, 0.1, 0.24, q) });
    }
    for (const side of [-1, 1]) {
      layer(c, side * 31, 94 - lift * 20, side * 0.14, () => {
        const x = side * (18 + 9 * lift);
        const curve = 8 * sin(14 * t + side);
        shape(
          c,
          side < 0 ? "#ff636c" : "#4edac1",
          null,
          0,
          [0, 0],
          [x, 12, x + curve, 34, x + side * 7, 53],
          [x, 46],
          [x - side * 6, 55],
          [x - side * 15 + curve, 31, x - side * 7, 18, 0, 10],
        );
      });
      const flash = pulse(0.23, 0.48, 0.73, t);
      glint(c, side * Math.min(half + 26, 80), 85 - 11 * side, 13 * flash);
      glint(c, side * Math.min(half + 20, 70), 119 + 5 * side, 7 * flash);
    }
    layer(c, 0, 118 - 25 * lift + 6 * dip, tilt, () => {
      c.scale(0.69 + 0.31 * hoist, 0.69 + 0.31 * hoist);
      for (const side of [-1, 1]) {
        line(
          c,
          "#e89334",
          8,
          [side * 29, -24],
          [side * 65, -35, side * 45, 11, side * 19, 9],
        );
        line(c, cream, 3, [side * 29, -26], [side * 50, -32, side * 47, -17]);
      }
      line(c, "#f5a33c", 13, [0, 15], [0, 37]);
      line(c, cream, 3, [-3, 21], [-3, 34]);
      shape(c, accent, null, 0, [-33, -28], [-32, 35, 32, 35, 33, -28]);
      shape(
        c,
        "#e69129",
        null,
        0,
        [24, -28],
        [24, -3, 14, 18, -4, 19],
        [17, 23, 33, 3, 33, -28],
      );
      line(c, cream, 5, [-22, -19], [-21, -3, -13, 4]);
      oval(c, "#fceca1", 0, -29, 36, 6);
      oval(c, "#c77b32", 0, -29, 29, 3);
      glint(c, 5, -7, 11);
      oval(c, accent, 0, 36, 18, 5);
      line(c, "#a95937", 12, [-19, 44], [19, 44]);
      line(c, accent, 6, [-10, 44], [10, 44]);
    });
  },
);

export default [jump, run, swim, fall, crack, search, escape, win];

const { PI, sin, cos, abs } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const ink = "#242038",
  milk = "#fff2d4",
  gold = "#ffc257",
  coral = "#f86a58",
  sky = "#74d8fc",
  mint = "#71e1b0",
  wood = "#af6146",
  plum = "#604467",
  rose = "#ff91b8";
function ease(t, a = 0.08, b = 0.68) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const pulse = (t, k, r) => 1 - ease(abs(t - k), 0, r);
const enter = (t) => ease(t, 0.09, 0.42) - ease(t, 0.72, 0.97);
function at(c, x, y, angle, fn) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  fn();
  c.restore();
}
function finish(c, fill, edge, w) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
function path(c, fill, edge, width, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const s of segments) {
    if (s.length === 2) c.lineTo(...s);
    else if (s.length === 4) c.quadraticCurveTo(...s);
    else c.bezierCurveTo(...s);
  }
  if (fill) c.closePath();
  finish(c, fill, edge, width);
}
const paint = (c, color, ...ps) => path(c, color, null, 0, ...ps);
const cut = (c, color, ...ps) => path(c, color, ink, 2, ...ps);
const line = (c, color, w, ...ps) => path(c, null, color, w, ...ps);
function dot(c, color, x, y, rx, ry = rx, edge = null, w = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  finish(c, color, edge, w);
}
function box(c, color, x, y, w, h, r = 2, edge = ink) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  finish(c, color, edge, 2);
}
function twinkle(c, x, y, r, color = milk) {
  paint(
    c,
    color,
    [x, y - r],
    [x + 0.15 * r, y - 0.15 * r, x + 0.8 * r, y],
    [x + 0.15 * r, y + 0.15 * r, x, y + r],
    [x - 0.15 * r, y + 0.15 * r, x - 0.8 * r, y],
    [x - 0.15 * r, y - 0.15 * r, x, y - r],
  );
}
function rays(c, x, y, r, t, color = gold) {
  for (const d of sides)
    for (const dy of [-1, 0, 1])
      line(
        c,
        color,
        2.4,
        [x + d * r, y + dy * 6],
        [x + d * (r + 2 + 6 * t), y + dy * (7 + 4 * t)],
      );
}
function scene(id, color, duration, es, ca, en, ja, ...scenes) {
  const words = { es, ca, en, ja };
  for (const k in words) words[k] = words[k].split("|");
  return { id, color, duration, words, scenes };
}

export default [
  scene(
    "door",
    "#f79d67",
    2280,
    "puerta|puertas|puertita",
    "la porta|les portes|porteta|porta de casa|porta oberta|porta tancada|portes obertes",
    "door|doors|doorway|doorways",
    "扉|とびら|ドア|玄関|げんかん",
    function roundDoor({ c, t }) {
      const roll = enter(t);
      dot(c, wood, 0, 0, 27, 27, ink);
      dot(c, "#3e3875", 0, 0, 22);
      dot(c, gold, -6, -5, 10);
      dot(c, "#3e3875", -2, -8, 9);
      twinkle(c, 8, 6, 4 + 2 * sin(12 * t));
      at(c, 27 * roll, 0, 1.5 * roll, () => {
        dot(c, "#44a586", 0, 0, 22, 22, ink);
        for (const x of [-12, 0, 12]) line(c, "#227271", 2, [x, -16], [x, 16]);
        dot(c, gold, -8, 0, 5, 5, ink);
        dot(c, milk, -10, -2, 1.5);
      });
      line(c, milk, 3, [-30, 27], [35, 27]);
    },
    function lift({ c, t, fran }) {
      const gap = 15 * enter(t);
      box(c, "#5399aa", 0, 2, 57, 48, 5);
      box(c, ink, 0, 4, 46, 43);
      fran(0, 5, 0.77, -0.09 * sin(6 * t), "wink");
      for (const d of sides) {
        const x = d * (11 + gap);
        box(c, "#97b9e6", x, 4, 22, 42);
        line(c, "#ceeaff", 3, [x - 6, -4], [x + 4, -13]);
        dot(c, d === 1 ? mint : coral, d * 5, -25, 3);
      }
      line(c, milk, 3, [-35, 26], [35, 26]);
    },
    function shoji({ c, t }) {
      const open = enter(t);
      box(c, "#ffb4a2", 0, 0, 56, 46);
      dot(c, "#ffe79c", -4, -8, 11);
      line(c, plum, 4, [-20, 22], [-8, -1, 21, -8]);
      for (let i = 0; i < 6; i++)
        dot(c, milk, -11 + i * 5, -1 - i + 4 * sin(i * 4 + t * 5), 3.6);
      for (const d of sides) {
        const x = d * (14 + 21 * open);
        box(c, "#ffedc7", x, 0, 28, 46, 0, wood);
        for (let i = -1; i <= 1; i++)
          line(c, wood, 2, [x - 14, i * 11], [x + 14, i * 11]);
        line(c, wood, 2, [x, -23], [x, 23]);
        line(c, ink, 3, [x - d * 9, 3], [x - d * 9, 8]);
      }
      for (const d of sides) line(c, wood, 4, [-51, d * 24], [51, d * 24]);
    },
    function knock({ c, t }) {
      const swing =
        pulse(t, 0.21, 0.2) + pulse(t, 0.54, 0.19) + 0.17 * pulse(t, 0.8, 0.14);
      const hit = pulse(t, 0.38, 0.09) + pulse(t, 0.69, 0.09);
      box(c, "#884045", 0, 0, 47, 54, 5);
      box(c, wood, 0, 0, 37, 44, 3, "#572f42");
      for (const d of sides) dot(c, gold, d * 11, -13, 6, 6, ink);
      dot(c, "#e88635", 0, -9, 14, 13, ink);
      dot(c, milk, 0, -4, 9, 6);
      for (const d of sides) dot(c, ink, d * 6, -11, 2);
      dot(c, ink, 0, -6, 3, 2);
      dot(c, null, 0, 9 - 6 * swing, 12, 12 - 6 * swing, ink, 7);
      dot(c, null, 0, 9 - 6 * swing, 12, 12 - 6 * swing, gold, 4);
      rays(c, 0, 10, 25, hit, milk);
      twinkle(c, 8, -1 - 3 * swing, 3 + 1.4 * sin(13 * t));
    },
  ),
  scene(
    "window",
    "#96dfff",
    2440,
    "ventana|ventanas|ventanal|ventanales|ventanilla",
    "finestra|finestres|finestral|finestrals|finestreta",
    "window|windows|windowsill|windowpane",
    "窓|まど|窓辺|まどべ|窓際|まどぎわ|車窓|しゃそう",
    function rainPane({ c, t, glass }) {
      glass(0, -2, 60, 46, 5, "#4775b2");
      for (let i = 0; i < 6; i++) {
        const u = (t * (1.25 + 0.15 * (i % 3)) + i * 0.41) % 1;
        const x = -24 + 9.6 * i + sin(i * 2 + 9 * u);
        const fall = ease(u, 0.04, 0.77),
          y = -20 + 37 * fall;
        const r = ease(u, 0, 0.19) - ease(u, 0.68, 0.8);
        if (r > 0.006) {
          const length = r * (3 + 8 * sin(PI * fall));
          line(c, "#539ad9", 4 * r, [x, y - 1], [x, y - length]);
          dot(c, sky, x, y, 3.1 * r, 4 * r);
          dot(c, milk, x - 1, y + 1, 1.6 * r);
        }
        const split = ease(u, 0.69, 1);
        if (split > 0)
          for (const d of sides)
            dot(
              c,
              sky,
              x + d * 4 * split,
              17 - 5 * sin(PI * split),
              1.97 * sin(PI * split),
            );
      }
      line(c, milk, 3, [0, -25], [0, 21]);
      line(c, milk, 3, [-29, -3], [29, -3]);
      box(c, wood, 0, 23, 74, 8);
      line(c, "#ffd291", 2, [-33, 21], [32, 21]);
    },
    function porthole({ c, t }) {
      dot(c, gold, 0, 0, 28, 28, ink);
      for (let i = 0; i < 8; i++)
        dot(c, wood, 24 * cos((i * PI) / 4), 24 * sin((i * PI) / 4), 1.7);
      dot(c, "#54b8eb", 0, 0, 20, 20, ink);
      c.save();
      c.clip();
      const h = 4 * sin(8 * t);
      paint(c, "#285d96", [-22, h], [0, -13 - h, 22, h], [22, 22], [-22, 22]);
      at(c, -36 + 72 * t, h + 4, 0.13 * cos(7 * t), () => {
        cut(c, coral, [-5, 1], [-15, -6], [-15, 8]);
        dot(c, "#ffb445", 1, 0, 10, 6, ink);
        dot(c, ink, 5, -1, 1.8);
      });
      line(c, milk, 3, [-12, -9], [-6, -14]);
      c.restore();
    },
    function sillCat({ c, t }) {
      box(c, "#635c99", 0, 0, 61, 44);
      dot(c, milk, 17, -10, 6);
      const rise = ease(t, 0.14, 0.43);
      at(c, 0, 20 - 14 * rise, 0.14 * sin(t * 9), () => {
        c.scale(1, 0.25 + 0.75 * rise);
        cut(
          c,
          "#ef9b50",
          [-14, 6],
          [-14, -13],
          [-5, -7],
          [5, -7],
          [14, -13],
          [14, 6],
          [0, 16, -14, 6],
        );
        for (const d of sides)
          dot(c, ink, d * 6, 0, 2, 3 - 2 * pulse(t, 0.61, 0.09));
        dot(c, ink, 0, 4, 2, 1.4);
      });
      for (const d of sides) {
        const x = d * (8 + 15 * rise);
        cut(
          c,
          rose,
          [x, -22],
          [d * 32, -22],
          [d * 36, 22],
          [x, 22],
          [x + 13 * d, 5, x, -22],
        );
        line(c, gold, 4, [x + 6 * d, 5], [d * 34, 5]);
      }
      box(c, milk, 0, 23, 77, 7);
    },
  ),
  scene(
    "room",
    "#edaa83",
    2400,
    "habitación|habitaciones|dormitorio|dormitorios|mi cuarto|tu cuarto|salón",
    "habitació|habitacions|dormitori|dormitoris|cambra|cambres|menjador",
    "room|rooms|bedroom|bedrooms|living room",
    "部屋|へや|寝室|しんしつ|居間|リビング",
    function lounge({ c, t }) {
      const on = ease(t, 0.205, 0.355),
        bounce = ease(t, 0.219, 0.653);
      const tug = pulse(t, 0.22, 0.16);
      box(c, plum, -4, 24, 96, 5);
      box(c, "#525d98", -19, -18, 27, 15, 1);
      dot(c, gold, -12, -20, 3.2);
      paint(c, mint, [-31, -12], [-22, -20], [-18, -16], [-15, -18], [-7, -12]);
      line(c, gold, 3, [31, 20], [31, -15]);
      at(c, 31, -14, 0.12 * sin(11 * t), () => {
        c.globalAlpha *= on * 0.35;
        paint(c, gold, [-10, 0], [10, 0], [20, 33], [-20, 33]);
      });
      const chain = 39 + 3 * sin(17 * t);
      line(c, "#d39a69", 1.8, [39, -10], [chain, 2 + tug * 9]);
      dot(c, gold, chain, 2 + tug * 9, 2.9, 2.9, ink, 1.5);
      cut(c, on > 0.43 ? milk : gold, [19, -8], [24, -23], [38, -23], [43, -8]);
      box(c, "#be5363", -11, 6, 47, 25, 8);
      box(c, "#f38075", -11, 14, 54, 14, 6);
      for (const d of sides) box(c, coral, -11 + d * 23, 9, 10, 21, 4);
      at(
        c,
        -23 + 23 * bounce,
        1 - 12 * sin(PI * bounce) - 3.5 * pulse(t, 0.72, 0.068),
        0.3 - 2.2 * bounce,
        () => {
          box(c, mint, 0, 0, 15, 15, 4);
          dot(c, "#3aa58c", 0, 0, 2.3);
        },
      );
    },
    function listeningRoom({ c, t }) {
      const breeze = enter(t) * (0.68 + 0.32 * sin(14 * t)),
        beat = 0.5 + 0.5 * cos(23 * t);
      box(c, "#46375e", 0, 24, 100, 6);
      box(c, "#5c6dbe", -17, -12, 49, 29, 3);
      dot(c, "#fff3ac", -9, -17, 6);
      line(c, milk, 2.4, [-17, -25], [-17, 2]);
      line(c, milk, 2.4, [-40, -12], [5, -12]);
      for (const d of sides) {
        const x = -17 + 23 * d,
          tip = x - d * (21 - 17 * breeze);
        cut(
          c,
          "#ed747d",
          [x, -25],
          [x - 19 * d, -25],
          [tip + 4 * d, -12, tip, 2],
          [x, 2],
        );
        line(c, rose, 2.4, [x - d * 9, -23], [x - 3 * d, -13, tip + d * 5, 0]);
      }
      box(c, "#9e6255", -16, 14, 55, 19, 3);
      for (const d of sides) {
        dot(c, ink, -16 + 16 * d, 14, 7);
        dot(c, gold, -16 + 16 * d, 14, 3.5 + 2 * beat);
      }
      for (let i = -1; i < 2; i++)
        line(
          c,
          mint,
          2.6,
          [-16 + 4 * i, 17],
          [-16 + 4 * i, 12 - 3 * cos(t * 23 + i)],
        );
      for (let i = 0; i < 3; i++)
        at(c, 18 + 7 * i, 9, i === 2 ? -0.16 : 0, () =>
          box(c, [sky, coral, mint][i], 0, 0, 7, 24),
        );
      at(c, 27, -7 - 6 * ease(t, 0.065, 0.391), 0.06 * sin(11 * t), () => {
        box(c, milk, 0, 0, 26, 26);
        dot(c, "#323050", 0, 0, 10.6);
        dot(c, rose, 0, 0, 4);
        line(
          c,
          "#d8dbff",
          2,
          [7 * cos(11 * t), 7 * sin(11 * t)],
          [8 * cos(11 * t + 0.61), 8 * sin(11 * t + 0.61)],
        );
      });
    },
    function kotatsu({ c, t }) {
      const peek = ease(t, 0.13, 0.43) - ease(t, 0.66, 0.94);
      box(c, "#b6ba6a", 0, 22, 94, 8);
      box(c, "#ffd9a6", -25, -10, 43, 31, 1, wood);
      for (const x of [-36, -25, -14]) line(c, wood, 2, [x, -25], [x, 2]);
      line(c, wood, 2, [-46, -13], [-4, -13]);
      cut(c, "#d75254", [-26, -2], [26, -2], [38, 20], [-39, 20]);
      for (const d of sides) line(c, "#ffbb83", 3.7, [21 * d, 2], [27 * d, 18]);
      const top = 19 - 15 * peek;
      paint(
        c,
        "#4b2e40",
        [-19, 21],
        [-13, top, -6, top, 0, top],
        [9, top, 15, top, 19, 21],
      );
      c.save();
      c.clip();
      at(c, 0, 28 - 14 * peek, 0.08 * sin(13 * t), () => {
        cut(
          c,
          "#f6a14d",
          [-12, 4],
          [-12, -9],
          [-5, -5],
          [5, -5],
          [12, -9],
          [12, 4],
          [0, 12, -12, 4],
        );
        for (const d of sides)
          line(c, ink, 1.9, [4 * d, 0], [6 * d, 2, 8 * d, 0]);
        dot(c, milk, 0, 3, 4.6, 2.8);
        dot(c, ink, 0, 2, 1.9, 1.4);
      });
      c.restore();
      line(
        c,
        gold,
        2.7,
        [-34, 20],
        [-18, 20],
        [-12, top - 1, -6, top - 1, 0, top - 1],
        [8, top - 1, 13, top, 18, 20],
        [34, 20],
      );
      box(c, wood, 0, -3, 63, 8);
      dot(c, "#f88c23", -10, -13, 7, 7, ink);
      line(c, mint, 3, [-10, -19], [-6, -22]);
      box(c, "#7fbc9e", 15, -13, 13, 13, 4);
      line(c, milk, 2, [15, -21], [10 + 8 * sin(tau * t), -25, 16, -28]);
    },
  ),
  scene(
    "bed",
    "#ac96fc",
    2250,
    "cama|camas|camita|lecho|litera",
    "llit|llits|llitet|llitera",
    "bed|beds|bedside|bunk bed",
    "ベッド|寝床|ねどこ|布団|ふとん|枕元|まくらもと",
    function tuckedIn({ c, t, fran }) {
      const breath = 1.6 * sin(9 * t);
      box(c, wood, 0, 0, 55, 54, 8);
      box(c, milk, 0, -10, 47, 23, 8);
      fran(0, -5 + breath, 0.85, -0.08, "sleep");
      box(c, "#8071d9", 0, 13 - breath, 50, 26, 6);
      line(c, "#e7ddff", 5, [-22, 3 - breath], [22, 3 - breath]);
      for (let i = -1; i <= 1; i++) twinkle(c, i * 14, 15 - breath, 4);
      const inflate = ease(t, 0.133, 0.553) - ease(t, 0.598, 0.67);
      if (inflate > 0) {
        dot(
          c,
          "#62ceefa9",
          6 + 16 * inflate,
          -3 - 11 * inflate,
          10.2 * inflate,
          10.2 * inflate,
          "#aff8ff",
          2,
        );
        dot(c, milk, 6 + 13 * inflate, -3 - 14 * inflate, 2.3 * inflate);
      }
      const pop = pulse(t, 0.681, 0.093);
      for (let i = 0; i < 5; i++)
        dot(
          c,
          sky,
          22 + 12 * cos((tau * i) / 5) * pop,
          -14 + 10 * sin((tau * i) / 5) * pop,
          2.4 * pop,
        );
    },
    function bunks({ c, t }) {
      for (const d of sides) box(c, wood, d * 34, 0, 7, 53);
      for (const y of [-6, 20]) {
        box(c, "#7abada", 0, y - 5, 65, 10, 4);
        box(c, gold, 0, y, 73, 6);
        box(c, milk, -20, y - 11, 19, 7);
      }
      for (const x of [10, 24]) line(c, wood, 4, [x, -10], [x + 4, 25]);
      for (let i = 0; i < 4; i++)
        line(c, "#ffd09c", 3, [11 + i, 8 * i - 4], [25 + i, 8 * i - 4]);
      const topple = ease(t, 0.305, 0.672);
      at(
        c,
        -9 + 8 * sin(PI * topple),
        -20 -
          2 * pulse(t, 0.311, 0.096) +
          24 * topple -
          4 * pulse(t, 0.747, 0.087),
        0.15 + tau * topple + 0.15 * sin(t * 11),
        () => {
          dot(c, "#d98050", 0, 7, 7.6, 7, ink);
          dot(c, milk, 0, 7, 4, 3);
          for (const d of sides) dot(c, wood, 7 * d, 8, 3.7, 3.7, ink, 1.4);
          for (const d of sides) dot(c, wood, d * 6, -4, 4);
          dot(c, "#f2ab73", 0, 0, 8, 7, ink);
          for (const d of sides) dot(c, ink, d * 3, -1, 1.4);
          dot(c, milk, 0, 3, 2.5, 2);
        },
      );
    },
    function rollOut({ c, t }) {
      const u = ease(t, 0.045, 0.742),
        x = -5 + 44 * u,
        r = 13 - 12.6 * u;
      for (const s of sides) box(c, wood, s * 39, 11, 7, 29, 3);
      box(c, "#e5b48a", -39, -6, 9, 25, 4);
      dot(c, gold, -39, -18, 5, 5, ink);
      box(c, "#c69066", 0, 14, 80, 8);
      box(c, milk, 0, 6, 74, 13, 5);
      at(
        c,
        -24,
        -4 - 6 * pulse(t, 0.206, 0.101),
        -0.19 - 0.35 * pulse(t, 0.21, 0.11),
        () => {
          box(c, sky, 0, 0, 20, 12, 5);
          line(c, milk, 2.2, [-5, -2], [3, -3]);
        },
      );
      box(c, "#e86f82", (-19 + x) / 2, 4, x + 19, 14, 2);
      for (let i = 0; i < 5; i++) {
        const dx = -14 + i * 10;
        if (dx < x - 3) line(c, "#ffd688", 2.3, [dx, -1], [dx, 8]);
      }
      at(c, x, -2 - r + 5 * u, 0, () => {
        c.scale(r / 15, r / 15);
        cut(
          c,
          "#e86f82",
          [0, -15],
          [8, -18],
          [27, -16, 24, 0],
          [23, 13, 9, 14],
          [0, 15],
        );
        line(c, "#ffd688", 3, [11, -16], [19, -14, 21, -7, 19, 1]);
        dot(c, rose, 0, 0, 15, 15, ink);
        c.rotate(5.6 * u);
        line(
          c,
          milk,
          2.7,
          [0, 0],
          [7, -5, 8, 6, 1, 7],
          [-11, 9, -13, -11, 0, -11],
          [11, -11, 12, -4, 13, 1],
        );
      });
      box(c, wood, 39, 8, 7, 28, 3);
      dot(c, gold, 39, -6, 4.5, 4.5, ink);
    },
  ),
  scene(
    "floor",
    "#e8a778",
    2070,
    "el suelo|al suelo|en el piso|suelo de madera|suelo de baldosas",
    "a terra|el terra|terra de rajoles|parquet",
    "floor|floors|floorboards|tile floor|dance floor",
    "床|床の上|ゆかのうえ|フローリング|畳|たたみ",
    function discoTiles({ c, t }) {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * (15 + 3 * j),
            y = -5 + j * 11;
          const lit =
            pulse(t, 0.17 + 0.13 * i + 0.05 * j, 0.2) +
            pulse(t, 0.81 - 0.1 * i + 0.05 * j, 0.14);
          const a = 7.5 + 1.5 * j;
          cut(
            c,
            lit > 0.25 ? [sky, rose, gold, mint][(i + 2 * j) % 4] : "#59608e",
            [x - a - (i - 2) + 1, y - 5],
            [x + a - (i - 2) - 1, y - 5],
            [x + a + (i - 2) + 1, y + 6],
            [x - a + (i - 2) - 1, y + 6],
          );
        }
      for (const d of sides) {
        const tap = 0.5 + 0.5 * d * cos(4 * PI * t);
        const x = d * (10 + 6 * tap);
        dot(c, plum, x, 10, 12 - 5 * tap, 3);
        at(c, x, 9 - 10 * tap, 0.3 * tap, () => {
          c.scale(d, 1);
          box(c, milk, -2, -17, 12, 23, 3);
          line(c, sky, 3, [-6, -21], [2, -21]);
          cut(
            c,
            coral,
            [-10, -14],
            [2, -14],
            [6, -9],
            [16, -9, 16, 0],
            [-10, 0],
          );
          line(c, milk, 3, [-9, -1], [15, -1]);
          line(c, gold, 2, [5, -10], [1, -8]);
        });
      }
    },
    function polish({ c, t }) {
      const slide = -24 + 50 * ease(t);
      for (let i = 0; i < 3; i++) {
        const y = 5 + 9 * i;
        box(c, i === 1 ? wood : "#df925e", 0, y, 75 + i * 7, 9);
        line(c, ink, 2, [15 - i * 15, y - 4], [15 - i * 15, y + 4]);
      }
      at(c, slide, 4, 0.45 - 0.62 * ease(t), () => {
        line(c, milk, 5, [0, 1], [0, -29]);
        box(c, "#57c3cb", 0, 1, 27, 8);
        for (let i = -2; i <= 2; i++)
          line(c, "#96e4df", 4, [5 * i, 4], [6 * i, 11]);
      });
      twinkle(c, slide - 18, 11, 6);
      twinkle(c, slide - 24, 19, 3);
    },
  ),
  scene(
    "wall",
    "#dd886c",
    2080,
    "pared|paredes|muro|muros|muralla|murallas",
    "paret|parets|mur|murs|muralla|muralles",
    "wall|walls|brick wall",
    "壁|かべ|塀|石垣|いしがき",
    function masonry({ c, t }) {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4 - (j % 2); i++) {
          const x = (i - 1.5 + (j % 2) * 0.5) * 20;
          const drop = ease(t, 0.11 * j + 0.04 * i, 0.11 * j + 0.04 * i + 0.16);
          if (!drop && (j || i)) continue;
          box(
            c,
            (i + j) % 3 ? "#cb594d" : "#f6845d",
            x,
            18 - j * 12 - 6 * (1 - drop),
            20,
            12,
          );
          line(
            c,
            "#ffb786",
            2,
            [x - 7, 15 - j * 12 - 6 * (1 - drop)],
            [x + 2, 15 - j * 12 - 6 * (1 - drop)],
          );
        }
    },
    function wallpaper({ c, t }) {
      const y = -17 + 32 * ease(t, 0.05, 0.75);
      box(c, "#e9c7aa", 0, 0, 58, 50);
      box(c, "#4da9bd", -8, (y - 23) / 2, 32, y + 24, 0, null);
      line(c, wood, 3, [13, y + 17 - 10 * ease(t)], [13, y], [0, y]);
      box(c, gold, 13, y + 10, 7, 13);
      box(c, "#91e7df", -8, y, 36, 12, 5);
      line(c, milk, 2, [-21, y - 2], [2, y - 2]);
      for (const x of [-19, -10, 1])
        line(c, "#4da9bd", 4, [x, y + 6], [x, y + 6 + 6 * pulse(t, 0.4, 0.25)]);
    },
  ),
  scene(
    "stairs",
    "#9ec0f7",
    2280,
    "escalera|escaleras|escalón|escalones|peldaño|peldaños",
    "l’escala|escala de casa|escales|esglaó|esglaons|graó|graons",
    "stairs|front steps|staircase|stairway|stairwell|staircases",
    "階段|かいだん|石段|いしだん",
    function bunnySteps({ c, t }) {
      for (let i = 0; i <= 4; i += 2) {
        const x = -44 + 19 * i,
          y = -21 + 7.5 * i;
        line(c, wood, 4, [x, y], [x, y + 18]);
        dot(c, gold, x, y - 1, 3.5);
      }
      line(c, wood, 6, [-46, -22], [39, 12]);
      line(c, gold, 3.4, [-46, -23], [39, 11]);
      for (let i = 0; i < 5; i++) {
        const x = -38 + 19 * i,
          y = -5 + 7.5 * i;
        box(c, "#58699e", x, (30 + y) / 2, 19, 30 - y, 1);
        box(c, "#a5dafa", x, y, 21, 4.5, 1.7);
      }
      const f = 4 * ease(t, 0.06, 0.91),
        hop = abs(sin(PI * f)),
        x = -38 + 19 * f;
      const floor = -7.2 + 7.5 * f,
        y = floor - 7 * hop;
      dot(c, plum, x, -7.2 + 7.5 * Math.round(f), 8.5 - hop * 5, 1.4);
      at(c, x, y, 0, () => {
        c.scale(1.06 - 0.13 * hop, 0.93 + 0.07 * hop);
        dot(c, milk, -8, -5, 3.8, 3.8, ink, 1.3);
        dot(c, milk, -1, -6, 8.8, 6.4, ink, 1.6);
        for (const side of sides)
          at(c, 2 + 3.8 * side, -13, -0.38 - 0.48 * hop + 0.18 * side, () => {
            dot(c, milk, 0, -3, 3.2, 6.5, ink, 1.2);
            dot(c, rose, 0, -3.8, 1.4, 3.7);
          });
        dot(c, milk, 4, -9, 9.4, 7.2, ink, 1.5);
        dot(c, ink, 7, -10, 1.8, 2.2);
        dot(c, rose, 2, -7.5, 2.3, 1.6);
        dot(c, plum, 13, -8.7, 1.4);
        for (const side of sides)
          dot(c, milk, side * (5 + hop * 3), -1.5, 4, 2.3, ink, 1.3);
      });
    },
    function helix({ c, t }) {
      const rotation =
        1.38 * ease(t, 0.03, 0.83) - 0.18 * pulse(t, 0.856, 0.144);
      const steps = [];
      for (let i = 0; i < 9; i++) {
        const a = 0.31 + i * 0.54 - rotation;
        steps.push({ x: 36 * cos(a), y: 22 - i * 4.75 + 3 * sin(a), a });
      }
      for (const front of [false, true]) {
        if (front) {
          line(c, ink, 8, [0, -23], [0, 25]);
          line(c, "#c77755", 4.7, [0, -23], [0, 25]);
          dot(c, gold, 0, -24, 4.2, 4.2, ink);
        }
        for (const [i, step] of steps.entries()) {
          const { x, y, a } = step;
          const appear = ease(t, 0.015 + 0.028 * i, 0.198 + 0.036 * i);
          if (appear === 0 || sin(a) >= 0 !== front) continue;
          c.save();
          c.globalAlpha *= appear;
          c.scale(0.18 + 0.82 * appear, 1);
          const next = steps[i + 1],
            rise = 22 - i * 4.75;
          line(c, ink, 7.7, [0, rise], [x, y]);
          line(c, front ? milk : "#b5a5d7", 4.5, [0, rise], [x, y]);
          line(c, "#985b61", 2.4, [x, y], [x, y - 9]);
          if (next) {
            line(c, ink, 4.5, [x, y - 9], [next.x, next.y - 9]);
            line(c, gold, 2.9, [x, y - 9], [next.x, next.y - 9]);
          }
          if (i === 0 || i === 8) dot(c, coral, x, y - 9, 3, 3, ink, 1.3);
          const glow = pulse(t, 0.24 + 0.067 * i, 0.108);
          if (glow > 0) dot(c, milk, x, y - 9, 3.8 * glow);
          c.restore();
        }
      }
    },
  ),
  scene(
    "roof",
    "#e68058",
    2450,
    "techo|techos|tejado|tejados|azotea|azoteas",
    "sostre|sostres|teulada|teulades|terrat|terrats",
    "roof|roofs|rooftop|rooftops|ceiling|ceilings",
    "屋根|やね|屋上|おくじょう|天井|てんじょう",
    function chimney({ c, t }) {
      const rise = ease(t, 0.08, 0.36);
      box(c, wood, 20, 6 - 11 * rise, 13, 23);
      box(c, coral, 20, -4 - 11 * rise, 18, 6);
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.32 + i / 3) % 1;
        dot(
          c,
          milk,
          20 + 26 * u,
          -6 - 10 * rise - 10 * u,
          7 * rise * sin(u * PI),
          5 * rise * sin(u * PI),
        );
      }
      cut(c, "#a14744", [-44, 18], [-13, -13], [45, 18], [34, 24], [-36, 24]);
      cut(c, "#eb8f5c", [-44, 18], [-13, -13], [5, 18]);
      dot(c, "#674762", -17, 9, 6, 6, ink);
      dot(c, gold, -17, 9, 4.5 * rise);
      line(c, wood, 2, [-17, 5], [-17, 13]);
      for (let i = 2; i >= 0; i--) {
        const y = -12 + 10 * i,
          left = -13 + 6 * i,
          right = -13 + 19 * i;
        const drop = ease(t, 0.082 + 0.108 * (2 - i), 0.334 + 0.11 * (2 - i));
        at(c, 0, -10 * (1 - drop), 0, () => {
          c.globalAlpha *= drop;
          path(
            c,
            i % 2 ? "#eb6845" : "#d84b3a",
            "#8c343d",
            1.6,
            [left, y],
            [right, y],
            [right + 19, y + 10],
            [left + 9, y + 10],
            [left + 4, y + 9, left, y],
          );
          for (let j = 0; j <= i; j++)
            line(
              c,
              "#ffab62",
              2.6,
              [left + 2 + 11 * j, y + 1],
              [left + 9 + 12 * j, y + 8],
            );
        });
      }
      line(c, "#ffe09c", 3.7, [-44, 18], [-13, -13], [45, 18]);
      line(c, "#ac583f", 3.2, [-37, 21], [34, 21]);
    },
    function aerial({ c, t }) {
      box(c, "#e4a276", 0, 21, 77, 15);
      for (const x of [-26, 26]) box(c, sky, x, 23, 11, 10);
      cut(c, "#c85552", [-47, 17], [-31, 1], [31, 1], [47, 17]);
      for (let i = -2; i <= 2; i++)
        line(c, "#fa9070", 4, [12 * i, 4], [16 * i, 15]);
      line(c, "#854865", 3, [-43, 12], [42, 12]);
      line(c, "#ffd5aa", 4, [-46, 18], [46, 18]);
      line(c, coral, 5, [-31, 2], [31, 2]);
      line(c, milk, 3, [-23, 7], [-23, -23]);
      line(c, milk, 3, [-36, -18], [-9, -22]);
      line(c, milk, 3, [-34, -10], [-12, -14]);
      const p = ease(t, 0.08, 0.35),
        takeoff = ease(t, 0.67, 0.934);
      const hop = 5 * pulse(t, 0.438, 0.119) + 14 * takeoff;
      at(
        c,
        32 - 19 * p - 13 * takeoff,
        -17 + 8 * p - hop,
        -0.17 + 0.17 * p - 0.22 * takeoff,
        () => {
          for (const s of sides)
            line(c, gold, 2.1, [3 * s, 4], [3 * s, 9], [3 * s + 3, 9]);
          cut(c, gold, [-6, 0], [-15, -3], [-15, 4]);
          dot(c, "#a17be0", 0, 0, 11, 8, ink);
          dot(c, milk, 4, -3, 4);
          dot(c, ink, 5, -3, 2);
          paint(c, gold, [10, -3], [17, 0], [10, 2]);
          at(c, -3, 1, 0.48 * sin(26 * t), () =>
            dot(c, plum, -3, 1, 7, 3.8 + 1.3 * sin(26 * t)),
          );
        },
      );
    },
  ),
  scene(
    "street",
    "#f4cd74",
    2340,
    "calle|calles|avenida|avenidas|acera|aceras|bulevar",
    "carrer|carrers|avinguda|avingudes|vorera|voreres|rambla",
    "street|streets|avenue|avenues|sidewalk|sidewalks|boulevard",
    "大通り|おおどおり|表通り|おもてどおり|街路|がいろ|歩道|ほどう|通りを歩く|とおりをあるく",
    function crosswalk({ c, t }) {
      cut(c, "#53567a", [-24, -24], [24, -24], [48, 24], [-48, 24]);
      for (let i = 0; i < 5; i++) {
        const y = -18 + i * 9,
          w = 15 + 4 * i;
        paint(c, milk, [-w, y], [w, y], [w + 3, y + 5], [-w - 3, y + 5]);
      }
      const step = sin(30 * t);
      at(
        c,
        -34 + 68 * ease(t, 0.01, 0.99),
        1 + sin(17 * t),
        0.11 * sin(17 * t),
        () => {
          dot(c, "#2e2e48a6", -3, 5, 16, 14);
          for (const s of sides)
            dot(c, mint, 9 + s * 7 * step, s * 5, 5.5, 3.8, ink, 1.8);
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4;
            cut(
              c,
              i % 2 ? coral : gold,
              [0, 0],
              [14 * cos(a), 14 * sin(a)],
              [14 * cos(a + PI / 4), 14 * sin(a + PI / 4)],
            );
          }
          dot(c, milk, 0, 0, 3);
        },
      );
      for (let i = 0; i < 6; i++) {
        const u = (t * 2.2 + 0.37 * i) % 1,
          x = -40 + 17 * i - 4 * u,
          y = -19 + 40 * u;
        c.save();
        c.globalAlpha *= 0.85 * sin(u * PI);
        line(c, sky, 2.1, [x, y], [x + 1.8, y - 5.6]);
        c.restore();
      }
    },
    function sodiumLight({ c, t }) {
      const lit = ease(t, 0.15, 0.4);
      box(c, "#53617e", 0, 14, 114, 21, 4);
      for (let i = -2; i <= 2; i++)
        line(c, milk, 2, [22 * i - 5, 15], [22 * i + 5, 15]);
      at(c, 46 - 92 * ease(t, 0.02, 0.96), 8, 0, () => {
        box(c, "#df7548", 0, -4, 22, 9, 3);
        box(c, "#98caeb", 1, -9, 14, 7, 3);
        for (const d of sides) dot(c, ink, d * 6, 0, 3);
        dot(c, milk, -9, -4, 1.8);
      });
      box(c, "#9fa3ad", 0, 24, 114, 10);
      for (const x of [-35, 0, 35]) line(c, plum, 1.5, [x - 3, 20], [x, 28]);
      line(
        c,
        "#96a5be",
        5,
        [-19, 23],
        [-19, -12],
        [-19, -23, -7, -23],
        [6, -23],
      );
      box(c, "#426988", -19, 23, 17, 6);
      paint(
        c,
        "rgba(255,205,90,.28)",
        [0, -17],
        [13, -17],
        [16 + 22 * lit, 22],
        [-6 - 6 * lit, 22],
      );
      dot(c, gold, 11, 22, 10 + 19 * lit, 4);
      dot(c, milk, 6, -16, 7, 3 + 2 * lit);
      cut(c, "#488099", [-6, -17], [1, -23], [11, -23], [18, -17]);
      const drift = ease(t, 0.138, 0.925);
      at(
        c,
        33 - 24 * drift + 9 * sin(t * 15),
        15 - 19 * drift + 6 * cos(t * 15),
        0.32 * sin(t * 13),
        () => {
          const flap = 0.63 + 0.29 * sin(t * 43);
          for (const d of sides) {
            dot(c, milk, 5 * d * flap, -1, 6 * flap, 4.2, plum, 1.4);
            dot(c, "#ff9a76", 4 * d * flap, 3, 3.6 * flap, 2.9);
          }
          dot(c, ink, 0, 1, 1.9, 4);
        },
      );
    },
    function hydrant({ c, t }) {
      box(c, "#5b6683", 0, 8, 116, 23, 3);
      line(c, "#d0b493", 4, [-54, -3], [54, -3]);
      for (let i = -2; i <= 2; i++)
        line(c, gold, 2.5, [i * 22 - 6, 9], [i * 22 + 6, 9]);
      box(c, "#b9afab", 0, 24, 116, 11);
      for (const x of [-41, 6, 31]) line(c, plum, 2, [x, 20], [x + 2, 28]);
      dot(c, "#84cdf7", 45, 21, 2 + 10 * enter(t), 3);
      box(c, coral, -14, 5, 24, 37, 4);
      dot(c, "#fc5456", -14, -12, 12, 10, ink);
      box(c, "#cc4146", -14, -10, 33, 6);
      box(c, coral, -14, 22, 36, 7);
      box(c, "#f6a052", -14, -23, 10, 6);
      box(c, wood, 0, 1, 9, 13);
      dot(c, gold, -16, 3, 7, 7, ink);
      const spray = enter(t);
      at(c, 4, 0, 0, () => {
        c.scale(0.06 + 0.94 * spray, 0.06 + 0.94 * spray);
        line(c, sky, 6, [0, 0], [24, -28, 39, -21, 43, -9]);
        line(c, milk, 2, [0, -1], [21, -20, 32, -17, 39, -13]);
        for (let i = 0; i < 4; i++) {
          const u = (i * 0.25 + 2 * t) % 1;
          dot(c, sky, 39 + 13 * u, -11 + 29 * u * u, 3 * sin(u * PI));
        }
      });
    },
    function streetView({ c, t, fran, glass }) {
      glass(11, 0, 65, 48, 7, "#36629a");
      c.save();
      c.beginPath();
      c.rect(-19, -21, 60, 43);
      c.clip();
      const scroll = 42 * ease(t, 0.04, 0.964);
      for (let i = 0; i < 8; i++) {
        const h = [15, 32, 24, 36][i % 4],
          x = -11 + i * 14 - scroll;
        box(
          c,
          [plum, "#6b65a9", "#43638c", plum][i % 4],
          x,
          16 - h * 0.5,
          13,
          h,
        );
        for (let j = 0; j < Math.floor(h / 8); j++)
          box(
            c,
            cos(7 * t + i + j) > -0.56 ? gold : "#635b87",
            x,
            11 - j * 7,
            6,
            3,
            1,
            null,
          );
      }
      box(c, ink, 11, 18, 62, 9, 0, null);
      for (let i = 0; i < 7; i++)
        line(
          c,
          milk,
          2,
          [-15 + 12 * i - (scroll % 12), 19],
          [-11 + 12 * i - (scroll % 12), 19],
        );
      at(c, 53 - 69 * ease(t, 0.13, 0.876), 12, 0, () => {
        box(c, coral, 0, -2, 20, 8, 3);
        box(c, sky, -1, -6, 12, 6, 2);
        dot(c, milk, -8, -2, 1.4);
        for (const d of sides) dot(c, ink, d * 6, 2, 2.7);
      });
      c.restore();
      fran(-25 + 8 * t, 3 + 2 * sin(17 * t), 1, 0.08 * sin(17 * t), "sing");
    },
  ),
  scene(
    "corner",
    "#62cfb9",
    2050,
    "esquina|esquinas|rincón|rincones",
    "cantonada|cantonades|racó|racons",
    "corner|corners|street corner",
    "街角|街かど|まちかど|角を曲がる|かどをまがる|曲がり角|まがりかど|隅",
    function shopCorner({ c, t }) {
      cut(c, "#65778e", [-56, 8], [-46, -1], [46, -1], [56, 8], [0, 31]);
      cut(c, "#ffddad", [-53, 5], [-42, -6], [42, -6], [53, 5], [0, 25]);
      for (const d of sides)
        at(c, 0, 0, 0, () => {
          c.scale(d, 1);
          cut(
            c,
            d < 0 ? "#df8163" : "#97516a",
            [0, 15],
            [0, -19],
            [42, -30],
            [42, 0],
          );
          cut(c, "#3f637d", [9, 7], [9, -8], [32, -15], [32, -1]);
          paint(c, sky, [12, 3], [12, -6], [29, -11], [29, -4]);
          line(c, milk, 2, [19, -8], [19, 1]);
          cut(c, "#178a81", [0, -20], [44, -31], [44, -24], [0, -12]);
          line(c, "#99efc4", 3, [4, -17], [40, -26]);
        });
      line(c, "#ffbe83", 3, [0, -11], [0, 14]);
      const u = ease(t, 0.04, 0.96),
        x = 48 * (2 * u - 1);
      const y = 22 - abs(x) * 0.37,
        hop = abs(sin(u * PI * 4));
      dot(c, plum, x, y, 6 - 2 * hop, 2);
      at(c, x, y - 7 - 11 * hop, 13 * u, () => {
        dot(c, gold, 0, 0, 7, 7, ink);
        line(c, coral, 3, [-6, 0], [0, -5, 6, 0]);
      });
    },
    function turnCorner({ c, t }) {
      line(c, "#55749e", 25, [-32, 13], [12, 13], [24, 13, 24, 2], [24, -17]);
      line(c, milk, 2, [-30, 13], [14, 13], [24, 13, 24, 3], [24, -16]);
      box(c, "#cd7c67", -16, -11, 41, 20);
      box(c, gold, -16, -14, 34, 6);
      const u = ease(t, 0.03, 0.93),
        bend = ease(u, 0.39, 0.68);
      at(
        c,
        -32 + 56 * ease(u, 0, 0.66),
        13 - 29 * ease(u, 0.42, 1),
        -PI * 0.5 * bend,
        () => {
          box(c, coral, 0, 0, 23, 14, 5);
          box(c, sky, 0, 0, 11, 10, 3);
          for (const d of sides) dot(c, milk, 9, d * 3, 1.7);
        },
      );
    },
  ),
  scene(
    "bar",
    "#fc9587",
    2310,
    "bar|bares|taberna|tabernas|cantina|cantinas|pub",
    "bar|bars|taverna|tavernes|pub",
    "bar|at the bar|pub|pubs|tavern|taverns|saloon",
    "バー|居酒屋|いざかや|酒場|さかば",
    function bartender({ c, t, fran }) {
      const shake = sin(20 * t);
      line(c, ink, 10, [-4, 8], [7, 15, 12, -2 + 4 * shake]);
      line(c, "#65709a", 6.6, [-4, 8], [7, 15, 12, -2 + 4 * shake]);
      fran(-11, -4, 0.94, 0.12 * sin(9 * t), "smile");
      box(c, wood, 0, 19, 83, 16);
      box(c, "#f7b272", 0, 12, 95, 6);
      at(c, 16, -4 + 4 * shake, 0.51 * shake, () => {
        cut(c, "#96b7cc", [-8, -8], [8, -8], [5, 12], [-5, 12]);
        box(c, milk, 0, -10, 18, 6);
        box(c, "#a2b9ca", 0, -15, 10, 6);
        line(c, milk, 2, [-4, -5], [-3, 7]);
        dot(c, "#eea46b", -6, 2, 5, 5, ink);
      });
    },
    function barSign({ c, t }) {
      for (const d of sides) line(c, milk, 2, [d * 23, -27], [d * 23, -14]);
      at(c, 0, 1, 0.14 * sin(9 * t), () => {
        box(c, "#442851", 0, 0, 75, 43, 9, rose);
        line(c, sky, 3, [-18, -12], [13, -12], [-2, 4], [-18, -12]);
        line(c, sky, 3, [-2, 4], [-2, 14]);
        line(c, sky, 3, [-10, 14], [6, 14]);
        line(c, mint, 2, [3, 0], [17, -16]);
        dot(c, coral, 8, -6, 5);
        twinkle(c, 24, 5, 5 + 3 * sin(12 * t));
      });
    },
  ),
  scene(
    "hotel",
    "#ffd58d",
    2150,
    "hotel|hoteles|hostal|motel",
    "hotel|hotels|hostal|motel",
    "hotel|hotels|motel|motels|inn|inns",
    "ホテル|旅館|りょかん|宿屋|やどや",
    function reception({ c, t, fran }) {
      box(c, wood, 22, -9, 48, 36, 4);
      box(c, "#6a3748", 22, -9, 42, 30, 3, null);
      const pass = ease(t, 0.11, 0.67) - ease(t, 0.82, 1);
      for (let i = 0; i < 3; i++) {
        const x = 8 + 14 * i;
        dot(c, milk, x, -19, 2);
        if (i === 1) continue;
        line(c, gold, 3, [x, -11], [x, 0], [x + 3, 0]);
        dot(c, gold, x, -14, 4.6);
        dot(c, wood, x, -14, 2.1);
      }
      fran(-23 + 4 * pass, -1, 0.98, 0.1 * pass, "smile");
      at(c, -23 + 4 * pass, -23, 0.05 * pass, () => {
        box(c, coral, 0, -1, 28, 11, 4);
        line(c, gold, 3, [-13, 3], [12, 3]);
        dot(c, gold, 0, -2, 2.4);
      });
      box(c, "#91534b", 0, 22, 96, 15);
      box(c, "#ecac6e", 0, 15, 103, 7);
      at(
        c,
        22 - 22 * pass,
        -13 + 19 * pass - 6 * sin(pass * PI),
        -1.54 * pass,
        () => {
          c.scale(0.64 + 0.68 * pass, 0.64 + 0.68 * pass);
          line(c, ink, 8, [0, 1], [0, 17]);
          line(c, gold, 5, [0, 0], [0, 17]);
          for (const y of [10, 16]) line(c, gold, 4, [0, y], [6, y]);
          dot(c, gold, 0, 0, 8, 8, ink);
          dot(c, wood, 0, 0, 3.5);
        },
      );
      dot(c, "#ffbe86", -10 + 4 * pass, 10, 6, 5, ink);
      twinkle(c, 9 + 10 * pass, 2, 6 * pulse(t, 0.65, 0.2));
    },
    function checkIn({ c, t }) {
      box(c, "#85617c", -8, 4, 67, 47, 4);
      box(c, "#b47b80", -8, 3, 31, 48, 3);
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 2; j++) {
          const lit = pulse(t, 0.28 + 0.16 * i + 0.2 * j, 0.32);
          box(
            c,
            lit > 0.3 ? gold : "#a5dcf2",
            -8 + 13 * i,
            -13 + 10 * j,
            8,
            8,
            2,
          );
        }
      for (const x of [-33, 17]) box(c, gold, x, 16, 9, 15);
      box(c, ink, -8, 18, 26, 18);
      for (const d of sides)
        box(c, "#9fd8f1", -8 + d * (6 + 4 * enter(t)), 18, 9, 14, 1, null);
      cut(c, "#c74959", [-30, 11], [-23, 2], [7, 2], [14, 11]);
      for (const i of [-1, 0, 1])
        line(c, milk, 4, [-8 + 10 * i, 4], [-8 + 13 * i, 9]);
      cut(c, coral, [-17, 26], [1, 26], [7, 31], [-23, 31]);
      for (let i = -1; i <= 1; i++)
        at(c, -8 + 15 * i, -25, 0, () => {
          const r = 5 + 1.4 * pulse(t, 0.48 + 0.13 * i, 0.12);
          const points = Array.from({ length: 10 }, (_, k) => {
            const d = k % 2 ? r * 0.48 : r;
            return [sin((k * PI) / 5) * d, -cos((k * PI) / 5) * d];
          });
          paint(c, gold, ...points);
        });
      at(c, 48 - 35 * ease(t, 0.04, 0.9), 25, 0.13 * sin(t * 18), () => {
        box(c, milk, 0, -24, 10, 10);
        box(c, "#3fa995", 0, -13, 22, 21, 4);
        for (const d of sides) {
          line(c, gold, 3, [d * 5, -22], [d * 5, -5]);
          dot(c, ink, d * 7, -1, 3);
        }
      });
    },
  ),
  scene(
    "station",
    "#a7d7e1",
    2420,
    "estación|estación de tren|estaciones de tren|andén|andenes",
    "estació|estació de tren|estacions de tren|andana|andanes",
    "station|stations|train station|train platform|station platform",
    "駅|えき|駅前|えきまえ|改札|かいさつ|改札口|かいさつぐち",
    function platform({ c, t }) {
      const pass = ease(t, 0.013, 0.985);
      c.save();
      c.beginPath();
      c.rect(-45, -14, 90, 32);
      c.clip();
      at(c, -92 + 194 * pass, 3, 0, () => {
        cut(
          c,
          "#9cc7e0",
          [-51, -14],
          [21, -14],
          [35, -14, 44, -4, 45, 9],
          [45, 13],
          [-51, 13],
        );
        line(c, "#ff774e", 4, [-48, 8], [42, 8]);
        for (let j = 0; j < 4; j++) {
          const x = -40 + j * 16;
          box(c, "#25496c", x, -4, 12, 12, 2);
          line(c, "#78b4d6", 2.2, [x - 3, -2], [x + 1, -7]);
        }
        cut(c, "#244668", [18, -10], [30, -10], [38, -1], [18, -1]);
        dot(c, milk, 39, 3, 3.3, 2.4);
      });
      c.restore();
      box(c, "#738799", 0, 21, 91, 8);
      line(c, gold, 2, [-42, 18], [42, 18]);
      for (const x of [-22, 25]) line(c, "#c3dde2", 4, [x, -17], [x, 15]);
      box(c, "#318689", 0, -19, 78, 9);
      dot(c, milk, -22, -11, 11, 11, ink);
      line(
        c,
        ink,
        2,
        [-22, -18],
        [-22, -11],
        [-22 + 6 * cos(4 * t), -11 + 6 * sin(4 * t)],
      );
      box(c, "#ff894d", 14, 8, 21, 14, 4);
      line(c, milk, 2, [10, 1], [10, -5], [18, -5], [18, 1]);
      for (const d of sides) dot(c, ink, 14 + d * 6, 16, 2.4);
    },
    function ticketGate({ c, t }) {
      c.save();
      c.beginPath();
      c.rect(-47, -30, 94, 35);
      c.clip();
      at(c, 45 - 69 * ease(t, 0.02, 0.74), -17, 0, () => {
        box(c, "#ecdad0", 22, 0, 96, 23, 7);
        box(c, "#364962", -11, -2, 21, 10, 3);
        for (let i = 0; i < 4; i++) box(c, sky, 9 + 15 * i, -2, 11, 9, 2);
        line(c, coral, 4, [-23, 6], [67, 6]);
        dot(c, gold, -18, 6, 2);
      });
      c.restore();
      at(c, 0, 6, 0, () => {
        c.scale(0.91, 0.91);
        for (const d of sides) {
          box(c, "#6e9ab1", d * 27, 5, 21, 38, 5);
          box(c, ink, d * 27, -9, 17, 8);
          box(c, enter(t) > 0.6 ? mint : coral, d * 27, -9, 9, 4);
          at(c, d * 17, 6, -d * 1.45 * enter(t), () => {
            box(c, gold, -d * 8, 0, 17, 12);
          });
        }
        at(
          c,
          -22 + 27 * ease(t, 0.05, 0.54),
          -19 + 32 * ease(t, 0.37, 0.93),
          0.26 * cos(8 * t),
          () => {
            box(c, milk, 0, 0, 21, 14);
            line(c, coral, 3, [-6, -3], [6, -3]);
            dot(c, plum, 5, 3, 2);
          },
        );
      });
    },
  ),
  scene(
    "school",
    "#f5b660",
    2250,
    "escuela|escuelas|colegio|colegios|cole|instituto|aula|aulas",
    "escola|escoles|col·legi|col·legis|institut|aula|aules",
    "school|schools|classroom|classrooms|high school",
    "学校|がっこう|教室|きょうしつ|高校|こうこう",
    function classroom({ c, t, fran }) {
      box(c, wood, 4, -2, 70, 44);
      box(c, "#28685a", 4, -2, 62, 36);
      const reset = ease(t, 0.374, 0.475),
        trace = ease(t, 0.12, 0.368) - reset + ease(t, 0.48, 0.772);
      line(c, milk, 2, [2, -6], [2 + 20 * ease(t, 0.12, 0.368), -6]);
      line(c, gold, 2, [2, 2], [2 + 17 * ease(t, 0.48, 0.772), 2]);
      const x = 1 + 19 * trace,
        y = -7 + 8 * reset;
      line(c, ink, 10, [-18, 11], [-5, 16, x + 4, y + 6]);
      line(c, "#59628c", 6.9, [-18, 11], [-5, 16, x + 4, y + 6]);
      at(c, x, y, -0.58, () => {
        box(c, milk, 0, 3, 5, 12, 2);
        dot(c, "#efa273", 1, 8, 5, 5, ink);
      });
      fran(-24, 4, 0.98, 0.08 * sin(11 * t), "think");
      box(c, "#e4ab61", 5, 20, 75, 5);
    },
    function satchel({ c, t }) {
      const up = enter(t);
      line(c, milk, 4, [-9, -13], [-9, -24, 9, -24, 9, -13]);
      box(c, "#a0364c", 0, 6, 48, 39, 8);
      at(c, 0, -7 - 9 * up, 0.13 * up, () => {
        box(c, sky, 0, 0, 32, 21);
        box(c, milk, 0, -4, 24, 6);
      });
      box(c, "#e45a55", 0, 10, 48, 30, 7);
      box(c, "#f48266", 0, 13, 35, 16, 4);
      for (const d of sides) box(c, gold, d * 12, 8, 7, 10);
      twinkle(c, 1, 13, 6);
    },
  ),
  scene(
    "park",
    "#97db78",
    2340,
    "parque|parques|parquecito|zona de juegos",
    "parc|parcs|parc infantil|zona de jocs",
    "park|parks|playground|playgrounds",
    "公園|こうえん|遊園地|ゆうえんち",
    function slide({ c, t }) {
      const slide = 0.145 + 0.832 * ease(t, 0.19, 0.72);
      for (let i = 0; i < 5; i++)
        line(c, sky, 3, [-31 + i * 3, 20 - i * 10], [-18 + i * 3, 20 - i * 10]);
      for (const x of [-31, -18]) line(c, milk, 4, [x, 21], [x + 12, -20]);
      line(c, coral, 8, [-15, -13], [1, -15, 4, 20, 34, 19]);
      line(c, gold, 3, [-15, -16], [1, -18, 4, 17, 34, 16]);
      const u = slide,
        v = 1 - u;
      const dx = 16 * v * v + 6 * u * v + 30 * u * u,
        dy = -2 * v * v + 70 * u * v - u * u;
      const gap = 8.85 / Math.hypot(dx, dy);
      const x =
        -15 * v ** 3 + 3 * v * v * u + 12 * v * u * u + 34 * u ** 3 + dy * gap;
      const y =
        -16 * v ** 3 - 54 * v * v * u + 51 * v * u * u + 16 * u ** 3 - dx * gap;
      const angle = 5.5 * u + 2.8 * u * u;
      dot(c, mint, x, y, 7.5, 7.5, ink);
      line(
        c,
        milk,
        2,
        [x - 4 * cos(angle), y - 4 * sin(angle)],
        [x + 4 * cos(angle), y + 4 * sin(angle)],
      );
      line(c, "#77af59", 4, [-40, 25], [42, 25]);
    },
    function picnic({ c, t }) {
      dot(c, "#99cd74", 0, 18, 62, 12);
      line(c, wood, 6, [-45, 13], [-45, -10]);
      at(c, -45, -10, 0.09 * sin(t * 10), () => {
        dot(c, "#35947a", 0, 0, 16, 14, ink);
        dot(c, "#74c467", -6, -3, 11, 11);
        dot(c, "#a4d86a", 2, -8, 12, 12);
      });

      at(c, 25, -26, 0, () => {
        const angle = 0.405 * cos(10.3 * (t - 0.45));
        const x = 29 * sin(angle),
          y = 29 * cos(angle);
        dot(c, "#61ad65", x * 0.86, 44, 12, 2.5);
        for (const d of sides) {
          line(c, ink, 8, [d * 25, 0], [d * 31, 42]);
          line(c, sky, 4.8, [d * 25, 0], [d * 31, 42]);
          line(c, milk, 3, [d * 8, 0], [x + d * 8, y]);
        }
        box(c, coral, 0, 0, 59, 7, 3);
        for (const d of sides) dot(c, gold, d * 8, 1, 2.8, 2.8, ink, 1.5);
        box(c, gold, x, y, 22, 7, 3);
        line(c, milk, 1.6, [x - 8, y - 1], [x + 8, y - 1]);
      });
      at(c, -26, 9, 0, () => {
        c.scale(-0.72, 0.72);
        cut(c, coral, [-34, 5], [29, 5], [33, 22], [-30, 22]);
        for (let i = -1; i < 2; i++)
          line(c, milk, 4, [13 * i - 6, 7], [13 * i, 20]);
        line(c, milk, 3, [-25, 14], [29, 14]);
        const out = ease(t, 0.151, 0.547),
          bounce = pulse(t, 0.624, 0.075);
        line(c, wood, 5, [-13, -4], [-14, -25, 14, -25, 13, -4]);
        at(c, -6, -5 - 8 * ease(t, 0.306, 0.59), -0.31, () => {
          box(c, gold, 0, 0, 11, 23, 5);
          for (const y of [-6, -1, 4])
            line(c, milk, 2, [-2, y - 1], [2, y + 1]);
        });
        const x = 5 + 17 * out + 5 * ease(t, 0.56, 0.838);
        const y = -6 + 18 * out - 21 * sin(PI * out) - 6 * bounce;
        at(c, x, y, 0.48 * out + 0.72 * ease(t, 0.561, 0.859), () => {
          dot(c, "#fa4d4f", 0, 0, 7.8, 7.8, ink);
          dot(c, milk, -3, -2, 1.9);
          dot(c, mint, 4, -7, 4.4, 2.4);
        });
        cut(c, gold, [-19, -5], [19, -5], [15, 8], [-15, 8]);
        for (const x of [-9, 0, 9]) line(c, wood, 3, [x, -3], [x, 5]);
        box(c, "#a85b3c", 0, -5, 41, 5);
      });
    },
  ),
  scene(
    "tower",
    "#bec8ee",
    2440,
    "torre|torres|torreón",
    "torre|torres|torreta",
    "tower|towers|watchtower|bell tower",
    "塔|タワー|鉄塔|てっとう|電波塔|でんぱとう",
    function lattice({ c, t }) {
      for (const d of sides) {
        line(c, "#b75755", 7, [d * 25, 24], [d * 7, 10, d * 2, -17]);
        line(c, "#ffaa78", 2, [d * 25, 23], [d * 7, 9, d * 2, -17]);
      }
      for (const d of sides) {
        line(c, "#ed8a70", 2.1, [d * 10, 3], [-d * 11, 12], [d * 18, 22]);
        line(c, "#ff9561", 2.1, [d * 3, -11], [-d * 8, 1]);
      }
      for (let i = 0; i < 2; i++) {
        const y = 11 - 16 * i;
        box(c, milk, 0, y, 33 - 15 * i, 6.5, 2);
        for (let j = -1; j <= 1; j++)
          dot(
            c,
            pulse(t, 0.249 + 0.21 * i + 0.061 * j, 0.155) > 0.36 ? gold : plum,
            j * (8 - 3 * i),
            y,
            2,
          );
      }
      line(c, coral, 4, [0, -15], [0, -24]);
      twinkle(c, 0, -24, 4 + 3 * pulse(t, 0.45, 0.19));
      for (const d of sides) {
        const x = d * (12 + 12 * enter(t));
        line(c, sky, 2.8, [x, -21], [x + 7 * d, -15, x, -9]);
      }
    },
    function observation({ c, t }) {
      const top =
        10 - 21 * ease(t, 0.091, 0.607) + 1.3 * pulse(t, 0.691, 0.083);
      cut(c, "#9f8bbc", [-16, 22], [-5, top], [5, top], [16, 22]);
      line(c, milk, 3, [-10, 20], [-2, top]);
      box(c, plum, 0, 23, 40, 8);
      line(c, gold, 3, [0, -27], [0, top - 6]);
      dot(c, coral, 0, -26, 1.9 + 1.1 * cos(14 * t));
      dot(c, "#ee8c75", 0, top - 5, 20, 8, ink);
      box(c, sky, 0, top, 53, 13, 6);
      for (let i = -2; i <= 2; i++)
        line(
          c,
          "#315678",
          3,
          [i * 9 + 3 * sin(t * 6), top - 4],
          [i * 9 + 3 * sin(t * 6), top + 4],
        );
      line(c, milk, 3, [-19, top + 6], [19, top + 6]);
    },
  ),
  scene(
    "church",
    "#e8ba97",
    2390,
    "iglesia|iglesias|capilla|capillas|catedral|catedrales",
    "església|esglésies|la capella|capelles|catedral|catedrals",
    "church|churches|chapel|chapels|cathedral|cathedrals",
    "教会|きょうかい|礼拝堂|れいはいどう|チャペル",
    function chapel({ c, t }) {
      box(c, milk, 4, 12, 55, 23);
      cut(c, coral, [-29, 2], [-14, -12], [18, -12], [35, 2]);
      box(c, "#edbb85", -12, 3, 20, 40);
      cut(c, "#6076b4", [-26, -11], [-12, -21], [2, -11]);
      line(c, gold, 3, [-12, -19], [-12, -29]);
      line(c, gold, 3, [-17, -25], [-7, -25]);
      box(c, plum, -12, 15, 10, 17, 5);
      const glow = enter(t),
        swing = sin(18 * t) * glow;
      box(c, "#644963", -12, -3, 13, 14, 6);
      at(c, -12, -8, 0.85 * swing, () => {
        dot(c, milk, 0, 10, 2.1);
        cut(c, gold, [-5, 8], [-3, -2, 3, -2, 5, 8]);
      });
      for (const x of [8, 21]) {
        box(c, sky, x, 11, 9, 14, 4);
        c.save();
        c.globalAlpha *=
          ease(t, 0.17 + 0.006 * x, 0.29 + 0.006 * x) -
          ease(t, 0.64 + 0.006 * x, 0.76 + 0.006 * x);
        box(c, "#ffcf63", x, 11, 9, 14, 4);
        line(c, milk, 2, [x, 8], [x, 14]);
        c.restore();
      }
      if (glow > 0) {
        c.save();
        c.globalAlpha *= glow;
        paint(c, "#ffdd85", [-17, 22], [-12, 9], [-7, 22], [2, 27], [-26, 27]);
        c.restore();
      }
      for (const s of sides)
        at(c, -12 + 18 * s, -7, 0, () => {
          c.globalAlpha *= Math.abs(swing);
          const r = 6 + 5 * Math.abs(swing);
          line(c, gold, 2.5, [s * r, -6], [s * (r + 5), 0, s * r, 6]);
        });
    },
    function roseGlass({ c, t }) {
      cut(c, "#bb836d", [-42, 27], [-42, -4], [0, -26], [42, -4], [42, 27]);
      line(c, "#efc29e", 4, [-45, -3], [0, -26], [45, -3]);
      line(c, gold, 3, [0, -30], [0, -20]);
      line(c, gold, 3, [-5, -28], [5, -28]);
      for (const d of sides)
        at(c, d * 31, 20, 0, () => {
          cut(c, "#5484bc", [-6, 0], [-6, -16], [0, -24], [6, -16], [6, 0]);
          line(c, milk, 2.6, [0, -17], [0, -4]);
          line(c, milk, 2.6, [-4, -13], [4, -13]);
        });
      at(c, 0, 4, 0, () => {
        c.scale(0.75, 0.75);
        dot(c, plum, 0, 0, 27, 27, gold, 3);
        for (let i = 0; i < 8; i++)
          at(c, 0, 0, (i * PI) / 4, () => {
            const lit = pulse(t, 0.15 + i * 0.09, 0.21);
            dot(c, i % 2 ? sky : rose, 0, -16, 4.6, 7, ink);
            c.save();
            c.globalAlpha *= lit;
            dot(c, milk, 0, -16, 5.1, 8.3, ink);
            c.restore();
            dot(c, gold, 0, -25, 1.6);
          });
        dot(c, "#bd5379", 0, 0, 10, 10, ink);
        line(c, milk, 3, [0, -7], [0, 7]);
        line(c, milk, 3, [-5, -2], [5, -2]);
        twinkle(c, 22 * sin(5 * t), 18 * cos(5 * t), 6);
      });
      for (const d of sides) {
        const fly = ease(t, 0.18 + 0.07 * d, 0.79 + 0.07 * d),
          flap = sin(t * 27 + d);
        at(c, d * (28 + 22 * fly), -16 - 8 * fly, 0, () => {
          c.scale(d, 1);
          dot(c, milk, 0, 0, 6, 3.7);
          dot(c, milk, 4, -2, 3.3);
          paint(c, gold, [6, -3], [10, -2], [6, -1]);
          paint(
            c,
            "#c4e5fb",
            [-4, 1],
            [-10, -2 - flap * 6],
            [-2, -3 - flap * 4],
            [3, 1],
          );
        });
      }
    },
  ),
  scene(
    "store",
    "#83d4c3",
    2120,
    "tienda|tiendas|tiendita|tienda de barrio",
    "botiga|botigues|botigueta|botiga de barri",
    "shop|shops|store|stores|grocery store",
    "店|お店|おみせ|商店|しょうてん|店先|みせさき|コンビニ",
    function awning({ c, t }) {
      box(c, "#f7ae6c", 0, 4, 57, 39);
      box(c, sky, -13, 5, 21, 26);
      line(c, milk, 2.5, [-19, 6], [-11, -2]);
      const open = ease(t, 0.234, 0.493) - ease(t, 0.657, 0.89);
      box(c, plum, 13, 9, 15, 28);
      const w = 15 - 11 * open;
      box(c, "#51838b", 21 - w * 0.5, 9, w, 28);
      dot(c, milk, 21 - w * 0.76, 10, 1.9);
      for (let i = 0; i < 3; i++) {
        const r = 3.8 * ease(t, 0.104 + 0.1 * i, 0.298 + 0.1 * i);
        dot(c, [coral, gold, mint][i], -20 + 7 * i, 12, r);
      }
      box(c, wood, -13, 15, 23, 3.8, 1.6);
      if (open > 0) {
        c.save();
        c.globalAlpha *= open;
        paint(c, gold, [7, 21], [17, 21], [13, 27], [0, 27]);
        c.restore();
      }
      for (let i = -3; i <= 3; i++) {
        const y = -13 + 10 * ease(t, 0.03, 0.37) + 2 * sin(9 * t + i * 0.5);
        cut(
          c,
          i % 2 ? coral : milk,
          [i * 8 - 4, -21],
          [i * 8 + 4, -21],
          [i * 10 + 5, y],
          [10 * i, y + 8, i * 10 - 5, y],
        );
      }
      line(c, milk, 4, [-35, 24], [35, 24]);
    },
    function till({ c, t }) {
      const sell = enter(t);
      box(c, "#459e9d", 0, 4, 46, 29, 6);
      box(c, "#9bdfcf", 0, -15, 28, 18, 5);
      box(c, ink, 0, -15, 21, 11);
      for (let i = -1; i <= 1; i++)
        line(c, mint, 3, [6 * i, -16], [6 * i, -13]);
      for (let i = -2; i <= 2; i++) dot(c, milk, 8 * i, 1, 3);
      box(c, "#368083", 0, 14, 55, 14);
      box(c, "#7bc3b5", 0, 12 + 10 * sell, 50, 10);
      box(c, ink, 0, 12 + 10 * sell, 21, 4);
      at(c, 19 + 16 * sell, -2 - 14 * sell, 10 * t, () => {
        dot(c, gold, 0, 0, 9, 9, wood);
        line(c, milk, 3, [0, -5], [0, 5]);
      });
    },
  ),
  scene(
    "square",
    "#ffbf75",
    2360,
    "plaza|plazas|plazoleta",
    "plaça|places del poble|places de la ciutat|placeta",
    "town square|public square|city square|village square|plaza",
    "広場|ひろば|駅前広場|えきまえひろば",
    function arcades({ c, t }) {
      box(c, "#d48f64", 0, -7, 84, 27);
      for (let i = -2; i <= 2; i++) {
        const x = i * 16;
        box(c, "#5a4661", x, -3, 11, 21, 5);
        box(c, "#f4c787", x, 5, 12, 5);
      }
      cut(c, "#cfabad", [-42, 5], [42, 5], [55, 23], [-55, 23]);
      for (let i = -2; i <= 2; i++)
        line(c, "#966976", 2, [i * 14, 7], [i * 19, 21]);
      line(c, "#99646f", 2, [-45, 14], [45, 14]);
      const pressure = ease(t, 0.139, 0.442) - 0.61 * ease(t, 0.656, 0.9);
      dot(c, "#875670", 0, 18, 24, 5);
      dot(c, "#7e87ab", 0, 16, 23, 6, ink);
      dot(c, sky, 0, 15, 20, 3.5);
      box(c, "#efcfa7", 0, 10, 10, 12, 2);
      dot(c, milk, 0, 5, 12, 3.8, ink);
      dot(c, sky, 0, 4, 8.5, 2);
      for (const d of sides) {
        const x = d * (13 + 5 * pressure);
        line(c, "#49bfea", 3.9, [d * 4, 3], [x, 3 - 17 * pressure, x, 15]);
        line(c, milk, 1.55, [d * 4, 2], [x, 2 - 17 * pressure, x, 13]);
        const q = (t * 3.8 + 0.22 * d + 1) % 1;
        dot(
          c,
          sky,
          x + 6 * d * q,
          14 - 6 * sin(PI * q),
          2.3 * pressure * sin(PI * q),
        );
      }
      line(c, sky, 4, [0, 3], [0, 3 - pressure * (13 + 3 * sin(16 * t))]);
      dot(c, milk, 0, 3 - pressure * (13 + 3 * sin(16 * t)), 2.8 * pressure);
      for (let i = 0; i < 6; i++) {
        const x = i * 14 - 35;
        cut(
          c,
          [gold, sky, rose][i % 3],
          [x - 7, -23],
          [x + 7, -23],
          [x + 5 * sin(9 * t + i), -10],
        );
      }
    },
    function pigeons({ c, t }) {
      cut(c, "#c8ac94", [-41, 1], [41, 1], [60, 27], [-60, 27]);
      for (const y of [9, 17])
        line(c, "#967982", 1.6, [-36 - y, y], [36 + y, y]);
      for (let i = -2; i <= 2; i++)
        line(c, "#967982", 1.6, [i * 13, 1], [i * 22, 26]);
      for (const d of sides) {
        box(c, "#c5856f", 33 * d, -6, 33, 23);
        for (let i = 0; i < 2; i++)
          box(c, "#70445a", d * (25 + i * 15), -3, 11, 17, 5);
        line(c, "#ddaf7b", 4, [16 * d, -17], [50 * d, -17]);
      }
      box(c, "#69758c", 1, 5, 18, 23);
      box(c, "#889ca3", 1, 15, 28, 8);
      box(c, milk, 1, -6, 28, 6);
      dot(c, "#439a94", 1, -14, 9, 7);
      dot(c, mint, 1, -22, 6);
      for (const d of sides) {
        const fly = ease(t, 0.29 + d * 0.04, 0.88);
        at(c, d * (20 + 19 * fly), 13 - 29 * fly, 0, () => {
          c.scale(d, 1);
          dot(c, "#7984b4", 0, 0, 9, 6, ink);
          dot(c, "#aacfe0", 6, -5, 5);
          dot(c, ink, 7, -6, 1.3);
          paint(c, gold, [10, -6], [15, -4], [10, -3]);
          at(c, 1, 0, fly * (0.6 + 0.65 * sin(21 * t)), () =>
            dot(c, milk, -6, 0, 8, 3.4),
          );
        });
      }
    },
  ),
  scene(
    "alley",
    "#9689c9",
    2560,
    "callejón|callejones|callejuela|callejuelas",
    "carreró|carrerons|carreró sense sortida",
    "alley|alleys|alleyway|alleyways|backstreet|backstreets",
    "路地|ろじ|裏通り|うらどおり|横丁|よこちょう",
    function lanternLane({ c, t }) {
      paint(c, "#674b83", [-38, -25], [38, -25], [38, 20], [-38, 20]);
      dot(c, milk, 6 - 11 * ease(t, 0.043, 0.853), -14, 7);
      for (const d of sides) {
        cut(
          c,
          "#395483",
          [42 * d, -25],
          [13 * d, -6],
          [13 * d, 9],
          [42 * d, 23],
        );
        for (let i = 0; i < 3; i++) {
          const on = ease(
            t,
            0.221 + 0.105 * i + 0.089 * d,
            0.33 + 0.105 * i + 0.089 * d,
          );
          box(c, "#363653", d * (18 + 9 * i), 1 - i * 3, 5, 6 + i * 3);
          c.save();
          c.globalAlpha *= on;
          box(c, gold, d * (18 + 9 * i), 1 - i * 3, 5, 6 + i * 3);
          c.restore();
          line(
            c,
            ink,
            2,
            [d * (21 + 10 * i), 1],
            [d * (21 + 10 * i), 10 + i * 5],
          );
        }
      }
      cut(c, "#977ac2", [-12, 9], [12, 9], [42, 24], [-42, 24]);
      const away = ease(t, 0.098, 0.902),
        step = sin(t * 30);
      const x = -13 + 16 * away,
        y = 22 - 12 * away,
        scale = 1.07 - 0.67 * away;
      dot(c, "#624880", x, y, 11 * scale, 2.7 * scale);
      at(c, x, y, -0.055 * step, () => {
        c.scale(scale, scale);
        for (const d of sides)
          line(
            c,
            ink,
            3.5,
            [d * 2.6, -10],
            [d * (4 + 2 * step), -1 - 1.7 * step * d],
          );
        cut(c, "#e8994e", [-4, -20], [4, -20], [8, -6], [0, -3, -8, -6]);
        dot(c, "#3b263e", 0, -19, 6);
        at(c, 0, -16, 0.075 * step, () => {
          line(c, ink, 2.6, [0, -13], [0, -10]);
          cut(
            c,
            mint,
            [-15, 0],
            [-14, -14, 14, -14, 15, 0],
            [9, -3, 5, 0],
            [0, -3, -5, 0],
            [-10, -3, -15, 0],
          );
          line(c, "#248581", 1.8, [-5, -1], [-3, -10, 0, -10], [4, -8, 5, -1]);
        });
      });
      line(c, ink, 2, [-40, -23], [0, -5, 40, -23]);
      for (const d of sides)
        at(c, 21 * d, -16, 0.31 * sin(9 * t + d), () => {
          dot(c, coral, 0, 6, 6, 8, ink);
          line(c, milk, 2, [-3, 6], [3, 6]);
        });
    },
    function binCat({ c, t }) {
      const peek = enter(t);
      cut(c, "#666389", [-53, 27], [-7, -10], [7, -10], [53, 27]);
      for (const d of sides)
        at(c, 0, 0, 0, () => {
          c.scale(d, 1);
          cut(
            c,
            d > 0 ? "#70445d" : "#805777",
            [13, -18],
            [51, -31],
            [51, 25],
            [13, -6],
          );
          line(c, "#ae7980", 2, [16, -9], [50, 11]);
          line(c, "#ae7980", 2, [19, -13], [50, -16]);
          line(c, "#ae7980", 2, [30, -14], [30, -2]);
          line(c, "#ae7980", 2, [41, -15], [41, -25]);
          line(c, "#484568", 4, [46, -25], [46, 19]);
        });
      at(c, -17, 6, 0, () => {
        c.scale(0.84, 0.84);
        at(c, -4, 5 - 16 * peek, 0.13 * sin(12 * t), () => {
          cut(
            c,
            "#716a97",
            [-14, 9],
            [-14, -11],
            [-6, -5],
            [6, -5],
            [14, -11],
            [14, 9],
          );
          dot(c, rose, 0, 5, 2, 1.5);
          for (const d of sides) {
            dot(c, gold, d * 6, 1, 3.5, 3 - 2 * pulse(t, 0.59, 0.07));
            dot(c, ink, d * 6, 1, 1.5);
          }
        });
        cut(c, "#579994", [-27, -3], [11, -3], [8, 23], [-24, 23]);
        for (let i = -1; i <= 1; i++)
          line(c, "#a4dcca", 3, [-8 + 9 * i, 2], [-8 + 9 * i, 18]);
        at(c, -27, -6, -0.68 * peek, () => box(c, mint, 14, 0, 35, 6));
        if (peek > 0.6)
          for (const d of sides) {
            const paw = ease(peek, 0.6, 1);
            dot(
              c,
              "#b4a5ec",
              -5 + d * 9,
              -3 + 3 * paw,
              4.6 * paw,
              5 * paw,
              ink,
              1.6 * paw + 0.01,
            );
          }
      });
      line(c, sky, 2, [12, 19], [28, 19]);
      line(c, sky, 2, [5, 23], [21, 23]);
    },
  ),
  scene(
    "gate",
    "#e7b469",
    2310,
    "portón|portones|verja|verjas|portal",
    "portal|portals|reixa del pati|reixa del jardí|reixes del jardí|portell",
    "gate|gates|gateway|iron gate",
    "門|正門|せいもん|門扉|もんぴ|ゲート",
    function ironwork({ c, t }) {
      for (const d of sides) {
        const open = 1 - 0.7 * enter(t);
        box(c, "#868fa7", d * 33, 2, 12, 45);
        dot(c, gold, d * 33, -23, 6, 6, ink);
        box(c, milk, d * 33, 23, 17, 6);
        at(c, d * 27, 0, 0, () => {
          c.scale(-d * open, 1);
          for (let i = 0; i < 4; i++) {
            const x = 4 + i * 7;
            line(c, "#95aecd", 3, [x, 17], [x, -9 - i * 3]);
            dot(c, gold, x, -10 - i * 3, 2.6);
          }
          line(c, milk, 3, [0, -5], [13, -5, 26, -13]);
          line(c, "#7488ad", 4, [0, 12], [26, 12]);
        });
      }
    },
    function barrier({ c, t }) {
      const up = enter(t);
      box(c, "#47758e", -24, 9, 19, 29, 4);
      at(c, -24, 10, -0.57 * up, () => {
        box(c, milk, 29, 0, 65, 9);
        for (let i = 0; i < 5; i++)
          line(c, coral, 5, [i * 11 + 2, 2], [i * 11 + 5, -2]);
        dot(c, gold, 0, 0, 7, 7, ink);
      });
      box(c, ink, -24, -12, 16, 22);
      dot(c, up > 0.66 ? mint : coral, -24, -12, 5);
      line(c, "#85aeb3", 4, [-43, 25], [40, 25]);
    },
  ),
  scene(
    "yard",
    "#a1d983",
    2410,
    "patio|patios|patio trasero",
    "pati|patis|pati interior|pati del darrere",
    "yard|backyard|backyards|courtyard|courtyards|front yard",
    "庭先|にわさき|中庭|なかにわ|裏庭|うらにわ",
    function laundry({ c, t }) {
      dot(c, "#8ac669", 0, 21, 55, 8);
      for (let i = -5; i <= 5; i++) {
        const x = i * 10;
        cut(
          c,
          "#d99c6d",
          [x - 5, 20],
          [x - 5, 7],
          [x, 2],
          [x + 5, 7],
          [x + 5, 20],
        );
      }
      line(c, "#f8c387", 3, [-54, 14], [54, 14]);
      for (const d of sides) line(c, wood, 4, [d * 39, 22], [d * 39, -24]);
      line(c, milk, 2, [-39, -18], [0, -5, 39, -18]);
      for (const d of sides)
        at(c, 16 * d, -13, -0.28 * sin(t * 8 + d), () => {
          if (d < 0) {
            cut(
              c,
              sky,
              [-7, 0],
              [-14, 7],
              [-10, 13],
              [-8, 10],
              [-8, 23],
              [8, 23],
              [8, 10],
              [10, 13],
              [14, 7],
              [7, 0],
              [0, 7, -7, 0],
            );
            line(c, milk, 3, [-6, 15], [6, 15]);
          } else {
            box(c, rose, 0, 13, 18, 26);
            line(c, milk, 4, [-7, 18], [7, 18]);
          }
          for (const k of sides) line(c, gold, 3, [6 * k, -4], [6 * k, 3]);
        });
      line(c, "#85c479", 5, [-45, 24], [45, 24]);
    },
    function kennel({ c, t }) {
      for (let i = -4; i <= 4; i++) box(c, "#e6ba85", i * 10, 10, 9, 22);
      line(c, "#7dda91", 6, [-46, 24], [46, 24]);
      box(c, "#ca884c", 0, 7, 49, 31);
      box(c, ink, 0, 10, 30, 30, 14);
      cut(c, coral, [-33, -6], [0, -25], [33, -6], [27, 0], [0, -15], [-27, 0]);
      const emerge = enter(t),
        wag = sin(19 * t);
      c.save();
      c.beginPath();
      c.rect(-24, -12, 48, 36);
      c.clip();
      at(
        c,
        4 * sin(11 * t) * emerge,
        13 - 14 * emerge,
        0.27 * sin(9 * t),
        () => {
          dot(c, "#f4b26b", 0, 4, 13, 12, ink);
          for (const d of sides) {
            at(c, d * 11, -1, -d * emerge * (0.47 + 0.33 * wag), () =>
              dot(c, wood, d * 2, 5, 5.7, 9, ink, 1.7),
            );
            dot(c, ink, d * 5, 3, 2);
          }
          dot(c, rose, 0, 13, 3, 4 + sin(23 * t));
          dot(c, milk, 0, 9, 7, 4);
          dot(c, ink, 0, 7, 3);
        },
      );
      c.restore();
      for (const d of sides)
        dot(c, "#f4bf79", d * 11, 22, 5 * emerge, 4.5 * emerge, ink, 1.6);
    },
  ),
];

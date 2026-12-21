const { sin, cos, PI, abs } = Math;
const tau = 2 * PI,
  sides = [-1, 1];
const inkBlue = "#2a2545",
  cream = "#fff3cb",
  gold = "#ffbf4f",
  coral = "#ff6670",
  teal = "#52dbcd",
  sky = "#99deff";
const white = "#fffaf4",
  brown = "#985143",
  leaf = "#80db6d";
function ease(t, a, b) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, a, b, d) => ease(t, a, b) - ease(t, b, d);
function pose(c, x, y, r = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(sx, sy);
}
function path(c, fill, edge, w, start, ...steps) {
  c.beginPath();
  c.moveTo(...start);
  for (const s of steps) {
    if (s.length === 2) c.lineTo(...s);
    else if (s.length === 4) c.quadraticCurveTo(...s);
    else c.bezierCurveTo(...s);
  }
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
const paint = (c, color, ...p) => path(c, color, null, 0, ...p);
const draw = (c, color, ...p) => path(c, color, inkBlue, 2.3, ...p);
const line = (c, color, w, ...p) => path(c, null, color, w, ...p);
function dot(c, color, x, y, w, h = w, r = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r = 3) {
  r = Math.min(w / 2, h / 2, r);
  paint(
    c,
    color,
    [x + r, y],
    [x + w - r, y],
    [x + w, y, x + w, y + r],
    [x + w, y + h - r],
    [x + w, y + h, x + w - r, y + h],
    [x + r, y + h],
    [x, y + h, x, y + h - r],
    [x, y + r],
    [x, y, x + r, y],
  );
}
function eye(c, x, y, r = 3) {
  dot(c, inkBlue, x, y, r, r * 1.22);
  dot(c, white, x - r * 0.27, y - r * 0.47, r * 0.38);
}
function tip(c, x, y, size, r = 0) {
  pose(c, x, y, r, size);
  paint(
    c,
    cream,
    [-1, 0],
    [-0.18, -0.19],
    [0, -1],
    [0.2, -0.19],
    [1, 0],
    [0.2, 0.2],
    [0, 1],
    [-0.18, 0.2],
  );
  c.restore();
}
function coin(c, x, y, r) {
  pose(c, x, y, r);
  dot(c, "#b86632", 0, 1, 9);
  dot(c, "#ffe887", 0, 0, 8.5);
  dot(c, gold, 0, 0, 6);
  paint(c, cream, [0, -5], [3, 0], [0, 5], [-3, 0]);
  c.restore();
}
function cash(c, x, y, r) {
  pose(c, x, y, r);
  box(c, "#239878", -23, -10, 46, 21);
  box(c, "#a4ee94", -22, -10, 44, 18);
  box(c, "#51b98b", -18, -8, 36, 14);
  dot(c, cream, 0, -1, 6);
  for (const s of sides) dot(c, leaf, s * 13, -1, 2.7);
  c.restore();
}
function entry(id, color, duration, es, ca, en, ja, ...scenes) {
  const split = (s) => s.split("|");
  return {
    id,
    color,
    duration,
    words: { es: split(es), ca: split(ca), en: split(en), ja: split(ja) },
    scenes,
  };
}

export default [
  entry(
    "money",
    "#ffcf56",
    2250,
    "dinero|moneda|monedas|billete de cien|en efectivo|dólares|euros",
    "diners|calés|moneda|monedes|bitllet de cent|en efectiu|dòlars|euros",
    "money|cash|coin|coins|banknote|banknotes|dollar|dollars",
    "お金|おかね|小銭|こぜに|硬貨|コイン|紙幣|しへい|札束|さつたば",
    function savings({ c, t, ink }) {
      const drop = ease(t, 0.35, 0.64),
        bump = beat(t, 0.56, 0.65, 0.78);
      ink({ scaleY: 1 - 0.064 * bump });
      const spring = beat(t, 0.63, 0.74, 0.89);
      pose(
        c,
        0,
        8 + 2 * bump - 5 * spring,
        -0.07 * spring,
        1 + 0.08 * bump,
        1 - 0.19 * bump + 0.07 * spring,
      );
      pose(c, -24, -4, 0.46 * sin(17 * t) + 0.45 * spring);
      line(
        c,
        "#ff9eb9",
        3,
        [0, 0],
        [-20, -12, -15, 9, -9, 2],
        [-5, -3, -15, -9, -17, -2],
      );
      c.restore();
      for (const s of sides) box(c, "#d45984", 16 * s - 5, 10, 10, 11);
      draw(
        c,
        "#ff91ad",
        [-29, 1],
        [-29, -24, 26, -24, 30, 0],
        [30, 23, -29, 23, -29, 1],
      );
      paint(c, "#fb668e", [10, -13], [14, -24, 21, -20], [23, -12]);
      if (bump + spring > 0.35)
        line(c, inkBlue, 2.7, [15, -2], [19, -8, 23, -2]);
      else eye(c, 19, -3);
      dot(c, "#ffd4cd", 30, 3, 8, 7);
      for (const x of [27, 33]) dot(c, "#b43d6e", x, 3, 1.6, 3);
      line(c, inkBlue, 3, [-12, -12], [3, -12]);
      c.restore();
      c.save();
      c.beginPath();
      c.rect(-25, -32, 42, 28);
      c.clip();
      coin(c, -4, -23 + 29 * drop, t * 7);
      c.restore();
      tip(c, -20, -14, 7 * beat(t, 0.53, 0.68, 0.89));
    },
    function dispenser({ c, t, glass, ink }) {
      const feed = ease(t, 0.18, 0.51),
        pull = ease(t, 0.67, 0.88);
      ink({ y: 0.03 * feed - 0.03 * pull });
      glass(0, -7, 77, 40, 9, "#5972bd");
      box(c, inkBlue, -29, -13, 58, 9, 4);
      for (let i = 0; i < 3; i++)
        dot(
          c,
          i === Math.floor(t * 6) % 3 ? cream : teal,
          14 + 5 * i,
          -20,
          1.7,
        );
      c.save();
      c.beginPath();
      c.rect(-60, -9, 120, 42);
      c.clip();
      c.globalAlpha *= 1 - pull;
      cash(c, 14 * pull, -19 + 27 * feed + 6 * pull, -0.15 * pull);
      c.restore();
      for (const s of sides)
        line(c, cream, 2, [s * 35, 7], [s * 39, 7 + 9 * feed]);
    },
    function wallet({ c, t, ink }) {
      const fan = beat(t, 0.04, 0.44, 0.96);
      ink({ scaleX: 1 + 0.043 * fan });
      box(c, "#955347", -36, -9, 72, 33, 6);
      for (let i = -1; i <= 1; i++)
        cash(c, i * 11 * fan, 6 - 18 * fan + 5 * abs(i), i * 0.52 * fan);
      box(c, "#e59451", -36, -2, 72, 28, 6);
      line(c, "#ffd185", 2, [-32, 4], [-32, 21], [29, 21]);
      box(c, "#9b493e", 14, 4, 25, 14, 6);
      dot(c, gold, 21, 11, 4);
      tip(c, 22, 9, 6 * beat(t, 0.45, 0.61, 0.76));
    },
  ),
  entry(
    "drink",
    "#ff8daf",
    2110,
    "beber|bebiste|bebo|bebes|bebe|bebemos|bebí|bebiendo|bebida|bebidas",
    "beure|beus|bec|bevem|bevia|bevent|beguda|begudes",
    "drink|drinks|drinking|drank|beverage|beverages",
    "飲む|のむ|飲んで|のんで|飲んだ|のんだ|飲みたい|のみたい|飲み物|のみもの",
    function smoothie({ c, t, ink }) {
      const sip = ease(t, 0.2, 0.74),
        suck = beat(t, 0.11, 0.32, 0.51) + beat(t, 0.5, 0.66, 0.81);
      ink({ scaleX: 1 - 0.034 * suck });
      pose(c, 21, -5, 0, 1 - 0.065 * suck, 1 + 0.045 * suck);
      dot(c, "#409867", 0, 2, 28, 19);
      dot(c, leaf, 0, 0, 28, 19);
      dot(c, "#d6f693", 0, 7, 25, 11);
      for (const s of sides) {
        dot(c, leaf, s * 14, -11, 11);
        dot(c, cream, s * 14, -11, 8, 8 - 5 * suck);
        dot(c, inkBlue, s * 14 - 2, -10, 4, 4 - 2 * suck);
        dot(c, coral, s * 17, 4, 5, 2);
      }
      dot(c, inkBlue, -4, 6, 6 - 2 * suck, 4);
      c.restore();
      pose(c, -27, 6, 0, 0.83);
      draw(c, "#93dbff", [-23, -12], [22, -12], [17, 26], [-16, 26]);
      const y = -9 + 24 * sip;
      paint(
        c,
        "#ef639c",
        [-20 + 4 * sip, y],
        [0, y + 4 * sin(18 * t), 20 - 4 * sip, y],
        [15, 23],
        [-14, 23],
      );
      for (let i = 0; i < 5; i++)
        dot(c, inkBlue, -10 + 5 * i, 19 + 2 * sin(i + 10 * t), 2.5);
      box(c, "#faacbc", -27, -15, 54, 7);
      line(c, white, 3, [-16, -3], [-14, 9]);
      c.restore();
      line(c, cream, 6, [-24, 16], [-17, -17], [16, 1]);
      line(c, "#a24380", 2.7, [-24, 16], [-17, -17], [16, 1]);
      const p = (t * 2.5) % 1;
      dot(
        c,
        inkBlue,
        p < 0.5 ? -24 + 14 * p : -17 + 66 * (p - 0.5),
        p < 0.5 ? 16 - 66 * p : -17 + 36 * (p - 0.5),
        3.1 * sin(PI * p),
      );
    },
    function coconut({ c, t, ink }) {
      const sway = sin(t * 11),
        flick = beat(t, 0.23, 0.48, 0.69);
      ink({ rotate: sway * 0.034 });
      pose(c, 0, 6, 0.19 * sway);
      line(c, cream, 4, [6, -9], [20, -30], [34, -27]);
      pose(c, -6, -7, -0.37 + sway * 0.31, 1 - 0.59 * flick, 1 + 0.09 * flick);
      line(c, gold, 2.5, [0, 0], [0, -23]);
      draw(
        c,
        coral,
        [-20, -11],
        [-10, -24, 0, -22],
        [13, -21, 20, -11],
        [10, -14, 6, -10],
        [0, -13, -6, -10],
        [-13, -13, -20, -11],
      );
      paint(c, cream, [0, -21], [-6, -11], [6, -11]);
      c.restore();
      draw(c, brown, [-27, -9], [-20, 31, 21, 31, 27, -9]);
      dot(c, cream, 0, -9, 27, 7);
      dot(c, "#a2eae0", 0, -9, 19, 4);
      line(c, cream, 4, [6, -8], [13, -19]);
      line(c, gold, 2.5, [-6, -8], [-8 + 3 * sway, -14]);
      for (let i = -1; i <= 1; i++) {
        const p = ease(t, 0.27 + i * 0.05, 0.75 + i * 0.05);
        dot(
          c,
          teal,
          13 + 22 * p + 8 * i,
          -8 - 14 * sin(PI * p) + 16 * p * p,
          3.3 * sin(PI * p),
          4.2 * sin(PI * p),
          0.47,
        );
      }
      for (const s of sides)
        line(c, "#dd865b", 3, [16 * s, 1], [14 * s, 9, 8 * s, 13]);
      c.restore();
    },
  ),
  entry(
    "bottle",
    "#78e2ba",
    2390,
    "botella|botellas|botellita|botellitas",
    "ampolla|ampolles|ampolleta|ampolletes",
    "bottle|bottles|hip flask",
    "瓶|びん|ボトル|空き瓶|あきびん",
    function castaway({ c, t, ink }) {
      const bob = sin(13 * t);
      ink({ y: 0.048 * bob });
      pose(c, 0, 0, 0.92 + 0.12 * bob, 0.89);
      box(c, brown, -6, -37, 12, 15);
      draw(
        c,
        "#4bc9bb",
        [-7, -29],
        [7, -29],
        [7, -13],
        [17, -9, 17, -4],
        [17, 25],
        [17, 32, 10, 32],
        [-11, 32],
        [-17, 32, -17, 24],
        [-17, -4],
        [-17, -9, -7, -13],
      );
      box(c, cream, -9, -3, 17, 27);
      box(c, coral, -9, 5, 17, 5);
      line(c, white, 3, [-12, 0], [-12, 14]);
      c.restore();
      for (let i = 0; i < 2; i++) {
        pose(c, (i ? 10 : -10) + bob * 6, 14 + i * 9);
        line(
          c,
          i ? sky : "#3b91ce",
          4,
          [-37, 0],
          [-26, -8, -12, 8, 0, 0],
          [13, -8, 24, 8, 37, 0],
        );
        c.restore();
      }
    },
    function uncork({ c, t, ink }) {
      const pop = ease(t, 0.23, 0.41),
        kick = beat(t, 0.24, 0.34, 0.52);
      ink({ y: 0.04 * kick, rotate: 0.04 * kick });
      pose(c, -7, 5 + 3 * kick, 0.53 - 0.15 * kick, 0.86);
      draw(
        c,
        "#2c9577",
        [-7, -26],
        [7, -26],
        [7, -13],
        [18, -4, 18, 1],
        [18, 22],
        [-18, 22],
        [-18, 1],
        [-17, -5, -7, -13],
      );
      box(c, gold, -8, -27, 16, 7);
      box(c, cream, -16, 2, 32, 13);
      dot(c, coral, 0, 8, 6);
      c.restore();
      pose(
        c,
        5 + 40 * ease(t, 0.23, 0.79),
        -17 - 8 * pop + 33 * ease(t, 0.43, 0.86),
        0.53 + 7 * ease(t, 0.23, 0.92),
      );
      box(c, "#e9a06a", -6, -6, 12, 12);
      line(c, brown, 2, [-3, -2], [3, -2]);
      c.restore();
      for (let i = 0; i < 6; i++) {
        const p = ease(t, 0.22, 0.52 + 0.06 * i);
        dot(
          c,
          cream,
          5 + (i - 2) * 7 * p,
          -16 - 10 * sin(PI * p) + 32 * p * p,
          3 * sin(PI * p),
        );
      }
    },
  ),

  entry(
    "drunk",
    "#fa8ba2",
    2470,
    "borracho|borracha|borrachos|borrachas|ebrio|ebria|borrachera|embriagado|embriagada",
    "borratxo|borratxa|borratxos|borratxes|ebri|èbria|borratxera",
    "drunk|tipsy|drunken",
    "酔う|酔った|酔って|酔ってる|酔っ払い|よっぱらい|酔っ払う|よっぱらう|酔っ払った|よっぱらった",
    function dizzy({ c, t, fran, ink }) {
      const sway = sin(t * 12),
        hiccup = beat(t, 0.21, 0.29, 0.41) + beat(t, 0.61, 0.68, 0.82);
      ink({ rotate: sway * 0.056, y: -0.048 * hiccup });
      const tilt = 0.24 + 0.34 * sway;
      const handX = 22 + 4 * sway - 11 * cos(tilt) - 8 * sin(tilt),
        handY = 3 - 5 * hiccup - 11 * sin(tilt) + 8 * cos(tilt);
      line(
        c,
        "#8897cd",
        8,
        [-8 + 8 * sway, 17 - 4 * hiccup],
        [6, 22, handX, handY],
      );
      pose(c, -14 + 8 * sway, 5 - 4 * hiccup, 0.34 * sway);
      fran(0, 0, 1, 0, "sleep");
      for (const s of sides) dot(c, "#fb6565", s * 10, 3, 4, 2.3);

      c.restore();
      pose(c, 22 + 4 * sway, 3 - 5 * hiccup, tilt);
      draw(
        c,
        "#41b783",
        [-5, -23],
        [5, -23],
        [5, -10],
        [12, -7, 12, -2],
        [12, 20],
        [-12, 20],
        [-12, -2],
        [-12, -8, -5, -10],
      );
      box(c, gold, -7, -23, 14, 5);
      box(c, cream, -11, 0, 22, 14);
      dot(c, "#c93d66", 0, 7, 5);
      line(c, "#9fe4b5", 3, [-6, -6], [-8, -3]);
      line(c, "#ffbf94", 7, [-11, 5], [-6, 5]);
      for (let i = 0; i < 3; i++)
        line(c, "#ffcc9d", 3, [-12, 5 + i * 4], [-7, 5 + i * 4]);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const a = t * 10 + (i * tau) / 3;
        tip(c, -14 + 8 * sway + 25 * cos(a), -21 + 5 * sin(a), 5 + sin(a), a);
      }
    },
    function octopus({ c, t, ink }) {
      const sway = sin(t * 15);
      ink({ x: 0.04 * sway });
      pose(c, -4, 0, 0.21 * sway);
      for (let i = -2; i <= 2; i++) {
        const x = i * 13;
        line(
          c,
          "#f56778",
          7,
          [x * 0.4, 5],
          [x, 24 + 3 * sin(i + t * 15), x + 5, 15],
        );
        dot(c, "#ffb88b", x + 4, 16, 2);
      }
      dot(c, coral, 0, -5, 21, 18);
      dot(c, "#ffad9e", -7, -17, 7, 3, -0.32);
      for (const s of sides) {
        line(c, inkBlue, 2.6, [s * 5, -6], [s * 9, -2, s * 13, -6]);
        dot(c, "#cf385e", s * 14, 0, 5, 3);
      }
      dot(c, cream, 0, 3, 7, 6);
      dot(c, brown, 0, 3, 4);
      c.restore();
      pose(c, 32, 1 + 5 * sway, 0.28 * sway);
      line(c, cream, 5, [12, -5], [27, -11, 27, 13, 12, 10]);
      path(
        c,
        "#f19121",
        cream,
        3,
        [-13, -13],
        [13, -13],
        [13, 17],
        [-13, 17],
        [-13, -13],
      );
      box(c, "#ffd34a", -9, -8, 6, 20);
      dot(c, white, 0, -12, 15, 6);
      dot(c, white, 4, -16, 8, 6);
      dot(c, white, -7, -14, 7, 6);
      dot(c, white, -10, -8, 4, 8 + 2 * sway);
      line(c, coral, 7, [-17, 2], [-10, 16, 7, 8]);
      c.restore();
      for (let i = 0; i < 2; i++) {
        const p = (t * 2 + i * 0.5) % 1;
        dot(
          c,
          "#fff7cf",
          17 + 6 * sin(5 * p + i),
          -15 - 11 * p,
          4 * sin(PI * p),
        );
      }
    },
  ),
  entry(
    "beer",
    "#ffbd34",
    2190,
    "cerveza|cervezas|cervecita|cervecitas|birra|birras",
    "cervesa|cerveses|cerveseta|cervesetes|birra|birres",
    "beer|beers|lager|pint of beer",
    "ビール|生ビール|なまビール|麦酒",
    function froth({ c, t, ink }) {
      const foam = beat(t, 0.09, 0.44, 0.94);
      ink({ y: -0.04 * foam });
      pose(c, -4, 1, 0.08 * sin(10 * t));
      line(c, sky, 6, [21, -8], [47, -17, 44, 20, 20, 16]);
      box(c, cream, -23, -14, 47, 41, 6);
      box(c, gold, -19, -11, 39, 33);
      for (let i = -1; i <= 1; i++) {
        box(c, "#f19628", i * 11 - 3, -8, 7, 27);
        const a = (t * 1.7 + 0.33 * i + 1) % 1;
        dot(c, cream, i * 11, 17 - 25 * a, 3 * sin(PI * a));
      }
      box(c, white, -13, -13, 7, 9 + foam * 16, 4);
      for (let i = -2; i <= 2; i++)
        dot(c, white, i * 9, -12 - foam * (6 - abs(i) * 2), 7 + foam * 2);
      c.restore();
    },
    function draft({ c, t, ink }) {
      const pull = beat(t, 0.06, 0.29, 0.76),
        level = ease(t, 0.17, 0.68);
      ink({ scaleY: 1 + 0.032 * pull });
      box(c, "#526c94", -36, -20, 19, 47);
      box(c, "#abcbe2", -32, -18, 6, 39);
      box(c, "#ccdeed", -40, -16, 64, 12);
      box(c, gold, 11, -10, 13, 10);
      line(c, gold, 5, [18, -11], [17 + 14 * pull, -25]);
      dot(c, coral, 17 + 14 * pull, -25, 6);
      const y = 24 - 17 * level;
      paint(c, sky, [2, 4], [33, 4], [29, 27], [6, 27]);
      paint(
        c,
        "#ffac35",
        [8 - 2 * level, y],
        [27 + 2 * level, y],
        [27, 24],
        [8, 24],
      );
      if (pull > 0.01) line(c, gold, 5 * pull, [17, -3], [17, y]);
      for (let i = -2; i <= 2; i++) {
        const p = (t * 3 + 0.45 * i + 1) % 1;
        dot(
          c,
          cream,
          17 + i * 4,
          24 - 16 * level * p,
          1.7 * level * sin(PI * p),
        );
        dot(
          c,
          white,
          17 + i * (4.5 + level),
          y - 0.8 * level,
          (4 + sin(t * 26 + i)) * Math.sqrt(level),
        );
      }
      line(c, white, 2, [6, 6], [9, 19]);
    },
  ),
  entry(
    "cigarette",
    "#ff9c67",
    2330,
    "cigarrillo|cigarrillos|cigarro|cigarros|tabaco|colilla|colillas",
    "cigarreta|cigarretes|tabac|burilla|burilles",
    "cigarette|cigarettes|cigarette butt|cigarette butts|tobacco",
    "煙草|たばこ|吸い殻|すいがら",
    function ashtray({ c, t, ink }) {
      const fall = ease(t, 0.35, 0.63);
      ink({ y: 0.033 * beat(t, 0.55, 0.63, 0.79) });
      paint(
        c,
        "#71859c",
        [-39, 7],
        [39, 7],
        [31, 23, 29, 27, 0, 27],
        [-30, 27, -34, 21, -39, 7],
      );
      dot(c, sky, 0, 8, 39, 11);
      dot(c, "#334263", 0, 9, 32, 7);
      pose(c, -12, -5, 0.36 - 0.08 * fall);
      box(c, cream, -31, -5, 57, 10);
      box(c, "#df8a42", -32, -5, 17, 10);
      box(c, coral, 22, -5, 6, 10);
      box(c, "#92949e", 26 + fall * 5, -5 + fall * 8, 6, 9);
      c.restore();
      dot(c, "#ffa049", 13, 2, 2 + sin(10 * t));
      for (let i = 0; i < 3; i++) {
        const p = (i / 3 + t) % 1;
        c.save();
        c.globalAlpha *= sin(PI * p);
        line(
          c,
          "#cdd6e8",
          3,
          [14, 1 - 24 * p],
          [21, -2 - 24 * p, 14, -7 - 24 * p],
        );
        c.restore();
      }
    },
    function packet({ c, t }) {
      pose(c, 0, 5, -0.14);
      const open = beat(t, 0.09, 0.44, 0.92);
      pose(c, -22, -10, -open * 0.36);
      box(c, "#b53c57", 0, -9, 44, 11);
      c.restore();
      for (let i = -2; i <= 2; i++) {
        const y = -12 - open * (11 + 4 * sin(i * 3 + 1));
        box(c, "#ffac5c", i * 8 - 3.5, y, 7, 22, 1);
        dot(c, cream, i * 8, y, 3.5, 1.4);
      }
      box(c, white, -23, -9, 46, 30);
      paint(c, coral, [-23, -9], [0, 4], [23, -9], [23, 19], [-23, 19]);
      dot(c, gold, 0, 6, 6);
      c.restore();
    },
  ),
  entry(
    "smoke",
    "#b3c8e4",
    2560,
    "humo|humareda|fumar|fumo|fuma|fumas|fumando",
    "fum|fumar|fumo|fuma|fumes|fumant|fumarada",
    "smoke|smokes|smoking|smoky|smoked",
    "煙|けむり|煙たい|けむたい|煙る|けむる|煙い|けむい",
    function incense({ c, t, ink }) {
      const drift = sin(10 * t);
      ink({ rotate: 0.025 * drift });
      dot(c, "#a35548", 0, 24, 31, 3);
      path(
        c,
        "#df7d48",
        "#ffb35c",
        2,
        [-43, 11],
        [-28, 19, 29, 19, 42, 11],
        [39, 30, -39, 30, -43, 11],
      );
      for (let i = -2; i <= 2; i++)
        dot(c, cream, 12 * i, 21 - abs(i) * 1.5, 1.8);
      const x = -15 + 10 * t,
        y = -7 + 7 * t;
      line(c, "#ffb16e", 3.8, [28, 16], [x, y]);
      line(c, "#78506d", 4, [25, 15], [10, 7]);
      dot(c, "#ff734755", x, y, 6 + sin(25 * t));
      dot(c, coral, x, y, 4);
      dot(c, cream, x, y, 2);
      for (let i = 0; i < 2; i++) {
        const p = (i * 0.5 + 2.1 * t) % 1;
        dot(c, "#ffb873", x - 4 * p, y + 18 * p, 2 * sin(PI * p));
      }
      const upper = x + 12 * drift;
      line(
        c,
        "#9edffe99",
        6,
        [x, y - 3],
        [x - 12, y - 10, x + 15, -13, x + 4, -19],
        [x - 3, -23, upper - 11, -23, upper, -28],
      );
      line(
        c,
        white,
        2.4,
        [x, y - 4],
        [x - 9, y - 11, x + 17, -15, x + 5, -20],
        [x, -24, upper - 10, -22, upper, -28],
      );
      const p = (t * 2) % 1;
      pose(c, upper + 9 * p, -20 - 4 * p, 0.7 * drift, 0.15 + 0.83 * p);
      c.globalAlpha *= sin(PI * p);
      dot(c, "#d5e6ff", 0, 0, 10, 6);
      c.restore();
    },
    function chimney({ c, t }) {
      box(c, "#bf5e44", -35, -4, 26, 30);
      for (let i = 0; i < 3; i++) {
        line(c, "#ffba82", 2, [-35, 3 + 8 * i], [-9, 3 + 8 * i]);
        line(
          c,
          "#ffba82",
          2,
          [-17 - (i % 2) * 10, 3 + 8 * i],
          [-17 - (i % 2) * 10, -4 + 8 * i],
        );
      }
      box(c, "#fd8554", -39, -9, 34, 9);
      box(c, "#73334e", -35, -10, 26, 4);
      line(c, "#7883c7", 6, [-47, 26], [7, 26]);
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.27 + i / 4) % 1;
        const y = -9 - 10 * sin(PI * p) + 4 * sin(14 * p - 9 * t);
        pose(
          c,
          -22 + 70 * p * p,
          y,
          0.25 * sin(t * 14 + i),
          0.33 + 0.62 * sin(PI * p),
        );
        c.globalAlpha *= 1 - ease(p, 0.72, 1);
        dot(c, "#a3aace", 0, 1, 15, 9);
        dot(c, "#c1cee5", 7, -2, 10, 8);
        dot(c, "#edf4ff", -3, -3, 10, 7);
        dot(c, "#dbe5fc", -11, 1, 6, 6);
        c.restore();
      }
    },
  ),
  entry(
    "sugar",
    "#ffeace",
    1940,
    "azúcar|azucarillo|azucarillos|azucarado|azucarada",
    "sucre|sucres|terròs de sucre|terrossos de sucre|ensucrat|ensucrada",
    "sugar|sugary|sugar cube|sugar cubes",
    "砂糖|さとう|角砂糖|かくざとう|シュガー",
    function cubes({ c, t, ink }) {
      const grip = ease(t, 0.09, 0.24) - ease(t, 0.73, 0.93);
      const hop = beat(t, 0.21, 0.48, 0.78);
      ink({ y: -0.04 * hop });
      dot(c, "#7089b1", -10, 22, 38, 5);
      for (let i = 0; i < 3; i++) {
        pose(
          c,
          -10 + (i === 2 ? 2 + 27 * hop : i * 26 - 13),
          i === 2 ? -7 - 6 * hop : 12,
          i === 2 ? hop * 0.24 : 0,
          0.9,
        );
        draw(
          c,
          white,
          [-13, -7],
          [1, -12],
          [13, -7],
          [13, 8],
          [1, 13],
          [-13, 8],
        );
        paint(c, "#aebde7", [1, -1], [13, -7], [13, 8], [1, 13]);
        paint(c, "#d0e6ff", [-13, -7], [1, -1], [1, 13], [-13, 8]);
        for (let k = 0; k < 3; k++)
          dot(c, white, -10 + 3 * k, 4 + 2 * sin(4 * k), 1.35);
        c.restore();
      }
      pose(c, -8 + 27 * hop, 3 - 6 * hop, 0.06 - 0.15 * grip);
      line(c, "#aee6ff", 5, [12, 0], [42, -10]);
      paint(c, "#80abce", [-17, -4], [17, -4], [14, 8, -13, 8, -17, -4]);
      line(c, "#dff5ff", 2.5, [-16, -4], [15, -4]);
      c.restore();
      for (let i = 0; i < 6; i++) {
        const p = (t * 3.5 + i / 6) % 1;
        dot(
          c,
          cream,
          13 + 16 * hop + i * 1.8,
          2 - 5 * hop + 22 * p,
          1.7 * hop * sin(PI * p),
        );
      }
      tip(c, -20, -15, 6 * beat(t, 0.28, 0.56, 0.75));
    },
    function sugarBag({ c, t }) {
      const pour = beat(t, 0.07, 0.45, 0.84);
      const angle = -0.24 - 0.38 * pour;
      const x = 22 - 17 * pour,
        y = -14 + sin(27 * t) * pour;
      dot(c, "#4785b0", -18, 24, 31, 4);
      line(c, "#70d3ee", 5, [-36, 9], [-55, 5, -48, 24, -30, 17]);
      draw(c, "#38acd5", [-39, 5], [2, 5], [-1, 31, -35, 31, -39, 5]);
      line(c, sky, 3, [-32, 12], [-31, 16, -27, 18]);
      dot(c, white, -18, 5, 21, 6);
      dot(c, "#8f4e41", -18, 5, 18, 4);
      dot(c, "#bd7a56", -18, 6, 13, 2.7);
      pose(c, x, y, angle, 0.83);
      box(c, "#f478aa", -21, -11, 42, 22, 2);
      for (let i = -1; i <= 1; i++)
        line(c, white, 4, [i * 9, -10], [i * 9, 10]);
      line(c, "#ffbbd2", 3, [18, -9], [18, 9]);
      c.restore();
      for (let i = 0; i < 11; i++) {
        const p = (i / 11 + t * 3.2) % 1;
        const sx = x - 16.8 * cos(angle),
          sy = y - 16.8 * sin(angle);
        dot(
          c,
          white,
          sx - (sx + 20) * p + 3 * sin(i * 17),
          sy + (6 - sy) * p * p,
          1.95 * pour,
        );
      }
      for (const s of sides) {
        const p = (t * 3.2) % 1;
        dot(
          c,
          cream,
          -20 + s * (3 + 8 * p),
          6,
          3.8 * pour * sin(p * PI),
          1.3 * pour,
        );
      }
      tip(c, -29, -5, 7 * beat(t, 0.35, 0.5, 0.66));
    },
  ),

  entry(
    "sweetness",
    "#ff79ae",
    2050,
    "dulce|dulces|dulzura|dulzuras|endulzar|endulza|endulzas",
    "dolç|dolça|dolços|dolces|dolçor|dolçament",
    "sweet|sweets|sweetness|sweeter|sweetest|sweetly",
    "甘い|あまい|甘さ|あまさ|甘く|あまく|甘くて|あまくて",
    function candy({ c, t, ink }) {
      const twist = beat(t, 0.14, 0.43, 0.86);
      ink({ scaleX: 1 + 0.033 * twist });
      pose(c, 0, 0, 0.24 * sin(10 * t));
      for (const s of sides) {
        pose(c, s * 18, 0, 0, s, 0.98 - 0.41 * twist);
        draw(
          c,
          "#ff85ac",
          [0, 0],
          [23, -14],
          [20, -5],
          [25, 1],
          [20, 7],
          [23, 15],
        );
        line(c, cream, 2, [6, 0], [16, -4]);
        c.restore();
      }
      pose(c, 0, 0, 2 * twist);
      dot(c, cream, 0, 0, 21);
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6);
        paint(
          c,
          coral,
          [0, 0],
          [8, -7, 4, -15, 1, -21],
          [7, -20, 13, -17],
          [15, -8, 8, -1, 0, 0],
        );
      }
      dot(c, "#ffffffcb", -8, -12, 6, 3, -0.44);
      c.restore();
      c.restore();
    },
    function cottonCandy({ c, t }) {
      const wind = ease(t, 0.05, 0.65);
      pose(c, 0, 0, 0.31 * sin(t * 8));
      paint(c, cream, [-5, -4], [7, -4], [0, 29]);
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8 + t * 8;
        dot(
          c,
          i % 2 ? "#f98bbe" : "#ffb6d7",
          12 * cos(a),
          -7 + 8 * sin(a),
          5 + 7 * wind,
        );
      }
      dot(c, "#f99ec8", 0, -7, 14 + 6 * wind, 13);
      line(c, "#ffe7f4", 3, [-17, -9], [-3, -1, 15, -16]);
      tip(c, 29, -6, 6 * sin(t * PI));
      c.restore();
    },
  ),
  entry(
    "fruit",
    "#ffa158",
    2410,
    "fruta|frutas|fruto|frutos",
    "fruita|fruites|fruit|fruits",
    "fruit|fruits|fruity",
    "果物|くだもの|果実|かじつ|フルーツ",
    function basket({ c, t, ink }) {
      const drop = ease(t, 0.19, 0.45);
      const bounce = beat(t, 0.39, 0.58, 0.79);
      const dip = beat(t, 0.34, 0.46, 0.57) + 0.6 * beat(t, 0.71, 0.79, 0.9);
      ink({ y: 0.046 * dip });
      pose(c, 0, dip * 3, 0.052 * sin(12 * t), 1, 1 - 0.09 * dip);
      line(c, "#dd964f", 5, [-27, 7], [-27, -37, 27, -37, 27, 7]);
      pose(c, -17 - 9 * bounce, -1 - 10 * bounce, -0.39 * bounce);
      dot(c, coral, 0, 0, 13, 13);
      line(c, brown, 3, [0, -9], [-1, -16]);
      dot(c, leaf, -5, -14, 6, 3, 0.46);
      dot(c, "#f6ffc0", -5, -6, 4, 2, -0.8);
      c.restore();
      paint(
        c,
        gold,
        [-13, -6],
        [4, -26, 21, 0, 32, -19],
        [31, 7, 4, 10, -13, -6],
      );
      pose(
        c,
        19 - 15 * drop,
        -13 + 10 * drop - 5 * bounce,
        0.78 * (1 - drop) - 0.28 * bounce,
      );
      line(c, brown, 3, [0, -9], [1, -15]);
      dot(c, "#37b380", 6, -13, 6, 3, -0.52);
      dot(c, leaf, 0, 0, 12);
      dot(c, "#c7ef86", -4, -4, 4);
      c.restore();
      draw(c, "#ca7945", [-35, 3], [36, 3], [25, 25], [-26, 25]);
      for (let x = -22; x < 26; x += 11)
        line(c, gold, 3, [x, 6], [x * 0.73, 23]);
      line(c, "#ffcb7a", 5, [-36, 3], [36, 3]);
      line(c, "#ffb65e", 3, [-29, 15], [29, 15]);
      c.restore();
    },
    function skewer({ c, t }) {
      pose(c, 0, 0, -0.24 + 0.1 * sin(t * 9));
      line(c, "#f3c380", 3, [-48, 0], [46, 0]);
      for (let i = 0; i < 3; i++) {
        pose(
          c,
          -21 + i * 21 + 12 * (1 - ease(t, i * 0.12, 0.43 + i * 0.12)),
          0,
          0,
          1,
          0.45 + 0.55 * abs(cos(7 * t + i)),
        );
        if (i === 0) {
          dot(c, "#9ed755", 0, 0, 12);
          dot(c, cream, 0, 0, 5);
          for (let j = 0; j < 8; j++)
            dot(c, inkBlue, 7 * cos((j * PI) / 4), 7 * sin((j * PI) / 4), 1);
        } else if (i === 1) {
          box(c, gold, -10, -11, 20, 22);
          box(c, cream, -6, -8, 12, 4);
        } else {
          paint(
            c,
            coral,
            [-11, -7],
            [-5, -18, 16, -10, 10, 1],
            [8, 17, -6, 19, -11, -7],
          );
          for (let j = -1; j <= 1; j++) dot(c, cream, j * 5, 0, 1.2, 2);
          line(c, leaf, 4, [-8, -10], [2, -7], [8, -10]);
        }
        c.restore();
      }
      c.restore();
    },
  ),
  entry(
    "apple",
    "#ff6667",
    2150,
    "manzana|manzanas|manzanita|manzanitas",
    "poma|pomes|pometa|pometes",
    "apple|apples",
    "林檎|りんご|青りんご|青林檎|あおりんご",
    function candiedApple({ c, t, ink }) {
      const glaze = ease(t, 0.12, 0.65),
        twist = 0.4 * sin(8 * t);
      ink({ rotate: 0.089 * twist });
      pose(c, 0, -6, twist);
      line(c, "#fbd090", 6, [0, 11], [0, 35]);
      draw(
        c,
        "#ee2447",
        [-22, -6],
        [-17, -26, -6, -20, 0, -17],
        [25, -31, 29, 12, 11, 18],
        [-9, 26, -25, 9, -22, -6],
      );
      c.save();
      c.clip();
      const y = -15 + 14 * glaze;
      paint(
        c,
        "#bd4c25",
        [-26, -24],
        [26, -24],
        [26, y],
        [12, y + 8, 16, y - 2, 10, y],
        [4, y + 2, 11, y + 13, 0, y + 13],
        [-8, y + 12, -1, y, -11, y + 1],
        [-13, y + 6, -18, y + 6, -26, y],
      );
      line(c, "#f79037", 4, [-16, -7], [-11, -18, 10, -13, 18, -8]);
      for (let i = -2; i <= 2; i++)
        dot(c, cream, i * 6, -8 + 3 * sin(i * 8), 1.9);
      c.restore();
      line(c, "#ffd4a1", 3, [-18, -6], [-18, -12, -13, -14]);
      tip(c, 21, -8, 7 * beat(t, 0.32, 0.54, 0.73));
      c.restore();
    },
    function splitApple({ c, t }) {
      const part = beat(t, 0.07, 0.52, 0.93);
      for (const s of sides) {
        pose(c, s * (2 + 11 * part), 2, -s * 0.27 * part, s, 1);
        line(c, brown, 3, [0, -12], [1, -25]);
        path(
          c,
          "#ffebb0",
          "#ef495a",
          5,
          [1, -16],
          [15, -27, 31, -13, 25, 4],
          [22, 16, 15, 24, 1, 18],
        );
        dot(c, "#ffcc7f", 4, 0, 5, 10);
        dot(c, brown, 6, 0, 2.6, 5, 0.45);
        c.restore();
      }
      tip(c, 0, -2, 7 * beat(t, 0.34, 0.53, 0.78));
    },
  ),
  entry(
    "orange",
    "#ff9e35",
    2200,
    "naranja|naranjas|mandarina|mandarinas",
    "taronja|taronges|mandarina|mandarines",
    "orange|oranges|tangerine|tangerines",
    "蜜柑|みかん|オレンジ",
    function orangeSlice({ c, t, ink }) {
      const split = ease(t, 0.1, 0.44) - ease(t, 0.77, 0.98),
        bounce = beat(t, 0.36, 0.48, 0.62);
      ink({ scaleX: 1 + 0.045 * bounce, y: -0.025 * split });
      pose(c, -17 * split, 2 + 2 * bounce, -0.17 + 0.4 * split);
      dot(c, "#ed641b", 0, 0, 23, 24);
      dot(c, "#ff9a21", -2, -2, 21, 21);
      line(c, cream, 3, [-15, -7], [-14, -13, -8, -15]);
      for (let i = 0; i < 5; i++)
        dot(c, "#ed7015", -10 + i * 4, 11 + 4 * sin(i * 2), 1.5);
      line(c, brown, 3, [0, -19], [2, -26]);
      paint(c, leaf, [1, -23], [8, -33, 22, -29], [19, -18, 1, -23]);
      c.restore();
      pose(
        c,
        18 * split,
        3 * bounce + 0.8 * split,
        -0.38 + 1.55 * split,
        0.06 + 0.94 * split,
        1,
      );
      dot(c, "#ff8417", 0, 0, 24);
      dot(c, cream, 0, 0, 20.5);
      for (let i = 0; i < 8; i++) {
        pose(c, 0, 0, (i * PI) / 4);
        paint(
          c,
          i % 2 ? "#ffad24" : "#ff8a1f",
          [3, 0],
          [17, -5.8],
          [20, 0, 17, 5.8],
        );
        c.restore();
      }
      c.restore();
      for (const s of sides) {
        const p = ease(t, 0.32, 0.72);
        dot(
          c,
          "#ffca39",
          s * (30 + 26 * p),
          -13 * sin(PI * p),
          3 * sin(PI * p),
          6 * sin(PI * p),
          0.9 * s,
        );
      }
    },
    function peel({ c, t }) {
      const open = beat(t, 0.06, 0.58, 0.97);
      pose(c, 0, -3, 0.11 * sin(8 * t));
      dot(c, cream, 0, 0, 21);
      for (let i = -2; i <= 2; i++)
        dot(c, gold, i * 8, 0, 4.5, 19 - i * i * 2.1);
      for (const s of sides) {
        pose(c, 0, 17, s * 1.22 * open, s, 1);
        path(c, "#ff8935", "#ffdd8b", 2, [0, 3], [27, 3, 33, -38, 0, -38]);
        dot(c, cream, 12, -26, 5, 2, 0.5);
        c.restore();
      }
      dot(c, leaf, 7, -22, 11, 4, -0.37);
      c.restore();
    },
  ),
  entry(
    "milk",
    "#c7ebff",
    2140,
    "leche|lechita|leche fría",
    "llet|lleteta|llet freda",
    "milk|whole milk|cold milk",
    "牛乳|ぎゅうにゅう|ミルク",
    function dairy({ c, t, ink }) {
      const bend = beat(t, 0.08, 0.46, 0.88);
      ink({ rotate: 0.04 * bend });
      dot(c, white, 17, 22, 12 + 24 * bend, 5);
      pose(c, -10, 0, bend * 1.09);
      draw(c, white, [-18, -11], [-4, -23], [17, -23], [17, 23], [-18, 23]);
      paint(
        c,
        "#599eda",
        [-18, -11],
        [-4, -23],
        [17, -23],
        [7, -11],
        [7, 23],
        [-18, 23],
      );
      paint(c, "#86cce8", [7, -11], [17, -23], [17, 23], [7, 23]);
      line(c, sky, 5, [-4, -23], [17, -23]);
      paint(c, white, [-6, -5], [-27, 20, 15, 20, -6, -5]);
      c.restore();
      if (bend > 0.1)
        line(
          c,
          white,
          6 * bend,
          [
            -10 + 17 * cos(bend * 1.09) + 23 * sin(bend * 1.09),
            17 * sin(bend * 1.09) - 23 * cos(bend * 1.09),
          ],
          [31, -1, 26, 15, 21, 22],
        );
    },
    function cow({ c, t }) {
      const chew = cos(23 * t);
      pose(c, -18, -1, 0.11 * sin(9 * t), 0.94);
      for (const s of sides) {
        dot(c, "#79535b", s * 27, -5, 13, 8, s * chew * 0.28);
        paint(c, "#ffc870", [s * 12, -16], [s * 26, -26], [s * 24, -11]);
      }
      dot(c, white, 0, 0, 25, 23);
      dot(c, inkBlue, -12, -8, 11, 12);
      dot(c, white, -11, -5, 6, 7);
      for (const s of sides) eye(c, 11 * s, -4, 3.3);

      dot(c, "#ffabb5", chew * 2, 13 + chew, 20, 12);
      for (const s of sides) dot(c, brown, 7 * s + chew * 2, 13, 2.4, 4);
      c.restore();
      const dip = beat(t, 0.14, 0.42, 0.68) + beat(t, 0.63, 0.74, 0.94);
      pose(c, 27, 2, 0.12 * chew);
      path(
        c,
        "#86a8d3",
        sky,
        3,
        [-19, -10],
        [19, -10],
        [14, 22],
        [-14, 22],
        [-19, -10],
      );
      paint(c, white, [-16, -7], [16, -7], [12, 17], [-12, 17]);
      dot(c, cream, 0, -10, 18, 5);
      paint(
        c,
        white,
        [-17, -10],
        [-21, -13 - 10 * dip, -14, -10 - 12 * dip, -8, -10],
        [1, -10, 5, -10 - 17 * dip, 8, -10 - 6 * dip],
        [12, -10, 16, -19, 17, -10],
      );
      dot(c, white, 20, -11 - 13 * dip, 3 * dip, 4 * dip, 0.4);
      dot(c, white, -8, -12 - 14 * dip, 2.6 * dip, 3 * dip);
      line(c, "#c1e3ff", 2.5, [-12, -1], [-10, 13]);
      c.restore();
    },
  ),

  entry(
    "salt",
    "#dbf3ff",
    2030,
    "la sal|de sal|con sal|sin sal|sal marina|salado|salada",
    "la sal|de sal|amb sal|sense sal|sal marina|salat|salada",
    "salt|salty|sea salt",
    "塩|しお|塩辛い|しおからい|しょっぱい",
    function shaker({ c, t, ink }) {
      const pour = beat(t, 0.08, 0.43, 0.91);
      const shake = sin(35 * t) * pour;
      const angle = -1.33 - 0.96 * pour - 0.16 * shake;
      const x = 11 + 4 * shake,
        y = -7 + 3 * shake;
      ink({ x: 0.024 * shake });
      pose(c, x, y, angle);
      draw(c, "#80b0cc", [-13, 19], [-9, -12], [9, -12], [13, 19]);
      paint(
        c,
        white,
        [-10, 16],
        [-6, -8 + 7 * ease(t, 0.16, 0.8)],
        [7, -5 + 4 * shake],
        [10, 16],
      );
      box(c, "#bfdceb", -12, -20, 24, 12);
      line(c, "#7396c3", 2, [-10, -10], [10, -10]);
      for (const x of [-6, 0, 6]) dot(c, inkBlue, x, -17, 1.9);
      c.restore();
      const mound = ease(t, 0.15, 0.83);
      for (let i = 0; i < 13; i++) {
        const p = (t * 2.5 + i / 13) % 1;
        const sx = x + 20 * sin(angle),
          sy = y - 20 * cos(angle);
        dot(
          c,
          white,
          sx - (sx + 26) * p + 5 * sin(i * 8),
          sy + (22 - sy - 7 * mound) * p,
          1.95 * pour,
        );
      }
      const w = 8 + 15 * mound;
      paint(c, sky, [-26 - w, 25], [-26, 21 - 22 * mound, -26 + w, 25]);
      paint(c, white, [-21 - w, 25], [-25, 21 - 21 * mound, -19 + w, 25]);
    },
    function pretzel({ c, t, ink }) {
      const drift = ease(t, 0.1, 0.77);
      const tilt = 0.11 * sin(12 * t);
      const rise = 3 * sin(14 * t);
      ink({ rotate: 0.26 * tilt, y: 0.008 * rise });
      pose(c, 0, 5 + rise, tilt, 1, 0.88);
      const twist = [
        [-18, 12],
        [6, -8, 18, -28, 30, -13],
        [49, 10, 6, 18, 0, 18],
        [-10, 18, -48, 9, -30, -13],
        [-18, -28, -5, -7, 18, 12],
      ];
      line(c, "#743548", 15, ...twist);
      line(c, "#bf572c", 12, ...twist);
      line(c, "#f6a133", 9, ...twist);
      line(c, "#ffc458", 4, [-31, -12], [-21, -27, -11, -14, -3, -7]);
      line(c, "#ffcb67", 4, [7, 0], [27, -23, 31, -11]);
      line(c, "#914427", 12, [-8, -9], [1, 0, 9, 6]);
      line(c, "#efa030", 9, [-9, -10], [1, 0, 10, 6]);
      line(c, "#ffca66", 3, [-7, -10], [1, -2, 7, 3]);
      const crystals = [
        [-32, -6],
        [-26, 8],
        [-20, -17],
        [-14, 14],
        [-9, -8],
        [0, 17],
        [2, 0],
        [10, 15],
        [16, -13],
        [23, 10],
        [28, -15],
        [33, -2],
      ];
      for (let i = 0; i < crystals.length; i++) {
        const [x, y] = crystals[i];
        const p = ease(t, 0.06 + i * 0.045, 0.29 + i * 0.045);
        if (!p) continue;
        const h = y - (y + 28) * (1 - p);
        pose(
          c,
          x + (1 - p) * 4 * sin(i),
          h,
          i + 5 * p,
          0.18 + 0.82 * ease(p, 0, 0.45),
        );
        box(c, "#98422c87", -2, 0, 5, 5, 1);
        box(c, white, -2.6, -2.6, 5.2, 5.2, 1);
        c.restore();
      }
      c.restore();
      pose(
        c,
        -34 + 64 * drift,
        -20 + 1.7 * sin(33 * t),
        -0.01 + 0.25 * sin(28 * t),
      );
      line(c, "#a5cee9", 5, [9, 0], [26, -1]);
      dot(c, "#6996b4", 0, 0, 13, 5);
      dot(c, "#e7fbff", 0, -2, 12, 4);
      for (let i = -1; i <= 1; i++) dot(c, white, i * 5, -4 + abs(i), 3.3);
      c.restore();
      tip(c, -19, -8, 7 * beat(t, 0.35, 0.48, 0.61));
      tip(c, 21, 14, 8 * beat(t, 0.65, 0.77, 0.88));
    },
  ),
  entry(
    "cake",
    "#ff9ebe",
    2160,
    "tarta|tartas|pastel|pasteles|bizcocho|bizcochos|pastelito|pastelitos",
    "pastís|pastissos|pa de pessic|pastisset|pastissets",
    "cake|cakes|cheesecake|shortcake",
    "ケーキ|ショートケーキ|チーズケーキ",
    function slice({ c, t, ink }) {
      const serve = beat(t, 0.07, 0.44, 0.89);
      ink({ y: -0.045 * serve });
      dot(c, sky, 0, 22, 44, 6);
      pose(c, -10 * serve, 7 - 9 * serve, -0.09 * serve);
      line(c, "#a3afc7", 4, [-21, 12], [37, 12], [55, 6]);
      draw(c, "#ffb852", [-28, -7], [27, -7], [27, 12], [-28, 12]);
      box(c, "#ff6790", -27, 1, 54, 5);
      paint(
        c,
        cream,
        [-28, -7],
        [19, -18],
        [27, -7],
        [27, -1],
        [9, -5],
        [-28, -3],
      );
      dot(c, coral, 12, -17, 8, 9);
      dot(c, leaf, 11, -25, 8, 3);
      c.restore();
    },
    function piping({ c, t }) {
      const layer = ease(t, 0.07, 0.63);
      paint(c, "#ea698f", [-25, 4], [25, 4], [17, 26], [-17, 26]);
      for (let i = -2; i <= 2; i++)
        line(c, "#ffacb2", 3, [9 * i, 7], [7 * i, 22]);
      dot(c, "#aa6044", 0, 3, 25, 10);
      for (let i = 0; i < 4; i++) {
        const progress = ease(layer, i * 0.21, i * 0.21 + 0.34);
        dot(
          c,
          i % 2 ? "#ffddac" : cream,
          0,
          2 - 6 * i,
          (25 - 5 * i) * progress,
          7 * progress,
        );
      }
      const pull = ease(t, 0.54, 0.76);
      pose(
        c,
        12 * sin(t * 23) * (1 - 0.72 * layer) + 27 * pull,
        -4 - 12 * layer,
        1.38,
        0.96 - 0.22 * pull,
      );
      c.globalAlpha *= 1 - ease(t, 0.67, 0.83);
      paint(c, "#bcddef", [-3, 4], [3, 4], [6, -6], [-6, -6]);
      draw(c, "#f383a2", [-5, -4], [-12, -22], [0, -26], [11, -22], [5, -4]);
      line(c, "#ffc6cd", 3, [-2, -8], [-6, -19]);
      c.restore();
      const finish = ease(t, 0.57, 0.77);
      pose(
        c,
        -18 + 18 * finish,
        -26 + 6 * finish - 2 * beat(t, 0.76, 0.81, 0.9),
        -0.32 * (1 - finish),
        finish,
      );
      line(c, leaf, 2, [0, -3], [1, -9, 7, -10]);
      dot(c, "#ed425b", 0, 0, 7);
      dot(c, "#ffadb8", -2, -2, 2.4);
      c.restore();
    },
  ),
  entry(
    "dinner",
    "#ffad72",
    2430,
    "cena|cenar|ceno|cenamos|cenas|cenando",
    "sopar|sopo|sopem|sopava|sopant|sopars",
    "dinner|supper|dinners|dining",
    "夕食|ゆうしょく|晩ご飯|晩ごはん|ばんごはん|夕ご飯|夕ごはん|ゆうごはん|夕飯|ゆうはん",
    function cloche({ c, t, ink }) {
      const lift = beat(t, 0.06, 0.44, 0.95);
      ink({ y: -0.042 * lift });
      dot(c, "#a8c8f9", 0, 19, 42, 6);
      dot(c, white, 0, 17, 39, 5);
      for (const s of sides) dot(c, leaf, s * 21, 11, 10, 7);
      dot(c, "#bd613d", 0, 10, 21, 9);
      line(c, gold, 3, [-13, 7], [-4, 3, 5, 6]);
      line(c, cream, 5, [11, 8], [25, 2]);
      pose(c, -12 * lift, 19 - 23 * lift, -0.2 * lift);
      dot(c, gold, 0, -22, 5);
      draw(c, "#7ca6d7", [-37, 0], [-33, -28, 33, -28, 37, 0]);
      line(c, sky, 5, [-39, 0], [39, 0]);
      line(c, white, 4, [-26, -7], [-23, -13, -11, -15]);
      c.restore();
    },
    function riceBowl({ c, t }) {
      const pick = beat(t, 0.12, 0.51, 0.84);
      dot(c, cream, -9, 1, 30, 13);
      for (let i = 0; i < 12; i++)
        dot(c, "#f4c66c", -31 + i * 4, 2 - 6 * abs(sin(i * 9)), 2, 1);
      draw(c, "#4875bf", [-43, 1], [26, 1], [19, 32, -35, 32, -43, 1]);
      box(c, sky, -23, 20, 27, 6);
      line(c, "#87cdec", 3, [-36, 9], [18, 9]);
      pose(c, 8 + 5 * pick, -1 - 15 * pick);
      for (const s of sides)
        line(c, "#e9ac67", 3, [s * 7, 0], [35 + 6 * s, -10]);
      dot(c, coral, 0, -2, 7, 6);
      box(c, inkBlue, -3, -8, 5, 12, 1);
      c.restore();
    },
  ),
  entry(
    "hunger",
    "#ff956b",
    2370,
    "hambre|hambriento|hambrienta|hambrientos|hambrientas",
    "gana|fam|afamat|afamada",
    "hunger|hungry|starving|famished",
    "空腹|くうふく|お腹が空いた|お腹がすいた|おなかがすいた|お腹空いた|お腹すいた|おなかすいた|腹ペコ|はらぺこ",
    function fantasy({ c, t, glass, fran }) {
      const dream = beat(t, 0.03, 0.48, 0.93);
      fran(-24, 4, 0.94, -0.1 * dream, "think");
      dot(c, white, -5, 2, 2);
      dot(c, sky, 1, -3, 3);
      glass(26, -7, 44, 33, 15, "#759ecf");
      pose(c, 26, -7, 0, 0.57 + 0.39 * dream);
      box(c, gold, -15, 5, 30, 5);
      box(c, brown, -15, 1, 30, 5);
      box(c, leaf, -17, -2, 34, 4);
      paint(c, "#ffb257", [-16, -4], [-12, -16, 12, -16, 16, -4]);
      for (const x of [-6, 0, 6]) dot(c, cream, x, -8, 1.5);
      c.restore();
    },
    function rumble({ c, t, ink }) {
      const groan = beat(t, 0.1, 0.38, 0.56) + beat(t, 0.49, 0.68, 0.94);
      const shake = groan * sin(t * 44);
      ink({ x: 0.035 * shake, scaleY: 1 - 0.045 * groan });
      pose(c, shake * 1.4, 0, 0, 1 - 0.07 * groan, 1);
      draw(
        c,
        "#ffb98d",
        [-21, -21],
        [21, -21],
        [34, 19, 18, 23],
        [0, 29, -18, 23],
        [-34, 19, -21, -21],
      );
      paint(c, "#6e7edd", [-23, -26], [23, -26], [26, -12], [0, -6, -26, -12]);
      line(c, "#9ba7f8", 4, [-23, -14], [0, -8, 23, -14]);
      line(c, brown, 3, [-3, 6], [0, 9 + 2 * shake, 3, 6]);
      paint(c, "#475c98", [-23, 18], [0, 22, 23, 18], [18, 27], [-18, 27]);
      box(c, gold, -6, 18, 12, 8, 2);
      for (const side of sides) {
        pose(c, side * (24 - 6 * groan), 2, side * 0.52, side, 1);
        line(c, "#9da4ff", 12, [3, -1], [6, -19, 17, -16]);
        line(c, "#e98a6c", 17, [0, 1], [-4, 7]);
        for (let i = 0; i < 3; i++)
          line(c, "#ffe0ac", 4, [3, 1 + i * 4], [-7, 1 + i * 4]);
        c.restore();
        pose(c, side * 35, 0, 0, side, 1);
        c.globalAlpha *= groan;
        line(c, gold, 3, [0, 4], [6, -2], [9, 5], [17, -1]);
        line(c, cream, 2, [4, 12], [13, 15]);
        c.restore();
      }
      c.restore();
    },
  ),
  entry(
    "thirst",
    "#9be9f5",
    2240,
    "sed|sediento|sedienta|sedientos|sedientas",
    "set d’aigua|tinc set|tens set|tenim set|molta set|assedegat|assedegada",
    "thirst|thirsty|parched",
    "喉が渇く|のどがかわく|喉が渇いた|のどがかわいた|喉渇いた|のどかわいた|喉が渇いて|のどがかわいて",
    function lastDrop({ c, t }) {
      const tilt = ease(t, 0.06, 0.35) - ease(t, 0.68, 0.93);
      const shake = sin(37 * t) * beat(t, 0.17, 0.35, 0.56);
      const angle = -0.99 - 1.16 * tilt + 0.08 * shake;
      const x = 12 + 3 * shake,
        y = -7 + 2 * shake;
      pose(c, x, y, angle, 0.87);
      line(c, "#bb774c", 4, [-16, -4], [-41, 28, 37, 36, 19, -9]);
      box(c, "#7dbb95", -7, -34, 14, 20);
      box(c, "#e8dfbc", -10, -36, 20, 6);
      dot(c, "#488a76", 0, 0, 23, 21);
      dot(c, "#93d088", 0, -1, 20, 18);
      dot(c, cream, 0, -1, 14);
      pose(c, 0, -1, -0.29 * angle);
      paint(
        c,
        "#269ede",
        [0, -12],
        [0, -8, 9, -3, 8, 3],
        [7, 13, -8, 13, -8, 2],
        [-8, -3, -2, -9, 0, -12],
      );
      dot(c, "#99ecfa", -3, 3, 2);
      c.restore();
      c.restore();
      const drop = ease(t, 0.44, 0.64);
      const size = ease(t, 0.25, 0.42) - ease(t, 0.58, 0.65);
      const lipX = x + 31.3 * sin(angle),
        lipY = y - 31.3 * cos(angle);
      dot(
        c,
        "#4fc6f7",
        lipX - 2,
        lipY + 3 + (20 - lipY) * drop,
        4 * size,
        5.3 * size,
      );
      dot(c, white, lipX - 3, lipY + 1 + (20 - lipY) * drop, 1.5 * size);
      paint(
        c,
        "#d49956",
        [-53, 28],
        [-43, 20],
        [-25, 18],
        [-13, 20],
        [7, 18],
        [25, 26],
        [19, 29],
      );
      line(c, "#894243", 2, [-17, 20], [-20, 24], [-15, 24], [-18, 29]);
      line(c, "#935247", 2, [10, 19], [1, 24], [7, 28]);
      const p = ease(t, 0.59, 0.83);
      dot(c, sky, -17, 21, 13 * sin(PI * p), 2.6 * sin(PI * p));
      for (const s of sides)
        dot(c, sky, -17 + s * 17 * p, 21 - 11 * sin(PI * p), 2.8 * sin(PI * p));
    },
    function lap({ c, t, ink }) {
      const tongue = 0.5 - 0.5 * cos(21 * t);
      const y = -12 + 5 * tongue;
      const thirsty = ease(t, 0.09, 0.27) - ease(t, 0.65, 0.87);
      ink({ scaleY: 1 - 0.038 * tongue });
      pose(c, 0, y, 0.14 * sin(10 * t));
      for (const s of sides) {
        dot(
          c,
          brown,
          s * (19 + 3 * tongue),
          1 - 3 * tongue,
          10,
          15,
          -s * (0.26 + 0.45 * tongue),
        );
        dot(
          c,
          "#bc7356",
          s * (20 + 3 * tongue),
          6 - 3 * tongue,
          5,
          8,
          -s * (0.26 + 0.45 * tongue),
        );
      }
      dot(c, "#f5b66d", 0, 0, 21, 17);
      dot(c, "#c07450", 8, -3, 9, 10);
      for (const s of sides) {
        if (tongue > 0.77)
          line(c, inkBlue, 2.4, [s * 12, -4], [s * 8, 0, s * 5, -4]);
        else eye(c, s * 8, -4, 3.4);
      }
      c.restore();
      draw(c, "#f66f51", [-34, 14], [34, 14], [26, 28], [-26, 28]);
      dot(c, cream, 0, 14, 34, 6);
      dot(c, sky, 0, 14, 31, 4);
      const depth = thirsty * (7 + 11 * tongue);
      box(c, "#de4773", -5, y + 6, 10, 7 + depth, 5);
      box(c, "#ff8fa2", -4, y + 6, 8, 6 + depth, 4);
      line(c, "#df4a69", 1.7, [0, y + 9], [0, y + 10 + 0.62 * depth]);
      for (const s of sides) dot(c, cream, s * 5, y + 6, 8, 6);
      dot(c, inkBlue, 0, y + 3, 5, 3.5);
      for (const s of sides) {
        const splash = thirsty * tongue;
        dot(c, white, s * (8 + 11 * tongue), 14, 6 * splash, 1.4 * splash);
        dot(
          c,
          sky,
          s * (23 + 11 * tongue),
          11 - 9 * tongue,
          3.2 * splash,
          4 * splash,
          0.47 * s,
        );
      }
    },
  ),

  entry(
    "tea",
    "#b1da71",
    2470,
    "té verde|té negro|el té|taza de té|un té|infusión|infusiones",
    "te verd|te negre|el te|tassa de te|un te|infusió|infusions",
    "tea|teas|green tea|matcha|chai",
    "お茶|おちゃ|紅茶|こうちゃ|緑茶|りょくちゃ|抹茶|まっちゃ",
    function steep({ c, t }) {
      const lift = beat(t, 0.06, 0.38, 0.69) + 0.5 * beat(t, 0.69, 0.78, 0.96);
      line(c, "#f5b783", 6, [20, -5], [47, -14, 46, 16, 19, 16]);
      dot(c, cream, 0, 23, 37, 5);
      draw(c, "#ffb385", [-26, -7], [26, -7], [24, 33, -24, 33, -26, -7]);
      dot(c, white, 0, -7, 27, 7);
      dot(c, "#b9652d", 0, -6, 23, 5);
      pose(c, -4, -3 - 17 * lift, 0.18 * sin(t * 20));
      line(c, white, 1.7, [0, 0], [15, -20, 25, 12 + 20 * lift]);
      box(c, "#fbce67", 20, 9 + 20 * lift, 11, 10);
      box(c, "#b79a6e", -7, -5, 14, 13);
      box(c, cream, -7, -5, 14, 6);
      c.restore();
    },
    function matcha({ c, t, ink }) {
      const whisk = sin(36 * t) * beat(t, 0.04, 0.44, 0.94);
      ink({ x: 0.03 * whisk });
      box(c, "#519d88", -15, 20, 30, 7);
      draw(c, "#7fc8af", [-36, 2], [36, 2], [31, 32, -31, 32, -36, 2]);
      dot(c, cream, 0, 2, 37, 8);
      dot(c, "#82b533", 0, 2, 32, 6);
      for (let i = 0; i < 6; i++)
        dot(c, "#d1fd7d", i * 8 - 20 + 4 * whisk, 2 + sin(t * 16 + i) * 2, 2);
      pose(c, 10 * whisk, 0, 0.22 * whisk);
      for (let j = -2; j <= 2; j++)
        line(c, "#f9d57c", 2, [j * 2, -14], [j * 7, -7, j * 5, 2]);
      box(c, "#db9951", -6, -27, 12, 16);
      box(c, brown, -7, -16, 14, 4);
      c.restore();
    },
  ),
  entry(
    "taste",
    "#f7936c",
    2190,
    "sabor|sabores|saborear|saboreas|saboreo|saboreando",
    "gust de|regust|sabor|sabors|assaborir|assaboreixo|assaboreixes",
    "taste|tastes|tasting|tasted|flavor|flavors|flavour|flavours",
    "味|あじ|味わう|あじわう|味わい|あじわい",
    function sample({ c, t, fran, ink }) {
      const sip = beat(t, 0.06, 0.47, 0.87);
      ink({ scale: 1 + 0.04 * beat(t, 0.42, 0.6, 0.78) });
      fran(-10, 4, 0.94, 0.13 * sip, t < 0.49 ? "think" : "wink");
      pose(c, 25 - 26 * sip, 11 - 2 * sip, -0.28);
      line(c, sky, 4, [0, 0], [28, 0]);
      dot(c, "#b2cde9", 1, 0, 11, 5);
      dot(c, gold, 0, -2, 9, 3 * (1 - ease(t, 0.45, 0.65)));
      c.restore();
      tip(c, -33, -12, 9 * beat(t, 0.4, 0.63, 0.89));
    },
    function sour({ c, t, ink }) {
      const squeeze =
        beat(t, 0.09, 0.32, 0.57) + 0.77 * beat(t, 0.56, 0.71, 0.91);
      const pucker = beat(t, 0.42, 0.55, 0.72) + beat(t, 0.77, 0.88, 0.98);
      ink({ scaleX: 1 - 0.073 * pucker, y: 0.038 * pucker });
      pose(
        c,
        -14 + 6 * pucker,
        9 - 4 * pucker,
        -0.05 - 0.17 * pucker,
        1 - 0.39 * pucker,
        1 + 0.13 * pucker,
      );
      draw(
        c,
        "#e44265",
        [-34, -5],
        [-15, -24, -6, -19, 0, -15],
        [12, -24, 16, -16, 34, -5],
        [14, 22, -12, 22, -34, -5],
      );
      paint(
        c,
        "#532047",
        [-28, -5],
        [-13, -8, 7, -12, 28, -5],
        [13, 14, -13, 14, -28, -5],
      );
      paint(c, white, [-23, -6], [0, -11, 23, -6], [19, -1, -17, -1, -23, -6]);
      pose(c, 2, 3, -0.15, 1 - 0.31 * pucker, 1 - 0.51 * pucker);
      paint(
        c,
        "#ff809b",
        [-16, 0],
        [2, -8, 28, 4, 47, -5],
        [41, 17, -9, 23, -16, 0],
      );
      line(c, "#cf385e", 2.5, [-2, 3], [7, 7, 20, 6]);
      line(c, "#ffced6", 3, [23, 4], [30, 5, 39, 2]);
      c.restore();
      c.restore();
      pose(
        c,
        27 + 4 * squeeze,
        -16,
        0.14 + 0.49 * squeeze,
        1.15 - 0.36 * squeeze,
        1 + 0.1 * squeeze,
      );
      path(
        c,
        "#ffe142",
        "#fff395",
        3,
        [-18, -6],
        [18, -6],
        [12, 16, -13, 16, -18, -6],
      );
      line(c, "#ff9a2a", 3, [-17, -5], [-11, 15, 13, 15, 17, -5]);
      for (let i = -1; i <= 1; i++)
        line(c, cream, 2, [0, -5], [i * 9, 5 - abs(i) * 2]);
      c.restore();
      for (const time of [0.16, 0.52])
        for (let i = 0; i < 2; i++) {
          const p = ease(t, time + 0.07 * i, time + 0.3 + 0.07 * i);
          const x = 26 - 10 * p + 4 * i,
            y = -10 + 25 * p * p;
          dot(c, "#ffe04b", x, y, 3.6 * sin(PI * p), 5 * sin(PI * p), 0.38);
          dot(c, cream, x - 0.7, y - 1, 1.4 * sin(PI * p));
        }
      for (const s of sides) {
        pose(c, -14 + s * 28, 0, 0, s, 1);
        c.globalAlpha *= pucker;
        line(c, gold, 3, [0, -7], [6, -14], [10, -10], [14, -18]);
        c.restore();
      }
    },
  ),
  entry(
    "table",
    "#daa16c",
    2450,
    "mesa|mesas|mesita|mesitas",
    "taula|taules|tauleta de menjador|tauleta de nit",
    "table|tables|tabletop|dining table|dining tables",
    "机|つくえ|食卓|しょくたく|テーブル",
    function picnic({ c, t, ink }) {
      const spread = ease(t, 0.07, 0.46);
      ink({ scaleX: 1 + 0.04 * spread });
      for (const s of sides) {
        line(c, brown, 7, [19 * s, -3], [36 * s, 24]);
        line(c, "#e7a45b", 6, [33 * s, 9], [51 * s, 9]);
      }
      box(c, "#e99656", -42, -8, 84, 9);
      pose(c, 0, -10, 0, 0.13 + 0.87 * spread, 1);
      box(c, cream, -39, 0, 78, 14);
      for (let i = -3; i <= 3; i++) box(c, coral, i * 11 - 3, 0, 6, 14, 1);
      box(c, "#e7346266", -39, 3, 78, 6);
      c.restore();
      pose(c, 0, -8, 0, 0.15 + 0.85 * spread);
      line(c, gold, 3, [-11, -9], [-11, -24, 11, -24, 11, -9]);
      box(c, "#b06043", -16, -13, 32, 12);
      line(c, "#ffd687", 3, [-17, -11], [17, -11]);
      c.restore();
    },
    function bistro({ c, t }) {
      for (const side of sides) {
        const slide = beat(
          t,
          0.06 + 0.13 * (side + 1),
          0.32 + 0.11 * (side + 1),
          0.93,
        );
        pose(c, side * (29 + 17 * slide), 0, 0.05 * side * slide, side, 1);
        line(c, "#7ccbd5", 4, [-10, 24], [-7, 8], [11, 8], [13, -14]);
        line(c, "#7ccbd5", 4, [10, 8], [13, 24]);
        box(c, "#4380a7", 7, -16, 10, 17);
        c.restore();
      }
      line(c, "#b97557", 6, [0, 21], [0, -4]);
      dot(c, "#d99767", 0, 23, 15, 3);
      dot(c, "#e29065", 0, -3, 31, 7);
      dot(c, "#ffcc90", 0, -6, 31, 6);
      pose(c, 0, -8, 0.25 * sin(14 * t));
      line(c, leaf, 2, [0, -2], [0, -15]);
      dot(c, leaf, -5, -9, 5, 2.5, 0.55);
      dot(c, leaf, 5, -10, 5, 2.5, -0.55);
      dot(c, teal, 0, -3, 6, 6);
      line(c, "#7bf6dd", 3, [-3, -7], [3, -7]);
      pose(c, 0, -16, 0.45 * sin(11 * t), 0.6 + 0.4 * ease(t, 0.21, 0.5));
      for (let j = 0; j < 5; j++) {
        c.rotate(tau / 5);
        dot(c, coral, 0, -4.5, 3.3, 3.8);
      }
      dot(c, "#ffe878", 0, 0, 3.7);
      c.restore();
      c.restore();
    },
  ),
  entry(
    "glassware",
    "#8fe8ff",
    1980,
    "vaso|vasos|copa|copas|vasito|vasitos",
    "got|gots|copa|copes|gotet|gotets",
    "drinking glass|drinking glasses|glass of|tumbler|wineglass|wine glass|wine glasses|goblet|goblets",
    "グラス|コップ|ワイングラス|タンブラー",
    function martini({ c, t, ink }) {
      const tilt = 0.17 * sin(10 * t);
      ink({ rotate: 0.27 * tilt });
      pose(c, 0, 0, tilt);
      line(c, sky, 4, [0, 4], [0, 23]);
      dot(c, sky, 0, 23, 17, 4);
      path(c, "#77bedb77", sky, 3, [-32, -20], [32, -20], [0, 8]);
      paint(
        c,
        "#e989be",
        [-22, -14 + tilt * 19],
        [22, -14 - tilt * 19],
        [0, 4],
      );
      line(c, white, 2, [-19, -14], [-7, -3]);
      pose(c, 7, -12, 0.32 + 0.23 * sin(14 * t));
      line(c, cream, 2, [4, -16], [-1, 9]);
      dot(c, leaf, 1, -2, 8, 6);
      dot(c, coral, 6, -1, 3);
      c.restore();
      c.restore();
    },
    function cubesInGlass({ c, t, glass, ink }) {
      const splash = beat(t, 0.31, 0.47, 0.7);
      ink({ y: 0.033 * splash });
      glass(0, 4, 47, 45, 8, "#67c4dc");
      const height = 4 - 5 * splash;
      paint(
        c,
        "#539abf",
        [-20, height],
        [0, height + 10 * splash, 20, height],
        [19, 21],
        [-19, 21],
      );
      for (const s of sides) {
        const drop = ease(t, 0.13 + 0.1 * s, 0.45 + 0.1 * s);
        pose(c, s * 8, -19 + 32 * drop - 4 * splash, drop * s * 0.62);
        box(c, "#9cf0ff", -8, -8, 16, 16);
        line(c, white, 2, [-4, 3], [-4, -4], [2, -4]);
        c.restore();
        dot(
          c,
          sky,
          s * (18 + 10 * splash),
          -17 * splash,
          3 * splash,
          5 * splash,
          -s * 0.43,
        );
      }
      line(c, cream, 3, [-22, -16], [22, -16]);
    },
  ),
];

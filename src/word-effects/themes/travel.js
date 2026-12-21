const { PI, sin, cos, abs } = Math,
  turn = 2 * PI;
const navy = "#202441",
  dark = "#302748",
  snow = "#fff6d9",
  red = "#fc5360",
  ruby = "#a73052",
  gold = "#ffc451",
  teal = "#40decb",
  cyan = "#94f4ff",
  blue = "#417ad1",
  plum = "#895bd2",
  steel = "#8fabc9",
  copper = "#ba6545",
  peach = "#ffbb81",
  pink = "#ff92b4",
  mint = "#a6e673";
function ease(t, a, b) {
  const s = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return s * s * (3 - 2 * s);
}
const pulse = (t, a, b, d) => ease(t, a, b) * (1 - ease(t, b, d));
function pose(c, x, y, r = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(sx, sy);
}
function path(c, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (const pt of points.slice(1)) {
    if (pt.length === 2) c.lineTo(...pt);
    else if (pt.length === 4) c.quadraticCurveTo(...pt);
    else c.bezierCurveTo(...pt);
  }
}
function fill(c, col, ...points) {
  path(c, points);
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function line(c, col, w, ...points) {
  path(c, points);
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function dot(c, col, x, y, w, h = w, r = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, r, 0, turn);
  c.fillStyle = col;
  c.fill();
}
function box(c, col, x, y, w, h, r = 2) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  c.fillStyle = col;
  c.fill();
}
function ring(c, col, x, y, r, w) {
  c.beginPath();
  c.arc(x, y, r, 0, turn);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function glint(c, x, y, r, col = snow) {
  fill(
    c,
    col,
    [x, y - r],
    [x + 1, y - 1, x + r * 0.8, y],
    [x + 1, y + 1, x, y + r],
    [x - 1, y + 1, x - r * 0.8, y],
    [x - 1, y - 1, x, y - r],
  );
}
function note(c, x, y, r, s, col = gold) {
  pose(c, x, y, r, s);
  dot(c, col, -3, 5, 5, 3.7, -0.3);
  line(c, col, 3, [0.5, 5], [0.5, -9], [6, -6]);
  c.restore();
}
function streaks(c, t, y) {
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i * 0.32) % 1;
    pose(c, -20 - 20 * u, y + i * 6);
    c.globalAlpha *= sin(PI * u);
    line(c, i === 1 ? gold : snow, 2.6, [0, 0], [-13, 0]);
    c.restore();
  }
}
function tire(c, x, y, r, a) {
  pose(c, x, y, a, r / 10);
  dot(c, navy, 0, 0, 10);
  dot(c, steel, 0, 0, 6.8);
  dot(c, dark, 0, 0, 4);
  line(c, snow, 2, [-5, 0], [-4, -4, -1, -5]);
  c.restore();
}
function waves(c, t, y) {
  for (let j = 0; j < 2; j++) {
    const offset = 4 * sin(10 * t + j * 3);
    for (let x = -35; x <= 35; x += 23)
      line(
        c,
        j ? blue : cyan,
        3,
        [x - 9 + offset, y + j * 6],
        [x + offset, y + j * 6 + 6, x + 9 + offset, y + j * 6],
      );
  }
}
function vinyl(c, x, y, size, a) {
  pose(c, x, y, a, size);
  dot(c, steel, 0, 0, 24);
  dot(c, navy, 0, 0, 22.5);
  for (let i = 12; i <= 20; i += 4) ring(c, "#504777", 0, 0, i, 1);
  for (let j = 0; j < 2; j++) {
    fill(c, "#777eb1", [-9, -19], [-5, -21, 1, -21], [0, -10], [-4, -9]);
    c.rotate(PI);
  }
  dot(c, red, 0, 0, 9);
  dot(c, snow, 0, 0, 3);
  c.restore();
}
const group = [];
export default group;
function add(id, color, duration, es, ca, en, ja, ...scenes) {
  const words = {
    es: es.split("|"),
    ca: ca.split("|"),
    en: en.split("|"),
    ja: ja.split("|"),
  };
  group.push({ id, color, duration, words, scenes });
}

add(
  "record",
  "#f4879d",
  2380,
  "vinilo|vinilos|disco|discos",
  "vinil|vinils|disc|discos",
  "vinyl|vinyl record|vinyl records|record player|play that record|play the record",
  "レコード|アナログ盤|レコード盤|れこーどばん",
  function sleeve({ c, t, ink }) {
    const open = ease(t, 0.08, 0.42) - ease(t, 0.73, 0.97);
    ink({ scaleX: 1 + 0.05 * open });
    vinyl(c, -3 + 24 * open, 0, 0.95, 9 * t);
    pose(c, -5 - 13 * open, 0, -0.08 * open);
    box(c, ruby, 0, 1, 45, 46);
    box(c, pink, 0, -1, 45, 44);
    dot(c, gold, 3, -6, 12);
    fill(
      c,
      plum,
      [-22, 19],
      [-22, 5],
      [-10, -6],
      [5, 8],
      [14, -1],
      [22, 8],
      [22, 20],
    );
    line(c, snow, 2, [-17, -17], [-9, -17]);
    c.restore();
  },
  function jukebox({ c, t }) {
    const kick = sin(17 * t);
    box(c, ruby, 0, 9, 49, 35, 5);
    dot(c, red, 0, -4, 24, 22);
    box(c, gold, 0, 9, 43, 30, 5);
    dot(c, gold, 0, -4, 21);
    vinyl(c, 0, -7, 0.64, t * 11);
    box(c, navy, 0, 15, 33, 15, 4);
    for (let i = -2; i <= 2; i++)
      box(c, i % 2 ? teal : red, i * 6, 15, 3, 8 + 3 * sin(t * 17 + i));
    for (let d of [-1, 1]) {
      line(c, snow, 3, [d * 21, -5], [d * 21, 14 + 3 * kick]);
      note(
        c,
        d * (35 + 3 * kick),
        -5 + 7 * sin(10 * t + d),
        0.23 * d,
        1,
        d > 0 ? cyan : gold,
      );
    }
  },
);

add(
  "ride",
  "#ed8f72",
  2240,
  "cabalgar|cabalgas|cabalga|cabalgando|montar a caballo|dar una vuelta",
  "cavalcar|cavalques|cavalca|cavalcant|anar a cavall|fer un volt",
  "ride|riding|rode|rides",
  "乗る|乗って|乗ろう|乗りたい|乗った|のって|のる|のろう|のりたい",
  function gallop({ c, t }) {
    const bounce = abs(sin(11 * t));
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      dot(c, peach, -25 - 25 * u, 24 - 7 * u, 4 * sin(PI * u), 2 * sin(PI * u));
    }
    pose(c, -6 + 15 * ease(t, 0.09, 0.9), 8 - 5 * bounce, 0.081 * cos(11 * t));
    fill(
      c,
      red,
      [-12, -4],
      [-30, -12, -29, 7, -40, 6],
      [-24, 20, -25, -2, -14, 3],
    );
    for (const d of [-1, 1]) {
      const stride = 4 * sin(t * 13 + d);
      line(
        c,
        snow,
        6,
        [d * 11, 5],
        [17 * d + stride, 10],
        [22 * d + stride, 16],
      );
      dot(c, copper, 22 * d + stride, 16, 4, 3);
    }
    dot(c, snow, -3, 1, 19, 10);
    fill(c, red, [0, -3], [2, -16, 9, -22, 18, -15], [6, 1]);
    fill(
      c,
      snow,
      [2, 5],
      [9, -12],
      [14, -19],
      [16, -14],
      [27, -7],
      [24, -2],
      [15, -4],
      [10, 6],
    );
    dot(c, navy, 16, -10, 2);
    line(c, copper, 2, [22, -10], [19, -5]);
    fill(c, teal, [-12, -8], [1, -8], [0, 1], [-8, 4], [-12, 0]);
    line(c, copper, 1.8, [20, -5], [11, -8, 2, -12]);
    pose(c, -7, -10 - bounce, 0.12 + 0.1 * bounce);
    line(c, blue, 5, [0, 0], [5, 4], [3, 11]);
    line(c, navy, 4, [3, 11], [7, 11]);
    line(c, gold, 10, [0, -1], [1, -8]);
    line(c, gold, 5, [1, -7], [9, -4]);
    dot(c, peach, 9, -4, 2.7);
    dot(c, peach, 3, -13, 7);
    dot(c, navy, 6, -12, 1.45);
    fill(
      c,
      blue,
      [-5, -15],
      [-4, -26, 9, -23, 10, -16],
      [15, -15],
      [14, -13],
      [-5, -13],
    );
    c.restore();
    c.restore();
  },
  function coaster({ c, t, fran }) {
    const u = ease(t, 0.04, 0.94),
      x = 52 * u - 26,
      y = 8 * cos(u * turn);
    for (let i = -2; i <= 2; i++)
      line(c, steel, 3, [i * 20, 12 + 10 * cos(i * 2.4 + PI)], [i * 20, 26]);
    line(
      c,
      gold,
      5,
      [-50, 11],
      [-25, 39, -19, 3, 0, 3],
      [19, 3, 25, 39, 50, 11],
    );
    pose(c, x, y + 1, -0.36 * sin(turn * u));
    fran(0, -7, 0.65, 0, u < 0.45 ? "surprise" : "laugh");
    fill(c, red, [-20, 1], [23, 1], [17, 11], [-16, 11]);
    line(c, snow, 3, [-12, 5], [7, 5]);
    for (const d of [-1, 1]) tire(c, d * 11, 12, 4, 22 * t);
    c.restore();
  },
);

add(
  "wheel",
  "#eeb260",
  2050,
  "rueda|ruedas|neumático|neumáticos|al volante",
  "roda|rodes|pneumàtic|pneumàtics|al volant",
  "wheel|wheels|steering wheel|tyre|tyres|tires",
  "車輪|しゃりん|タイヤ|ホイール|ハンドルを握る",
  function wagon({ c, t, ink }) {
    const bump = pulse(t, 0.26, 0.5, 0.76);
    const x = -29 + 58 * t;
    ink({ y: -0.05 * bump });
    dot(c, copper, 0, 22, 11, 5);
    dot(c, "#674452", x, 24, 17 - 6 * bump, 2.8);
    pose(c, x, 1 - 8 * bump, 4 * t);
    for (let i = 0; i < 5; i++) {
      c.rotate(PI / 5);
      line(c, gold, 3, [-17, 0], [17, 0]);
    }
    ring(c, copper, 0, 0, 17, 6);
    ring(c, peach, 0, 0, 18, 2);
    dot(c, ruby, 0, 0, 6);
    dot(c, snow, 0, 0, 3);
    c.restore();
  },
  function steering({ c, t }) {
    const turnAngle = 0.81 * sin(9 * t);
    pose(c, 0, 0, turnAngle);
    ring(c, steel, 0, 0, 21, 8);
    ring(c, navy, 0, 0, 21, 5);
    for (let a of [-0.2, PI + 0.2, PI / 2])
      line(c, steel, 7, [0, 0], [20 * cos(a), 20 * sin(a)]);
    dot(c, blue, 0, 0, 10);
    dot(c, cyan, 0, -1, 6);
    for (const d of [-1, 1]) {
      pose(c, d * 22, -5, 0.2 * d);
      box(c, peach, 0, 0, 13, 16, 5);
      box(c, snow, -4 * d, 4, 6, 9, 3);
      c.restore();
    }
    c.restore();
  },
);

add(
  "airplane",
  "#9ae6fc",
  2440,
  "avión|aviones|avioneta|aeroplano",
  "avió|avions|avioneta|aeroplà",
  "airplane|plane|planes|airplanes|aeroplane|aeroplanes|jet plane",
  "飛行機|ひこうき|旅客機|りょかっき|ジェット機",
  function jet({ c, t }) {
    streaks(c, t, -6);
    pose(
      c,
      -12 + 26 * t,
      6 - 16 * ease(t, 0.12, 0.93),
      -0.17 - 0.16 * sin(PI * t),
    );
    fill(c, steel, [-12, -3], [-22, -19], [-15, -19], [11, -3]);
    fill(
      c,
      snow,
      [-29, 3],
      [-38, -12],
      [-30, -12],
      [-19, -4],
      [19, -4],
      [31, -4, 38, 4, 27, 6],
      [-12, 7],
      [-23, 6, -29, 3],
    );
    fill(c, red, [-29, 3], [-38, -12], [-30, -12], [-21, -2]);
    fill(c, blue, [1, 2], [15, 2], [-9, 18], [-17, 18]);
    for (let i = -3; i <= 2; i++) dot(c, navy, i * 5, 0, 1.6);
    line(c, navy, 3, [20, -1], [25, -1]);
    c.restore();
  },
  function biplane({ c, t }) {
    const bank = 0.2 * sin(8 * t),
      approach = ease(t, 0.08, 0.6);
    for (const d of [-1, 1]) {
      const u = (1.6 * t + 0.22 * d + 1) % 1;
      pose(c, d * (21 + 25 * u), 13 - 5 * d, 0, d, 1);
      c.globalAlpha *= sin(PI * u);
      line(c, cyan, 4, [-3, 2], [9, 2]);
      dot(c, snow, 3, -1, 5);
      c.restore();
    }
    pose(c, 4 * sin(10 * t), 2 * cos(10 * t), bank, 0.68 + 0.28 * approach);
    for (const d of [-1, 1]) {
      line(c, steel, 3, [d * 28, -11], [d * 28, 10]);
      line(c, steel, 4, [d * 4, 5], [d * 12, 20]);
      dot(c, "#535780", d * 12, 20, 4.2, 6.4);
      line(c, cyan, 1.8, [d * 12 - 1, 18], [d * 12 - 1, 21]);
    }
    dot(c, copper, 0, -15, 10, 11);
    dot(c, peach, 0, -15, 7.7, 8);
    for (const d of [-1, 1]) {
      dot(c, navy, d * 4, -19, 4.6, 4.3);
      dot(c, cyan, d * 4, -19, 3, 2.8);
      dot(c, navy, d * 3.2, -14, 1.5);
    }
    box(c, red, 0, -10, 85, 7, 4);
    box(c, ruby, 0, 10, 73, 6, 3);
    for (const d of [-1, 1]) {
      box(c, snow, d * 34, -10, 5, 7, 0.5);
      box(c, gold, d * 28, 10, 4, 6, 0.5);
    }
    dot(c, gold, 0, 2, 13);
    dot(c, navy, 0, 2, 10);
    for (let i = 0; i < 3; i++) {
      pose(c, 0, 2, 26 * t + 0.64 * i);
      c.globalAlpha *= [0.12, 0.27, 1][i];
      box(c, snow, 0, 0, 40, 4.6, 3);
      c.restore();
    }
    dot(c, red, 0, 2, 5);
    dot(c, peach, -1, 1, 2);
    c.restore();
  },
);

add(
  "ticket",
  "#ffb463",
  2040,
  "billete de tren|billete de avión|billete de ida|entrada de cine|boleto|boletos|tique|tiquete",
  "bitllet de tren|bitllet d’avió|bitllet d’anada|entrada de cinema|tiquet|tiquets",
  "ticket|tickets|boarding pass|one-way ticket",
  "切符|きっぷ|チケット|乗車券|じょうしゃけん|搭乗券|とうじょうけん|片道切符|かたみちきっぷ",
  function tear({ c, t, ink }) {
    const pull = ease(t, 0.32, 0.62);
    ink({ scaleX: 1 + 0.045 * sin(PI * pull) });
    pose(c, -6 * pull, 1.1 * sin(9 * t), -0.08 - 0.08 * pull);
    fill(
      c,
      gold,
      [-28, -18],
      [12, -18],
      [9, -12],
      [12, -6],
      [9, 0],
      [12, 6],
      [9, 12],
      [12, 18],
      [-28, 18],
      [-28, 6],
      [-17, 0, -28, -6],
    );
    ring(c, ruby, -6, 0, 12, 2.5);
    glint(c, -6, 0, 9, ruby);
    c.restore();
    pose(c, 8 * pull, 1 + 2 * pull + sin(12 * t), -0.08 + 0.31 * pull);
    fill(
      c,
      red,
      [12, -18],
      [30, -18],
      [30, -6],
      [19, 0, 30, 6],
      [30, 18],
      [12, 18],
      [9, 12],
      [12, 6],
      [9, 0],
      [12, -6],
      [9, -12],
    );
    for (let i = -2; i <= 2; i++) dot(c, snow, 15, i * 6, 1.8);
    c.restore();
  },
  function seatTicket({ c, t }) {
    const handover = ease(t, 0.04, 0.43),
      punch = pulse(t, 0.42, 0.54, 0.65);
    pose(
      c,
      -13 + 14 * handover,
      4 - 5 * handover + 2 * punch,
      -0.19 + 0.13 * handover,
    );
    fill(
      c,
      snow,
      [-40, -20],
      [16, -20],
      [21, -12, 26, -20],
      [40, -20],
      [40, 20],
      [26, 20],
      [21, 12, 16, 20],
      [-40, 20],
      [-40, 6],
      [-29, 0, -40, -6],
    );
    fill(
      c,
      blue,
      [21, -16],
      [24, -16, 26, -20],
      [40, -20],
      [40, 20],
      [26, 20],
      [24, 16, 21, 16],
    );
    for (let i = -2; i <= 2; i++) dot(c, navy, 21, 6 * i, 1.6);
    for (let i = 0; i < 6; i++)
      box(c, snow, 31, -11 + i * 4.5, 11, i % 3 ? 2 : 3, 0);
    pose(c, -13, -1);
    box(c, blue, 0, -4, 19, 18, 5);
    box(c, cyan, 0, -9, 13, 3, 1.5);
    for (const side of [-1, 1]) {
      box(c, navy, side * 8, 11, 4, 6);
      box(c, blue, side * 12, 3, 5, 12);
    }
    box(c, navy, 0, 6, 25, 7, 3);
    box(c, blue, 0, 4, 22, 5);
    for (let i = 0; i < 2; i++)
      line(c, steel, 2.8, [4, -12 + 6 * i], [14 - 3 * i, -12 + 6 * i]);
    c.restore();
    if (t > 0.52) {
      pose(c, 11, 7, -0.28, 1 + 0.15 * punch);
      dot(c, red, 0, 0, 10);
      line(c, snow, 3, [-5, -1], [-1, 4], [5, -4]);
      c.restore();
    }
    c.restore();
    for (const d of [-1, 1])
      if (punch > 0.05) glint(c, 48, 12 * d, 7 * punch, gold);
  },
);

add(
  "suitcase",
  "#f3aa6e",
  2180,
  "maleta|maletas|equipaje|equipajes",
  "maleta|maletes|equipatge|equipatges",
  "suitcase|suitcases|luggage|baggage",
  "スーツケース|トランク|手荷物|てにもつ|旅行鞄|旅行かばん|りょこうかばん",
  function packing({ c, t }) {
    const close = ease(t, 0.5, 0.78),
      jump = pulse(t, 0.08, 0.35, 0.6);
    const latch = pulse(t, 0.74, 0.8, 0.89),
      depth = 1 - 2 * close;
    pose(c, 0, 1.6 * latch, 0.043 * sin(10 * t) * jump);
    if (depth > 0) {
      box(c, copper, 0, 1 - 12 * depth, 59, 24 * depth, 5);
      box(c, "#7a4763", 0, 1 - 10 * depth, 51, 18 * depth, 3);
      line(c, "#efa679", 2, [-22, 1 - 10 * depth], [22, 1 - 10 * depth]);
    }
    box(c, navy, 0, 6, 60, 15, 5);
    if (close < 0.75) {
      pose(c, 1, 5 - 15 * jump + 12 * close, 0.27 * jump, 1 - 0.23 * close);
      fill(
        c,
        cyan,
        [-9, -8],
        [-4, -9],
        [0, -5, 4, -9],
        [9, -8],
        [16, -2],
        [11, 3],
        [8, 1],
        [8, 11],
        [-8, 11],
        [-8, 1],
        [-11, 3],
        [-16, -2],
      );
      for (const y of [2, 7]) line(c, blue, 2.7, [-6, y], [6, y]);
      c.restore();
    }
    box(c, copper, 0, 16, 61, 17, 4);
    box(c, peach, 0, 14, 61, 14, 4);
    if (depth < 0) {
      box(c, "#de8e52", 0, 2 - 7 * depth, 60, -14 * depth, 4);
      line(c, "#97495b", 2, [29, 2 - 14 * depth], [-29, 2 - 14 * depth]);
    }
    for (const d of [-1, 1]) {
      box(c, ruby, d * 20, 14, 6, 17, 1);
      box(c, gold, d * 20, 10 - 5 * latch, 8, 7, 1);
    }
    line(c, snow, 4, [-7, 18], [-7, 25], [7, 25], [7, 18]);
    if (latch > 0) for (const s of [-1, 1]) glint(c, 22 * s, 1, 8 * latch);
    c.restore();
  },
  function rollers({ c, t }) {
    box(c, "#555376", 0, 19, 96, 15, 7);
    for (let i = 0; i < 9; i++) tire(c, i * 10 - 40, 19, 5, 22 * t);
    pose(c, 44 * t - 22, -4 + sin(33 * t), -0.06 + 0.04 * sin(t * 14));
    line(c, snow, 4, [-6, -14], [-6, -21], [6, -21], [6, -14]);
    box(c, "#2d697d", 0, 0, 43, 32, 5);
    box(c, teal, 0, -2, 43, 29, 5);
    for (let d of [-1, 1]) box(c, navy, 13 * d, -1, 4, 30);
    box(c, gold, -10, -6, 13, 10);
    dot(c, red, 5, 2, 6);
    glint(c, 5, 2, 5);
    c.restore();
  },
);

add(
  "motorbike",
  "#f76a52",
  2030,
  "moto|motos|motocicleta|motocicletas",
  "moto|motos|motocicleta|motocicletes",
  "motorbike|motorcycle|motorbikes|motorcycles|moped|motor scooter",
  "バイク|オートバイ|スクーター",
  function scooter({ c, t }) {
    streaks(c, t, 0);
    const bump = pulse(t, 0.29, 0.43, 0.54) + 0.64 * pulse(t, 0.68, 0.77, 0.88);
    pose(c, -12 + 26 * t, 3 - 4 * bump, -0.1 * bump, 0.9);
    tire(c, -20, 13, 10, 20 * t);
    tire(c, 22, 13, 10, 20 * t);
    line(c, red, 6, [-17, 8], [10, 8], [18, -1, 13, -16]);
    fill(c, red, [-33, 9], [-30, -11, -6, -9, -4, 9]);
    line(c, snow, 2, [-27, 2], [-21, -1, -14, 0]);
    line(c, copper, 6, [-24, -6], [-7, -6]);
    pose(c, -14, -14, 0.15 * bump);
    dot(c, blue, 0, 3, 8, 7);
    fill(
      c,
      teal,
      [-3, 1],
      [-13, 4, -19, -3 + 3 * sin(24 * t), -25, 2],
      [-19, -6],
      [-23, -8],
      [-7, -3],
    );
    line(c, peach, 4, [5, 4], [18, -1]);
    dot(c, peach, 3, -4, 10, 9);
    dot(c, snow, 11, -2, 5.4, 4.2);
    dot(c, navy, 15, -4, 2.4);
    dot(c, navy, 8, -7, 1.9);
    dot(c, copper, -4, -3, 4.5, 6.2, -0.38);
    fill(c, gold, [-10, -4], [-12, -19, 9, -21, 12, -9], [16, -8], [-9, -5]);
    line(c, snow, 2.2, [-5, -12], [-1, -15, 3, -14]);
    c.restore();
    line(c, red, 6, [13, -13], [22, 11]);
    line(c, steel, 4, [16, -17], [6, -17]);
    dot(c, gold, 17, -17, 6);
    dot(c, snow, 20, -17, 3.5);
    line(c, steel, 2, [12, -15], [10, -23]);
    dot(c, cyan, 10, -23, 4);
    c.restore();
  },
  function wheelie({ c, t }) {
    const lift = pulse(t, 0.1, 0.48, 0.87);
    streaks(c, t, 8);
    pose(c, 5 * sin(turn * t), 7 - 7 * lift, -0.49 * lift);
    for (const d of [-1, 1]) tire(c, d * 24, 4, 12, 19 * t);
    line(c, steel, 4, [-25, 4], [0, 6], [13, -11], [24, 4]);
    fill(
      c,
      blue,
      [-29, -12],
      [-6, -8],
      [9, -15],
      [24, -15],
      [16, -6],
      [6, 7],
      [-7, 7],
      [-10, -3],
    );
    line(c, cyan, 3, [0, -6], [12, -10]);
    line(c, snow, 3, [-8, 4], [-24, -3]);
    dot(c, navy, -2, 3, 6);
    dot(c, steel, -2, 3, 3);
    fill(c, cyan, [7, -14], [14, -21], [23, -14]);
    c.restore();
  },
);

add(
  "bus",
  "#fc6759",
  2350,
  "autobús|autobuses|autocar|bus|parada de autobús",
  "autobús|autobusos|autocar|bus|parada d’autobús",
  "bus|buses|double-decker bus|bus stop|school bus",
  "バス|路線バス|ろせんばす|バス停|ばすてい|夜行バス|やこうばす",
  function doubleDecker({ c, t }) {
    const drive = ease(t, 0.02, 0.89);
    pose(c, -15 + 31 * drive, sin(t * 19), 0.024 * sin(t * 17));
    box(c, ruby, 0, -1, 70, 40, 6);
    box(c, red, 0, -3, 70, 37, 6);
    for (let i = -2; i <= 2; i++) {
      box(c, navy, 13 * i, -12, 10, 11);
      if (i < 2) box(c, navy, 13 * i, 4, 10, 11);
      if (i % 2 === 0) dot(c, peach, 13 * i, -10, 3);
    }
    box(c, navy, 26, 6, 10, 19);
    line(c, gold, 3, [-32, -4], [31, -4]);
    box(c, cyan, 26, 1, 6, 7, 1);
    dot(c, gold, 32, 8, 2.3);
    for (let d of [-1, 1]) tire(c, d * 21, 18, 8, 15 * drive);
    c.restore();
  },
  function stop({ c, t }) {
    const parked = pulse(t, 0.1, 0.4, 0.89);
    line(c, steel, 4, [-35, -9], [-35, 22]);
    box(c, blue, -35, -12, 22, 27, 5);
    box(c, snow, -35, -13, 15, 16, 3);
    box(c, navy, -35, -15, 11, 6, 1);
    for (const d of [-1, 1]) {
      dot(c, blue, -35 + 4 * d, -8, 1.6);
      box(c, navy, -35 + 4 * d, -4, 3, 3, 1);
    }
    pose(c, 8 + 18 * (1 - parked), 1, -0.02, 0.64 + 0.36 * parked);
    for (let d of [-1, 1]) box(c, navy, 14 * d, 18, 7, 14);
    box(c, gold, 0, -2, 45, 44, 7);
    box(c, navy, 0, -4, 37, 20, 4);
    box(c, navy, 0, -19, 23, 5);
    for (let d of [-1, 1]) {
      dot(c, snow, d * 14, 12, 4);
      line(c, steel, 2, [d * 8, 3], [d * 8 + 7 * sin(14 * t), -7]);
      box(c, copper, 25 * d, -6, 6, 11);
    }
    line(c, dark, 3, [-6, 13], [6, 13]);
    c.restore();
  },
);

add(
  "subway",
  "#78d2e5",
  2280,
  "el metro|del metro|en metro|estación de metro|tren subterráneo|el subte",
  "el metro|del metro|en metro|estació de metro|ferrocarril metropolità",
  "subway|metro|underground train|subway train",
  "地下鉄|ちかてつ|メトロ",
  function express({ c, t }) {
    const zoom = ease(t, 0.02, 0.75),
      brake = pulse(t, 0.68, 0.754, 0.84);
    fill(
      c,
      "#54577f",
      [-41, 25],
      [-41, -6],
      [-40, -35, 40, -35, 41, -6],
      [41, 25],
    );
    fill(c, "#252344", [-35, 25], [-35, -29, 35, -29, 35, 25]);
    for (let i = 0; i < 4; i++) {
      const u = ((i + zoom * 6) % 4) / 4,
        d = u * u;
      const x = 7 + 23 * d,
        y = 5 + 19 * d;
      line(c, "#585584", 1 + 3 * d, [-x, y], [x, y]);
      for (const s of [-1, 1]) {
        dot(c, "#ff9963", s * (18 + 15 * d), -6 + 18 * d, 2 + 2 * d);
        dot(c, snow, s * (18 + 15 * d), -6 + 18 * d, 1 + 1.1 * d);
      }
    }
    for (const s of [-1, 1]) line(c, steel, 3, [s * 5, 4], [s * 26, 26]);
    pose(
      c,
      5 * sin(turn * t) * (1 - zoom),
      1 + brake * 2,
      -0.08 * sin(11 * t),
      0.4 + 0.6 * zoom,
    );
    box(c, navy, 0, 1, 42, 45, 10);
    box(c, snow, 0, 0, 38, 41, 10);
    box(c, navy, 0, -5, 32, 17, 5);
    box(c, ruby, 0, -16, 15, 3);
    box(c, teal, 0, 7, 38, 6, 1);
    box(c, steel, 0, -5, 2, 17);
    line(c, "#4476a5", 3, [-13, -4], [-8, -10]);
    for (const d of [-1, 1]) {
      dot(c, gold, 11 * d, 13, 4.8);
      dot(c, snow, 11 * d, 13, 2.7);
      glint(c, 11 * d, 13, 5 + 3 * cos(t * 19));
    }
    c.restore();
  },
  function underground({ c, t }) {
    for (const [x, h, col] of [
      [-33, 10, plum],
      [-17, 20, blue],
      [0, 14, steel],
      [16, 25, blue],
      [32, 10, plum],
    ]) {
      box(c, col, x, -4 - h / 2, 15, h);
      for (let k = 0; k < h - 5; k += 7)
        for (const d of [-1, 1])
          box(c, (x + d + k) % 3 ? gold : cyan, x + 3 * d, -h + k, 3.5, 4, 1);
    }
    line(c, snow, 3.5, [-45, -4], [45, -4]);
    box(c, "#41486b", 0, 13, 96, 29, 6);
    line(c, steel, 3, [-43, 26], [43, 26]);
    c.save();
    c.beginPath();
    c.rect(-45, -1, 90, 27);
    c.clip();
    const travel = 26 * t + 48 * ease(t, 0.05, 0.95);
    for (let i = 0; i < 3; i++) {
      pose(c, -36 + travel - 48 * i, 11);
      for (const d of [-1, 1]) dot(c, navy, 13 * d, 10, 4.8);
      box(c, snow, 0, 0, 46, 21, 5);
      box(c, red, 0, 6, 46, 5, 1);
      for (const x of [-16, 1, 11]) box(c, navy, x, -3, 8, 9, 2);
      box(c, teal, -7, 1, 7, 18);
      box(c, navy, -7, -3, 4, 8);
      if (!i) {
        box(c, blue, 19, -3, 7, 10);
        dot(c, gold, 21, 6, 3);
        fill(c, "#ffd97488", [23, 5], [43, 0], [43, 13], [23, 8]);
      }
      c.restore();
    }
    c.restore();
  },
);

add(
  "airport",
  "#80c1ec",
  2310,
  "aeropuerto|aeropuertos|aeródromo",
  "aeroport|aeroports|aeròdrom",
  "airport|airports|airfield|airport runway|on the runway",
  "空港|くうこう|飛行場|ひこうじょう|滑走路|かっそうろ",
  function tower({ c, t }) {
    const fly = ease(t, 0.08, 0.83),
      gust = pulse(t, 0.25, 0.52, 0.82);
    pose(c, -16, 2);
    fill(c, steel, [-13, 23], [13, 23], [8, -4], [-8, -4]);
    line(c, navy, 5, [0, 20], [0, -4]);
    fill(c, blue, [-22, -18], [22, -18], [15, -3], [-15, -3]);
    for (let i = -1; i <= 1; i++) box(c, cyan, i * 10, -11, 8, 9);
    box(c, snow, 0, -18, 46, 4);
    line(c, steel, 3, [8, -18], [8, -25]);
    const blink = 0.5 + 0.5 * sin(20 * t);
    dot(c, red, 8, -25, 3 + blink);
    if (blink > 0.26) glint(c, 8, -25, 6 * blink);
    c.restore();
    line(c, steel, 3, [17, 4], [17, 24]);
    pose(c, 17, 2, -0.07 - 0.23 * gust + 0.17 * sin(14 * t));
    c.scale(0.82 + 0.26 * gust, 1);
    fill(c, snow, [0, -6], [29, -3], [29, 3], [0, 6]);
    for (let i = 0; i < 3; i++) box(c, red, 4 + i * 10, 0, 5, 11 - i * 2, 0.7);
    c.restore();
    pose(c, -5 + 48 * fly, -13 - 5 * fly, -0.18 - 0.27 * sin(PI * fly), 0.74);
    c.globalAlpha *= ease(t, 0.09, 0.31) * (1 - ease(t, 0.77, 0.94));
    line(c, cyan, 2.3, [-14, 1], [-26 + 5 * fly, 1]);
    fill(
      c,
      snow,
      [-10, -2],
      [-15, -9],
      [-11, -9],
      [-6, -3],
      [-2, -3],
      [-6, -10],
      [-2, -10],
      [5, -3],
      [15, -4, 18, 1, 12, 2],
      [7, 2],
      [-3, 11],
      [-7, 11],
      [-2, 2],
      [-10, 2],
    );
    c.restore();
  },
  function approach({ c, t }) {
    const land = ease(t, 0.08, 0.92);
    fill(c, "#474668", [-8, -4], [8, -4], [40, 24], [-40, 24]);
    for (let i = 0; i < 6; i++) {
      const u = (((i + 4 * t) % 6) / 6) ** 2;
      for (const d of [-1, 1])
        dot(c, i % 2 ? cyan : gold, d * (9 + 36 * u), -4 + 29 * u, 1.8 + u);
      box(c, snow, 0, -4 + 26 * u, 1 + 3 * u, 1 + 3 * u, 0);
    }
    pose(
      c,
      6 * sin(8 * t),
      -17 + 20 * land,
      0.13 * cos(9 * t),
      0.7 + 0.25 * land,
    );
    fill(
      c,
      steel,
      [-30, 0],
      [-4, -6],
      [0, -12],
      [4, -6],
      [30, 0],
      [30, 4],
      [0, 1],
      [-30, 4],
    );
    dot(c, snow, 0, -1, 8, 7);
    box(c, navy, 0, -3, 10, 4);
    for (const d of [-1, 1]) {
      dot(c, d === 1 ? red : mint, d * 29, 1, 2);
      dot(c, navy, d * 14, 4, 4);
      ring(c, steel, d * 14, 4, 4, 1.6);
    }
    c.restore();
  },
);

add(
  "harbor",
  "#56c8d9",
  2400,
  "puerto|puertos|el muelle|al muelle|en el muelle",
  "port|ports|moll del port|al moll|el moll",
  "harbor|harbour|harbors|harbours|dock|docks|seaport",
  "港|みなと|港町|みなとまち|波止場|はとば",
  function crane({ c, t }) {
    const drop = ease(t, 0.36, 0.72);
    line(c, steel, 5, [-32, 16], [-26, -22], [-12, 15]);
    line(c, gold, 5, [-38, -18], [23, -18]);
    line(c, gold, 2, [-32, -18], [-20, -26], [19, -19]);
    box(c, copper, -26, -10, 13, 11);
    box(c, cyan, -26, -11, 8, 6);
    const x = -2 + 22 * ease(t, 0.05, 0.43);
    line(c, snow, 2, [x, -18], [x, -9 + 8 * drop]);
    pose(c, x, -4 + 9 * drop, 0.13 * sin(12 * t) * (1 - drop));
    box(c, red, 0, 0, 23, 12, 1);
    for (let i = -1; i <= 1; i++) box(c, ruby, i * 6, 0, 2, 9);
    c.restore();
    box(c, steel, -24, 16, 38, 9);
    fill(c, blue, [-2, 10], [46, 8], [37, 20], [4, 20]);
    box(c, snow, 39, 3, 10, 11);
    waves(c, t, 17);
  },
  function mooring({ c, t }) {
    for (let x of [-39, -25]) {
      box(c, copper, x, 3, 9, 36, 2);
      dot(c, peach, x, -15, 5, 2);
      line(c, snow, 3, [x - 4, -8], [x + 4, -10]);
    }
    const bob = 4 * sin(12 * t);
    line(c, gold, 2.6, [-25, -7], [-20, 7, -2, 1 + bob]);
    pose(c, 17, bob, 0.09 * sin(t * 10));
    fill(c, "#df4856", [-25, -2], [29, -2], [21, 12], [-16, 12]);
    line(c, snow, 3, [-19, 4], [24, 4]);
    box(c, snow, 2, -10, 26, 14);
    box(c, blue, 2, -10, 19, 7);
    line(c, red, 4, [-14, -18], [17, -18]);
    dot(c, gold, 3, -21, 3);
    c.restore();
    waves(c, t, 16);
  },
);

add(
  "sailor",
  "#8ebdff",
  2200,
  "marinero|marineros|marinera|marineras",
  "mariner|mariners|marinera|marineres",
  "sailor|sailors|seafarer|seaman|seamen",
  "船乗り|ふなのり|船員|せんいん|水兵|水兵さん|すいへいさん",
  function lookout({ c, t, fran }) {
    pose(c, -7, 3 + 1.5 * sin(11 * t), 0.07 * sin(8 * t));
    fran(0, 0, 0.87, 0, "wink");
    dot(c, snow, 0, -18, 19, 7);
    box(c, blue, 0, -14, 28, 6);
    dot(c, gold, 0, -14, 3);
    const scan = ease(t, 0.06, 0.34) - ease(t, 0.71, 0.92);
    pose(c, 8, 2 - 5 * scan, 0.3 - 0.51 * scan + 0.13 * sin(10 * t));
    line(c, copper, 7, [0, 0], [24, 0]);
    line(c, gold, 11, [16, 0], [31, 0]);
    dot(c, navy, 33, 0, 4, 8);
    dot(c, cyan, 34, 0, 2.5, 6);
    dot(c, peach, 12, 4, 6);
    c.restore();
    c.restore();
  },
  function helmswoman({ c, t }) {
    const roll = sin(11 * t),
      steer = 0.58 * sin(9 * t);
    pose(c, -2 * roll, 1.4 * roll, 0.06 * roll);
    for (const d of [-1, 1]) dot(c, copper, d * 15, -1, 7, 9);
    box(c, snow, 0, 12, 35, 22, 8);
    for (const d of [-1, 1]) line(c, blue, 5, [d * 14, 4], [0, 16]);
    dot(c, peach, 0, -7, 16, 14);
    for (const d of [-1, 1]) {
      dot(
        c,
        navy,
        d * 6 + steer * 3,
        -7,
        2.1,
        3 - 2.5 * pulse(t, 0.42, 0.46, 0.51),
      );
      dot(c, "#ff826d", d * 10, -3, 3, 1.7);
    }
    line(c, navy, 2.2, [-3, -2], [0, 2, 3, -2]);
    fill(
      c,
      red,
      [-9, -19],
      [-34, -25, -30, -9, -42, -9],
      [-31, -1, -29, -19, -10, -13],
    );
    dot(c, snow, 0, -21, 20, 7);
    box(c, blue, 0, -16, 32, 6, 3);
    dot(c, gold, 0, -16, 3.4);
    pose(c, 0, 16, steer, 0.9);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      line(c, copper, 4, [0, 0], [0, -14]);
      dot(c, gold, 0, -14, 2.5);
    }
    ring(c, "#8b4128", 0, 0, 11, 5);
    ring(c, "#f69643", 0, 0, 11, 3);
    dot(c, gold, 0, 0, 4.6);
    for (const d of [-1, 1]) dot(c, peach, 12 * d, 0, 5.2);
    c.restore();
    c.restore();
    for (const d of [-1, 1])
      for (let j = 0; j < 2; j++)
        line(
          c,
          j ? blue : cyan,
          3.4,
          [d * 20, 16 + 6 * j],
          [d * 30, 24 + 6 * j + 2 * roll, d * 39, 16 + 6 * j],
          [d * 47, 21 + 6 * j, d * 52, 16 + 6 * j],
        );
  },
);

add(
  "map",
  "#a7d879",
  2490,
  "mapa|mapas|atlas|mapamundi",
  "mapa|mapes|atles|mapamundi",
  "map|maps|atlas|world map",
  "地図|ちず|世界地図|せかいちず",
  function globe({ c, t }) {
    const locate = ease(t, 0.16, 0.57);
    pose(c, -4, 0, 0.38 - 0.27 * locate);
    dot(c, "#2d529a", 0, 0, 27);
    dot(c, blue, 0, 0, 25);
    c.save();
    c.beginPath();
    c.arc(0, 0, 24, 0, turn);
    c.clip();
    for (let i = -1; i <= 1; i++) {
      pose(c, i * 66 - 25 + 49 * t, 0);
      fill(
        c,
        mint,
        [-26, -21],
        [-13, -19],
        [-6, -9],
        [-15, 1],
        [-23, -1],
        [-32, -11],
      );
      fill(c, mint, [-21, 0], [-4, 5], [-12, 21], [-17, 14]);
      fill(
        c,
        mint,
        [1, -12],
        [18, -24],
        [32, -9],
        [10, -2],
        [7, 10],
        [0, 15],
        [-4, 1],
      );
      c.restore();
    }
    for (const d of [-1, 1]) {
      line(c, "#aceff6c2", 1.3, [-25, 6 * d], [0, 17 * d, 25, 6 * d]);
      line(
        c,
        "#aceff6c2",
        1.15,
        [0, -24],
        [d * (14 + 3 * sin(7 * t)), 0, 0, 24],
      );
    }
    c.restore();
    c.restore();
    const x = -15 + 27 * locate,
      y = -18 + 11 * locate;
    const land = pulse(t, 0.47, 0.59, 0.75);
    if (land > 0) ring(c, snow, x, y + 16, 5 + 8 * land, 1.7);
    pose(
      c,
      x,
      y - 2 * abs(sin(t * 11)),
      -0.32 * (1 - locate),
      0.75 + 0.25 * locate,
    );
    fill(c, ruby, [-9, 4], [9, 4], [0, 17]);
    dot(c, red, 0, 0, 10);
    dot(c, snow, 0, 0, 4);
    c.restore();
  },
  function foldout({ c, t }) {
    const spread = 0.29 + 0.71 * pulse(t, 0.04, 0.42, 1);
    pose(c, 0, 0, -0.04, spread, 1);
    for (let i = -1; i <= 1; i++) {
      const d = i === 0 ? 1 : -1,
        x = 24 * i;
      fill(
        c,
        d > 0 ? "#6dc4bf" : "#ade8b1",
        [x - 12, -19 + 5 * d],
        [x + 12, -19 - 5 * d],
        [x + 12, 19 - 5 * d],
        [x - 12, 19 + 5 * d],
      );
      line(c, blue, 4, [x - 12, 6 + 5 * d], [x - 3, 9 * d, x + 12, 6 - 5 * d]);
    }
    line(c, snow, 5, [-35, 12], [-14, -4], [-3, -1], [19, -13], [33, -6]);
    c.restore();
    const find = pulse(t, 0.32, 0.48, 0.67);
    const x = 25 * sin(7 * t);
    pose(c, x, -2 + 0.23 * x, -0.19, 1 + 0.12 * find);
    line(c, copper, 7, [8, 7], [19, 18]);
    dot(c, navy, 0, 0, 14);
    dot(c, cyan, 0, 0, 11);
    if (find > 0.04) {
      pose(c, 2, 1, 0.19, find);
      fill(c, ruby, [-6, 0], [6, 0], [0, 8]);
      dot(c, red, 0, -2, 6);
      dot(c, snow, 0, -2, 2.4);
      c.restore();
    }
    line(c, snow, 3, [-7, 0], [-5, -6, 0, -7]);
    c.restore();
  },
);

add(
  "flag",
  "#ff6176",
  2170,
  "bandera|banderas|estandarte|banderín",
  "bandera|banderes|estendard|banderí",
  "flag|flags|pennant",
  "旗|はた|国旗|こっき|フラッグ",
  function summit({ c, t }) {
    const raise = ease(t, 0.02, 0.39),
      gust = sin(14 * t);
    const x = -45 + 22 * t;
    line(c, "#6e8bab", 4, [x - 6, -7], [x + 15, -7]);
    dot(c, "#a7cadc", x, -9, 5);
    pose(c, -9, 7 + 13 * (1 - raise), 0.08 * gust * (1 - raise));
    line(c, steel, 4, [0, 0], [0, -31]);
    dot(c, gold, 0, -31, 3);
    const width = 15 + 23 * raise;
    const hem = 5 * gust;
    fill(
      c,
      red,
      [1, -29],
      [12, -29 + hem, width - 9, -26 - hem, width, -28 + hem],
      [width - 4, -19 + hem],
      [width + 2, -9 + hem],
      [width - 9, -8 - hem, 12, -12 + hem, 1, -11],
    );
    fill(c, ruby, [1, -29], [6, -28], [6, -11], [1, -11]);
    glint(c, width * 0.42, -20 + 1.6 * gust, 4 + 3 * raise);
    c.restore();
    fill(c, "#445671", [-43, 24], [-19, 5], [-9, 0], [7, 9], [21, 6], [42, 24]);
    fill(c, "#788ab0", [-43, 24], [-9, 0], [-15, 24]);
    fill(c, snow, [-22, 8], [-9, 0], [9, 10], [-4, 9], [-10, 14], [-12, 8]);
  },
  function checkers({ c, t }) {
    pose(c, -20, 15, 0.09 * sin(10 * t));
    line(c, peach, 4, [0, 5], [0, -39]);
    const wave = (x) => 3.5 * sin(0.11 * x - 12 * t);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) {
        const x = i * 8,
          y = -36 + j * 6.7;
        fill(
          c,
          (i + j) % 2 ? snow : "#535383",
          [x, y + wave(x)],
          [x + 8.2, y + wave(x + 8)],
          [x + 8.2, y + 7.3 + wave(x + 8)],
          [x, y + 7.3 + wave(x)],
        );
      }
    c.restore();
    const race = ease(t, 0.06, 0.9);
    line(c, steel, 2.6, [-46, 25], [46, 25]);
    pose(c, -32 + 66 * race, 18, 0, 0.87);
    box(c, ruby, 0, 2, 35, 8, 3);
    fill(c, red, [-17, 0], [-8, -8], [5, -8], [12, -1], [19, 2], [-17, 2]);
    fill(c, cyan, [-9, -2], [-5, -6], [3, -6], [8, -2]);
    for (const d of [-1, 1]) tire(c, d * 11, 5, 5.3, 19 * race);
    line(c, snow, 2, [-2, 1], [5, 1]);
    c.restore();
  },
);

function flame(c, x, y, t, size = 1) {
  pose(
    c,
    x,
    y,
    0.16 * sin(24 * t),
    size * (1 + 0.15 * cos(t * 17)),
    size * (0.95 + 0.06 * sin(20 * t)),
  );
  fill(
    c,
    "#ff7e2f",
    [0, 2],
    [-12, 0, -6, -10, 1, -18],
    [-2, -12, 15, -1, 0, 2],
  );
  dot(c, "#ffef70", 0, -4, 3.3, 6);
  c.restore();
}
add(
  "candle",
  "#ffbe77",
  2470,
  "una vela|enciende la vela|vela encendida|velas encendidas|soplar las velas|candela|cirio|a la luz de las velas|luz de velas",
  "espelma|espelmes|candela|ciri",
  "candle|candles|candlelight|candle flame",
  "ろうそく|蝋燭|ローソク|キャンドル|キャンドルライト",
  function wax({ c, t }) {
    const kindle = ease(t, 0.06, 0.21),
      breeze = pulse(t, 0.47, 0.6, 0.72);
    const drip = ease(t, 0.19, 0.72),
      melt = 4 * ease(t, 0.12, 0.85);
    c.save();
    c.translate(0, melt);
    c.globalAlpha *= kindle * (0.8 - 0.23 * breeze + 0.08 * cos(18 * t));
    const glow = c.createRadialGradient(0, -13, 1, 0, -13, 20);
    glow.addColorStop(0, "#ffe387e0");
    glow.addColorStop(1, "#ff8d3400");
    dot(c, glow, 1, -12, 20);
    c.restore();
    dot(c, copper, 0, 22, 30, 6);
    dot(c, gold, 0, 20, 28, 5);
    ring(c, gold, 22, 11, 9, 4);
    box(c, pink, 0, 6 + melt / 2, 27, 30 - melt, 4);
    box(c, snow, -3, 6 + melt / 2, 20, 30 - melt, 3);
    c.save();
    c.translate(0, melt);
    line(c, ruby, 3, [0, -13], [0, -6]);
    dot(c, "#ffd5a8", 0, -8, 13, 4);
    line(c, "#ffb87e", 6, [7, -7], [7, -2 + 14 * drip]);
    dot(c, "#ffca83", 7, -2 + 14 * drip, 3.6, 4.2);
    line(c, snow, 2, [6, -5], [6, -2 + 12 * drip]);
    pose(c, 0, -11, 0.6 * breeze);
    flame(c, 0, 0, t, kindle * (0.96 - 0.29 * breeze));
    c.restore();
    c.restore();
    if (breeze > 0.01) {
      c.save();
      c.globalAlpha *= breeze;
      for (const d of [-1, 1])
        line(
          c,
          cyan,
          2,
          [-37, -13 + 6 * d],
          [-26, -7 + 6 * d, -9, -15 + 6 * d],
        );
      c.restore();
    }
  },
  function floating({ c, t }) {
    for (let i = -1; i <= 1; i++) {
      const x = i * 29 + 3 * cos(8 * t + i),
        y = 5 + 9 * i * i + 3 * sin(t * 8 + i * 4);
      pose(c, x, y, 0.1 * sin(8 * t + i), i ? 0.68 : 1);
      dot(c, "#386e85", 0, 8, 24, 4);
      fill(c, "#ddb36a", [-15, 0], [15, 0], [13, 10, -13, 10, -15, 0]);
      dot(c, snow, 0, 0, 15, 4);
      flame(c, 0, -2, t + i);
      c.restore();
    }
    for (let i = -1; i <= 1; i++)
      line(
        c,
        cyan,
        2,
        [i * 27 - 8, 19 + 6 * i * i],
        [i * 27 + 5 + 3 * cos(13 * t + i), 19 + 6 * i * i],
      );
  },
);

add(
  "lamp",
  "#ffaa56",
  2130,
  "lámpara|lámparas|farola|farolas|flexo",
  "làmpada|làmpades|fanal de carrer|llum de taula",
  "lamp|lamps|lamplight|streetlamp|streetlamps|streetlight|streetlights",
  "ランプ|電灯|街灯|街路灯|がいろとう|デスクライト",
  function desk({ c, t }) {
    const angle = 0.21 + 0.28 * sin(8 * t);
    dot(c, blue, -19, 22, 20, 5);
    line(c, steel, 5, [-19, 20], [-28, -4], [3, -16]);
    dot(c, gold, -28, -4, 6);
    dot(c, navy, -28, -4, 3);
    pose(c, 4, -15, -angle);
    c.save();
    c.globalAlpha *= 0.3 * ease(t, 0.1, 0.36);
    fill(c, gold, [-8, 10], [15, 10], [26, 37], [-16, 37]);
    c.restore();
    dot(c, "#fff2ad", 4, 12, 8);
    fill(c, red, [-11, 10], [-6, -11, 9, -13, 18, 10]);
    line(c, pink, 3, [-5, 3], [-3, -3, 3, -4]);
    c.restore();
    dot(c, gold, 10 + 17 * angle, 22, 15 + 3 * sin(9 * t), 3);
  },
  function lava({ c, t }) {
    const lit = 0.5 + 0.5 * cos(11 * t);
    const halo = c.createRadialGradient(0, -1, 3, 0, -1, 30);
    halo.addColorStop(0, "#f87b9d92");
    halo.addColorStop(1, "#bf5ccc00");
    dot(c, halo, 0, -1, 30);
    dot(c, "#563386", 0, 24, 19 + 5 * lit, 4);
    fill(
      c,
      steel,
      [-9, -26],
      [9, -26],
      [14, 8],
      [10, 15],
      [15, 26],
      [-15, 26],
      [-10, 15],
      [-14, 8],
    );
    fill(
      c,
      "#754da9",
      [-9, -19],
      [9, -19],
      [14, 9],
      [9, 15],
      [-9, 15],
      [-14, 9],
    );
    c.save();
    c.clip();
    for (let i = 0; i < 4; i++) {
      const angle = t * 7 + (i * PI) / 2;
      dot(
        c,
        i % 2 ? red : gold,
        5 * sin(angle),
        -1 + 16 * cos(angle),
        5 + abs(sin(angle)),
        8 + 3 * cos(angle),
      );
    }
    c.restore();
    line(c, snow, 2, [-7, -15], [-9, -3]);
    line(c, navy, 3, [-10, 17], [10, 17]);
    dot(c, teal, 0, 22, 2);
  },
);

add(
  "rope",
  "#efb05d",
  1950,
  "soga|sogas|una cuerda|la cuerda|cuerda de saltar|comba|cuerda floja",
  "corda|soga|saltar a corda|corda fluixa",
  "rope|ropes|tightrope|jump rope|skipping rope",
  "ロープ|縄|なわとび|縄跳び|綱|綱渡り|つなわたり",
  function skipping({ c, t, fran, ink }) {
    const spin = cos(15 * t),
      jump = Math.max(0, spin);
    ink({ y: -0.07 * jump });
    const loop = () =>
      line(c, gold, 3, [-22, 2], [-44, 33 * spin, 44, 33 * spin, 22, 2]);
    if (spin < 0) loop();
    dot(c, "#51476b", 0, 24, 13 - 4 * jump, 2.7);
    for (const s of [-1, 1]) {
      line(c, steel, 4, [s * 4, 12 - 6 * jump], [s * 4, 19 - 8 * jump]);
      dot(c, snow, s * 5, 20 - 8 * jump, 4.5, 2.8, -s * 0.42 * jump);
    }
    fran(
      0,
      -2 - 6 * jump,
      0.8,
      -0.045 * sin(15 * t),
      jump > 0.55 ? "laugh" : "smile",
    );
    for (const d of [-1, 1]) {
      line(c, blue, 7, [d * 10, 9 - 5 * jump], [d * 18, 4]);
      line(c, red, 4, [d * 17, 7], [d * 23, 1]);
      dot(c, peach, d * 19, 5, 4);
    }
    if (spin >= 0) loop();
  },
  function coil({ c, t }) {
    const tight = pulse(t, 0.13, 0.52, 0.91);
    for (let i = 0; i < 4; i++) {
      pose(c, 0, 9 - 6 * i, 0.14 * sin(9 * t + i));
      c.scale(1, 0.27);
      ring(c, copper, 0, 0, 22 - 6 * tight, 9);
      ring(c, gold, 0, 0, 21 - 6 * tight, 4);
      c.restore();
    }
    const y = -9 + 13 * sin(t * 9);
    line(
      c,
      peach,
      5,
      [-49, -y],
      [-25, 1, -5, 21, 4, 3],
      [16, -17, 25, -10, 48, y],
    );
    for (const d of [-1, 1]) line(c, ruby, 6, [41 * d, y * d], [47 * d, y * d]);
    line(c, gold, 5, [-12, 2], [-10, -21, 15, -22, 13, 0]);
  },
);

function lyricLines(c, x, y, width, t) {
  const time = ease(t, 0.03, 0.91) * 3,
    active = Math.min(2, Math.floor(time));
  let pen;
  for (let i = 0; i < 3; i++) {
    const w = i === 1 ? width * 0.73 : width;
    const u = Math.max(0, Math.min(1, time - i));
    line(c, "#716e97", 3, [x, y + 10 * i], [x + w, y + 10 * i]);
    const progress = i === 2 ? u : Math.min(1, u / 0.84);
    if (progress > 0)
      line(c, pink, 3.5, [x, y + 10 * i], [x + w * progress, y + 10 * i]);
    if (i === active) {
      const back = i === 2 ? 0 : ease(u, 0.84, 1);
      pen = [x + w * progress * (1 - back), y + 10 * (i + back), u];
    }
  }
  return pen;
}
add(
  "verse",
  "#fd96d1",
  2460,
  "verso|versos|estrofa|estrofas|letra de la canción",
  "un vers|el vers|cada vers|versos|estrofa|estrofes|lletra de la cançó",
  "verse|verses|lyrics|lyric|stanza",
  "歌詞|歌の一節|うたのいっせつ|歌のフレーズ",
  function karaoke({ c, t, glass }) {
    glass(-5, 0, 67, 46, 7, "#683891");
    const [x, y, u] = lyricLines(c, -29, -10, 45, t);
    dot(c, gold, x, y - 4 - 5 * abs(sin(PI * 3 * u)), 3.8);
    pose(c, 30, 3, 0.39 + 0.12 * sin(10 * t));
    box(c, steel, 0, 4, 9, 28, 4);
    dot(c, navy, 0, -10, 10);
    dot(c, pink, 0, -11, 8);
    line(c, ruby, 3, [-7, -10], [7, -10]);
    c.restore();
  },
  function quill({ c, t }) {
    for (const d of [-1, 1])
      note(
        c,
        d * 43,
        -5 + d * 8 * sin(12 * t),
        d * 0.2,
        0.88 + 0.19 * d * sin(12 * t),
        d === 1 ? pink : gold,
      );
    pose(c, -5, 1, -0.09);
    box(c, copper, 0, 0, 51, 45, 4);
    box(c, snow, -2, -1, 51, 44, 4);
    for (let i = 0; i < 4; i++) dot(c, dark, -23, -14 + i * 9, 2);
    const [x, y, u] = lyricLines(c, -16, -9, 29, t);
    pose(c, x, y + 0.8 * sin(32 * u), 0.2 + 0.08 * sin(t * 14), 0.68);
    line(c, navy, 3, [0, 0], [22, -23]);
    fill(
      c,
      teal,
      [3, -2],
      [3, -21, 12, -27, 30, -30],
      [26, -19],
      [16, -17],
      [24, -15],
      [16, -5, 3, -2],
    );
    line(c, snow, 2, [5, -6], [21, -23]);
    c.restore();
    c.restore();
  },
  function stanza({ c, t, fran }) {
    fran(-27, 3 + sin(t * 16), 0.94, 0.08 * cos(11 * t), "sing");
    for (let j = 0; j < 3; j++) {
      const staff = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        staff.push([
          -9 + 53 * u,
          1 + u * (j - 1) * 10 + 6 * u * sin(7 * u - 10 * t),
        ]);
      }
      line(c, j === 1 ? "#ec7da4" : "#876985", 1.8, ...staff);
    }
    for (let j = 0; j < 3; j++) {
      const u = (t * 1.16 + j / 3) % 1,
        swell = sin(PI * u);
      const y = 3 + (j - 1) * 8 + 6 * u * sin(7 * u - 10 * t);
      note(
        c,
        -8 + 54 * u,
        y - 5,
        0.18 * sin(9 * t + j),
        0.32 + 0.74 * swell,
        [gold, cyan, pink][j],
      );
    }
  },
);

add(
  "soundbeat",
  "#fd9477",
  1960,
  "beat|beats|tempo|ritmos",
  "beat|beats|tempo|ritmes",
  "beat|beats|downbeat|backbeat|tempo",
  "ビート|拍子|テンポ|ビートに乗って|びーとにのって",
  function metronome({ c, t, ink }) {
    const swing = 0.73 * sin(13 * t);
    ink({ rotate: 0.065 * swing });
    fill(c, copper, [-20, 23], [-6, -24], [6, -24], [20, 23]);
    fill(c, navy, [-12, 12], [-4, -20], [4, -20], [12, 12]);
    for (let i = 0; i < 5; i++)
      line(c, steel, 1.7, [-5, -12 + 5 * i], [5, -12 + 5 * i]);
    pose(c, 0, 12, swing);
    line(c, snow, 3, [0, 0], [0, -39]);
    box(c, gold, 0, -27, 11, 8);
    c.restore();
    dot(c, gold, 0, 12, 6);
    dot(c, red, 0, 12, 2.8);
    for (let d of [-1, 1]) {
      const tick = ease(swing * d, 0.47, 0.72);
      pose(c, d * 30, -12, 0, tick);
      glint(c, 0, 0, 7);
      c.restore();
    }
  },
  function backbeat({ c, t, ink }) {
    const hit = abs(sin(6 * PI * t));
    ink({ y: 0.05 * hit, scaleX: 1 + 0.035 * hit });
    pose(c, 0, 2 * hit, 0, 1 + 0.035 * hit, 1 - 0.07 * hit);
    dot(c, ruby, 0, 19, 25, 8);
    box(c, red, 0, 10, 50, 20);
    for (let i = -2; i < 2; i++) {
      line(c, gold, 3, [12 * i, 5], [12 * i + 6, 22], [12 * i + 12, 5]);
    }
    line(c, snow, 3, [-24, 19], [0, 30, 24, 19]);
    dot(c, steel, 0, 1, 27, 10);
    dot(c, snow, 0, -1, 26, 9);
    dot(c, "#ffdb9b", 0, -1, 20, 6);
    c.restore();
    for (const d of [-1, 1]) {
      const strike = (1 + d * sin(6 * PI * t)) / 2;
      const x = d * (10 + 5 * (1 - strike)),
        y = -18 + 17 * strike;
      line(c, copper, 5, [d * 40, -23 + 4 * strike], [x, y]);
      line(c, gold, 3, [d * 40, -24 + 4 * strike], [x, y - 1]);
      dot(c, "#ff914f", x, y, 4.7);
      if (strike > 0.75) glint(c, d * 5, -11, 6 * (strike - 0.75) * 4, snow);
      note(
        c,
        41 * d,
        8 + 6 * sin(6 * PI * t + d),
        d * 0.22,
        0.88 + 0.28 * strike,
        d === 1 ? pink : cyan,
      );
    }
  },
  function woofer({ c, t, ink }) {
    const beat = (0.5 + 0.5 * cos(t * 26)) ** 3;
    ink({ scale: 1 + 0.053 * beat });
    box(c, "#47345b", 0, 0, 48, 54, 7);
    box(c, plum, 0, -1, 44, 49, 5);
    for (let i of [-1, 1]) {
      dot(c, navy, 11 * i, -16, 6);
      dot(c, pink, 11 * i, -16, 3);
      for (let j = 0; j < 2; j++) {
        pose(c, i * (29 + 8 * j + beat * 4), 2, 0, i, 1);
        line(
          c,
          j ? gold : teal,
          3,
          [0, -9 - j * 5],
          [8 + 3 * beat, 0, 0, 9 + j * 5],
        );
        c.restore();
      }
    }
    dot(c, navy, 0, 6, 17);
    ring(c, red, 0, 6, 13 + 2 * beat, 3);
    dot(c, pink, 0, 6, 6 + 4 * beat);
    dot(c, snow, -2, 3, 2);
  },
);

add(
  "rockmusic",
  "#ff774f",
  1880,
  "rock|rock and roll|rock & roll|rockero|rockera",
  "rock|rock and roll|rock & roll|rocker|rockera",
  "rock music|rock and roll|rock & roll|rock band|rock star|rockstar|rock n roll|rock ’n’ roll|rock’n’roll",
  "ロック|ロックンロール|ロックバンド|ロックスター",
  function horns({ c, t }) {
    pose(c, 4 * sin(t * 11), 1 + 2 * sin(t * 16), 0.18 * sin(t * 12), 0.94);
    box(c, peach, 0, 15, 21, 17, 6);
    box(c, peach, 0, 3, 32, 25, 9);
    line(c, peach, 8, [-12, 1], [-19, -20]);
    line(c, peach, 9, [11, 2], [16, -23]);
    for (let d of [-1, 1]) {
      box(c, copper, d * 4, -4, 10, 16, 5);
      box(c, peach, d * 4, -6, 8, 15, 4);
    }
    line(c, copper, 9, [14, 8], [1, 3]);
    line(c, peach, 7, [14, 7], [1, 2]);
    box(c, "#512849", 0, 18, 29, 10, 3);
    for (let i = -1; i <= 1; i++) dot(c, gold, 8 * i, 18, 2.5);
    for (let d of [-1, 1]) {
      pose(c, d * 30, -2, 0, d, 1);
      fill(c, gold, [0, -7], [10, -16], [7, -6], [13, -7], [0, 7], [4, -3]);
      c.restore();
    }
    c.restore();
  },
  function shred({ c, t }) {
    const kick = (0.5 + 0.5 * cos(t * 25)) ** 2;
    line(c, teal, 2.9, [-24, 18], [-16, 33, 22, 31, 16 - 5 * kick, 9]);
    box(c, ruby, -18, 3, 41, 41, 4);
    box(c, navy, -18, 7, 36, 28);
    ring(c, steel, -18, 7, 9 + 3 * kick, 3);
    dot(c, plum, -18, 7, 4 + 2 * kick);
    dot(c, pink, -20, 5, 1.8);
    for (let i = 0; i < 2; i++) {
      const x = -43 - 7 * i - 2 * kick;
      line(c, i ? gold : teal, 2.8, [x, -3 - i * 4], [x - 6, 6, x, 14 + i * 4]);
    }
    for (let i = -1; i <= 1; i++) dot(c, gold, -15 + 9 * i, -12, 2);
    pose(c, 13, 4 - 4 * kick, -0.57 + 0.14 * sin(t * 20));
    line(c, copper, 7, [-2, 0], [34, 0]);
    box(c, peach, 32, 0, 11, 10);
    for (const s of [-1, 1])
      for (const x of [30, 35]) dot(c, gold, x, s * 5, 1.7);
    fill(
      c,
      red,
      [-16, -18],
      [6, -7],
      [12, -12],
      [7, -2],
      [7, 2],
      [12, 12],
      [-13, 16],
      [-8, 1],
    );
    fill(c, snow, [-9, -10], [3, -4], [3, 5], [-8, 9], [-4, 0]);
    line(c, snow, 2, [-4, 0], [33, 0]);
    line(c, navy, 3, [-3, -5], [-3, 5]);
    c.restore();
  },
);

add(
  "stage",
  "#c487ef",
  2520,
  "escenario|escenarios|concierto|conciertos|en el escenario",
  "escenari|escenaris|concert|concerts|a l’escenari",
  "on stage|onstage|the stage|concert|concerts|center stage|centre stage",
  "舞台|ぶたい|ステージ|ライブ|コンサート",
  function curtains({ c, t }) {
    const open = pulse(t, 0.08, 0.46, 0.98);
    box(c, "#533063", 0, 0, 72, 47, 4);
    dot(c, gold, 0, 18, 30, 5);
    const lift = ease(t, 0.18, 0.53);
    const swing = 8 * sin(11 * t) * open;
    c.save();
    c.globalAlpha *= 0.29 * open;
    fill(c, peach, [-5, -20], [5, -20], [swing + 17, 18], [swing - 17, 18]);
    c.restore();
    glint(c, swing, 10 - 14 * lift, open * (12 + 3 * sin(19 * t)));
    for (let d of [-1, 1]) {
      pose(c, 0, 0, 0, d, 1);
      const edge = 25 * open;
      fill(
        c,
        red,
        [0, -23],
        [39, -23],
        [39, 22],
        [edge * 0.79, 22],
        [edge + 3, 7, edge, 2],
        [edge, -3, 0, -7, 0, -23],
      );
      line(c, ruby, 5, [19, -21], [20 + 13 * open, 4], [17 + 13 * open, 20]);
      line(c, gold, 4, [edge, 3], [37, 5]);
      c.restore();
    }
    box(c, ruby, 0, -22, 84, 7);
    for (let i = -3; i <= 3; i++) {
      const lit = 0.5 + 0.5 * cos(17 * t - 1.7 * i);
      dot(c, lit > 0.7 ? snow : gold, i * 11, -22, 1.6 + lit);
    }
  },
  function encore({ c, t, fran }) {
    for (let d of [-1, 1]) {
      const swing = 13 * sin(8 * t + d);
      pose(c, 28 * d, -21);
      c.globalAlpha *= 0.32;
      fill(
        c,
        d > 0 ? pink : cyan,
        [-5, 0],
        [5, 0],
        [swing - 25 * d + 19, 39],
        [swing - 25 * d - 19, 39],
      );
      c.restore();
      box(c, snow, 28 * d, -22, 13, 6);
    }
    fran(4 * sin(t * 6), -3 + 2 * sin(16 * t), 0.93, 0.14 * sin(t * 8), "sing");
    for (let i = 0; i < 7; i++) {
      const x = i * 13 - 39,
        y = 20 + 2 * sin(16 * t + i);
      dot(c, i % 2 ? "#642e73" : "#493889", x, y, 7);
      line(
        c,
        i % 2 ? gold : teal,
        3,
        [x + 5, y + 2],
        [x + 6 * sin(11 * t + i), y - 11],
      );
    }
  },
  function platform({ c, t }) {
    const rise = ease(t, 0.08, 0.52) - ease(t, 0.8, 1);
    dot(c, plum, 0, 20, 41, 7);
    pose(c, 0, 8 - 9 * rise);
    box(c, blue, 0, 15, 77, 6 + 7 * rise);
    dot(c, cyan, 0, 11, 38, 7);
    for (let x = -3; x <= 3; x++)
      dot(c, sin(20 * t + x) > 0 ? snow : gold, x * 10, 18, 2);
    dot(c, navy, 0, 10, 12, 3);
    line(c, steel, 4, [0, 9], [0, -17]);
    pose(c, 1, -16, -0.32 + 0.15 * sin(8 * t));
    box(c, navy, 0, 0, 24, 7);
    dot(c, snow, 8, 0, 7);
    line(c, steel, 2, [8, -6], [8, 6]);
    c.restore();
    c.restore();
    note(c, -23, -7 - 6 * sin(t * 8), -0.25, 0.85, pink);
    note(c, 24, -12 + 5 * sin(11 * t), 0.13, 0.92, gold);
  },
);

add(
  "headphones",
  "#75e5ff",
  2070,
  "auriculares|cascos de música|audífonos|auriculares inalámbricos",
  "auriculars|auriculars sense fil",
  "headphones|headset|earbuds|earbud|earphones",
  "ヘッドホン|ヘッドフォン|イヤホン|イヤフォン",
  function cans({ c, t }) {
    const bounce = sin(t * 19),
      width = 20 + 3 * bounce;
    line(c, blue, 8, [-width, 9], [-32, -33, 32, -33, width, 9]);
    line(c, cyan, 3, [-20, -10], [-13, -26, 13, -26, 20, -10]);
    for (let d of [-1, 1]) {
      pose(c, d * width, 9, d * 0.13);
      box(c, teal, 0, 0, 15, 25, 7);
      box(c, navy, -6 * d, 0, 7, 28, 3);
      box(c, cyan, d * 3, -2, 3, 12);
      c.restore();
      note(
        c,
        d * 39,
        -3 + 6 * sin(t * 13 + d),
        d * 0.3,
        0.82,
        d === 1 ? gold : pink,
      );
    }
  },
  function earbuds({ c, t }) {
    const open = pulse(t, 0.09, 0.46, 0.92);
    pose(c, 0, 3 - 14 * open, 0, 1, 0.25 + 0.75 * open);
    box(c, snow, 0, 0, 52, 27, 11);
    box(c, "#4a5b87", 0, 1, 46, 20, 9);
    c.restore();
    for (let d of [-1, 1]) {
      pose(
        c,
        d * (10 + 10 * open),
        6 - 23 * open + 2 * sin(10 * t + d),
        d * 0.44 * open,
      );
      dot(c, steel, d * 2, 1, 9.5, 7.5);
      box(c, snow, 2 * d, 7, 8, 21, 4);
      dot(c, snow, 0, 0, 9, 7);
      dot(c, navy, -5 * d, 0, 3, 5);
      dot(c, steel, 2 * d, 14, 2);
      c.restore();
    }
    fill(
      c,
      snow,
      [-27, 3],
      [27, 3],
      [27, 25, 19, 25, 0, 25],
      [-19, 25, -27, 25, -27, 3],
    );
    line(c, steel, 2, [-26, 5], [26, 5]);
    dot(c, open > 0.5 ? teal : gold, 0, 14, 3);
  },
);

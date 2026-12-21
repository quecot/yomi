const animals = [];
export default animals;

const { PI, sin, cos, exp, abs } = Math;
const cream = "#fff4d8";
const dark = "#241c2d";
const pink = "#ff8e97";
const step = (a, b, t) => {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const pulse = (a, b, t) => sin(PI * step(a, b, t));
const near = (d, radius) => exp(-((d / radius) ** 2));

function animal(id, color, duration, words, paint) {
  function draw(frame) {
    const { ctx: c, t, w, em } = frame;
    const unit = em / 100;
    const visibility = step(0, 0.09, t) * (1 - step(0.89, 1, t));
    c.save();
    c.scale(unit, unit);
    c.lineCap = c.lineJoin = "round";
    c.globalAlpha *= visibility;
    paint(c, { ...frame, unit, width: w / unit, visibility });
    c.restore();
  }
  animals.push({ id, color, duration, words, draw });
}

function trace(c, start, curves) {
  c.beginPath();
  c.moveTo(...start);
  for (const points of curves) {
    if (points.length === 6) c.bezierCurveTo(...points);
    else if (points.length === 4) c.quadraticCurveTo(...points);
    else c.lineTo(...points);
  }
}

function fill(c, color, start, ...curves) {
  trace(c, start, curves);
  c.fillStyle = color;
  c.fill();
}

function stroke(c, color, thickness, start, ...curves) {
  trace(c, start, curves);
  c.strokeStyle = color;
  c.lineWidth = thickness;
  c.stroke();
}

function oval(c, color, x, y, rx, ry = rx, rotation = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rotation, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
}

function place(c, x, y, angle, sx, sy, paint) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
  paint();
  c.restore();
}

function eye(c, x, y, opening, r = 5.2) {
  oval(c, dark, x, y, r, (r + 1.3) * (0.22 + 0.78 * opening));
  if (opening > 0.6) oval(c, "#fffefa", x - 1.45, y - 2, 1.5);
}

function cat(c, { t, ruby, width, count, glyph, unit, accent }) {
  const size = ruby ? 0.63 : 1;
  const peek = step(0, 0.27, t) - step(0.744, 0.989, t);
  const reach = step(0.3, 0.456, t) - step(0.568, 0.69, t);
  const tap = pulse(0.657, 0.754, t);
  const gaze = step(0.227, 0.375, t) - step(0.664, 0.786, t);
  const opening = 1 - pulse(0.245, 0.326, t) - pulse(0.692, 0.775, t);
  const offset = -5 * reach;
  const top = ruby ? -105 : -44;
  place(c, 0, top, 0, size, size, () => {
    c.save();
    c.beginPath();
    c.rect(-106, -126, 212, 126);
    c.clip();
    place(
      c,
      offset,
      89 * (1 - peek) - 4 * pulse(0.14, 0.35, t),
      -0.095 * reach,
      1,
      1,
      () => {
        fill(
          c,
          accent,
          [-53, -24],
          [-55, -41, -50, -51, -48, -56],
          [-55, -97, -53, -101, -20, -71],
          [-4, -75, 6, -74, 20, -70],
          [52, -101, 55, -97, 48, -55],
          [69, -7, 42, 9, 0, 10],
          [-26, 10, -49, 2, -53, -24],
        );
        for (const sign of [-1, 1]) {
          place(c, 0, 0, 0, sign, 1, () => {
            fill(c, "#e7715d", [29, -65], [48, -86, 46, -78], [44, -57]);
            fill(c, "#cf6438", [52, -42], [31, -39, 53, -33]);
            oval(c, "#ff9582", 34, -24, 8, 4);
            stroke(c, cream, 3.2, [42, -23], [55, -28, 68, -26]);
            stroke(c, cream, 3.2, [43, -17], [55, -18, 66, -12]);
          });
        }
        for (const x of [-12, 0, 12]) {
          fill(c, "#ce6438", [x - 4, -71], [x, x ? -52 : -43, x + 4, -71]);
        }
        for (const sign of [-1, 1]) {
          eye(c, 22 * sign + 3 * gaze, -36, opening, 6.3);
          oval(c, cream, sign * 8, -17, 13, 11);
        }
        fill(c, dark, [-6, -25], [-5, -28, 6, -28, 6, -25], [0, -18]);
        stroke(c, dark, 2.7, [-10, -15], [-5, -11, 0, -18], [6, -11, 10, -15]);
      },
    );
    c.restore();
    const paws = step(0.014, 0.108, t) - step(0.876, 0.968, t);
    for (const sign of [-1, 1]) {
      const lift = sign === 1 ? reach : 0;
      const wave = sin((t - 0.435) * PI * 14) * lift;
      place(
        c,
        sign * 34 + lift * 27 + 5 * wave,
        -5 - 36 * lift + 4 * tap,
        0.35 * wave - 0.25 * lift,
        paws,
        paws,
        () => {
          if (lift > 0)
            stroke(c, accent, 21, [-3, 2], [-6, 11 * lift, -12, 33 * lift]);
          oval(c, cream, 0, 0, 15 + lift, 10 + 7 * lift);
          if (lift > 0) {
            c.globalAlpha *= lift;
            oval(c, pink, 0, 4, 7, 5.5);
            for (const x of [-8, 0, 8]) oval(c, pink, x, x ? -5 : -8, 3);
          }
        },
      );
    }
  });
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * width;
    const press =
      pulse(0.066, 0.222, t) * near(abs(x) - 34 * size, 39) +
      (tap - 0.48 * reach) * near(x - 34 * size, 45);
    glyph(i, { y: 5 * unit * press, scaleY: 1 - 0.049 * press });
  }
}

animal(
  "cat",
  "#ffb156",
  2450,
  {
    es: ["gato", "gata", "gatos", "gatas", "gatito", "gatita", "gatitos"],
    ca: ["gat", "gata", "gats", "gatet", "gateta", "gatets"],
    en: ["cat", "cats", "kitten", "kittens", "kitty"],
    ja: [
      "猫",
      "ねこ",
      "子猫",
      "こねこ",
      "仔猫",
      "黒猫",
      "くろねこ",
      "にゃんこ",
    ],
  },
  cat,
);

function dog(c, { t, width, ruby, count, glyph, unit, visibility, accent }) {
  const phase = 3 * t;
  const spring = sin(PI * phase) ** 2;
  const size = ruby ? 0.6 - 0.043 * spring : 0.94;
  const stride = sin(2 * PI * phase);
  const travel = Math.max(0, width / 2 - 21);
  const x = travel * (2 * step(0, 1, t) - 1);
  const squash = (1 - spring) ** 3;
  const cocoa = "#ad5337";
  const fur = "#d97f3a";
  place(
    c,
    x,
    (ruby ? -103 : -42) - 15 * spring * size,
    -0.055 * stride,
    size,
    size * (1 - 0.11 * squash),
    () => {
      place(c, -38, -40, -0.45 + 0.4 * cos(4 * PI * phase), 1, 1, () => {
        fill(
          c,
          accent,
          [9, 5],
          [-16, 13, -44, -4, -35, -28],
          [-30, -38, -28, -7, 7, -12],
        );
        fill(
          c,
          cream,
          [-33, -7],
          [-40, -14, -39, -38, -33, -30],
          [-25, -17, -18, -17],
          [-29, -14, -33, -7],
        );
      });
      function legs(side, color) {
        for (const end of [-1, 1]) {
          const reach = 23 * end * stride * side;
          const ankle = -2 - (8 + 6 * side * end * stride) * spring;
          const hip = end * 28 - side * 5;
          stroke(
            c,
            color,
            16,
            [hip, -31],
            [hip + reach * 0.47, -14, hip + reach, ankle - 5],
          );
          oval(c, side > 0 ? cream : color, hip + reach + 3, ankle - 4, 11, 7);
        }
      }
      legs(-1, fur);
      oval(c, accent, -5, -35, 46, 24);
      fill(
        c,
        cream,
        [-38, -22],
        [-9, -24, 23, -21, 31, -44],
        [48, -14, -9, 0, -38, -22],
      );
      legs(1, accent);
      fill(
        c,
        "#4286e8",
        [16, -55],
        [-16, -72 + stride * 6],
        [-7, -56],
        [-17, -49],
        [16, -45],
      );
      fill(c, "#56c4ff", [14, -57], [20, -26, 43, -29], [46, -46]);
      place(c, 35, -56, 0.1 * stride - 0.095 * spring, 1, 1, () => {
        oval(c, accent, 0, 0, 32, 31);
        oval(c, cream, 23, 9, 24, 16, -0.15);
        const flap = 0.56 + 1.31 * spring - 0.43 * stride;
        place(c, -14, -22, flap, 1, 1, () => {
          fill(
            c,
            cocoa,
            [-10, 1],
            [-24, 31, -10, 54, 6, 43],
            [20, 32, 16, -11, -2, -6],
            [-9, -5, -10, 1],
          );
          stroke(c, fur, 4, [-10, 14], [-12, 27, -7, 33]);
        });
        eye(c, 10, -5, 1 - pulse(0.627, 0.693, t), 5.6);
        oval(c, dark, 41, 1, 8, 6.5, -0.23);
        oval(c, pink, 26, 25 + 4 * spring, 6, 9 + 3 * spring, -0.14);
        stroke(c, dark, 3.6, [11, 13], [16, 25, 34, 17]);
      });
    },
  );
  for (let i = 0; i < count; i++) {
    const d = ((i + 0.5) / count - 0.5) * width - x;
    const press = visibility * squash * near(d, 61);
    glyph(i, {
      y: 6.5 * unit * press,
      scaleY: 1 - 0.071 * press,
      rotate: (-0.044 * press * d) / 43,
    });
  }
}

animal(
  "dog",
  "#ffbe63",
  2350,
  {
    es: [
      "perro",
      "perra",
      "perros",
      "perrito",
      "perrita",
      "cachorro",
      "cachorros",
    ],
    ca: ["gos", "gossa", "gossos", "gosset", "gosseta", "cadell", "cadells"],
    en: ["dog", "dogs", "puppy", "puppies"],
    ja: ["犬", "いぬ", "子犬", "こいぬ", "仔犬", "わんこ"],
  },
  dog,
);

function bird(c, { t, width, ruby, unit, ink, accent, visibility }) {
  const landing = step(0, 0.316, t);
  const departure = step(0.682, 1, t);
  const flight = 1 - landing + departure;
  const size = ruby ? 0.62 - 0.114 * flight : 0.9;
  const squash = pulse(0.287, 0.392, t) + pulse(0.607, 0.716, t);
  const trill = pulse(0.39, 0.535, t) + pulse(0.512, 0.617, t);
  const wings =
    (1 - step(0.23, 0.38, t) + step(0.644, 0.735, t)) *
    (0.58 + 0.42 * cos(PI * 15 * t));
  const x = (landing + departure - 1) * Math.max(5, width / 2 - 27);
  const bounce = (5.6 * squash - 1.9 * pulse(0.38, 0.47, t)) * unit;
  ink({ y: bounce, rotate: -0.021 * trill, scaleY: 1 - 0.04 * squash });
  place(
    c,
    x,
    (ruby ? -105 : -44) + bounce / unit - (ruby ? 19 : 29) * flight * size,
    0.19 * (1 - landing - departure),
    size,
    size,
    () => {
      for (const sign of [-1, 1]) {
        const foot = 12 * sign;
        stroke(c, "#ffad47", 4.6, [foot, -22], [foot - 4, -2], [foot + 7, -2]);
      }
      place(c, 0, 7 * squash, -0.083 * trill, 1, 1, () => {
        fill(
          c,
          "#5975c5",
          [-25, -28],
          [-81, -44 - 9 * trill],
          [-65, -28],
          [-76, -21],
          [-29, -16],
        );
        fill(
          c,
          accent,
          [-56, -38],
          [-32, -40, -5, -56, 1, -71],
          [15, -99, 59, -82, 48, -51],
          [47, -13, 6, -4, -20, -19],
          [-35, -25, -45, -32, -56, -38],
        );
        fill(
          c,
          "#ff955b",
          [-14, -17],
          [14, -31, 6, -59, 47, -54],
          [53, -20, 16, -4, -14, -17],
        );
        fill(
          c,
          cream,
          [-7, -15],
          [16, -23, 18, -39, 43, -35],
          [39, -19, 18, -9, -7, -15],
        );
        place(c, -5, -43, 0.08 + 1.08 * wings, 1, 1, () => {
          fill(
            c,
            "#4758a9",
            [10, -1],
            [1, -23, -25, -7, -61, -13],
            [-59, -5, -51, -1],
            [-57, 3, -40, 7],
            [-41, 14, -24, 15],
            [-5, 17, 15, 11, 10, -1],
          );
          fill(
            c,
            "#8cd8ff",
            [2, -5],
            [-14, -9, -29, 1, -47, -6],
            [-31, 7, -11, 4, 2, -5],
          );
        });
        eye(c, 30, -65, 1 - pulse(0.534, 0.603, t), 5.6);
        fill(c, "#ffcb55", [45, -65], [68, -59 - 5 * trill], [46, -55]);
        fill(c, "#ff9538", [46, -56], [65, -59 + 10 * trill], [46, -49]);
        for (let i = 0; i < 2; i++) {
          const call = pulse(0.373 + 0.108 * i, 0.558 + 0.108 * i, t);
          if (call < 0.01) continue;
          c.save();
          c.globalAlpha *= call * visibility;
          const dx = call * 7 + i * 7;
          stroke(c, cream, 4.6, [68 + dx, -68], [74 + dx, -78, 68 + dx, -86]);
          stroke(c, cream, 4.6, [78 + dx, -58], [90 + dx, -62]);
          c.restore();
        }
      });
    },
  );
}

animal(
  "bird",
  "#67c9ff",
  2540,
  {
    es: [
      "pájaro",
      "pájaros",
      "pajarito",
      "pajaritos",
      "ave",
      "aves",
      "gorrión",
    ],
    ca: ["ocell", "ocells", "ocellet", "ocellets", "moixó", "pardal"],
    en: ["bird", "birds", "sparrow", "sparrows", "songbird", "songbirds"],
    ja: ["鳥", "とり", "小鳥", "ことり", "渡り鳥", "わたりどり"],
  },
  bird,
);

function butterfly(
  c,
  { t, width, ruby, count, glyph, unit, visibility, accent },
) {
  const opening = (1 + cos(8 * PI * (t - 0.48))) / 2;
  const angle = 0.32 * cos(3 * PI * t - 0.28);
  const size = (ruby ? 0.65 : 0.99) * (0.9 + 0.1 * pulse(0, 1, t));
  const x =
    (width * 0.4 - 8) * (2 * step(0.022, 0.941, t) - 1) + 7 * sin(4 * PI * t);
  const y =
    (ruby ? -132 : -96) - (6 * cos(5 * PI * t) + 4 * (1 - opening)) * size;
  place(c, x, y, angle, size, size, () => {
    for (const sign of [-1, 1]) {
      const spread = 0.46 + 0.54 * opening + 0.09 * sign * angle;
      place(c, 0, 0, 0, spread * sign, 1, () => {
        fill(
          c,
          "#833669",
          [3, 3],
          [19, -3, 60, -6, 58, 22],
          [56, 35, 51, 39, 44, 36],
          [39, 51, 25, 42],
          [12, 39, 8, 19, 3, 3],
        );
        fill(
          c,
          "#ff797a",
          [8, 5],
          [24, 0, 58, 4, 50, 22],
          [40, 42, 13, 33, 8, 5],
        );
        fill(c, "#ffce68", [9, 5], [35, 8, 34, 30, 22, 24], [14, 19, 9, 5]);
        oval(c, cream, 41, 20, 5.3);
        fill(
          c,
          "#833669",
          [4, 9],
          [3, -25, 37, -53, 68, -45],
          [84, -40, 54, 12, 28, 10],
          [13, 10, 4, 9],
        );
        fill(
          c,
          accent,
          [8, 4],
          [21, -26, 40, -42, 59, -38],
          [50, -21, 29, -1, 8, 4],
        );
        fill(
          c,
          "#ffbc60",
          [14, 5],
          [30, 0, 41, -24, 56, -20],
          [41, -2, 31, 7, 14, 5],
        );
        fill(
          c,
          "#ffdc8d",
          [14, -11],
          [21, -29, 35, -35, 41, -33],
          [37, -27, 26, -17, 14, -11],
        );
        oval(c, cream, 62, -31, 4.4);
        oval(c, cream, 54, -12, 3);
      });
      stroke(c, "#ffd4ae", 2.9, [0, -12], [5 * sign, -30, 15 * sign, -32]);
      oval(c, "#ffe49a", 15 * sign, -32, 3);
    }
    oval(c, "#612e51", 0, 4, 6, 24);
    oval(c, "#ffeca3", 0, -11, 5, 6);
    oval(c, "#ffc088", 0, 5, 2.5, 7);
  });
  for (let i = 0; i < count; i++) {
    const d = width * ((i + 0.5) / count - 0.5) - x;
    const lift = near(d, 52) * visibility;
    glyph(i, {
      y: -(2 + 3.6 * opening) * unit * lift,
      rotate: 0.057 * sin(5 * PI * t) * lift,
      shadow: `0 0 ${unit * 32}px rgba(251,108,137,${0.57 * lift})`,
    });
  }
}

animal(
  "butterfly",
  "#ff829f",
  2470,
  {
    es: ["mariposa", "mariposas", "mariposita", "maripositas"],
    ca: ["papallona", "papallones", "papalloneta"],
    en: ["butterfly", "butterflies", "monarch butterfly"],
    ja: [
      "蝶",
      "蝶々",
      "ちょうちょう",
      "ちょうちょ",
      "アゲハ蝶",
      "あげはちょう",
    ],
  },
  butterfly,
);

function whale(c, { t, ruby, width, unit, count, glyph, visibility, accent }) {
  const size = Math.min(1.08, (width + 76) / 206);
  const rise = step(0.028, 0.319, t) - step(0.697, 0.968, t);
  const jet = step(0.244, 0.432, t) - step(0.518, 0.754, t);
  const wave = sin(2 * PI * t - 1.36);
  const roll = -0.11 * cos(PI * 2 * t) + 0.032 * jet;
  const x = -13 * sin(PI * (t - 0.5));
  const y = 122 - 15 * rise + 4 * jet - (ruby ? 3 : 0);
  const blowhole = x - 39 * size;
  const spout = y - 25 * size - 39 * size * roll;
  const lift = Math.max(0, spout - (ruby ? 51 : 55)) * jet;
  if (jet > 0) {
    place(c, blowhole, spout + 3, 0, size, 1, () => {
      c.globalAlpha *= step(0, 0.27, jet);
      fill(
        c,
        "#a1ecff",
        [-6, 0],
        [-3, -lift * 0.77, -11, -lift * 0.87, -25, -lift],
        [-12, -lift - 4, -3, -lift + 4, 0, -lift * 0.72],
        [8, -lift, 21, -lift - 8, 34, -lift + 3],
        [10, -lift, 4, -lift * 0.76, 6, 0],
      );
      for (const sign of [-1, 1]) {
        const spray = step(0.309, 0.664, t - 0.013 * sign);
        const dx = (19 + 25 * spray) * sign;
        const dy = -lift - 6 * sin(PI * spray) + 15 * spray ** 2;
        c.save();
        c.globalAlpha *= 1 - step(0.52, 0.95, spray);
        oval(c, "#dcffff", dx, dy, 3.7, 6, sign * 0.69);
        oval(c, "#83dfff", dx + sign * 8, dy + 12, 3.4);
        c.restore();
      }
    });
  }
  place(c, x, y, roll, size, size, () => {
    const tail = 0.23 * sin(PI * 4 * t + 0.7);
    place(c, 60, -5, tail, 1, 1, () => {
      fill(
        c,
        accent,
        [-22, 8],
        [2, 2, 9, -12, 10, -21],
        [-4, -22, -16, -36, -12, -45],
        [4, -44, 15, -42, 20, -31],
        [25, -44, 42, -44, 49, -42],
        [46, -30, 34, -23, 23, -22],
        [22, 4, 4, 20, -26, 26],
      );
      fill(
        c,
        "#b5b9ff",
        [18, -25],
        [7, -39, -1, -42, -12, -45],
        [14, -46, 18, -25],
      );
    });
    fill(
      c,
      accent,
      [-95, -2],
      [-94, -29, -51, -36, -8, -27],
      [38, -18, 54, -5, 70, -24],
      [68, 14, 17, 40, -44, 35],
      [-73, 33, -98, 24, -95, -2],
    );
    fill(
      c,
      "#c5e9ff",
      [-95, 4],
      [-69, 20, -13, 28, 41, 14],
      [2, 43, -89, 45, -95, 4],
    );
    stroke(c, "#cadcff", 4, [-75, -19], [-64, -25, -54, -24]);
    eye(c, -56, -2, 1 - pulse(0.65, 0.761, t), 5.4);
    oval(c, "#ef91b2", -42, 8, 8, 3.7, -0.1);
    stroke(c, "#253965", 3, [-88, 9], [-77, 14, -72, 8]);
    place(c, -17, 5, -0.41 * wave, 1, 1, () => {
      fill(
        c,
        "#4354a1",
        [-6, 1],
        [4, 20, 29, 31, 36, 23],
        [38, 19, 15, -5, -6, 1],
      );
      stroke(c, "#91b5ff", 3, [2, 2], [17, 7, 26, 19]);
    });
  });
  for (let i = 0; i < count; i++) {
    const d = width * ((i + 0.5) / count - 0.5) - blowhole;
    const push = near(d, 61) * jet;
    glyph(i, {
      y: (-7.7 * push + 1.6 * visibility * cos(0.023 * d - 2 * PI * t)) * unit,
      rotate: (0.053 * push * d) / 38,
    });
  }
}

animal(
  "whale",
  "#849eff",
  2590,
  {
    es: ["ballena", "ballenas", "ballenato"],
    ca: ["balena", "balenes", "rorqual"],
    en: ["whale", "whales", "blue whale"],
    ja: ["鯨", "くじら", "白鯨", "はくげい"],
  },
  whale,
);

function rabbit(c, { t, width, unit, count, glyph, visibility, accent }) {
  const size = Math.min(1.02, (width + 96) / 182);
  const hop = pulse(0.038, 0.31, t) + 0.8 * pulse(0.694, 0.944, t);
  const chew =
    pulse(0.316, 0.461, t) + pulse(0.465, 0.602, t) + pulse(0.62, 0.75, t);
  const nibble =
    step(0.33, 0.45, t) + step(0.498, 0.575, t) + step(0.65, 0.728, t);
  const flick = pulse(0.248, 0.556, t);
  const opening = 1 - pulse(0.364, 0.435, t) - pulse(0.646, 0.721, t);
  const carrot = step(0.027, 0.266, t) - step(0.768, 0.952, t);
  place(c, 7, 117 - 8 * hop, 0.084 * flick, size, size, () => {
    for (const sign of [-1, 1]) {
      const angle =
        sign * (0.14 + 0.55 * hop + 0.09 * chew) +
        (sign > 0 ? 0.96 * flick : -0.26 * pulse(0.515, 0.737, t));
      place(c, sign * 16, -14, angle, 1, 1, () => {
        fill(
          c,
          accent,
          [-10, 7],
          [-23, -21, -8, -78, 8, -53],
          [20, -36, 11, -4, 7, 5],
        );
        oval(c, "#ffa39e", 0, -31, 6.6, 21, 0.03);
      });
    }
    oval(c, accent, 0, 0, 45, 34 + chew * 2);
    for (const sign of [-1, 1]) {
      eye(c, 21 * sign, -4, opening, 5.2);
      oval(c, "#ffa4a5", 31 * sign, 6, 7, 4);
    }
    fill(c, "#c96064", [-5, 0], [0, -3, 5, 0], [0, 6]);
    stroke(
      c,
      dark,
      2.8,
      [-9, 7],
      [-6, 13 + chew * 3, 0, 6],
      [6, 13 + chew * 3, 9, 7],
    );
    place(
      c,
      1,
      13 + 3 * chew + 9 * (1 - carrot),
      -0.16 + 0.054 * chew,
      carrot,
      carrot,
      () => {
        place(c, 0, 0, 0, 1 - 0.151 * nibble, 1, () => {
          fill(
            c,
            "#98d874",
            [-48, 1],
            [-74, -25, -84, -17, -70, -4],
            [-97, -9, -93, 11, -71, 6],
            [-89, 30, -60, 22, -48, 1],
          );
          fill(
            c,
            "#ff8b38",
            [5, 1],
            [-58, -23, -71, -14, -58, 11],
            [-53, 20, -16, 10, 5, 1],
          );
          stroke(c, "#ffbc50", 4.4, [-45, -11], [-42, -3]);
          stroke(c, "#d65729", 3.4, [-28, 9], [-29, 2]);
        });
        oval(c, "#ffd4d1", -34 + 4 * nibble, 8, 11, 9);
        oval(c, accent, -34 + 4 * nibble, 6, 11, 8);
        oval(c, "#ffd4d1", 10, 11, 11, 9);
        oval(c, accent, 10, 9, 11, 8);
      },
    );
  });
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * width;
    const twitch = (x > 0 ? flick : chew) * near(abs(x) - 21, 43);
    glyph(i, {
      y: -unit * (4 * hop * near(x, 60) + 3 * twitch),
      rotate: 0.034 * (x > 0 ? 1 : -1) * twitch * visibility,
    });
  }
}

animal(
  "rabbit",
  "#fff1e5",
  2530,
  {
    es: ["conejo", "conejos", "conejito", "conejita", "conejitos"],
    ca: ["conill", "conills", "conillet", "conillets"],
    en: ["rabbit", "rabbits", "bunny", "bunnies"],
    ja: ["兎", "うさぎ", "白兎", "白うさぎ", "しろうさぎ"],
  },
  rabbit,
);

function fish(c, { t, width, count, glyph, unit, visibility, accent }) {
  const size = Math.min(1.09, (width + 103) / 186);
  const x = Math.max(0, width * 0.5 - 43) * (2 * step(0, 1, t) - 1);
  const y = 101 + 3 * sin(2 * PI * t);
  const phase = 4.6 * PI * t;
  const bend = (u) => (5 + 0.00058 * (70 - u) ** 2) * sin(phase + u * 0.029);
  const p = (u, v) => [u, v + bend(u)];
  const cubic = (a, b, d, e, f, g) => [...p(a, b), ...p(d, e), ...p(f, g)];
  place(c, x, y, -0.058 * cos(2 * PI * t), size, size, () => {
    for (const sign of [-1, 1]) {
      const fan = sign * (39 + 4 * sin(phase + sign));
      fill(
        c,
        "#ffd49d",
        p(32, 12 * sign),
        cubic(30, 31 * sign, 4, fan, -6, fan),
        cubic(-8, fan, -4, 19 * sign, 10, 11 * sign),
      );
      stroke(c, "#ff925b", 3.1, p(20, 19 * sign), p(4, fan * 0.83));
      fill(
        c,
        "#ffad6b",
        p(-26, 8 * sign),
        cubic(-39, 14 * sign, -48, 23 * sign, -49, 19 * sign),
        cubic(-52, 11 * sign, -44, 6 * sign, -36, 3 * sign),
      );
    }
    fill(
      c,
      "#fff2d7",
      p(-44, 1),
      cubic(-59, -7, -73, -17, -94, -22),
      cubic(-92, -8, -85, -4, -76, 0),
      cubic(-84, 9, -89, 15, -88, 20),
      cubic(-77, 19, -59, 6, -44, 1),
    );
    fill(
      c,
      accent,
      p(-50, 1),
      cubic(-61, -4, -69, -10, -81, -12),
      cubic(-72, -6, -70, 2, -77, 11),
      cubic(-62, 7, -57, 4, -50, 1),
    );
    fill(
      c,
      cream,
      p(74, 0),
      cubic(73, -23, 35, -30, 4, -24),
      cubic(-23, -20, -34, -7, -60, -4),
      cubic(-63, -1, -63, 2, -60, 4),
      cubic(-30, 7, -25, 24, 9, 25),
      cubic(48, 30, 73, 18, 74, 0),
    );
    fill(
      c,
      accent,
      p(57, -15),
      cubic(31, -24, 22, -10, 29, 6),
      cubic(35, 21, 51, 14, 57, 8),
      cubic(64, 3, 66, -11, 57, -15),
    );
    fill(
      c,
      accent,
      p(2, -24),
      cubic(18, -23, 26, -15, 12, -9),
      cubic(1, -4, 20, 10, -1, 15),
      cubic(-20, 22, -33, -3, -25, -13),
      cubic(-18, -18, -7, -23, 2, -24),
    );
    oval(c, accent, ...p(-41, 0), 9, 5, -0.16);
    oval(c, "#303145", ...p(-16, -10), 6, 4.1);
    oval(c, "#303145", ...p(18, 13), 7.6, 5.1, -0.43);
    stroke(c, "#ffd693", 3.7, p(14, -1), cubic(8, 4, -12, 5, -28, 0));
    for (const sign of [-1, 1]) {
      oval(c, dark, ...p(57, 16 * sign), 4.6, 3.9);
      stroke(
        c,
        "#ffc484",
        2.5,
        p(70, 5 * sign),
        cubic(80, 8 * sign, 85, 16 * sign, 75, 20 * sign),
      );
    }
    for (const sign of [-1, 1]) {
      c.save();
      c.globalAlpha *= 0.39 + 0.19 * cos(phase);
      stroke(
        c,
        "#8edfff",
        2.8,
        p(46, 28 * sign),
        cubic(33, 39 * sign, 24, 42 * sign, 8, 44 * sign),
      );
      c.restore();
    }
  });
  for (let i = 0; i < count; i++) {
    const d = width * ((i + 0.5) / count - 0.5) - x;
    const roll = phase + d * 0.029;
    const strength = near(d, 93) * visibility;
    glyph(i, {
      y: 4.6 * unit * sin(roll) * strength,
      rotate: 0.06 * cos(roll) * strength,
    });
  }
}

animal(
  "fish",
  "#ff643b",
  2520,
  {
    es: ["pez", "peces", "pececito", "pececitos", "carpa koi", "koi"],
    ca: ["peix", "peixos", "peixet", "peixets", "carpa koi", "koi"],
    en: ["fish", "koi", "carp", "goldfish"],
    ja: ["魚", "さかな", "鯉", "錦鯉", "にしきごい", "金魚", "きんぎょ"],
  },
  fish,
);

function firefly(
  c,
  { t, width, ruby, unit, glyph, count, visibility, accent },
) {
  const size = ruby ? 0.69 : 1;
  const track = (q) => [
    (width * 0.47 - 11) * (2 * step(0, 1, q) - 1) + 21 * size * sin(4 * PI * q),
    (ruby ? -138 : -99) + 11 * size * cos(4 * PI * q),
  ];
  const [x, y] = track(t);
  const glow = 0.44 + 0.56 * cos(2.5 * PI * (t - 0.48)) ** 2;
  const beat = 0.5 + 0.5 * cos(15 * PI * (t - 0.48));
  const tilt = -0.19 + 0.22 * sin(4 * PI * t);
  const bulbX = x - (14 * cos(tilt) + 9 * sin(tilt)) * size;
  const bulbY = y + (9 * cos(tilt) - 14 * sin(tilt)) * size;

  for (let i = 0; i < 14; i++) {
    const q = t - 0.275 + 0.018 * i;
    if (q < 0) continue;
    const [tx, ty] = track(q);
    const a = -0.19 + 0.22 * sin(4 * PI * q);
    const strength = (i + 1) / 14;
    c.save();
    c.globalAlpha *= (0.22 + 0.5 * strength) * glow;
    oval(
      c,
      accent,
      tx - (14 * cos(a) + 9 * sin(a)) * size,
      ty + (9 * cos(a) - 14 * sin(a)) * size,
      size * (1.8 + 3.3 * strength),
    );
    c.restore();
  }
  c.save();
  const halo = c.globalAlpha * glow;
  for (let i = 0; i < 9; i++) {
    c.globalAlpha = halo * (0.018 + 0.017 * i);
    oval(
      c,
      i < 6 ? "#b8f146" : "#fff970",
      bulbX,
      bulbY,
      (69 - i * 6) * size * (0.8 + 0.2 * glow),
    );
  }
  c.restore();
  place(c, x, y, tilt, size, size, () => {
    place(c, 5, -7, -0.42 + beat * 0.72, 1, 1, () => {
      fill(
        c,
        "#60bbb0",
        [0, 3],
        [-18, -31, -3, -49, 9, -37],
        [23, -20, 13, -11, 0, 3],
      );
    });
    oval(c, "#274553", 0, 2, 27, 16, -0.47);
    oval(c, "#b7f161", -15, 10, 24, 19, -0.38);
    oval(c, accent, -17, 10, 15 + 5 * glow, 13 + 4 * glow, -0.39);
    oval(c, "#fffed0", -19, 9, 6 + 4 * glow, 5 + 4 * glow, -0.32);
    stroke(c, "#a7d88c", 4, [-1, -12], [12, -6, 10, 8]);
    place(c, 1, -9, -0.24 + beat * 0.67, 1, 1, () => {
      fill(
        c,
        "#a2f1df",
        [2, 5],
        [-25, 7, -53, -8, -47, -24],
        [-39, -39, -5, -19, 2, 5],
      );
      stroke(c, "#e8fff1", 3, [-35, -21], [-20, -15, -9, -5]);
    });
    stroke(c, "#f7df81", 3, [21, -13], [21, -29, 29, -32]);
    stroke(c, "#f7df81", 3, [26, -11], [33, -26, 42, -22]);
    oval(c, "#ffe785", 29, -32, 3.3);
    oval(c, "#ffe785", 42, -22, 3.3);
    oval(c, "#ffac5d", 21, -6, 15, 15);
    eye(c, 27, -7, 1 - pulse(0.571, 0.648, t), 4.2);
  });
  for (let i = 0; i < count; i++) {
    const d = width * ((i + 0.5) / count - 0.5) - bulbX;
    const light = visibility * glow * near(d, 62);
    glyph(i, {
      y: -unit * light * 5,
      scale: 1 + light * 0.052,
      shadow: `0 0 ${unit * 46}px rgba(218,255,74,${0.91 * light})`,
    });
  }
}

animal(
  "firefly",
  "#f6fa70",
  2570,
  {
    es: ["luciérnaga", "luciérnagas", "cocuyo"],
    ca: ["cuca de llum", "cuques de llum", "lluerna", "lluernes"],
    en: ["firefly", "fireflies", "lightning bug", "lightning bugs"],
    ja: ["蛍", "ほたる", "蛍火", "ほたるび", "蛍の光", "ほたるのひかり"],
  },
  firefly,
);

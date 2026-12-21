const { sin, cos, PI } = Math;
const turn = 2 * PI,
  sides = [-1, 1];
const white = "#fff8e5",
  gold = "#ffd15d",
  orange = "#fa8a36",
  coral = "#ff5867",
  rose = "#ff9fa8";
const sky = "#9deaff",
  blue = "#4576bf",
  mint = "#60e7c0",
  dark = "#20233e",
  plum = "#693753";
const skin = "#ffc58e",
  steel = "#9daac7",
  silver = "#dbedff",
  lilac = "#b99beb";
function ease(a, b, t) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, m, r) => 1 - ease(0, r, Math.abs(t - m));
function layer(c, x, y, a, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  draw();
  c.restore();
}
function mirror(c, draw) {
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    draw(s);
    c.restore();
  }
}
function path(c, fill, stroke, w, start, ...parts) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of parts) {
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
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }
}
const shape = (c, col, ...pts) => path(c, col, null, 0, ...pts);
const line = (c, col, w, ...pts) => path(c, null, col, w, ...pts);
function oval(c, col, x, y, w, h = w, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, turn);
  c.fillStyle = col;
  c.fill();
}
function ring(c, col, width, x, y, w, h = w) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, turn);
  c.lineWidth = width;
  c.strokeStyle = col;
  c.stroke();
}
function box(c, col, x, y, w, h, r = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
}
function glint(c, x, y, r, col = white) {
  shape(
    c,
    col,
    [x, y - r],
    [x + r * 0.13, y - r * 0.14, x + r * 0.81, y],
    [x + r * 0.13, y + r * 0.14, x, y + r],
    [x - r * 0.13, y + r * 0.14, x - r * 0.81, y],
    [x - r * 0.13, y - r * 0.14, x, y - r],
  );
}
function rays(c, x, y, inner, len, n, col, angle = 0) {
  for (let i = 0; i < n; i++)
    layer(c, x, y, angle + (turn * i) / n, () =>
      line(c, col, 2.8, [inner, 0], [inner + len, 0]),
    );
}
function cloud(c, x, y, s) {
  layer(c, x, y, 0, () => {
    c.scale(s, s);
    shape(
      c,
      "#a5c8ef",
      [-25, 6],
      [-30, 0, -24, -6, -15, -5],
      [-10, -16, 4, -16, 9, -6],
      [20, -9, 30, -1, 24, 6],
    );
    shape(
      c,
      white,
      [-24, 0],
      [-23, -6, -19, -6, -14, -5],
      [-8, -17, 4, -15, 8, -5],
      [12, -7, 19, -5, 20, 0],
    );
  });
}
function flame(c, x, y, s, t) {
  layer(c, x, y, 0, () => {
    c.scale(s, s);
    shape(
      c,
      orange,
      [0, 0],
      [-16, -3, -3, -14, -6 + 4 * sin(20 * t), -23],
      [0, -21, 4, -12, 5, -9],
      [8, -12, 8, -16],
      [14, -7, 9, 0, 0, 0],
    );
    shape(c, gold, [0, 0], [-8, -1, 0, -9, 0, -14], [2, -8, 10, -2, 0, 0]);
  });
}
function wings(c, t, spread) {
  mirror(c, () =>
    layer(c, 8, 3, 0.28 * sin(t * turn * 2) - spread, () => {
      shape(
        c,
        sky,
        [0, 0],
        [12, -16, 25, -5, 39, -14],
        [38, 0, 31, 3, 26, 4],
        [30, 11, 17, 12, 12, 11],
        [9, 17, 0, 12, 0, 0],
      );
      shape(
        c,
        white,
        [0, 1],
        [12, -16, 25, -5, 39, -14],
        [36, -4, 25, 1, 15, 1],
        [25, 3, 11, 9, 0, 1],
      );
    }),
  );
}
function halo(c, x, y, r) {
  ring(c, gold, 3.4, x, y, r, r * 0.24);
  line(
    c,
    white,
    1.7,
    [x - r * 0.75, y - 1.6],
    [x - r * 0.52, y - 3, x - 2, y - 3],
  );
}
function crown(c, x, y, s, col = gold) {
  layer(c, x, y, 0, () => {
    c.scale(s, s);
    shape(
      c,
      col,
      [-16, 4],
      [-20, -10],
      [-8, -4],
      [0, -15],
      [8, -4],
      [20, -10],
      [16, 4],
    );
    box(c, orange, -16, 2, 32, 5);
    for (let i = -1; i <= 1; i++) oval(c, white, i * 19, i ? -10 : -15, 2.6);
    oval(c, coral, 0, 0, 3);
  });
}
function eyes(c, t, gap, y) {
  for (const s of sides)
    oval(c, dark, gap * s, y, 2.1, 3.1 - 2.7 * beat(t, 0.66, 0.056));
}

export default [
  {
    id: "angel",
    color: "#ffe391",
    duration: 2340,
    words: {
      es: ["ángel", "ángeles", "angelito", "ángel de la guarda", "angelitos"],
      ca: ["àngel", "àngels", "angelet", "àngel de la guarda", "angelets"],
      en: ["angel", "angels", "angelic", "guardian angel"],
      ja: [
        "天使",
        "てんし",
        "大天使",
        "だいてんし",
        "エンジェル",
        "守護天使",
        "しゅごてんし",
      ],
    },
    scenes: [
      function cherub({ c, t }) {
        layer(c, 0, 4 + 2 * sin(turn * t), 0.05 * cos(turn * t), () => {
          wings(c, t, 0.04);
          oval(c, gold, 0, -3, 17, 15);
          oval(c, skin, 0, 1, 15, 13);
          for (let i = -1; i <= 1; i++) oval(c, gold, i * 10, -10, 7);
          eyes(c, t, 6, 0);
          line(c, plum, 2, [-3, 6], [0, 9, 3, 6]);
          for (const s of sides) oval(c, rose, 10 * s, 4, 3, 1.7);
          halo(c, 0, -23 + 1.8 * cos(12 * t), 15);
        });
      },
      function feather({ c, t }) {
        const sway = sin(9 * t),
          fall = ease(0.03, 0.86, t);
        layer(c, 11 * sway, -5 + 12 * fall, -0.03 + 0.25 * sway, () => {
          path(
            c,
            sky,
            "#64accf",
            1.6,
            [-26, 13],
            [-28, -3, -14, -11, -5, -12],
            [-9, -7],
            [-1, -14, 4, -15, 10, -15],
            [8, -12],
            [13, -15, 19, -17, 29, -16],
            [18, -5, 13, -3, 6, -2],
            [12, -2],
            [4, 6, -6, 7],
            [-3, 9],
            [-17, 16, -26, 13],
          );
          shape(
            c,
            white,
            [-26, 13],
            [-25, -1, -15, -8, -7, -10],
            [-11, -4],
            [-3, -11, 4, -13, 7, -14],
            [5, -10],
            [10, -14, 17, -15, 28, -16],
            [3, -6, -9, 3, -26, 13],
          );
          for (let j = 0; j < 3; j++) {
            const x = -18 + 8 * j,
              y = 7 - 4 * j;
            line(c, "#48b8ce", 1.7, [x, y], [x + 5, y + 1], [x + 10, y - 1]);
          }
          line(c, "#f4ac57", 3.6, [-33, 18], [-16, 5, 4, -7, 23, -14]);
          line(c, white, 1.5, [-33, 17], [-16, 4, 4, -8, 23, -14]);
        });
        halo(c, -10 + 4 * sway, -20 + 2 * sway, 12);
        glint(c, 33, -9, 7 * beat(t, 0.47, 0.19));
      },
      function harp({ c, t }) {
        const pluck = ease(0.1, 0.83, t);
        const beatWing = sin(turn * 2 * t);
        layer(c, -17, 4 + 2 * beatWing, -0.12, () => {
          shape(
            c,
            sky,
            [-4, 8],
            [-35, 13, -34, 1, -39, -17 + 5 * beatWing],
            [-17, -8, -12, -19, -4, 8],
          );
          shape(
            c,
            white,
            [-8, 7],
            [-34, 2, -25, -2, -39, -17 + 5 * beatWing],
            [-17, -8, -13, -18, -8, 7],
          );
          shape(c, white, [-7, 2], [8, 2], [16, 19], [-15, 19]);
          oval(c, "#af7246", 0, -3, 15);
          oval(c, skin, 2, -2, 12);
          for (const s of sides) {
            line(c, dark, 2, [s * 5 + 1, -3], [s * 5 + 3, 0, s * 5 + 5, -3]);
            oval(c, rose, s * 8 + 3, 1, 2, 1.5);
          }
          oval(c, plum, 3, 4, 2.3, 2.2 + 0.9 * beatWing);
          halo(c, 0, -23, 13);
        });
        layer(c, 18, 2, 0.064 * sin(turn * t), () => {
          const strings = [
            [-14, -21, -7],
            [-8, -20, 5],
            [-2, -17, 17],
            [4, -15, 20],
            [10, -14, 20],
            [16, -16, 20],
          ];
          for (let i = 0; i < strings.length; i++) {
            const [x, top, bottom] = strings[i],
              strum = beat(pluck, (i + 0.5) / 6, 0.16);
            const y = (top + bottom) / 2,
              bend = 4.7 * strum * sin(44 * t + i);
            line(
              c,
              strum > 0.3 ? white : sky,
              2.2,
              [x, top],
              [x + bend, y, x, bottom],
            );
            if (strum) glint(c, x + 0.5 * bend, y, 5.7 * strum);
          }
          line(
            c,
            gold,
            6,
            [-22, -20],
            [-4, -25, 4, -5, 21, -19],
            [22, 20],
            [-2, 20],
            [-22, -20],
          );
          line(c, orange, 8, [-20, -15], [-3, 20], [17, 20]);
          line(c, "#ffe695", 2, [-18, -14], [-3, 17], [15, 17]);
          oval(c, white, 21, -21, 4);
        });
        line(c, "#bddcf4", 8, [-24, 14], [-16, 21, 0, 6, 8 + 20 * pluck, 5]);
        line(c, white, 6, [-24, 14], [-16, 21, 0, 6, 8 + 20 * pluck, 5]);
        oval(c, skin, 8 + 20 * pluck, 5, 4.5);
        for (let i = 0; i < 2; i++) {
          const u = ease(0.12 + 0.25 * i, 0.71 + 0.27 * i, t);
          if (!u || u === 1) continue;
          layer(c, 43 + 11 * u, 14 - 24 * u, 0.17 * sin(t * 12), () => {
            const k = sin(PI * u);
            c.scale(k, k);
            line(c, gold, 2.6, [0, 2], [0, -8], [5, -5]);
            oval(c, gold, -2.5, 3, 4.3, 3, -0.47);
          });
        }
      },
    ],
  },
  {
    id: "heaven",
    color: "#a3dfff",
    duration: 2520,
    words: {
      es: ["paraíso", "cielo eterno", "reino de los cielos", "edén"],
      ca: ["paradís", "cel etern", "regne dels cels", "edèn"],
      en: ["heaven", "paradise", "heavenly", "eden"],
      ja: ["天国", "てんごく", "楽園", "らくえん", "極楽", "ごくらく"],
    },
    scenes: [
      function ascent({ c, t }) {
        const p = ease(0.03, 0.81, t),
          sunrise = ease(0.24, 0.84, t);
        oval(c, "#ff9a58", 0, -8 - 8 * sunrise, 12.2);
        oval(c, gold, 0, -8 - 9 * sunrise, 10.8);
        for (let i = 0; i < 6; i++) {
          const w = 32 - i * 4,
            lift = ease(i * 0.055, 0.22 + i * 0.055, t);
          const y = 19 - i * 7 + (1 - lift) * 3;
          if (lift > 0) {
            c.save();
            c.globalAlpha *= lift;
            box(c, "#699cdf", -w, y, w * 2, 8);
            box(c, p * 6 >= i ? white : sky, -w, y, w * 2, 4);
            c.restore();
          }
        }
        for (const s of sides) cloud(c, s * (24 + 10 * p), 15 + s * 3, 0.82);
        glint(
          c,
          9 * sin(3 * PI * p) * (1 - p),
          15 - 34 * p,
          4 + 3 * sin(PI * p),
          white,
        );
        for (const s of sides)
          line(
            c,
            "#ffd877",
            2.8,
            [s * 14, -17],
            [s * (14 + 8 * sunrise), -17 - 5 * sunrise],
          );
      },
      function gates({ c, t }) {
        const wide = ease(0.15, 0.63, t);
        rays(c, 0, -3, 7, 7, 10, white, 0.8 * t);
        oval(c, gold, 0, -3, 7);
        mirror(c, () => {
          box(c, silver, 25, -16, 9, 36);
          oval(c, gold, 29.5, -19, 6);
          layer(c, 25, 0, 0, () => {
            c.scale(1 - 0.85 * wide, 1);
            for (let i = 1; i <= 4; i++)
              line(c, gold, 3, [-6 * i, 17], [-6 * i, -11 - i * 2]);
            line(c, orange, 4, [0, 10], [-24, 10]);
            line(c, gold, 4, [0, -10], [-13, -12, -13, -20, -24, -20]);
          });
          cloud(c, 28 + 3 * wide, 21, 0.81);
        });
      },
      function paradise({ c, t }) {
        const reveal = ease(0.03, 0.49, t),
          sway = sin(turn * t);
        layer(c, 0, 8, 0, () => {
          c.scale(1, 0.42 + 0.58 * reveal);
          for (const [r, color] of [
            [34, coral],
            [29, gold],
            [24, mint],
            [19, lilac],
          ]) {
            line(c, color, 5.3, [-r, 0], [-r, -1.32 * r, r, -1.32 * r, r, 0]);
          }
        });
        cloud(c, -23 - 4 * reveal, 16 + 2 * sway, 1);
        cloud(c, 23 + 4 * reveal, 16 - 2 * sway, 1);
        cloud(c, 0, 22, 1);
        layer(c, 0, 8 - 4 * reveal, 0.12 * sway, () => {
          line(c, "#489777", 3, [0, -7], [0, 10]);
          for (const s of sides) oval(c, mint, s * 6, 6, 7, 3, -0.56 * s);
          const k = 0.48 + 0.52 * reveal;
          for (let i = 0; i < 5; i++)
            oval(
              c,
              rose,
              6 * k * cos((i * turn) / 5),
              -5 + 6 * k * sin((i * turn) / 5),
              4.8 * k,
            );
          oval(c, gold, 0, -5, 4 * k);
        });
        glint(c, -28, -12, 2 + 5 * beat(t, 0.36, 0.2));
        glint(c, 29, -14, 2 + 5 * beat(t, 0.69, 0.24));
      },
    ],
  },
  {
    id: "god",
    color: "#ffe17b",
    duration: 2490,
    words: {
      es: ["dios", "dioses", "diosa", "diosas", "divinidad"],
      ca: ["déu", "déu meu", "déus", "deessa", "deesses", "divinitat"],
      en: ["god", "gods", "goddess", "goddesses", "deity"],
      ja: ["神", "神様", "かみさま", "女神", "めがみ", "神々", "かみがみ"],
    },
    scenes: [
      function providence({ c, t, ink }) {
        const rise = ease(0.02, 0.43, t) - ease(0.77, 0.98, t),
          offer = sin(turn * t);
        ink({ y: -0.042 * rise, scale: 1 + 0.035 * rise });
        const y = 1 - 5 * rise + 0.65 * offer;
        oval(c, "#ec8c3d", 0, -6, 23, 22);
        ring(c, gold, 2.8, 0, -6, 22, 21);
        for (const s of sides)
          for (let i = 0; i < 4; i++) {
            const a = 0.16 + 0.34 * i,
              len = 28 + 4 * rise + 2 * sin(12 * t + i);
            line(
              c,
              gold,
              3,
              [s * 24 * cos(a), -6 - 21 * sin(a)],
              [s * len * cos(a), -6 - (len - 10) * sin(a)],
            );
          }
        shape(
          c,
          "#674080",
          [-39, 21],
          [-14, 14, -27, -23, 0, -23],
          [25, -23, 17, 9, 39, 21],
          [24, 25, -20, 25, -39, 21],
        );
        oval(c, skin, 0, -6, 14, 13);
        for (const s of sides) {
          shape(
            c,
            "#674080",
            [s * 15, 0],
            [s * 19, -16, s * 10, -23, 0, -20],
            [0, -10, s * 14, -12, s * 15, 0],
          );
          line(c, dark, 2.2, [s * 3, -7], [s * 6, -4, s * 10, -7]);
          oval(c, gold, s * 14, -1, 2, 4);
          shape(
            c,
            white,
            [s * 3, 4],
            [s * 21, 6, s * 24, 9, s * 35, 21],
            [s * 20, 26, s * 4, 27, s * 1, 20],
          );
          line(c, sky, 3, [s * 27, 19], [s * 12, 9]);
        }
        oval(c, gold, 0, -15, 4);
        oval(c, white, 0, -16, 2);
        line(c, plum, 1.9, [-3, -1], [0, 1, 3, -1]);
        layer(c, 0, 16 + y, offer * 0.24, () => {
          oval(c, blue, 0, 0, 13);
          ring(c, sky, 2, 0, 0, 13);
          shape(
            c,
            mint,
            [-11, -3],
            [-8, -10, -3, -12, 2, -11],
            [-1, -5],
            [-7, -3],
            [-5, 1],
            [-9, 1],
          );
          shape(
            c,
            mint,
            [3, -6],
            [9, -7],
            [12, -1],
            [7, 1],
            [4, 8],
            [1, 8],
            [-2, 1],
          );
          line(c, white, 1.9, [-10, -5], [-8, -9, -6, -9]);
        });
        for (const s of sides) {
          line(c, "#aa5f61", 7, [s * 24, 17], [s * 17, 26 + y, s * 8, 26 + y]);
          line(c, skin, 6, [s * 24, 15], [s * 17, 25 + y, s * 8, 25 + y]);
          oval(c, gold, s * 19, 20 + y * 0.5, 2, 4, 0.57 * s);
          glint(c, s * 32, 3, 7 * beat(t, 0.44 + s * 0.13, 0.2));
        }
      },
      function cloudsPart({ c, t }) {
        const reveal = ease(0.07, 0.46, t);
        rays(c, 0, -3, 20, 5, 16, gold, t);
        oval(c, "#a6bcda", 0, -1, 20, 22);
        oval(c, white, 0, -3, 19, 20);
        oval(c, skin, 0, -3, 14, 13);
        shape(
          c,
          white,
          [-15, 2],
          [-10, 11, 8, 9, 15, 1],
          [17, 15, 8, 22, 0, 25],
          [-9, 23, -17, 14, -15, 2],
        );
        line(c, "#b0cce4", 2.1, [-9, 12], [-7, 19, -2, 19]);
        line(c, plum, 2.4, [-3, 9], [0, 11, 3, 9]);
        eyes(c, t, 6, -5);
        for (const s of sides) {
          line(c, white, 3, [s * 3, -10], [s * 10, -12]);
          oval(c, silver, s * 6, 4, 8, 4, s * 0.25);
          cloud(c, s * (10 + 21 * reveal), 4 + 14 * reveal, 0.89);
        }
      },
      function thunderHand({ c, t }) {
        const charge = ease(0.04, 0.37, t),
          strike = beat(t, 0.53, 0.2),
          release = ease(0.5, 0.74, t);
        const height = 2 - 7 * charge + 6 * strike;
        layer(c, -22, 1 - 4 * charge + 3 * strike, 0.09 * strike, () => {
          oval(c, "#999ccd", -2, 0, 19, 20);
          for (let i = 0; i < 6; i++)
            oval(c, silver, -15 * cos(i * 0.6), -12 * sin(i * 0.6), 8);
          oval(c, "#c68764", 1, 0, 14, 14);
          shape(
            c,
            white,
            [-14, 1],
            [-4, 11, 11, 8, 14, 1],
            [14, 13, 12, 19, 0, 24],
            [-11, 18, -13, 12, -14, 1],
          );
          for (const s of sides) {
            oval(c, gold, s * 5 + 2, -1, 2.6, 2.3);
            line(c, white, 3.5, [2 + s * 2, -4], [2 + s * 10, -8]);
            oval(c, silver, 2 + s * 5, 7, 6, 3, s * 0.38);
            for (let i = 0; i < 3; i++)
              oval(
                c,
                gold,
                s * (12 + i * 3),
                -13 - i * 3,
                2.6,
                5.2,
                s * (0.91 - 0.48 * i),
              );
          }
          line(c, plum, 2, [-1, 11], [2, 9, 5, 11]);
        });
        cloud(c, -35, 21 + 0.9 * sin(12 * t), 0.93);
        layer(
          c,
          15 + 6 * strike,
          height,
          -0.23 * charge + 0.37 * strike,
          () => {
            c.scale(0.82, 0.91);
            line(c, plum, 21, [-26, 3], [-4, 1]);
            line(c, skin, 17, [-26, 3], [-4, 1]);
            box(c, orange, -23, -9, 10, 23, 3);
            box(c, gold, -23, -8, 7, 19, 3);
            line(c, white, 2, [-20, -6], [-20, 4]);
            layer(c, 9 + 6 * release, 2 * release, 0.04 * sin(30 * t), () => {
              path(
                c,
                gold,
                "#b05a31",
                1.8,
                [-7, -17],
                [17, -17],
                [6, -4],
                [27, -8],
                [1, 24],
                [6, 5],
                [-14, 7],
              );
              shape(
                c,
                "#fff5b5",
                [-4, -15],
                [5, -15],
                [-5, 2],
                [17, -3],
                [5, 12],
                [10, 1],
                [-10, 4],
              );
            });
            box(c, "#d5764b", -15, -10, 20, 24, 6);
            for (let i = 0; i < 4; i++) {
              const x = -15 + i * 5,
                y = -13 + Math.abs(1 - i) * 1.6;
              box(c, "#a95547", x - 0.8, y - 0.8, 7.3, 15, 3);
              box(c, skin, x, y, 5.9, 12.5, 3);
            }
            line(c, "#ad5b46", 10, [-10, 6], [-7, 0], [1, 1]);
            line(c, "#ffdaa2", 7.2, [-10, 6], [-7, 0], [1, 1]);
          },
        );
        for (const s of sides)
          glint(c, 43 + 8 * s, -2 + s * 13, 8 * strike, white);
      },
    ],
  },
  {
    id: "devil",
    color: "#ff6075",
    duration: 2010,
    words: {
      es: [
        "diablo",
        "diablos",
        "demonio",
        "demonios",
        "satanás",
        "diabla",
        "diablita",
      ],
      ca: ["dimoni", "dimonis", "diable", "diables", "satanàs", "diablessa"],
      en: ["devil", "devils", "demon", "demons", "satan"],
      ja: ["悪魔", "あくま", "魔王", "まおう", "サタン", "デビル"],
    },
    scenes: [
      function imp({ c, t }) {
        const grin = beat(t, 0.5, 0.35);
        layer(c, 0, 3, 0.14 * sin(turn * t), () => {
          mirror(c, () => {
            shape(
              c,
              coral,
              [10, -10],
              [21, -15, 27, -22, 25, -29],
              [34, -17, 29, -7, 18, -3],
            );
            shape(c, plum, [15, -5], [32, -9], [18, 8]);
          });
          oval(c, "#bb385e", 0, 1, 23, 20);
          oval(c, coral, 0, -2, 22, 18);
          mirror(c, () => shape(c, gold, [4, 0], [15, -7], [16, 7, 4, 0]));
          shape(c, plum, [-12, 5], [0, 12, 12, 4], [2, 12 + 11 * grin, -12, 5]);
          shape(c, white, [5, 7], [9, 6], [7, 11]);
        });
      },
      function pitchfork({ c, t }) {
        const jab = beat(t, 0.42, 0.21) + 0.6 * beat(t, 0.71, 0.12),
          flick = sin(13 * t);
        layer(c, -12, 2 - 4 * jab, 0.39 - 0.55 * jab, () => {
          line(c, plum, 8, [0, 23], [0, -17]);
          line(c, orange, 4, [0, 23], [0, -17]);
          line(c, coral, 5, [-16, -13], [-19, 10, 19, 10, 16, -13]);
          for (const i of [-1, 0, 1]) {
            const x = 16 * i,
              y = i ? -10 : -15;
            shape(c, coral, [x - 6, y], [x, y - 10], [x + 6, y]);
            shape(c, rose, [x - 4, y - 1], [x, y - 8], [x, y - 1]);
          }
          box(c, gold, -5, 2, 10, 6, 2);
        });
        const y = -5 + 6 * flick;
        line(c, "#b03154", 8, [-22, 19], [2, 30, 29, 15, 31, y]);
        line(c, "#ff6476", 5, [-23, 18], [2, 27, 27, 14, 30, y]);
        path(c, coral, plum, 1.5, [18, y], [34, y - 17], [41, y + 6]);
        shape(c, rose, [23, y - 1], [32, y - 12], [28, y - 1]);
        glint(c, -31, -17, 6 * jab, gold);
      },
    ],
  },
  {
    id: "hell",
    color: "#ff834f",
    duration: 2280,
    words: {
      es: ["infierno", "infiernos", "infernal"],
      ca: ["infern", "inferns", "infernal"],
      en: ["hell", "hellfire", "inferno", "hellish"],
      ja: ["地獄", "じごく", "奈落", "ならく"],
    },
    scenes: [
      function inferno({ c, t }) {
        const heat = beat(t, 0.5, 0.3);
        for (let i = -2; i <= 2; i++)
          flame(
            c,
            i * 15,
            15,
            1.26 + 0.46 * sin(12 * t + i * 2.5) + 0.12 * heat,
            t + i,
          );
        shape(
          c,
          "#5b3254",
          [-47, -4],
          [-35, 4],
          [-29, -1],
          [-14, 12],
          [0, 6],
          [19, 11],
          [26, 1],
          [34, 3],
          [46, -5],
          [39, 22],
          [-39, 22],
        );
        for (const s of sides) {
          line(c, "#f37c49", 2.4, [s * 39, 5], [s * 35, 11], [s * 40, 15]);
          for (let j = 0; j < 3; j++) {
            const q = (t * 1.7 + j / 3 + 0.12 * s + 1) % 1;
            oval(
              c,
              gold,
              s * (31 + 7 * sin(6 * q)),
              1 - 25 * q,
              1.8 * sin(PI * q),
              3 * sin(PI * q),
              -0.35 * s,
            );
          }
        }
        layer(c, 0, 8 - 9 * heat, 0.08 * sin(t * 18), () => {
          for (const s of sides)
            shape(
              c,
              "#9c2142",
              [s * 7, -10],
              [s * 21, -11, s * 23, -23],
              [s * 29, -8, s * 16, -1, s * 8, 1],
            );
          oval(c, "#751b37", 0, 0, 17, 14);
          mirror(c, () => shape(c, gold, [2, -1], [14, -7], [12, 6, 2, -1]));
          shape(c, white, [-9, 4], [0, 8, 9, 4], [1, 16, -9, 4]);
        });
        oval(c, "#bf2749", 0, 20, 42, 7);
        oval(c, "#ff7c37", 0, 18, 37, 5);
        for (let i = -1; i <= 1; i++)
          oval(c, gold, 19 * i, 17, 4 + 3 * sin(17 * t + i), 2.4);
      },
      function cauldron({ c, t }) {
        const boil = sin(t * 26);
        for (let i = -2; i <= 2; i++)
          flame(c, 12 * i, 26, 0.8 + 0.3 * cos(21 * t + i), t);
        layer(c, 0, boil, 0.05 * boil, () => {
          for (const s of sides) {
            ring(c, steel, 4, 29 * s, 1, 7);
            shape(
              c,
              coral,
              [23 * s, -7],
              [37 * s, -12, 37 * s, -21],
              [44 * s, -7, 31 * s, 1, 24 * s, -2],
            );
          }
          shape(c, "#4e507f", [-31, -7], [31, -7], [31, 29, -31, 29, -31, -7]);
          for (const s of sides)
            shape(c, gold, [4 * s, 5], [17 * s, 0], [15 * s, 11, 4 * s, 5]);
          line(c, rose, 1.8, [-5, 10], [0, 13, 5, 10]);
          oval(c, steel, 0, -7, 32, 7);
          oval(c, coral, 0, -7, 29, 5);
          for (let j = 0; j < 5; j++) {
            const a = (j * 0.21 + t * 1.8) % 1;
            oval(c, gold, (j - 2) * 10, -8 - 19 * a, 4.5 * sin(PI * a));
          }
          line(c, lilac, 3, [-22, 1], [-21, 7, -14, 9]);
        });
      },
    ],
  },
  {
    id: "prayer",
    color: "#ffdb80",
    duration: 2450,
    words: {
      es: [
        "rezar",
        "rezo",
        "rezas",
        "rezando",
        "plegaria",
        "oración",
        "reza",
        "recé",
        "plegarias",
        "oraciones",
      ],
      ca: [
        "pregar",
        "prego",
        "pregues",
        "resant",
        "resar",
        "pregària",
        "oració",
        "reso",
        "reses",
        "resa",
        "pregant",
        "pregàries",
      ],
      en: ["prayer", "prayers", "pray", "praying", "prayed", "prays"],
      ja: [
        "祈り",
        "いのり",
        "祈る",
        "いのる",
        "祈って",
        "祈った",
        "いのって",
        "いのった",
        "祈ってる",
        "いのってる",
      ],
    },
    scenes: [
      function palms({ c, t }) {
        const press = ease(0.09, 0.43, t) - ease(0.78, 0.99, t);
        const rise = 3 * press + 1.6 * sin(10 * t);
        mirror(c, () => {
          layer(
            c,
            0.32 + 12 * (1 - press),
            4 - rise,
            0.18 * (1 - press),
            () => {
              line(c, "#384e98", 17, [17, 8], [30, 15]);
              line(c, blue, 12, [17, 7], [30, 14]);
              path(
                c,
                skin,
                plum,
                2,
                [0, -18],
                [0, -27, 6, -27, 7, -20],
                [10, -10, 9, -2, 21, 6],
                [15, 16],
                [6, 13, -1, 8, 0, 1],
              );
              line(c, "#d67a57", 2, [5, -15], [6, -5, 8, -3]);
              line(c, "#c97656", 6.7, [10, 8], [5, 4, 4, -6]);
              line(c, "#ffdea9", 4.6, [10, 7], [5, 3, 4, -6]);
              line(c, sky, 5, [12, 16], [20, 4]);
              for (let i = 0; i < 4; i++)
                oval(c, i === 1 ? white : gold, 14 + i * 2, 17 - i * 3.3, 2.2);
            },
          );
          glint(c, 22, -13, 5 * press + 2 * beat(t, 0.52, 0.2), gold);
        });
      },
      function vigil({ c, t }) {
        box(c, "#98594c", -3, -27, 7, 44);
        box(c, gold, -14, -18, 29, 6);
        box(c, gold, -3, -27, 5, 32);
        for (const i of [-1, 0, 1]) {
          const y = 11 + 6 * i * i;
          box(c, "#f4bc97", 22 * i - 8, y - 5, 16, 30 - y, 4);
          box(c, white, 22 * i - 8, y - 5, 11, 30 - y, 3);
          flame(
            c,
            22 * i,
            y - 6,
            0.25 +
              0.51 * ease(0.09 * (i + 1), 0.28 + 0.09 * (i + 1), t) +
              0.08 * sin(18 * t + i),
            t + i,
          );
        }
      },
      function blessing({ c, t, fran }) {
        const bow = beat(t, 0.45, 0.36);
        path(
          c,
          "#3d437d",
          gold,
          2,
          [-26, 20],
          [-26, -5],
          [-26, -21, 0, -28],
          [26, -21, 26, -5],
          [26, 20],
        );
        for (let i = 0; i < 7; i++) {
          const a = (i * PI) / 7;
          shape(
            c,
            i % 2 ? blue : lilac,
            [0, -4],
            [23 * cos(a), -4 - 18 * sin(a)],
            [23 * cos(a + 0.38), -4 - 18 * sin(a + 0.38)],
          );
        }
        c.save();
        c.globalAlpha *= 0.34 * bow;
        shape(c, gold, [-4, -25], [4, -25], [39, 22], [-39, 22]);
        c.restore();
        fran(0, 7 + 2 * bow, 0.82, 0.13 * bow, bow > 0.15 ? "sleep" : "smile");
        for (const s of sides) {
          line(c, "#8462dd", 5.6, [s * 11, 23], [s * 6, 18]);
          layer(c, s * 3, 19 - bow * 2, s * 0.18, () => {
            oval(c, plum, 0, 0, 3.9, 8.5);
            oval(c, skin, 0, 0, 2.7, 7.6);
          });
        }
        glint(c, 0, -19, 5 + 2 * bow, gold);
      },
    ],
  },
  {
    id: "death",
    color: "#acb0da",
    duration: 2500,
    words: {
      es: [
        "muerte",
        "morir",
        "muero",
        "mueres",
        "muerto",
        "murió",
        "muere",
        "morirme",
        "muriendo",
        "muerta",
        "muertos",
        "muertas",
      ],
      ca: [
        "mort",
        "morir",
        "et mors",
        "em moro",
        "morta",
        "morint",
        "morts",
        "mortes",
        "es mor",
        "morim",
        "moriré",
      ],
      en: ["death", "dead", "die", "dying", "died", "dies", "deaths"],
      ja: [
        "死",
        "死ぬ",
        "しぬ",
        "死んだ",
        "しんだ",
        "死んで",
        "しんで",
        "死んでも",
        "しんでも",
      ],
    },
    scenes: [
      function grave({ c, t }) {
        layer(c, -4, 2, -0.11, () => {
          shape(
            c,
            steel,
            [-20, 19],
            [-20, -10],
            [-19, -34, 19, -34, 20, -10],
            [20, 19],
          );
          line(c, silver, 3, [-16, 3], [-16, -14, -13, -17, -7, -19]);
          box(c, "#626482", -2, -14, 5, 23);
          box(c, "#626482", -8, -7, 17, 5);
        });
        box(c, "#767d9f", -34, 17, 59, 8);
        const bloom = ease(0.16, 0.64, t);
        layer(c, 17, 24, 0.74 - 0.55 * bloom + 0.08 * sin(11 * t), () => {
          line(c, mint, 3, [0, 0], [-2, -11, 0, -23]);
          oval(c, "#4fba81", 6, -12, 8, 3, -0.6);
          layer(c, 0, -23 - 3 * bloom, 0.18 * bloom, () => {
            for (let j = 0; j < 5; j++) {
              const a = (j * turn) / 5 + 0.3 * bloom,
                r = 1 + 4 * bloom;
              oval(
                c,
                j % 2 ? coral : "#cc3c60",
                r * cos(a),
                r * sin(a),
                4.9,
                5.2,
                a,
              );
            }
            oval(c, rose, 0, -1, 4 + 1.8 * bloom);
            line(
              c,
              coral,
              2.1,
              [-3, -1],
              [0, -5, 5, 0, 1, 1],
              [0, 2, -1, 1, -1, 0],
            );
          });
        });
      },
      function reaper({ c, t }) {
        const sweep = beat(t, 0.53, 0.23),
          angle = -0.26 + 0.51 * sweep;
        const bob = 2 * sin(turn * t),
          ripple = 2 * sin(t * 14);
        const gripX = 18 - cos(angle) - 2 * sin(angle),
          gripY = 5 - sin(angle) + 2 * cos(angle);
        layer(c, -10, bob, -0.07, () => {
          shape(
            c,
            "#574e83",
            [-24, 21 + ripple],
            [-15, 10, -27, -19, -4, -24],
            [24, -24, 12, 8, 23, 21 - ripple],
            [6, 19],
            [0, 24 + ripple],
            [-9, 19],
          );
          shape(
            c,
            "#8176bb",
            [-15, -6],
            [-17, -15, -3, -27, 7, -18],
            [-4, -19, -10, -14, -15, -6],
          );
          oval(c, dark, 0, -4, 15, 14);
          for (const s of sides)
            oval(c, mint, s * 6, -3, 2, 4 - 3 * beat(t, 0.74, 0.05));
          line(c, "#998ad0", 2, [-15, 15], [-12, 9, -12, 5]);
        });
        line(c, "#463a72", 12, [1, 9 + bob], [6, 14 + bob, gripX, gripY]);
        line(c, "#8172b4", 6, [2, 7 + bob], [7, 11 + bob, gripX, gripY - 2]);
        layer(c, 18, 5, angle, () => {
          line(c, "#d68e52", 4.8, [0, 20], [0, -26]);
          shape(
            c,
            steel,
            [0, -24],
            [22, -24, 31, -10, 31, 1],
            [20, -12, 8, -14, 0, -13],
          );
          shape(
            c,
            white,
            [0, -19],
            [19, -20, 24, -8, 31, 1],
            [18, -10, 10, -13, 0, -13],
          );
          oval(c, silver, -1, 2, 6, 5);
          for (const j of [-1, 1])
            line(c, "#8f94bc", 1.3, [j * 1.8, 1], [j * 1.8, 5]);
          glint(c, 17, -17, 6 * sweep);
        });
      },
      function lastLight({ c, t }) {
        const out = ease(0.38, 0.56, t);
        oval(c, steel, 0, 21, 29, 6);
        box(c, "#eaba95", -12, -3, 24, 26, 4);
        box(c, white, -12, -3, 17, 24, 4);
        line(c, plum, 3, [0, -1], [0, -8]);
        flame(c, 0, -6, (1 - out) * (0.89 + 0.12 * sin(17 * t)), t);
        const x = 14 * ease(0.34, 0.9, t);
        if (out > 0)
          line(c, steel, 3 * out, [0, -8], [x, -14, -8, -14, 2 * x, -23]);
        for (let i = 0; i < 2; i++) {
          const a = ease(0.08 + 0.06 * i, 0.59 + 0.1 * i, t);
          c.save();
          c.globalAlpha *= sin(a * PI);
          line(
            c,
            sky,
            2.8,
            [-52 + 30 * a, -19 + 6 * i],
            [-32 + 31 * a, -23 + 6 * i],
          );
          c.restore();
        }
      },
      function skull({ c, t }) {
        mirror(c, () => {
          const a = 0.27 + 0.24 * ease(0.04, 0.45, t);
          layer(c, 0, 3, a, () => {
            line(c, steel, 6, [-36, 0], [36, 0]);
            for (const x of [-36, 36])
              for (const y of [-4, 4]) oval(c, silver, x, y, 5);
          });
        });
        const jaw = 4 * beat(t, 0.45, 0.2) + 2 * beat(t, 0.74, 0.09);
        box(c, silver, -12, 12 + jaw, 24, 10, 3);
        oval(c, white, 0, -5, 22, 18);
        box(c, white, -13, 3, 26, 13, 4);
        for (const s of sides) {
          oval(c, dark, 9 * s, -3, 6.5, 7);
          line(c, dark, 2, [4 * s, 14], [4 * s, 19 + jaw]);
        }
        shape(c, dark, [0, 3], [-4, 10], [4, 10]);
      },
    ],
  },
  {
    id: "alive",
    color: "#69f4c4",
    duration: 2120,
    words: {
      es: [
        "vivo",
        "viva",
        "vives",
        "estar vivo",
        "sigues vivo",
        "sigo viva",
        "vivir",
        "viviendo",
        "sigo vivo",
        "sigues viva",
        "estás vivo",
        "estás viva",
      ],
      ca: [
        "viu",
        "viva",
        "vius",
        "estic viu",
        "segueixo viva",
        "estàs viva",
        "viure",
        "vivint",
        "estic viva",
        "estàs viu",
        "segueixo viu",
      ],
      en: ["alive", "living", "still alive", "come alive"],
      ja: [
        "生きる",
        "いきる",
        "生きてる",
        "いきてる",
        "生きている",
        "生きた",
        "生きて",
        "いきて",
        "生きたい",
        "生きていく",
        "いきていく",
      ],
    },
    scenes: [
      function revival({ c, t, ink }) {
        const drink = ease(0.09, 0.34, t),
          pop = beat(t, 0.56, 0.16);
        const lift = ease(0.31, 0.61, t),
          perk = lift + 0.15 * pop;
        const tilt = 0.29 * (1 - perk) + 0.055 * sin(16 * t) * lift;
        ink({ scaleY: 1 + 0.07 * pop });
        layer(c, 0, 10, tilt, () => {
          const head = -13 - 7 * perk;
          mirror(c, (s) => {
            const wave = sin(17 * t + s) * lift;
            const h = head + 11 - 3 * perk;
            layer(c, 10, h, 0.63 - 1.08 * perk + 0.24 * wave, () => {
              line(
                c,
                "#268568",
                12,
                [0, 0],
                [15, 4, 16, -4],
                [16, -5 - 7 * perk],
              );
              line(c, mint, 8, [0, -1], [13, 1, 15, -5], [15, -6 - 7 * perk]);
              line(
                c,
                "#fbf2ad",
                1.8,
                [16, -8 - 7 * perk],
                [17, -12 - 7 * perk],
              );
            });
          });
          box(c, "#208566", -15, head - 11, 30, -head + 16, 14);
          box(c, "#54d58d", -13, head - 11, 25, -head + 15, 12);
          line(
            c,
            "#96fabb",
            2.6,
            [-9, head - 4],
            [-11, head + 1, -10, head + 8],
          );
          for (const s of sides) {
            const x = s * 6;
            if (lift < 0.42)
              line(
                c,
                dark,
                2.4,
                [x - 2, head + 3],
                [x, head + 5, x + 2, head + 3],
              );
            else oval(c, dark, x, head + 3, 2, 3);
            oval(c, rose, x * 1.45, head + 7, 2.6, 1.5);
            line(c, "#fbf2ad", 2, [s * 9, head - 6], [s * 12, head - 10]);
          }
          line(
            c,
            dark,
            2.2,
            [-3.5, head + 9],
            [0, head + 6 + 7 * lift, 3.5, head + 9],
          );
          layer(c, -6, head - 9, -0.4, () => {
            c.scale(0.48 + 0.52 * perk, 0.42 + 0.58 * perk);
            for (const s of sides) oval(c, coral, s * 4, -2, 3.6, 5, s * 0.9);
            oval(c, rose, 0, -4, 4, 5);
            oval(c, gold, 0, 0, 2.8);
          });
        });
        shape(c, "#e77558", [-18, 11], [-14, 26], [14, 26], [18, 11]);
        shape(c, "#ffa363", [-16, 11], [-12, 24], [6, 24], [10, 11]);
        box(c, gold, -21, 8, 42, 7, 3);
        line(c, white, 2.4, [-16, 10], [-7, 10]);
        if (t < 0.34)
          layer(c, 20 - 11 * drink, -23 + 15 * drink, 0.35, () => {
            shape(
              c,
              "#51beff",
              [0, -8],
              [2, -5, 10, 1, 5, 6],
              [-1, 12, -12, 6, 0, -8],
            );
            oval(c, white, -2, 3, 1.7, 2.6, 0.4);
          });
        for (const s of sides) {
          const splash = ease(0.32, 0.53, t);
          if (splash > 0 && splash < 1)
            oval(
              c,
              sky,
              9 + 12 * s * splash,
              -9 - 9 * sin(PI * splash),
              2.8 * (1 - splash),
              4 * (1 - splash),
              s * 0.7,
            );
          glint(
            c,
            s * 39,
            -9 + 4 * s,
            6.5 * beat(t, 0.69 + s * 0.08, 0.19),
            s > 0 ? white : gold,
          );
        }
      },
      function livingPlush({ c, t }) {
        const wake = ease(0.22, 0.44, t),
          wave = sin(32 * t) * wake;
        const pulse =
          beat(t, 0.23, 0.11) + beat(t, 0.45, 0.1) + beat(t, 0.76, 0.14);
        const lift = 3 * wake + 1.25 * pulse;
        const fur = "#ce7141",
          honey = "#ffc577",
          seam = "#783752";
        shape(
          c,
          "#b86a51",
          [-53, 16],
          [-22, 16],
          [-13, 20],
          [14, 18],
          [36, 10],
          [47, 9, 48, 16, 40, 20],
          [17, 30],
          [-15, 30],
          [-40, 25],
          [-53, 25],
        );
        shape(
          c,
          skin,
          [-49, 13],
          [-23, 13],
          [-14, 17],
          [15, 15],
          [35, 7],
          [46, 4, 49, 13, 39, 17],
          [13, 26],
          [-15, 26],
          [-38, 23],
          [-49, 23],
        );
        box(c, blue, -56, 9, 17, 20, 4);
        box(c, sky, -44, 9, 7, 20, 3);
        layer(
          c,
          3 - 6 * wake,
          17 - wake - 5 * beat(t, 0.64, 0.135),
          -0.91 * (1 - wake),
          () => {
            c.scale(0.87 + 0.12 * wake, 0.87 + 0.12 * wake);
            oval(c, fur, 0, -8, 15, 11 + lift);
            oval(c, honey, 0, -8, 10, 9 + lift / 2);
            for (const s of sides) {
              oval(c, fur, 13 * s, -3, 7, 7);
              oval(c, honey, 14 * s, -3, 4, 4);
              const rise = s === 1 ? wake * (17 + 5 * wave) : wake * 3;
              const pawX = s * (16 + 5 * wake),
                pawY = -11 + 6 * wake - rise;
              line(c, seam, 10, [s * 11, -10], [pawX, pawY + 1]);
              line(c, fur, 8, [s * 11, -11], [pawX, pawY]);
              oval(c, honey, pawX, pawY, 4);
            }
            layer(c, 0, -22 - lift, -0.26 * (1 - wake) + 0.085 * wave, () => {
              for (const s of sides) {
                oval(c, fur, s * 14, -10, 7);
                oval(c, rose, s * 14, -10, 4);
              }
              oval(c, "#efa45e", 0, 0, 19, 14);
              oval(c, white, 0, 5, 9, 6);
              for (const s of sides) {
                if (wake < 0.52)
                  line(c, seam, 2.5, [s * 6, -1], [s * 9, 2, s * 12, -1]);
                else {
                  oval(c, dark, s * 9, -1, 3, 3.6);
                  oval(c, white, s * 9 - 1, -2.2, 1);
                }
                oval(c, coral, s * 13, 4, 3, 1.6);
              }
              oval(c, seam, 0, 2, 3.2, 2.2);
              line(c, seam, 2, [-3, 6], [0, 6 + 5 * wake, 3, 6]);
            });
            layer(c, 0, -4.1 - lift / 2, 0, () => {
              const size = 0.64 + 0.26 * wake + 0.19 * pulse;
              c.scale(size, size);
              shape(
                c,
                wake < 0.22 ? plum : "#fa365b",
                [0, 7],
                [-15, -3, -5, -11, 0, -5],
                [5, -11, 15, -3, 0, 7],
              );
              line(c, white, 1.5, [-5, -3], [-3, -4]);
            });
          },
        );
        for (const s of sides) glint(c, s * 33, -12 + s * 3, 7 * pulse, gold);
      },
      function savedFish({ c, t }) {
        const tip = ease(0.21, 0.42, t),
          swim = ease(0.34, 0.87, t);
        const wake = ease(0.31, 0.43, t),
          kick = sin(26 * t) * wake;
        const x = -22 + 14 * tip + 45 * swim,
          y = -14 + 14 * tip + 6 * swim + 3 * kick - 8 * beat(t, 0.54, 0.12);
        shape(
          c,
          "#2b7096",
          [-53, 5],
          [-31, 0, -12, 9, 8, 5],
          [31, -2, 40, 8, 56, 4],
          [55, 26, 31, 28, 9, 27],
          [-26, 28, -52, 25, -53, 5],
        );
        line(
          c,
          sky,
          3,
          [-52, 5],
          [-32, 1, -10, 9, 7, 5],
          [28, 0, 42, 8, 55, 4],
        );
        line(c, "#3fb0cc", 3, [-42, 15], [-20, 20, -4, 16]);
        layer(c, -38 - 10 * swim, -8 + 9 * tip - 8 * swim, 0.34 * tip, () => {
          shape(
            c,
            "#cb6f4c",
            [-9, 0],
            [2, 1],
            [8, 3],
            [27, 1],
            [41, -5, 47, 3, 35, 8],
            [16, 14],
            [3, 12],
            [-9, 8],
          );
          shape(
            c,
            skin,
            [-9, -3],
            [3, -4],
            [8, 1],
            [27, -1],
            [40, -7, 46, 0, 34, 5],
            [17, 10],
            [3, 9],
            [-9, 6],
          );
          box(c, "#9880dd", -14, -6, 10, 16, 3);
        });
        layer(c, x, y, 0.24 - 0.24 * wake + 0.19 * kick, () => {
          layer(c, -9, 1, 0.45 * kick, () =>
            shape(
              c,
              wake > 0.3 ? orange : steel,
              [0, 0],
              [-14, -9],
              [-11, 0],
              [-14, 9],
            ),
          );
          oval(c, wake > 0.3 ? "#ff6949" : steel, 0, 0, 14, 9.5);
          oval(c, wake > 0.3 ? gold : silver, 0, 4, 10, 5);
          line(c, white, 3, [-3, -7], [-7, 1, -3, 7]);
          if (wake > 0.44) {
            oval(c, dark, 7, -2, 2.8);
            oval(c, white, 7.8, -3, 1);
            line(c, plum, 1.6, [7, 3], [10, 6, 12, 2]);
          } else line(c, dark, 2, [4, -1], [7, 2, 10, -1]);
        });
        line(c, sky, 2.2, [-16, 22], [3, 19, 12, 21]);
        if (wake > 0)
          for (let i = 0; i < 3; i++) {
            const u = (t * 2.3 + i / 3) % 1;
            ring(
              c,
              sky,
              1.8,
              Math.min(58, x + 16) + 3 * sin(8 * u),
              y - 5 - 21 * u,
              2.8 * sin(PI * u) * wake,
            );
          }
        const pop = beat(t, 0.51, 0.2) + 0.7 * beat(t, 0.79, 0.16);
        if (pop > 0)
          layer(c, -6 + swim * 10, -18, 0, () => {
            c.scale(0.1 + pop, 0.1 + pop);
            shape(
              c,
              coral,
              [0, 8],
              [-17, -3, -6, -14, 0, -6],
              [6, -14, 17, -3, 0, 8],
            );
          });
      },
      function thrilled({ c, t, fran }) {
        const jump = beat(t, 0.45, 0.24) + 0.6 * beat(t, 0.78, 0.13);
        const wake = ease(0.19, 0.4, t);
        fran(
          -15,
          5 - 8 * jump,
          0.94,
          -0.46 * (1 - wake) + 0.08 * sin(turn * t),
          wake < 0.5 ? "sleep" : "laugh",
        );
        for (const s of sides) {
          line(
            c,
            "#7973e6",
            7,
            [-15 + s * 12, 16 - 8 * jump],
            [-15 + s * 21, 17 - 29 * jump],
          );
          oval(c, skin, -15 + s * 21, 17 - 29 * jump, 5);
        }
        const pulse =
          beat(t, 0.43, 0.09) + 0.6 * beat(t, 0.55, 0.08) + beat(t, 0.77, 0.09);
        layer(c, 28, 0, 0, () => {
          c.scale(
            0.8 + 0.16 * wake + 0.19 * pulse,
            0.8 + 0.16 * wake + 0.19 * pulse,
          );
          shape(
            c,
            wake < 0.4 ? steel : coral,
            [0, 19],
            [-36, -4, -14, -26, 0, -13],
            [14, -26, 36, -4, 0, 19],
          );
          line(
            c,
            white,
            3.4,
            [-22, 0],
            [-9, 0],
            [-4, -8 * wake],
            [1, (5 + 4 * pulse) * wake],
            [6, -4 * wake],
            [9, 0],
            [22, 0],
          );
        });
      },
    ],
  },
  {
    id: "birth",
    color: "#ffdda5",
    duration: 2430,
    words: {
      es: [
        "nacer",
        "nací",
        "naciste",
        "nació",
        "nacimiento",
        "nacimos",
        "nace",
        "naces",
        "nacido",
        "nacida",
      ],
      ca: [
        "néixer",
        "neixo",
        "neixes",
        "vaig néixer",
        "naixement",
        "nascut",
        "neix",
        "nascuda",
        "vas néixer",
      ],
      en: ["birth", "born", "newborn", "reborn"],
      ja: [
        "誕生",
        "たんじょう",
        "生まれる",
        "うまれる",
        "生まれた",
        "うまれた",
        "生まれて",
        "うまれて",
        "生まれ変わる",
        "うまれかわる",
      ],
    },
    scenes: [
      function hatch({ c, t }) {
        const up = ease(0.22, 0.52, t),
          wobble = sin(35 * t) * (1 - up);
        oval(c, "#645573", 0, 24, 27, 4);
        layer(c, 0, 1, 0.14 * wobble, () => {
          layer(c, 0, 8 - 16 * up, 0.14 * up, () => {
            oval(c, gold, 0, 0, 17, 14);
            eyes(c, t, 7, -2);
            shape(c, orange, [-6, 2], [0, 0], [6, 2], [0, 6]);
            line(c, gold, 3, [0, -12], [5, -16, 6, -12]);
          });
          shape(
            c,
            white,
            [-22, -1],
            [-14, 5],
            [-6, -2],
            [3, 6],
            [13, -2],
            [22, 0],
            [20, 33, -20, 33, -22, -1],
          );
          oval(c, "#ffe3be", -7, 12, 4);
          layer(c, 10 * up, 1 - 14 * up, 0.53 * up, () => {
            c.scale(1 - 0.32 * up, 1 - 0.37 * up);
            shape(
              c,
              silver,
              [-22, -2],
              [-17, -34, 16, -34, 22, -1],
              [13, -3],
              [3, 5],
              [-6, -3],
              [-14, 4],
            );
          });
        });
      },
      function stork({ c, t }) {
        const flap = sin(14 * t);
        layer(c, -5 + 8 * t, 1.7 * flap, 0, () => {
          for (const j of [-1, 1])
            line(c, orange, 2.4, [-19, 2], [-43, 4 + j * 3 + flap]);
          shape(
            c,
            white,
            [-37, 0],
            [-29, -10, 1, -8, 3, 0],
            [-4, 12, -24, 11, -37, 0],
          );
          line(c, white, 8, [-9, 1], [6, 1, -1, -14, 10, -14]);
          oval(c, white, 10, -14, 9, 8);
          oval(c, dark, 13, -16, 2.1);
          shape(c, orange, [17, -16], [39, -11], [17, -10]);
          layer(c, -10, -1, 0.65 * flap, () => {
            shape(
              c,
              "#596488",
              [0, 1],
              [-6, -13, -23, -18, -31, -15],
              [-30, -11, -25, -8],
              [-28, -8],
              [-24, -3, -18, -2],
              [-21, -2],
              [-17, 3, -6, 5, 0, 1],
            );
            shape(
              c,
              silver,
              [0, 1],
              [-3, -11, -18, -15, -24, -13],
              [-20, -9, -16, -7],
              [-21, -7],
              [-14, -1, 0, 1],
            );
            line(c, white, 2.8, [-3, -4], [-10, -9, -16, -10]);
          });
          layer(c, 29, -11, 0.19 * sin(9 * t), () => {
            line(c, "#ea5c84", 3.5, [0, 0], [0, 11]);
            for (const s of sides) oval(c, rose, s * 3, 4, 4, 2, -0.66 * s);
            path(
              c,
              rose,
              plum,
              1.6,
              [0, 7],
              [23, 23, 13, 34, 0, 34],
              [-17, 34, -21, 23, 0, 7],
            );
            oval(c, skin, -3, 19, 8);
            for (const j of [-1, 1])
              line(
                c,
                plum,
                1.6,
                [-3 + j * 3 - 1.5, 18],
                [-3 + j * 3, 20, -3 + j * 3 + 1.5, 18],
              );
            line(c, white, 2.2, [-11, 23], [0, 27, 10, 16]);
            line(c, "#e76488", 2.2, [-9, 27], [-1, 30, 7, 24]);
          });
        });
      },
    ],
  },
  {
    id: "danger",
    color: "#ffae46",
    duration: 1830,
    words: {
      es: ["peligro", "peligros", "peligroso", "peligrosa", "en riesgo"],
      ca: ["perill", "perills", "perillós", "perillosa", "en risc"],
      en: ["danger", "dangerous", "in danger", "beware"],
      ja: ["危険", "きけん", "危ない", "あぶない", "危うい", "あやうい"],
    },
    scenes: [
      function warning({ c, t, ink }) {
        const shock = beat(t, 0.32, 0.13) + beat(t, 0.61, 0.12);
        ink({ rotate: shock * 0.046 });
        layer(c, 0, -1, 0.12 * shock * sin(t * 31), () => {
          path(
            c,
            gold,
            orange,
            4,
            [-29, 16],
            [-4, -23, 0, -28, 5, -22],
            [30, 17],
            [33, 24, 26, 24],
            [-26, 24],
            [-33, 24, -29, 16],
          );
          line(c, plum, 7, [0, -8], [0, 4]);
          oval(c, plum, 0, 14, 4);
        });
        mirror(c, () => {
          line(c, coral, 4, [34, -7], [41 + 9 * shock, -14]);
          line(c, gold, 3, [35, 3], [48 + 4 * shock, 4]);
        });
      },
      function siren({ c, t }) {
        const flash = sin(15 * t);
        for (const s of sides) {
          const light = Math.max(0, s * flash);
          if (light <= 0) continue;
          const beam = c.createLinearGradient(13 * s, 0, 55 * s, 0);
          beam.addColorStop(0, "#ffd064ce");
          beam.addColorStop(0.43, "#ff545d99");
          beam.addColorStop(1, "#ff373900");
          c.save();
          c.globalAlpha *= light;
          shape(c, beam, [12 * s, -7], [55 * s, -28], [55 * s, 8]);
          for (const j of [-1, 0, 1])
            line(
              c,
              j === 0 ? gold : rose,
              2.7,
              [s * 29, -8 + 9 * j],
              [s * (32 + 10 * light), -8 + 14 * j],
            );
          c.restore();
        }
        shape(
          c,
          "#c93d66",
          [-25, 16],
          [-21, -11],
          [-19, -30, 19, -30, 21, -11],
          [25, 16],
        );
        oval(c, "#ff7760", 0, -5, 19, 16);
        box(c, gold, -4 + 12 * flash, -16, 9, 28, 5);
        line(c, white, 4, [-15, -7], [-15, -14, -9, -16]);
        box(c, steel, -29, 13, 58, 12, 4);
        box(c, silver, -22, 15, 38, 4);
      },
    ],
  },
  {
    id: "fight",
    color: "#f9615f",
    duration: 1950,
    words: {
      es: [
        "lucha",
        "luchar",
        "luchas",
        "luchando",
        "pelear",
        "pelea",
        "lucho",
        "peleo",
        "peleas",
        "peleando",
        "batalla",
        "batallas",
      ],
      ca: [
        "lluita",
        "lluitar",
        "lluites",
        "lluitant",
        "baralla",
        "barallar",
        "lluito",
        "baralles",
        "barallant",
        "batalla",
        "batalles",
      ],
      en: [
        "fight",
        "fighting",
        "fights",
        "fought",
        "battle",
        "brawl",
        "battles",
      ],
      ja: [
        "戦い",
        "たたかい",
        "戦う",
        "たたかう",
        "喧嘩",
        "けんか",
        "戦って",
        "たたかって",
        "闘い",
        "闘う",
        "闘って",
      ],
    },
    scenes: [
      function boxing({ c, t, ink }) {
        const hit = beat(t, 0.39, 0.23) + 0.85 * beat(t, 0.75, 0.17);
        const jab = 1.05 * hit - 0.05 * beat(t, 0.53, 0.09);
        ink({ scaleX: 1 - 0.06 * hit, rotate: -0.035 * hit });
        for (let i = -1; i <= 1; i++) {
          const x = -30 - 5 * hit;
          line(
            c,
            i ? sky : gold,
            2.7,
            [x - 11, i * 10],
            [x - 11 + 14 * hit, i * 9],
          );
        }
        layer(c, -2 + 15 * jab, 2 - 4 * hit, -0.35 + 0.42 * hit, () => {
          line(c, plum, 24, [-24, 4], [-8, 3]);
          line(c, "#d43556", 19, [-24, 4], [-8, 3]);
          line(c, silver, 4, [-20, -5], [-20, 13]);
          c.scale(0.78 + 0.31 * hit, 0.78 + 0.31 * hit);
          path(
            c,
            coral,
            plum,
            2.6,
            [-16, -9],
            [-13, -20, 8, -22, 15, -16],
            [24, -12, 24, 10, 15, 14],
            [8, 18, -12, 15, -16, 10],
          );
          path(
            c,
            "#d73358",
            plum,
            2,
            [-13, 3],
            [1, 1, 9, 11, 4, 16],
            [-5, 23, -25, 14, -13, 3],
          );
          line(c, white, 3.7, [-6, -12], [5, -17, 13, -11]);
          line(c, rose, 2.7, [17, -7], [19, 1, 16, 5]);
          for (let i = 0; i < 3; i++)
            line(c, "#dd3b57", 2.1, [5 + 4 * i, 8], [7 + 4 * i, 4]);
        });
        glint(c, 43, -7, 11 * hit, gold);
        glint(c, 37, 10, 6 * hit, white);
      },
      function guard({ c, t }) {
        const swing = ease(0.09, 0.47, t) - 0.68 * ease(0.54, 0.83, t);
        const hit = beat(t, 0.469, 0.098);
        layer(c, -18 - 4 * hit, 2, -0.16 - 0.24 * hit, () => {
          path(
            c,
            blue,
            dark,
            2.5,
            [-21, -17],
            [0, -23],
            [21, -17],
            [19, 9, 13, 17, 0, 24],
            [-13, 17, -20, 8, -21, -17],
          );
          shape(c, "#324981", [0, -21], [19, -16], [17, 9, 10, 16, 0, 22]);
          path(
            c,
            null,
            gold,
            3.3,
            [-17, -14],
            [0, -19],
            [17, -14],
            [14, 8, 10, 13, 0, 19],
            [-13, 11, -16, 6, -17, -14],
          );
          shape(
            c,
            white,
            [-10, -7],
            [-3, -7],
            [0, -13],
            [3, -7],
            [10, -7],
            [5, -1],
            [7, 7],
            [0, 3],
            [-7, 7],
            [-5, -1],
          );
          oval(c, gold, 0, -3, 3);
        });
        layer(c, 34 - 5 * hit, 14, -0.22 - 0.85 * swing, () => {
          line(c, plum, 8, [0, 8], [0, -7]);
          line(c, coral, 4, [0, 8], [0, -7]);
          path(
            c,
            silver,
            dark,
            1.7,
            [-5, -4],
            [-4, -33],
            [0, -40],
            [4, -33],
            [5, -4],
          );
          shape(c, white, [0, -4], [5, -4], [0, -40]);
          line(c, gold, 5, [-10, -4], [10, -4]);
          oval(c, orange, 0, 8, 3);
        });
        glint(c, -4, -5, 12 * hit, gold);
        glint(c, 3, -13, 5 * hit, white);
      },
      function scuffle({ c, t }) {
        const jitter = sin(24 * t);
        layer(c, 6 * jitter, 0, 0.12 * jitter, () => {
          for (let i = 0; i < 8; i++) {
            const a = (i * turn) / 8 + t * 5;
            oval(c, i % 2 ? steel : silver, 25 * cos(a), 14 * sin(a), 13, 11);
          }
          oval(c, silver, 0, 0, 24, 14);
          mirror(c, (s) => {
            const reach = beat(t, s > 0 ? 0.43 : 0.65, 0.17);
            const x = 28 + 8 * reach;
            line(c, s > 0 ? blue : coral, 8, [14, -3], [x, -8]);
            layer(c, x + 2, -11 - 3 * reach, -0.36 * reach, () => {
              box(c, "#b96251", -6, -5, 15, 14, 4);
              box(c, skin, -6, -6, 14, 12, 4);
              for (let j = 0; j < 3; j++) oval(c, skin, 5, -4 + 4 * j, 4, 2.8);
              line(c, "#bc6754", 1.5, [-3, 1], [3, -1], [6, 2]);
              oval(c, skin, -1, -5, 6, 3, -0.27);
            });
          });
          shape(
            c,
            "#f99544",
            [-10, -16],
            [1, -5],
            [15, -10],
            [7, 1],
            [14, 12],
            [-1, 7],
            [-14, 13],
            [-7, 0],
          );
        });
      },
    ],
  },
  {
    id: "war",
    color: "#b9c78f",
    duration: 2330,
    words: {
      es: ["guerra", "guerras", "en guerra", "bélico", "bélica"],
      ca: ["guerra", "guerres", "en guerra", "bèl·lic", "bèl·lica"],
      en: ["war", "wars", "warfare", "wartime", "battlefield"],
      ja: ["戦争", "せんそう", "戦場", "せんじょう"],
    },
    scenes: [
      function tank({ c, t }) {
        const drive = ease(0.12, 0.89, t);
        for (let j = 0; j < 4; j++) {
          const p = ease(0.2 + 0.12 * j, 0.57 + 0.12 * j, t);
          if (p === 0 || p === 1) continue;
          oval(
            c,
            j % 2 ? "#948374" : "#d1b68d",
            -30 + 2 * j - 21 * p,
            19 + 2 * j - 6 * p,
            7 * sin(p * PI),
            4 * sin(p * PI),
          );
        }
        layer(c, -11 + 20 * drive, 1.5 * sin(27 * t), 0, () => {
          box(c, "#5f704d", -32, -5, 65, 18, 6);
          box(c, "#363c56", -32, 6, 65, 19, 10);
          for (let j = -3; j <= 3; j++)
            line(
              c,
              "#777989",
              2.5,
              [j * 7 - 3 * sin(22 * t), 23],
              [j * 7 + 2 - 3 * sin(22 * t), 23],
            );
          for (let j = -2; j <= 2; j++) {
            oval(c, "#aabc79", 12 * j, 15, 5);
            oval(
              c,
              dark,
              12 * j + 2 * cos(drive * 12),
              15 + 2 * sin(drive * 12),
              1.7,
            );
          }
          layer(c, -3, -8, -0.09 - 0.13 * sin(9 * t), () => {
            box(c, "#9bad6b", 3, -4, 42, 8);
            box(c, "#677c47", 38, -6, 7, 12, 2);
            box(c, "#bad382", -16, -9, 32, 15, 5);
            oval(c, "#778849", 8, -2, 4.7);
            oval(c, "#f8e17c", 8, -2, 2.3);
            box(c, "#697e46", -9, -13, 13, 5);
            line(c, white, 2.3, [-10, -5], [-2, -5]);
          });
          box(c, "#dfdd8a", -27, -1, 52, 4);
        });
      },
      function ceasefire({ c, t }) {
        const stop = ease(0.09, 0.6, t),
          flutter = sin(t * 20);
        mirror(c, () => {
          line(c, steel, 4.8, [36, 21], [30, -7]);
          line(c, "#6c6149", 2, [29, -1], [26, 9, 35, 7]);
          shape(c, "#789353", [19, 0], [18, -20, 44, -20, 43, 0]);
          line(c, "#cdd990", 3.4, [22, -6], [25, -11, 29, -11]);
          line(c, "#adbc80", 4.5, [17, 0], [45, 0]);
        });
        layer(c, -7, 24, 0.09 - 0.17 * (1 - stop), () => {
          const y = -25 - 21 * stop;
          line(c, "#d89260", 3.6, [0, -3], [0, y]);
          oval(c, gold, 0, y, 2.5);
          shape(
            c,
            white,
            [1, y + 2],
            [10, y - 5 + 5 * flutter, 17, y + 12, 29, y + 2 + 4 * flutter],
            [29, y + 17 + 4 * flutter],
            [15, y + 28, 10, y + 8 + 5 * flutter, 1, y + 17],
          );
          shape(
            c,
            "#b7c7e3",
            [13, y + 4],
            [18, y + 7, 24, y + 7, 29, y + 2 + 4 * flutter],
            [29, y + 17 + 4 * flutter],
            [23, y + 23, 20, y + 21, 16, y + 20],
          );
        });
        shape(
          c,
          "#906f66",
          [-47, 25],
          [-39, 11, -28, 14, -22, 16],
          [-14, 6, -4, 11, 4, 18],
          [13, 14, 22, 18],
          [33, 9, 40, 12, 47, 25],
        );
        line(c, "#b7977e", 3, [-36, 19], [-28, 16, -22, 20]);
        line(c, "#745157", 3, [24, 21], [29, 17, 34, 18]);
      },
    ],
  },
  {
    id: "gun",
    color: "#72c2eb",
    duration: 1780,
    words: {
      es: ["pistola", "pistolas", "revólver", "fusil", "revólveres", "fusiles"],
      ca: ["pistola", "pistoles", "revòlver", "fusell", "revòlvers", "fusells"],
      en: [
        "gun",
        "guns",
        "pistol",
        "revolver",
        "rifle",
        "pistols",
        "revolvers",
        "rifles",
        "handgun",
      ],
      ja: ["銃", "鉄砲", "てっぽう", "拳銃", "けんじゅう", "ピストル"],
    },
    scenes: [
      function splashGun({ c, t }) {
        const burst = beat(t, 0.44, 0.19) + beat(t, 0.76, 0.13);
        layer(c, -11 - 4 * burst, 0, -0.14 * burst, () => {
          line(c, orange, 14, [-9, -2], [-16, 18]);
          ring(c, mint, 4, 2, 5, 8);
          box(c, "#479fe1", -23, -13, 49, 16, 6);
          box(c, orange, 20, -12, 9, 14);
          box(c, mint, -29, -22, 32, 14, 7);
          line(c, white, 2, [-23, -18], [-8, -18]);
          oval(c, gold, -7, -4, 5);
          line(c, silver, 2.5, [-14, -8], [8, -8]);
          for (let j = -1; j <= 1; j++) {
            if (burst > 0)
              line(
                c,
                sky,
                3.8 * burst,
                [31, -6],
                [
                  31 + 10 * burst,
                  -6 + (3 * j - 2) * burst,
                  31 + 19 * burst,
                  -6 + (9 * j + 1) * burst,
                ],
              );
            for (const when of [0.39, 0.7]) {
              const p = ease(when, when + 0.215, t);
              if (p === 0 || p === 1) continue;
              const r = 2.7 * sin(p * PI);
              oval(
                c,
                sky,
                43 + 22 * p,
                -6 + (7 + 4 * p) * j + 12 * p * p,
                1.4 * r,
                r,
                j * 0.55 + p * 0.5,
              );
            }
          }
        });
      },
      function sixShooter({ c, t }) {
        layer(
          c,
          2 * sin(8 * t),
          1,
          0.42 - 0.68 * ease(0.08, 0.48, t) + 0.29 * ease(0.57, 0.87, t),
          () => {
            ring(c, steel, 4, 0, 3, 8);
            shape(
              c,
              "#ba744b",
              [-24, -6],
              [-7, 0],
              [-17, 15, -11, 19],
              [-30, 21],
              [-31, 12, -23, 4, -24, -6],
            );
            line(c, "#773f46", 3, [-28, 18], [-16, 17]);
            oval(c, gold, -21, 10, 2.7);
            box(c, steel, -22, -14, 56, 12, 3);
            box(c, white, -10, -14, 44, 4);
            box(c, steel, 27, -18, 5, 7);
            line(c, silver, 4, [-18, -10], [-25, -17]);
            oval(c, blue, -10, -7, 12);
            ring(c, silver, 2, -10, -7, 10);
            for (let i = 0; i < 6; i++) {
              const a = (turn * i) / 6 + ease(0.27, 0.69, t) * turn * 0.67;
              oval(c, i ? dark : gold, -10 + 6 * cos(a), -7 + 6 * sin(a), 2.4);
            }
            glint(
              c,
              2 + 26 * ease(0.37, 0.82, t),
              -14,
              7 * beat(t, 0.61, 0.24),
              white,
            );
          },
        );
      },
    ],
  },
  {
    id: "knife",
    color: "#cedfee",
    duration: 1850,
    words: {
      es: [
        "cuchillo",
        "cuchillos",
        "navaja",
        "puñal",
        "navajas",
        "puñales",
        "daga",
      ],
      ca: [
        "ganivet",
        "ganivets",
        "navalla",
        "punyal",
        "navalles",
        "punyals",
        "daga",
      ],
      en: ["knife", "knives", "dagger", "blade", "daggers", "blades"],
      ja: ["ナイフ", "包丁", "ほうちょう", "短剣"],
    },
    scenes: [
      function chop({ c, t }) {
        box(c, "#b47555", -43, 18, 86, 7, 3);
        shape(c, orange, [-24, 7], [4, 4], [4, 18], [-24, 18]);
        for (let i = 0; i < 3; i++) {
          const slice = ease(0.28 + i * 0.23, 0.52 + i * 0.23, t);
          layer(
            c,
            7 + slice * (25 - 8 * i),
            11 - 9 * sin(slice * PI),
            0.67 * slice,
            () => {
              oval(c, orange, 0, 0, 4, 8);
              oval(c, gold, 0, 0, 2, 5);
            },
          );
        }
        const down =
          beat(t, 0.24, 0.13) + beat(t, 0.47, 0.13) + beat(t, 0.7, 0.13);
        layer(c, 0, -15 + 17 * down, 0.13 - 0.27 * down, () => {
          box(c, "#bc7054", -38, -4, 26, 9, 3);
          oval(c, gold, -32, 0, 2);
          shape(c, silver, [-14, -4], [30, -4], [24, 11, -3, 11, -14, 11]);
          line(c, white, 2, [-11, 8], [6, 9, 18, 3]);
        });
      },
      function pocketBlade({ c, t }) {
        const spread = ease(0.07, 0.53, t) - ease(0.76, 0.98, t);
        layer(c, -13, 4, -2.68 * spread, () => {
          c.scale(0.84, 1);
          shape(c, steel, [0, 5], [0, -6], [22, -5], [37, -2, 39, 4], [12, 7]);
          shape(c, white, [6, 2], [39, 4], [12, 7]);
          line(c, blue, 2, [9, -2], [20, -2]);
        });
        ring(c, steel, 3, 31, 5, 7);
        box(c, "#c84358", -22, -3, 51, 19, 9);
        box(c, coral, -21, -4, 50, 16, 8);
        for (const x of [-13, 18]) oval(c, silver, x, 4, 3);
        line(c, white, 2, [-5, 0], [9, 0]);
      },
    ],
  },
  {
    id: "wound",
    color: "#ff9294",
    duration: 2150,
    words: {
      es: [
        "herida",
        "heridas",
        "herido",
        "heridos",
        "cicatriz",
        "cicatrices",
        "herir",
        "me hieres",
        "me heriste",
        "me herías",
      ],
      ca: [
        "ferida",
        "ferides",
        "ferit",
        "ferits",
        "cicatriu",
        "cicatrius",
        "em fereixes",
        "ferir",
      ],
      en: ["wound", "wounds", "wounded", "scar", "scars", "injury"],
      ja: [
        "傷",
        "きず",
        "傷跡",
        "きずあと",
        "傷ついた",
        "負傷",
        "傷つく",
        "きずつく",
        "傷ついて",
        "きずついて",
        "きずついた",
      ],
    },
    scenes: [
      function bandage({ c, t }) {
        const heal = ease(0.13, 0.57, t);
        line(c, coral, 6, [-23, 10], [-7, -2], [0, 4], [20, -9]);
        layer(c, 0, -16 + 16 * heal, 0.12 - 0.53 * heal, () => {
          box(c, "#e79d74", -32, -10, 64, 20, 9);
          box(c, "#ffcc91", -31, -10, 62, 17, 8);
          box(c, white, -13, -11, 26, 22, 4);
          box(c, coral, -3, -8, 6, 16);
          box(c, coral, -8, -3, 16, 6);
          for (const s of sides)
            for (let i = 0; i < 3; i++)
              oval(c, "#ac694c", s * (17 + 4 * i), i % 2 ? 2 : -2, 1.4);
        });
        glint(c, 29, -8, 8 * beat(t, 0.61, 0.21), gold);
      },
      function stitches({ c, t, ink }) {
        const sting = beat(t, 0.23, 0.17),
          heal = ease(0.2, 0.87, t);
        ink({ rotate: -0.046 * sting, y: -0.033 * sting });
        layer(c, 0, 0, -0.17 + 0.06 * sting, () => {
          box(c, "#d88366", -39, -12, 69, 29, 10);
          box(c, skin, -39, -13, 69, 26, 10);
          box(c, blue, -47, -18, 18, 36, 5);
          box(c, sky, -36, -18, 8, 36, 3);
          line(c, "#bd715d", 3, [23, -7], [25, 8]);
          oval(c, "#ef9e79", 33, 0, 15, 14);
          for (let i = 0; i < 4; i++) {
            const x = 39 - 1.2 * Math.abs(i - 1),
              y = -9 + 6.4 * i;
            box(c, "#ac6254", x - 3, y - 4, 13, 9, 4);
            box(c, skin, x - 3, y - 4, 12, 7, 4);
          }
          line(c, "#ad6152", 10, [23, -8], [29, -15, 39, -12]);
          line(c, skin, 8, [23, -9], [29, -15, 39, -13]);
          const cut = 8 - 6 * heal;
          shape(
            c,
            "#e84956",
            [-23, 0],
            [-9, -cut, -3, -cut, 1, -cut],
            [18, 1],
            [4, cut, -4, cut, -11, cut],
          );
          line(c, "#a32e47", 2.7, [-20, 0], [-11, -1], [-3, 1], [14, 0]);
          for (let i = 0; i < 4; i++) {
            const x = -15 + i * 8,
              u = ease(0.1 + 0.15 * i, 0.35 + 0.15 * i, t);
            if (u > 0)
              line(
                c,
                plum,
                3,
                [x - 2, -7],
                [x - 4 * sin(PI * u), -7 + 6 * u, x - 2 + 4 * u, -7 + 14 * u],
              );
          }
        });
        for (const s of sides) {
          const x = -3 + 16 * s;
          line(
            c,
            coral,
            3,
            [x, -17],
            [x + s * (4 + 4 * sting), -21 - 5 * sting],
          );
        }
        glint(c, 16, 17, 7 * beat(t, 0.78, 0.16), gold);
      },
    ],
  },
  {
    id: "chain",
    color: "#adcbe3",
    duration: 2210,
    words: {
      es: [
        "cadena",
        "cadenas",
        "encadenado",
        "encadenada",
        "encadenados",
        "me encadenas",
      ],
      ca: [
        "cadena",
        "cadenes",
        "encadenat",
        "encadenada",
        "encadenats",
        "m’encadenes",
      ],
      en: ["chain", "chains", "chained", "shackles"],
      ja: ["鎖", "くさり", "チェーン", "足かせ", "足枷"],
    },
    scenes: [
      function links({ c, t }) {
        const tug = beat(t, 0.45, 0.25) + 0.63 * beat(t, 0.76, 0.14);
        for (let i = -2; i <= 2; i++) {
          const x = i * (18 + 2 * tug),
            y = (13 - 6 * i * i) * (1 - tug);
          layer(c, x, y, -i * 0.37 * (1 - tug), () => {
            const h = i % 2 ? 4 + 2 * tug : 10;
            ring(c, i % 2 ? steel : silver, 5, 0, 0, 13, h);
            line(c, white, 2, [-8, -h + 2], [-5, -h, 1, -h]);
          });
        }
      },
      function shackle({ c, t }) {
        const swing = sin(8 * t);
        layer(c, 0, -20, 0.87 * swing, () => {
          for (let i = 0; i < 4; i++)
            ring(c, silver, 3, 0, 8 * i, 3 + (i % 2), 6);
          oval(c, "#485172", 0, 34, 15);
          oval(c, "#7280a2", -3, 30, 10, 8, -0.33);
          line(c, white, 2.4, [-10, 30], [-8, 25, -3, 25]);
        });
        box(c, steel, -17, -25, 34, 9, 4);
        for (const x of [-10, 10]) oval(c, dark, x, -20, 2.2);
      },
    ],
  },
  {
    id: "prison",
    color: "#a7c4d8",
    duration: 2280,
    words: {
      es: [
        "prisión",
        "cárcel",
        "preso",
        "encarcelado",
        "entre rejas",
        "prisionero",
        "prisionera",
        "encarcelada",
        "prisiones",
        "cárceles",
      ],
      ca: [
        "presó",
        "presons",
        "empresonat",
        "empresonada",
        "entre reixes",
        "presoner",
        "presonera",
      ],
      en: [
        "prison",
        "jail",
        "prisoner",
        "prisoners",
        "behind bars",
        "prisons",
        "imprisoned",
      ],
      ja: ["刑務所", "けいむしょ", "牢獄", "ろうごく", "囚人", "しゅうじん"],
    },
    scenes: [
      function barred({ c, t, fran }) {
        const slam = ease(0.1, 0.4, t);
        box(c, "#32355c", -34, -24, 68, 48);
        fran(5 * sin(t * 8), 1 + 3 * beat(t, 0.41, 0.12), 0.92, 0.11, "sad");
        layer(c, 0, -6 * (1 - slam), 0, () => {
          for (let i = -2; i < 2; i++) box(c, steel, 17 * i + 6, -23, 4, 46);
          for (const y of [-24, 19]) box(c, silver, -36, y, 72, 6);
          for (const s of sides) oval(c, skin, s * 10, 11, 5, 6);
        });
      },
      function cage({ c, t }) {
        layer(c, 0, -18, 0.25 * sin(t * 8), () => {
          ring(c, gold, 3, 0, -5, 5);
          line(c, "#b48055", 3, [-17, 32], [18, 32]);
          layer(c, 6 * sin(turn * t), 24 - 5 * beat(t, 0.39, 0.12), 0, () => {
            oval(c, mint, 0, 0, 10, 9);
            oval(c, blue, -6, 3, 7, 4, -0.33);
            oval(c, dark, 4, -2, 2);
            shape(c, orange, [9, -3], [16, 0], [9, 2]);
          });
          for (let i = -2; i <= 2; i++)
            line(c, gold, 2.5, [0, 0], [11 * i, 0, 11 * i, 15], [11 * i, 39]);
          box(c, orange, -25, 38, 50, 6, 2);
        });
      },
    ],
  },
  {
    id: "king",
    color: "#f8c660",
    duration: 2320,
    words: {
      es: ["rey", "reyes", "monarca"],
      ca: ["rei", "reis", "monarca"],
      en: ["king", "kings", "monarch"],
      ja: ["王", "国王", "王様", "おうさま", "キング", "こくおう"],
    },
    scenes: [
      function sovereign({ c, t }) {
        const nod = beat(t, 0.52, 0.22),
          tilt = sin(turn * t);
        shape(c, "#ba3659", [-30, 25], [-24, 8, 24, 8, 30, 25]);
        for (const s of sides) {
          oval(c, white, 17 * s, 18, 11, 6, -s * 0.35);
          for (const x of [18, 24]) oval(c, dark, x * s, 22 - x * 0.19, 1.45);
        }
        layer(c, 3 * tilt, 3 + 4.5 * nod, 0.16 * tilt + 0.11 * nod, () => {
          oval(c, "#904137", 0, 1, 20, 18);
          oval(c, skin, 0, -3, 17, 13);
          for (const s of sides) {
            oval(c, skin, s * 17, -1, 4, 5);
            oval(c, dark, s * 7, -2, 2.1, 3.1 - 2.55 * nod);
            line(c, "#743535", 2.3, [s * 5, -7], [s * 10, -8 + 1.6 * nod]);
            oval(c, "#703436", s * 7, 5, 9, 3.7, s * (0.26 - 0.45 * nod));
          }
          line(c, "#e18b56", 2.8, [-3, 11], [1, 16, 6, 10]);
          crown(c, 0, -13 - 2 * tilt, 0.84);
          glint(c, 1, -14, 6 * beat(t, 0.73, 0.16));
        });
        oval(c, gold, 0, 23, 4.8);
        oval(c, coral, 0, 23, 2.6);
      },
      function throne({ c, t }) {
        const fall = ease(0.09, 0.46, t),
          squash = beat(t, 0.46, 0.06);
        const bounce = beat(t, 0.565, 0.105) + 0.32 * beat(t, 0.74, 0.07);
        box(c, orange, -23, -24, 46, 43, 10);
        box(c, "#a03a68", -19, -22, 38, 38, 9);
        for (const s of sides) {
          box(c, gold, s * 25 - 4, 2, 8, 24);
          oval(c, gold, s * 25, 0, 6);
        }
        box(c, coral, -21, 5 + 3 * squash, 42, 11 - 3 * squash, 4);
        box(c, gold, -24, 14, 48, 5);
        layer(
          c,
          6 * (1 - fall),
          -15 + 15 * fall - 8 * bounce + 3 * squash,
          0.36 * (1 - fall) - 0.24 * bounce,
          () => {
            c.scale(1 + 0.13 * squash, 1 - 0.12 * squash);
            crown(c, 0, 0, 0.8);
          },
        );
        glint(c, 13, -11, 8 * beat(t, 0.79, 0.15));
      },
    ],
  },
  {
    id: "queen",
    color: "#ef9cdd",
    duration: 2280,
    words: {
      es: ["reina", "reinas", "emperatriz"],
      ca: ["reina", "reines", "emperadriu"],
      en: ["queen", "queens", "empress"],
      ja: ["女王", "じょおう", "王妃", "おうひ", "クイーン"],
    },
    scenes: [
      function regent({ c, t }) {
        const turnHead = sin(turn * t),
          smile = beat(t, 0.59, 0.21);
        shape(c, "#ae6cd4", [-28, 26], [-21, 7, 21, 7, 28, 26]);
        for (const s of sides) {
          oval(c, "#f1e3ff", 17 * s, 11, 10, 16, s * 0.5);
          oval(c, white, 20 * s, 12, 5, 11, s * 0.53);
        }
        layer(c, 4 * turnHead, 4 - 2 * smile, 0.17 * turnHead, () => {
          oval(c, "#633f85", 0, 0, 22, 19);
          oval(c, skin, 0, -1, 15, 15);
          eyes(c, t, 6, -2);
          line(c, coral, 2.6, [-3, 5], [0, 7 + 3 * smile, 3, 5]);
          for (const s of sides) {
            oval(c, rose, 10 * s, 3, 3.4, 2);
            oval(c, "#533761", s * 10, -12, 12, 6, s * 0.56);
            const x = s * 16 + 4 * sin(11 * t);
            line(c, gold, 2, [s * 16, 2], [x, 9]);
            oval(c, mint, x, 9, 3.2, 4.5);
            oval(c, white, x - 1, 8, 1.5);
            shape(
              c,
              gold,
              [s * 13, -10],
              [s * 17, -22],
              [s * 8, -17],
              [0, -26],
              [0, -10],
            );
            oval(c, white, s * 17, -22, 2.5);
          }
          oval(c, white, 0, -26, 2.6);
          line(c, orange, 2.7, [-13, -10], [0, -7, 13, -10]);
          shape(c, "#139b97", [0, -24], [6, -16], [0, -9], [-6, -16]);
          shape(c, mint, [0, -24], [0, -9], [-6, -16]);
          glint(c, 3, -19, 6 * beat(t, 0.44, 0.17));
        });
        for (let j = -3; j <= 3; j++)
          oval(c, white, j * 4.6, 22 - 0.51 * j * j, 2.45);
        oval(c, mint, 0, 23, 3.7);
      },
      function regalia({ c, t, ink }) {
        const ride = ease(0.01, 0.99, t),
          bounce = sin(26 * t);
        const wave = sin(18 * t),
          lift = ease(0.06, 0.29, t) - ease(0.74, 0.96, t);
        ink({ x: 0.04 * (ride - 0.5), y: 0.018 * bounce });
        layer(c, -10 + 20 * ride, 0, 0, () => {
          layer(c, 0, bounce, 0, () => {
            shape(
              c,
              "#b13e79",
              [-33, -3],
              [-36, -16, -21, -17, -19, -6],
              [-15, 6, 15, 17, 33, -2],
              [30, 18, -20, 24, -28, 15],
            );
            line(c, gold, 3, [-34, -8], [-34, -15, -27, -15, -23, -13]);
            shape(c, "#b476fa", [-24, 12], [-16, -8, 3, -13, 12, 11]);
            oval(c, "#77365d", -6, -5, 16, 16);
            oval(c, "#a4495d", -20, -10, 7);
            oval(c, skin, -4, -5, 11, 10);
            shape(
              c,
              "#77365d",
              [-16, 1],
              [-24, -14, -4, -24, 7, -9],
              [-5, -8, -7, -13, -7, -13],
              [-9, -8, -12, -9, -16, 1],
            );
            for (const s of sides) {
              oval(
                c,
                dark,
                -2 + 4.8 * s,
                -6,
                1.7,
                2.4 - 1.8 * beat(t, 0.66, 0.056),
              );
              oval(c, rose, -2 + 7 * s, -2, 2.6, 1.5);
            }
            line(c, plum, 1.9, [-4, -1], [-2, 2, 1, -1]);
            for (const side of sides) {
              oval(c, white, -5 + 11 * side, 0.5, 2.1, 2.8);
              oval(c, "#e7c7ff", -6 + 12 * side, 7, 5, 4);
            }
            for (let i = -2; i <= 2; i++)
              oval(c, white, -5 + i * 3.5, 7.6 - i * i * 0.5, 1.55);
            crown(c, -6, -18, 0.54);
            shape(c, mint, [-6, -25], [-3, -20], [-6, -16], [-9, -20]);
            line(c, "#cb87ff", 7, [3, 8], [11, 7], [16, 1]);
            layer(c, 16, 4 - 5 * lift, 0.91 * (1 - lift) + 0.48 * wave, () => {
              line(c, white, 6, [0, 2], [0, -9]);
              oval(c, white, 0, -10, 5, 6);
              line(c, white, 4, [-2, -7], [-6, -12]);
              line(c, gold, 3, [-3, -4], [3, -4]);
            });
            shape(
              c,
              "#fb668a",
              [-34, 4],
              [17, 14, 36, -4],
              [36, 13, 25, 18],
              [0, 23, -35, 15],
            );
            line(c, gold, 3.6, [-33, 4], [13, 14, 35, -3], [39, -9, 33, -9]);
            oval(c, gold, 0, 13, 5);
            oval(c, mint, 0, 13, 3);
          });
          for (const s of sides)
            layer(c, 23 * s, 18, 8 * ride, () => {
              oval(c, plum, 0, 0, 10);
              ring(c, gold, 3.3, 0, 0, 10);
              rays(c, 0, 0, 8, 6, orange);
              oval(c, white, 0, 0, 3);
            });
        });
      },
    ],
  },
  {
    id: "hero",
    color: "#ffe071",
    duration: 2130,
    words: {
      es: [
        "héroe",
        "héroes",
        "mi heroína",
        "heroínas",
        "superhéroe",
        "superhéroes",
      ],
      ca: ["heroi", "herois", "heroïnes", "la meva heroïna", "superheroi"],
      en: ["hero", "heroes", "heroine", "superhero", "heroines", "superheroes"],
      ja: ["英雄", "えいゆう", "勇者", "ゆうしゃ", "ヒーロー", "ヒロイン"],
    },
    scenes: [
      function cape({ c, t, fran }) {
        const dash = ease(0.13, 0.8, t);
        layer(c, -4 + 19 * dash, 4 - 10 * dash, 0, () => {
          shape(
            c,
            coral,
            [2, 3],
            [-19, 3, -23, -9, -48, 1 + 5 * sin(19 * t)],
            [-36, 7],
            [-47, 14],
            [-10, 24, 0, 12],
          );
          line(c, orange, 3, [-4, 9], [-27, 6, -34, 10]);
          fran(4, 0, 0.85, 0.3, "wink");
          line(c, blue, 8, [16, 8], [30, -6]);
          oval(c, skin, 31, -8, 6);
          oval(c, gold, 5, 10, 4);
        });
      },
      function medal({ c, t, ink }) {
        const rush = ease(0.1, 0.85, t),
          bob = sin(18 * t),
          hug = ease(0.18, 0.52, t);
        ink({ x: 0.05 * (rush - 0.5), rotate: 0.02 * bob });
        for (let j = 0; j < 3; j++)
          flame(c, -44 + 13 * j, 22, 1.38 + 0.5 * sin(15 * t + 2 * j), t + j);
        layer(c, -11 + 29 * rush, 1.7 * bob, -0.06 + 0.04 * bob, () => {
          box(c, "#784346", -20, -2, 11, 25, 4);
          box(c, "#e44535", -16, 2, 32, 24, 7);
          box(c, gold, -16, 15, 32, 6);
          oval(c, "#4d3541", -2, -6, 19, 17);
          oval(c, skin, 0, -6, 15, 14);
          eyes(c, t, 6, -6);
          line(c, plum, 2.4, [-3, 0], [0, 4, 5, -1]);
          shape(c, "#ed413b", [-17, -12], [-17, -33, 17, -33, 17, -12]);
          box(c, "#ff6a35", -23, -15, 46, 7, 3);
          box(c, gold, -22, -14, 43, 3);
          shape(
            c,
            gold,
            [-7, -22],
            [0, -26],
            [7, -22],
            [6, -16],
            [0, -11],
            [-6, -16],
          );
          oval(c, white, 0, -19, 2.7);
          layer(c, 26 - 7 * hug, 10 - 4 * hug, -0.22 + 0.21 * hug, () => {
            oval(c, silver, 0, 9, 9, 10);
            shape(
              c,
              white,
              [-11, 2],
              [-12, -13],
              [-5, -8],
              [5, -8],
              [12, -13],
              [11, 3],
              [8, 12, -10, 12, -11, 2],
            );
            for (const s of sides) {
              oval(c, dark, s * 5, 0, 1.8, 2.6 - 2 * beat(t, 0.72, 0.1));
              line(c, steel, 1.6, [s * 7, 4], [s * 14, 3]);
            }
            oval(c, coral, 0, 3, 2, 1.6);
            line(c, white, 4, [9, 14], [17, 15, 16, 5]);
          });
          line(c, "#b83038", 10, [-9, 12], [-8, 23, 3, 21, 13, 18]);
          line(c, gold, 7, [5, 18], [7, 24]);
          line(c, dark, 8, [11, 19], [20, 17]);
          const joy = beat(t, 0.67, 0.24);
          layer(c, 32, -8 - 10 * joy, 0, () => {
            c.scale(joy, joy);
            shape(
              c,
              coral,
              [0, 6],
              [-14, -3, -4, -10, 0, -5],
              [5, -10, 13, -3, 0, 6],
            );
          });
        });
      },
    ],
  },
  {
    id: "enemy",
    color: "#db7195",
    duration: 2060,
    words: {
      es: ["enemigo", "enemigos", "enemiga", "enemigas", "rival", "rivales"],
      ca: ["enemic", "enemics", "enemiga", "enemigues", "rival", "rivals"],
      en: ["enemy", "enemies", "rival", "rivals", "foe", "foes"],
      ja: ["敵", "敵同士", "宿敵", "しゅくてき", "ライバル", "てきどうし"],
    },
    scenes: [
      function rivals({ c, t }) {
        const stare = beat(t, 0.54, 0.34);
        mirror(c, (s) =>
          layer(c, 31 - 8 * stare, 1, -0.14 * stare, () => {
            const color = s > 0 ? coral : blue,
              ear = s > 0 ? rose : sky;
            const flick = 3 * beat(t, s > 0 ? 0.26 : 0.72, 0.13);
            shape(
              c,
              color,
              [-16, -2],
              [-17, -17 + flick],
              [-7, -12],
              [5, -12],
              [16, -21 + flick],
              [17, -1],
              [22, 21, -14, 24, -17, 7],
            );
            shape(c, ear, [6, -10], [14, -16 + flick], [14, -5]);
            line(c, dark, 2.7, [11, -1], [17, -2]);
            line(c, dark, 2.7, [12, 4], [17, 5]);
            shape(
              c,
              white,
              [-13, 0],
              [4, -7 - 2 * stare],
              [3, 10, -12, 5, -13, 0],
            );
            oval(c, dark, -7 - 2 * stare, 1, 2.3, 3);
            line(c, dark, 2.2, [-14, -1], [3, -8 - 2 * stare]);
            oval(c, white, -9, 10, 10, 5);
            shape(c, plum, [-19, 6], [-12, 6], [-16, 10]);
            line(c, plum, 2, [-14, 12], [-10, 8, -6, 12]);
            for (const y of [8, 11])
              line(c, silver, 1.8, [-3, y], [9, 2 * y - 8]);
          }),
        );
        layer(c, 0, 0, 0.18 * sin(21 * t), () => {
          c.scale(0.86 + 0.14 * stare, 0.75 + 0.45 * stare);
          shape(
            c,
            gold,
            [-1, -19],
            [6, -21],
            [0, -6],
            [6, -8],
            [-3, 16],
            [-1, -1],
            [-6, 0],
          );
        });
      },
      function pirate({ c, t }) {
        const rock = sin(10 * t),
          wind = sin(15 * t);
        const near = ease(0.04, 0.59, t) - 0.45 * ease(0.65, 0.92, t);
        for (const s of sides)
          layer(
            c,
            s * (33 - 7 * near),
            4 + 2 * rock * s,
            0.11 * rock * s,
            () => {
              c.scale(-s * 0.73, 0.87);
              line(c, "#c68554", 4, [0, 15], [0, -25]);
              shape(
                c,
                s > 0 ? coral : sky,
                [0, -25],
                [-20, -24 + 2 * wind],
                [-11, -21 + wind],
                [-20, -18],
                [0, -18],
              );
              line(c, orange, 3.4, [-24, -17], [24, -17]);
              shape(
                c,
                s > 0 ? "#625783" : blue,
                [-24, -17],
                [21, -17],
                [33 + 7 * wind, 6, 18, 6],
                [-25, 6],
                [-15 + 6 * wind, -6, -24, -17],
              );
              layer(c, 3 + 3 * wind, -7, 0.07 * rock, () => {
                if (s < 0) {
                  shape(
                    c,
                    white,
                    [0, -10],
                    [4, -3],
                    [13, -3],
                    [6, 2],
                    [8, 10],
                    [0, 6],
                    [-8, 10],
                    [-6, 2],
                    [-13, -3],
                    [-4, -3],
                  );
                  return;
                }
                oval(c, white, 0, 0, 10, 8);
                box(c, white, -5, 4, 10, 6);
                for (const s of sides) oval(c, dark, s * 4, 0, 2.8);
                shape(c, plum, [0, 3], [-2, 6], [2, 6]);
              });
              shape(c, "#b25d48", [-38, 7], [31, 7], [23, 22], [-25, 22]);
              line(c, gold, 3, [-34, 8], [30, 8]);
              for (let i = -1; i <= 1; i++) oval(c, plum, i * 12, 15, 3);
            },
          );
        for (const s of sides) {
          const bounce =
            beat(t, s > 0 ? 0.19 : 0.5, 0.18) +
            beat(t, s > 0 ? 0.81 : 1.12, 0.17);
          for (let i = 0; i < 2; i++)
            if (bounce > 0)
              oval(
                c,
                sky,
                s * (34 + 8 * bounce + i * 4),
                17 - 8 * bounce + i * 4,
                2 * bounce,
                4 * bounce,
                0.77 * s,
              );
        }
        const clash = beat(t, 0.56, 0.22);
        layer(c, 0, -7, 0, () => {
          c.scale(0.6 + 0.6 * clash, 0.6 + 0.6 * clash);
          shape(
            c,
            gold,
            [-3, -18],
            [7, -18],
            [1, -4],
            [7, -5],
            [-6, 13],
            [-2, 0],
            [-9, 1],
          );
        });
        line(c, blue, 5, [-56, 21], [-29, 28, -3, 22 + rock], [17, 18, 56, 23]);
        line(
          c,
          sky,
          2.7,
          [-56, 19],
          [-25, 25 + 3 * rock, -4, 20 + rock],
          [17, 16, 56, 21],
        );
      },
    ],
  },
  {
    id: "power",
    color: "#78f9b8",
    duration: 2110,
    words: {
      es: [
        "poderes",
        "el poder",
        "tu poder",
        "poderío",
        "potencia",
        "energía",
        "mi poder",
        "su poder",
      ],
      ca: [
        "poders",
        "el poder",
        "el teu poder",
        "potència",
        "energia",
        "el meu poder",
        "el seu poder",
      ],
      en: ["power", "powers", "energy", "powered"],
      ja: [
        "パワー",
        "エネルギー",
        "権力",
        "けんりょく",
        "威力",
        "魔力",
        "まりょく",
      ],
    },
    scenes: [
      function charge({ c, t, ink }) {
        const surge = beat(t, 0.43, 0.22) + 0.73 * beat(t, 0.72, 0.19),
          raise = ease(0.06, 0.35, t) - ease(0.75, 0.95, t);
        ink({ scale: 1 + 0.065 * surge, y: -0.04 * raise });
        layer(c, 0, 4 - 6 * raise, 0, () => {
          shape(c, "#764fa9", [-10, 5], [-19, 22], [19, 22], [10, 5]);
          oval(c, "#8c62d3", 0, -3, 18, 17);
          oval(c, skin, 0, -2, 14, 12);
          shape(
            c,
            "#583482",
            [-15, -10],
            [0, -6],
            [15, -10],
            [13, 1],
            [6, 4],
            [0, 1],
            [-6, 4],
            [-13, 1],
          );
          for (const s of sides) {
            shape(
              c,
              white,
              [s * 2, -3],
              [s * 11, -6],
              [s * 10, 1, s * 4, 0, s * 2, -3],
            );
            line(c, "#9269dc", 9, [s * 10, 10], [s * 26, 12 - 12 * raise]);
            oval(c, gold, s * 23, 13 - 11 * raise, 3, 6);
            oval(c, skin, s * 29, 12 - 12 * raise, 5);
            layer(c, s * (36 + 8 * surge), 10 - 12 * raise, 0, () => {
              c.scale(s * (0.59 + 0.48 * surge), 0.59 + 0.48 * surge);
              shape(
                c,
                "#39bbcd",
                [-7, -5],
                [-14, -15],
                [-3, -12],
                [1, -25],
                [7, -12],
                [16, -16],
                [12, -5],
                [18, 1],
                [11, 6],
                [14, 16],
                [4, 12],
                [-2, 19],
                [-4, 8],
                [-14, 9],
                [-10, 0],
              );
              oval(c, mint, 1, -1, 12);
              shape(
                c,
                white,
                [-1, -12],
                [8, -12],
                [2, -3],
                [9, -4],
                [-4, 12],
                [-1, 2],
                [-8, 2],
              );
            });
          }
          line(c, plum, 2, [-3, 5], [0, 7, 3, 4]);
          shape(
            c,
            gold,
            [-1, 10],
            [6, 10],
            [2, 15],
            [5, 15],
            [-4, 21],
            [-1, 17],
            [-5, 17],
          );
        });
      },
      function levitate({ c, t, ink }) {
        const force = ease(0.04, 0.37, t) - ease(0.76, 0.97, t);
        const lift = ease(0.115, 0.435, t) - ease(0.73, 0.94, t);
        const wave = sin(17 * t),
          surge = beat(t, 0.465, 0.18) + beat(t, 0.695, 0.125);
        ink({ y: -0.074 * lift, scale: 1 + 0.044 * surge });
        oval(c, "#544969", 34, 26, 20 - 6 * lift, 3);
        layer(c, -31, 1 - force * 3, 0, () => {
          shape(
            c,
            "#c03355",
            [-8, 6],
            [-23, 7, -17, 13, -28, 16 - 9 * force],
            [-27, 23, -12, 26, 1, 22],
            [8, 11],
          );
          shape(
            c,
            coral,
            [-10, 8],
            [-18, 12, -18, 22 - 7 * force, -26, 19 - 6 * force],
            [-22, 26, -15, 22, -8, 19],
          );
          box(c, blue, -11, 7, 23, 21, 4);
          shape(c, sky, [-6, 11], [9, 11], [3, 22]);
          shape(
            c,
            gold,
            [1, 11],
            [7, 11],
            [3, 16],
            [7, 16],
            [-2, 25],
            [0, 19],
            [-4, 19],
          );
          oval(c, skin, 0, -4, 17, 15);
          shape(
            c,
            "#33265f",
            [-16, 1],
            [-24, -10, -14, -22, -4, -20],
            [2, -25 - force * 2],
            [6, -21],
            [17, -23 - force * 2],
            [15, -17],
            [22, -16],
            [19, -7, 9, -7, 0, -11],
            [-6, -4, -9, -5, -10, -8],
            [-11, 0],
          );
          line(c, "#8465d7", 3, [-14, -11], [-10, -16, -6, -15]);
          for (const s of sides) {
            const x = s * 7 + 3;
            oval(c, "#31d5f4", x, -3, 4 + 2 * force, 3 + force, 0.24 * -s);
            oval(c, white, x, -3, 2 + 2 * force, 2, 0.24 * -s);
          }
          line(c, plum, 2, [2, 5], [5, 3, 8, 5]);
          line(c, blue, 8, [-9, 13], [-15, 19]);
          oval(c, skin, -16, 20, 5);
          const y = 15 - 14 * force;
          line(c, blue, 9, [10, 14], [24, y + 5]);
          line(c, gold, 4, [19, y + 3], [23, y + 9]);
          layer(c, 27, y, -0.35 * force, () => {
            oval(c, skin, 0, 0, 6, 7);
            for (let i = 0; i < 3; i++)
              line(
                c,
                skin,
                3,
                [-4 + 4 * i, -2],
                [-6 + 5 * i, -9 + (i % 2) * -2],
              );
            line(c, skin, 3.5, [3, 2], [9, -2]);
          });
        });
        const y = 11 - 21 * lift + 2 * wave * lift,
          x = 35 + 2 * cos(12 * t) * lift;
        if (force > 0.05) {
          const dy = 16 - 17 * force,
            elbow = dy - 3 + wave * 3;
          line(
            c,
            "#3668ff",
            5,
            [0, dy],
            [11, elbow],
            [8, elbow - 8],
            [x - 14, y - 1],
          );
          line(
            c,
            sky,
            2.6,
            [0, dy],
            [11, elbow],
            [8, elbow - 8],
            [x - 14, y - 1],
          );
        }
        layer(c, x, y, 0.26 * wave * lift, () => {
          const rock = [
            [-17, 8],
            [-20, -3],
            [-12, -13],
            [5, -14],
            [18, -5],
            [18, 8],
            [7, 14],
            [-8, 14],
          ];
          path(c, "#73618c", sky, 1 + 3 * force, ...rock);
          shape(
            c,
            "#c9b3d3",
            rock[1],
            rock[2],
            rock[3],
            rock[4],
            [4, -3],
            [-6, -5],
          );
          shape(c, "#524568", [4, -3], rock[4], rock[5], rock[6], [-3, 9]);
          line(c, "#443451", 2.3, [-11, -10], [-5, -4], [-10, 2]);
          if (force > 0.22) line(c, sky, 2, [0, 10], [7, 4], [5, 1], [12, -4]);
        });
        for (const s of sides) {
          const u = (5 * t + 0.19 * s + 1) % 1;
          layer(c, x + s * 14, y + 11 + 7 * u * lift, 4 * u * s, () =>
            box(c, steel, -3, -3, 6, 6, 1),
          );
          glint(c, x + s * 21, y + 9 * s, force * (3 + 3 * surge), white);
        }
      },
    ],
  },
];

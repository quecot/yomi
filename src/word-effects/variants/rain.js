const { sin, cos, PI } = Math;
const turn = 2 * PI;
const ivory = "#fffae7",
  navy = "#193354",
  ice = "#8cecff",
  gold = "#ffcf57";
const ease = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const beat = (t, m, r) => 1 - ease(0, r, Math.abs(t - m));
function layer(c, x, y, angle, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  draw();
  c.restore();
}
function path(c, fill, stroke, width, start, ...parts) {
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
    c.lineWidth = width;
    c.stroke();
  }
}
const shape = (c, color, ...segments) => path(c, color, null, 0, ...segments);
const line = (c, color, width, ...segments) =>
  path(c, null, color, width, ...segments);
function oval(c, color, x, y, w, h = w, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, turn);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function drop(c, x, y, size, tilt = 0) {
  layer(c, x, y, tilt, () => {
    c.scale(size, size);
    shape(
      c,
      "#64cdff",
      [0, -7],
      [2, -3, 5, 0, 5, 3],
      [5, 9, -5, 9, -5, 3],
      [-5, 0, -2, -3, 0, -7],
    );
    oval(c, ivory, -1.8, 2, 1.15, 2, 0.3);
  });
}
function twinkle(c, x, y, r, color = ivory) {
  shape(
    c,
    color,
    [x, y - r],
    [x + r * 0.13, y - r * 0.15, x + r * 0.8, y],
    [x + r * 0.13, y + r * 0.15, x, y + r],
    [x - r * 0.13, y + r * 0.15, x - r * 0.8, y],
    [x - r * 0.13, y - r * 0.15, x, y - r],
  );
}

function wellington({ c, t, ink }) {
  const hit = ease(0.08, 0.34, t),
    rebound = beat(t, 0.57, 0.19),
    press = beat(t, 0.37, 0.1);
  const exit = ease(0.77, 1, t);
  ink({ y: 0.052 * press - 0.026 * rebound, scaleY: 1 - 0.1 * press });
  oval(c, "#2768a9", 2, 19, 40 + 8 * press, 7);
  oval(c, "#6dd9f7", -1, 18, 34 + 7 * press, 5);
  line(c, "#dbffff", 2, [-28, 20], [-22, 22, -9, 21]);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const age = ease(0.29 + j * 0.045, 0.64 + 0.11 * j, t),
        arc = sin(PI * age);
      drop(
        c,
        side * (16 + age * (39 - j * 7)),
        17 - arc * (24 + 9 * j),
        (0.9 - j * 0.1) * arc,
        side * (0.9 - 1.6 * age),
      );
    }
  }
  layer(
    c,
    -6 + 8 * hit + 12 * exit,
    17 - 18 * (1 - hit) - 3 * rebound - 15 * exit,
    0.27 * (1 - hit) - 0.22 * rebound + 0.26 * exit,
    () => {
      c.scale(1 + 0.08 * press, 0.52 + 0.48 * hit - 0.12 * press - 0.44 * exit);
      path(
        c,
        gold,
        "#9f523b",
        2,
        [-20, -39],
        [3, -39],
        [4, -19],
        [20, -15, 27, -13, 26, -5],
        [24, 0],
        [-19, 0],
        [-18, -19],
      );
      shape(
        c,
        "#ed8733",
        [-19, -32],
        [-11, -32],
        [-12, -15, -7, -10, 13, -6],
        [-19, -5],
      );
      box(c, "#fb7755", -23, -44, 29, 9, 3);
      box(c, "#ffe2b2", -18, -42, 13, 2.4, 1);
      box(c, "#e65352", -21, -6, 48, 8, 3);
      line(c, ivory, 3, [1, -15], [16, -13, 19, -10]);
      oval(c, ivory, -6, -23, 4.2);
      oval(c, "#ff9961", -6, -23, 2.1);
    },
  );
}

function squall({ c, t, ink }) {
  const gust = sin(turn * (t - 0.13)),
    puff = beat(t, 0.4, 0.18);
  ink({ x: -gust * 0.04, rotate: -gust * 0.024 });
  layer(c, -7 * gust, 0, 0, () => {
    for (let i = 0; i < 6; i++) {
      const a = (i * 0.37 + 2.15 * t) % 1,
        x = -22 + i * 10 - a * 13;
      c.save();
      c.globalAlpha *= sin(PI * a);
      line(
        c,
        i % 2 ? ice : "#549dfa",
        3.7,
        [x, -5 + 23 * a],
        [x - 4, 3 + 23 * a],
      );
      c.restore();
    }
  });
  layer(c, 4 - 7 * gust, -9 + 1.3 * sin(turn * t * 2), -0.05 * gust, () => {
    c.scale(1 + 0.09 * puff, 1 - 0.1 * puff);
    shape(
      c,
      "#7985d6",
      [-30, 8],
      [-47, 6, -39, -12, -24, -9],
      [-22, -23, -1, -24, 6, -13],
      [21, -20, 28, -8, 27, -4],
      [42, -4, 43, 10, 28, 10],
      [-28, 10],
    );
    shape(
      c,
      "#cedffd",
      [-36, 3],
      [-40, -5, -33, -11, -22, -9],
      [-18, -24, 1, -19, 5, -11],
      [13, -16, 24, -11, 24, -3],
      [18, 6, 4, 4, -2, 2],
      [-13, 6, -25, 0, -36, 3],
    );
    line(c, ivory, 3, [-17, -10], [-12, -17, -5, -14]);
    for (const x of [-7, 6])
      line(c, navy, 2.8, [x - 3, -3], [x, -0.3, x + 3, -3]);
    oval(c, navy, 0, 1, 2.2, 2.2 + puff);
  });
  const trail = ease(0.22, 0.68, t);
  line(
    c,
    ice,
    2.3,
    [42 - 10 * trail, 11],
    [54 - 10 * trail, 11, 54 - 10 * trail, 4, 49 - 10 * trail, 5],
  );
}

function shelter({ c, t, ink }) {
  const run = ease(0.11, 0.55, t),
    fall = ease(0.56, 0.84, t);
  const dip = 5 * beat(t, 0.52, 0.24) - 2 * beat(t, 0.68, 0.1);
  const peek = ease(0.1, 0.43, t) - beat(t, 0.8, 0.16) * 0.72;
  ink({ rotate: dip * 0.006, y: 0.025 * fall * (1 - fall) });
  line(c, "#6dab60", 4, [-39, 22], [-32, -18, -24, -23, 3, -15]);
  shape(
    c,
    "#5bc584",
    [-22, -15],
    [-4, -29, 30, -21, 40, -8 + dip],
    [20, -9 + dip, 12, 1, -22, -15],
  );
  line(c, "#c6f777", 2.7, [-19, -16], [12, -18, 37, -9 + dip]);
  for (let i = 0; i < 3; i++)
    line(c, "#317565", 1.8, [-10 + i * 14, -15 + i], [-1 + i * 14, -10 + i]);
  drop(
    c,
    -10 + 49 * run,
    -24 + 10 * run * run + dip + 36 * fall,
    0.92 - 0.5 * fall,
    0.3 * run,
  );
  oval(c, "#476552", -4, 23, 30, 3);
  layer(c, -14 + 11 * ease(0, 0.84, t), 2, 0, () => {
    shape(
      c,
      "#ffd682",
      [-23, 19],
      [-4, 16, 4, 16, 12, 11],
      [12, 4, 21, 1, 22, 11],
      [24, 23, 6, 22, -23, 19],
    );
    layer(c, 9 + 10 * peek, 11 - 5 * peek, 0, () => {
      for (const s of [-1, 1]) {
        line(c, gold, 2.7, [s * 3, -2], [s * 6, -9]);
        oval(c, ivory, s * 6, -9, 3.1);
        oval(c, navy, s * 6 + 0.5, -9, 1.6);
      }
      oval(c, "#ffd682", 0, 1, 8, 7);
      line(c, "#964e36", 1.8, [0, 1], [2, 4, 5, 1]);
    });
    oval(c, "#a64263", -3, 7, 15, 14);
    oval(c, "#fb8465", -4, 5, 13, 12);
    line(
      c,
      "#ffdea0",
      3,
      [-14, 8],
      [-17, -6, 6, -8, 5, 5],
      [4, 15, -9, 13, -7, 5],
      [-6, 1, -1, 2, -2, 6],
    );
  });
}

function wiper({ c, t, ink }) {
  const angle = -1.04 + 2.08 * (ease(0.13, 0.62, t) - ease(0.65, 0.97, t));
  ink({ rotate: angle * 0.047 });
  path(
    c,
    "#214974",
    "#80bedb",
    3,
    [-48, 19],
    [-40, -19, -32, -23, -23, -23],
    [23, -23],
    [32, -23, 40, -19, 48, 19],
    [48, 24, -48, 24, -48, 19],
  );
  c.save();
  c.clip();
  shape(c, "#386491", [-45, 20], [-9, -26], [12, -26], [-20, 20]);
  line(c, "#649bc0", 4, [-10, 21], [19, -23]);
  for (let j = 0; j < 14; j++) {
    const x = ((j % 7) - 3) * 11 + (j > 6 ? 4 : 0),
      y = -15 + 19 * Math.floor(j / 7) + 4 * sin(24 * j) + 7 * t;
    const theta = Math.atan2(x, 22 - y);
    const swept = Math.abs(theta) < 1.03 && Math.hypot(x, y - 22) < 45;
    const a = swept ? 1 - ease(theta - 0.11, theta + 0.06, angle) : 1;
    drop(c, x, y, (0.6 + 0.18 * sin(j * 19)) * a, 0.07);
  }
  c.restore();
  layer(c, 0, 21, angle, () => {
    line(c, "#0f223c", 7, [0, 0], [0, -39]);
    line(c, "#f8b65d", 3.5, [0, 0], [0, -20]);
    line(c, "#d5eeff", 2, [2, -22], [2, -38]);
    oval(c, "#ff7459", 0, 0, 5);
    oval(c, ivory, 0, 0, 2);
  });
}

function adrift({ c, t, ink }) {
  const drift = ease(0.13, 0.9, t);
  ink({ x: 0.045 * (drift - 0.5), rotate: 0.037 * sin(turn * t) });
  for (const [x, y] of [
    [-31, -19],
    [45, -9],
    [-15, 14],
    [38, 20],
  ])
    twinkle(c, x, y, 2.8 + sin(x + t * turn), "#b1ceff");
  line(
    c,
    "#81a1ce",
    3,
    [-56, -1],
    [-49, 0, -41, 21, -27 - 14 * drift, 10 - 7 * drift],
  );
  layer(c, -6 + 26 * drift, 1 + 3 * cos(turn * t), -0.34 + 0.77 * drift, () => {
    line(c, "#81a1ce", 3, [-5, 7], [-14, 0, -19, 18, -21 - 4 * drift, 8]);
    box(c, "#6c82a9", -13, 0, 23, 15, 4);
    for (const s of [-1, 1]) {
      line(c, "#b6e2ff", 7, [s * 5, 10], [s * 8, 19]);
      line(
        c,
        ivory,
        7,
        [s * 7, 5],
        [s * 13, 9],
        [s * 18, 3 + s * 4 * sin(turn * t)],
      );
      line(c, "#f5946b", 4, [s * 7, 19], [s * 11, 18]);
    }
    box(c, ivory, -9, -1, 18, 16, 5);
    box(c, "#4977ad", -6, 5, 12, 6, 2);
    oval(c, "#ffa784", -3, 8, 1.7);
    oval(c, "#cedfff", 0, -8, 17, 14);
    oval(c, "#283457", -1, -8, 14, 11);
    oval(c, "#5481ba", -4, -11, 9, 5, -0.28);
    line(c, ivory, 2.5, [-11, -9], [-10, -14, -4, -15]);
    oval(c, ice, 6, -4, 1.8);
  });
}

function lastBird({ c, t, ink }) {
  const leave = ease(0.12, 0.58, t),
    settle = beat(t, 0.4, 0.17),
    turnHead = ease(0.31, 0.72, t);
  const sag = 9 - 5 * leave - 5 * settle;
  ink({ y: 0.035 * settle, rotate: -0.028 * turnHead });
  line(c, "#88a4ce", 2.7, [-54, 9], [0, 9 + 2 * sag, 54, 9]);
  layer(
    c,
    15 + 30 * leave,
    6 - 24 * leave - 5 * sin(PI * leave),
    -0.14 - 0.27 * sin(PI * leave),
    () => {
      const flap = sin(t * 38);
      c.globalAlpha *= 1 - ease(0.53, 1, leave);
      c.scale(1 - 0.42 * leave, 1 - 0.42 * leave);
      if (leave < 0.16)
        for (const x of [-3, 2])
          line(c, "#f7b96d", 2.2, [x, 4], [x, 10 - 4 * leave]);
      shape(c, "#cd655c", [-5, -2], [-17, -6 + 3 * flap], [-13, 2], [-4, 4]);
      oval(c, "#fba579", 0, 0, 10, 8);
      oval(c, "#ffe6bd", 2, 3, 7, 4.5);
      oval(c, "#ffb789", 6, -5, 7);
      oval(c, navy, 9, -6, 1.7);
      shape(c, gold, [12, -6], [19, -4], [12, -2]);
      layer(c, 0, -1, -0.45 + leave * (0.86 + 0.96 * flap), () => {
        shape(
          c,
          "#d35b62",
          [0, -3],
          [-6, -7, -13, -3, -15, -4],
          [-12, 4, -4, 6, 0, 1],
        );
        line(c, "#ffbe97", 1.3, [-4, 1], [-8, 1, -10, -1]);
      });
    },
  );
  layer(c, -12, 8 + sag, -0.07, () => {
    for (const x of [-4, 4]) line(c, "#e49b62", 3, [x, -7], [x, 0], [x + 3, 0]);
    shape(c, "#8796d9", [-9, -15], [-25, -8], [-20, -4], [-7, -7]);
    oval(c, "#a0b5e7", 0, -15, 15, 13);
    oval(c, "#e1edff", 5, -13, 9, 10);
    oval(c, "#586ab1", -6, -13, 10, 6, -0.38);
    layer(c, 3, -22 + 3 * turnHead, 0.53 * turnHead - 0.21, () => {
      oval(c, "#a9c5ff", 0, 0, 12, 11);
      shape(c, gold, [10, -3], [19, 0], [10, 3]);
      oval(c, navy, 4, 0, 2.6, 2.6 - 2.3 * beat(t, 0.68, 0.065));
      line(c, navy, 2, [0, -4], [5, -6]);
      const tear = ease(0.55, 0.96, t);
      if (tear > 0 && tear < 1)
        drop(c, 6, 3 + 15 * tear, 0.46 * sin(PI * tear));
    });
  });
}

function awake({ c, t, ink }) {
  const lit = beat(t, 0.5, 0.49);
  ink({ scale: 1 + 0.025 * lit });
  const moon = ease(0.08, 0.91, t);
  oval(c, "#ffe0a1", 30 + 5 * moon, -12 - 5 * moon, 10);
  oval(c, "#242e53", 34 + 5 * moon, -15 - 5 * moon, 9);
  layer(c, 39 - 33 * moon, -12 + 2 * sin(t * 10), 0, () => {
    c.globalAlpha *= 0.85;
    shape(
      c,
      "#7587bf",
      [-16, 3],
      [-18, -2, -14, -5, -8, -4],
      [-5, -12, 6, -10, 7, -4],
      [13, -5, 17, 1, 13, 3],
    );
    line(c, "#b7c9f3", 1.9, [-8, -4], [-5, -10, 3, -10, 6, -5]);
  });
  for (let i = 0; i < 3; i++) {
    const x = i * 30 - 45,
      y = [-11, -24, 2][i];
    box(c, ["#364569", "#506396", "#354363"][i], x, y, 29, 25 - y, 2);
    line(c, "#819aca", 2, [x - 1, y], [x + 29, y]);
    for (let j = 0; j < (i === 1 ? 3 : i === 0 ? 2 : 1); j++) {
      for (let k = 0; k < 2; k++) {
        const u = x + 4 + 12 * k,
          v = y + 5 + 14 * j;
        box(c, "#1a2948", u, v, 9, 9, 1);
        c.save();
        const alone = i === 1 && j === 1 && k === 1;
        const off = 0.045 + 0.056 * ((i * 4 + j * 2 + k) % 11);
        c.globalAlpha *= alone
          ? 0.74 + 0.26 * lit
          : 1 - ease(off, off + 0.17, t);
        if (alone) {
          const lean = sin(t * turn);
          box(c, "#ff9e60", u - 2, v - 2, 13, 13, 1);
          box(c, gold, u - 1, v - 1, 11, 11, 1);
          oval(c, navy, u + 4 + 1.6 * lean, v + 3.4, 2.9);
          oval(c, navy, u + 4 + 0.7 * lean, v + 8, 4.2, 2.6);
          line(c, "#ffdfaf", 1.6, [u - 3, v + 10], [u + 11, v + 10]);
        } else box(c, "#ffb58c", u, v, 9, 9, 1);
        c.restore();
      }
    }
  }
  line(c, "#92a7c7", 2, [-10, -25], [-10, -29], [-6, -27]);
  line(c, "#92a7c7", 2, [-10, -27], [-14, -29]);
}

function pinkyPromise({ c, t, ink }) {
  const join = ease(0.05, 0.41, t) - ease(0.78, 0.99, t),
    tug = beat(t, 0.56, 0.14);
  ink({ scaleX: 1 - 0.043 * tug, y: -0.032 * join });
  const brown = "#793749";
  for (const s of [-1, 1]) {
    const color = s < 0 ? "#ffcd9e" : "#ed9970";
    const hand = s < 0 ? "#c87c62" : "#ae5a4c";
    layer(
      c,
      s * (21 + 8 * (1 - join) + 2 * tug),
      4 + s * 3 * join - 2 * tug,
      0.13 * s * (1 - join),
      () => {
        c.scale(s, 1);
        line(c, brown, 22, [5, 6], [15, 11]);
        line(c, s < 0 ? "#77b6f5" : "#ff6a86", 18, [5, 6], [15, 11]);
        line(c, ivory, 3, [3, 16], [14, 3]);
        path(
          c,
          color,
          brown,
          2.3,
          [-12, 5],
          [-16, -4, -10, -14, -2, -11],
          [9, -13, 16, -7, 14, 2],
          [11, 12, 0, 15, -8, 10],
        );
        for (let i = 0; i < 3; i++) {
          const x = 9 - 6 * i,
            y = -5 - 2 * i;
          line(c, hand, 7.4, [x, y + 3], [x - 3, y + 7]);
          line(c, color, 5.6, [x, y], [x - 3, y + 5]);
        }
        line(c, hand, 8, [8, -4], [1, 2], [-7, 1]);
        line(c, color, 5.5, [8, -5], [1, 1], [-7, 0]);
        const tip = -17 - 8 * join - 2 * tug;
        const curl = s < 0 ? -3 : 2;
        const finger = [
          [-8, 5],
          [-20, 3, -10, -16, tip + 2, -15],
          [tip - 5, -15, tip - 3, -7 + curl, tip, -6 + curl],
        ];
        line(c, brown, 10, ...finger);
        line(c, color, 6.2, ...finger);
        line(c, "#ffe2bd", 1.6, [-14, -5], [-14, -12, tip + 3, -13]);
      },
    );
  }
  const light = beat(t, 0.49, 0.24);
  if (light > 0)
    layer(c, 0, -22 + 3 * tug, 0, () => {
      c.scale(light, light);
      shape(
        c,
        "#ff6179",
        [0, 6],
        [-14, -3, -4, -10, 0, -4],
        [5, -10, 14, -3, 0, 6],
      );
      oval(c, ivory, -3, -3, 1.6, 1, -0.4);
      for (const s of [-1, 1]) line(c, gold, 2.6, [s * 12, -1], [s * 17, -4]);
    });
}

function pledge({ c, t, ink }) {
  const close = ease(0.16, 0.36, t) - ease(0.79, 1, t);
  const shake =
    beat(t, 0.45, 0.15) -
    0.7 * beat(t, 0.59, 0.13) +
    0.58 * beat(t, 0.72, 0.12);
  const a = 27 * (1 - close);
  ink({ y: 0.045 * shake, scaleX: 1 - 0.05 * close });
  layer(c, 0, 4 + 6 * shake, 0.04 * shake, () => {
    for (const side of [-1, 1])
      layer(c, side * a, 0, 0, () => {
        c.scale(side, 1);
        const sleeve = side > 0 ? "#eb5982" : "#518cf2";
        line(
          c,
          side > 0 ? "#dc8b5c" : "#ffc594",
          22,
          [16, -2],
          [24 + 9 * close, 2],
        );
        shape(
          c,
          sleeve,
          [31, -14],
          [35 + 12 * close, -10],
          [33 + 10 * close, 19],
          [23, 14],
        );
        line(c, ivory, 5, [29, -12], [22, 11]);
        oval(c, gold, 31 + 5 * close, 8, 2.5);
      });
    layer(c, a, 0, 0, () => {
      path(
        c,
        "#db895b",
        "#99443a",
        2,
        [23, -11],
        [4, -16],
        [-20, 3],
        [-24, 8, -15, 16, -6, 17],
        [3, 20, 18, 10],
        [19, 8],
      );
    });
    layer(c, -a, 0, 0, () => {
      path(
        c,
        "#ffc693",
        "#99443a",
        2,
        [-25, -9],
        [-13, -15, -4, -16, 5, -10],
        [20, 1],
        [26, 7, 20, 11, 15, 10],
        [16, 15, 12, 17, 8, 15],
        [8, 19, 3, 20, -1, 17],
        [-6, 22, -18, 10, -21, 7],
      );
      for (let i = 0; i < 3; i++)
        line(
          c,
          "#b75f48",
          2,
          [15 - 8 * i, 10 + 4 * i - i * i],
          [7 - 8 * i, 4 + 4 * i - i * i],
        );
    });
    layer(c, a, 0, 0, () => {
      path(
        c,
        "#e69363",
        "#99443a",
        2,
        [19, -12],
        [6, -18, 2, -18, -3, -14],
        [-11, -7],
        [-15, -2, -9, 3, -4, 0],
        [5, -6],
        [13, -4],
      );
      for (let i = 0; i < 3; i++)
        layer(c, -18 + 5 * i, 9 + i * 4, 0.73, () =>
          path(
            c,
            "#e29165",
            "#99443a",
            1.5,
            [-3, 0],
            [-4, -8, 4, -8, 3, 0],
            [3, 7, -3, 7, -3, 0],
          ),
        );
    });
  });
  if (close > 0.65)
    for (let i = -1; i <= 1; i++)
      line(
        c,
        gold,
        3,
        [10 * i, -19],
        [i * (13 + 3 * close), -20 - 7 * close + 3 * i * i],
      );
}

function waxVow({ c, t, ink, fran }) {
  const lift = ease(0.02, 0.35, t) - ease(0.82, 1, t),
    nod = beat(t, 0.51, 0.17);
  const pulse = beat(t, 0.38, 0.1) + beat(t, 0.57, 0.09);
  ink({ scale: 1 + 0.04 * pulse, y: 0.03 * nod });
  fran(8, -2 + 3 * nod, 1.16, -0.08 * nod, nod > 0.4 ? "sleep" : "smile");
  line(c, "#667cc0", 11, [-5, 13], [-23, 19], [-27, 11 + 10 * (1 - lift)]);
  layer(c, -27, 8 + 14 * (1 - lift), -0.82 * (1 - lift), () => {
    box(c, "#ba644f", -9, -18, 20, 23, 8);
    for (let i = 0; i < 4; i++) {
      const x = -8 + i * 5.6,
        y = -25 + Math.abs(i - 1) * 3;
      line(c, "#a45847", 6, [x, y], [x, -10]);
      line(c, "#ffc597", 4.6, [x, y], [x, -10]);
    }
    box(c, "#ffc597", -10, -13, 21, 17, 6);
    line(c, "#ffc597", 6, [5, -4], [15, -12]);
    line(c, "#d07a64", 1.7, [6, -9], [0, -6, 0, -2]);
    box(c, ivory, -9, 2, 19, 5, 2);
  });
  layer(c, 11, 14, 0, () => {
    c.scale(1 + 0.25 * pulse, 1 + 0.25 * pulse);
    path(
      c,
      "#fa3959",
      ivory,
      1.7,
      [0, 8],
      [-17, -1, -7, -12, 0, -5],
      [7, -12, 17, -1, 0, 8],
    );
  });
  line(c, "#768eda", 11, [23, 10], [29, 21], [19, 23]);
  line(c, "#ffbf95", 7, [20, 22], [10, 20]);
  line(c, "#ffdcaa", 3.7, [21, 20], [13, 17]);
  for (let i = -1; i <= 1; i++)
    line(
      c,
      gold,
      2.6,
      [-26 + 9 * i, -20 + 3 * i * i],
      [-26 + 13 * i, -25 - 3 * lift + 5 * i * i],
    );
}

function icicles({ c, t, ink }) {
  const melt = ease(0.51, 0.88, t);
  ink({ scaleY: 1 + 0.045 * beat(t, 0.5, 0.35) });
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 13,
      length =
        [15, 28, 16, 31, 20, 25, 11][i] *
        (0.26 + 0.74 * ease(0.03 * i, 0.3 + i * 0.035, t));
    const bottom = length - 11 - (i === 3 ? 7 * melt : 0);
    shape(
      c,
      "#73c5fb",
      [x - 7, -13],
      [x + 7, -13],
      [x + 1, bottom],
      [x - 1, bottom],
    );
    shape(c, "#c9faff", [x - 7, -13], [x + 3, -13], [x - 1, bottom]);
    line(c, ivory, 1.8, [x - 4, -11], [x - 1, -11 + length * 0.48]);
    if (i % 2)
      twinkle(c, x + 3, -8 + length * 0.32, 6 * beat(t, 0.16 + 0.11 * i, 0.14));
  }
  box(c, "#6984bc", -49, -21, 98, 11, 5);
  shape(
    c,
    "#e3faff",
    [-49, -14],
    [-52, -28, -32, -29, -21, -22],
    [-10, -30, 4, -27, 11, -24],
    [23, -18, 31, -30, 44, -23],
    [51, -18, 51, -11, 42, -11],
    [30, -11, 30, -7, 21, -10],
    [0, -17, -9, -8, -25, -11],
    [-37, -15, -43, -6, -49, -14],
  );
  if (t > 0.47) drop(c, 0, 18 + 10 * melt, 0.62 * beat(t, 0.67, 0.21));
}

function skating({ c, t, ink }) {
  const dash = ease(0.09, 0.92, t),
    jump = beat(t, 0.49, 0.24);
  ink({ y: -0.07 * jump, rotate: 0.042 * sin(turn * t) });
  oval(c, "#446598", 0, 24, 52, 3);
  for (let j = 0; j < 4; j++) {
    const a = (t * 2 + j * 0.25) % 1;
    oval(
      c,
      "#cff3ff",
      -21 - 29 * a,
      21 - (5 + 3 * j) * sin(PI * a),
      3 * sin(PI * a),
    );
  }
  layer(c, -19 + 38 * dash, 7 - 6 * jump, 0.1 * sin(turn * t), () => {
    for (const side of [-1, 1]) {
      layer(c, side * 6, 9, side < 0 ? 0.46 + 0.5 * jump : -0.1, () => {
        oval(c, "#ffae4d", 0, 2, 8, 4);
        line(c, ice, 2.6, [-6, 7], [6, 7], [10, 7, 10, 4]);
      });
    }
    layer(c, 1, -3, -0.09 + 0.19 * jump, () => {
      oval(c, "#38436b", 0, -2, 17, 18);
      oval(c, ivory, 3, 0, 13, 14);
      oval(c, "#38436b", 0, -9, 15, 11);
      oval(c, ivory, 5, -8, 10, 8);
      oval(c, navy, 8, -10, 2.1);
      shape(c, gold, [13, -10], [21, -7], [13, -5]);
      const flap = 3 * sin(t * 20);
      line(
        c,
        "#f55b7c",
        6,
        [-11, -3],
        [-20, flap - 14, -25, -7, -33, -11 + flap],
      );
      line(c, "#ffb363", 3, [-25, -10], [-26, -6]);
      line(c, "#fa6383", 6, [-13, -5], [0, 0, 14, -4]);
      oval(c, "#506592", -9, 4, 10, 5, 0.6 - 0.8 * jump);
    });
  });
}

function luggage({ c, t, ink }) {
  const roll = ease(0.05, 0.89, t),
    bump = beat(t, 0.45, 0.16);
  const lean = 0.07 - 0.26 * bump + 0.09 * beat(t, 0.7, 0.12);
  ink({ x: 0.034 * (roll - 0.5), y: -0.048 * bump, rotate: 0.12 * lean });
  oval(c, "#594560", 0, 24, 43, 3);
  layer(c, -15 + 29 * roll, 3 - 5 * bump, lean, () => {
    for (const x of [-20, 20]) {
      oval(c, navy, x, 18, 6);
      oval(c, "#9fbbce", x, 18, 3);
      oval(c, ivory, x + 1.8 * sin(18 * t), 18 + 1.8 * cos(18 * t), 0.9);
    }
    line(c, "#ffd992", 4, [-9, -15], [-9, -23], [9, -23], [9, -15]);
    box(c, "#ae4a39", -31, -16, 62, 34, 6);
    box(c, "#ff8660", -30, -16, 60, 30, 6);
    for (const x of [-22, 18]) {
      box(c, "#86413c", x, -16, 5, 33, 1);
      box(c, gold, x - 1, -4, 7, 8, 1.5);
    }
    oval(c, ivory, -5, -2, 10);
    oval(c, "#5edbc4", -5, -2, 8);
    shape(c, "#38648a", [-12, 1], [-6, -7], [1, 2]);
    shape(c, ivory, [-9, -3], [-6, -7], [-3, -3]);
    layer(c, 16, -15, 0.34 + 0.58 * sin(16 * t) * (0.25 + 0.75 * bump), () => {
      line(c, "#83453a", 2, [0, 0], [0, 8]);
      shape(c, gold, [0, 4], [5, 8], [5, 19], [-5, 19], [-5, 8]);
      oval(c, "#83453a", 0, 8, 1.5);
    });
  });
}

function north({ c, t, ink }) {
  const angle =
    -1.7 +
    2.29 * ease(0.06, 0.51, t) +
    0.62 * sin(19 * (t - 0.51)) * (1 - ease(0.37, 0.91, t));
  ink({ rotate: 0.035 * sin(2 * angle) });
  line(
    c,
    "#c57943",
    5,
    [-42, 9],
    [-28, 9],
    [-17, -9],
    [18, -9],
    [29, 10],
    [42, 10],
  );
  for (const x of [-37, 37]) oval(c, gold, x, 10, 2.5);
  oval(c, "#dc8741", 0, 1, 28);
  oval(c, gold, 0, -1, 27);
  oval(c, "#224761", 0, -1, 23);
  for (let i = 0; i < 12; i++) {
    layer(c, 0, -1, (turn * i) / 12, () => {
      line(
        c,
        i % 3 ? ice : ivory,
        i % 3 ? 1.5 : 3,
        [0, -20],
        [0, i % 3 ? -18 : -15],
      );
    });
  }
  layer(c, 0, -1, angle, () => {
    shape(c, "#ff5861", [0, -21], [7, 0], [-7, 0]);
    shape(c, "#ffa087", [0, -21], [0, 0], [-7, 0]);
    shape(c, "#c9fff9", [-7, 0], [7, 0], [0, 21]);
    shape(c, "#86c3e2", [0, 0], [7, 0], [0, 21]);
    oval(c, gold, 0, 0, 4);
    oval(c, ivory, -1, -1, 1.7);
  });
  twinkle(c, 20, -17, 7 * beat(t, 0.66, 0.2));
}

function foxEars({ c, t, ink }) {
  const listen = beat(t, 0.41, 0.28) + 0.8 * beat(t, 0.75, 0.17);
  ink({ rotate: 0.055 * listen });
  layer(c, 0, 0, 0.084 * listen, () => {
    for (const s of [-1, 1]) {
      const perk =
        beat(t, s === 1 ? 0.34 : 0.5, 0.26) + 0.6 * beat(t, 0.77, 0.15);
      layer(c, s * 14, -3, s * (0.74 - 0.67 * perk), () => {
        c.scale(s * 1.17, 1.14);
        shape(
          c,
          "#f98944",
          [-10, 2],
          [-8, -10, 7, -27, 12, -23],
          [17, -19, 17, -3, 12, 5],
        );
        shape(
          c,
          "#883d46",
          [2, -18],
          [7, -24, 10, -25, 12, -23],
          [15, -20, 15, -15, 15, -12],
        );
        shape(
          c,
          "#a84d50",
          [-6, 0],
          [-3, -9, 9, -22, 11, -17],
          [14, -11, 13, -2, 10, 3],
        );
        shape(
          c,
          "#ffb69e",
          [-3, 0],
          [2, -11, 9, -16, 10, -13],
          [12, -9, 10, -3, 8, 2],
        );
      });
      const echo = beat(t, s > 0 ? 0.39 : 0.57, 0.2);
      layer(c, s * 39, -12, 0, () => {
        c.scale(s * echo, echo);
        line(c, gold, 3, [-2, -4], [0, -12]);
        line(c, gold, 3, [4, 0], [12, -5]);
      });
    }
    shape(c, "#ff9d52", [-29, 10], [-19, -17, 19, -17, 29, 10], [0, 24]);
    shape(
      c,
      ivory,
      [-29, 10],
      [-16, 3, -7, 11, 0, 19],
      [7, 11, 16, 3, 29, 10],
      [14, 23, 0, 27, -14, 23],
    );
    for (const s of [-1, 1])
      oval(c, navy, s * 11 + 2 * listen, 5, 2.6, 3.7 - 3 * beat(t, 0.23, 0.06));
    oval(c, navy, 0, 18, 5, 3.6);
  });
}

function deerScarer({ c, t, ink }) {
  const tip = ease(0.3, 0.52, t) - ease(0.58, 0.72, t),
    knock = beat(t, 0.72, 0.068);
  const angle = -0.32 + 0.69 * tip + 0.08 * beat(t, 0.81, 0.06);
  ink({ rotate: angle * 0.076, y: 0.045 * knock });
  oval(c, "#367c9d", 11, 22, 40, 6);
  oval(c, ice, 30, 21, 15, 2);
  oval(c, "#8ba4b2", -31, 20, 15, 7);
  oval(c, "#c0d3d3", -34, 18, 9, 3);
  box(c, "#b8de62", -44, -25, 9, 42, 3);
  box(c, "#7da64b", -44, -8, 9, 4, 1);
  box(c, "#8ac14e", -44, -25, 63, 8, 3);
  line(c, "#d7ef8d", 2.5, [-39, -23], [16, -23]);
  const pour = 1 - ease(0.31, 0.5, t) + ease(0.72, 0.88, t);
  line(c, ice, 3.2, [17, -18], [17, -18 + 17 * pour]);
  if (tip > 0.01) {
    const x = 33 * cos(angle),
      y = 33 * sin(angle);
    line(c, "#65d8ff", 6 * tip, [x, y], [x + 7, y + 3, 39, 16, 37, 21]);
    for (const s of [-1, 1])
      oval(c, ice, 37 + s * 9 * tip, 21 - 7 * tip, 2 * tip, 3 * tip, 0.45 * s);
  }
  line(c, "#c8be74", 8, [0, 2], [0, 21]);
  layer(c, 0, 0, angle, () => {
    box(c, "#629951", -30, -6, 64, 14, 4);
    box(c, "#b9eb65", -30, -6, 64, 9, 3);
    line(c, "#eeff9c", 2, [-26, -4], [28, -4]);
    for (const x of [-17, 15]) box(c, "#7cb454", x, -7, 4, 16, 2);
    oval(c, "#ebec91", 33, 1, 4, 7);
    oval(c, "#396044", 34, 1, 2.8, 5);
    oval(c, "#594d3f", 0, 0, 4);
    oval(c, gold, -1, -1, 1.7);
  });
  twinkle(c, -24, 6, 7 * knock, gold);
}

function lagoon({ c, t, ink }) {
  const kick = sin(turn * t * 2),
    glide = ease(0.12, 0.92, t);
  ink({ y: 0.037 * kick, rotate: 0.024 * cos(turn * t * 2) });
  for (let j = 0; j < 3; j++) {
    const u = (1 + t - 0.29 * j) % 1;
    const x = 39 + 6 * sin(turn * u + 2 * j),
      y = 19 - 43 * u;
    c.save();
    c.globalAlpha *= sin(PI * u);
    oval(c, "#6fb9e6", x, y, 4);
    oval(c, "#244d75", x, y, 2.5);
    oval(c, ivory, x - 1, y - 1, 1);
    c.restore();
  }
  layer(c, -8 + 16 * glide, 2 + 3 * kick, 0.065 * kick, () => {
    const y = 8 * kick;
    shape(
      c,
      "#2cbfae",
      [3, 0],
      [0, 18, -16, 20, -28, 4 + y],
      [-22, -2 + y, -9, 7, -6, -3],
    );
    line(c, "#7bf0cd", 4, [-4, 2], [-12, 10, -20, 5 + y, -27, 3 + y]);
    layer(c, -26, 4 + y, 0.4 * kick, () => {
      for (const s of [-1, 1]) {
        shape(
          c,
          "#8df1e6",
          [0, 0],
          [-7, -s * 5, -13, 0, -17, s * 10],
          [-7, s * 6, -3, s * 10, 0, 0],
        );
      }
    });
    shape(
      c,
      "#ed658e",
      [22, -15],
      [4, -32, -7, -6, -28, -17 + 4 * kick],
      [-18, 1, -6, -4, 7, 1],
    );
    line(c, "#ffa594", 3, [1, -15], [-8, -9, -13, -12, -18, -13 + 4 * kick]);
    line(c, "#ffbc8b", 9, [-1, 0], [10, -6]);
    line(c, "#9051b9", 6, [1, -4], [5, 1]);
    line(c, "#ffbe93", 5, [7, -4], [13, 6], [23, 4 - 3 * kick]);
    oval(c, "#f56e94", 14, -9, 15, 14);
    oval(c, "#ffcf9c", 17, -7, 11, 10);
    shape(
      c,
      "#f56e94",
      [3, -6],
      [13, -7, 16, -17, 20, -15],
      [25, -11, 29, -9, 30, -10],
      [26, -25, 3, -25, 3, -6],
    );
    oval(c, navy, 21, -7, 2, 2.7);
    oval(c, "#fd877f", 16, -4, 2.7, 1.5);
    twinkle(c, 8, -14, 6, gold);
  });
}

function pouch({ c, t, ink }) {
  const open = ease(0.05, 0.47, t) - ease(0.76, 0.96, t);
  const peek = ease(0.22, 0.46, t) - ease(0.61, 0.78, t);
  const x = -32 + 64 * open;
  ink({ x: 0.037 * (open - 0.5), scaleY: 1 + 0.045 * peek });
  box(c, "#8754b8", -38, -8, 76, 35, 10);
  box(c, "#38295a", -35, -6, 70, 20, 7);
  if (peek > 0)
    layer(c, -5, 11 - 21 * peek, 0.13 * sin(13 * t), () => {
      for (const side of [-1, 1])
        shape(c, "#ffbd82", [side * 16, 1], [side * 16, -17], [0, -5]);
      oval(c, "#ffbd82", 0, 1, 17, 12);
      for (const side of [-1, 1]) {
        oval(c, navy, side * 7, 0, 2, 3 - 2.3 * beat(t, 0.57, 0.04));
        line(c, ivory, 1.8, [side * 13, 3], [side * 21, 1]);
      }
      oval(c, "#884759", 0, 3, 2, 1.6);
    });
  const seam = (u) => -3 + 13 * open * (1 - (u / 37) ** 2) * ease(-1, 9, x - u);
  const edge = Array.from({ length: 17 }, (_, j) => [
    -35 + j * 4.375,
    seam(-35 + j * 4.375),
  ]);
  shape(
    c,
    "#b786ef",
    ...edge,
    [38, 16],
    [38, 25, 28, 25],
    [-28, 25],
    [-38, 25, -38, 16],
  );
  line(c, "#4b266e", 8, ...edge);
  for (let j = 1; j < 16; j++) {
    const [u, v] = edge[j];
    line(c, "#ffecae", 2.8, [u, v - 2], [u, v + 4]);
  }
  layer(c, x, seam(x), 0.42 * sin(8 * t) - 0.23, () => {
    box(c, "#8e4e30", -7, -6, 14, 13, 4);
    box(c, gold, -6, -6, 12, 11, 3);
    box(c, "#f99439", -6, 2, 12, 16, 4);
    box(c, gold, -5, 2, 10, 14, 4);
    box(c, "#643579", -2.8, 7, 5.6, 7, 2);
    line(c, ivory, 2, [-3, -3], [2, -3]);
  });
}

export default {
  rain: [wellington, squall, shelter, wiper],
  lonely: [adrift, lastBird, awake],
  promise: [pinkyPromise, pledge, waxVow],
  winter: [icicles, skating],
  journey: [luggage, north],
  ear: [foxEars],
  bamboo: [deerScarer],
  mermaid: [lagoon],
  zipper: [pouch],
};

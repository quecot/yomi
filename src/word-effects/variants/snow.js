const { PI, sin, cos } = Math;
const tau = 2 * PI;
const milk = "#fff9e6",
  inkBlue = "#2d274c",
  gold = "#ffcf58",
  frost = "#e5fcff";
const sides = [-1, 1];
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, peak, radius) => 1 - ease(Math.abs(t - peak), 0, radius);
function pose(c, x, y, angle, fn) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  fn();
  c.restore();
}
function path(c, color, width, start, ...parts) {
  c.beginPath();
  c.moveTo(...start);
  for (const part of parts) {
    if (part.length === 2) c.lineTo(...part);
    else if (part.length === 4) c.quadraticCurveTo(...part);
    else c.bezierCurveTo(...part);
  }
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
const fill = (c, color, ...pts) => path(c, color, 0, ...pts);
function oval(c, color, x, y, rx, ry = rx, turn = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function block(c, color, x, y, w, h, radius) {
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fillStyle = color;
  c.fill();
}
function glint(c, color, x, y, r) {
  pose(c, x, y, 0, () => {
    fill(
      c,
      color,
      [0, -r],
      [r * 0.12, -r * 0.12, r * 0.76, 0],
      [r * 0.12, r * 0.12, 0, r],
      [-r * 0.12, r * 0.12, -r * 0.76, 0],
      [-r * 0.12, -r * 0.12, 0, -r],
    );
  });
}

function snowGlobe({ c, t, ink }) {
  const shake = sin(9 * PI * t) * (1 - ease(t, 0.19, 0.47));
  const drift = ease(t, 0.07, 0.42);
  const fall = ease(t, 0.38, 1);
  ink({ rotate: -0.038 * shake, y: 0.026 * fall });
  oval(c, "#435987", 0, 26, 26, 3);
  pose(c, 3 * shake, 0, 0.2 * shake, () => {
    oval(c, "#99dff8", 0, -4, 24);
    oval(c, "#346893", 0, -4, 22);
    oval(c, "#4293ae", 0, -2, 20);
    fill(c, "#b5e7fc", [-19, 5], [-6, 12, 18, 5], [13, 23, -10, 23, -19, 5]);
    for (const [x, s] of [
      [10, 0.68],
      [-4, 1],
    ]) {
      pose(c, x, 10, 0, () => {
        c.scale(s, s);
        block(c, "#8a4348", -2, -7, 4, 9, 1);
        for (let i = 0; i < 3; i++) {
          const y = -4 - i * 7,
            b = 12 - i * 2.2;
          fill(
            c,
            i === 0 ? "#155c61" : "#208777",
            [-b, y],
            [0, y - 14],
            [b, y],
            [0, y + 4],
          );
          fill(
            c,
            frost,
            [-b, y],
            [0, y - 14],
            [b, y],
            [2, y - 4],
            [0, y - 2],
            [-4, y - 4],
          );
        }
      });
    }
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + 4 * drift + 0.7 * fall;
      const r = 5 + ((i * 13) % 16);
      const x = cos(a) * r,
        y = sin(a) * r - 4;
      const bed = 11 - x * x * 0.022;
      oval(
        c,
        frost,
        x,
        bed + (y - bed) * drift * (1 - fall),
        i % 3 ? 1.25 : 1.8,
      );
    }
    path(c, "#ffffffc9", 3.6, [-18, -9], [-16, -17, -9, -20]);
    oval(c, milk, 14, 1, 2.6, 4.2, 0.43);
    fill(c, "#ae4150", [-17, 14], [17, 14], [23, 26], [-23, 26]);
    block(c, "#ff8363", -19, 14, 38, 6, 3);
    block(c, gold, -23, 22, 46, 5, 2.5);
  });
}

function toboggan({ c, t, ink }) {
  const slide = ease(t, 0.02, 0.96);
  const leap = beat(t, 0.46, 0.275);
  const bump = beat(t, 0.74, 0.09);
  const x = -25 + 51 * slide;
  ink({
    x: 0.043 * (slide - 0.5),
    y: -0.06 * leap + 0.04 * bump,
    rotate: 0.03 * cos(t * tau),
  });
  fill(
    c,
    "#a4d1eb",
    [-54, 18],
    [-16, 10, -2, 22, 51, 19],
    [36, 29, -40, 28, -54, 18],
  );
  path(c, frost, 3, [-49, 19], [-13, 14, 23, 27, 47, 20]);
  pose(c, x, 7 - 8 * leap + 2 * bump, 0.16 * sin((t - 0.46) * tau), () => {
    for (let i = 0; i < 5; i++) {
      const p = (t * 3 + 0.2 * i) % 1;
      oval(c, frost, -16 - 14 * p, 12 - 13 * sin(PI * p), 3.5 * sin(PI * p));
    }
    path(c, gold, 4, [-21, 13], [16, 13], [24, 13, 24, 6]);
    for (const a of [-13, 12]) path(c, "#a65a40", 4, [a, 12], [a, 7]);
    block(c, "#f56b52", -21, 4, 42, 6, 3);
    fill(
      c,
      "#ff536d",
      [-9, -11],
      [-17, -13, -20, -6 + 5 * cos(20 * t), -30, -12],
      [-27, -4],
      [-20, 0, -12, -6, -9, -5],
    );
    oval(c, inkBlue, 0, -7, 14, 15);
    oval(c, frost, 4, -6, 10, 11);
    oval(c, inkBlue, 6, -8.3, 2.45, 2.65);
    oval(c, milk, 6.5, -9.1, 0.85);
    fill(c, gold, [12, -11], [20, -8], [11, -6]);
    oval(c, "#49568c", -8, -2, 9, 4, 0.64 * leap - 0.32);
    oval(c, gold, 10, 4, 6, 2.6, -0.23);
    path(c, "#ff506d", 4.6, [-12, -6], [0, -1, 11, -4]);
    fill(c, "#23caca", [-14, -14], [-12, -32, 10, -26, 13, -15]);
    block(c, "#96f2d8", -15, -18, 29, 5, 2.4);
    oval(c, milk, -7, -23.6, 4.1);
  });
}

function volcano({ c, t, ink }) {
  const pressure = beat(t, 0.35, 0.29),
    burst = beat(t, 0.51, 0.24),
    after = beat(t, 0.73, 0.18);
  const rumble = sin(t * 68) * pressure;
  ink({ x: 0.029 * rumble, scaleY: 1 - 0.075 * pressure + 0.065 * burst });
  oval(c, "#713d5b", 0, 23, 44, 4);
  pose(c, 1.8 * rumble, 0, 0, () => {
    const top = -7 + 4 * pressure - 4 * burst;
    const jet = burst + 0.55 * after;
    for (let i = -2; i <= 2; i++) {
      const reach = jet * (1 - 0.12 * Math.abs(i));
      const x = i * 14 * reach,
        y = top - (19 - 3 * Math.abs(i)) * reach;
      path(c, "#ff4f35", 6, [0, top + 6], [x * 0.57, y - 4, x, y + 3]);
      oval(c, "#ffcf53", x, y + 3, 2.8 * reach, 4 * reach, -i * 0.47);
    }
    fill(
      c,
      "#7f4c74",
      [-39, 23],
      [-20, 8, -15, top, -10, top],
      [11, top],
      [19, 5, 24, 17, 40, 23],
    );
    fill(c, "#b96572", [-28, 21], [-8, top], [11, top], [26, 21]);
    fill(
      c,
      "#ff5937",
      [-22, 6],
      [-13, top - 2, -10, top - 2],
      [12, top - 2],
      [21, 6],
      [9, 1, 8, 6, 4, 4],
      [1, -1, -2, 6, -7, 2],
    );
    oval(c, gold, 0, top, 13, 3.5);
    for (const s of sides) {
      oval(c, milk, s * 11, 10, 5.3, 4);
      oval(c, inkBlue, s * 9, 10, 2.7);
      path(c, inkBlue, 3.8, [s * 4, 9], [s * 17, 4 - 2 * pressure]);
    }
    oval(c, inkBlue, 0, 17, 5.5, 3 + 2.5 * burst);
    oval(c, "#ff9b82", 0, 19 + burst, 3.8, 1.5 + burst);
  });
}

function lastTrain({ c, t, ink }) {
  const away = ease(t, 0.21, 0.99);
  const rock = sin(21 * t);
  ink({ scale: 1 - 0.045 * away, rotate: 0.011 * rock });
  for (let i = 0; i < 5; i++) {
    const u = (i / 5 + away * 1.6) % 1;
    const w = 3 + 24 * u;
    path(c, "#986156", 3.2 * u + 0.3, [-w, -14 + 39 * u], [w, -14 + 39 * u]);
  }
  for (const s of sides) {
    path(c, "#9e9cb3", 3.7, [s * 32, 27], [0, -17]);
  }
  pose(c, rock * 0.9, -2 - 12 * away, 0.027 * rock, () => {
    c.scale(1 - 0.63 * away, 1 - 0.63 * away);
    block(c, "#3b304a", -20, 16, 40, 8, 3);
    block(c, "#5cb6b5", -25, -23, 50, 43, 9);
    block(c, "#ffe4ad", -25, 3, 50, 8, 1);
    block(c, "#174861", -21, -19, 42, 24, 6);
    block(c, "#2d6882", -19, -17, 38, 20, 4);
    oval(c, inkBlue, -5, -7, 9.5, 10);
    oval(c, "#ffbe87", -5, -5, 8, 8);
    fill(
      c,
      inkBlue,
      [-14, -7],
      [-12, -19, -2, -18, 4, -12],
      [4, -7],
      [-2, -8, -3, -11],
      [-7, -6, -14, -7],
    );
    for (const s of sides) {
      oval(c, inkBlue, -5 + s * 3.5, -4, 1.4, 1.7);
      oval(c, "#843448", s * 16, 12, 5);
      oval(c, "#ff6b65", s * 16, 12, 3.5);
      oval(c, milk, s * 16 - 1, 11, 1.1);
    }
    pose(c, 10, 3, 0.39 * sin(31 * t), () => {
      path(c, "#ff9f4b", 6, [0, 1], [0, -7]);
      oval(c, "#ffd097", 0, -10, 4, 5);
      oval(c, "#ffd097", -3, -9, 2.4, 1.5, 0.6);
    });
    block(c, "#9cddd2", -14, -25, 28, 4, 2);
    block(c, "#fff6cd", -6, 10, 12, 4, 2);
  });
}

function partingSwallows({ c, t, ink }) {
  const nestle = beat(t, 0.23, 0.2);
  const distance = ease(t, 0.29, 0.94);
  const turn = ease(t, 0.275, 0.465);
  ink({
    scaleX: 1 + 0.057 * distance - 0.03 * nestle,
    y: -0.03 * sin(PI * distance),
  });
  for (const s of sides) {
    const wing = sin(t * 23 + s * 0.46) * 0.63;
    pose(
      c,
      s * (18 - 4 * nestle + 21 * distance),
      4 + 2 * nestle - 12 * distance + 2 * sin(t * 16 + s),
      0,
      () => {
        const facing = 2 * turn - 1;
        c.scale(s, 1);
        c.save();
        c.scale(facing, 1);
        c.rotate(0.22 * nestle - 0.18 * sin(PI * distance));
        fill(c, "#698cdc", [-8, 2], [-23, -2], [-17, 4], [-22, 11], [-6, 7]);
        pose(c, -3, -2, wing * 0.45, () => {
          fill(
            c,
            "#4687b8",
            [2, 3],
            [-17, -6, -12, -20],
            [-1, -17, 7, -9, 2, 3],
          );
        });
        c.restore();
        oval(c, s > 0 ? "#4696e1" : "#23bfbc", 0, 0, 13, 10, -0.23);
        oval(c, frost, 2 * facing, 4, 10, 6, -0.3 * facing);
        const front = 1 - Math.abs(facing);
        for (const side of sides) {
          c.save();
          c.globalAlpha *= ease(side * facing, -0.45, 0);
          const eye = 7 * side - 2 * front * side;
          oval(c, inkBlue, eye, -4, 2.4);
          oval(c, milk, eye + 0.6, -4.7, 0.9);
          oval(c, "#ff8f93", 6 * side, 0, 3, 1.4);
          oval(
            c,
            s > 0 ? "#4261ae" : "#218e9e",
            13 * side,
            3,
            4 * front,
            8 * front,
            -side * 0.52,
          );
          c.restore();
        }
        fill(
          c,
          gold,
          [11 * facing - 3 * front, -6 + 4 * front],
          [17 * facing, -3 + 5 * front],
          [11 * facing + 3 * front, -1 - front],
        );
        pose(c, -3 * facing, 1, wing + 0.31, () => {
          c.scale(facing, 1);
          fill(
            c,
            s > 0 ? "#4261ae" : "#218e9e",
            [3, 0],
            [-1, 10, -15, 7, -20, -5],
            [-12, -3, -2, -10, 3, 0],
          );
          path(c, "#96edee", 2.4, [-10, 0], [-6, 3, -3, 2]);
        });
      },
    );
  }
  const heart = beat(t, 0.34, 0.31);
  pose(c, 0, -8 - 12 * ease(t, 0.17, 0.6), 0, () => {
    c.scale(heart, heart);
    fill(
      c,
      "#ff7292",
      [0, 8],
      [-17, -3, -5, -12, 0, -5],
      [5, -12, 17, -3, 0, 8],
    );
  });
}

function waveAtDoor({ c, t, ink }) {
  const shut = ease(t, 0.58, 0.97),
    back = ease(t, 0.41, 0.85);
  const wave = sin(t * 28);
  ink({ x: 0.03 * back, rotate: 0.02 * wave * (1 - shut) });
  block(c, "#a5644c", -30, -30, 60, 60, 4);
  block(c, "#457b98", -25, -26, 50, 55, 1);
  block(c, "#82c3d9", -25, -26, 50, 37, 1);
  pose(c, 1 + 5 * back, 1, 0, () => {
    c.beginPath();
    c.rect(-26 - 5 * back, -27, 50, 54);
    c.clip();
    c.scale(1 - 0.33 * back, 1 - 0.33 * back);
    block(c, "#f5795b", -11, 6, 23, 28, 9);
    path(c, "#ffbb87", 5, [-7, 11], [-16, 6], [-16 + 4 * wave, -5]);
    pose(c, -16 + 4 * wave, -6, 0.49 * wave, () => {
      oval(c, "#ffc390", 0, 0, 5, 6);
      for (const x of [-3, 0, 3])
        path(c, "#ffc390", 2.4, [x, -2], [x, -8 + Math.abs(x) * 0.5]);
    });
    oval(c, inkBlue, 4, -6, 14, 15);
    oval(c, "#ffc694", 4, -4, 12, 12);
    fill(
      c,
      inkBlue,
      [-9, -7],
      [-3, -26, 17, -18, 17, -5],
      [7, -12],
      [2, -7],
      [3, -11],
    );
    for (const s of sides) {
      oval(c, inkBlue, 4 + s * 5, -4, 1.6, 2);
      oval(c, "#fc8581", 4 + s * 8, 0, 2.8, 1.5);
    }
    path(c, inkBlue, 2, [1, 1], [4, 5, 7, 1]);
    path(c, "#ffbe85", 5, [9, 10], [17, 15]);
    block(c, inkBlue, 8, 15, 12, 11, 3);
    block(c, gold, 5, 19, 19, 15, 3);
  });
  const w = 6 + 44 * shut;
  block(c, "#ef9859", 25 - w, -26, w, 55, 1);
  block(c, "#bd6146", 25 - w * 0.8, -20, w * 0.6, 20, 2);
  block(c, "#bd6146", 25 - w * 0.8, 6, w * 0.6, 17, 2);
  oval(c, gold, 25 - w * 0.91, 3, 3.2);
  block(c, "#d78b5c", -35, 27, 70, 5, 2);
}

function kakigori({ c, t, ink }) {
  const pile = ease(t, 0.02, 0.27);
  const syrup = ease(t, 0.19, 0.55);
  const spoon = beat(t, 0.69, 0.23);
  ink({ scaleY: 1 + 0.036 * pile - 0.041 * spoon, rotate: 0.021 * spoon });
  pose(c, -42, -11 + 2 * sin(8 * t), t * 0.9, () => {
    oval(c, gold, 0, 0, 9);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      path(
        c,
        "#ff9d52",
        3,
        [12 * cos(a), 12 * sin(a)],
        [16 * cos(a), 16 * sin(a)],
      );
    }
  });
  oval(c, "#2b5f81", 0, 26, 23, 2.6);
  block(c, "#72d5e8", -5, 12, 10, 12, 3);
  oval(c, "#b0f6ff", 0, 24, 16, 3);
  pose(c, -12, -3, -0.54 + 0.37 * spoon, () => {
    path(c, "#b0bfdc", 4, [0, 3], [0, -22]);
    oval(c, frost, 0, -21, 3.7, 5);
  });
  pose(c, 12, -2, 0.51 - 0.13 * pile + 0.15 * sin(9 * t), () => {
    path(c, "#ffe799", 3, [0, 5], [0, -26]);
    const open = 0.24 + 0.76 * ease(t, 0.11, 0.32);
    c.scale(open, 1);
    fill(
      c,
      "#ff7f56",
      [-18, -14],
      [-15, -22, -6, -23, 0, -24],
      [7, -23, 16, -22, 18, -14],
      [8, -10, 0, -14],
      [-10, -10, -18, -14],
    );
    fill(
      c,
      "#ffeb80",
      [-8, -13],
      [-6, -21, 0, -24],
      [8, -19, 9, -13],
      [0, -10, -8, -13],
    );
  });
  pose(c, 0, 3, 0, () => {
    c.scale(1, 0.27 + 0.73 * pile);
    oval(c, "#b2e7fa", 0, -5, 24, 12);
    for (const [x, y, r] of [
      [-11, -10, 10],
      [3, -13, 11],
      [14, -8, 9],
      [-3, -6, 11],
    ])
      oval(c, frost, x, y, r);
    if (syrup > 0) {
      c.save();
      c.translate(0, -16);
      c.scale(0.5 + 0.5 * syrup, syrup);
      fill(
        c,
        "#ff5574",
        [-19, 8],
        [-19, -4, -9, 0, -3, -7],
        [2, -11, 11, -7, 12, -3],
        [20, -3, 21, 9, 16, 8],
        [12, 4, 9, 5, 9, 10],
        [7, 17, 2, 15, 2, 10],
        [2, 3, -4, 5, -7, 7],
        [-10, 13, -14, 9, -13, 6],
      );
      oval(c, "#ffb899", 1, -4, 6, 2.3, -0.1);
      c.restore();
    }
  });
  fill(c, "#36a3c3", [-27, 2], [24, 2], [20, 24, -22, 24, -27, 2]);
  fill(c, "#86e2ee", [-22, 4], [21, 4], [11, 14, -11, 17, -22, 4]);
  block(c, frost, -28, 1, 54, 5, 2.5);
  path(c, milk, 3, [-17, 8], [-13, 12, -8, 12]);
}

function poolCrab({ c, t, ink }) {
  const bob = sin(3 * tau * t);
  const bobble = beat(t, 0.41, 0.21);
  ink({ y: 0.032 * bob, rotate: 0.025 * cos(3 * tau * t) });
  oval(c, "#367f9a", 0, 22, 43, 4);
  pose(c, 2 * cos(9 * t), 1.4 * bob, 0.038 * cos(3 * tau * t), () => {
    oval(c, "#e06270", 0, 11, 34, 12);
    oval(c, "#ffd569", 0, 9, 34, 11);
    oval(c, "#89394e", 0, 8, 22, 5);
    for (const s of sides) {
      pose(c, 0, 0, 0, () => {
        c.scale(s, 1);
        path(c, milk, 7, [16, 14], [21, 16, 22, 11, 24, 10]);
        path(c, "#c8404a", 5, [13, 2], [27, 4, 27, -8]);
        pose(c, 29, -10, -0.26 + s * 0.31 * sin(19 * t), () => {
          fill(
            c,
            "#ff604b",
            [-6, 7],
            [-14, -3, -6, -11, 0, -11],
            [-2, -2],
            [8, -9],
            [14, 4, 4, 11, -6, 7],
          );
          oval(c, "#ffb669", -6, -3, 2, 3.4, 0.39);
        });
      });
    }
    pose(c, 0, -3 - 4 * bobble, 0, () => {
      oval(c, "#ff634e", 0, 1, 19, 12);
      oval(c, "#ffab77", 0, 6, 11, 5);
      path(c, inkBlue, 2.6, [-4, 4], [0, 9, 4, 4]);
      path(c, inkBlue, 4, [-18, -5], [18, -5]);
      for (const s of sides) {
        oval(c, inkBlue, s * 9, -4, 8, 6.5);
        path(c, "#6df6fd", 2.3, [s * 9 - 3, -3], [s * 9, -7]);
      }
    });
  });
  for (const s of sides) {
    const p = sin(t * 16 + s);
    path(
      c,
      "#6ad8f9",
      3.3,
      [s * 24, 23],
      [s * 36, 28 + 3 * p, s * 48, 20 + 2 * p],
    );
    oval(c, frost, s * 44, 12 - 4 * p, 2, 4, s * 0.45);
  }
}

function harbourBeacon({ c, t, ink }) {
  const swell = sin(2 * tau * t);
  const flash = beat(t, 0.18, 0.16) + beat(t, 0.48, 0.17) + beat(t, 0.85, 0.12);
  ink({ rotate: 0.028 * swell, y: -0.027 * flash });
  for (const s of sides) {
    path(
      c,
      "#2f799d",
      5,
      [s * 50, 12],
      [s * 27, 21 + s * swell * 6, s * 14, 13],
      [s * 3, 10, s * 2, 15],
    );
  }
  pose(c, 0, 0, 0, () => {
    for (const s of sides) {
      c.save();
      c.globalAlpha *= 0.16 + 0.72 * flash;
      fill(c, "#ffde754d", [0, -17], [s * 48, -26], [s * 50, -8]);
      path(c, "#f9eb9f", 3, [s * 16, -17], [s * (21 + 18 * flash), -17]);
      c.restore();
    }
    fill(c, milk, [-10, -9], [10, -9], [17, 21], [-17, 21]);
    fill(c, "#f25452", [-13, 1], [10, -7], [13, 2], [-16, 12]);
    block(c, inkBlue, -3, -4, 6, 7, 3);
    block(c, "#e84948", -16, -11, 32, 5, 2.5);
    block(c, "#ff965a", -10, -23, 20, 13, 3);
    block(c, "#ffe775", -7, -22, 14, 10, 3);
    oval(c, milk, 0, -17, 3 + 2 * flash, 4 + flash);
    fill(c, "#ff5e51", [-15, -21], [0, -29], [15, -21]);
    path(c, "#ffbb66", 2, [-10, -23], [0, -28]);
    block(c, "#c23956", -23, 10, 46, 11, 5);
    block(c, "#ffede3", -21, 10, 42, 5, 2.5);
    block(c, "#ff5554", -18, 6, 36, 5, 2.5);
  });
  for (let i = 0; i < 4; i++) {
    const x = -45 + i * 23 + 3 * swell;
    path(
      c,
      i % 2 ? frost : "#65d6ee",
      3.6,
      [x, 21],
      [x + 10, 28 + 3 * sin(14 * t + i), x + 22, 20],
    );
  }
}

function powderPuff({ c, t, ink }) {
  const tap = beat(t, 0.29, 0.15) + beat(t, 0.62, 0.16);
  const lift = ease(t, 0.67, 0.97);
  const powder = ease(t, 0.23, 0.36) - ease(t, 0.58, 0.79) * 0.62;
  ink({ y: 0.025 * tap, scaleX: 1 + 0.036 * tap, rotate: 0.02 * lift });
  pose(c, -11, 0, -0.1, () => {
    oval(c, "#be546d", 0, -8, 23, 18);
    oval(c, "#ffb58f", 0, -9, 22, 17);
    oval(c, "#89c7df", 0, -9, 18, 13);
    oval(c, "#c9edee", 0, -10, 16, 11);
    oval(c, "#ffcf9e", 0, -10, 12, 10);
    for (const s of sides) {
      oval(c, inkBlue, s * 4, -12, 1.7, 2);
      oval(c, "#f45072", s * 7, -8, 1 + 3 * powder, 1 + 2 * powder);
    }
    path(c, inkBlue, 1.7, [-2, -6], [0, -4, 2, -6]);
    oval(c, "#a03259", 0, 14, 27, 12);
    oval(c, "#ffb398", 0, 11, 27, 11);
    oval(c, "#a53c64", 0, 11, 22, 9);
    oval(c, "#ff6086", 0, 12, 21, 8);
    oval(c, "#ffa0a6", -5, 9, 12, 3);
    block(c, gold, -6, 20, 12, 5, 2);
  });
  pose(
    c,
    13 - 15 * tap + 6 * lift,
    -5 + 10 * tap - 3 * lift,
    -0.69 + 0.12 * tap - 0.11 * lift,
    () => {
      block(c, "#9b71d8", -1, -4, 34, 9, 4);
      path(c, "#f5c8fe", 2, [12, -2], [27, -2]);
      block(c, gold, -3, -7, 14, 15, 3);
      block(c, "#fff9ae", 4, -6, 3, 11, 1);
      c.scale(1 - 0.24 * tap, 1 + 0.13 * tap);
      fill(
        c,
        "#f8c4b5",
        [0, -6],
        [-12, -16, -20, -18, -21, -6],
        [-29, 0, -22, 16, -15, 15],
        [-8, 14, -3, 10, 0, 6],
      );
      c.globalAlpha *= 0.36 + 0.64 * powder;
      fill(
        c,
        "#ff5d85",
        [-8, -11],
        [-17, -22, -21, -12, -21, -6],
        [-28, 0, -22, 16, -15, 15],
        [-10, 13, -10, 11, -9, 10],
        [-19, 6, -17, -5, -8, -11],
      );
    },
  );
  for (const when of [0.29, 0.62]) {
    const f = ease(t, when, when + 0.29);
    for (const j of [0, 1, 2])
      oval(
        c,
        "#ff97b6",
        -33 - (10 + j * 6) * f,
        7 - (29 - 8 * j) * f,
        3.4 * sin(PI * f),
      );
  }
}

function darumaDrop({ c, t, ink }) {
  const windup = beat(t, 0.17, 0.16);
  const blow = ease(t, 0.21, 0.4);
  const strike = beat(t, 0.37, 0.08);
  const slide = ease(t, 0.34, 0.65);
  const fall = ease(t, 0.41, 0.59);
  const jump = beat(t, 0.47, 0.12);
  const bounce = beat(t, 0.65, 0.073);
  const sink = 9 * fall - 3 * jump - 2 * bounce;
  ink({
    x: 0.037 * strike,
    y: 0.036 * beat(t, 0.6, 0.09),
    scaleY: 1 - 0.058 * beat(t, 0.6, 0.09),
  });
  oval(c, "#59385c", 0, 26, 27, 3);
  function disk(color, hi) {
    block(c, color, -16, -4, 32, 9, 3);
    block(c, hi, -14, -4, 28, 3, 1.5);
    oval(c, hi, -10, 1.5, 3, 1.3);
  }
  pose(c, 38 * slide, 21 - 9 * sin(PI * slide), PI * slide, () =>
    disk("#3d8fd3", "#85deff"),
  );
  pose(c, 1.3 * strike, sink, -0.095 * jump + 0.08 * bounce, () => {
    pose(c, 0, 12, 0, () => disk("#158a7b", "#67e8ac"));
    pose(c, 0, 3, 0, () => disk("#ef9e41", "#ffe972"));
    oval(c, "#c13842", 0, -14, 17, 14.5);
    oval(c, "#ff554a", 0, -15, 16, 13);
    oval(c, "#fff1cc", 0, -16, 13, 10);
    for (const s of sides) {
      oval(c, inkBlue, s * 5, -16, 3.4, 3.6 - 3.1 * strike);
      path(c, inkBlue, 2.4, [s * 2, -20], [s * 7, -24, s * 10, -21]);
      path(c, "#593146", 1.9, [0, -12], [s * 5, -8, s * 9, -12]);
    }
    oval(c, "#fa8c5e", 0, -13, 2, 1.4);
  });
  const recoil = ease(t, 0.4, 0.68);
  pose(
    c,
    -32 - 5 * windup + 24 * blow - 23 * recoil,
    14 - 15 * windup + 3 * blow - 18 * recoil,
    -0.67 - 0.4 * windup + 0.55 * blow - 0.52 * recoil,
    () => {
      path(c, "#ef9b48", 5, [0, 1], [0, -22]);
      block(c, "#a45137", -10, -7, 20, 15, 3);
      block(c, "#ffa55e", -10, -7, 20, 10, 2.5);
      block(c, "#ffe09b", 5, -7, 5, 15, 2);
      path(c, "#ffe4ae", 2, [-6, -4], [1, -4]);
    },
  );
  glint(c, milk, 23, 13, 7 * strike);
}

function hatTrick({ c, t, ink }) {
  const tip = 0.15 * sin(t * 18) * (1 - ease(t, 0.19, 0.36));
  const pop = ease(t, 0.22, 0.42);
  const bounce = beat(t, 0.43, 0.12);
  const duck = ease(t, 0.67, 0.88);
  const up = pop - 0.88 * duck;
  ink({ y: -0.047 * bounce, rotate: 0.23 * tip });
  pose(c, 0, 0, tip, () => {
    oval(c, "#9a8fd4", 0, 6, 30, 7);
    oval(c, "#211e40", 0, 6, 26, 5.3);
    pose(c, 0, 7 - 11 * up - 2 * bounce, 0.09 * sin(12 * t), () => {
      c.scale(0.6 + 0.4 * up, 0.21 + 0.79 * up);
      for (const s of sides) {
        pose(
          c,
          s * 6,
          -5,
          s * (0.33 + 0.14 * sin(t * 19) + 0.12 * bounce),
          () => {
            oval(c, frost, 0, -7, 4.8, 10);
            oval(c, "#ff9dae", 0, -7, 2.3, 7);
          },
        );
      }
      oval(c, milk, 0, 0, 15, 11);
      for (const s of sides) {
        oval(c, inkBlue, s * 6, -1, 2, 2.8 - 2.4 * beat(t, 0.58, 0.04));
        oval(c, "#ffb4b1", s * 10, 2, 2.8, 1.5);
      }
      oval(c, "#d76274", 0, 1, 2.3, 1.6);
    });
    fill(c, "#493673", [-21, 6], [21, 6], [17, 24], [12, 29, -12, 29, -17, 24]);
    fill(c, "#a467ed", [-20, 11], [20, 11], [19, 18], [0, 22, -19, 18]);
    block(c, gold, -4, 13, 9, 7, 2);
    path(c, "#c6aeff", 4, [-28, 6], [-9, 10, 10, 10, 28, 6]);
    for (const s of sides) {
      oval(c, milk, s * 11, 8, 4 * up, 3.5 * up);
      glint(
        c,
        gold,
        s * (22 + 13 * up),
        -9 + 7 * s,
        7 * beat(t, 0.45 + 0.06 * s, 0.25),
      );
    }
  });
}

function witchBrew({ c, t, ink }) {
  const simmer = sin(t * tau * 3);
  ink({ y: 0.018 * simmer, scaleX: 1 + 0.02 * cos(t * tau * 3) });
  for (const s of sides) {
    path(c, "#8571bf", 6, [s * 11, 17], [s * 17, 24]);
    oval(c, "#9a7fd6", s * 25, 2, 7, 7);
    oval(c, inkBlue, s * 25, 2, 4);
  }
  oval(c, "#5f4c9c", 0, 7, 24, 18);
  oval(c, "#352e68", 3, 9, 20, 16);
  oval(c, "#bb9bfb", -16, 10, 3, 6, -0.43);
  glint(c, gold, 1, 13, 8);
  block(c, "#987cdb", -26, -6, 52, 10, 5);
  oval(c, inkBlue, 0, -4, 23, 5);
  oval(c, "#4bd79c", 0, -3, 21, 4);
  pose(c, 10, -3, 0.5 + 0.56 * sin(t * 11), () => {
    block(c, "#d9865e", -3, -24, 6, 25, 3);
    block(c, "#ffd296", -2, -22, 2, 17, 1);
  });
  path(
    c,
    "#95ff83",
    4.6,
    [-19, -3],
    [-15, -2, -13, -7, -7, -3],
    [1, 1, 3, -6, 10, -3],
    [17, 2, 15, 5 + simmer, 15, 6 + simmer],
  );
  for (let i = 0; i < 5; i++) {
    const p = (t * 1.9 + i / 5) % 1;
    const r = sin(PI * p) * (i % 2 ? 4.3 : 6.4);
    const x = -8 + i * 3 + 8 * sin(p * 5 + i * 3);
    const y = -5 - 22 * p;
    oval(c, i % 2 ? "#a2f7ec" : "#a6ff6a", x, y, r);
    oval(c, "#27947f", x + 0.16 * r, y + 0.18 * r, r * 0.63);
    oval(c, milk, x - 0.28 * r, y - 0.32 * r, 0.3 * r);
  }
}

function gloveBump({ c, t, ink }) {
  const ready = beat(t, 0.14, 0.14);
  const jab = ease(t, 0.21, 0.43) - ease(t, 0.51, 0.76);
  const smack = beat(t, 0.46, 0.1);
  const recoil = beat(t, 0.71, 0.12);
  ink({
    scaleX: 1 - 0.06 * smack,
    scaleY: 1 + 0.058 * smack,
    y: 0.024 * recoil,
  });
  for (const s of sides) {
    const dark = s < 0 ? "#a23052" : "#3d479f",
      base = s < 0 ? "#fc5364" : "#499fff";
    const shine = s < 0 ? "#ffb789" : "#8ee9ff";
    pose(
      c,
      s * (30 + 4 * ready - 14 * jab + 4 * recoil),
      4 - 6 * jab + 6 * recoil,
      0,
      () => {
        c.scale(-s * (1 - 0.08 * smack), 1 + 0.1 * smack);
        c.rotate(-0.3 + 0.26 * jab - 0.15 * recoil);
        block(c, dark, -23, -9, 17, 24, 4);
        block(c, milk, -21, -9, 12, 21, 3);
        block(c, base, -19, -8, 4, 19, 2);
        fill(
          c,
          dark,
          [-14, -7],
          [-15, -16, -1, -20, 11, -17],
          [22, -13, 20, 1, 14, 9],
          [10, 16, -10, 17, -14, 8],
        );
        fill(
          c,
          base,
          [-14, -8],
          [-11, -16, 3, -20, 12, -15],
          [20, -11, 19, -1, 14, 5],
          [5, 10, -11, 12, -14, 5],
        );
        path(c, shine, 4, [-6, -11], [1, -15, 8, -12]);
        oval(c, dark, 1, 9, 12, 7, -0.28);
        oval(c, base, 0, 7, 11, 6, -0.28);
        path(c, shine, 2.8, [-6, 6], [-3, 4, 2, 4]);
      },
    );
    for (const d of sides)
      path(
        c,
        gold,
        3 * smack + 0.01,
        [s * 5, d * 19],
        [s * (5 + 8 * smack), d * (19 + 7 * smack)],
      );
  }
  glint(c, milk, 0, -19, 10 * smack);
}

export default {
  snow: [snowGlobe, toboggan],
  anger: [volcano],
  goodbye: [lastTrain, partingSwallows, waveAtDoor],
  summer: [kakigori, poolCrab],
  lighthouse: [harbourBeacon],
  blush: [powderPuff],
  daruma: [darumaDrop],
  magic: [hatTrick, witchBrew],
  glove: [gloveBump],
};

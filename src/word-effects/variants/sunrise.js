const { PI, sin, cos } = Math;
const turn = 2 * PI,
  sides = [-1, 1];
const cream = "#fff6cc",
  gold = "#ffcd56",
  berry = "#ae365d",
  red = "#ff6471";
const navy = "#273054",
  teal = "#39c4bd",
  ice = "#b3fcff",
  white = "#fffaf1";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const peak = (t, at, r) => 1 - ease(Math.abs(t - at), 0, r);
function pose(c, x, y, r, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  draw();
  c.restore();
}
function mirror(c, draw) {
  for (const sign of sides) {
    c.save();
    c.scale(sign, 1);
    draw(sign);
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
    c.lineWidth = w;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
const paint = (c, color, ...pts) => path(c, color, null, 0, ...pts);
const line = (c, color, w, ...pts) => path(c, null, color, w, ...pts);
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, turn);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function heart(c, x, y, size, color = red) {
  pose(c, x, y, 0, () => {
    c.scale(size / 10, size / 10);
    paint(c, color, [0, 9], [-19, -4, -6, -14, 0, -6], [6, -14, 19, -4, 0, 9]);
  });
}
function flare(c, x, y, r, color = cream) {
  paint(
    c,
    color,
    [x, y - r],
    [x + r * 0.15, y - r * 0.16, x + r * 0.78, y],
    [x + r * 0.15, y + r * 0.16, x, y + r],
    [x - r * 0.15, y + r * 0.16, x - r * 0.78, y],
    [x - r * 0.15, y - r * 0.16, x, y - r],
  );
}

function orbitalDawn({ c, t, ink }) {
  const dawn = ease(t, 0.025, 0.55);
  const sweep = ease(t, 0.11, 0.92);
  const corona = peak(t, 0.48, 0.18);
  ink({ y: -0.046 * dawn, scaleX: 1 + 0.029 * corona });
  for (const [x, y, phase] of [
    [-38, -9, 0.28],
    [31, -18, 0.37],
    [44, -4, 0.12],
    [-24, -20, 0.62],
  ]) {
    flare(c, x, y, 2 + 2.6 * peak(t, phase, 0.13), ice);
  }
  pose(c, -5 + 11 * sweep, 13 - 22 * dawn, 0, () => {
    for (let i = 0; i < 14; i++)
      pose(c, 0, 0, (i * turn) / 14 + 0.55 * t, () => {
        paint(c, "#ffa23e", [-4, -11], [0, -17 - 4 * corona], [4, -11]);
      });
    oval(c, "#ff9237", 0, 0, 14);
    oval(c, gold, 0, -1, 12);
    oval(c, cream, -1, -3, 9);
  });
  const rim = [
    [-51, 19],
    [0, -16, 51, 19],
  ];
  line(c, "#50ceff52", 9, ...rim);
  pose(c, 0, 0, 0, () => {
    paint(
      c,
      "#224a93",
      ...rim,
      [37, 29, 2, 27, -16, 25],
      [-34, 23, -46, 25, -51, 19],
    );
    c.clip();
    oval(c, "#309cdc", -8 + 11 * sweep, 5, 46, 16);
    c.translate(19 * sweep - 10, 0);
    paint(
      c,
      "#75dc98",
      [-43, 4],
      [-29, 3],
      [-22, 7],
      [-16, 4],
      [-11, 11],
      [-21, 14],
      [-26, 20],
      [-34, 16],
    );
    paint(
      c,
      "#7cdb80",
      [2, 2],
      [27, 2],
      [33, 12],
      [24, 13],
      [18, 20],
      [14, 11],
      [7, 12],
    );
    paint(c, "#47bc86", [-8, 17], [3, 18], [11, 30], [-3, 30]);
    line(c, ice, 2.5, [-45, 20], [-34, 13, -19, 11]);
    line(c, ice, 3, [2, 9], [7, 5, 17, 7]);
    line(c, white, 2, [20, 18], [30, 15, 40, 17]);
  });
  line(c, ice, 3, ...rim);
  line(c, cream, 3, [-14, 3], [0, 0, 14, 3]);
}

function daybreak({ c, t, ink }) {
  const call = peak(t, 0.43, 0.21) + 0.75 * peak(t, 0.7, 0.13);
  const rise = ease(t, 0.05, 0.51);
  ink({ y: -0.043 * call, rotate: -0.02 * call });
  pose(c, 0, 0, 0, () => {
    c.beginPath();
    c.rect(-14, -28, 58, 49);
    c.clip();
    const y = 24 - 29 * rise;
    oval(c, "#ff8b3e", 17, y, 21);
    oval(c, gold, 17, y - 1, 18);
    line(c, cream, 2, [18, y - 15], [24, y - 14, 28, y - 8]);
  });
  line(c, "#fdb06b", 4, [-41, 23], [39, 23]);
  line(c, "#f78049", 3, [-28, 28], [18, 28]);
  for (const x of [-9, 3]) line(c, gold, 3, [x, 14], [x, 22], [x + 5, 22]);
  pose(c, -16, 6, -0.28 * call, () => {
    paint(
      c,
      "#1f8696",
      [3, 7],
      [-3, -29, -31, -24, -31, 0],
      [-20, -12, -20, 6, 3, 7],
    );
    paint(
      c,
      teal,
      [5, 6],
      [-6, -16, -24, -10, -29, 11],
      [-19, 1, -9, 10, 5, 6],
    );
  });
  pose(c, 0, 9, -0.21 * call, () => {
    paint(
      c,
      cream,
      [-23, -8],
      [-13, 9, 5, 18, 13, -6],
      [18, -28, 1, -24, -3, -14],
      [-4, -7, -9, -4, -23, -8],
    );
    oval(c, "#ef7247", -6, 0, 12, 7, -0.15 + 0.37 * call);
    line(c, gold, 3, [-14, -3], [-8, 3, -2, 1]);
    pose(c, 10, -16 - 5 * call, -0.34 * call, () => {
      oval(c, red, 4, 7, 4, 7);
      for (let i = 0; i < 3; i++) oval(c, "#f74757", -6 + i * 5, -8, 4, 6 - i);
      oval(c, white, 0, 0, 10, 10);
      oval(c, navy, 3, -2, 2.5);
      paint(c, "#f47f30", [8, 4], [18, 4 + 6 * call], [9, 8]);
      paint(c, gold, [8, 3], [9, -2], [20, 2]);
    });
  });
  for (let i = -1; i <= 1; i++)
    line(c, cream, 3, [36, -9 + 7 * i], [37 + 9 * call, -9 + 11 * i]);
}

function firstYawn({ c, t, ink }) {
  const rise = ease(t, 0.06, 0.53),
    yawn = peak(t, 0.39, 0.22),
    blink = peak(t, 0.73, 0.07);
  const awake = ease(t, 0.38, 0.58);
  ink({ rotate: 0.014 * sin(t * turn), y: -0.033 * rise });
  pose(c, 0, 11 - 15 * rise, 0.08 * sin(t * 8), () => {
    for (let i = 0; i < 11; i++)
      pose(c, 0, 0, (turn * i) / 11 + t * 0.48, () => {
        const r = 18 + 5 * rise + sin(t * 12 + i * 0.7);
        paint(c, "#ff943a", [-5, -15], [0, -r], [5, -15]);
      });
    oval(c, "#eb7244", 0, 0, 18.5);
    oval(c, gold, 0, -1, 17.5);
    line(c, "#fff099", 3, [-12, -9], [-9, -13, -5, -13]);
    mirror(c, () => {
      if (awake < 0.59 || blink > 0.6)
        line(c, navy, 2.1, [4, -3], [7, 0, 10, -3]);
      else oval(c, navy, 7, -3, 2.2, 3.2);
      oval(c, "#ff9063", 11, 2, 3.4, 1.6);
    });
    if (awake < 0.6) oval(c, berry, 0, 4, 2.1 + yawn * 1.5, 1.6 + yawn * 3.8);
    else line(c, navy, 2.2, [-4, 4], [0, 9, 4, 4]);
  });
  const top = 7 + 9 * rise + 2 * yawn;
  path(
    c,
    "#685ab5",
    navy,
    2.2,
    [-34, top - 3],
    [-14, top + 3, 12, top - 5, 34, top - 2],
    [32, 22, 18, 26],
    [2, 29, -28, 26, -34, top - 3],
  );
  line(
    c,
    "#baa3ff",
    3,
    [-32, top - 3],
    [-14, top + 3, 12, top - 5, 32, top - 2],
  );
  for (let i = -2; i <= 2; i++)
    flare(c, 11 * i, top + 4 + sin(i + t * 8), 3.5, cream);
  for (const s of sides) {
    const x = s * (18 + 10 * rise);
    oval(c, gold, x, top - 3, 5.5, 4.3);
    line(c, "#e37e47", 1.5, [x, top - 4], [x + s, top]);
    flare(c, s * 35, -4 + 5 * s, 6 * peak(t, s < 0 ? 0.47 : 0.62, 0.2), gold);
  }
}

function cupid({ c, t, ink }) {
  const draw = ease(t, 0.03, 0.36);
  const fire = ease(t, 0.375, 0.68);
  const snap = peak(t, 0.45, 0.09);
  const tail = -31 - 13 * draw + 46 * fire;
  const cord =
    -29 - 13 * draw + 31 * ease(t, 0.37, 0.45) - 8 * ease(t, 0.45, 0.58);
  ink({
    x: -0.025 * draw + 0.06 * fire - 0.035 * ease(t, 0.73, 1),
    scaleX: 1 - 0.064 * snap,
  });
  pose(c, 0, -0.5, -0.063 - 0.072 * fire, () => {
    const tip = -19 + 6 * draw - 5 * snap;
    line(c, cream, 2, [tip, -25], [cord, 0], [tip, 25]);
    for (const s of sides) {
      const bow = [
        [tip, 25 * s],
        [
          -20,
          17 * s,
          -4 - 7 * draw + 7 * snap,
          17 * s,
          -6 - 7 * draw + 6 * snap,
          0,
        ],
      ];
      line(c, "#a3484c", 8, ...bow);
      line(c, gold, 4, ...bow);
      oval(c, cream, tip, 25 * s, 3);
      paint(
        c,
        red,
        [tail, 0],
        [tail - 8, 9 * s],
        [tail + 3, 9 * s],
        [tail + 12, 0],
      );
      line(c, "#ffb7bc", 2, [tail + 1, s], [tail - 4, 6 * s]);
    }
    line(c, "#ffda8a", 4, [tail, 0], [tail + 42, 0]);
    pose(c, tail + 43, 0, -PI / 2, () => {
      heart(c, 0, 0, 12 + 2 * fire, "#cd3057");
      heart(c, 0, -1, 10 + 2 * fire, red);
      oval(c, white, -5, -5, 2);
    });
    line(c, "#a55c49", 6, [-8 - 6 * draw, -4], [-8 - 6 * draw, 4]);
  });
}

function avocados({ c, t, ink }) {
  const meet = ease(t, 0.09, 0.41) - 0.24 * peak(t, 0.73, 0.18);
  const bump = peak(t, 0.42, 0.125);
  const eyes = peak(t, 0.5, 0.12);
  ink({ scaleX: 1 - 0.06 * bump, scaleY: 1 + 0.041 * bump });
  mirror(c, (sign) => {
    pose(
      c,
      34 - 16 * meet,
      1 - 6 * sin(meet * PI),
      -0.29 * meet + 0.16 * bump,
      () => {
        const pear = [
          [0, -23],
          [11, -23, 12, -6, 17, 4],
          [26, 29, -23, 32, -18, 5],
          [-14, -8, -11, -23, 0, -23],
        ];
        path(c, "#a4d550", "#318d70", 4, ...pear);
        c.scale(0.83, 0.88);
        paint(c, "#eaff94", ...pear);
        line(c, white, 3, [-8, -11], [-6, -17, -3, -17]);
        for (const x of [-6, 6]) {
          if (eyes > 0.54) line(c, navy, 2.6, [x - 2, -5], [x, -8, x + 2, -5]);
          else oval(c, navy, x, -6, 2, 2.8 - 2 * eyes);
          oval(c, "#f69573", x * 1.75, -1, 3, 1.7);
        }
        line(c, navy, 1.8, [-3, -3], [0, 1, 3, -3]);
        oval(c, "#b1d451", 0, 11, 11, 10);
        if (sign > 0) {
          heart(c, 0, 11, 10 + 2 * bump, berry);
          heart(c, 0, 10, 8 + 2 * bump, red);
          oval(c, cream, -4, 6, 1.7);
        } else {
          oval(c, "#88b841", 0, 10, 8, 7);
          line(c, cream, 2, [-5, 14], [0, 19, 6, 13]);
        }
      },
    );
  });
  const till = ease(t, 0.35, 0.58);
  heart(c, 0, -11 - 13 * till, 6 * till * (1 - ease(t, 0.72, 0.95)));
}

function telephone({ c, t, ink }) {
  const u = ease(t, 0.1, 0.84);
  const talk = peak(t, 0.13, 0.12) + peak(t, 0.85, 0.13);
  const sag = 11 - 9 * sin(u * PI);
  ink({ rotate: 0.025 * sin(u * turn), y: -0.035 * talk });
  line(c, cream, 2.7, [-26, 1], [0, sag * 2, 26, 1]);
  mirror(c, (s) => {
    const buzz = sin(49 * t) * peak(t, s === 1 ? 0.84 : 0.16, 0.18);
    pose(c, 33 + 2 * buzz, 0, 0.11 + 0.08 * buzz, () => {
      path(
        c,
        s === 1 ? red : teal,
        navy,
        2,
        [-13, -10],
        [10, -16],
        [10, 17],
        [-13, 11],
      );
      paint(
        c,
        s === 1 ? "#d43b61" : "#217895",
        [-12, 4],
        [10, 4],
        [10, 16],
        [-12, 10],
      );
      line(c, cream, 3, [-8, -6], [4, -9]);
      oval(c, cream, 10, 0, 6, 17);
      oval(c, s === 1 ? berry : "#195b72", 11, 0, 4, 14);
      oval(c, navy, -13, 1, 2);
      for (const d of sides)
        line(c, gold, 3, [19, d * 4], [20 + 2 * buzz, d * 9]);
    });
  });
  const x = 49 * u - 24.5,
    y = 1 + 4 * u * (1 - u) * sag;
  heart(c, x, y, 6 + 8 * sin(u * PI), berry);
  heart(c, x, y - 1, 5 + 7 * sin(u * PI));
  oval(c, cream, x - 5 * sin(u * PI), y - 5 * sin(u * PI), 1.9);
}

function bonbons({ c, t, ink }) {
  const open = ease(t, 0.06, 0.44) - ease(t, 0.72, 0.96);
  const pick = peak(t, 0.61, 0.21);
  ink({ rotate: -0.032 * open, y: -0.029 * pick });
  pose(c, -21 * open, 3, 0.07 * open, () => {
    heart(c, 0, 3, 25, berry);
    heart(c, 0, 0, 25, red);
    heart(c, 0, 0, 21, gold);
    heart(c, 0, 0, 19, "#71344a");
    for (const [x, y] of [
      [-9, -7],
      [9, -7],
      [0, 6],
    ]) {
      const lift = x > 0 ? 13 * pick : 0;
      oval(c, "#4b243d", x, y + 2, 7);
      oval(c, x > 0 ? "#ffd79f" : "#c67956", x, y - lift, 7);
      for (const dx of [-3, 2])
        line(
          c,
          x > 0 ? berry : cream,
          1.9,
          [x + dx - 1, y - lift - 4],
          [x + dx + 2, y - lift + 4],
        );
    }
  });
  pose(c, 22 * open, 2 - 4 * open, -0.19 * open, () => {
    heart(c, 0, 3, 26, berry);
    heart(c, 0, 0, 26, "#f85974");
    heart(c, 0, 0, 22, "#ff8e97");
    line(c, red, 7, [-13, -16], [10, 12]);
    line(c, gold, 5, [-13, -17], [10, 11]);
    mirror(c, () => line(c, cream, 4, [0, -3], [17, -23, 21, 4, 0, -3]));
    oval(c, gold, 0, -4, 5);
  });
}

function mixtape({ c, t, ink }) {
  const rewind = ease(t, 0.11, 0.83);
  const click = peak(t, 0.11, 0.1) + peak(t, 0.83, 0.09);
  ink({ y: 0.034 * click, rotate: -0.021 * sin(turn * rewind) });
  const loose = peak(t, 0.47, 0.36);
  pose(c, 0, click * 2 - 5 * loose, 0.065 * sin(turn * rewind), () => {
    c.scale(0.92, 0.83);
    if (loose > 0.012) {
      const end = 39 + 13 * loose;
      for (const s of sides) {
        line(
          c,
          "#d59472",
          3.5,
          [20 * s, 16],
          [end * s, 35, end * s, 5],
          [end * s, -4, (end - 12) * s, 1, (end - 6) * s, 10],
          [s * 37, 19, s * 22, 21],
        );
      }
    }
    box(c, "#36648b", -40, -23, 80, 46, 6);
    box(c, "#83dee6", -40, -24, 80, 44, 6);
    box(c, "#fff2c2", -35, -19, 70, 32, 3);
    box(c, red, -35, -16, 70, 5, 1);
    box(c, "#373452", -29, -9, 58, 19, 9);
    box(c, "#9391ac", -11, -5, 22, 11, 2);
    for (const s of sides) {
      const amount = s > 0 ? 1 - rewind : rewind;
      pose(c, s * 18, 0, -3 * turn * rewind, () => {
        oval(c, "#29233d", 0, 0, 8 + 5 * amount);
        oval(c, cream, 0, 0, 7.5);
        oval(c, navy, 0, 0, 5);
        for (let j = 0; j < 5; j++) {
          c.rotate(turn / 5);
          line(c, cream, 2, [0, 4], [0, 6]);
        }
      });
      oval(c, navy, 34 * s, 16, 2);
    }
    paint(c, "#4196ac", [-24, 21], [-19, 13], [19, 13], [24, 21]);
    for (const x of [-15, 15]) oval(c, navy, x, 17, 2.6);
    heart(c, 0, 0, 7 + 2 * loose, "#fa6079");
    oval(c, white, -3, -3, 1.6);
  });
}

function locket({ c, t, ink }) {
  const open = ease(t, 0.075, 0.43) - ease(t, 0.76, 0.99);
  const tilt = 0.17 * sin(turn * 1.5 * t) * (1 - 0.71 * open);
  const flip = cos(open * PI);
  ink({ rotate: tilt * 0.24, scaleX: 1 + 0.035 * open });
  pose(c, 18 * open, 3, tilt, () => {
    for (const s of sides) {
      line(c, "#c88435", 3, [s * 22, -27], [s * 10, -19, 0, -19]);
      for (let i = 1; i < 5; i++)
        oval(c, cream, s * i * 5, -19 - i * i * 0.46, 1.7);
    }
    oval(c, gold, 0, -20, 5);
    oval(c, navy, 0, -20, 2.5);
    oval(c, "#cc7737", 0, 1, 19, 23);
    oval(c, gold, 0, 0, 18, 22);
    oval(c, cream, 0, 0, 14.5, 18);
    oval(c, "#48588e", -1, -4, 7, 8);
    oval(c, "#48588e", -7, -9, 4);
    paint(
      c,
      "#48588e",
      [3, -8],
      [8, -2],
      [5, -2],
      [4, 4],
      [-1, 5],
      [11, 10],
      [5, 18, -6, 19, -11, 10],
      [-5, 4],
      [-5, -3],
    );
    line(c, red, 3, [-5, 4], [3, 5]);
    oval(c, "#fff4ae", -2, 0, 1.7);
    pose(c, -18, 0, 0, () => {
      c.scale(flip, 1);
      oval(c, "#b66a35", 18, 1, 18, 22);
      oval(c, gold, 18, 0, 18, 22);
      oval(c, flip > 0 ? "#e99543" : "#f7c88d", 18, 0, 14, 17);
      if (flip > 0) heart(c, 18, 0, 10, berry);
      else {
        line(c, "#658d51", 3, [17, 12], [24, 4, 16, -3]);
        oval(c, "#79a954", 15, 7, 5, 2, 0.61);
        for (let i = 0; i < 5; i++)
          oval(
            c,
            "#6170bf",
            17 + 6 * cos((i * turn) / 5),
            -4 + 6 * sin((i * turn) / 5),
            4,
          );
        oval(c, cream, 17, -4, 3);
      }
    });
    box(c, "#f6a845", -20, -6, 4, 12, 2);
    flare(c, 13, -15, 8 * peak(t, 0.58, 0.14));
  });
}

function film({ c, t, ink }) {
  const roll = ease(t, 0.05, 0.94);
  const feed = ease(t, 0.07, 0.42);
  ink({ x: 0.026 * sin(turn * roll), y: -0.025 * sin(2 * turn * roll) });
  pose(c, -20 + 17 * (1 - feed), -2, -1.6 * turn * roll, () => {
    oval(c, "#69719a", 0, 0, 24);
    oval(c, "#d9e8ff", 0, 0, 22);
    for (let i = 0; i < 5; i++) {
      c.rotate(turn / 5);
      oval(c, navy, 0, 13, 6.8);
      line(c, white, 2, [-5, 8], [0, 4, 5, 8]);
    }
    oval(c, navy, 0, 0, 4);
    oval(c, "#abbfe3", 0, 0, 1.8);
  });
  pose(c, -21, 22, -0.08, () => {
    const w = 15 + 59 * feed;
    box(c, "#494566", 0, -31, w, 32, 2);
    c.clip();
    for (let i = -2; i < 4; i++) {
      const x = i * 30 + 48 * roll;
      const night = i % 2 !== 0;
      box(c, night ? "#6673bc" : "#ff9474", x + 2, -25, 27, 20, 1);
      oval(c, cream, x + 12, -18, 5);
      if (night) {
        oval(c, "#6673bc", x + 14, -20, 4);
        flare(c, x + 21, -20, 2.8);
        paint(
          c,
          navy,
          [x + 2, -5],
          [x + 2, -10],
          [x + 14, -8],
          [x + 21, -17],
          [x + 29, -9],
          [x + 29, -5],
        );
      } else {
        paint(
          c,
          "#594568",
          [x + 2, -5],
          [x + 2, -12],
          [x + 9, -16],
          [x + 15, -12],
          [x + 22, -20],
          [x + 29, -11],
          [x + 29, -5],
        );
      }
      for (let j = 0; j < 3; j++)
        for (let y of [-29, -4]) box(c, cream, x + 2 + j * 10, y, 6, 3, 1);
    }
  });
}

function fairAlbum({ c, t, ink }) {
  const reveal = ease(t, 0.05, 0.46),
    close = ease(t, 0.71, 0.99);
  const roll = turn * t * 0.38;
  ink({ y: -0.03 * sin(roll), rotate: 0.026 * sin(2 * roll) });
  pose(c, 0, 0, -0.055 + 0.08 * close, () => {
    box(c, berry, -52, -23, 104, 51, 5);
    mirror(c, () => {
      path(
        c,
        cream,
        "#eeb98c",
        1.8,
        [0, -21],
        [16, -27, 35, -25, 48, -22],
        [48, 22],
        [25, 18, 12, 19, 0, 24],
        [0, -21],
      );
    });
    pose(c, -24, -3, -0.09, () => {
      box(c, "#7e526a", -19, -17, 38, 34, 1);
      box(c, "#ffc57a", -17, -15, 34, 30, 1);
      line(c, berry, 3, [-10, 12], [0, -1], [10, 12]);
      c.beginPath();
      c.arc(0, -2, 11, 0, turn);
      c.strokeStyle = berry;
      c.lineWidth = 2;
      c.stroke();
      for (let i = 0; i < 6; i++) {
        const a = roll + (i * turn) / 6,
          x = 11 * cos(a),
          y = -2 + 11 * sin(a);
        line(c, berry, 1.7, [0, -2], [x, y]);
        box(c, i % 2 ? "#7e526a" : white, x - 2.6, y - 2, 5.2, 5, 1);
      }
    });
    pose(c, 24, -2, 0.09, () => {
      box(c, "#805365", -18, -17, 36, 33, 1);
      box(c, "#ffc581", -16, -15, 32, 29, 1);
      mirror(c, (s) => {
        const ink = s > 0 ? "#5a394c" : "#a95a4b";
        paint(c, ink, [0, 14], [0, 1, 15, 0, 16, 14]);
        oval(c, ink, 7, 0, 6);
      });
      heart(c, 0, -9, 6 + peak(t, 0.59, 0.13), berry);
    });
    const fold = cos(PI * reveal);
    if (Math.abs(fold) > 0.015 && reveal < 1) {
      c.scale(fold, 1);
      c.globalAlpha *= 1 - ease(reveal, 0.63, 1);
      paint(
        c,
        "#ffdfae",
        [0, -21],
        [20, -29, 48, -23],
        [48, 21],
        [23, 18, 0, 24],
      );
      heart(c, 23, -2, 12, berry);
    }
  });
}

function current(c, t, y) {
  const dy = sin(turn * t) * 3;
  paint(
    c,
    "#298fc9",
    [-53, y],
    [-22, y - 9 + dy, 10, y + 8, 53, y - 2],
    [48, y + 8, 29, y + 9, 11, y + 8],
    [-15, y + 5, -48, y + 12, -53, y],
  );
  for (let i = 0; i < 3; i++) {
    const p = (t + i / 3) % 1;
    const x = -44 + 88 * p;
    const h = y + 4 + sin(p * turn * 2);
    line(c, ice, 2, [x - 7 * sin(p * PI), h], [x + 7 * sin(p * PI), h - 1]);
  }
}

function mill({ c, t, ink }) {
  const spin = turn * t * 0.54;
  ink({ rotate: sin(spin * 8) * 0.02 });
  box(c, "#f3b275", -35, -10, 38, 28, 2);
  box(c, "#a0564a", -30, -6, 10, 13, 2);
  box(c, cream, -28, -4, 6, 8, 1);
  path(c, "#d84a55", "#8c3c54", 2, [-44, -9], [-18, -26], [11, -9]);
  line(c, "#ff9e71", 3, [-40, -11], [-18, -25], [7, -10]);
  oval(c, cream, -18, -16, 4);
  line(c, "#6f4c53", 6, [-6, 1], [16, 1]);
  pose(c, 14, 0, -spin, () => {
    c.beginPath();
    c.arc(0, 0, 20, 0, turn);
    c.lineWidth = 6;
    c.strokeStyle = "#ad6241";
    c.stroke();
    for (let i = 0; i < 8; i++) {
      c.rotate(turn / 8);
      line(c, "#ffb25c", 4, [0, 0], [0, 23]);
      box(c, "#e5854e", -6, 19, 12, 6, 1);
      line(c, "#ffdc86", 2, [-5, 23], [5, 23]);
    }
    oval(c, "#70415a", 0, 0, 7);
    oval(c, cream, 0, 0, 3);
  });
  current(c, t, 17);
  for (let i = 0; i < 3; i++) {
    const p = (t * 4.32 + i / 3) % 1;
    oval(
      c,
      ice,
      29 + 14 * p,
      17 - 10 * sin(p * PI),
      2 * sin(p * PI),
      3 * sin(p * PI),
      0.5,
    );
  }
}

function stoneBridge({ c, t, ink }) {
  const ripple = sin(2 * turn * t);
  ink({ y: 0.026 * ripple, rotate: 0.018 * sin(turn * t) });
  for (const s of sides) {
    oval(c, "#338374", 45 * s, -6, 11, 14);
    oval(c, "#88be53", 49 * s, -4, 10, 9);
    oval(c, "#91ce63", 42 * s, -17, 6, 8);
  }
  paint(
    c,
    "#2c8cdc",
    [-44, -2],
    [44, -2],
    [63, 12, 20, 13, 55, 24],
    [26, 33, -23, 25, -41, 16],
    [-62, 7, -44, -2],
  );
  paint(
    c,
    "#47c9ed",
    [-19, -1],
    [18, -1],
    [3, 15, 29, 12, 49, 25],
    [8, 29, -33, 17, -19, -1],
  );
  for (let i = 0; i < 9; i++) {
    const u = (t * 1.4 + i / 9) % 1;
    const x = ((i % 3) - 1) * 30 * (1 - u) + 27 * u * u,
      y = 2 + 21 * u;
    const width = 8 * sin(u * PI);
    line(c, ice, 2, [x - width, y], [x, y + 3, x + width, y + 1]);
  }
  const u = ease(t, 0, 0.92);
  pose(
    c,
    -8 * sin(PI * u) + 33 * u * u,
    -7 + 27 * u + 1.2 * ripple,
    -0.3 + 0.26 * ripple,
    () => {
      paint(c, gold, [-10, 0], [-6, -9, 5, -5, 10, 1], [6, 6, -6, 5, -10, 0]);
      line(c, "#b9552a", 1.8, [-11, -1], [2, 1]);
    },
  );
  for (let i = -1; i <= 1; i++) {
    pose(c, 30 * i, 0, 0, () => {
      paint(
        c,
        "#be856f",
        [-16, 5],
        [-16, -19],
        [16, -19],
        [16, 5],
        [11, 5],
        [11, -15, -11, -15, -11, 5],
      );
      line(c, "#ffd392", 3, [-12, 2], [-12, -15, 12, -15, 12, 2]);
      box(c, "#ffdbac", -3, -13, 6, 7, 1);
    });
  }
  line(c, "#f1bf98", 5, [-49, -18], [49, -18]);
  for (let i = -1; i <= 2; i++) {
    const x = i * 30 - 15;
    line(c, "#b8ffff", 2, [x - 6, 6], [x, 8 + ripple, x + 6, 6]);
  }
}

function rapids({ c, t, ink }) {
  ink({ x: 0.035 * sin(turn * t), y: -0.025 * cos(2 * turn * t) });
  for (const [x, y, r] of [
    [12, -24, 17],
    [-9, -30, 23],
  ]) {
    paint(
      c,
      "#7386b0",
      [x - r, y + r],
      [x - 2, y + 1, x, y, x + 2, y + 1],
      [x + r, y + r],
    );
    paint(c, "#b1c4dc", [x, y], [x + r, y + r], [x + 4, y + r]);
    paint(
      c,
      white,
      [x - r * 0.47, y + r * 0.47],
      [x - 2, y + 1, x, y, x + 2, y + 1],
      [x + r * 0.47, y + r * 0.47],
      [x + r * 0.19, y + r * 0.37],
      [x, y + r * 0.55],
      [x - r * 0.18, y + r * 0.36],
    );
  }
  paint(
    c,
    "#a44941",
    [-59, 8],
    [-49, -14, -27, -8, 0, -12],
    [33, -17, 57, -5, 59, 9],
    [58, 24, 26, 28, -2, 28],
    [-33, 28, -58, 22, -59, 8],
  );
  paint(
    c,
    "#e48046",
    [-59, 8],
    [-47, -1, -42, -5, -24, -5],
    [12, 3, 39, -11, 59, 9],
    [58, 24, 26, 28, -2, 28],
    [-33, 28, -58, 22, -59, 8],
  );
  const point = (u, lane) => [
    14 * sin(2 * PI * u - 0.6) + lane * (4 + 18 * u),
    -12 + 41 * u,
  ];
  const bank = (lane) =>
    Array.from({ length: 41 }, (_, i) => point(i / 40, lane));
  paint(c, "#ffd882", ...bank(-1.14), ...bank(1.14).reverse());
  paint(c, "#188ed0", ...bank(-1), ...bank(1).reverse());
  paint(c, "#42d8f0", ...bank(-0.78), ...bank(0.78).reverse());
  for (let i = 0; i < 11; i++) {
    const u = (t * 1.2 + i / 11) % 1,
      lane = ((i % 3) - 1) * 0.58;
    const d = Math.min(u, 0.04 + 0.12 * u);
    line(c, i % 3 === 1 ? white : "#caffff", 1.4 + 2 * u, point(u - d, lane), [
      ...point(u - d * 0.5, lane),
      ...point(u, lane),
    ]);
  }
  for (const s of sides)
    pose(c, 0, 0, 0, () => {
      c.scale(s, 1);
      for (const [x, y, w, h] of [
        [39, -16, 9, 22],
        [51, -11, 8, 23],
        [33, -8, 9, 16],
      ]) {
        paint(
          c,
          "#a74938",
          [x - w, y],
          [x + w, y],
          [x + w + 2, y + h - 2],
          [x - 3, y + h],
          [x - w - 5, y + h - 3],
        );
        paint(
          c,
          "#f49b56",
          [x - w, y],
          [x, y + 1],
          [x - 2, y + h],
          [x - w - 5, y + h - 3],
        );
        line(
          c,
          "#ce5d38",
          3,
          [x - w - 1, y + h * 0.44],
          [x - 1, y + h * 0.44 + 2],
          [x + w, y + h * 0.44],
        );
        paint(c, "#ffd695", [x - w, y], [x - 2, y - 3], [x + w, y], [x, y + 3]);
      }
      line(c, "#ffb961", 2.5, [43, 18], [50, 16]);
    });
  for (const [x, y, r] of [
    [23, 2, 5],
    [-16, 8, 6],
    [-36, 17, 8],
    [6, 19, 7],
  ]) {
    oval(c, "#536885", x, y, r, 0.76 * r);
    oval(c, "#abb8cb", x - r * 0.18, y - r * 0.34, 0.72 * r, 0.34 * r, -0.25);
    for (let i = 0; i < 3; i++) {
      const v = (t * 3 + i / 3) % 1;
      oval(
        c,
        white,
        x + (i - 1) * r * 0.62,
        y + r * 0.48 + v * 3,
        r * 0.52,
        1.8 + 0.85 * sin(turn * v),
      );
    }
  }
}

function liftoff({ c, t, ink }) {
  const release = ease(t, 0.21, 0.47);
  const ignite = ease(t, 0.32, 0.48);
  const rumble = peak(t, 0.48, 0.18);
  const lift = ease(t, 0.46, 0.94);
  const plume = ignite * (0.89 + 0.11 * sin(47 * t));
  ink({ y: -0.055 * lift, x: 0.014 * rumble * sin(53 * t) });
  line(c, "#637d9a", 5, [-43, 25], [35, 25]);
  line(c, "#ee5360", 3, [-30, -14], [-30, -26]);
  oval(c, cream, -30, -26, 2 + peak(t, 0.22, 0.14));
  for (let i = 0; i < 4; i++) {
    const y = -17 + 10 * i,
      color = i % 2 ? white : "#fc4757";
    line(c, color, 3, [-36, y], [-24, y + 10]);
    line(c, color, 3, [-24, y], [-36, y + 10]);
    for (const x of [-36, -24]) line(c, color, 4, [x, y], [x, y + 10]);
  }
  for (const y of [-13, 4])
    pose(c, -23, y, 0.97 * release, () => {
      line(c, "#db4056", 5, [0, 0], [23, 0]);
      line(c, cream, 3, [2, -1], [12, -1]);
      box(c, "#b8d7ef", 20, -3, 5, 7, 1);
    });
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1;
    const puff = ignite * (1 - 0.57 * lift);
    const spread = (i + 1) * (2 + 2 * lift);
    oval(
      c,
      i % 2 ? white : "#bdccdd",
      12 + side * spread,
      20 - 3 * sin(i + lift * 7),
      9 * puff,
      7 * puff,
    );
  }
  pose(c, 11 + 0.65 * rumble * sin(53 * t), 2 - 11 * lift, 0, () => {
    paint(c, "#ff7538", [-8, 11], [0, 11 + (11 + 12 * lift) * plume], [8, 11]);
    paint(c, cream, [-5, 11], [0, 11 + (7 + 8 * lift) * plume], [5, 11]);
    mirror(c, () => paint(c, red, [9, -4], [22, 1, 18, 14], [8, 7]));
    box(c, "#577498", -10, 7, 20, 6, 1.5);
    paint(
      c,
      white,
      [0, -20],
      [14, -14, 15, 0, 11, 8],
      [-11, 8],
      [-15, 0, -14, -14, 0, -20],
    );
    paint(c, red, [0, -20], [7, -16, 10, -11], [-10, -11], [-7, -17, 0, -20]);
    oval(c, navy, 0, -2, 8);
    oval(c, teal, 0, -2, 5.6);
    oval(c, ice, -1.8, -4, 2);
  });
}

function seal({ c, t, ink }) {
  const clap = peak(t, 0.23, 0.125) + peak(t, 0.47, 0.13) + peak(t, 0.72, 0.13);
  const cheer = peak(t, 0.29, 0.12) + peak(t, 0.53, 0.12) + peak(t, 0.78, 0.12);
  ink({ scaleX: 1 - 0.049 * clap, y: -0.038 * cheer });
  oval(c, "#6996ad", 0, 23, 31, 5);
  pose(c, 0, 2 - 3 * cheer, 0, () => {
    oval(c, "#85c4da", 0, 9, 23, 15);
    oval(c, white, 0, 10, 16, 13);
    oval(c, "#bfe8ed", 0, -7, 21, 16);
    for (let s of sides) {
      oval(c, navy, 9 * s, -10, 3, 3.8 - 2 * clap);
      oval(c, red, 15 * s, -5, 3.5, 2);
      oval(c, white, 4 * s, -3, 6, 4.5);
      line(c, navy, 1.8, [10 * s, -3], [23 * s, -1]);
      line(c, navy, 1.8, [10 * s, 0], [21 * s, 4]);
    }
    oval(c, navy, 0, -6, 4, 2.8);
    mirror(c, () => {
      const end = 29 - 24 * clap;
      path(
        c,
        "#77c1d8",
        "#396b9c",
        2.5,
        [18, 19],
        [31, 16, end + 6, 4, end + 2, 4],
        [end - 6, 3, end - 6, 10, end - 1, 13],
        [13, 20, 15, 22, 18, 19],
      );
      line(c, ice, 2, [18, 16], [end, 8]);
      if (cheer > 0)
        for (let i = -1; i <= 1; i++)
          line(c, gold, 3 * cheer, [34, i * 6], [34 + 12 * cheer, i * 11]);
    });
  });
}

function craneGarland({ c, t, ink }) {
  const wind = sin(turn * t);
  ink({
    scaleX: 1 + 0.039 * sin(PI * t),
    rotate: -0.025 * wind,
    y: 0.029 * sin(2 * turn * t),
  });
  const crane = (x, y, s, side, light, base, fold) => {
    const swing = sin(turn * t * 1.3 + x * 0.06);
    line(
      c,
      cream,
      1.7,
      [x, -28],
      [x + 3 * swing, y],
      [x + 2 * swing, y + 20 * s],
    );
    oval(c, gold, x + 2 * swing, y + 20 * s, 2.6 * s);
    pose(c, x + 3 * swing, y, 0.12 * swing, () => {
      c.scale(s * side, s);
      const open = ease(t, 0.08, 0.38) + 0.12 * sin(15 * t + x * 0.1);
      const tip = [-14 - 3 * open, 1 - 20 * open];
      paint(c, fold, [-11, 5], [-32, -15], [1, 5]);
      paint(c, light, [-11, 5], [-32, -15], [-8, 1]);
      paint(c, base, [-5, 8], tip, [6, 1]);
      paint(c, light, [9, 7], [20, -12], [26, -13], [15, 9]);
      paint(c, base, [20, -12], [26, -13], [33, -4], [24, -8]);
      paint(c, fold, [-12, 3], [3, -3], [16, 8], [1, 13]);
      paint(c, light, [-12, 3], [3, -3], [1, 13]);
      paint(c, base, [-2, 7], [3 + 6 * open, 4 - 24 * open], [14, 9], [1, 13]);
      paint(c, light, [3 + 6 * open, 4 - 24 * open], [14, 9], [6, 5]);
    });
  };
  crane(-43, -15, 0.5, -1, "#caffd2", "#56d8aa", "#368986");
  crane(43, -15, 0.5, 1, "#fff8c5", "#ffb345", "#d76730");
  crane(0, 6, 1.05, 1, "#ffe7e3", "#ff7f91", "#b93b6b");
}

function duel({ c, t, ink }) {
  const clash =
    ease(t, 0.06, 0.39) -
    0.34 * peak(t, 0.58, 0.16) +
    0.17 * peak(t, 0.75, 0.13) -
    ease(t, 0.78, 1);
  const shock = peak(t, 0.41, 0.14) + 0.6 * peak(t, 0.74, 0.1);
  ink({ rotate: 0.027 * shock * sin(t * 43), scale: 1 + 0.036 * shock });
  mirror(c, (s) => {
    pose(c, 25 - 22 * clash, 5 - 0.5 * clash, 0.48 + 0.11 * clash, () => {
      paint(c, ice, [16, -4], [-27, -4], [-36, 0], [-27, 4], [16, 4]);
      paint(c, "#618ac4", [-36, 0], [17, 0], [17, 4], [-27, 4]);
      line(c, white, 2, [-26, -3], [16, -3]);
      line(c, s > 0 ? red : teal, 7, [17, 0], [32, 0]);
      for (let x = 21; x < 32; x += 5) line(c, cream, 2, [x, -3], [x - 2, 3]);
      oval(c, gold, 33, 0, 4);
      line(c, gold, 5, [15, -10], [19, 0, 15, 10]);
      oval(c, "#ef8536", 17, 0, 3.6);
    });
    if (shock > 0)
      line(c, gold, 3 * shock, [8, -7], [9 + 9 * shock, -9 - 7 * shock]);
  });
  flare(c, 0, 5 - (25 - 22 * clash) * 0.63, 13 * shock);
}

function suspendedPair({ c, t, ink }) {
  const swing = sin(turn * 1.6 * t) * (0.82 - 0.45 * t);
  const tug = peak(t, 0.31, 0.14);
  ink({ x: 0.048 * swing, y: -0.035 * tug });
  line(c, "#b5c0d6", 3, [-47, -25], [0, -20, 47, -25]);
  mirror(c, (s) => {
    const x = 15 + s * 13 * swing + 2 * tug,
      y = 3 - 3 * tug + s * 2 * cos(turn * t);
    line(c, cream, 2.5, [0, -23], [x * 0.7, -20, x, y - 8]);
    pose(c, x, y, 0.27 - s * 0.36 * swing, () => {
      box(c, white, -13, -12, 26, 34, 11);
      box(c, s > 0 ? "#e14b64" : "#396cc0", -12, -15, 24, 33, 10);
      oval(c, navy, 0, -8, 8, 5);
      oval(c, "#ffe3bf", 0, -6, 5, 2);
      for (let i = 0; i < 3; i++) {
        const h = i * 4;
        line(c, cream, 2.6, [-6, h], [6, h - 2]);
      }
      paint(c, white, [-11, 13], [0, 7, 11, 13], [9, 24, -10, 24, -11, 13]);
      line(c, "#e3af8b", 2, [-9, 16], [0, 11, 9, 16]);
    });
  });
  oval(c, white, 0, -23, 4);
}
export default {
  sunrise: [orbitalDawn, daybreak, firstYawn],
  love: [cupid, avocados, telephone, bonbons],
  memory: [mixtape, locket, film, fairAlbum],
  river: [mill, stoneBridge, rapids],
  rocket: [liftoff],
  clap: [seal],
  origami: [craneGarland],
  sword: [duel],
  sneakers: [suspendedPair],
};

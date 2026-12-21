const { sin, cos, PI } = Math;
const both = [-1, 1];
const cream = "#fff6dc",
  cocoa = "#492338",
  ice = "#b4f6ff";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const beat = (t, m, w) => 1 - ease(Math.abs(t - m), 0, w);
function pose(c, x, y, r, fn) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  fn();
  c.restore();
}
function path(c, fill, stroke, width, first, ...parts) {
  c.beginPath();
  c.moveTo(...first);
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
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
const draw = (c, f, ...p) => path(c, f, null, 0, ...p);
const line = (c, s, w, ...p) => path(c, null, s, w, ...p);
function oval(c, f, x, y, rx, ry = rx, a = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, PI * 2);
  c.fillStyle = f;
  c.fill();
}
function gleam(c, x, y, k) {
  draw(
    c,
    cream,
    [x, y - 1.3 * k],
    [x + 0.12 * k, y - 0.2 * k, x + k, y],
    [x + 0.13 * k, y + 0.1 * k, x, y + 1.3 * k],
    [x - 0.1 * k, y + 0.1 * k, x - k, y],
    [x - 0.15 * k, y - 0.12 * k, x, y - 1.3 * k],
  );
}
function tear(c, x, y, k, a = 0) {
  if (k <= 0) return;
  pose(c, x, y, a, () => {
    c.scale(k, k);
    path(
      c,
      "#55c5ff",
      "#baf7ff",
      1.6,
      [0, -10],
      [1, -5, 8, 0, 6, 5],
      [4, 12, -6, 11, -6, 4],
      [-6, 0, -2, -5, 0, -10],
    );
    oval(c, "#367beb", 1, 6, 3.5, 1.8, -0.35);
    oval(c, "#fff", -2, 1, 1.5, 2.6, 0.4);
  });
}

function harvest({ c, t, ink }) {
  const drop = ease(t, 0.04, 0.38),
    bump = beat(t, 0.39, 0.12),
    curl = sin(t * 9);
  const nibble = ease(t, 0.44, 0.63) * (1.6 + 1.6 * cos(t * 48));
  ink({ y: 0.052 * bump - 0.01 * nibble, rotate: -0.027 * curl });
  oval(c, "#96604780", -4, 24, 39, 4);
  pose(c, -9, 17, -0.12 + 0.1 * curl - 0.1 * bump, () => {
    path(
      c,
      "#e2522c",
      "#872738",
      2,
      [-1, 3],
      [-26, 12, -49, -8, -36, -30],
      [-27, -46, 0, -39, -8, -19],
      [-12, -11, -24, -12, -24, -21],
      [-30, -13, -21, -4, 0, -7],
    );
    draw(
      c,
      "#ff9842",
      [-32, -6],
      [-54, -33, -13, -51, -9, -25],
      [-12, -33, -32, -34, -32, -6],
    );
    line(c, "#ffce69", 3, [-33, -28], [-26, -36, -18, -33]);
  });
  oval(c, "#e36c30", -5, 10, 16, 14);
  oval(c, "#ffcc82", 6, 12, 9, 11, -0.14);
  oval(c, "#ff9744", -9, 14, 10, 10);
  oval(c, "#ffb458", -5, 22, 11, 3.4);
  pose(c, 5, -7 + 4 * bump + 0.65 * nibble, 0.1 * bump - 0.03 * nibble, () => {
    draw(c, "#f68d3b", [-11, -4], [-16, -24, -9, -23], [-2, -20, 1, -9]);
    oval(c, "#b03e35", -8, -13, 3, 6, -0.35);
    oval(c, "#ff9f40", 0, 0, 15, 13);
    draw(c, cream, [-11, 3], [-3, -4, 6, 1, 17, 0], [18, 13, -4, 19, -11, 3]);
    oval(c, cocoa, 16, 0, 3.5, 2.6);
    oval(c, cocoa, 6, -3, 3.2, 3.9);
    oval(c, "#fff", 5, -4, 1.3);
    oval(c, "#ff8161", -3, 2, 4, 2);
  });
  const x = 42 - 18 * drop - 4 * ease(t, 0.47, 0.63),
    y = -17 + 25 * drop + 4 * bump - 6 * ease(t, 0.47, 0.63) - nibble;
  pose(c, x, y, 1.5 * (1 - drop) + 0.3 + 0.06 * nibble, () => {
    draw(
      c,
      "#dc8735",
      [-10, -4],
      [-11, 8, -4, 9, 0, 13],
      [6, 8, 11, 8, 10, -4],
    );
    oval(c, "#ffdc7b", -4, 3, 3, 4, -0.4);
    line(c, "#cd7952", 3, [0, -6], [0, -12, 5, -12]);
    path(
      c,
      "#88412c",
      "#ffbc66",
      1.6,
      [-12, -3],
      [-12, -13, 12, -13, 12, -3],
      [10, 1, -11, 1, -12, -3],
    );
  });
  oval(c, "#ffad58", x - 9, y + 5, 7, 4, -0.27);
  if (bump > 0)
    for (const s of both)
      line(
        c,
        "#ffd95e",
        2.6,
        [34, 9 * s + 7],
        [34 + 8 * bump, 9 * s + 7 + s * 6 * bump],
      );
}

function onion({ c, t, ink }) {
  const sob = beat(t, 0.38, 0.12) + beat(t, 0.71, 0.1);
  ink({ y: 0.04 * sob, scaleY: 1 - 0.065 * sob });
  pose(c, 0, -2 + sob * 2, 0.05 * sin(14 * t), () => {
    c.scale(0.97 + 0.08 * sob, 0.93 - 0.09 * sob);
    for (const s of both)
      line(c, "#8fd988", 4, [0, -17], [s * 2, -23, s * 7, -28]);
    path(
      c,
      "#ffbe79",
      "#bc5645",
      2,
      [0, -23],
      [5, -16, 26, -13, 26, 3],
      [26, 29, -26, 29, -26, 3],
      [-26, -12, -5, -16, 0, -23],
    );
    draw(
      c,
      cream,
      [0, -20],
      [23, -4, 22, 19, 0, 21],
      [-21, 18, -23, -6, 0, -20],
    );
    for (const s of both) {
      line(c, cocoa, 3.5, [s * 17, -3], [s * 7, 1], [s * 16, 3]);
      const u = sin(t * 16 + 2 * s);
      const stream = [
        [s * 13, 4],
        [s * 30, -5 - 7 * sob, s * 40, 17 + 5 * u, s * 46, 24 + 2 * u],
      ];
      line(c, "#57bfff", 9, ...stream);
      line(c, "#d9faff", 2.5, ...stream);
      oval(c, "#58bfff", s * 44, 26, 11 + u * 2, 3);
      tear(c, s * (40 + 7 * sob), 4 + 8 * u, 0.62, -s * 0.78);
    }
    oval(c, cocoa, 0, 12, 7, 4 + 3 * sob);
    oval(c, "#ed6472", 0, 14 + 2 * sob, 4, 2);
  });
}
function tissues({ c, t, ink }) {
  const pull = ease(t, 0.15, 0.59),
    pop = beat(t, 0.57, 0.11),
    swing = sin(t * 13);
  ink({ scaleX: 1 - 0.04 * pop, y: -0.042 * pull + 0.05 * pop });
  pose(c, 0, 4 - 3 * pop, 0.06 * pop, () => {
    path(
      c,
      "#8b8dec",
      "#564a99",
      2,
      [-36, -6],
      [21, -6],
      [37, -13],
      [37, 10],
      [21, 19],
      [-36, 19],
    );
    draw(c, "#6652b7", [21, -6], [37, -13], [37, 10], [21, 19]);
    draw(c, "#f1b4ed", [-36, -6], [-22, -15], [37, -15], [21, -6]);
    oval(c, "#452d72", 0, -10, 19, 2.8);
    tear(c, -8, 6, 0.91);
    for (const s of both) oval(c, "#efcaff", -8 + s * 18, 6, 3);
    const rise = 8 * ease(t, 0.46, 0.65) + 3 * pop;
    draw(
      c,
      "#dae5ff",
      [-14, -10],
      [-7, -10 - rise],
      [8, -10 - rise * 0.8],
      [12, -10],
    );
  });
  pose(c, 27 * pull, -5 - 5 * pull, 0.2 * swing + 0.32 * pull, () => {
    const r = 11 + 8 * pull;
    c.scale(1 - 0.24 * pull, 1 - 0.32 * pull);
    path(
      c,
      cream,
      "#aeefff",
      2,
      [-11, 0],
      [-15, -6, -17, -r],
      [1, -r + 6, 8, -r],
      [25, -r + 3],
      [14, -6, 12, 0],
    );
    draw(c, "#9cd2ef", [-5, 0], [-8, -r + 5], [2, 0]);
    line(c, "#badfff", 2, [8, -1], [14, -r + 5]);
  });
  tear(c, 35, -1 + 21 * pull, 0.58 * beat(t, 0.68, 0.26), 0.21);
}

function tragedy({ c, t, ink }) {
  const tilt = 0.18 - 0.4 * ease(t, 0.18, 0.62),
    wail = beat(t, 0.48, 0.22) + 0.4 * beat(t, 0.82, 0.13);
  ink({ rotate: 0.2 * tilt, scaleY: 1 + 0.045 * wail });
  pose(c, 0, -2, tilt, () => {
    for (const s of both) {
      const flap = 6 * sin(t * 10 + s);
      line(
        c,
        "#db4d80",
        6,
        [s * 22, -8],
        [s * 46, -20 + flap, s * 36, 20 + flap, s * 55, 12 + flap],
      );
      line(c, "#ff94af", 2, [s * 23, -9], [s * 35, -14 + flap, s * 39, 1]);
    }
    path(
      c,
      "#afa0f2",
      "#64397c",
      2,
      [-26, -20],
      [0, -13, 26, -20],
      [27, 8, 13, 26, 0, 27],
      [-15, 27, -27, 6, -26, -20],
    );
    draw(
      c,
      "#f5ecff",
      [-24, -18],
      [-9, -13, 7, -17],
      [2, -7, 0, 2, 2, 6],
      [-6, 11, -6, 18, 0, 25],
      [-15, 23, -23, 4, -24, -18],
    );
    for (const s of both) {
      draw(
        c,
        "#342255",
        [s * 20, -2],
        [s * 10, -13, s * 4, -6],
        [s * 8, 5, s * 20, -2],
      );
      line(c, "#673c82", 2.6, [s * 18, -10], [s * 11, -10, s * 6, -14]);
      tear(
        c,
        s * 15,
        2 + 10 * ease(t, 0.26, 0.75),
        0.73 * beat(t, 0.52, 0.44),
        -0.15 * s,
      );
    }
    draw(
      c,
      "#39234c",
      [-8, 16],
      [0, -1 - 5 * wail, 8, 16],
      [0, 13 + 6 * wail, -8, 16],
    );
  });
}

function keepsake({ c, t, ink, fran }) {
  const wipe = beat(t, 0.63, 0.26),
    sob = beat(t, 0.29, 0.1) + beat(t, 0.78, 0.12);
  ink({ y: 0.045 * sob });
  fran(0, 1 + 2 * sob, 1.26, -0.08 + 0.15 * wipe, "sad");
  for (const s of both) {
    const u = ease(t, s < 0 ? 0.1 : 0.27, s < 0 ? 0.71 : 0.79);
    const k = 0.54 + 0.53 * sin(PI * u);
    tear(c, s * (9 + 6 * u), 1 + 19 * u, k * (1 - ease(u, 0.88, 1)), -s * 0.12);
    tear(
      c,
      s * 10,
      3 + 4 * ease(t, 0.57, 0.86),
      0.64 * ease(t, 0.44, 0.71),
      -s * 0.08,
    );
  }
  pose(c, 33 - 38 * wipe, 15 - 12 * wipe, -0.4 + 0.55 * wipe, () => {
    oval(c, "#f7b98c", -8, -1, 9, 7);
    line(c, "#637ab8", 15, [0, 0], [20, 2]);
    line(c, "#a9c7ff", 5, [0, -6], [0, 6]);
  });
  for (const s of both)
    tear(c, s * (30 + 10 * sob), -4 - 4 * sob, 0.62 + 0.28 * sob, s * 0.66);
}
function sheep({ c, t, ink }) {
  const progress = ease(t, 0.02, 0.94),
    arc = Math.max(0, 1 - ((t - 0.465) / 0.33) ** 2);
  const squash = beat(t, 0.135, 0.095) + beat(t, 0.795, 0.11);
  ink({ y: 0.04 * squash - 0.07 * arc, scaleY: 1 - 0.08 * squash });
  oval(c, "#4972787a", 0, 24, 47, 4);
  for (const y of [10, 19]) line(c, "#d08263", 6, [-25, y], [25, y]);
  for (const x of [-17, 17]) {
    draw(
      c,
      "#ffca85",
      [x - 4, 25],
      [x - 4, 5],
      [x, 0],
      [x + 4, 5],
      [x + 4, 25],
    );
    for (const y of [10, 19]) oval(c, "#985044", x, y, 1.6);
  }
  pose(
    c,
    -33 + 65 * progress,
    8 - 23 * arc + 2 * squash,
    0.21 * sin((t - 0.46) * 8) * arc,
    () => {
      c.scale(0.91 + 0.12 * squash, 0.9 - 0.16 * squash);
      for (const s of both)
        for (const b of [-1, 1]) {
          const leg = sin(t * 23) * b * 3 + s * 6 * arc;
          line(
            c,
            b < 0 ? "#664264" : "#a46781",
            5,
            [s * 8 + b * 2, 5],
            [s * 8 + b * 2 + leg, 15 - 3 * arc],
          );
        }
      oval(c, "#bbb9ef", 0, 1, 20, 13);
      for (let j = 0; j < 8; j++) {
        const a = (PI * j) / 4;
        oval(c, cream, 15 * cos(a), 7.8 * sin(a) - 1, 7.6, 7);
      }
      oval(c, cream, 0, -1, 15, 9);
      oval(c, "#755478", 16, 0, 9, 10, -0.45);
      oval(c, "#b5718d", 8, -4, 7, 3.4, 0.27 + arc * 0.42);
      oval(c, "#fff", 18, -9, 7, 4);
      line(c, "#211833", 2.1, [14, -1], [16, 2, 18, -1]);
      oval(c, "#ffc3b9", 20, 3, 3, 1.5);
    },
  );
}

function nap({ c, t, ink }) {
  const breathe = 0.5 - 0.5 * cos(t * 4 * PI),
    twitch = beat(t, 0.48, 0.075) + beat(t, 0.62, 0.08);
  ink({ scale: 1 + 0.03 * breathe, y: -0.026 * breathe });
  c.save();
  c.translate(-10, 6);
  c.scale(0.76, 0.76);
  path(
    c,
    "#838add",
    "#5b4b99",
    2,
    [-43, 6],
    [-19, -5, 23, -3, 43, 5],
    [37, 16, 45, 25],
    [0, 32, -45, 25],
    [-38, 15, -43, 6],
  );
  draw(
    c,
    "#c6dbff",
    [-41, 6],
    [-24, 2, 17, -6, 41, 5],
    [33, 23, 7, 23, -20, 19],
    [-35, 18, -37, 15, -41, 6],
  );
  line(c, "#ecefff", 2, [-36, 21], [-14, 26, 25, 25, 37, 20]);
  oval(c, "#b64937", 6, 2, 27, 14 + 3 * breathe);
  oval(c, "#ef7131", 8, 0, 22, 12 + 3 * breathe);
  pose(c, -14, -2 - breathe * 2, 0.16 - 0.07 * breathe, () => {
    for (const s of both) {
      pose(c, s * 11, -8, s * 0.16 * twitch, () => {
        draw(c, "#ee783b", [-7, 6], [s * 6, -12], [8, 6]);
        draw(c, "#74334b", [-3, 4], [s * 4, -7], [4, 4]);
      });
    }
    oval(c, "#ff9342", 0, 0, 18, 13);
    draw(
      c,
      cream,
      [-20, 0],
      [-7, -3, 0, 6],
      [7, -3, 20, 0],
      [10, 17, -10, 17, -20, 0],
    );
    for (const s of both)
      line(c, cocoa, 2.4, [s * 5, 0], [s * 8, 3, s * 12, -1]);
    oval(c, cocoa, 0, 5, 3, 2.1);
  });
  pose(c, 24, 7, 0.19 * sin(8 * t), () => {
    draw(
      c,
      "#f88a3c",
      [6, -13],
      [18, 11, -7, 15, -32, 8],
      [-13, -8, -10, 12, 6, -13],
    );
    draw(
      c,
      cream,
      [-12, 2],
      [-21, -1, -27, 5, -33, 8],
      [-24, 11, -20, 11, -12, 11],
      [-17, 7, -11, 6, -12, 2],
    );
  });
  c.restore();
  const drift = 3 * sin(8 * t),
    swell = 0.2 + 0.8 * ease(t, 0.045, 0.32) + 0.08 * beat(t, 0.37, 0.12);
  oval(c, ice, -9, -7, 2.1 * swell);
  oval(c, ice, -2, -11, 3.5 * swell);
  pose(c, 22 + drift, -13 + sin(10 * t), 0, () => {
    c.scale(swell, swell);
    oval(c, ice, 0, 0, 20, 12);
    oval(c, ice, -11, -3, 10, 9);
    oval(c, ice, 5, -5, 11, 9);
    pose(c, -2 + 3 * cos(t * 10), 0, 0.12 * sin(t * 12), () => {
      draw(c, "#d76041", [5, 0], [15, -6], [13, 6 + 2 * sin(22 * t)]);
      oval(c, "#f8913a", -1, 0, 10, 6.7);
      oval(c, cocoa, -6, -1, 1.9);
      line(c, cream, 2, [-1, -5], [2, 0, -1, 5]);
    });
  });
}

function carousel({ c, t, ink }) {
  const rise = -6 * cos(10 * t - 1.5),
    gallop = sin(12 * t);
  ink({ y: rise * 0.009, rotate: 0.033 * gallop });
  line(c, "#e69e55", 6, [0, -26], [0, 26]);
  for (let i = 0; i < 6; i++)
    line(c, "#fff1a2", 3, [-2, -25 + i * 9], [2, -22 + i * 9]);
  for (const s of both) oval(c, "#fba84e", 0, s * 26, 10, 3);
  pose(c, 0, rise, 0.08 * gallop, () => {
    draw(
      c,
      "#9c76e2",
      [-14, -5],
      [-31, -20, -36, 8, -48, 3 + 7 * gallop],
      [-29, 25, -28, -4, -14, 6],
    );
    line(c, "#ffb0df", 4, [-20, -4], [-30, -11, -30, 10, -41, 7 + 4 * gallop]);
    for (const s of both) {
      line(
        c,
        "#c6b5f9",
        5,
        [s * 11, 1],
        [s * 17, 7],
        [s * 10 + 4 * gallop, 16],
      );
      line(
        c,
        cream,
        6,
        [s * 13, 1],
        [s * 22 + 3 * gallop, 7],
        [s * 26 - 6 * gallop, 14],
      );
      line(
        c,
        "#ffc451",
        4,
        [s * 26 - 6 * gallop, 14],
        [s * 29 - 6 * gallop, 16],
      );
    }
    draw(
      c,
      "#8f79d9",
      [7, 2],
      [-4, -6, 14, -25, 21, -17],
      [15, -11, 13, -3, 7, 2],
    );
    path(
      c,
      cream,
      "#c397cc",
      1.8,
      [-20, 1],
      [-19, -12, 1, -1, 9, -8],
      [15, -21, 28, -18, 34, -10],
      [42, -4, 34, 1, 28, -2],
      [22, -6],
      [19, 11, -14, 15, -20, 1],
    );
    draw(c, "#ffd34e", [24, -15], [39, -23], [30, -11]);
    draw(c, cream, [15, -13], [15, -23], [23, -15]);
    line(c, "#db4d8d", 6, [-9, -5], [-6, 6, 3, 6, 5, -5]);
    oval(c, "#ffcf5f", -2, 1, 3);
    oval(c, cocoa, 25, -10, 2.1);
    line(c, "#ff7196", 2.5, [31, -11], [27, -4]);
    gleam(c, 46, -8, 5 * beat(t, 0.49, 0.24));
  });
}

function dreamcatcher({ c, t, ink }) {
  const sway = sin(8 * t),
    drift = sin(11 * t + 0.3);
  ink({ x: 0.032 * sway, rotate: 0.035 * drift });
  pose(c, 0, -10, 0.2 * sway, () => {
    oval(c, "#9e6beb", 0, 0, 19);
    oval(c, "#32315e", 0, 0, 15.7);
    const web = [];
    for (let i = 0; i <= 7; i++) {
      const a = (i * 6 * PI) / 7 - PI / 2;
      web.push([16 * cos(a), 16 * sin(a)]);
    }
    line(c, "#ffdfac", 1.7, ...web);
    oval(c, "#fee591", 0, 0, 4 + beat(t, 0.47, 0.2));
    oval(c, "#fffde8", -1, -1, 1.6);
    for (const i of [-1, 0, 1]) {
      const x = i * 14,
        y = i ? 11 : 18;
      line(c, "#f9ca91", 2.7, [x, y], [x, y + 6]);
      oval(c, "#ff7da3", x, y + 3, 3);
      pose(c, x, y + 6, 0.45 * sin(10 * t + i) - 0.32 * i, () => {
        const len = i ? 15 : 17;
        draw(
          c,
          i ? "#55dddf" : "#ffa7db",
          [0, 0],
          [-10, 6, -3, len - 2, 0, len],
          [7, 9, 7, 5, 0, 0],
        );
        line(c, cream, 1.8, [0, 1], [-1, 8, 0, len - 3]);
      });
    }
  });
  for (const s of both) gleam(c, s * (31 + 3 * drift), s * 6, 4 + 2 * sway * s);
}

function fawn({ c, t, ink }) {
  const peek = ease(t, 0.08, 0.41) - ease(t, 0.74, 0.98),
    ears = beat(t, 0.46, 0.08) + beat(t, 0.6, 0.07);
  ink({ y: -0.039 * peek, rotate: 0.04 * ears });
  for (const s of both) {
    line(c, "#9b5641", 9, [s * 32, 20], [s * 39, -6, s * 32, -19]);
    line(c, "#d18755", 3, [s * 30, 18], [s * 34, -1, s * 31, -12]);
    line(c, "#865449", 5, [s * 35, 3], [s * 22, -10]);
    const x = s * (32 + sin(8 * t));
    oval(c, "#19765d", x, -12, 22, 11);
    oval(c, "#63bc72", x - 9 * s, -18, 17, 10);
    oval(c, "#9cdc6d", x + 8 * s, -17, 13, 9);
  }
  pose(c, 0, 13 - 14 * peek, 0.12 * sin(11 * t) * peek, () => {
    for (const s of both) {
      line(c, "#ffde9b", 3.6, [s * 6, -8], [s * 12, -17], [s * 10, -24]);
      line(c, "#ffde9b", 3, [s * 12, -17], [s * 17, -20]);
      oval(c, "#eb9651", s * 15, -8, 10, 5, -s * (0.52 + 0.4 * ears));
      oval(c, "#a5453d", s * 15, -8, 6, 2.3, -s * (0.52 + 0.4 * ears));
    }
    oval(c, "#df8441", 0, 1, 14, 15);
    for (const s of both) {
      oval(c, cream, s * 4, -9, 1.7);
      oval(c, cocoa, s * 7, 0, 2.6, 3.3);
      oval(c, "#fff", s * 7 - 1, -1, 1);
    }
    oval(c, cream, 0, 8, 8, 6);
    oval(c, cocoa, 0, 5, 4, 2.5);
  });
  oval(c, "#195b54", 0, 23, 49, 5);
  for (const s of both)
    pose(c, s * 16, 24, s * (0.25 + 0.62 * peek), () => {
      line(c, "#a3d764", 2.6, [0, 0], [0, -19]);
      for (let i = 0; i < 3; i++)
        for (const d of both)
          oval(
            c,
            i % 2 ? "#a4e052" : "#48bf76",
            d * 6,
            -5 - i * 6,
            9 - i,
            3.6,
            d * -0.5,
          );
    });
}

function mossLog({ c, t, ink }) {
  const spring = beat(t, 0.46, 0.17);
  ink({ y: -0.042 * spring, scaleY: 1 + 0.04 * spring });
  for (const s of both)
    pose(c, s * 41, 9, 0.12 * sin(t * 10 + s), () => {
      line(c, "#965030", 6, [0, -14], [0, 8]);
      for (let j = 0; j < 3; j++) {
        const y = -37 + j * 10,
          w = 10 + j * 3;
        draw(
          c,
          ["#7bdd9c", "#3daa72", "#198764"][j],
          [0, y],
          [-w, y + 18],
          [w, y + 18],
        );
      }
    });
  line(c, "#75444a", 21, [-36, 15], [35, 15]);
  line(c, "#bc6b46", 13, [-36, 13], [33, 13]);
  for (let j = 0; j < 3; j++)
    line(
      c,
      "#884537",
      2.5,
      [-27 + j * 16, 15],
      [-21 + j * 16, 11, -15 + j * 16, 15],
    );
  oval(c, "#ffd183", 36, 15, 9, 11);
  oval(c, "#a7543a", 36, 15, 5, 7);
  oval(c, "#ffc384", 36, 15, 3, 4.5);
  for (let j = 0; j < 6; j++)
    oval(c, j % 2 ? "#45aa68" : "#90d957", -34 + j * 12, 6 + cos(j * 3), 10, 4);
  for (const i of [-1, 1, 0]) {
    const time = t - (i + 1) * 0.1;
    const k =
      (i ? 0.66 : 1) *
      (0.13 + 0.87 * ease(time, 0.02, 0.33) + 0.08 * beat(time, 0.36, 0.09));
    pose(c, 23 * i, 6, 0.23 * i + 0.06 * sin(14 * time), () => {
      c.scale(k, k);
      draw(
        c,
        cream,
        [-7, 1],
        [-4, -7, -4, -17],
        [4, -17],
        [3, -8, 10, -1, 6, 1],
      );
      oval(c, "#f0b570", 0, -13, 14, 4);
      path(
        c,
        i ? "#ff982f" : "#ff4b58",
        "#b33b45",
        1.7,
        [-18, -14],
        [-16, -35, 12, -37, 18, -14],
        [7, -11, -9, -11, -18, -14],
      );
      oval(c, cream, -5, -24, 4, 3, -0.4);
      oval(c, cream, 7, -19, 3);
      oval(c, cream, -12, -18, 2.1);
    });
  }
  for (const s of both)
    gleam(
      c,
      s * 42,
      -8 + 5 * sin(t * 8 + s),
      5 * beat(t, 0.55 + 0.11 * s, 0.23),
    );
}

function pennyFarthing({ c, t, ink }) {
  const roll = 18 * ease(t, 0, 1) + 5 * t;
  const bounce = sin(roll) * 0.9;
  ink({ x: 0.036 * sin(roll), y: 0.018 * bounce });
  oval(c, "#47537580", 0, 25, 47, 3.2);
  pose(c, -12 + roll, bounce, 0, () => {
    for (const [x, y, r] of [
      [-26, 16, 8],
      [10, 4, 20],
    ]) {
      pose(c, x, y, (roll * 2) / r, () => {
        oval(c, "#9ee4ee", 0, 0, r + 1);
        oval(c, "#243350", 0, 0, r - 1);
        for (let i = 0; i < 6; i++) {
          c.rotate(PI / 6);
          line(c, "#68a6b3", 1.4, [0, -r + 2], [0, r - 2]);
        }
        oval(c, "#ffbd5e", 0, 0, 3);
      });
    }
    line(c, "#eb5569", 4.6, [-26, 16], [-25, -8, -10, -19, 7, -19], [10, 4]);
    line(c, "#ffa052", 3.6, [7, -18], [6, -26], [15, -26]);
    line(c, "#ffd389", 4, [-5, -16], [-7, -23]);
    line(c, "#ffdb9b", 6, [-14, -24], [-1, -24]);
    line(c, "#ff8558", 4, [13, -26], [18, -26]);
    for (const s of both) {
      const x = 10 + s * 9 * sin(roll / 10),
        y = 4 - s * 9 * cos(roll / 10);
      line(c, "#ffe788", 3, [10, 4], [x, y]);
      line(c, cream, 2.7, [x - 3, y], [x + 3, y]);
    }
  });
  for (const s of both)
    line(c, "#84eae0", 2.4, [-54, 4 * s], [-45 + 3 * sin(t * 19 + s), 4 * s]);
}

function plait({ c, t, glyph, count }) {
  const wave = sin(6 * t),
    close = ease(t, 0.63, 0.77);
  for (let i = 0; i < count; i++)
    glyph(i, { y: 0.04 * sin(10 * t - (5 * i) / count), rotate: 0.024 * wave });
  pose(c, 0, 0, 0.1 * wave, () => {
    draw(
      c,
      "#85353f",
      [-52, -11],
      [-40, -20, -27, -4, -21, 0],
      [-27, 5, -36, 18, -52, 12],
      [-42, 1, -52, -11],
    );
    line(c, "#ffac47", 3, [-48, -7], [-35, -8, -29, -1]);
    const loose = 1 - ease(t, 0.12, 0.69);
    for (const s of [-1, 0, 1]) {
      const lock = [
        [-32, 4 * s],
        [-10, 4 * s + 17 * s * loose, 13, 4 * s + 11 * s * loose, 38, 4 * s],
      ];
      line(c, "#99372f", 9, ...lock);
      line(c, s === 0 ? "#dc5631" : "#ff9744", 5.5, ...lock);
    }
    for (let j = 0; j < 7; j++) {
      const s = j % 2 ? 1 : -1,
        advance = ease(t, j * 0.075, 0.22 + j * 0.075);
      pose(
        c,
        -36 + j * 11,
        -s * 7 * (1 - advance),
        0.11 * s * (1 - advance),
        () => {
          c.scale(0.4 + advance * 0.6, s);
          path(
            c,
            j % 2 ? "#ea7231" : "#f59437",
            "#8d3534",
            2,
            [-6, 13],
            [-6, -1, 8, -14, 18, -10],
            [14, 3, 3, 14, -6, 13],
          );
          line(c, "#ffd879", 3, [-2, 6], [4, -3, 10, -5]);
        },
      );
    }
    pose(c, 37, 0, 0.12 * sin(17 * t), () => {
      draw(
        c,
        "#f97e35",
        [-2, -6],
        [8, -7, 13, -3, 19, 8],
        [9, 5, 6, 11, -2, 6],
      );
      line(c, "#ffd270", 3, [1, -2], [9, 0, 11, 3]);
      line(c, "#3fc7bc", 8, [-3, -16 + 9 * close], [-3, 16 - 9 * close]);
      line(c, "#bbffee", 2.5, [-5, -9 + 4 * close], [-5, 4]);
    });
  });
  gleam(c, 39, -14, 6 * beat(t, 0.78, 0.1));
}

function haircut({ c, t, ink }) {
  const snip = beat(t, 0.32, 0.14) + beat(t, 0.59, 0.13);
  ink({ scaleX: 1 - 0.042 * snip, y: 0.024 * snip });
  pose(c, 24, 0, 0.05 * sin(t * 9), () => {
    oval(c, "#873b97", 0, 0, 27, 28);
    oval(c, "#ffc5a4", 0, 4, 20, 19);
    for (const s of both)
      line(c, cocoa, 2.8, [s * 13, 4], [s * 9, 8, s * 5, 4]);
    line(c, "#a44255", 2.6, [-4, 13], [0, 17, 4, 13]);
    draw(
      c,
      "#dc73d6",
      [-25, -3],
      [-23, -37, 26, -33, 27, -1],
      [31, 15, 32, 20],
      [18, 19],
      [18, 2, 9, -9],
      [3, -2, -10, -3],
      [-7, -12],
      [-14, 0, -25, -3],
    );
    line(c, "#fdb4ef", 3, [-10, -18], [1, -23, 9, -18]);
  });
  for (let i = 0; i < 2; i++) {
    const x = -10 + 10 * i,
      cut = ease(t, 0.27 + 0.27 * i, 0.36 + 0.27 * i);
    draw(
      c,
      i ? "#b16ad6" : "#f59bea",
      [x + 7, -16],
      [x + 14, -23],
      [x + 9, -13, x + 7, 8 - 5 * cut, x - 7, 21 - 19 * cut],
      [x - 3, 3 - 12 * cut, x - 6, -9, x + 7, -16],
    );
  }
  for (const [delay, x] of [
    [0.32, -10],
    [0.59, 1],
  ]) {
    const u = ease(t, delay, delay + 0.32);
    if (u > 0 && u < 1)
      pose(c, x - 15 * u, 12 + 12 * u, -4 * u, () => {
        c.globalAlpha *= 1 - ease(u, 0.73, 1);
        draw(
          c,
          "#ff9dc0",
          [-7, 3],
          [-3, -6, 4, -6, 8, 2],
          [2, -1, 3, 5, -7, 3],
        );
      });
  }
  pose(c, -30 + 9 * ease(t, 0.32, 0.57), 5, -0.08, () => {
    for (const s of both)
      pose(c, 0, 0, s * (0.45 - 0.41 * snip), () => {
        draw(
          c,
          s < 0 ? "#93c4e0" : cream,
          [-13, -3],
          [26, -3],
          [24, 3, 20, 3],
          [-13, 3],
        );
        oval(c, "#40cfc4", -21, 0, 12, 8);
        oval(c, "#1f3049", -21, 0, 6.9, 4);
      });
    oval(c, "#506496", 0, 0, 5);
    oval(c, "#ffd463", 0, 0, 3);
  });
}

function instantCup({ c, t, ink }) {
  const peel = ease(t, 0.08, 0.53),
    steam = beat(t, 0.65, 0.35),
    pop = beat(t, 0.54, 0.12);
  ink({ rotate: 0.05 * pop, scaleY: 1 + 0.048 * steam });
  for (const s of both) {
    pose(c, s * 11, -5, 0, () => {
      c.globalAlpha *= steam;
      const x = 6 * sin(t * 17 + s);
      line(c, "#fff4c9", 3, [0, 0], [x, -8, -x, -12, x * 0.8, -21]);
    });
  }
  pose(c, 0, 0, -0.055 * pop, () => {
    path(
      c,
      "#fff1ce",
      "#c26342",
      2,
      [-28, -8],
      [28, -8],
      [21, 23],
      [16, 28, -16, 28, -21, 23],
    );
    draw(c, "#ef4851", [-25, -1], [0, 5, 25, -1], [22, 17], [0, 24, -22, 17]);
    oval(c, "#fb9960", 0, -8, 30, 8);
    oval(c, "#b74221", 0, -8, 26, 6);
    for (let i = 0; i < 3; i++) {
      const y = -9 + 3 * i;
      line(c, "#ffe075", 2.7, [-21, y], [-10, y - 7, 2, y + 4, 19, y - 2]);
    }
    oval(c, cream, 11, -10, 7, 5, -0.27);
    oval(c, "#ffa92e", 12, -10, 3.6);
    for (let i = 0; i < 3; i++)
      oval(c, "#67c953", -17 + 6 * i, -8 - (i % 2) * 4, 3);
    oval(c, cream, 0, 10, 10, 8.5);
    line(
      c,
      "#ff81aa",
      2.8,
      [0, 10],
      [4, 6, 7, 13, 1, 14],
      [-7, 16, -8, 4, 2, 5],
    );
    pose(c, -28, -9, -2.07 * peel, () => {
      c.scale(1 / (1 + 2.15 * sin(2.07 * peel)), 0.94);
      oval(c, "#c9dfef", 28, 0, 29, 7);
      oval(c, "#fffdf5", 29, -1, 25, 4);
      line(c, "#e9474f", 4, [51, -1], [60, 0]);
    });
  });
}

function regalia({ c, t, ink }) {
  const rise = ease(t, 0.04, 0.4),
    clasp = ease(t, 0.28, 0.55),
    ring = beat(t, 0.56, 0.12);
  ink({ y: -0.036 * rise, scaleX: 1 + 0.032 * ring });
  oval(c, "#83337a", 0, 19, 38, 8);
  oval(c, "#e55d85", 0, 16, 37, 7);
  for (const s of both) {
    line(
      c,
      "#ffb352",
      3,
      [s * 30, 16],
      [s * 40, 14],
      [s * 43, 22 + 2 * sin(t * 10)],
    );
    oval(c, "#ffe787", s * 43, 24 + 2 * sin(t * 10), 3, 4);
  }
  pose(c, 0, 5 - 6 * rise + 2 * ring, 0.04 * sin(t * 8), () => {
    c.scale(0.95 + 0.05 * rise, 0.8 + 0.2 * rise);
    draw(
      c,
      "#8a48ce",
      [-23, 10],
      [-41, -23, -7, -17, 0, -13],
      [10, -20, 38, -20, 23, 10],
    );
    for (const s of both) {
      line(
        c,
        "#ffbc46",
        5,
        [s * 22, 7],
        [s * 36, -13, s * 20, -19, s * 14 * (1 - clasp), -16],
      );
      line(
        c,
        "#ffe799",
        3,
        [s * 14, 6],
        [s * 19, -5, s * 11, -12, s * 13 * (1 - clasp), -16],
      );
      oval(c, "#f5e4ff", s * 20, -6, 3);
    }
    line(c, "#ffc641", 5, [0, -16], [0, 5]);
    oval(c, "#ffd469", 0, -16 - 6 * clasp, 6);
    oval(c, "#fffbd1", -2, -18 - 6 * clasp, 2.2);
    path(
      c,
      "#ffd757",
      "#c06f34",
      2,
      [-25, 2],
      [0, 7, 25, 2],
      [23, 13],
      [0, 18, -23, 13],
    );
    for (const i of [-1, 0, 1])
      oval(c, i ? "#177eb5" : "#ff3662", i * 15, 10 - i * i, 4.3, 4);
    gleam(c, 0, 7, 7 * beat(t, 0.66, 0.15));
  });
}

function knitting({ c, t, ink }) {
  const slip = sin(26 * t),
    grow = ease(t, 0.06, 0.82),
    length = 14 + 18 * grow;
  ink({ rotate: 0.03 * slip, y: 0.015 * cos(t * 26) });
  line(c, "#fa7691", 3, [-31, 5], [-20, 21, -18, -12, -2, -6]);
  pose(c, -30 + 3 * sin(t * 7), 8, -3 * grow, () => {
    oval(c, "#bd395c", 0, 0, 17);
    for (let i = 0; i < 4; i++)
      line(
        c,
        "#ff8698",
        3,
        [-14 + 4 * i, 7 + i * 2],
        [-12 + 4 * i, -6, 3 + i * 3, -15 + i * 3],
      );
    for (let i = 0; i < 3; i++)
      line(
        c,
        "#ee5c75",
        3,
        [-13 + i * 2, 7 - i * 4],
        [1, 3 - i * 4, 12 + i * 2, 9 - i * 4],
      );
  });
  pose(c, 15, -12 + slip, 0.04 * slip, () => {
    for (const s of both) {
      const x = s * (24 + 4 * slip * s);
      line(c, "#e4dfff", 3, [x, -12], [-s * 12, 10]);
      oval(c, "#ffb042", x, -12, 4);
    }
    draw(c, "#e94868", [-13, 2], [13, 2], [14, length], [-14, length]);
    for (const y of [length - 11, length - 5])
      line(c, cream, 3, [-12, y], [12, y]);
    for (let j = -2; j <= 2; j++) {
      const x = 6 * j;
      oval(c, "#ff9a9d", x, 3 + sin(26 * t + j), 3, 5, j * 0.12);
      line(c, "#ff9a9d", 2, [x - 2, 8], [x, 11], [x + 2, 8]);
      line(c, "#ffbc8c", 3, [x, length], [x + 3 * slip, length + 6]);
    }
  });
}

export default {
  autumn: [harvest],
  tears: [onion, tissues, tragedy, keepsake],
  dream: [sheep, nap, carousel, dreamcatcher],
  forest: [fawn, mossLog],
  bike: [pennyFarthing],
  hair: [plait, haircut],
  ramen: [instantCup],
  crown: [regalia],
  scarf: [knitting],
};

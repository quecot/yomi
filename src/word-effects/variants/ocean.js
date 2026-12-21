const { PI, sin, cos } = Math;
const tau = 2 * PI;
const cream = "#fff6d6",
  inkBlue = "#22284a",
  aqua = "#8af9f4";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function beat(t, a, b, d) {
  return ease(t, a, b) * (1 - ease(t, b, d));
}
function pose(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function path(c, pieces) {
  c.beginPath();
  c.moveTo(...pieces[0]);
  for (const p of pieces.slice(1)) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
}
function fill(c, color, ...pieces) {
  path(c, pieces);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function line(c, color, width, ...pieces) {
  path(c, pieces);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function glint(c, x, y, r, color = cream) {
  fill(
    c,
    color,
    [x, y - r],
    [x + 1, y - 1, x + 0.77 * r, y],
    [x + 1, y + 1, x, y + r],
    [x - 1, y + 1, x - 0.77 * r, y],
    [x - 1, y - 1, x, y - r],
  );
}

function submersible({ c, t, ink }) {
  const glide = ease(t, 0.04, 0.98);
  const lift = beat(t, 0.1, 0.55, 0.9);
  const scan = ease(t, 0.13, 0.36) - ease(t, 0.62, 0.83);
  ink({ x: 0.035 * sin(tau * t), y: -0.06 * lift });
  for (let i = 0; i < 4; i++) {
    const phase = (t * 1.6 + 0.27 * i) % 1;
    pose(c, -39 - 14 * phase + 3 * sin(i), 13 - 34 * phase);
    c.globalAlpha *= sin(PI * phase);
    oval(c, "#348ebb", 0, 0, 2.6 + i * 0.41);
    oval(c, aqua, -1, -1, 1.5);
    c.restore();
  }
  pose(c, -8 + 20 * glide, 6 - 6 * lift, 0.09 * sin(10 * t));
  if (scan > 0.01) {
    pose(c, 3, -17 - 5 * scan, 0.05 + 0.11 * sin(17 * t));
    c.globalAlpha *= scan;
    const cone = c.createLinearGradient(0, 0, 39, 0);
    cone.addColorStop(0, "#a8fff3bc");
    cone.addColorStop(1, "#64e5ff0a");
    fill(c, cone, [0, -2], [39, -5], [39, 10], [0, 3]);
    c.restore();
  }
  line(c, "#ed7442", 7, [-5, -10], [-5, -17 - 5 * scan], [2, -17 - 5 * scan]);
  oval(c, "#f3fcf5", 3, -17 - 5 * scan, 2.3, 5);
  line(c, "#ffaa31", 7, [-30, 1], [-23, 1]);
  const prop = cos(36 * t);
  oval(c, "#ff7c6a", -31, 1, 4, 3 + 10 * Math.abs(prop), 0.36 * prop);
  oval(c, cream, -31, 1, 2.8);
  oval(c, "#e25c25", 2, 2, 29, 16);
  oval(c, "#ffca40", 2, 0, 29, 15);
  fill(
    c,
    "#f79525",
    [-24, 6],
    [-4, 13, 22, 7, 31, 0],
    [28, 19, -15, 23, -24, 6],
  );
  line(c, cream, 3, [-15, -9], [-8, -13, 4, -12]);
  for (const x of [-11, 4, 19]) {
    oval(c, "#9a5336", x, 1, 7);
    oval(c, cream, x, 0, 6.3);
    oval(c, "#22629a", x, 0, 4.6);
    oval(c, aqua, x - 1, -1, 2.4, 1.55, -0.72);
  }
  c.restore();
}

function jellyfish({ c, t, ink }) {
  const phase = 11 * t;
  const squeeze = sin(phase);
  const drift = sin(phase - 1);
  ink({ scaleX: 1 + 0.03 * squeeze, y: 0.046 * drift });
  const surface = [];
  for (let i = 0; i <= 32; i++) {
    const x = -50 + i * 3.125;
    surface.push([x, -19 + 3.6 * sin(0.134 * x - 11 * t)]);
  }
  fill(c, "#185186", ...surface, [50, 17], [42, 29, -42, 29, -50, 17]);
  fill(c, "#1ba8c6", ...surface, [50, -8], [-20, -1, -37, 7, -50, 4]);
  line(c, aqua, 3.5, ...surface);
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const u = (1 + t * 1.37 + i / 3 + 0.13 * d) % 1;
      const x = d * (33 + 6 * sin(10 * u + i)),
        y = 24 - 40 * u;
      oval(c, aqua, x, y, 1 + 2.2 * sin(PI * u));
      oval(c, "#1271aa", x + 0.4, y + 0.4, 1.9 * sin(PI * u));
    }
  pose(c, 6 * sin(tau * t), 1 + 3 * drift, 0.09 * sin(7 * t), 0.85);
  for (let i = -2; i <= 2; i++) {
    const x = i * 7;
    const wave = 6 * sin(phase + i * 0.71);
    const end = 24 - 3 * Math.abs(i) + 2 * sin(phase + i);
    line(
      c,
      i % 2 ? "#b190ff" : "#61c5ff",
      4,
      [x, 2],
      [x + wave, 8, x - wave, 14, x + wave * 0.9, end],
    );
    oval(c, i % 2 ? "#fbbeff" : aqua, x + wave * 0.9, end, 2.2);
  }
  c.scale(1 + 0.11 * squeeze, 1 - 0.1 * squeeze);
  fill(
    c,
    "#9054c8",
    [-24, 4],
    [-27, -26, 26, -28, 24, 4],
    [22, 11, 15, 10, 12, 6],
    [10, 11, 3, 11, 0, 6],
    [-4, 11, -10, 10, -12, 6],
    [-16, 11, -22, 11, -24, 4],
  );
  fill(
    c,
    "#ee87e8",
    [-24, 3],
    [-23, -27, 23, -27, 24, 3],
    [13, -3, -13, -3, -24, 3],
  );
  line(c, "#ffdafa", 4, [-16, -8], [-13, -13, -6, -15]);
  oval(c, "#ffdafa", 0, -15, 1.8);
  const blink = beat(t, 0.62, 0.67, 0.73);
  for (const d of [-1, 1]) {
    oval(c, inkBlue, 8 * d, -4, 2.2, 3.1 - 2.5 * blink);
    oval(c, "#ffb2c4", 14 * d, -1, 3.5, 1.8);
  }
  line(c, inkBlue, 2, [-3, -2], [0, 1, 3, -2]);
  c.restore();
}

function dolphin({ c, t, ink }) {
  const ripple = 4 * sin(t * 12);
  const leap = ease(t, 0.12, 0.86);
  const arc = sin(leap * PI);
  ink({ y: -0.082 * arc, rotate: -0.055 * sin(leap * tau) });
  for (const side of [-1, 1]) {
    const splash = beat(t, ...(side < 0 ? [0.09, 0.27, 0.49] : [0.6, 0.8, 1]));
    for (let i = 0; i < 3; i++) {
      oval(
        c,
        i === 1 ? cream : aqua,
        side * (25 + 8 * i + 6 * splash),
        14 - (12 + i * 6) * splash,
        2 * splash,
        4 * splash,
        0.4 * side,
      );
    }
  }
  c.save();
  path(c, [
    [-54, -32],
    [54, -32],
    [54, 15],
    [4, 25, -26, 8 + ripple, -54, 17],
  ]);
  c.clip();
  pose(c, -23 + 46 * leap, 14 - 21 * arc, -0.9 + 1.8 * leap);
  const kick = 5 * sin(t * 17);
  fill(
    c,
    "#3484d0",
    [-21, 7],
    [-27, 7 + kick, -34, 11 + kick],
    [-30, 13 + kick, -23, 13],
    [-20, 19 + kick, -14, 20 + kick],
    [-14, 13, -21, 7],
  );
  fill(c, "#3687dc", [-9, -7], [-11, -13, -17, -17], [-6, -18, 2, -10, 3, -7]);
  fill(
    c,
    "#61c3ff",
    [-24, 13],
    [-19, -17, 14, -22, 21, -4],
    [34, -4, 29, 2, 19, 3],
    [11, 13, -6, -2, -19, 14],
  );
  fill(
    c,
    "#c9f9ff",
    [-21, 13],
    [-5, -4, 12, 6, 28, 0],
    [18, 13, -5, 2, -19, 14],
  );
  fill(c, "#327dcc", [1, 1], [6, 6, 3, 14, -8, 15], [-5, 10, -8, 4, -6, 2]);
  oval(c, inkBlue, 14, -4, 2.2);
  line(c, cream, 2.6, [-4, -9], [3, -12, 10, -10]);
  c.restore();
  c.restore();
  fill(
    c,
    "#2693c9",
    [-49, 17],
    [-23, 8 + ripple, 7, 24, 47, 13],
    [41, 28, -33, 32, -49, 17],
  );
  line(c, aqua, 3, [-47, 17], [-26, 8 + ripple, 5, 25, 44, 13]);
  line(c, cream, 2.5, [4, 22], [16, 24, 23, 21]);
}

function breakthrough({ c, t, ink }) {
  const crack = ease(t, 0.1, 0.38);
  const rise = ease(t, 0.15, 0.52) + 0.08 * beat(t, 0.35, 0.49, 0.62);
  const petals = ease(t, 0.3, 0.57);
  const breeze = sin(t * 13);
  ink({ scaleX: 1 + 0.046 * crack, y: -0.054 * rise });
  pose(c, 0, 16, 0.095 * breeze, 0.8 + 0.2 * rise, 0.12 + 0.88 * rise);
  line(c, "#87d36a", 4, [0, 1], [-8, -17, 5, -17, 3, -28]);
  fill(
    c,
    "#70ca55",
    [-3, -7],
    [-16, -5, -23, -12, -24, -20],
    [-9, -22, -5, -13, -3, -7],
  );
  fill(
    c,
    "#caf769",
    [-3, -8],
    [-15, -15, -21, -17, -24, -20],
    [-9, -22, -5, -13, -3, -8],
  );
  fill(
    c,
    "#69dfaa",
    [-2, -10],
    [2, -23, 16, -22, 21, -19],
    [14, -8, 8, -6, -2, -10],
  );
  line(c, "#237b6e", 1.9, [1, -10], [6, -15, 12, -16]);
  pose(c, 3, -28, 0.3 * petals);
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4);
    oval(c, i % 2 ? "#ffa52b" : "#ffdb46", 0, -3 - 5 * petals, 3.8, 6);
  }
  oval(c, "#944a3d", 0, 0, 6);
  oval(c, "#ffcc78", -2, -2, 1.6);
  c.restore();
  c.restore();
  for (const d of [-1, 1]) {
    pose(c, 5 * crack * d, 0, 0, d, 1);
    fill(
      c,
      "#534e69",
      [0, 13],
      [34, 13],
      [40, 19],
      [32, 25],
      [3, 24],
      [6, 21],
      [1, 19],
    );
    fill(c, "#a9a5ba", [0, 13], [8, 9], [30, 10], [39, 16], [6, 17]);
    line(c, "#ede6c9", 2, [6, 14], [18, 13]);
    c.restore();
    const leap = beat(t, 0.08, 0.32 + (d + 1) * 0.05, 0.7);
    oval(
      c,
      "#9e89a4",
      d * (10 + 19 * crack),
      12 - 12 * leap,
      4,
      2.8,
      d * crack,
    );
  }
}

function mending({ c, t, ink }) {
  const close = ease(t, 0.09, 0.39);
  const press = beat(t, 0.34, 0.49, 0.61);
  const beatOne = beat(t, 0.51, 0.59, 0.67);
  const beatTwo = beat(t, 0.66, 0.74, 0.85);
  const pulse = beatOne + 0.75 * beatTwo;
  ink({ scale: 1 + 0.061 * pulse - 0.032 * press, y: -0.032 * pulse });
  pose(c, 0, 0, 0, 1 + 0.081 * pulse, 1 - 0.068 * press + 0.08 * pulse);
  for (const d of [-1, 1]) {
    pose(c, d * (10 * (1 - close) + 0.7), 0, d * 0.2 * (1 - close));
    const seam = [
      [0, 24],
      [-4, 11],
      [3, 6],
      [-3, -2],
      [0, -12],
    ];
    fill(
      c,
      d < 0 ? "#e93967" : "#b51e55",
      ...seam,
      [11 * d, -33, 39 * d, -18, 24 * d, 4],
      [17 * d, 14, 0, 24],
    );
    fill(
      c,
      d < 0 ? "#ff6672" : "#f74564",
      ...seam,
      [11 * d, -33, 39 * d, -18, 23 * d, 1],
      [16 * d, 11, 0, 21],
    );
    if (d < 0) line(c, "#ffd7bd", 4, [-21, -9], [-19, -16, -12, -16]);
    c.restore();
    const flare = beat(t, 0.44, 0.61, 0.79);
    for (let i = -1; i <= 1; i++) {
      if (flare > 0)
        line(
          c,
          "#ffcd47",
          3,
          [d * 34, i * 8],
          [d * (34 + 11 * flare), i * (8 + 7 * flare)],
        );
    }
  }
  const land = ease(t, 0.22, 0.465);
  pose(
    c,
    -10 * (1 - land),
    1 - 20 * (1 - land),
    -0.25 - 0.36 * (1 - land),
    0.57 + 0.43 * land,
  );
  c.globalAlpha *= ease(t, 0.22, 0.32);
  line(c, "#d48852", 15, [-14, 2], [14, 2]);
  line(c, "#ffd997", 15, [-14, 0], [14, 0]);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 2; i++)
      oval(c, "#b87660", d * (11 + i * 5), -1 + 2 * i, 1.4);
  }
  line(c, cream, 11, [-2, 0], [2, 0]);
  line(c, "#ee415c", 3, [-3, 0], [3, 0]);
  line(c, "#ee415c", 3, [0, -3], [0, 3]);
  c.restore();
  c.restore();
}

function oliveDove({ c, t, ink }) {
  const flap = sin(t * 14 + 1.1),
    glide = ease(t, 0.15, 0.92);
  ink({ y: 0.043 * flap, rotate: -0.027 * flap });
  pose(c, -9 + 14 * glide, 3 * flap, 0.07 * sin(tau * t));
  pose(c, 1, 1, 0, 1, 0.61 - 0.44 * flap);
  fill(
    c,
    "#81b4db",
    [10, 3],
    [11, -9, 1, -21, -10, -25],
    [-12, -19, -9, -14],
    [-18, -20, -15, -5],
    [-17, -1, -9, 3],
  );
  c.restore();
  fill(
    c,
    "#d5f7fc",
    [-11, 0],
    [-34, 2],
    [-28, 9],
    [-32, 17],
    [-10, 11],
    [9, 19, 17, 8, 19, 2],
    [34, -6, 15, -19, 8, -6],
    [4, -2, -2, -4, -11, 0],
  );
  pose(c, 0, 4, 0, 1, 0.65 - 0.36 * flap);
  fill(
    c,
    "#fffef0",
    [9, -1],
    [7, -18, -10, -22, -27, -28],
    [-28, -21, -22, -16],
    [-34, -23, -27, -11, -21, -7],
    [-32, -10, -24, 3, -10, 4],
    [-2, 6, 6, 1, 9, -1],
  );
  line(c, "#a5c6e8", 2, [-18, -13], [-15, -8, -9, -6]);
  c.restore();
  oval(c, inkBlue, 18, -6, 1.9);
  fill(c, "#ffac35", [22, -5], [30, -2], [21, -1]);
  pose(c, 27, -2, 0.23 * flap);
  line(c, "#b2e668", 2, [-2, -9], [2, 11, 12, 17]);
  oval(c, "#a0e85d", 9, 6, 3, 6, 0.89);
  oval(c, "#4fbc63", 3, 14, 3, 6, -0.71);
  oval(c, "#d3ee6f", 14, 14, 3, 6, 0.98);
  c.restore();
  c.restore();
}

function birthday({ c, t, ink }) {
  const puff = beat(t, 0.46, 0.61, 0.8);
  const extinguish = ease(t, 0.56, 0.64);
  ink({ scaleY: 1 - 0.055 * puff, x: 0.04 * puff });
  oval(c, "#554069", 0, 24, 29, 4);
  fill(c, "#eb5273", [-21, 4], [21, 4], [15, 24], [-15, 24]);
  for (let i = -2; i <= 2; i++)
    line(c, "#ffa18d", 3, [7 * i, 8], [5.4 * i, 21]);
  line(c, "#5fdedc", 7, [0, 0], [0, -13]);
  line(c, cream, 2, [-3, -7], [3, -10]);
  line(c, inkBlue, 2, [0, -13], [0, -17]);
  pose(c, 0, -16, 0.12 * sin(24 * t) + 0.87 * puff, 1 - extinguish);
  fill(c, "#ff9336", [-1, 2], [-9, 0, -4, -7, 1, -13], [0, -7, 11, 1, -1, 2]);
  oval(c, "#ffef74", 0, -2, 2.6, 4);
  c.restore();
  pose(c, 0, -16);
  c.globalAlpha *= extinguish * (1 - ease(t, 0.76, 1));
  const trail = 7 + 25 * ease(t, 0.55, 1);
  line(c, "#c7e4ff", 2.3, [0, 0], [6, -8, trail, -1, trail, -12]);
  c.restore();
  fill(
    c,
    "#ffc6da",
    [-21, 10],
    [-29, 7, -24, -1, -15, -2],
    [-17, -8, -8, -11, -4, -7],
    [2, -2, 15, -10, 16, -1],
    [33, 1, 23, 18, 13, 10],
    [5, 18, -1, 9, -5, 12],
    [-13, 18, -14, 9, -21, 10],
  );
  line(c, cream, 4, [-15, 4], [-8, -3, 7, 5, 13, 1]);
  for (const [x, y, a] of [
    [-19, 5, 1],
    [-8, 8, -0.5],
    [3, 6, 0.8],
    [14, 7, -0.9],
  ])
    oval(c, x > 0 ? "#d33860" : "#9652ce", x, y, 1.5, 3, a);
  for (let i = 0; i < 3; i++) {
    const q = beat(t, 0.46 + 0.05 * i, 0.6 + 0.05 * i, 0.79 + 0.04 * i);
    if (q > 0) {
      pose(c, 0, 0);
      c.globalAlpha *= q;
      line(c, "#b9e1fc", 2.5, [-48, -18 + 6 * i], [-48 + 34 * q, -20 + 5 * i]);
      c.restore();
    }
  }
}

function wishingWell({ c, t, ink }) {
  const toss = ease(t, 0.04, 0.68),
    drop = ease(t, 0.49, 0.69);
  const splash = beat(t, 0.66, 0.76, 0.98);
  ink({ y: -0.05 * sin(PI * toss) + 0.05 * splash });
  for (const d of [-1, 1]) line(c, "#ca7351", 5, [d * 22, 6], [d * 22, -17]);
  line(c, "#ffc773", 4, [-24, -8], [28, -8]);
  oval(c, "#6a3e4c", 28, -8, 4);
  line(c, "#ffc773", 3, [28, -8], [34, -14], [40, -14]);
  line(c, cream, 2.5, [12, -10], [12, 1]);
  for (const x of [9, 12, 15]) line(c, cream, 2.5, [x, -11], [x, -5]);
  fill(c, "#b53449", [-33, -14], [0, -30], [33, -14], [28, -11], [-28, -11]);
  fill(c, "#ff6448", [-33, -14], [0, -30], [33, -14]);
  line(c, "#ffb967", 3, [-32, -15], [0, -30], [32, -15]);
  oval(c, "#c99387", 0, 6, 32, 8);
  oval(c, "#174565", 0, 6, 26, 5);
  oval(c, aqua, 0, 7, 9 + 13 * splash, 1 + 2 * splash);
  pose(
    c,
    -47 + 46 * toss,
    3 - 19 * sin(toss * PI) + 6 * drop,
    0.21 * sin(toss * 10),
    1 - 0.51 * Math.abs(sin(toss * 9)),
    1 - drop,
  );
  oval(c, cream, 0, 0, 12.8);
  oval(c, "#6a3e4c", 0, 0, 11.8);
  oval(c, "#e97c26", 0, 0, 10);
  oval(c, "#ffdc4a", 0, -1, 9);
  oval(c, "#c97523", 0, -1, 3);
  line(c, cream, 2.3, [-5, -4], [-4, -7, 1, -7]);
  c.restore();
  fill(c, "#87567a", [-31, 7], [0, 17, 31, 7], [29, 22], [0, 31, -29, 22]);
  line(c, "#ffe1b7", 4, [-31, 7], [0, 18, 31, 7]);
  line(c, "#eea889", 2, [-29, 15], [0, 23, 29, 15]);
  for (let i = -1; i <= 1; i++)
    line(c, "#eea889", 2, [17 * i, 12 - 2 * i * i], [17 * i, 18 - 2 * i * i]);
  for (const i of [-1, 1]) line(c, "#eea889", 2, [9 * i, 19], [9 * i, 24]);
  for (let i = -2; i <= 2; i++) {
    const burst = beat(t, 0.65, 0.76 + 0.02 * i, 0.98);
    oval(
      c,
      aqua,
      9 * i * burst,
      6 - (27 - 3 * Math.abs(i)) * burst,
      2.6 * burst,
      4.8 * burst,
      0.3 * i,
    );
  }
  const wish = beat(t, 0.66, 0.8, 1);
  for (const d of [-1, 1])
    glint(c, d * (23 + 15 * wish), 8 - 13 * wish, 8 * wish, "#ffdf58");
}

function foldedPaws({ c, t, ink }) {
  const prayer = beat(t, 0.06, 0.32, 0.91),
    lift = ease(t, 0.08, 0.78);
  ink({ y: -0.06 * prayer, rotate: 0.03 * sin(tau * t) });
  pose(c, -22, 5 + 2 * prayer);
  for (const d of [-1, 1]) {
    pose(c, d * 10, -19, d * (0.34 - 0.18 * prayer));
    oval(c, cream, 0, 0, 7, 16);
    oval(c, "#ff989b", 0, -1, 3.2, 10);
    c.restore();
  }
  oval(c, cream, 0, 0, 22, 17);
  for (const d of [-1, 1]) {
    const x = d * 9;
    if (prayer > 0.48) line(c, inkBlue, 2.5, [x - 4, -2], [x, 2, x + 4, -2]);
    else oval(c, inkBlue, x, -2, 2.4, 3);
    oval(c, "#ffb29a", d * 14, 4, 4, 2);
  }
  oval(c, "#c55768", 0, 3, 2.3, 1.7);
  for (const d of [-1, 1]) {
    pose(c, d * (14 - 10.5 * prayer), 17 - 5 * prayer, d * 0.27);
    oval(c, "#dd956d", 0, 0, 6, 9);
    oval(c, cream, 0, 1, 4.6, 8.4);
    c.restore();
  }
  c.restore();
  pose(
    c,
    48 - 29 * lift,
    -18 + 17 * lift,
    -0.38 + 0.8 * lift,
    0.73 + 0.25 * prayer,
  );
  const corners = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 8 : 16;
    corners.push([r * sin((PI * k) / 5), -r * cos((PI * k) / 5)]);
  }
  fill(c, "#ffbe35", ...corners);
  fill(c, "#fff29c", [0, -16], [0, 0], [-15, -5], [-5, -6]);
  c.restore();
  for (let i = 0; i < 3; i++) {
    const u = (2 * t + i / 3) % 1;
    glint(c, 31 + 10 * i, -11 + 24 * u, 5.5 * sin(PI * u));
  }
}

function hermitCrab({ c, t, ink }) {
  const scuttle = ease(t, 0.1, 0.43) + ease(t, 0.63, 0.91);
  const stride = sin(42 * t);
  const snap = beat(t, 0.42, 0.52, 0.62) + beat(t, 0.6, 0.68, 0.77);
  ink({ x: 0.032 * sin(9 * t), y: -0.023 * Math.abs(stride) });
  const edge = 5 + 2 * sin(tau * t);
  oval(c, "#299fd0", 0, edge, 55, 8);
  for (let x = -44; x <= 44; x += 22)
    line(c, aqua, 3, [x - 8, edge - 5], [x, edge + 1, x + 8, edge - 5]);
  oval(c, "#ffce77", 0, 17, 54, 11);
  for (const x of [-36, -27, 17, 31])
    oval(c, "#b47653", x, 21 + sin(x) * 2, 2, 1);
  pose(c, -25, 16, -0.2 + 0.03 * sin(13 * t));
  line(c, "#ac6137", 4, [0, 0], [0, -41]);
  fill(
    c,
    "#ff4e57",
    [-25, -26],
    [-18, -46, 18, -46, 25, -26],
    [20, -21, 13, -26],
    [6, -21, 0, -26],
    [-6, -21, -13, -26],
    [-20, -21, -25, -26],
  );
  for (const d of [-1, 1])
    fill(c, cream, [0, -41], [d * 11, -36, d * 13, -26], [d * 6, -21, 0, -26]);
  c.restore();
  pose(c, 10 * scuttle, 6 - Math.abs(stride) * 2, 0, 0.82);
  for (let i = 0; i < 4; i++) {
    const step = sin(42 * t + i * PI);
    line(
      c,
      "#f36b42",
      4,
      [-12 + i * 7, 7],
      [-17 + i * 8, 13],
      [-15 + 8 * i + step * 4, 19 - 3 * step],
    );
  }
  oval(c, "#bc5f92", -9, -2, 19, 19);
  oval(c, "#ffadab", -11, -4, 17, 16);
  line(
    c,
    "#cd5b75",
    4,
    [-16, 10],
    [-34, -2, -12, -25, -2, -9],
    [7, 6, -18, 11, -16, -2],
    [-15, -7, -10, -7, -9, -3],
  );
  line(c, cream, 2.7, [-25, -7], [-23, -14, -15, -16]);
  oval(c, "#ff6441", 9, 7, 15, 9);
  for (let d of [-1, 1]) {
    line(c, "#ff8e50", 4, [11 + d * 5, 4], [12 + d * 6, -6]);
    oval(c, cream, 12 + d * 6, -6, 5);
    oval(c, inkBlue, 13 + d * 6, -6, 2.8);
  }
  line(c, "#7e2731", 2, [9, 6], [12, 10, 15, 6]);
  line(c, "#ed4736", 4, [17, 11], [24, 14, 31, 3]);
  pose(c, 31, 3, 0.21 - 0.2 * snap);
  oval(c, "#ff6935", 0, 0, 7, 6);
  for (const d of [-1, 1]) {
    pose(c, 0, 0, d * (0.56 - 0.49 * snap), d, 1);
    fill(c, "#ff8f42", [0, 0], [0, -9, 5, -13], [11, -6, 7, 0, 4, 1]);
    c.restore();
  }
  c.restore();
  c.restore();
}

function crossroads({ c, t, ink }) {
  const jolt = beat(t, 0.27, 0.41, 0.58);
  const pivot = ease(t, 0.12, 0.42) + 0.05 * beat(t, 0.41, 0.46, 0.54);
  ink({ x: -0.04 * sin(tau * pivot), rotate: -0.033 * jolt });
  oval(c, "#528960", 0, 23, 25, 4);
  for (const d of [-1, 1]) {
    fill(
      c,
      "#a2d769",
      [d * 6, 24],
      [d * 6, 13, d * 13, 12],
      [d * 11, 18],
      [d * 19, 14, d * 19, 15],
      [d * 14, 24],
    );
  }
  pose(c, 0, 21, 0.083 * sin(22 * t) * jolt + 0.029 * sin(13 * t));
  line(c, "#8c4f32", 10, [0, 0], [0, -44]);
  line(c, "#ffbe6c", 3, [-2, -1], [-2, -44]);
  for (const d of [-1, 1]) {
    const turn = cos(PI * ease(t, d > 0 ? 0.21 : 0.09, d > 0 ? 0.48 : 0.36));
    pose(c, 0, d * 9 - 25, -d * (0.08 + 0.055 * sin(t * 15 + d)), d * turn, 1);
    fill(c, "#663a49", [-23, -8], [24, -8], [36, 1], [24, 10], [-23, 10]);
    fill(
      c,
      d > 0 ? "#ffbb3b" : "#35dac1",
      [-23, -9],
      [24, -9],
      [36, -1],
      [24, 7],
      [-23, 7],
    );
    line(c, inkBlue, 3.4, [10, -1], [25, -1]);
    line(c, inkBlue, 3.4, [20, -5], [25, -1], [20, 3]);
    oval(c, "#855064", 0, 0, 2.7);
    line(c, cream, 2.3, [-18, -5], [-8, -5]);
    c.restore();
  }
  c.restore();
}

function tunnel({ c, t, ink }) {
  const approach = ease(t, 0.04, 0.93),
    bend = sin(t * tau);
  ink({ scale: 1 + 0.046 * sin(approach * PI) });
  pose(c, 1.6 * bend, 0, 0, 0.82 + 0.18 * approach);
  fill(
    c,
    "#526295",
    [-48, 21],
    [-44, 8, -33, 9, -28, -7],
    [-21, -30, 14, -38, 28, -11],
    [39, 10, 40, 3, 48, 21],
  );
  fill(c, "#bdc9e4", [-31, 18], [-31, -36, 31, -36, 31, 18]);
  fill(c, "#21233d", [-25, 18], [-25, -29, 25, -29, 25, 18]);
  fill(c, "#73bdc5", [-8, 6], [-8, -14, 8, -14, 8, 6]);
  fill(c, "#65637d", [-8, 3], [8, 3], [39, 25], [-39, 25]);
  for (const d of [-1, 1]) {
    line(c, "#ffda84", 2, [8 * d, 4], [37 * d, 24]);
    for (let j = 0; j < 2; j++) {
      const x = d * (33 + 7 * j);
      fill(c, "#33877d", [x - 6, 14], [x, j * 6 - 8], [x + 6, 14]);
      fill(c, "#83c77b", [x - 6, 14], [x, j * 6 - 8], [x, 12]);
    }
    for (let i = 0; i < 3; i++) {
      const run = ((i + 4 * t) % 3) / 3;
      pose(c, d * (7 + 13 * run), -4 - 5 * run);
      c.globalAlpha *= sin(run * PI);
      oval(c, "#ffaf48", 0, 0, 2.1 + run, 1.7 + run, 0.44 * d);
      oval(c, cream, 0, 0, 1.4, 1, 0.44 * d);
      c.restore();
    }
  }
  for (let i = 0; i < 3; i++) {
    const f = ((i + 7 * t) % 3) / 3;
    pose(c, 0, 5 + 16 * f * f);
    c.globalAlpha *= sin(PI * f);
    line(c, cream, 1.4 + 2.1 * f, [0, -3 * f], [0, 4 * f]);
    c.restore();
  }
  const drive = ease(t, 0.12, 0.9),
    rush = drive * drive;
  pose(c, -4 - 18 * rush, 2 + 15 * rush, -0.12 * rush, 0.34 + 0.75 * drive);
  oval(c, "#3f385d", 0, 8, 16, 3.4);
  for (const d of [-1, 1]) oval(c, inkBlue, 10 * d, 6, 3.2, 4.8);
  fill(
    c,
    "#cd3a60",
    [-14, 6],
    [-13, -1],
    [-8, -10, -5, -11, 0, -11],
    [8, -11, 8, -9, 13, -1],
    [14, 6],
  );
  fill(c, "#92f2ff", [-9, -1], [-6, -9, 6, -9, 9, -1]);
  line(c, "#ff8064", 7, [-10, 2], [10, 2]);
  line(c, inkBlue, 2.1, [-3, 4], [3, 4]);
  for (const d of [-1, 1]) {
    oval(c, cream, 9 * d, 2, 2.8);
    glint(c, 9 * d, 2, 6 * beat(t, 0.25, 0.49, 0.72));
  }
  c.restore();
  c.restore();
}

function paver({ c, t, ink }) {
  const roll = ease(t, 0.05, 0.9);
  const bump = beat(t, 0.32, 0.4, 0.52);
  const x = -26 + 50 * roll;
  ink({ x: 0.035 * sin(PI * roll), y: -0.036 * bump });
  line(c, "#4b526c", 14, [-49, 21], [49, 21]);
  line(c, cream, 2.5, [-49, 28], [49, 28]);
  line(c, cream, 2.5, [-49, 14], [x, 14]);
  for (let i = 0; i < 8; i++) {
    const rock = -42 + i * 12;
    const pressed = ease(x + 16, rock - 5, rock + 6);
    oval(c, "#aa9b9c", rock, 17 + 3 * pressed, 6, 6 - 5 * pressed);
    if (pressed) {
      pose(c, rock, 21);
      c.globalAlpha *= pressed;
      line(c, "#ffe58a", 3.6, [-3, 1], [3, 1]);
      c.restore();
    }
  }
  pose(c, x, 1 - 4 * bump, -0.1 * bump);
  fill(c, "#fc9945", [-21, -18], [0, -18], [2, 2], [-21, 2]);
  fill(c, "#364565", [-18, -15], [-3, -15], [-2, -3], [-18, -3]);
  fill(c, aqua, [-17, -14], [-7, -14], [-16, -6]);
  line(c, "#ffce4b", 5, [-23, -18], [1, -18]);
  line(c, "#ff613f", 4, [-12, -21], [-12, -23]);
  fill(c, "#f4bd32", [-23, -3], [10, -3], [21, 5], [17, 10], [-22, 10]);
  for (const d of [-1, 1]) {
    pose(c, 14 * d, 8, 10 * roll);
    oval(c, inkBlue, 0, 0, 11);
    oval(c, d === 1 ? "#91a6c1" : "#665272", 0, 0, 8);
    oval(c, "#ffdc73", 0, 0, 4);
    line(c, cream, 2.2, [-6, 0], [-6, -4, -2, -5]);
    c.restore();
  }
  line(c, "#ffed91", 4, [3, 8], [14, 8]);
  oval(c, "#e9672d", 14, 8, 3);
  c.restore();
}

function stoneFist({ c, t, ink }) {
  const rumble = beat(t, 0.03, 0.2, 0.34);
  const lift = ease(t, 0.16, 0.4) - ease(t, 0.7, 0.94);
  const recoil = beat(t, 0.33, 0.4, 0.55);
  const impact = beat(t, 0.77, 0.9, 1);
  ink({
    y: 0.026 * rumble * sin(81 * t) - 0.065 * lift + 0.037 * impact,
    scaleY: 1 + 0.04 * recoil,
  });
  const colors = ["#515377", "#9996c4", "#ffcd7a"];
  const crack = 2 * rumble * sin(t * 86);
  oval(c, "#513e54", 0, 22, 43, 5);
  c.save();
  c.beginPath();
  c.rect(-40, -32, 80, 53);
  c.clip();
  pose(c, crack, 29 - 33 * lift - 3 * recoil, -0.1 * lift);
  fill(
    c,
    "#756d9e",
    [-10, 35],
    [-11, 15],
    [-18, 6],
    [-16, -10],
    [13, -9],
    [18, 6],
    [11, 17],
    [13, 35],
  );
  fill(
    c,
    "#b3acd3",
    [-7, 34],
    [-9, 15],
    [-16, 6],
    [-13, -9],
    [11, -9],
    [14, 7],
    [6, 15],
    [9, 34],
  );
  for (let i = 0; i < 4; i++) {
    const x = -17 + 8.6 * i,
      y = -11 - Math.sin(i * 0.95) * 6;
    fill(
      c,
      "#504c70",
      [x - 1, y + 1],
      [x + 6, y - 1],
      [x + 9, y + 2],
      [x + 8, 3],
      [x + 1, 4],
    );
    fill(c, "#a19aca", [x, y + 2], [x + 6, y], [x + 7, 0], [x + 2, 1]);
    fill(
      c,
      "#ffda88",
      [x, y + 1],
      [x + 3, y - 1],
      [x + 6, y],
      [x + 6, y + 3],
      [x, y + 4],
    );
  }
  fill(c, "#565679", [20, 5], [15, -6], [-5, -4], [-7, 3], [5, 5], [10, 13]);
  fill(c, "#b9b9df", [19, 5], [14, -5], [-4, -3], [-5, 1], [7, 3], [10, 11]);
  line(c, "#ffe59e", 2.3, [-3, -3], [13, -5]);
  line(c, "#69577e", 2.3, [-12, 8], [-2, 11], [-5, 15], [0, 20]);
  c.restore();
  c.restore();
  for (const d of [-1, 1]) {
    const gap = 13 * lift;
    pose(c, d * gap + crack, 1, 0, d, 1);
    fill(
      c,
      colors[0],
      [-1, 22],
      [5, 12],
      [17, 10],
      [23, 16],
      [30, 17],
      [34, 22],
    );
    fill(c, colors[1], [-1, 22], [4, 13], [17, 10], [11, 19]);
    line(c, colors[2], 2, [4, 13], [16, 10]);
    c.restore();
    for (let i = 0; i < 4; i++) {
      const jump = beat(t, 0.13 + i * 0.033, 0.36 + i * 0.062, 0.73 + i * 0.05);
      pose(
        c,
        d * (7 + 7 * i + 20 * jump),
        17 - (27 + 11 * cos(i * 4 + d)) * jump,
        jump * (i + 1) * d,
        0.55 + i * 0.16,
      );
      fill(c, colors[0], [-5, -2], [1, -6], [6, 1], [2, 6], [-4, 4]);
      fill(
        c,
        i % 2 ? colors[1] : colors[2],
        [-5, -2],
        [1, -6],
        [3, 0],
        [-4, 4],
      );
      c.restore();
    }
  }
}

function kokeshi({ c, t, ink }) {
  const bow = beat(t, 0.18, 0.47, 0.76),
    nod = beat(t, 0.72, 0.82, 0.96);
  const tilt = 0.075 * sin(tau * t);
  ink({ y: 0.064 * bow, rotate: tilt * 0.5 });
  oval(c, "#613951", 0, 24, 21, 4);
  pose(c, 0, 23, tilt);
  for (const d of [-1, 1]) {
    pose(c, d * 10, -19, -d * (0.17 + 0.22 * bow), d, 1);
    fill(c, "#c72b59", [-3, 0], [8, -2], [16, 10], [15, 18], [1, 16]);
    line(c, "#ffaf97", 2, [6, 14], [13, 15]);
    oval(c, "#ffc079", 10, 8, 3.2);
    c.restore();
  }
  fill(c, "#fc465a", [-11, -22], [10, -22], [15, 2], [-15, 2]);
  fill(c, "#9a2455", [-10, -20], [12, -20], [-1, -6]);
  line(c, "#fc8f98", 3, [-10, -21], [3, -9]);
  line(c, cream, 3, [11, -21], [-5, -9]);
  line(c, "#f2ad41", 8, [-10, -8], [10, -8]);
  line(c, "#ffde77", 2, [-11, -9], [11, -9]);
  oval(c, "#c82d47", 0, -8, 3);
  pose(c, 0, -34 + 7 * bow + 2 * nod, 0.13 * nod);
  oval(c, "#533158", 0, -1, 21, 16);
  oval(c, "#ffce97", 0, 1, 15, 13);
  fill(
    c,
    "#332642",
    [-21, -1],
    [-18, -21, 18, -21, 21, -1],
    [16, 17, 11, 9, 14, -2 + 5 * bow],
    [8, -1 + 5 * bow, 0, -2 + 5 * bow],
    [-3, -7 + 5 * bow],
    [-4, -2 + 5 * bow],
    [-14, -2 + 5 * bow],
    [-12, 14, -18, 16, -21, -1],
  );
  line(c, "#945479", 2.3, [-14, -9], [-10, -13, -5, -13]);
  for (const d of [-1, 1]) {
    oval(c, "#ed7c7d", d * 9, 6 + 3 * bow, 2.8, 1.6);
    oval(c, inkBlue, d * 5, 3 + 3 * bow, 1.7, 2.4 - 1.65 * bow);
  }
  oval(c, "#aa415e", 0, 9 + 2 * bow, 2, 1);
  for (let i = 0; i < 5; i++)
    oval(
      c,
      "#ff7799",
      17 + 4 * cos((tau * i) / 5),
      -7 + 4 * sin((tau * i) / 5),
      3,
    );
  oval(c, "#ffe486", 17, -7, 3.1);
  c.restore();
  c.restore();
}

function pirateChart({ c, t, ink }) {
  const reveal = ease(t, 0.06, 0.4) - ease(t, 0.79, 0.98);
  const span = 8 + 27 * reveal;
  const dig = beat(t, 0.41, 0.59, 0.8);
  ink({ scaleX: 1 + 0.05 * reveal, y: -0.04 * dig });
  pose(c, 0, 0, -0.078 + 0.025 * sin(t * 12));
  fill(c, "#ca793e", [-span, -18], [span, -18], [span, 22], [-span, 22]);
  fill(c, "#ffda85", [-span, -20], [span, -20], [span, 19], [-span, 19]);
  c.save();
  c.globalAlpha *= ease(t, 0.15, 0.38) * (1 - ease(t, 0.74, 0.9));
  c.beginPath();
  c.rect(-span, -20, span * 2, 39);
  c.clip();
  fill(
    c,
    "#7cbd99",
    [-32, -19],
    [-11, -19],
    [-13, -10, -25, -12, -19, -4],
    [-25, 1, -30, -5, -32, 5],
  );
  fill(c, "#7cbd99", [31, 3], [11, 9, 21, 11, 8, 19], [31, 19]);
  for (let i = 0; i < 9; i++) {
    const size = ease(t, 0.14 + i * 0.031, 0.2 + i * 0.031);
    oval(
      c,
      "#914737",
      -25 + i * 4.8,
      6 + 6 * sin(0.73 * i) - 1.3 * i,
      2 * size,
    );
  }
  pose(c, 19, -9, 0, ease(t, 0.32, 0.48) + 0.31 * dig);
  for (const i of [-1, 1]) line(c, "#cf242e", 5, [-5, 5 * i], [5, -5 * i]);
  c.restore();
  c.restore();
  for (const d of [-1, 1]) {
    pose(c, d * span, 0, 0, d, 1);
    line(c, "#e09a54", 12, [0, -19], [0, 19]);
    line(c, "#fff09f", 4, [-2, -20], [-2, 17]);
    oval(c, "#ae623a", 0, 20, 6, 4);
    oval(c, "#fff2b4", 0, 20, 3, 1.8);
    c.restore();
  }
  if (dig > 0.01) {
    const x = 17 - 13 * dig,
      y = -10 - 8 * dig;
    pose(c, x, y, -0.16, (0.48 + 0.52 * Math.abs(cos(18 * t))) * dig, dig);
    oval(c, "#934e30", 0, 0, 10);
    oval(c, "#ffb731", 0, -1, 8.7);
    glint(c, 0, -1, 7, cream);
    c.restore();
    glint(c, 22, -20, 6 * dig);
  }
  c.restore();
}

function boutonniere({ c, t, ink }) {
  const rise = ease(t, 0.06, 0.44) - ease(t, 0.69, 0.92);
  const bloom = beat(t, 0.21, 0.51, 0.84);
  ink({ y: -0.061 * rise, rotate: 0.037 * sin(10 * t) * rise });
  pose(c, 0, 0, -0.08 + 0.024 * sin(t * 13));
  fill(c, "#361b43", [-25, 0], [0, -9, 25, 0], [23, 14], [-23, 14]);
  pose(c, 0, 7, 0.16 * sin(t * 10));
  line(c, "#4aa577", 4, [0, 4], [0, -19 * rise]);
  for (const d of [-1, 1]) {
    pose(c, 0, -4, 0, d * rise, rise);
    fill(
      c,
      "#72e38d",
      [0, 1],
      [2, -12, 9, -13, 22, -15],
      [19, -4, 11, 2, 0, 1],
    );
    line(c, "#338065", 2, [0, 0], [12, -9]);
    c.restore();
  }
  pose(c, 0, 1 - 22 * rise, -0.43 * bloom, 0.28 + 0.72 * rise);
  for (let j = 0; j < 5; j++) {
    c.rotate(tau / 5);
    oval(c, j % 2 ? "#ff7969" : "#fc426c", 0, -3 - 4 * bloom, 7, 6);
  }
  oval(c, "#bc2151", 0, 0, 8);
  line(c, "#ff9583", 3, [-6, 3], [-9, -7, 6, -8, 5, -1], [5, 3, -2, 4, -2, 0]);
  c.restore();
  c.restore();
  fill(c, "#e08a49", [-25, -1], [25, -1], [21, 19], [0, 25], [-21, 19]);
  fill(c, "#ffbe62", [-25, -1], [25, -1], [22, 9], [-23, 9]);
  line(c, "#ffe6a6", 2, [-22, 1], [22, 1]);
  oval(c, "#a74e42", 0, 6, 4);
  oval(c, "#fff6cd", -1, 5, 2);
  line(c, "#ae5340", 2, [-18, 15], [0, 20], [18, 15]);
  c.restore();
}

export default {
  ocean: [submersible, jellyfish, dolphin],
  hope: [breakthrough, mending, oliveDove],
  wish: [birthday, wishingWell, foldedPaws],
  beach: [hermitCrab],
  road: [crossroads, tunnel, paver],
  fist: [stoneFist],
  kimono: [kokeshi],
  treasure: [pirateChart],
  pocket: [boutonniere],
};

const { sin, cos, PI } = Math;
const turn = PI * 2;
const navy = "#24213f",
  milk = "#fff3d6",
  peach = "#ff987c";
const sides = [-1, 1];
function ease(t, from, to) {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
}
function pulse(t, peak, radius) {
  return 1 - ease(Math.abs(t - peak), 0, radius);
}
function pose(c, x, y, angle, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  draw();
  c.restore();
}
function finish(c, fill, stroke, size) {
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = size;
    c.stroke();
  }
}
function path(c, fill, stroke, size, start, ...segments) {
  c.beginPath();
  c.moveTo(...start);
  for (const p of segments) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  finish(c, fill, stroke, size);
}
const paint = (c, fill, ...pts) => path(c, fill, null, 0, ...pts);
const shape = (c, fill, ...pts) => path(c, fill, navy, 2, ...pts);
const line = (c, stroke, width, ...pts) => path(c, null, stroke, width, ...pts);
function oval(c, fill, x, y, rx, ry = rx, stroke = null, width = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, turn);
  finish(c, fill, stroke, width);
}
function glint(c, x, y, size, color = milk) {
  pose(c, x, y, 0, () => {
    c.scale(size, size);
    paint(
      c,
      color,
      [0, -1],
      [0.14, -0.13, 0.8, 0],
      [0.14, 0.13, 0, 1],
      [-0.14, 0.13, -0.8, 0],
      [-0.14, -0.13, 0, -1],
    );
  });
}
function closedEyes(c, x, y, gap) {
  for (const d of sides) {
    const dx = x + gap * d;
    line(c, navy, 2, [dx - 2.6, y], [dx, y + 3.4, dx + 2.6, y]);
  }
}

function stormPeak({ c, t, ink }) {
  const flare = pulse(t, 0.34, 0.115) + 0.72 * pulse(t, 0.65, 0.11);
  const strike = ease(t, 0.11, 0.23) - ease(t, 0.76, 0.95);
  ink({ x: 0.025 * flare * sin(42 * t), scaleY: 1 + 0.074 * flare });
  shape(
    c,
    flare > 0.5 ? "#80a0cc" : "#494f85",
    [-57, 26],
    [-30, -4],
    [-19, 6],
    [4, -10],
    [25, 7],
    [35, 0],
    [55, 26],
  );
  for (const d of sides) {
    for (let i = 0; i < 2; i++)
      pose(c, d * (29 + 15 * i), 26, 0, () => {
        c.scale(1 - i * 0.28, 1 - i * 0.28);
        line(c, "#905e59", 4, [0, 0], [0, -11]);
        shape(
          c,
          "#278282",
          [-12, -4],
          [-6, -14],
          [-10, -14],
          [0, -32],
          [10, -14],
          [6, -14],
          [12, -4],
        );
        line(c, "#83dbbf", 2.2, [0, -27], [-5 * d, -19]);
      });
  }
  const dx = 3 * sin(t * 13);
  for (const d of sides) {
    oval(
      c,
      flare > 0.35 ? "#e0dcff" : "#817dd2",
      18 * d + dx,
      -16,
      15,
      9,
      navy,
    );
    oval(c, "#b3b9f9", 14 * d + dx, -21, 10, 8);
  }
  oval(c, "#b3b9f9", dx, -19, 15, 12);
  pose(c, dx, -20, -0.12 * flare, () => {
    c.scale(0.67 + 0.33 * strike, 0.4 + 0.6 * strike);
    const zig = [
      [0, 0],
      [-14, 26],
      [1, 22],
      [-6, 45],
      [18, 14],
      [5, 16],
      [15, 0],
    ];
    line(c, "#7162d5", 7 + 4 * flare, ...zig);
    shape(c, "#ffd052", ...zig);
    paint(
      c,
      milk,
      [5, 3],
      [-8, 22],
      [6, 18],
      [-2, 38],
      [13, 18],
      [2, 19],
      [10, 3],
    );
    for (const d of sides)
      line(
        c,
        milk,
        2.5,
        [d * 12, 18],
        [d * (22 + 2 * flare), 25],
        [d * 20, 29],
        [d * 28, 34],
      );
  });
  if (strike > 0.9) glint(c, -4, 24, 2 + 5 * flare);
}

function kittens({ c, t, ink }) {
  const meet = ease(t, 0.07, 0.4) - 0.38 * ease(t, 0.78, 0.96);
  const squish = pulse(t, 0.415, 0.14);
  const gap = 31 - 17 * meet - 2 * squish;
  ink({ scaleX: 1 - 0.07 * meet, scaleY: 1 + 0.07 * squish });
  for (const d of sides)
    pose(c, d * gap, 3, -d * 0.09 * meet, () => {
      c.scale(d, 1);
      const coat = d === 1 ? "#fda552" : "#b3afff";
      const stripe = d === 1 ? "#cb5e3b" : "#7267b9";
      oval(c, coat, 1, 9, 14, 13, navy);
      shape(
        c,
        coat,
        [-15, -9],
        [-14, -24],
        [-4, -18],
        [5, -18],
        [15, -23],
        [16, -9],
        [22, 8, -20, 10, -15, -9],
      );
      paint(c, peach, [9, -17], [13, -20], [13, -14]);
      line(c, stripe, 3, [0, -17], [0, -13]);
      line(c, stripe, 3, [15, -9], [11, -8]);
      oval(c, milk, -3, -2, 6, 4);
      closedEyes(c, -2, -8, 6);
      oval(c, navy, -3, -4, 1.8, 1.3);
      oval(c, "#ff7b80", 9, -3, 3, 1.8);
      const paw = -7 - 13 * meet;
      line(c, navy, 10, [7, 7], [0, 14, paw, 10]);
      line(c, coat, 7, [7, 7], [0, 14, paw, 10]);
      oval(c, milk, paw, 10, 4, 3.6);
      const curl = ease(t, 0.27, 0.61);
      const tail = [
        [10, 15],
        [24, 15, 22, -3 + curl * 8, 17 - 23 * curl, 17 + 4 * curl],
      ];
      line(c, navy, 8, ...tail);
      line(c, stripe, 5, ...tail);
      oval(c, milk, 17 - 23 * curl, 17 + 4 * curl, 3);
    });
}

function koala({ c, t, ink }) {
  const slip = ease(t, 0.1, 0.34) - 0.85 * ease(t, 0.63, 0.91);
  const catchIt = pulse(t, 0.34, 0.13);
  ink({ y: 0.044 * slip, scaleY: 1 - 0.055 * catchIt });
  pose(c, 0, 0, 0.06 * sin(t * turn) - 0.09 * catchIt, () => {
    shape(c, "#ac6355", [4, 27], [14, -26], [23, -26], [15, 27]);
    line(c, "#ffac75", 3, [16, -23], [13, -9]);
    line(c, "#a46445", 4, [18, -10], [34, -17]);
    paint(c, "#69dda0", [26, -14], [33, -29, 46, -24], [42, -13, 26, -14]);
    paint(c, "#3eb596", [32, -17], [45, -19, 45, -6], [34, -5, 32, -17]);
    pose(c, -10, slip * 8 - 4, 0.12 * catchIt, () => {
      oval(c, "#90acc0", 3, 9, 15, 12, navy);
      oval(c, "#f4e7da", 7, 9, 8, 9);
      for (const d of sides) {
        oval(c, "#99bccf", d * 14, -12, 9, 9, navy);
        oval(c, "#efaea3", d * 14, -12, 6);
      }
      oval(c, "#b1d5e2", 0, -6, 17, 13, navy);
      closedEyes(c, 2, -8, 8);
      oval(c, navy, 2, -4, 4, 5.6);
      oval(c, "#8590a7", 1, -7, 1.5, 1);
      const grip = 27 - 4 * catchIt;
      for (const [x, y] of [
        [grip, 2],
        [grip - 4, 14],
      ]) {
        line(c, navy, 11, [5, y + 3], [x - 5, y + 4, x, y]);
        line(c, "#9fbed4", 8, [5, y + 3], [x - 5, y + 4, x, y]);
        oval(c, "#d3e7ed", x, y, 4.2, 3.9);
      }
    });
  });
}

function octohug({ c, t, ink }) {
  const wrap = ease(t, 0.04, 0.44) - 0.68 * ease(t, 0.73, 0.98);
  const beat = pulse(t, 0.43, 0.13) + pulse(t, 0.65, 0.105) * 0.65;
  ink({ scale: 1 + 0.054 * beat });
  const lilac = "#bd88ec";
  for (const side of sides)
    pose(c, 0, 0, 0, () => {
      c.scale(side, 1);
      for (let i = 0; i < 2; i++) {
        const tip = -3 + sin(t * turn * 1.6 + i) * 6 + 16 * i;
        const arm = [
          [10, 1 + i * 6],
          [31, 16 + i * 7, 45 - i * 11, tip + 7, 41 - i * 11, tip],
        ];
        line(c, navy, 10, ...arm);
        line(c, "#9462cb", 7, ...arm);
        oval(c, "#ffb6c2", 41 - i * 11, tip, 3);
      }
    });
  oval(c, lilac, 0, -7, 21 + beat, 18, navy);
  oval(c, "#e4c1ff", -8, -19, 5, 2);
  closedEyes(c, 0, -11, 9);
  oval(c, navy, 0, -7, 2, 2.7);
  for (const d of sides) oval(c, peach, 14 * d, -6, 3, 2);
  pose(c, 0, 9 + 6 * (1 - wrap), 0, () => {
    c.scale(1 + 0.1 * beat, 1 + 0.035 * beat);
    shape(
      c,
      "#ff526e",
      [0, 15],
      [-38, -6, -12, -21, 0, -8],
      [12, -21, 38, -6, 0, 15],
    );
    oval(c, "#ffc8a2", -10, -7, 4, 2);
  });
  for (const d of sides) {
    const reach = (35 - 28 * wrap) * d;
    const arm = [
      [d * 18, -1],
      [d * 26, 10, d * 21, 17, reach, 11],
    ];
    line(c, navy, 11, ...arm);
    line(c, lilac, 8, ...arm);
    oval(c, "#ffe2b1", reach, 11, 3);
  }
}

function mailDrop({ c, t, ink }) {
  const post = ease(t, 0.12, 0.63);
  const lift = ease(t, 0.46, 0.7) + 0.12 * pulse(t, 0.73, 0.075);
  const bump = pulse(t, 0.62, 0.11);
  ink({ x: 0.037 * sin(PI * post), y: 0.03 * bump });
  pose(c, 9, 1 + bump, 0.04 * bump, () => {
    line(c, "#a55f44", 10, [0, 9], [0, 23]);
    line(c, "#f9bd80", 3, [-2, 9], [-2, 23]);
    shape(
      c,
      "#ed485a",
      [-30, 12],
      [-30, -4],
      [-30, -15, -25, -19, -17, -19],
      [13, -19],
      [30, -19, 30, -5],
      [30, 12],
    );
    line(c, "#ffb78b", 3, [-10, -16], [14, -16]);
    shape(
      c,
      "#593053",
      [-30, 12],
      [-30, -7],
      [-30, -23, -7, -23, -7, -7],
      [-7, 12],
    );
    line(c, "#9d2a4f", 3, [-5, 8], [27, 8]);
    pose(c, 9, -2, -1.52 + 1.52 * lift, () => {
      line(c, milk, 3.5, [0, 0], [0, -23]);
      shape(c, "#ffbe47", [0, -24], [14, -24], [14, -14], [0, -14]);
      oval(c, "#f7e4a1", 0, 0, 3.6, 3.6, navy);
    });
  });
  c.save();
  c.beginPath();
  c.rect(-61, -20, 63, 45);
  c.clip();
  pose(c, -36 + 50 * post, 4 - 4 * sin(PI * post), -0.26 + 0.26 * post, () => {
    c.scale(1 - 0.4 * post, 1 - 0.36 * post);
    shape(c, milk, [-17, -10], [17, -10], [17, 10], [-17, 10]);
    line(c, "#dc9a64", 2.3, [-16, -9], [0, 2], [16, -9]);
    oval(c, "#e4404f", 0, 1, 3.5);
  });
  c.restore();
}

function quill({ c, t, ink }) {
  const travel = ease(t, 0.07, 0.78);
  const lift = ease(t, 0.68, 0.86);
  const nib = -22 + 37 * travel;
  const mark = (f) => 4 + 2 * sin(f * turn * 3);
  ink({ rotate: 0.023 * sin(travel * turn * 3) });
  pose(c, -4, 0, -0.08, () => {
    shape(
      c,
      "#f2c16f",
      [-32, -14],
      [-34, -19, -27, -19],
      [29, -19],
      [34, -18, 33, -11],
      [31, 13],
      [37, 24, 24, 24],
      [-35, 24],
      [-43, 22, -39, 15],
      [-33, 15],
    );
    paint(c, "#ffedbd", [-32, -15], [29, -15], [26, 15], [-34, 15]);
    line(c, "#cd8e4b", 2, [-34, 15], [25, 15], [24, 22]);
    oval(c, "#b86c3f", -35, 19, 3, 3);
    line(c, "#a57055", 2.4, [-23, -7], [-9, -7]);
    line(c, "#a57055", 2.4, [-23, -2], [-3, -2]);
    c.beginPath();
    c.moveTo(-22, mark(0));
    for (let i = 1; i <= 30; i++) {
      const q = (i * travel) / 30;
      c.lineTo(-22 + 37 * q, mark(q));
    }
    finish(c, null, "#4a427b", 2.6);
    pose(
      c,
      nib,
      mark(travel) - 6 * lift,
      0.08 * sin(6 * PI * travel) + 0.18 * lift,
      () => {
        shape(
          c,
          "#5dc5ca",
          [3, -4],
          [4, -21, 16, -30, 37, -27],
          [34, -17, 28, -13],
          [23, -13],
          [26, -10],
          [17, -4, 3, -4],
        );
        paint(
          c,
          "#288eab",
          [3, -4],
          [37, -27],
          [28, -15],
          [20, -14],
          [24, -10],
          [13, -5],
        );
        line(c, "#fff4da", 2.5, [1, -2], [14, -16, 29, -22]);
        line(c, navy, 3, [0, 0], [5, -6]);
      },
    );
    oval(c, "#524784", 18, 5, 2.1 * lift);
  });
}

function statues({ c, t, ink }) {
  const sunset = ease(t, 0.06, 0.92);
  const wave = 3 * sin(turn * t);
  ink({ y: 0.04 * sunset });
  oval(c, "#ff8c61", 16, -12 + 19 * sunset, 18);
  line(c, "#ffde92", 2, [6, -15 + 19 * sunset], [26, -15 + 19 * sunset]);
  oval(c, "#2a84a8", 0, 19, 49 + wave, 7);
  oval(c, "#71e3e6", 0, 17, 44 - wave, 6);
  shape(
    c,
    "#976352",
    [-40, 15],
    [-24, 6],
    [9, 5],
    [39, 15],
    [14, 19],
    [-20, 18],
  );
  paint(
    c,
    "#b4dc64",
    [-39, 15],
    [-19, 1, 14, 1, 37, 15],
    [11, 11, -15, 17, -25, 13],
  );
  for (const [x, scale] of [
    [-23, 0.69],
    [-2, 1],
  ]) {
    pose(c, x, 11, 0.055, () => {
      c.scale(scale, scale);
      shape(
        c,
        "#9b8195",
        [-12, 0],
        [-10, -9],
        [-13, -31],
        [-11, -37],
        [6, -37],
        [9, -28],
        [8, -17],
        [10, -8],
        [1, -7],
        [1, -4],
        [10, 0],
      );
      paint(c, "#5e4a6b", [-12, -31], [-5, -27], [-4, -8], [-9, -1], [-10, -8]);
      paint(
        c,
        "#d8ae86",
        [-12, -32],
        [-10, -36],
        [5, -36],
        [8, -31],
        [-6, -29],
      );
      line(c, navy, 3, [-2, -25], [8, -26]);
      paint(c, "#ecbb8d", [4, -29], [13, -17], [5, -16]);
      line(c, navy, 2, [2, -13], [9, -13]);
    });
  }
  for (let i = 0; i < 2; i++) {
    const x = -38 + 64 * sunset + i * 18,
      y = -21 - i * 5;
    const wing = 3.3 * cos(t * 23 + i);
    line(
      c,
      milk,
      2,
      [x - 6, y + wing],
      [x - 2, y - 1, x, y + 2],
      [x + 2, y - 1, x + 6, y + wing],
    );
  }
  line(c, "#c8ffff", 2.5, [-24 + wave, 25], [-9 + wave, 25]);
}

function skyGarden({ c, t, ink }) {
  const tilt = sin(turn * t - 0.4),
    pour = ease(t, 0.24, 0.51) - ease(t, 0.79, 0.96);
  ink({ rotate: 0.035 * tilt, y: 0.035 * sin(turn * t) });
  pose(c, -3, 1 + 2.2 * sin(turn * t), 0.062 * tilt, () => {
    shape(
      c,
      "#90697d",
      [-34, -6],
      [-20, 12],
      [-14, 9],
      [-5, 22],
      [10, 12],
      [13, 14],
      [34, -6],
    );
    paint(c, "#62476b", [-6, 20], [-10, -3], [31, -5], [13, 12], [10, 10]);
    paint(c, "#d39580", [-31, -5], [-14, -4], [-20, 8]);
    oval(c, "#41bf88", 0, -6, 35, 8, navy);
    oval(c, "#b4ea73", -4, -7, 29, 5.3);
    for (const [x, r] of [
      [-18, 9],
      [-6, 6],
    ]) {
      line(c, "#7c4547", 3, [x, -8], [x, -17]);
      oval(c, "#228f79", x, -17, r, r);
      oval(c, "#62d17b", x - 1.4, -19, r * 0.8, r * 0.72);
    }
    oval(c, "#5bcdee", 14, -6, 11, 3.3);
    const end = -4 + 25 * pour;
    path(
      c,
      "#58bffc",
      null,
      0,
      [8, -6],
      [20, -6],
      [17, 1, 23, end],
      [11, end],
      [14, 1, 8, -6],
    );
    line(c, "#c1fff9", 3, [11, -6], [15, -4, 15, end]);
    for (let k = 0; k < 3; k++) {
      const phase = t * 2.2 + k / 3;
      oval(c, "#8df3ff", 11 + k * 6, end + 3 * sin(phase * turn), 2.4 * pour);
    }
    for (const d of sides)
      oval(c, "#b08b94", d * 33, 7 + d * 3 * sin(turn * t), 3.7, 2.9);
  });
}

function steamer({ c, t, ink }) {
  const travel = ease(t, 0.03, 0.95),
    bob = sin(turn * t * 1.6);
  ink({ rotate: 0.025 * bob, x: 0.045 * (travel - 0.5) });
  pose(c, -11 + 20 * travel, 2 * bob, 0.035 * bob, () => {
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.7 + i / 3) % 1;
      oval(
        c,
        "#fff0cf",
        -13 - 28 * p,
        -13 - 12 * p + sin(turn * p),
        8 * sin(PI * p),
        5 * sin(PI * p),
      );
    }
    shape(c, "#d54845", [-18, 1], [-19, -15], [-8, -15], [-7, 1]);
    line(c, navy, 4, [-19, -14], [-8, -14]);
    shape(
      c,
      "#fff1cb",
      [-25, 9],
      [-25, -4],
      [1, -4],
      [1, -12],
      [19, -12],
      [21, 9],
    );
    line(c, "#ff7457", 3.6, [-2, -12], [22, -12]);
    for (let i = 0; i < 3; i++)
      line(c, "#254363", 3, [5 + 5 * i, -8], [5 + 5 * i, -5]);
    for (let i = 0; i < 3; i++) oval(c, "#2e7590", 3 + i * 7, 2, 2.4);
    shape(
      c,
      "#398bc2",
      [-36, 5],
      [16, 5],
      [38, 1],
      [31, 17, 23, 19],
      [-26, 19],
    );
    line(c, "#f3d585", 3, [-33, 7], [13, 7], [35, 4]);
    pose(c, -12, 10, turn * (0.65 * t + travel), () => {
      oval(c, "#9e3648", 0, 0, 13, 13, navy);
      for (let i = 0; i < 8; i++) {
        c.rotate(PI / 4);
        line(c, "#ff9160", 3, [0, 0], [0, 11]);
      }
      oval(c, "#ffca6b", 0, 0, 4);
    });
  });
  for (let i = 0; i < 4; i++) {
    const x = -42 + 24 * i;
    line(
      c,
      "#71deef",
      3,
      [x, 20],
      [x + 6, 16 + 2 * sin(i + turn * t * 2), x + 12, 20],
      [x + 16, 22, x + 20, 20],
    );
  }
  line(c, "#bff9ff", 2.6, [-32, 25], [-14, 25]);
}

function paddler({ c, t, ink }) {
  const cycle = turn * (t * 1.22 - 0.33);
  const lean = 0.21 * sin(cycle);
  const angle = 0.45 * cos(cycle);
  ink({ rotate: -0.15 * lean, y: 0.015 * cos(cycle) });
  oval(c, "#357fa7", 0, 19, 47, 4);
  pose(c, 2 * sin(cycle), 1.3 * cos(cycle * 2), 0, () => {
    pose(c, 0, 5, lean, () => {
      shape(
        c,
        "#ff7146",
        [-13, 4],
        [-10, -11],
        [-6, -15],
        [7, -15],
        [12, -10],
        [14, 5],
      );
      line(c, navy, 3, [-2, -9], [-2, 3]);
      line(c, "#ffda74", 4, [5, -8], [6, -1]);
      oval(c, "#feb57c", 1, -20, 8, 8, navy);
      oval(c, navy, 5, -20, 1.4);
      paint(
        c,
        "#40bcbc",
        [-8, -19],
        [-11, -33, 8, -33, 10, -23],
        [15, -22],
        [15, -20],
        [4, -22],
      );
    });
    shape(
      c,
      "#ffb442",
      [-46, 1],
      [-18, 6, 26, 6, 46, 0],
      [39, 16, 21, 18],
      [-20, 18],
      [-36, 16, -46, 1],
    );
    paint(
      c,
      "#f26a3c",
      [-38, 8],
      [-17, 13, 27, 11, 39, 7],
      [32, 17, 18, 17],
      [-21, 17],
    );
    pose(c, 0, 0, angle, () => {
      line(c, "#f7d7a0", 3, [-37, 0], [37, 0]);
      for (const d of sides) {
        shape(
          c,
          "#5ce2d2",
          [d * 25, 0],
          [d * 40, -10, d * 44, -3],
          [d * 45, 8, d * 25, 0],
        );
        oval(c, peach, d * 9, 0, 3.3, 4, navy, 1.3);
      }
    });
    const splash = Math.abs(cos(cycle)) ** 6;
    for (const d of sides) {
      if (d * cos(cycle) > 0) {
        line(
          c,
          "#91f7ff",
          3,
          [d * 39, 21],
          [d * (39 + 8 * splash), 20 - 6 * splash],
        );
        oval(
          c,
          "#a2f8ff",
          d * (40 + 10 * splash),
          19 - 11 * splash,
          splash * 2.6,
        );
      }
    }
  });
}

function frostBreath({ c, t, ink }) {
  const inhale = pulse(t, 0.22, 0.23);
  const blow = ease(t, 0.23, 0.49) - ease(t, 0.68, 0.93);
  ink({ scaleX: 1 + 0.047 * inhale - 0.04 * blow, y: -0.036 * inhale });
  pose(c, -23, -2 * inhale, 0.08 * inhale - 0.09 * blow, () => {
    oval(c, "#ffbc8c", 0, 2, 17, 16, navy);
    oval(c, "#ff936e", -15, 4, 5, 5, navy);
    oval(c, "#ff846b", 2, 7, 5, 2.8);
    oval(c, "#ffbc8c", 16, 0.8, 3);
    oval(c, navy, 8, 0.7, 2.55, 3.6 - 2.8 * inhale);
    if (inhale < 0.62) oval(c, milk, 8.7, -0.35, 1);
    oval(c, "#933852", 15, 7, 1.5 + 1.5 * blow, 1.5 + 1.8 * blow);
    shape(c, "#935fb2", [-17, -5], [-22, -27, 14, -27, 16, -8]);
    oval(c, "#ffe4bd", -8, -23, 5.5);
    const brim = [
      [-18, -4],
      [2, -11, 17, -8],
    ];
    line(c, navy, 10, ...brim);
    line(c, "#c593fb", 7, ...brim);
    const scarf = [
      [-16, 16],
      [-3, 24, 11, 16],
    ];
    line(c, navy, 13, ...scarf);
    line(c, "#f24d66", 10, ...scarf);
    line(c, "#ff957c", 3, [-16, 14], [-10, 18, -5, 18]);
  });
  for (let i = 0; i < 4; i++) {
    const p = ease(t, 0.21 + i * 0.085, 0.73 + i * 0.086);
    const size = sin(PI * p) * (11 - i);
    const x = -5 + p * 48,
      y = 7 - 20 * p * p + 3 * sin(i * 3);
    oval(c, "#95d8ec", x, y, size * 1.1, size);
    oval(c, "#ddffff", x - 1, y - (2 * size) / 10, size, size * 0.77);
  }
}

function feather({ c, t, ink, fran }) {
  const puff = ease(t, 0.06, 0.42) - ease(t, 0.64, 1);
  const x = 15 + 18 * ease(t, 0.13, 0.82);
  fran(
    -31 + 5 * puff,
    -1,
    0.97 + 0.05 * pulse(t, 0.16, 0.16),
    0.12 * puff,
    "surprise",
  );
  const flutter = sin(turn * t * 1.7);
  ink({ y: -0.055 * puff, rotate: 0.024 * flutter });
  pose(c, x, 6 - 18 * puff + 2 * flutter, 0.31 * flutter, () => {
    c.scale(0.78, 0.78);
    shape(
      c,
      "#8bdcec",
      [-23, 8],
      [-18, -6, -11, -11],
      [-10, -6],
      [-6, -12],
      [9, -17, 29, -13, 32, -11],
      [26, 1, 10, 5],
      [8, 1],
      [5, 7],
      [-6, 10, -23, 8],
    );
    paint(
      c,
      "#459fc8",
      [-21, 8],
      [9, 1, 31, -11],
      [24, 1, 10, 4],
      [8, 0],
      [4, 6],
      [-9, 9, -21, 8],
    );
    line(c, milk, 2.8, [-32, 12], [-15, 3, 6, 2, 23, -8]);
    line(c, "#d4fcf6", 2, [-6, 2], [-1, -6]);
    line(c, "#d4fcf6", 2, [3, 0], [10, -9]);
  });
  pose(c, -23 + 3 * puff, 4, 0, () => {
    c.globalAlpha *= puff;
    line(
      c,
      "#8bebed",
      3.2,
      [3, 1],
      [17, 6, 32, -8, 41, 1],
      [47, 9, 35, 12, 35, 6],
    );
    line(c, "#5db1cf", 2.6, [9, 8], [17, 14, 23, 8, 29, 9]);
  });
}

function maki({ c, t, ink }) {
  const pinch = ease(t, 0.08, 0.32);
  const lift = ease(t, 0.3, 0.56) - 0.31 * ease(t, 0.72, 0.91);
  ink({ y: -0.05 * lift, scaleX: 1 - 0.04 * pulse(t, 0.29, 0.13) });
  oval(c, "#408b9b", -3, 19, 44, 8);
  oval(c, "#a0ecdd", -3, 16, 44, 8);
  oval(c, "#509bab", -3, 16, 35, 5);
  function slice(x, y, a) {
    pose(c, x, y, a, () => {
      shape(
        c,
        "#24424a",
        [-15, -4],
        [-15, 7],
        [-15, 17, 15, 17, 15, 7],
        [15, -4],
      );
      line(c, "#56766d", 3, [-10, 2], [-10, 9]);
      oval(c, milk, 0, -4, 14, 10, "#1b313e", 3);
      oval(c, "#ee6044", 0, -4, 7, 5);
      oval(c, "#8abb4c", -5, -2, 3, 2);
      line(c, "#ffc87e", 2, [0, -7], [4, -4]);
    });
  }
  slice(-19, 3, -0.08);
  pose(c, 13 - 6 * lift, 3 - 13 * lift, -0.08 * lift, () => {
    const gap = 19 - 12 * pinch;
    line(c, "#763e32", 5, [gap, -3], [37, -14]);
    line(c, "#ebaa65", 3, [gap, -3], [37, -14]);
    slice(0, 0, 0);
    line(c, "#6e392e", 5, [-gap, 4], [39, -8]);
    line(c, "#ffce80", 3, [-gap, 4], [39, -8]);
  });
}

function keep({ c, t, ink }) {
  const open = ease(t, 0.02, 0.59);
  const dusk = ease(t, 0.15, 0.79);
  ink({ scaleX: 1 + 0.045 * open, y: -0.028 * open });
  oval(c, "#ff945e", 19 + 10 * dusk, 3 - 15 * dusk, 17);
  shape(c, "#7481a2", [-52, 23], [-45, 10], [45, 10], [52, 23]);
  for (let i = -3; i <= 3; i++)
    line(c, "#abbad3", 2, [12 * i, 15], [12 * i - 2, 20]);
  for (const d of sides)
    pose(c, 40 * d, 13, 0, () => {
      shape(c, milk, [-10, 0], [-10, -15], [10, -15], [10, 0]);
      shape(
        c,
        "#267585",
        [-14, -14],
        [0, -23],
        [14, -14],
        [10, -11],
        [-10, -11],
      );
      for (const dx of sides) line(c, navy, 3, [dx * 4, -7], [dx * 4, -3]);
      line(c, "#ffd787", 2.4, [0, -21], [0, -33]);
      paint(
        c,
        "#fb7060",
        [0, -33],
        [d * 15, -32 + 2 * sin(16 * t)],
        [d * 12, -27 + 2 * sin(16 * t)],
        [0, -26],
      );
    });
  let y = 13;
  for (let level = 0; level < 3; level++) {
    const half = 24 - level * 6;
    const rise = ease(t, 0.005 + level * 0.139, 0.28 + level * 0.166);
    if (rise < 0.005) break;
    const extension = ease(t, 0.025 + level * 0.158, 0.31 + level * 0.176);
    const light = ease(t, 0.34 + level * 0.118, 0.57 + level * 0.118);
    pose(c, 0, y, 0, () => {
      c.scale(0.76 + 0.24 * rise, rise);
      shape(c, milk, [-half, 0], [-half, -11], [half, -11], [half, 0]);
      for (let i = -1; i <= 1; i++) {
        const x = i * (half - 5);
        line(c, navy, 4, [x, -6], [x, -2]);
        if (light > 0) line(c, "#ffad25", 2.7, [x, -5], [x, -5 + 3 * light]);
      }
      const edge = half + 10 * extension;
      shape(
        c,
        "#218293",
        [-edge, -12],
        [-half, -10, -half + 5, -15],
        [-half + 5, -16],
        [half - 5, -16],
        [half - 5, -15],
        [half, -10, edge, -12],
        [half + 3, -8],
        [-half - 3, -8],
      );
      line(
        c,
        "#8de1ca",
        2,
        [-edge, -12],
        [-half, -8, 0, -10],
        [half, -8, edge, -12],
      );
      if (level === 2)
        for (const d of sides)
          line(c, "#ffc348", 3, [d * 6, -15], [d * 11, -13, d * 12, -18]);
    });
    y -= 12 * rise;
  }
  shape(c, "#3d3654", [-10, 23], [-10, 3, 10, 3, 10, 23]);
  for (const d of sides) line(c, "#d8854a", 3, [d * 8, 22], [d * 8, 13]);
  line(c, "#76d7dd", 4, [-54, 26], [54, 26]);
  const bridge = 12 * open;
  paint(c, "#bd7449", [-8, 22], [8, 22], [bridge, 30], [-bridge, 30]);
  line(c, "#ffb965", 2.5, [-bridge, 30], [bridge, 30]);
}

function washDay({ c, t, ink }) {
  const gust = ease(t, 0.09, 0.41) - ease(t, 0.49, 0.86);
  const swing = 0.36 * gust - 0.15 * pulse(t, 0.76, 0.16);
  const hem = 10 * gust + 2 * sin(3 * turn * t);
  ink({ rotate: 0.08 * swing, x: 0.036 * gust });
  line(c, "#f6d3a9", 2.8, [-50, -26], [0, -15, 50, -26]);
  pose(c, -7, -20, -swing, () => {
    line(c, "#ffa53d", 4, [-8, 0], [-8, 12]);
    line(c, "#ffa53d", 4, [8, 0], [8, 12]);
    shape(
      c,
      "#ffae34",
      [-13, 7],
      [0, 12, 13, 7],
      [10, 21],
      [15 + hem, 31, 23 + hem, 42],
      [10 + hem, 48, -12 + hem, 44, -24 + hem, 43],
      [-15, 33, -10, 21],
    );
    for (const d of sides) {
      line(c, "#ffce6c", 3, [d * 5, 11], [d * 5, 21], [d * 12 + hem, 42]);
      line(c, "#f68939", 2, [d * 9, 24], [d * 16 + hem, 41]);
    }
    line(
      c,
      milk,
      3,
      [-15 + hem * 0.55, 32],
      [hem * 0.7, 35, 16 + hem * 0.65, 32],
    );
    line(c, milk, 3, [-20 + hem, 39], [hem, 43, 19 + hem, 39]);
    line(c, "#de4d56", 4, [-10, 21], [10, 21]);
    shape(c, "#ff6c68", [0, 21], [-9, 15], [-9, 26], [0, 21], [9, 16], [9, 26]);
    oval(c, milk, 0, 21, 2.6);
  });
  for (const d of sides) {
    line(c, "#a66b46", 5, [-7 + d * 8, -24], [-7 + d * 8, -17]);
    line(c, "#ffc980", 3, [-7 + d * 8, -25], [-7 + d * 8, -19]);
  }
  pose(c, 0, 0, 0, () => {
    c.globalAlpha *= gust;
    line(
      c,
      "#9adddf",
      2.4,
      [-49, -3],
      [-31, -3],
      [-21, -3, -23, -12, -31, -10],
    );
    line(c, "#6cb9cd", 2.4, [-43, 4], [-31, 4]);
  });
}

export default {
  lightning: [stormPeak],
  hug: [kittens, koala, octohug],
  letter: [mailDrop, quill],
  island: [statues, skyGarden],
  boat: [steamer, paddler],
  breath: [frostBreath, feather],
  sushi: [maki],
  castle: [keep],
  dress: [washDay],
};

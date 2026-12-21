const { sin, cos, PI, abs } = Math;
const tau = PI * 2,
  cream = "#fff5d2",
  dark = "#2d2145",
  gold = "#ffcb55",
  ice = "#c3faff";
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const bump = (t, m, w) => ease(abs(t - m), w, 0);
function place(c, x, y, r, draw, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(sx, sy);
  draw();
  c.restore();
}
function trace(c, [x, y], ...segments) {
  c.beginPath();
  c.moveTo(x, y);
  for (const pts of segments) {
    if (pts.length === 2) c.lineTo(...pts);
    else if (pts.length === 4) c.quadraticCurveTo(...pts);
    else c.bezierCurveTo(...pts);
  }
}
function fill(c, color, ...segments) {
  trace(c, ...segments);
  c.fillStyle = color;
  c.fill();
}
function line(c, color, width, ...segments) {
  trace(c, ...segments);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function oval(c, color, x, y, rx, ry = rx, r = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, r = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function shine(c, x, y, s) {
  fill(
    c,
    cream,
    [x, y - s],
    [x + s * 0.19, y - s * 0.19],
    [x + s * 0.8, y],
    [x + s * 0.19, y + s * 0.19],
    [x, y + s],
    [x - s * 0.19, y + s * 0.19],
    [x - s * 0.8, y],
    [x - s * 0.19, y - s * 0.19],
  );
}
const sides = [-1, 1];

function tulips({ c, t, ink }) {
  const sway = sin(11 * t) * 0.09;
  ink({ rotate: 0.33 * sway, y: -0.034 * bump(t, 0.39, 0.28) });
  oval(c, "#59374a", 0, 26, 29, 3);
  for (const i of [-1, 1, 0]) {
    const growth = ease(t, 0.03 + 0.07 * (i + 1), 0.34 + 0.07 * (i + 1));
    place(c, 0, 9, 0.74 * i + sway, () => {
      const stem = 14 * growth;
      line(c, "#67d487", 4, [0, 0], [3, -stem / 2, 0, -stem]);
      fill(c, "#a8eb70", [0, 0], [14, -4, 14, -15], [2, -13, 0, 0]);
      place(
        c,
        0,
        -stem,
        0.12 * sin(13 * t + i),
        () => {
          fill(
            c,
            "#c83b60",
            [-11, -17],
            [0, -12],
            [0, -22],
            [11, -15],
            [13, 5, -13, 6, -11, -17],
          );
          fill(
            c,
            ["#ff8056", "#ff97bf", "#ffcd53"][i + 1],
            [-11, -20],
            [6, -13, 7, -2],
            [0, 5, -12, 1, -11, -20],
          );
          fill(
            c,
            ["#ffba6c", "#ffdbdd", "#fff397"][i + 1],
            [11, -19],
            [11, -4, 6, 2, -4, 0],
            [-4, -12, 11, -19],
          );
        },
        0.3 + 0.7 * growth,
      );
    });
  }
  fill(c, "#af483a", [-18, 10], [18, 10], [13, 26], [-13, 26]);
  fill(c, "#ff8753", [-16, 12], [11, 12], [7, 25], [-12, 25]);
  box(c, "#ffc27e", -20, 6, 40, 7);
  line(c, "#fff2ae", 2, [-16, 8], [-9, 8]);
  oval(c, cream, -4, 19, 3);
}

function lotus({ c, t, ink }) {
  const open = ease(t, 0.07, 0.56),
    roll = ease(t, 0.47, 0.74),
    ripple = ease(t, 0.74, 1);
  ink({ scaleX: 1 + 0.045 * open, y: 0.028 * sin(10 * t) });
  place(c, -6, 1.8 * sin(10 * t), 0.045 * cos(10 * t), () => {
    oval(c, "#237e97", 0, 20, 44, 7);
    oval(c, "#36c692", -2, 16, 39, 8);
    fill(c, "#165974", [1, 16], [-21, 24], [1, 25]);
    for (const i of [0, -1, 1, -2, 2, -3, 3]) {
      const length = 38 - 3 * abs(i);
      place(c, 0, 15, i * (0.1 + 0.35 * open), () => {
        fill(
          c,
          ["#ffebe9", "#ffbddb", "#ff79ac", "#d94d88"][abs(i)],
          [0, 1],
          [-13, -6, -10, -21, 0, -length],
          [10, -21, 13, -6, 0, 1],
        );
        line(c, "#ffffff88", 2, [0, -length + 5], [-4, -18, -3, -12]);
      });
    }
    oval(c, gold, 0, 8, 9, 6);
    for (const i of [-1, 0, 1]) oval(c, cream, 5 * i, 5 + 2 * abs(i), 1.6);
    fill(
      c,
      "#ff9abc",
      [-23, 1],
      [-9, 3, 0, 11],
      [9, 3, 23, 1],
      [16, 22, -16, 22, -23, 1],
    );
  });
  const dropX = -6 + 29 * sin(0.3 + 1.05 * open) + 21 * roll;
  const dropY =
    14 -
    29 * cos(0.3 + 1.05 * open) +
    (1 - roll) * 1.8 * sin(10 * t) +
    14 * roll * roll;
  const bead = (1 - ripple) * ease(t, 0.12, 0.37);
  oval(c, "#41b5cc", dropX, dropY, 4.7 * bead, (4.9 + 2.1 * roll) * bead);
  oval(c, "#b9ffff", dropX - 0.8, dropY - 1, 2.6 * bead);
  if (ripple > 0) {
    c.save();
    c.globalAlpha *= 1 - ripple;
    line(c, ice, 2, [43 - 18 * ripple, 21], [43, 28, 43 + 18 * ripple, 21]);
    c.restore();
  }
}

function grin({ c, t, ink }) {
  const laugh = ease(t, 0.02, 0.43) - 0.6 * ease(t, 0.72, 1),
    bounce = bump(t, 0.47, 0.19);
  ink({ scaleX: 1 + 0.07 * laugh, y: -0.05 * bounce });
  place(c, 0, 3 - 3 * bounce, 0.08 * sin(9 * t), () => {
    for (const s of sides)
      place(
        c,
        0,
        0,
        0,
        () => {
          fill(c, "#eb8838", [5, -11], [25, -29], [29, 0]);
          fill(c, "#ff9492", [12, -11], [22, -21], [24, -4]);
        },
        s,
        1,
      );
    oval(c, "#ffc255", 0, 1, 30, 22);
    for (const j of [-1, 0, 1])
      fill(
        c,
        "#da6732",
        [j * 6 - 2, -20],
        [j * 6 + 2, -20],
        [j * 6, -12 - 3 * abs(j)],
      );
    oval(c, cream, 0, 9, 23, 13);
    for (const s of sides)
      place(
        c,
        0,
        0,
        0,
        () => {
          oval(c, "#ff9269", 22, 1, 6, 4);
          line(c, dark, 3.3, [7, -4], [11, -6 - 8 * laugh, 16, -4]);
          for (const y of [3, 11])
            line(c, cream, 2.4, [26, y], [40, 2 * y - 4 - 7 * laugh]);
        },
        s,
        1,
      );
    fill(c, dark, [-4, -2], [4, -2], [0, 3]);
    const w = 11 + 10 * laugh;
    fill(
      c,
      dark,
      [-w, 6 - 5 * laugh],
      [0, 10, w, 6 - 5 * laugh],
      [14, 19 + 4 * laugh, -14, 19 + 4 * laugh, -w, 6 - 5 * laugh],
    );
    fill(
      c,
      "#fffefa",
      [-w + 4, 8 - 3 * laugh],
      [0, 11, w - 4, 8 - 3 * laugh],
      [8, 13 + 4 * laugh, -8, 13 + 4 * laugh, -w + 4, 8 - 3 * laugh],
    );
    shine(c, w + 2, 1, 7 * bump(t, 0.53, 0.19));
  });
}

function pancakes({ c, t, ink }) {
  const hop = bump(t, 0.35, 0.24),
    land = bump(t, 0.6, 0.12),
    giggle = sin(18 * t);
  ink({ scaleY: 1 - 0.065 * land, y: -0.045 * hop });
  oval(c, "#4c90b4", 0, 20, 43, 8);
  oval(c, ice, 0, 18, 43, 7);
  for (let i = 0; i < 3; i++) {
    const y = 11 - 10 * i - 4 * hop * i + 2 * land * i;
    place(c, 0, y, (i - 1) * 0.06 * giggle, () => {
      box(c, "#a44829", -30, -6, 60, 15, 7);
      box(c, "#f5a74d", -30, -7, 60, 13, 6);
      oval(c, "#ffda7d", 0, -5, 30, 5);
      if (i === 2) {
        oval(c, "#d87933", 0, -5, 24, 4);
        fill(
          c,
          "#b65a22",
          [13, -7],
          [25, -7],
          [25, 0, 23, 9 + 5 * t, 20, 8 + 5 * t],
          [16, 8, 22, 0, 13, -7],
        );
        box(c, "#fffbad", -9 + 6 * t, -13, 16, 7);
      }
    });
  }
  place(c, -3, 3 + giggle - 4 * hop, 0, () => {
    for (const s of sides) {
      line(c, dark, 2.8, [s * 8, -1], [s * 11, -6, s * 14, -1]);
      oval(c, "#f56560", s * 14, 4, 4, 2);
    }
    fill(
      c,
      dark,
      [-7, 0],
      [0, 3, 7, 0],
      [4, 12 + 3 * giggle, -4, 12 + 3 * giggle, -7, 0],
    );
    oval(c, "#ff7394", 0, 6 + giggle, 3, 1.5);
  });
}

function jester({ c, t, ink }) {
  const pop = ease(t, 0.12, 0.34) - ease(t, 0.76, 0.98),
    wag = sin(23 * t) * pop;
  const y = 10 - 20 * pop + 2 * wag;
  ink({ rotate: 0.047 * wag, scaleY: 1 + 0.065 * bump(t, 0.27, 0.12) });
  line(c, "#b4c4ed", 4, [0, 15], [-9, y + 20, 10, y + 17], [0, y + 12]);
  place(c, -21, 11, -2.4 * ease(t, 0.04, 0.22) * (1 - ease(t, 0.84, 1)), () => {
    box(c, "#9a61e7", 0, -6, 41, 7);
    box(c, "#d997ff", 0, -6, 41, 3);
  });
  place(
    c,
    6 * wag,
    y,
    0.17 * wag,
    () => {
      for (const s of sides) {
        oval(c, "#f85f42", s * 16, -2, 9, 10);
        oval(c, "#ff9362", s * 16, -8, 6);
      }
      oval(c, cream, 0, 0, 17, 16);
      for (const s of sides) {
        line(c, dark, 2.6, [s * 5, -4], [s * 8, -10, s * 11, -4]);
        oval(c, "#ff9999", s * 12, 3, 3);
      }
      fill(c, "#78294c", [-10, 4], [0, 8, 10, 4], [6, 16, -6, 16, -10, 4]);
      oval(c, "#ff6257", 0, 0, 5);
      oval(c, "#ffded2", -1.5, -1.5, 1.6);
    },
    0.08 + 0.92 * pop,
  );
  box(c, "#6844bf", -20, 10, 40, 17, 3);
  box(c, "#9563ef", -20, 10, 32, 15);
  line(c, gold, 4, [-19, 12], [19, 12]);
  shine(c, 0, 19, 7);
}

function pumpkin({ c, t, ink }) {
  const light = ease(t, 0.16, 0.4) * (1 - ease(t, 0.78, 0.94)),
    giggle = light * sin(28 * t);
  ink({ rotate: 0.035 * giggle, scaleX: 1 + 0.05 * light });
  place(c, 0, 3 + giggle, 0.05 * giggle, () => {
    line(c, "#76bb63", 7, [0, -12], [-4, -23, 7, -27]);
    for (const s of sides) {
      oval(c, "#cc4a27", s * 20, 0, 17, 20, s * 0.14);
      oval(c, "#ff812d", s * 13, 0, 14, 22);
    }
    oval(c, "#ff9d37", 0, 1, 13, 22);
    const grin = 1.5 * giggle;
    for (const color of ["#663243", "#fff790"]) {
      c.save();
      if (color === "#fff790") {
        c.globalAlpha *= light * (0.91 + 0.09 * cos(25 * t));
        c.scale(0.86, 0.81);
      }
      for (const s of sides) {
        fill(
          c,
          color,
          [s * 6, -3],
          [s * 13, -22 + grin, s * 23, -3],
          [s * 15, -8, s * 6, -3],
        );
        fill(
          c,
          color,
          [0, 6 - grin],
          [s * 25, -1],
          [s * 17, 13 + grin, s * 8, 14 + grin],
          [s * 8, 10],
          [s * 4, 10],
          [s * 4, 17 + grin],
          [0, 17 + grin],
        );
      }
      c.restore();
    }
    line(c, "#ffe195", 2, [-27, -10], [-24, -13, -21, -13]);
    for (const s of sides)
      shine(c, s * 46, -3 + s * 6, light * (5 + 2 * s * giggle));
  });
}

function wristwatch({ c, t, ink }) {
  const unroll = ease(t, 0.03, 0.34) - ease(t, 0.78, 0.99);
  const wind = ease(t, 0.11, 0.77),
    beat = sin(t * 17);
  ink({ rotate: 0.024 * beat * unroll });
  place(c, 0, 1, 0.13 * beat, () => {
    for (const s of sides)
      place(
        c,
        0,
        0,
        0,
        () => {
          const end = 24 + 29 * unroll;
          box(c, "#245771", 11, -14, end - 11, 30, 6);
          box(c, "#36bfbc", 11, -14, end - 11, 26, 6);
          line(c, "#85f7d2", 2.6, [18, -10], [end - 5, -10]);
          for (const u of [0.35, 0.68]) {
            const x = 22 + (end - 22) * u;
            oval(c, "#244a61", x, 0, 2.6 * unroll);
          }
          if (s > 0)
            line(
              c,
              gold,
              4,
              [end - 8, -12],
              [end, -12],
              [end, 11],
              [end - 8, 11],
            );
        },
        s,
        1,
      );
    const crownY = -22 - 2 * sin(18 * t);
    box(c, "#b56837", -7, crownY - 4, 14, 10, 2);
    for (let i = -1; i <= 1; i++)
      line(
        c,
        gold,
        2.2,
        [4 * i + sin(27 * t), crownY - 3],
        [4 * i + sin(27 * t), crownY + 2],
      );
    oval(c, "#c27546", 0, 1, 24);
    oval(c, gold, 0, -1, 23);
    oval(c, dark, 0, -1, 19);
    for (const s of sides)
      place(c, s * 7, 4, s * wind * 9, () => {
        for (let i = 0; i < 3; i++) {
          line(c, "#e5864c", 3.1, [-8, 0], [8, 0]);
          c.rotate(PI / 3);
        }
        oval(c, "#ffb753", 0, 0, 6);
        oval(c, "#724157", 0, 0, 3);
      });
    const sweep = tau * wind - 0.8;
    line(
      c,
      ice,
      3.2,
      [-7, -8],
      [0, -1],
      [14 * sin(sweep), -1 - 14 * cos(sweep)],
    );
    oval(c, cream, 0, -1, 3.2);
    line(c, cream, 2.5, [-18, -11], [-14, -18, -8, -20]);
    shine(c, 16, -16, 7 * bump(t, 0.62, 0.16));
  });
}

function cuckoo({ c, t, ink }) {
  const chime = bump(t, 0.4, 0.21) + bump(t, 0.71, 0.14),
    swing = sin(13 * t);
  ink({ x: 0.045 * swing, y: -0.042 * chime });
  place(c, 0, 6, 0.63 * swing, () => {
    line(c, "#ffce62", 3, [0, 0], [0, 17]);
    oval(c, "#ed942c", 0, 17, 6);
    oval(c, gold, -2, 15, 3);
  });
  box(c, "#a54b31", -22, -10, 44, 22);
  fill(c, "#df773c", [-20, 9], [-20, -9], [0, -23], [20, -9], [20, 9]);
  line(c, "#793e47", 8, [-30, -6], [0, -24], [30, -6]);
  line(c, "#ffcb78", 5, [-30, -8], [0, -26], [30, -8]);
  box(c, "#4d2d42", -11, -14, 22, 23, 10);
  for (const s of sides) {
    box(c, "#814231", s * 16 - 3, -3, 6, 9);
    oval(c, cream, s * 16, -1, 1.7);
  }
  place(
    c,
    0,
    -1 - 4 * chime,
    -0.12 * swing,
    () => {
      oval(c, "#81ebee", 0, 1, 13, 11);
      fill(c, "#67d5dd", [-4, -9], [-9, -17], [0, -12], [4, -16], [4, -7]);
      for (const s of sides) {
        oval(c, dark, s * 5, 0, 2.3, 3);
        if (chime > 0.05)
          line(c, gold, 3, [s * 25, 0], [s * (25 + 10 * chime), -6 * chime]);
      }
      fill(c, "#ff9e31", [-6, 3], [0, 1], [6, 3], [0, 6 + 5 * chime]);
    },
    0.08 + 0.92 * (ease(t, 0.13, 0.36) - ease(t, 0.78, 0.94)),
  );
  line(c, "#fbb66e", 4, [-24, 10], [24, 10]);
}

function alarm({ c, t, ink }) {
  const ring = bump(t, 0.41, 0.19) + bump(t, 0.72, 0.17);
  const kick = sin(t * 56) * ring,
    tick = ease(t, 0.04, 0.34);
  ink({ x: 0.025 * kick, y: -0.035 * ring });
  oval(c, "#584063", 0, 26, 25 - 4 * ring, 3);
  place(c, 2 * kick, 4 - 2 * ring, 0.09 * kick, () => {
    line(c, "#86cdd4", 3, [0, -13], [8 * kick, -23]);
    box(c, gold, 8 * kick - 4, -26, 8, 6);
    for (const s of sides) {
      line(c, gold, 5, [s * 10, 14], [s * 15, 21]);
      line(c, "#85b1da", 4, [s * 10, -10], [s * 17, -18]);
      place(
        c,
        17 * s,
        -17 - 2 * Math.max(0, s * kick),
        s * 0.67 + 0.18 * kick,
        () => {
          fill(c, "#ff5e65", [-12, 1], [-11, -12, 11, -12, 12, 1]);
          line(c, "#ffb783", 2, [-5, -5], [-2, -8, 3, -6]);
          line(c, "#a84060", 3, [-11, 1], [11, 1]);
        },
      );
    }
    oval(c, "#943e5d", 0, 1, 21);
    oval(c, "#ff6664", 0, -1, 21);
    oval(c, dark, 0, -1, 17.3);
    oval(c, cream, 0, -1, 15.5);
    for (const s of sides) {
      oval(c, "#ad7853", 12 * s, -1, 1.4);
      oval(c, "#ad7853", 0, -1 + 12 * s, 1.4);
    }
    const a = 2.8 * (tick - 1);
    line(c, dark, 3.6, [-7, 3], [0, -1], [11 * sin(a), -1 - 11 * cos(a)]);
    oval(c, "#ff6853", 0, -1, 3.3);
  });
  if (ring > 0.02)
    for (const s of sides) {
      for (const j of [-1, 1])
        line(
          c,
          gold,
          2.7,
          [s * 31, -11 + j * 4],
          [s * (31 + 10 * ring), -11 + j * (4 + 5 * ring)],
        );
    }
}

function sundial({ c, t, ink }) {
  const phase = PI * ease(t, 0, 1),
    x = -43 * cos(phase),
    y = -17 * sin(phase);
  ink({ rotate: -0.04 * cos(phase), scaleY: 1 + 0.035 * sin(phase) });
  place(c, x, y, t * 3, () => {
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      line(c, gold, 2.6, [0, 10], [0, 12]);
    }
    oval(c, "#ff9333", 0, 0, 8);
    oval(c, "#fff58a", -1, -1, 6);
  });
  oval(c, "#5f5e90", 0, 16, 40, 12);
  oval(c, "#a2b6d3", 0, 12, 40, 12);
  oval(c, "#ffebad", 0, 11, 36, 10);
  for (let j = 0; j < 13; j++) {
    const a = (PI * j) / 12;
    line(
      c,
      "#99502d",
      2.5,
      [34 * cos(a), 11 + 9 * sin(a)],
      [28 * cos(a), 11 + 6 * sin(a)],
    );
  }
  fill(c, "#847193", [-9, 10], [8, 10], [(-31 * x) / 43, 11 + 7 * sin(phase)]);
  fill(c, "#ac603c", [-11, 11], [-7, -8], [13, 11]);
  fill(c, gold, [-7, -8], [13, 11], [3, 11]);
}

function gondola({ c, t, ink }) {
  const x = 73 * (ease(t, 0, 1) - 0.5),
    swing = 0.13 * sin(13 * t);
  ink({ rotate: swing * 0.28, y: -x * 0.0013 });
  fill(c, "#525189", [-55, 21], [-32, -11], [-4, 14], [26, -15], [55, 21]);
  fill(c, "#b7cded", [-32, -11], [-17, 3], [-30, 0], [-39, 4]);
  fill(c, "#8596d6", [26, -15], [55, 21], [11, 21]);
  fill(c, ice, [26, -15], [38, 0], [25, -5], [19, 0], [13, -4]);
  line(c, "#d4e3ee", 2, [-58, -8], [58, -25]);
  place(c, x, -16.5 - 0.14655 * x, swing, () => {
    line(c, "#9eacbc", 3, [0, 1], [0, 10]);
    box(c, "#414461", -7, -2, 14, 5);
    box(c, "#cd3644", -18, 7, 36, 29, 8);
    box(c, "#ff6154", -18, 7, 36, 25, 8);
    for (const s of sides) {
      box(c, "#274a6e", s * 8 - 6, 11, 12, 12, 3);
      line(c, "#80ecff", 2.5, [s * 8 - 3, 18], [s * 8, 14]);
    }
    line(c, cream, 3, [-17, 26], [17, 26]);
    oval(c, gold, 0, 31, 2.5);
  });
}

function summit({ c, t, ink }) {
  const rise = ease(t, 0.24, 0.48),
    ripple = sin(20 * t),
    slam = bump(t, 0.48, 0.09);
  ink({ y: -0.05 * rise + 0.055 * slam, scaleY: 1 - 0.05 * slam });
  fill(
    c,
    "#a86365",
    [-49, 24],
    [-29, 0],
    [-19, 5],
    [-7, -7],
    [8, 6],
    [18, 3],
    [46, 24],
  );
  fill(c, "#633d66", [-7, -7], [8, 6], [18, 3], [46, 24], [-1, 24], [-12, 16]);
  fill(c, "#ffc084", [-49, 24], [-29, 0], [-21, 7], [-31, 10], [-25, 11]);
  fill(c, "#ffe1a2", [-31, 24], [-7, -7], [-10, 13], [-15, 9]);
  line(c, "#c18574", 3, [14, 11], [25, 19]);
  const climb = ease(t, 0.04, 0.43),
    step = sin(climb * PI * 4);
  place(
    c,
    -28 + 14 * climb,
    8 - 18 * climb - 1.1 * abs(step),
    0.21 * (1 - climb),
    () => {
      line(c, dark, 3.7, [-4, 3], [-7, 9 - 3 * step]);
      line(c, dark, 3.7, [2, 3], [3, 7 + 2 * step]);
      box(c, "#2b6490", -9, -6, 9, 12, 3);
      box(c, "#43daba", -5, -7, 10, 13, 4);
      line(c, "#57dfbe", 3.8, [2, -3], [6, -4 - 4 * rise]);
      oval(c, gold, 6, -4 - 4 * rise, 2.5);
      oval(c, dark, 0, -9, 7);
      oval(c, "#ffd290", 1, -9, 5);
      fill(c, "#f55949", [-7, -10], [-8, -19, 6, -20, 7, -10]);
      line(c, gold, 2.5, [-7, -10], [7, -10]);
      oval(c, dark, 4, -8, 1.3);
    },
  );
  line(c, "#d6efec", 3, [-7, -4], [-7, -4 - 23 * rise]);
  place(
    c,
    -7,
    -3 - 23 * rise,
    0,
    () => {
      const width = 24 + 6 * ripple;
      fill(
        c,
        "#ff425b",
        [0, 0],
        [11, -5 * ripple, 16, 4, width, 1],
        [width - 6, 8],
        [width, 14],
        [14, 17, 11, 13 - 4 * ripple, 0, 14],
      );
      oval(c, "#ffb594", 8, 7 - ripple, 3);
      oval(c, gold, 0, -1, 2.5);
    },
    rise,
  );
  for (const s of sides) {
    const flight = ease(t, 0.32, 0.78);
    const x = s * (48 - 9 * flight),
      y = -8 - 11 * flight + 3 * s;
    line(
      c,
      ice,
      2,
      [x - 6, y - 4 * sin(t * 30)],
      [x, y],
      [x + 5, y - 4 * sin(t * 30)],
    );
  }
}

function roadster({ c, t, ink }) {
  const sweep = sin(14 * t),
    bounce = sin(23 * t);
  const zoom = 0.58 + 0.42 * ease(t, 0.05, 0.47) - 0.12 * ease(t, 0.82, 1);
  ink({ y: 0.027 * bounce, scaleX: 1 + 0.07 * (zoom - 0.6) });
  oval(c, "#3a344c", 0, 25, 40 * zoom, 4);
  place(
    c,
    4 * sweep,
    1 + bounce,
    0.04 * bounce,
    () => {
      for (const s of sides) {
        box(c, "#40324e", s * 24 - 6, 10, 12, 16, 4);
        box(c, "#1d9ba9", s * 34 - 5, -6, 10, 8, 3);
      }
      box(c, "#a7474e", -19, -13, 20, 18, 6);
      fill(
        c,
        "#ff695e",
        [8, -11],
        [-17, -8, -20, -23 + 4 * sweep, -37, -16 + 3 * bounce],
        [-34, -9 + 3 * bounce],
        [-16, -17 + 4 * sweep, -14, 2, 8, -4],
      );
      place(c, 10, -14 + bounce, 0.1 * sweep, () => {
        for (const s of sides) oval(c, "#cb8658", 7 * s, -7, 4);
        oval(c, "#ffc179", 0, 0, 11);
        for (const s of sides) oval(c, dark, 4.7 * s, -1, 1.8, 2.4);
        oval(c, cream, 0, 4, 5, 3.5);
        oval(c, dark, 0, 2, 2.5, 1.8);
      });
      fill(c, "#72eaff77", [-27, 2], [-26, -8], [26, -8], [27, 2]);
      line(c, "#b2f7fc", 2.3, [-27, 2], [-26, -8], [26, -8], [27, 2]);
      line(c, ice, 2.8, [-22, -2], [-18, -6]);
      box(c, "#167c9e", -35, -1, 70, 23, 7);
      box(c, "#29cebd", -35, -2, 70, 18, 7);
      box(c, "#573c43", -13, 7, 26, 9, 4);
      line(c, "#cb8658", 2, [-8, 10], [8, 10]);
      for (const s of sides) {
        const flash = bump(t, s < 0 ? 0.38 : 0.6, 0.14);
        oval(c, "#fffa9b", s * 24, 7, 7 + 2 * flash);
        oval(c, "#ffffff", s * 24, 7, 4 + 2 * flash);
        shine(c, s * 24, 7, 13 * flash);
        line(
          c,
          cream,
          2.8,
          [s * 39, 7],
          [s * (39 + 12 * flash), 7 - 6 * flash],
        );
      }
      box(c, "#c5cee1", -31, 18, 62, 4);
    },
    zoom,
  );
}

function grandPrix({ c, t, ink }) {
  const speed = ease(t, 0, 1),
    drift = sin(tau * t);
  ink({ x: 0.04 * drift, rotate: -0.028 * drift });
  const flag = 47 - 94 * speed;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 8; j++)
      box(
        c,
        (i + j) % 2 ? "#eff6eb" : "#46526a",
        flag + i * 7,
        -28 + j * 7,
        7,
        7,
        0,
      );
  place(c, 32 * speed - 16, 3 * drift, -0.14 * drift, () => {
    for (const s of sides) {
      line(c, "#a99eb5", 3, [-18, 0], [-22, 13 * s], [19, s * 12], [15, 0]);
      box(c, "#343449", -29, 14 * s - 6, 15, 12, 3);
      box(c, "#343449", 14, 14 * s - 5, 13, 10, 3);
      line(c, "#9d9eb6", 2, [-24, 14 * s - 4], [-24, 14 * s + 4]);
      line(c, "#9d9eb6", 2, [20, 14 * s - 3], [20, 14 * s + 3]);
    }
    box(c, "#fa4664", -34, -19, 8, 38, 2);
    box(c, "#e23352", 28, -16, 7, 32, 2);
    fill(
      c,
      "#ff6747",
      [-28, 0],
      [-2, -24, 8, -7, 34, -4],
      [34, 4],
      [8, 7, -2, 24, -28, 0],
    );
    line(c, cream, 3, [-27, 0], [30, 0]);
    oval(c, dark, -1, 0, 10, 8);
    oval(c, gold, -4, 0, 6);
    line(c, "#31658f", 3, [-2, -4], [1, 0, -2, 4]);
    for (const s of sides) {
      const slide = (t * 6 + (s + 1) * 0.25) % 1;
      c.save();
      c.globalAlpha *= sin(slide * PI);
      line(c, "#ffce88", 3, [-33 - 8 * slide, 9 * s], [-39 - 8 * slide, 9 * s]);
      c.restore();
    }
  });
}

function owl({ c, t, ink }) {
  const glance = sin(t * 8 - 2);
  const blink = 1 - 0.96 * bump(t, 0.26, 0.053) - 0.94 * bump(t, 0.7, 0.05);
  ink({ x: 0.043 * glance, scaleY: 1 - 0.05 * (1 - blink) });
  place(c, 0, 2, -0.1 * glance, () => {
    oval(c, "#8150ac", 0, 2, 36, 23);
    for (const s of sides)
      place(
        c,
        0,
        0,
        0,
        () => {
          fill(c, "#8150ac", [5, -12], [33, -26], [29, -2]);
          fill(c, "#ba88d8", [13, -13], [28, -20], [26, -7]);
          oval(c, cream, 16, 1, 17, 18);
          place(
            c,
            16,
            1,
            0,
            () => {
              oval(c, gold, 0, 0, 14, 15);
              oval(c, dark, 4 * s * glance, -3, 9, 10);
              oval(c, "#fff", 4 * s * glance - 3 * s, -7, 3);
              oval(c, ice, 4 * s * glance + 3 * s, 1, 1.5);
            },
            1,
            blink,
          );
          if (blink < 0.4) line(c, dark, 3, [4, 1], [16, 9, 28, 1]);
        },
        s,
        1,
      );
    fill(c, "#fda137", [-6, 8], [0, 5], [6, 8], [0, 17]);
  });
  for (const s of sides)
    shine(c, s * 45, -8 + sin(7 * t + s) * 5, 7 * bump(t, 0.46 + s * 0.1, 0.3));
}

function curtains({ c, t, ink }) {
  const peek = ease(t, 0.04, 0.32) - ease(t, 0.72, 0.95),
    glance = ease(t, 0.25, 0.54) - 0.5;
  const blink = 1 - 0.94 * bump(t, 0.59, 0.055),
    gap = 4 + 31 * peek;
  ink({ x: 0.045 * glance, scaleY: 0.93 + 0.07 * blink });
  box(c, "#38244c", -40, -22, 80, 44, 4);
  for (const s of sides)
    place(
      c,
      0,
      0,
      0,
      () => {
        oval(c, "#ffed86", 14, 0, 11, 13 * blink);
        oval(c, "#392341", 14 + 9 * s * glance, 0, 4, 11 * blink);
        oval(c, "#fff", 12 + 9 * s * glance, -5 * blink, 2.5 * blink);
        fill(
          c,
          "#a32651",
          [0, -23],
          [48, -23],
          [48, 23],
          [gap * 0.7, 23],
          [gap, 10, gap, 3],
          [gap * 0.9, 1, 3, -11, 0, -23],
        );
        fill(
          c,
          "#f74a68",
          [8, -23],
          [24, -23],
          [24, -11, gap + 4, 3],
          [gap, 3],
          [11, -13, 8, -23],
        );
        fill(c, "#f7616f", [39, -23], [49, -23], [46, 1, gap + 6, 3]);
        fill(c, "#ff5861", [gap, 5], [gap + 4, 5], [44, 22], [gap * 0.7, 23]);
        line(c, gold, 4, [gap, 4], [45, 6]);
        line(c, "#ffd884", 3, [gap + 1, 6], [gap - 2, 13 + 2 * sin(17 * t)]);
      },
      s,
      1,
    );
  line(c, gold, 4, [-51, -24], [51, -24]);
  for (const s of sides) oval(c, "#ffe1a0", s * 52, -24, 4);
}

function chameleon({ c, t, ink }) {
  const fly = sin(12 * t),
    catchFly = bump(t, 0.61, 0.13),
    vanish = ease(t, 0.6, 0.653);
  const x = 42 + 9 * fly,
    y = -10 - 8 * cos(12 * t);
  ink({ x: 0.065 * catchFly, rotate: 0.018 * fly });
  place(
    c,
    x,
    y,
    fly * 0.5,
    () => {
      for (const s of sides)
        oval(c, ice, s * 4, -5, 3, 6, s * (0.48 + 0.22 * sin(54 * t)));
      oval(c, "#583756", 0, 0, 5, 6);
      line(c, gold, 2.5, [-4, 0], [4, 0]);
    },
    1 - vanish,
  );
  line(c, "#6ec6ad", 5, [-47, 23], [12, 21]);
  line(
    c,
    "#65b451",
    5,
    [-20, 14],
    [-48, -28, -65, 17, -42, 15],
    [-32, 14, -36, 0, -45, 5],
    [-48, 7, -46, 10, -43, 10],
  );
  fill(c, "#83d762", [-36, 20], [-34, 4, -20, -7, -5, -4], [6, 21]);
  for (let i = 0; i < 3; i++)
    line(c, "#279576", 3, [-29 + i * 6, 10 - i * 3], [-26 + i * 6, 16 - i * 3]);
  oval(c, "#c3f56e", -4, 3, 25, 17);
  line(c, "#344766", 2.7, [-5, 8], [3, 14, 17, 7]);
  if (catchFly > 0)
    line(
      c,
      "#ff7a94",
      4,
      [14, 9],
      [14 + (x - 14) * catchFly, 9 + (y - 9) * catchFly],
    );
  for (const s of sides) {
    const target = Math.atan2(y + 8, x + 6 - 12 * s);
    const a =
      (target + 0.22 * sin(t * 14 + s * 0.85)) * (1 - vanish) +
      (-1.1 + 0.65 * s * sin(20 * t)) * vanish;
    place(c, -6 + 12 * s, -8 + 2 * sin(a), 0, () => {
      oval(c, "#459b71", 0, 0, 14);
      oval(c, "#ddff7f", 0, -1, 12);
      oval(c, cream, 1, -1, 9);
      oval(c, "#263452", 4 * cos(a), -1 + 5 * sin(a), 5.7);
      oval(c, "#fff", 2 * cos(a), -3 + 5 * sin(a), 1.8);
    });
  }
}

function cyclops({ c, t, ink }) {
  const tilt = sin(13 * t),
    hover = sin(9 * t),
    scan = sin(8 * t);
  const beam = bump(t, 0.58, 0.32);
  ink({ rotate: 0.037 * tilt, y: -0.035 * hover });
  oval(c, "#5e427e", 0, 26, 22 - 4 * hover, 2);
  place(c, 8 * scan, -3 + 3 * hover, 0.09 * tilt, () => {
    for (const s of sides) {
      line(c, "#b781dd", 3, [s * 17, -10], [s * (28 + 3 * tilt), -19]);
      oval(c, gold, s * (28 + 3 * tilt), -19, 4);
      line(
        c,
        "#e483cf",
        5,
        [s * 11, 12],
        [s * (15 + 4 * hover), 21],
        [s * (23 + 3 * hover), 19 - 4 * tilt],
      );
      oval(c, "#8952b1", s * 24, 1, 10, 8);
    }
    box(c, "#ac63cd", -26, -17, 52, 36, 15);
    box(c, "#e397ee", -26, -17, 52, 28, 13);
    oval(c, "#543676", 0, -1, 19, 17);
    oval(c, cream, 0, -1, 16, 15);
    oval(c, "#49d5c8", 7 * scan, -1, 9 + 3 * beam);
    oval(c, "#352050", 7 * scan, -1, 5 + 4 * beam);
    oval(c, "#fff", 7 * scan - 3, -5, 3.5);
    shine(c, 7 * scan + 4, 2, 7 * beam);
  });
}

function passage({ c, t, ink }) {
  const advance = ease(t, 0, 1),
    sway = 1.6 * sin(15 * t);
  ink({ scale: 1 + 0.035 * advance, y: 0.018 * sin(22 * t) });
  fill(
    c,
    "#205958",
    [-54, 20],
    [-46, -11],
    [-38, -4],
    [-29, -15],
    [0, 2],
    [42, -13],
    [51, 0],
    [56, 20],
  );
  oval(c, "#ffda85", 0, 4, 12);
  fill(c, "#aea1ad", [0, 4], [42, 26], [-42, 26]);
  fill(c, "#ffdab1", [0, 4], [21, 26], [-23, 26]);
  for (let i = 0; i < 6; i++) {
    const d = ((i + advance) / 6) ** 2;
    line(
      c,
      "#7c5664",
      0.5 + 1.5 * d,
      [-40 * d, 4 + 22 * d],
      [40 * d, 4 + 22 * d],
    );
  }
  for (let i = 0; i < 4; i++) {
    const depth = (i + advance) / 4;
    const scale = 0.11 + 0.9 * depth * depth;
    place(
      c,
      sway * depth,
      4,
      0,
      () => {
        for (const s of sides)
          place(
            c,
            0,
            0,
            0,
            () => {
              line(c, "#bc3324", 11, [29, -22], [36, 17]);
              line(c, "#ff5f30", 7, [27, -22], [34, 17]);
              line(c, "#fda857", 2, [25, -21], [31, 13]);
              box(c, "#493647", 29, 10, 14, 11);
              box(c, "#df963e", 29, 10, 14, 3);
            },
            s,
            1,
          );
        line(c, "#ff6734", 5, [-41, -14], [41, -14]);
        line(c, "#c43728", 8, [-48, -26], [0, -19, 48, -26]);
        line(c, "#ff8656", 4, [-48, -28], [0, -21, 48, -28]);
        line(c, "#453949", 4, [-49, -31], [0, -23, 49, -31]);
        box(c, "#92313a", -4, -23, 8, 11);
        box(c, gold, -2, -21, 4, 6);
      },
      scale,
    );
  }
}

function hatchling({ c, t, ink }) {
  const hatch = ease(t, 0.16, 0.43),
    flap = sin(27 * t) * hatch,
    crack = bump(t, 0.18, 0.13);
  ink({ y: -0.05 * hatch, rotate: 0.038 * crack * sin(55 * t) });
  place(c, 0, 2, 0.13 * crack * sin(55 * t), () => {
    oval(c, "#8856aa", 0, 0, 22, 24);
    for (const s of sides)
      place(
        c,
        s * 10,
        5,
        s * (0.28 * flap - 0.11),
        () => {
          fill(
            c,
            "#e680c9",
            [0, 8],
            [9, -14, 27, -23, 36, -20],
            [29, -11, 36, 3],
            [19, -4, 17, 7],
            [8, 1, 0, 8],
          );
          line(c, "#8c3e88", 2.5, [1, 6], [15, -12, 31, -18]);
          line(c, "#8c3e88", 2, [21, -12], [18, 3]);
        },
        s * hatch,
        hatch,
      );
    place(
      c,
      0,
      7 - 15 * hatch,
      0.12 * sin(12 * t),
      () => {
        for (const s of sides) {
          fill(c, gold, [s * 6, -7], [s * 18, -21], [s * 14, 0]);
          fill(
            c,
            "#349b95",
            [s * 12, -5],
            [s * 24, -9],
            [s * 17, 2],
            [s * 9, 2],
          );
        }
        oval(c, "#69dbac", 0, 1, 18, 15);
        for (const s of sides) {
          oval(c, dark, s * 8, -2, 3, 4);
          oval(c, cream, s * 8 - 1, -3, 1.3);
        }
        oval(c, "#c7f996", 0, 7, 12, 6);
        for (const s of sides) oval(c, "#34706e", s * 4, 6, 1.8);
      },
      hatch,
    );
    fill(
      c,
      "#eee5ff",
      [-22, 2],
      [-13, 9],
      [-5, 3],
      [3, 10],
      [12, 3],
      [22, 7],
      [17, 32, -20, 32, -22, 2],
    );
    oval(c, "#c09cee", -9, 15, 4);
    oval(c, "#c09cee", 7, 18, 3);
    place(
      c,
      29 * hatch,
      -9 * hatch,
      1.43 * hatch,
      () => {
        fill(
          c,
          "#fdf5ff",
          [-22, 2],
          [-21, -32, 19, -33, 22, 7],
          [12, 3],
          [3, 10],
          [-5, 3],
          [-13, 9],
        );
        oval(c, "#bd8ade", 5, -10, 5);
      },
      1 - hatch,
    );
  });
}

function baseball({ c, t, ink }) {
  const impact = bump(t, 0.29, 0.075) + 0.65 * bump(t, 0.69, 0.07);
  const x = 6 + 44 * t,
    u = (t - 0.29) / 0.4;
  const y =
    u < 0
      ? 1 - 18 * (u / 0.725) ** 2
      : u <= 1
        ? 1 - 72 * u * (1 - u)
        : 1 - 11 * sin((u - 1) * PI);
  ink({ rotate: 0.036 * impact, scaleY: 1 - 0.065 * impact });
  place(c, -11, 9 + 3 * impact, 0.12 * impact - 0.05, () => {
    fill(
      c,
      "#872547",
      [-32, 8],
      [-32, -23, -19, -30, -5, -30],
      [11, -30, 20, -15, 20, 8],
    );
    fill(
      c,
      "#db3557",
      [-33, 5],
      [-33, -18, -21, -30, -5, -30],
      [9, -30, 18, -16, 20, 5],
    );
    fill(
      c,
      "#fb6657",
      [-9, 4],
      [-10, -15, -8, -24, -5, -30],
      [11, -29, 20, -13, 20, 5],
    );
    line(c, "#ff9972", 2, [-29, -7], [-26, -22, -15, -24]);
    oval(c, gold, -5, -30, 5, 3);
    oval(c, cream, 4, -10, 8, 9);
    fill(
      c,
      "#3374ba",
      [1, -16],
      [9, -16],
      [5, -11],
      [9, -11],
      [0, -3],
      [3, -9],
      [-1, -9],
    );
    fill(
      c,
      "#2f4b86",
      [-32, 3],
      [19, 2],
      [39, 2, 54, 4, 57, 9],
      [45, 16, 19, 12, -1, 10],
      [-32, 9],
    );
    fill(c, "#367cc3", [-9, 4], [23, 1, 55, 2, 57, 8], [30, 5, 14, 9, -9, 4]);
    line(c, "#80dced", 2, [-30, 4], [14, 2, 45, 3, 55, 7]);
  });
  place(
    c,
    x,
    y + 5 * impact,
    9 * t,
    () => {
      oval(c, "#ffdeb9", 0, 0, 10);
      oval(c, "#fffdeb", -1, -1, 9);
      for (const s of sides)
        line(c, "#ea6352", 1.9, [s * 5, -7], [s * 1, 0, s * 5, 7]);
    },
    1 + 0.13 * impact,
    1 - 0.16 * impact,
  );
  if (impact > 0)
    for (const s of sides) {
      line(
        c,
        gold,
        2.5 * impact,
        [x + s * 12, 5],
        [x + s * (12 + 8 * impact), 5 - 9 * impact],
      );
    }
}

export default {
  bloom: [tulips, lotus],
  smile: [grin, pancakes, jester, pumpkin],
  clock: [wristwatch, cuckoo, alarm, sundial],
  mountain: [gondola, summit],
  car: [roadster, grandPrix],
  eyes: [owl, curtains, chameleon, cyclops],
  torii: [passage],
  dragon: [hatchling],
  hat: [baseball],
};

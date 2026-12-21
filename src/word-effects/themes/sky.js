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

const violet = "#8875d1",
  pink = "#ff91bc",
  orange = "#ff8548",
  slate = "#545786";
const blue = "#58bcf5",
  jade = "#47985f",
  lime = "#bce95f",
  dark = "#191931";
const wave = (t, speed = 1) => sin(turn * t * speed);
function rays(c, x, y, n, r, width, color, angle = 0) {
  pose(c, x, y, angle, () => {
    for (let i = 0; i < n; i++) {
      c.rotate(turn / n);
      line(c, color, width, [0, r * 0.7], [0, r]);
    }
  });
}
function gull(c, x, y, s, t) {
  const f = wave(t, 3) * 4;
  line(
    c,
    "#9fb5df",
    s * 1.55,
    [x - 5 * s, y - s * f],
    [x - 2 * s, y - s * f, x, y],
    [x + 2 * s, y - s * f, x + 5 * s, y - s * f],
  );
}

function afterglow({ c, t }) {
  const d = ease(t, 0.05, 0.94);
  pose(c, 0, 0, 0, () => {
    c.beginPath();
    c.rect(-50, -30, 100, 36);
    c.clip();
    oval(c, orange, 0, -4 + 29 * d, 24);
    c.clip();
    for (let i = 0; i < 6; i++)
      box(c, i < 3 ? gold : red, -25, -24 + 6 * i + 17 * d, 50, 4, 2);
  });
  line(c, "#ba5682", 5, [-45, 8], [45, 8]);
  for (let i = 0; i < 4; i++) {
    const x = wave(t + i * 0.16) * 6,
      w = 22 - i * 4;
    line(
      c,
      [orange, gold, pink, berry][i],
      3.4,
      [x - w, 12 + i * 5],
      [x + w, 12 + i * 5],
    );
  }
  gull(c, 40 - 64 * t, -16, 1.5, t);
}

function saguaros({ c, t }) {
  c.save();
  c.beginPath();
  c.rect(-40, -29, 80, 44);
  c.clip();
  oval(c, red, 13, -8 + 18 * ease(t, 0, 0.9), 19);
  oval(c, "#ffb251", 13, -10 + 19 * t, 16);
  c.restore();
  paint(c, "#ca5773", [-50, 16], [12, -8, 49, 14], [20, 23, -50, 16]);
  paint(
    c,
    "#6a4071",
    [-50, 16],
    [-8, 9, 13, 18, 52, 10],
    [36, 27, -26, 26, -50, 16],
  );
  for (const [x, y, s] of [
    [-21, 18, 1],
    [31, 18, 0.59],
  ])
    pose(c, x, y, wave(t) * 0.045, () => {
      c.scale(s, s);
      line(c, navy, 10, [0, 0], [0, -40]);
      mirror(c, (k) =>
        line(
          c,
          navy,
          7,
          [0, -12 + k * 4],
          [15, -12 + k * 4, 14, -21 + k * 4],
          [14, -30 + k * 5],
        ),
      );
      line(c, "#a57073", 2, [3, -40], [3, -8]);
    });
  flare(c, -2, -16, 6 * ease(t, 0.38, 0.7));
}

function rooftops({ c, t }) {
  const d = ease(t, 0.06, 0.74);
  c.save();
  c.beginPath();
  c.rect(-43, -28, 89, 48);
  c.clip();
  oval(c, orange, -6, -6 + 17 * d, 20);
  line(c, red, 4, [-24, -4 + 16 * d], [12, -4 + 16 * d]);
  c.restore();
  for (let i = 0; i < 6; i++) {
    const x = -43 + i * 15,
      h = [16, 27, 13, 21, 34, 23][i];
    box(c, i % 2 ? slate : navy, x, 20 - h, 15, h, 1);
    line(c, "#a77fba", 2, [x, 20 - h], [x + 14, 20 - h]);
    for (let j = 0; j < Math.floor((h - 4) / 7); j++)
      for (let k = 0; k < 2; k++)
        box(
          c,
          ease(t, 0.2, 0.84) > ((i * 7 + j * 11 + 3 * k) % 13) / 14
            ? gold
            : dark,
          x + 3 + 6 * k,
          13 - 7 * j,
          3,
          4,
          1,
        );
  }
  line(c, ice, 2, [24, -14], [24, -26]);
  line(c, ice, 2, [19, -21], [30, -24]);
  gull(c, -44 + 57 * t, -18, 1.45, t);
}

function venetian({ c, t }) {
  const slats = 1 + 6 * ease(t, 0.5, 0.98);
  box(c, "#e1a38b", -35, -25, 70, 50, 5);
  box(c, "#f07379", -31, -22, 62, 44, 3);
  oval(c, cream, 8, -10 + 16 * t, 14);
  paint(
    c,
    "#724677",
    [-31, 12],
    [-9, 1],
    [3, 12],
    [23, 4],
    [31, 11],
    [31, 22],
    [-31, 22],
  );
  for (let i = 0; i < 6; i++) box(c, "#513e62", -33, -22 + 8 * i, 66, slats, 1);
  line(c, cream, 2, [32, -21], [41, -21], [41, 20 - 23 * t]);
  oval(c, gold, 41, 20 - 23 * t, 4);
}

function hills({ c, t }) {
  const d = ease(t, 0.015, 0.91);
  oval(c, "#ff9450", -16 + 24 * d, -9 + 12 * d, 16);
  paint(c, "#c24c80", [-53, 16], [-32, -11], [-4, 6], [23, -14], [54, 16]);
  paint(
    c,
    "#6d448d",
    [-50, 15],
    [-32, -11],
    [-38, 2],
    [-6, 8],
    [23, -14],
    [14, 1],
    [42, 17],
  );
  paint(
    c,
    "#433866",
    [-54, 11],
    [-33, 2, -4, 18, 4, 9],
    [23, 4, 43, 8, 54, 16],
    [28, 28, -23, 26, -54, 11],
  );
  const trail = -29 + 26 * d;
  paint(
    c,
    "#ffe8bc",
    [trail - 7, -3],
    [trail + 13, -5],
    [trail + 24, -4],
    [trail + 9, -2],
  );
  for (let i = 0; i < 3; i++) {
    const x = 15 + i * 12,
      h = i === 1 ? 29 : 18;
    paint(
      c,
      dark,
      [x - 9, 19],
      [x - 4, 9],
      [x - 7, 10],
      [x, 18 - h],
      [x + 7, 10],
      [x + 4, 9],
      [x + 10, 19],
    );
  }
  for (let i = 0; i < 3; i++)
    flare(
      c,
      18 * i - 8,
      -19 - i * 2,
      4 * ease(t, 0.15 + 0.16 * i, 0.53 + 0.16 * i),
    );
}

function blink({ c, t }) {
  const open = 1 - 0.96 * peak(t, 0.34, 0.065) - 0.96 * peak(t, 0.76, 0.065);
  const glance = 6 * (ease(t, 0.15, 0.39) - ease(t, 0.63, 0.8));
  mirror(c, () => {
    paint(c, slate, [3, -8], [33, -24], [33, 6], [22, 18], [0, 21], [0, -9]);
    paint(c, dark, [0, -9], [17, -10], [31, -21], [30, 6], [21, 17], [0, 20]);
  });
  for (let s of sides) {
    const x = s * 15;
    oval(c, lime, x, 0, 11, 8 * open, s * -0.28);
    oval(c, dark, x - 3 + glance, 0, 3, 8 * open);
    oval(c, white, x - 5 + glance, -2 * open, 1.9, 1.9 * open);
    for (let i = 0; i < 2; i++)
      line(c, violet, 2, [s * 23, 9 + i * 3], [s * 40, 6 + i * 9]);
  }
  paint(c, pink, [-4, 10], [4, 10], [0, 14]);
}
function eclipse({ c, t }) {
  const a = ease(t, 0.08, 0.43) + ease(t, 0.56, 0.94) - 1;
  rays(c, 0, 0, 16, 27 + 2 * wave(t), 2, "#9d80ff", t * 0.55);
  oval(c, "#846ce060", 0, 0, 25);
  oval(c, "#f9af53", 0, 0, 23);
  oval(c, cream, 0, 0, 21.5);
  oval(c, dark, 23 * a, 0, 19.7);
  flare(c, -17, -12, 10 * peak(t, 0.6, 0.18));
  flare(c, 20, 5, 6 * peak(t, 0.39, 0.14));
}
function torch({ c, t, fran }) {
  const beam = ease(t, 0.13, 0.22) - 0.5 * peak(t, 0.28, 0.045);
  fran(-20, 0, 1, 0.13 * wave(t), "surprise");
  pose(c, -4, 10, -0.19 - 0.18 * wave(t), () => {
    c.save();
    c.globalAlpha *= beam;
    paint(c, "#ffda6755", [13, -5], [55, -16], [55, 14], [13, 6]);
    oval(c, "#ffeebe99", 52, -1, 6, 15);
    c.restore();
    box(c, teal, -6, -5, 19, 10, 2);
    box(c, blue, 7, -9, 9, 18, 2);
    line(c, cream, 3, [16, -7], [16, 7]);
    oval(c, "#f7b290", -2, 4, 6);
  });
}

function rabbitPuppet({ c, t }) {
  oval(c, "#f5cd91", 0, 0, 38, 26);
  pose(c, 0, 5, -0.12 + wave(t) * 0.18, () => {
    const ear = peak(t, 0.47, 0.19);
    line(c, navy, 8, [-9, -8], [-26, -20 + 11 * ear]);
    line(c, navy, 9, [-4, -8], [-9 - 8 * ear, -24]);
    paint(
      c,
      navy,
      [-25, 15],
      [-8, -1],
      [-10, -16, 9, -20, 16, -7],
      [29, -4, 16, 4, 10, 5],
      [5, 8],
      [9, 21],
      [-20, 19],
    );
    oval(c, cream, 9, -7, 2.1);
    line(c, cream, 2, [-12, 8], [-10, 3, 1, 2]);
    line(c, cream, 2, [-11, 13], [-7, 8, 3, 8]);
  });
}
function chasingShade({ c, t }) {
  const sweep = 2 * ease(t, 0.05, 0.86) - 1,
    sunX = 39 * sweep;
  const shade = -24 * sweep,
    x = 20 - 41 * ease(t, 0.17, 0.94);
  const y = -19 + 9 * sweep * sweep;
  rays(c, sunX, y, 8, 9, 2, gold, t);
  oval(c, gold, sunX, y, 5);
  oval(c, "#ffbe6e", 0, 19, 48, 8);
  oval(c, "#70436e", shade, 19, 19, 6);
  line(c, "#a6513f", 4, [0, -4], [0, 21]);
  pose(c, 0, -6, 0.13 * sweep, () => {
    path(
      c,
      red,
      berry,
      2,
      [-29, 0],
      [-16, -17, 16, -17, 29, 0],
      [23, -2, 17, 3, 14, 3],
      [6, -1, -7, -1, -14, 3],
      [-18, 3, -24, -2, -29, 0],
    );
    paint(
      c,
      cream,
      [-14, 3],
      [-9, -9, 0, -13],
      [10, -8, 14, 3],
      [0, -3, -14, 3],
    );
    oval(c, berry, 0, -13, 3);
  });
  pose(c, x, 14 + 1.25 * wave(t * 8), 0.06 * wave(t * 7), () => {
    mirror(c, (s) => {
      const step = 2 * sin(t * 40 + s);
      line(c, red, 2.7, [5, 2], [9, 3], [12, 6 + step]);
      line(c, red, 3, [6, 0], [12, -2 + step]);
      oval(c, "#f45241", 12, -4 + step, 4.2, 4.2);
      oval(c, white, 4, -4, 3.1);
      oval(c, navy, 4.6, -4.2, 1.6);
    });
    oval(c, "#ff6145", 0, 1, 8, 5);
    line(c, navy, 1.6, [-2, 0.8], [0, 3, 2, 0.8]);
  });
}
function hugeShadow({ c, t }) {
  const wag = wave(t, 3);
  const scale = 1.05 + 0.37 * ease(t, 0.04, 0.55) - 0.26 * ease(t, 0.69, 0.95);
  const shade = "#42335b";
  oval(c, "#ffd594", 0, 0, 53, 29);
  function pup(x, y, size, shadow) {
    pose(c, x, y, 0, () => {
      c.scale(size, size);
      const fur = shadow ? shade : "#ea7a3e",
        ear = shadow ? shade : "#a64537";
      line(c, fur, 5, [-7, -6], [-16, -6, -19 + 5 * wag, -15 - 3 * wag]);
      oval(c, fur, -4, -7, 10, 7);
      line(c, fur, 5, [2, -10], [2, 0]);
      line(c, fur, 5, [-8, -5], [-8, 0]);
      pose(c, 3, -19, 0.13 * wave(t * 1.6), () => {
        oval(c, fur, 0, 0, 10);
        oval(c, shadow ? shade : cream, 8, 3, 8, 5);
        oval(c, ear, -8, 1, 5, 10, 0.23 + 0.19 * wag);
        oval(c, shadow ? shade : dark, 15, 0, 2.8);
        if (!shadow) {
          oval(c, dark, 4, -2, 2.3);
          line(c, berry, 3, [8, 7], [8, 10]);
        }
      });
      if (!shadow) line(c, teal, 4, [-5, -11], [7, -9]);
    });
  }
  pup(18, 17, scale, true);
  pup(-21, 18, 0.95, false);
}
function longShadow({ c, t }) {
  const sweep = 2 * ease(t, 0.03, 0.72) - 1;
  const x = 39 * sweep,
    y = -20 + 11 * sweep * sweep;
  oval(c, "#f2bd77", 0, 16, 53, 13);
  function tree(shadow) {
    const shade = "#503968";
    line(c, shadow ? shade : "#954533", 6, [0, 0], [0, -23]);
    oval(c, shadow ? shade : jade, -7, -20, 9);
    oval(c, shadow ? shade : jade, 8, -20, 9);
    oval(c, shadow ? shade : "#83c858", 0, -26, 11);
    if (!shadow) oval(c, lime, -3, -31, 4, 2.5, -0.4);
  }
  pose(c, 0, 11, 0, () => {
    c.transform(0.8, 0, 1.02 * sweep, -0.35, 0, 0);
    tree(true);
  });
  rays(c, x, y, 8, 11, 2, gold, t);
  oval(c, orange, x, y, 6);
  pose(c, 0, 11, 0, () => tree(false));
}

function dazzle({ c, t }) {
  const drop = ease(t, 0.23, 0.48),
    flash = peak(t, 0.255, 0.19) + 0.56 * peak(t, 0.7, 0.165);
  const halo = c.createRadialGradient(0, 0, 13, 0, 0, 31);
  halo.addColorStop(0, "#fff3a5");
  halo.addColorStop(1, "#ffcf4f00");
  oval(c, halo, 0, 0, 31);
  rays(c, 0, 0, 12, 27 + 3 * flash, 3.3, cream, 0.33 * wave(t));
  oval(c, gold, 0, 0, 19);
  oval(c, "#fff084", 0, -2, 17);
  for (const s of sides) {
    line(c, navy, 2.8, [s * 11, -2], [s * 5, -0.5], [s * 11, 1.5]);
    oval(c, "#ff9561", s * 12, 5, 3, 2);
    const x = s * (34 + 9 * flash);
    flare(c, x, 8 * s, 6 + 6 * flash, cream);
    flare(c, x + 8 * s, -12 * s, 4 + 4 * flash, gold);
  }
  line(c, navy, 2.8, [-6, 8], [0, 13 + 5 * drop, 6, 8]);
  pose(
    c,
    0,
    -19 + 17 * drop + 2 * peak(t, 0.5, 0.08),
    -0.11 * (1 - drop),
    () => {
      line(c, navy, 3, [-19, -4], [19, -4]);
      mirror(c, () => {
        path(
          c,
          "#29304b",
          dark,
          2,
          [2, -4],
          [18, -4],
          [18, 8, 7, 8, 4, 5],
          [2, -4],
        );
        const x = 5 + 6 * ease(t, 0.47, 0.77);
        line(c, ice, 2.7, [x + 4, -2], [x, 3]);
      });
      flare(c, 16, -3, 8 * peak(t, 0.62, 0.17), white);
    },
  );
}
function marquee({ c, t }) {
  pose(c, 0, 0, 0.1 * wave(t), () => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 14 : 27;
      pts.push([r * sin((i * PI) / 5), -r * cos((i * PI) / 5)]);
    }
    path(c, orange, cream, 3, ...pts);
    for (let i = 0; i < 10; i++)
      oval(
        c,
        i % 2 === 0 ? cream : gold,
        pts[i][0] * 0.76,
        pts[i][1] * 0.76,
        2.3 + 0.7 * wave(2 * t + i * 0.22),
      );
    flare(c, 0, 0, 9, white);
  });
  mirror(c, () => {
    for (let i = -1; i <= 1; i++)
      line(c, gold, 3, [31, i * 7], [40 + 4 * wave(t * 2), i * 13]);
  });
}

function cuddleBottle({ c, t }) {
  const squeeze = peak(t, 0.45, 0.16) + 0.7 * peak(t, 0.75, 0.15);
  pose(c, 0, 2, 0.08 * wave(t), () => {
    c.scale(1 - 0.12 * squeeze, 1 + 0.06 * squeeze);
    box(c, "#dc4558", -8, -25, 16, 12, 3);
    box(c, gold, -11, -28, 22, 6, 2);
    box(c, red, -20, -18, 40, 39, 9);
    for (let x = -13; x <= 13; x += 6.5) line(c, berry, 2.3, [x, -11], [x, 14]);
    heart(c, 0, 1, 10, cream);
    mirror(c, () => {
      oval(c, "#467eaf", 24 - 5 * squeeze, 7, 11, 14, -0.4);
      line(c, ice, 5, [22 - 5 * squeeze, 15], [32 - 5 * squeeze, 10]);
      oval(c, "#75c7ed", 17 - 5 * squeeze, 3, 5, 7, -0.38);
    });
  });
}
function blanket({ c, t, fran }) {
  const snug = ease(t, 0.07, 0.46);
  fran(0, 2 + snug * 2, 1.04, 0.1 * wave(t), "sleep");
  mirror(c, (s) => {
    const x = 35 - 11 * snug;
    paint(
      c,
      s === 1 ? berry : red,
      [x, 18],
      [x + 3, 0, 15, 4],
      [-4, 14],
      [-5, 23],
      [x - 4, 24],
    );
    line(c, cream, 3, [x - 2, 10], [0, 20]);
    line(c, orange, 3, [x - 14, 6], [x - 8, 21]);
    line(c, gold, 3, [30, 1], [39, -7, 25 + 5 * wave(t * 2), -12, 34, -22]);
  });
}
function chatter({ c, t }) {
  const chill = wave(t * 6) * peak(t, 0.49, 0.55);
  const gap = 4 + 3 * chill;
  pose(c, 2 * chill, 0, 0.035 * chill, () => {
    oval(c, "#428cd3", 0, 0, 33, 22);
    oval(c, navy, 0, 0, 30, 17);
    for (let s of sides)
      for (let i = -2; i <= 2; i++) {
        const y = s * (gap + 4 - i * i * 0.7);
        box(c, s > 0 ? ice : white, i * 10 - 4.7, y - 5, 9.4, 10, 3);
      }
    mirror(c, () => line(c, ice, 3, [40, -12], [36, -3], [42, 0], [38, 12]));
  });
}
function mercury({ c, t }) {
  const h = 32 - 23 * ease(t, 0.14, 0.61) + 2 * wave(t * 2);
  pose(c, -7, 0, -0.38, () => {
    box(c, ice, -9, -26, 18, 45, 9);
    box(c, navy, -5, -22, 10, 39, 5);
    oval(c, white, 0, 17, 12);
    oval(c, blue, 0, 17, 9);
    box(c, blue, -3, 12 - h, 6, h + 4, 2);
    for (let i = 0; i < 4; i++)
      line(c, white, 2, [11, -17 + 6 * i], [17 - (i % 2) * 3, -17 + 6 * i]);
  });
  for (let i = 0; i < 2; i++) {
    const x = 24 + i * 13,
      y = -11 + 18 * i + 5 * wave(t + i * 0.31);
    rays(c, x, y, 6, 10, 3, ice, t);
    oval(c, ice, x, y, 6);
  }
}
function littlePenguin({ c, t }) {
  const shake = wave(t * 7) * peak(t, 0.46, 0.54);
  pose(c, shake * 2, 0, 0.04 * shake, () => {
    mirror(c, () => {
      oval(c, orange, 10, 23, 10, 4);
      oval(c, slate, 19, 8, 7, 13, 0.53);
    });
    oval(c, "#334366", 0, 0, 21, 26);
    oval(c, white, 0, 11, 15, 12);
    for (let s of sides) {
      oval(c, cream, s * 7, -7, 10, 12);
      line(c, navy, 2.5, [s * 10, -10], [s * 6, -8], [s * 10, -6]);
    }
    paint(c, orange, [-6, -4], [0, -7], [6, -4], [0, 0]);
    line(c, red, 7, [-18, 3], [0, 8, 18, 3]);
    line(c, red, 7, [13, 6], [20, 10, 27, 17 + 3 * shake]);
    line(c, cream, 3, [16, 14], [23, 8]);
  });
  oval(
    c,
    "#c2fbff99",
    29 + t * 14,
    -7 - 9 * t,
    8 * sin(t * PI),
    6 * sin(t * PI),
  );
}
function funnel({ c, t }) {
  for (let i = 6; i >= 0; i--) {
    const r = 31 - i * 4,
      x = wave(t * 1.5 + i * 0.08) * i * 2;
    pose(c, x, -19 + i * 7, 0.09 * wave(t * 2 - i * 0.06), () => {
      oval(c, i % 2 ? slate : violet, 0, 0, r, 7 - i * 0.4);
      line(
        c,
        ice,
        2,
        [-0.7 * r, -2],
        [wave(t * 3 + i) * r * 0.28, 2],
        [r * 0.5, 1],
      );
    });
  }
  for (let i = 0; i < 5; i++) {
    const u = (t + i * 0.2) % 1;
    oval(
      c,
      orange,
      (27 + u * 16) * wave(u * 2),
      20 - 38 * u,
      4,
      2,
      u * turn * 4,
    );
  }
}
function squall({ c, t }) {
  const gust = ease(t, 0.19, 0.33) - ease(t, 0.72, 0.88),
    shake = wave(7 * t) * gust;
  for (let i = 0; i < 12; i++) {
    const u = (t * 2 + i * 0.21) % 1;
    const x = -28 + i * 7 - u * 20,
      y = u * 42 - 26;
    line(c, blue, 2.2, [x, y], [x - 5, y + 9]);
  }
  pose(c, 6 - 12 * gust, 0, -0.12 - 0.22 * gust + 0.04 * shake, () => {
    const peakY = -20 + 20 * gust,
      edge = -4 - 10 * gust,
      bend = 7 - 12 * gust;
    line(c, cream, 4, [0, peakY], [0, 18], [0, 29, 11, 21], [11, 18]);
    for (let i = -2; i < 2; i++) {
      const a = 14 * i,
        b = a + 14;
      const ay = edge + 2 * Math.abs(i),
        by = edge + 2 * Math.abs(i + 1);
      path(
        c,
        i % 2 ? red : orange,
        berry,
        1.8,
        [0, peakY],
        [a * 0.73, peakY - bend, a, ay],
        [a + 7, edge - bend * 0.54, b, by],
        [b * 0.73, peakY - bend, 0, peakY],
      );
      line(c, cream, 1.7, [0, peakY], [a * 0.73, peakY - bend, a, ay]);
    }
    line(c, cream, 1.8, [0, peakY], [20, peakY - bend, 28, edge + 4]);
    oval(c, gold, 0, peakY, 3.2);
  });
  line(c, ice, 2.4, [26, 6 + shake], [42, 9 + shake, 48, 5], [52, 2, 46, 0]);
  line(c, ice, 2, [32, 14], [43, 12]);
}

function kingfisher({ c, t }) {
  const tilt = peak(t, 0.52, 0.15);
  line(c, "#d69f6a", 5, [-34, 24], [36, 18]);
  pose(c, -3, 3, 0.31 * tilt, () => {
    paint(c, "#258fda", [-12, 0], [-35, 11], [-31, 17], [-8, 11]);
    oval(c, blue, -3, 2, 21, 15, -0.27);
    oval(c, ice, 5, 6, 12, 10);
    oval(c, "#3089dd", 10, -10, 15, 14);
    line(c, ice, 3, [0, -16], [8, -22, 14, -18]);
    paint(c, gold, [22, -13], [42, -8], [20, -6]);
    oval(c, navy, 15, -12, 4);
    oval(c, white, 16, -13, 1.6);
    oval(c, "#2458b0", -10, 1, 16, 8, -0.3 + wave(t * 3) * 0.14);
    line(c, blue, 2, [-19, 3], [-8, 0]);
  });
}
function cobaltInk({ c, t }) {
  const dip = peak(t, 0.19, 0.16),
    fly = ease(t, 0.23, 0.54),
    draw = ease(t, 0.49, 0.81);
  box(c, "#5160bc", -39, -3, 33, 26, 7);
  box(c, blue, -37, -10, 29, 8, 2);
  oval(c, navy, -22, -7, 11, 2.5);
  box(c, "#212d86", -36, 4, 27, 16, 5);
  line(c, ice, 3, [-32, 13], [-32, 8]);
  const x = -23 + 23 * fly + 33 * draw,
    y =
      -8 +
      7 * dip +
      24 * fly -
      6 * sin(PI * draw * 2) -
      9 * ease(t, 0.82, 0.96);
  if (draw > 0) {
    c.beginPath();
    for (let i = 0; i <= 18; i++) {
      const u = (i * draw) / 18;
      if (i) c.lineTo(33 * u, 16 - 6 * sin(PI * u * 2));
      else c.moveTo(0, 16);
    }
    c.lineWidth = 5;
    c.strokeStyle = "#457ff4";
    c.stroke();
  }
  pose(c, x, y, -0.17 + 0.24 * fly, () => {
    const length = 1 - 0.36 * (1 - fly);
    c.scale(0.88, length);
    paint(
      c,
      blue,
      [2, -3],
      [1, -22, 12, -30, 24, -32],
      [23, -19],
      [17, -15],
      [22, -15],
      [17, -5, 7, -4, 2, -3],
    );
    line(c, ice, 2.6, [0, 0], [11, -12, 18, -24]);
    oval(c, "#4056c8", 0, 0, 2.6);
  });
  if (dip > 0.1) oval(c, blue, -14, -11 - 8 * dip, 2.2 * dip, 4 * dip, 0.44);
}
function blueMorpho({ c, t }) {
  const flap = 0.67 + 0.32 * wave(t * 2.5);
  pose(c, 9 * wave(t), 1.8 * wave(t * 2), 0.19 * wave(t), () => {
    mirror(c, () => {
      c.scale(flap, 1);
      path(
        c,
        "#369efa",
        navy,
        3,
        [1, 2],
        [5, -17, 42, -33, 40, -15],
        [38, -7, 29, 0, 18, 1],
        [31, 14, 15, 27, 7, 19],
        [1, 12],
      );
      paint(c, "#3353be", [3, 0], [33, -15], [19, -3]);
      oval(c, ice, 15, 11, 4, 5);
    });
    line(c, cream, 4, [0, -8], [0, 15]);
    mirror(c, () => line(c, cream, 2, [0, -7], [4, -17, 10, -17]));
  });
}
function ladybug({ c, t }) {
  const flap = 0.72 * peak(t, 0.52, 0.32);
  pose(c, 0, 2 + 3 * wave(t), 0.15 * wave(t), () => {
    mirror(c, () => {
      for (let i = -1; i <= 1; i++)
        line(c, slate, 3, [14, i * 10], [24 + 2 * wave(t * 4 + i), i * 14]);
      line(c, cream, 2, [3, -15], [11, -24]);
    });
    oval(c, slate, 0, -13, 12, 10);
    oval(c, navy, 0, 5, 18, 19);
    for (const x of [-5, 5]) oval(c, white, x, -16, 2);
    if (flap > 0.05)
      mirror(c, () => {
        const wing = flap * (0.85 + 0.23 * wave(7 * t));
        pose(c, 0, -7, -wing, () => {
          oval(c, "#a4edffba", 0, 16, 9 * flap, 16);
          line(c, ice, 1.5, [0, 8], [0, 27]);
        });
      });
    mirror(c, () =>
      pose(c, 1, -9, -flap, () => {
        paint(c, "#ff394b", [0, 0], [26, -2, 27, 30, 0, 33]);
        for (const [x, y] of [
          [8, 6],
          [14, 15],
          [7, 23],
        ])
          oval(c, dark, x, y, 3.4);
        line(c, "#ffaf99", 2, [12, 4], [16, 7]);
      }),
    );
  });
}
function lipstick({ c, t }) {
  const lift = ease(t, 0.06, 0.46) - ease(t, 0.75, 0.98);
  const x = 15 * lift;
  pose(c, -x, 5, 0.12 * wave(t), () => {
    paint(
      c,
      "#fd334b",
      [-9, -1],
      [-9, -10 - 18 * lift],
      [9, -3 - 18 * lift],
      [9, 0],
    );
    oval(c, "#ff8c94", 0, -6 - 18 * lift, 10, 3, 0.38);
    box(c, gold, -11, -7, 22, 11, 2);
    box(c, slate, -13, 1, 26, 21, 3);
    line(c, pink, 2, [-9, 4], [-9, 17]);
  });
  pose(c, x + 5, 5, -0.5 * lift, () => {
    box(c, berry, -13, -21, 26, 37, 4);
    box(c, gold, -13, 10, 26, 4, 1);
    line(c, red, 4, [-8, -16], [-8, 5]);
  });
}
function hotPepper({ c, t }) {
  pose(c, 0, 0, 0.22 * wave(t), () => {
    line(c, lime, 6, [-34, 2], [-38, -16, -19, -15]);
    paint(
      c,
      "#f4334e",
      [-24, -12],
      [-15, -28, -5, -14, 4, -1],
      [13, 12, 25, 12, 40, -1],
      [30, 28, -12, 26, -24, -3],
    );
    paint(
      c,
      jade,
      [-24, -16],
      [-11, -17],
      [-17, -12],
      [-13, -2],
      [-24, -5],
      [-27, 0],
    );
    line(c, "#ffa68b", 4, [-13, -8], [-4, 7, 7, 9]);
    for (let i = 0; i < 2; i++)
      line(
        c,
        orange,
        3,
        [14 + i * 10, 0],
        [22 + i * 10, -9, 9 + i * 10 + 6 * wave(t * 2), -10, 17 + i * 10, -20],
      );
  });
}

function swan({ c, t }) {
  const dip = peak(t, 0.63, 0.23);
  line(c, "#4c99d4", 3, [-43, 19], [4, 17, 41, 20]);
  pose(c, -8 + 17 * t, 1 + wave(t), 0, () => {
    paint(
      c,
      white,
      [-34, -6],
      [-9, 0, 7, -9, 15, 4],
      [23, 22, -25, 24, -34, -6],
    );
    oval(c, "#dae4fb", -9, 5, 17, 6, 0.22 + wave(t) * 0.13);
    pose(c, 12, 9, 0.65 * dip, () => {
      line(c, white, 8, [0, 0], [17, -6, -10, -30, 8, -30]);
      oval(c, white, 10, -29, 7, 5);
      paint(c, orange, [15, -31], [24, -26], [15, -26]);
      oval(c, navy, 12, -30, 1.5);
    });
  });
}
function laundry({ c, t }) {
  line(c, cream, 2.3, [-48, -20], [0, -12, 48, -20]);
  const billow = 5 * wave(t * 1.7);
  pose(c, -11, -17, -0.04, () => {
    path(
      c,
      white,
      "#b3cae9",
      2.1,
      [-16, 0],
      [-7, 0],
      [0, 9, 7, 0],
      [16, 0],
      [29, 9],
      [24, 18],
      [16, 14],
      [17 + billow, 39],
      [billow, 43, -17 + billow, 38],
      [-16, 14],
      [-23, 19],
      [-29, 9],
    );
    line(c, "#83b3e2", 2.5, [-7, 0], [0, 11, 7, 0]);
    line(c, "#b3d7f3", 2, [10, 18], [8 + billow, 32]);
    line(c, "#b3d7f3", 2.4, [-12 + billow, 34], [billow, 37, 13 + billow, 35]);
    for (const x of [-15, 13]) box(c, orange, x, -4, 4, 10, 1.5);
  });
  pose(c, 30, -17, 0.17 + 0.18 * wave(t * 1.7 + 0.3), () => {
    path(
      c,
      white,
      "#b3cae9",
      2,
      [-6, 0],
      [7, 0],
      [7, 14],
      [21, 17, 16, 25, 9, 26],
      [2, 26, -6, 23, -6, 20],
    );
    line(c, "#9bcaef", 2.5, [-5, 6], [6, 6]);
    box(c, orange, -2, -5, 4, 10, 1.5);
  });
  flare(c, 9, 6, 6 * peak(t, 0.54, 0.23));
}
function raven({ c, t }) {
  const flap = wave(2 * t),
    lift = wave(t * 2 - 0.18);
  const x = 8 - 17 * ease(t, 0, 1);
  oval(c, "#5374af42", x, -1, 27);
  oval(c, "#c3dcff", x, -1, 23);
  oval(c, "#99bee1", x + 10, -11, 5);
  oval(c, "#a4c8e5", x - 8, 10, 3.6);
  pose(c, -10 + 20 * t, -2 * lift, 0.06 * wave(t), () => {
    path(
      c,
      "#101530",
      "#8596c9",
      1.9,
      [-39, 16],
      [-17, -3],
      [8, -9],
      [16, 3],
      [9, 13, -4, 13, -16, 10],
      [-31, 19],
      [-29, 14],
    );
    paint(c, gold, [18, -11], [37, -4], [21, -3]);
    oval(c, "#8798c9", 13, -7, 12.3, 11.6);
    oval(c, "#171830", 13, -6, 11, 10.5);
    oval(c, cream, 17, -9, 2.5);
    oval(c, navy, 18, -9, 1.1);
    path(
      c,
      "#11152d",
      "#7c8ac0",
      2.3,
      [5, 0],
      [-9, -11 - 8 * flap, -34, -23 * flap],
      [-24, -14 * flap + 3],
      [-27, 7 - 13 * flap],
      [-14, 8 - 12 * flap],
      [-7, 11, 5, 5, 5, 0],
    );
    line(c, "#394271", 2.6, [-16, 1 - 9 * flap], [-5, -4 * flap]);
  });
}
function inkSquid({ c, t }) {
  const puff = ease(t, 0.22, 0.64),
    surge = peak(t, 0.38, 0.15);
  oval(c, "#2a79916e", -4, 3, 48, 20);
  for (let i = 0; i < 3; i++) {
    const u = (t + i * 0.36) % 1;
    oval(c, ice, 34 - i * 35 + 4 * wave(u), 14 - 37 * u, 3 * sin(PI * u));
  }
  for (let i = 0; i < 5; i++) {
    const x = -7 - 26 * puff + i * 4,
      y = 5 + 5 * wave(i * 0.31 + t);
    oval(c, "#12142f", x, y, 15 * puff, 10 * puff);
  }
  pose(c, -5 + 29 * puff, -5 + wave(t) * 3, -0.23 + 0.52 * puff, () => {
    c.scale(1 - 0.1 * surge, 1 + 0.14 * surge);
    for (let i = -2; i <= 2; i++) {
      const end = i * 10 + 4 * wave(t * 3 + i * 0.1);
      line(c, "#7785bc", 6, [i * 5, 6], [i * 6, 21, end, 21]);
      line(c, "#242445", 3.5, [i * 5, 6], [i * 6, 21, end, 21]);
    }
    oval(c, "#8798c9", 0, 0, 17, 17);
    oval(c, "#12132c", 0, 1, 15, 16);
    for (const x of [-6, 6]) {
      oval(c, white, x, 3, 4.3, 4.8);
      oval(c, navy, x + 1, 3, 2.3);
    }
    oval(c, "#646898", 0, 10, 2 + surge, 1.6 + surge);
    line(c, "#9facfb", 2.8, [-10, -5], [-8, -10, -4, -10]);
  });
}

const pigments = ["#ff4f5d", orange, gold, lime, teal, blue, violet];
function palette({ c, t }) {
  pose(c, -8, 0, -0.17 + 0.09 * wave(t), () => {
    paint(
      c,
      "#f9c18b",
      [7, 3],
      [4, 10, 16, 12, 11, 19],
      [-7, 35, -45, 10, -28, -11],
      [-14, -32, 27, -23, 28, -5],
      [29, 11, 13, -4, 7, 3],
    );
    oval(c, navy, -8, 12, 6, 4, 0.28);
    for (let i = 0; i < 6; i++) {
      const a = i * 0.59 - PI;
      const x = 23 * cos(a),
        y = 15 * sin(a);
      oval(c, pigments[i], x, y, 4.5, 3.7);
      oval(c, white, x - 1, y - 1, 1);
    }
  });
  pose(c, 13 - 5 * wave(t), -9 * wave(t - 0.18), 0.75 + 0.23 * wave(t), () => {
    line(c, berry, 5, [0, -25], [0, 6]);
    line(c, ice, 7, [0, 1], [0, 9]);
    paint(c, violet, [-4, 8], [4, 8], [9, 16, -3, 21], [-3, 14, -8, 12, -4, 8]);
  });
}
function chameleon({ c, t }) {
  const blink = peak(t, 0.69, 0.11),
    dart = ease(t, 0.31, 0.45) - ease(t, 0.49, 0.62);
  pose(c, 0, 3, 0.06 * wave(t), () => {
    line(c, "#b17d5d", 5, [-47, 15], [48, 15]);
    line(
      c,
      lime,
      6,
      [-12, 4],
      [-23, -18, -45, -10, -41, 4],
      [-37, 16, -20, 3, -31, -1],
    );
    oval(c, teal, 0, 1, 23, 13);
    c.save();
    c.clip();
    for (let i = -3; i <= 5; i++) {
      line(
        c,
        pigments[i + 3 < 7 ? i + 3 : i - 4],
        8,
        [i * 7 + 17 * t - 13, -15],
        [i * 7 + 17 * t - 22, 15],
      );
    }
    c.restore();
    for (let x of [-12, 13]) line(c, lime, 6, [x, 8], [x + 4, 14]);
    paint(
      c,
      lime,
      [7, 5],
      [10, -17, 22, -22, 31, -9],
      [41, -1, 28, 4],
      [19, 10, 7, 5],
    );
    oval(c, white, 22, -8, 8, 8 - 7 * blink);
    oval(c, navy, 22 + 2 * wave(t), -8, 4, 4 - 3.5 * blink);
    if (t < 0.575) {
      const x = 49 - 2 * wave(t * 2) - 15 * ease(t, 0.49, 0.575),
        y = -7 + 2 * wave(t * 4) + 5 * ease(t, 0.49, 0.575);
      oval(c, ice, x - 3, y - 4, 3, 2.6, 0.4);
      oval(c, ice, x + 3, y - 4, 3, 2.6, -0.4);
      oval(c, gold, x, y, 3.4, 3);
    }
    if (dart > 0)
      line(c, red, 3.9, [27, 1], [35 + 6 * dart, 3, 30 + 19 * dart, -8 * dart]);
    line(c, jade, 2, [21, 1], [26, 4, 33, 0]);
  });
}
function crayons({ c, t }) {
  for (let i = 0; i < 7; i++) {
    const u = peak(t, 0.18 + 0.11 * i, 0.18);
    const y = -2 - 13 * u;
    pose(c, (i - 3) * 12, y, 0.07 * (i - 3) * wave(t), () => {
      box(c, pigments[i], -5, -3, 10, 28, 2);
      paint(c, pigments[i], [-5, -2], [0, -13], [5, -2]);
      box(c, navy, -5, 2, 10, 3, 0);
      box(c, cream, -5, 18, 10, 3, 0);
      line(c, "#ffffff80", 2, [-2, 7], [-2, 14]);
    });
  }
}
function bullion({ c, t }) {
  for (let i = 0; i < 3; i++) {
    const contact = 0.23 + i * 0.13;
    const x = [-21, 21, 0][i],
      y =
        (i < 2 ? 11 : -5) -
        13 * (1 - ease(t, i * 0.13, contact)) -
        2.8 * peak(t, contact + 0.06, 0.06);
    pose(c, x, y, 0, () => {
      paint(
        c,
        "#db7826",
        [-19, 7],
        [-15, -6],
        [-7, -10],
        [16, -10],
        [19, 5],
        [9, 7],
      );
      paint(c, gold, [-19, 7], [-15, -6], [5, -6], [9, 7]);
      paint(c, cream, [-15, -6], [-7, -10], [16, -10], [6, -6]);
      line(c, "#ffc370", 2, [6, -6], [16, -10], [19, 7]);
      const shine = peak(t, contact + 0.19, 0.19);
      if (shine > 0) {
        const streak = -12 + 14 * ease(t, contact, contact + 0.38);
        line(c, "#fff1aa", 3 * shine, [streak, 4], [streak + 4, -4]);
      }
    });
  }
  flare(c, 13, -14, 10 * peak(t, 0.55, 0.19));
  flare(c, -30, 5, 7 * peak(t, 0.35, 0.11));
}
function goldfish({ c, t }) {
  pose(c, -12 + 25 * t, 3 * wave(t * 2), 0.12 * wave(t), () => {
    const sweep = wave(t * 2) * 6;
    const gleam = c.createLinearGradient(-2, -15, 5, 16);
    gleam.addColorStop(0, "#ffbb1b");
    gleam.addColorStop(0.4, "#fff495");
    gleam.addColorStop(0.72, "#ffcb23");
    gleam.addColorStop(1, "#d88312");
    paint(
      c,
      gold,
      [-9, 1],
      [-24, -15, -36, -18 + sweep],
      [-33, 3, -42, 13 + sweep],
      [-24, 16, -9, 1],
    );
    paint(
      c,
      "#ffe881",
      [-12, 1],
      [-28, -5, -36, -18 + sweep],
      [-33, 3, -42, 13 + sweep],
    );
    paint(c, "#eea21e", [-10, 0], [-14, -24, 9, -21, 15, -6]);
    oval(c, gleam, 6, 1, 23, 15);
    oval(c, cream, 18, -2, 7);
    oval(c, dark, 20, -2, 4);
    oval(c, white, 21, -4, 1.6);
    oval(c, "#eea21e", 0, 7, 12, 5, -0.42 + wave(t * 2) * 0.27);
    for (let i = 0; i < 3; i++)
      line(c, "#de9314", 2, [i * 6 - 10, -6], [i * 6 - 5, -2, i * 6 - 10, 1]);
    flare(c, 4, -10, 7 * peak(t, 0.47, 0.17), white);
    flare(c, -29, -12, 4 + 3 * wave(t * 2), cream);
    flare(c, 31, 8, 4 - 3 * wave(t * 2), cream);
  });
}
function dew({ c, t }) {
  const travel = ease(t, 0.18, 0.85);
  pose(c, 0, 9, 0.14 * travel, () => {
    paint(
      c,
      jade,
      [-42, 1],
      [-17, -18, 20, 6, 43, -5],
      [31, 11, -10, 24, -42, 1],
    );
    line(c, lime, 2, [-47, 0], [-5, 12, 37, -4]);
    pose(c, -18 + 41 * travel, -12 + 4 * wave(t * 0.7), -0.22 * wave(t), () => {
      path(
        c,
        "#57bcf28f",
        ice,
        2,
        [-11, 0],
        [-11, -9, -2, -13, 0, -20],
        [2, -13, 11, -8, 11, 0],
        [11, 14, -11, 13, -11, 0],
      );
      line(c, white, 3, [-6, 2], [-7, -2, -4, -6]);
      line(c, lime, 2, [-7, 6], [2, 9, 7, 4]);
    });
  });
}
function wiper({ c, t }) {
  const angle = -1.56 + 3.12 * ease(t, 0.02, 0.64) - 3.12 * ease(t, 0.67, 1);
  box(c, "#b3dced", -41, -24, 82, 49, 9);
  box(c, "#61bcf2", -38, -21, 76, 43, 6);
  c.save();
  c.clip();
  oval(c, gold, -16, -8, 8);
  paint(c, jade, [-42, 12], [-22, -2, 11, -2, 44, 13], [44, 24], [-42, 24]);
  paint(c, "#9bd969", [-43, 16], [8, 16, 14, -8, 43, 2], [44, 23], [-43, 23]);
  c.beginPath();
  c.moveTo(0, 22);
  c.arc(0, 22, 72, -PI / 2 - 1.56 + 3.12 * ease(t, 0.02, 0.64), PI / 2);
  c.clip();
  c.fillStyle = "#365572df";
  c.fillRect(-39, -22, 78, 46);
  for (let i = 0; i < 21; i++) {
    const x = (i % 7) * 10 - 30,
      y = Math.floor(i / 7) * 11 - 14;
    oval(c, ice, x, y, 2.2, 3.3, 0.29);
  }
  c.restore();
  pose(c, 0, 19, angle, () => {
    line(c, navy, 5, [0, 0], [0, -22]);
    line(c, white, 5, [0, -9], [0, -37]);
    oval(c, gold, 0, 0, 5);
  });
}

function mist(c, t, y, w) {
  const d = wave(t + y * 0.1);
  line(c, "#9ab4d588", 8, [-w + 10 * d, y], [w + 9 * d, y]);
  line(c, "#d5e3ecab", 4, [-w + 5 * d, y - 3], [w - 8 + 5 * d, y - 3]);
}
function lampMist({ c, t }) {
  const glow = c.createRadialGradient(1, -12, 1, 1, -12, 19);
  glow.addColorStop(0, "#ffe586e8");
  glow.addColorStop(1, "#ffb54700");
  line(c, "#889ec0", 5, [-18, 24], [-18, -11], [-18, -29, 1, -30, 1, -19]);
  oval(c, glow, 1, -12, 19);
  paint(c, "#ffda7159", [-5, -9], [7, -9], [34, 24], [-31, 24]);
  oval(c, cream, 1, -12, 6 + wave(t * 2));
  paint(c, "#58739b", [-11, -13], [-10, -26, 12, -26, 13, -13]);
  line(c, gold, 3, [-10, -13], [12, -13]);
  for (let i = 0; i < 4; i++) {
    const x = 13 * wave(t + 0.26 * i);
    const y = -6 + 9 * i + 1.5 * wave(t + 0.33 * i);
    const wash = c.createLinearGradient(x - 45, y, x + 45, y);
    wash.addColorStop(0, "#93b7d320");
    wash.addColorStop(0.52, "#cbdcead9");
    wash.addColorStop(1, "#a9c8e03f");
    line(c, wash, 9, [x - 44, y], [x - 20, y - 5, x + 20, y + 4, x + 44, y]);
  }
}
function shipMist({ c, t }) {
  mist(c, t, -4, 33);
  pose(c, -12 + 23 * t, 1 + 3.5 * wave(t), 0.095 * wave(t), () => {
    box(c, red, -10, -18, 9, 18, 1);
    box(c, cream, -21, -10, 39, 13, 2);
    for (let i = 0; i < 4; i++) box(c, navy, -17 + i * 9, -8, 6, 5, 1);
    paint(c, "#395887", [-29, 1], [14, 1], [33, -3], [22, 13], [-21, 13]);
    line(c, red, 3, [-23, 11], [22, 11]);
    oval(c, gold, 21, 3, 3);
    for (let i = 0; i < 3; i++) {
      const q = (t * 1.6 + i / 3) % 1;
      c.save();
      c.globalAlpha *= sin(PI * q);
      oval(c, "#cbd5e0b0", -6 - 21 * q, -18 - 4 * q, 3 + 4 * q, 3 + 2 * q);
      c.restore();
    }
    const horn = peak(t, 0.39, 0.15) + peak(t, 0.68, 0.17);
    if (horn > 0.03)
      for (let i = 0; i < 2; i++) {
        const x = 23 + 8 * i + 4 * horn;
        line(c, cream, 2.8 * horn, [x, -14], [x + 5, -8, x, -4]);
      }
  });
  mist(c, t, 20, 42);
  mist(c, t + 0.38, 9, 31);
}
function thunderDrum({ c, t, ink }) {
  const hit = peak(t, 0.23, 0.14) + peak(t, 0.48, 0.14) + peak(t, 0.78, 0.15);
  ink({ scaleX: 1 + 0.045 * hit });
  pose(c, 0, -16 + 2 * hit, 0, () => {
    oval(c, slate, -10, 1, 11, 6);
    oval(c, "#8275cb", 0, -3, 11, 8);
    oval(c, slate, 10, 1, 11, 6);
    box(c, slate, -11, -2, 22, 9, 3);
  });
  pose(c, 0, 5 + 3 * hit, 0.07 * wave(t * 4), () => {
    box(c, berry, -28, -6, 56, 21, 7);
    oval(c, red, 0, 12, 28, 7);
    for (let i = -2; i <= 2; i++)
      line(c, orange, 3, [i * 10, -2], [i * 10, 12]);
    oval(c, red, 0, -6, 28, 12);
    oval(c, cream, 0, -7, 25, 10 - hit * 2);
    oval(c, gold, 0, -6, 12 * hit, 4 * hit);
  });
  mirror(c, () => {
    line(c, "#f4b272", 5, [36, -23], [8, -16 + 16 * hit]);
    oval(c, cream, 8, -16 + 16 * hit, 4);
    line(c, blue, 3, [36, 0], [46, -7 * hit], [43, 4], [53, 2]);
  });
  if (hit > 0.04) {
    pose(c, 0, -8, 0, () => {
      c.scale(0.61 + 0.39 * hit, 0.65 + 0.35 * hit);
      paint(c, gold, [4, -13], [-9, 1], [-3, 1], [-7, 12], [9, -3], [3, -3]);
    });
  }
}
function rattling({ c, t, fran }) {
  const flash = peak(t, 0.23, 0.14) + peak(t, 0.52, 0.17);
  const shake = peak(t, 0.33, 0.2) + peak(t, 0.65, 0.23);
  const dx = 3.6 * wave(t * 9) * shake;
  pose(c, -22 + dx, 0, 0.06 * shake * wave(t * 8), () => {
    box(c, "#a37fa6", -22, -23, 44, 46, 4);
    box(c, navy, -19, -20, 38, 40, 2);
    c.save();
    c.globalAlpha *= 0.15 + 0.83 * flash;
    box(c, "#a1b7ff", -19, -20, 38, 40, 2);
    c.restore();
    for (let i = 0; i < 5; i++) {
      const x = i * 7 - 12,
        y = -18 + 28 * ((t * 3 + i * 0.21) % 1);
      line(c, ice, 1.6, [x, y], [x - 4, y + 7]);
    }
    line(c, "#946c88", 3, [-19, 0], [19, 0]);
    line(c, "#946c88", 3, [0, -20], [0, 20]);
    if (flash > 0.018) {
      c.save();
      c.globalAlpha *= Math.min(1, flash * 2);
      path(
        c,
        gold,
        "#fff1a9",
        1.6,
        [4, -18],
        [-12, 3],
        [-2, 1],
        [-10, 18],
        [13, -6],
        [1, -4],
      );
      c.restore();
    }
    line(c, "#dab699", 4, [-23, 23], [23, 23]);
  });
  fran(
    24 + dx * 0.45,
    3 - 5 * shake,
    0.94,
    0.14 * shake,
    shake > 0.8 ? "surprise" : "think",
  );
  if (shake > 0.04) {
    line(c, cream, 3, [43, 0], [47 + shake * 5, -7]);
    line(c, cream, 3, [42, -6], [43 + shake * 3, -16]);
  }
}
function hoarfrost({ c, t }) {
  pose(c, 0, 0, -0.23, () => {
    line(c, "#8e6975", 5, [-46, 6], [6, -3, 44, 2]);
    for (let i = 0; i < 8; i++) {
      const x = i * 10 - 34,
        k = 1 - (i % 2) * 2,
        u = ease(t, 0.03 + 0.064 * i, 0.3 + 0.064 * i);
      line(c, "#99bed3", 3, [x, 1], [x + 7, 14 * k]);
      const y = k * (1 + 13 * u);
      line(c, ice, 3, [x, 0], [x + 7 * u, y]);
      for (let s of sides)
        line(c, white, 2, [x + 4 * u, 8 * k * u], [x + (5 + 8 * s) * u, y]);
      oval(c, white, x + 7 * u, y, 2.5 * u);
    }
    line(c, ice, 3, [-43, 3], [-8, -2, 41, 0]);
    for (let i = 0; i < 3; i++)
      flare(
        c,
        i * 26 - 27,
        i % 2 ? -12 : 16,
        6 * peak(t, 0.31 + i * 0.22, 0.15),
        white,
      );
  });
}
function frostPane({ c, t }) {
  box(c, "#bb8c78", -38, -26, 76, 53, 5);
  box(c, "#315073", -34, -22, 68, 45, 3);
  line(c, "#b68572", 4, [0, -23], [0, 24]);
  line(c, "#b68572", 4, [-35, -4], [35, -4]);
  box(c, "#d4b3a2", -44, 23, 88, 6, 3);
  mirror(c, (s) => {
    for (let j = 0; j < 3; j++) {
      const u = ease(t, 0.05 * j + (s > 0 ? 0.09 : 0), 0.61 + 0.08 * j);
      const x = -28 + 11 * j,
        y = 21 - u * (j === 0 ? 38 : 23);
      line(c, ice, 3, [-32 + 8 * j, 21], [x, y]);
      for (let i = 1; i < 5; i++) {
        const v = i / 5,
          h = 21 + (y - 21) * v,
          k = (-32 + 8 * j) * (1 - v) + x * v;
        for (const d of sides)
          line(c, white, 2, [k, h], [k + 5 * d * u, h - 5 * u]);
      }
    }
    line(c, white, 4, [-34, 20], [-17, 16, 0, 21]);
    flare(c, -24, -14, 6 * peak(t, s > 0 ? 0.68 : 0.51, 0.15), white);
  });
}
function cubes({ c, t }) {
  const splash = peak(t, 0.48, 0.18);
  oval(c, "#418dc3", 0, 21, 32 + splash * 8, 6);
  for (const s of sides)
    pose(
      c,
      14 * s,
      6 - 19 * peak(t, s > 0 ? 0.22 : 0.71, 0.21),
      s * (0.25 + 0.15 * wave(t)),
      () => {
        box(c, blue, -12, -11, 24, 24, 4);
        box(c, ice, -12, -13, 24, 20, 4);
        box(c, "#74d5ef", -9, -10, 18, 17, 3);
        line(c, white, 3, [-7, -2], [-7, -7], [-1, -7]);
      },
    );
  mirror(c, () => {
    for (let i = 0; i < 2; i++)
      oval(
        c,
        ice,
        29 + 9 * splash + i * 5,
        20 - (22 - i * 11) * splash,
        2 * splash,
        5 * splash,
        0.59,
      );
  });
}
function skate({ c, t }) {
  const glide = ease(t, 0.04, 0.9);
  line(c, "#98dbff", 3, [-51, 23], [-6, 16, 49, 23]);
  pose(
    c,
    -23 + 44 * glide,
    -1 - 3 * peak(t, 0.47, 0.2),
    -0.12 * wave(t),
    () => {
      line(c, ice, 3, [-22, 20], [22, 20, 25, 21, 28, 14]);
      for (let x of [-16, 11]) line(c, slate, 4, [x, 10], [x, 19]);
      paint(
        c,
        white,
        [-22, -19],
        [0, -19],
        [3, -3, 9, 0],
        [27, 3, 22, 11],
        [-22, 11],
      );
      line(c, teal, 4, [-21, -17], [0, -17]);
      line(c, "#7d5e7d", 4, [-22, 11], [20, 11]);
      for (let i = 0; i < 3; i++)
        line(c, violet, 3, [-7 + 2 * i, -10 + i * 5], [1 + 2 * i, -12 + i * 5]);
      for (let i = 1; i <= 3; i++)
        oval(c, ice, -25 - i * 3, 19 - 11 * wave(t * 2 + i * 0.17) ** 2, 1.6);
    },
  );
}

function eggPan({ c, t }) {
  const flip = peak(t, 0.46, 0.22);
  pose(c, -9, 13 - 3 * flip, -0.1 + 0.2 * flip, () => {
    line(c, "#ac674a", 9, [20, -4], [51, -9]);
    oval(c, slate, 0, 2, 31, 12);
    oval(c, dark, 0, -1, 30, 10);
    pose(c, 0, -4 - 23 * flip, 0.08 * wave(t), () => {
      c.scale(1, 1 - 0.94 * peak(t, 0.34, 0.08) - 0.94 * peak(t, 0.59, 0.08));
      paint(
        c,
        white,
        [-24, -1],
        [-27, -11, -8, -5, -5, -8],
        [14, -13, 13, -3, 22, -3],
        [31, 6, 17, 9, -3, 7],
        [-17, 10, -19, 4, -24, -1],
      );
      oval(c, orange, 1, -1, 10, 7);
      oval(c, gold, 0, -2, 9, 6);
      oval(c, white, -3, -5, 3, 1.6);
    });
  });
  for (let i = 0; i < 3; i++) {
    const x = -48 + i * 7;
    line(
      c,
      orange,
      2.5,
      [x, 0],
      [x - 7, -6, x + 6, -12, x + wave(t * 2) * 4, -20],
    );
  }
}
function deskFan({ c, t }) {
  const angle = turn * ease(t, 0.06, 0.86) * 2;
  box(c, teal, -48, 21, 36, 6, 3);
  line(c, blue, 7, [-30, 0], [-30, 21]);
  pose(c, -30, -5, angle, () => {
    oval(c, ice, 0, 0, 22);
    oval(c, "#3379a0", 0, 0, 19);
    for (let i = 0; i < 3; i++) {
      c.rotate(turn / 3);
      paint(c, white, [0, 0], [6, -21, 18, -14, 17, -5], [16, 4, 4, -2, 0, 0]);
    }
    oval(c, gold, 0, 0, 5);
  });
  for (let i = -1; i <= 1; i++) {
    const d = wave(t * 2 + 0.11 * i) * 7;
    line(c, ice, 2.4, [-5, i * 9], [1, i * 8 + d, 7, i * 10 - d, 12, i * 10]);
  }
  pose(c, 33, 2 * wave(t * 2), 0.1 * wave(t), () => {
    rays(c, 0, 0, 10, 23, 3, orange, 0.2 * wave(t));
    oval(c, "#ff934c", 0, 0, 17);
    for (const s of sides) {
      oval(c, red, s * 10, 3, 4, 2.5);
      line(c, navy, 2.5, [s * 9, -7], [s * 4, -4], [s * 9, -2]);
    }
    oval(c, berry, 0, 6, 4, 4 + wave(t * 2));
    oval(c, pink, 0, 8, 3, 2);
    const sweat = (t * 2 + 0.4) % 1;
    pose(c, 14, -14 + 20 * sweat, 0, () => {
      c.globalAlpha *= sin(PI * sweat);
      paint(c, ice, [0, -8], [13, 9, -13, 9, 0, -8]);
    });
  });
}
function perspire({ c, t, fran }) {
  fran(-3, 2, 1, 0.08 * wave(t), "surprise");
  for (let i = 0; i < 3; i++) {
    const p = (t * 1.4 + i * 0.33) % 1;
    pose(c, 13 + i * 5, -15 + 35 * p, 0.21, () => {
      c.scale(sin(PI * p), sin(PI * p));
      paint(c, blue, [0, -9], [4, -3, 7, 4, 0, 5], [-7, 5, -4, -3, 0, -9]);
      oval(c, white, -1, 0, 1, 2);
    });
  }
  for (let i = 0; i < 2; i++)
    line(
      c,
      orange,
      4,
      [-27 - i * 11, 17],
      [
        -40 - i * 11,
        8,
        -20 - i * 11,
        -4,
        -30 - i * 11 + 3 * wave(t * 2 + i * 0.25),
        -18,
      ],
    );
}
function forecast({ c, t }) {
  const cloud = ease(t, 0.18, 0.44) - ease(t, 0.72, 0.93);
  const rain = ease(t, 0.27, 0.43) - ease(t, 0.69, 0.86);
  const open = ease(t, 0.31, 0.47) - ease(t, 0.76, 0.93);
  const step = wave(t, 3),
    x = -5 + 32 * ease(t, 0.02, 0.95);
  const sx = -36,
    sy = -15 + 3 * cloud;
  rays(c, sx, sy, 8, 14 - 3 * cloud, 2.4, gold, t);
  oval(c, gold, sx, sy, 8);
  if (cloud > 0) {
    pose(c, -42 + 8 * cloud, -13, 0, () => {
      c.globalAlpha *= cloud;
      oval(c, "#9faedf", 0, -3, 12, 11);
      oval(c, "#8397cc", -11, 1, 9);
      oval(c, "#a5b9ed", 12, 1, 9);
      box(c, "#98b1e7", -17, -2, 34, 11, 5);
    });
  }
  if (rain > 0) {
    c.save();
    c.globalAlpha *= rain;
    for (let i = 0; i < 9; i++) {
      const p = (3 * t + i * 0.38) % 1;
      const u = i < 5 ? -46 + 9 * i : 34 + 8 * (i - 5);
      const v = i < 5 ? 22 * p : -23 + 39 * p;
      line(c, "#69c7ff", 2.8, [u, v], [u - 3, v + 6]);
    }
    oval(c, "#4289c8", x - 6, 25, 28 + 5 * rain, 4);
    c.restore();
  }
  pose(c, x, 2 - 1.4 * Math.abs(step), 0.04 * step, () => {
    for (const s of sides) {
      const foot = s * (5 + 4 * step),
        h = 21 - Math.max(0, s * wave(t * 3 + 0.25)) * 3;
      line(c, orange, 3.5, [s * 5, 13], [foot, h], [foot + 6, h]);
    }
    paint(c, gold, [-9, 10], [-24, 8, -25, 1, -26, -1], [-16, 2, -9, 0, -6, 4]);
    oval(c, gold, -5, 10, 16, 10);
    oval(c, "#ffe478", 5, 0, 12);
    oval(c, orange, 17, 2, 8, 3);
    oval(c, navy, 10, -2, 2.6);
    oval(c, white, 10.7, -2.8, 0.9);
    oval(c, "#ff9b64", 5, 3, 3, 1.8);
    pose(c, 8 - 6 * cloud, -2 - 8 * cloud, -0.15 * cloud, () => {
      line(c, navy, 2.3, [-12, -2], [9, -2]);
      box(c, dark, -4, -3, 11, 8 - cloud, 3);
      line(c, ice, 1.5, [2, -1], [0, 2]);
    });
    if (open > 0) {
      c.save();
      c.globalAlpha *= open;
      line(c, cream, 2.8, [-11, -17], [-11, 11], [-12, 17, -16, 13]);
      pose(c, -4, -16, 0.04 * step, () => {
        c.scale(0.16 + 0.84 * open, 1);
        paint(
          c,
          "#ff5269",
          [-29, 2],
          [-22, -15, 21, -15, 29, 2],
          [22, -1, 15, 2],
          [0, -1, -15, 2],
          [-22, -1, -29, 2],
        );
        paint(c, "#fff2ca", [-14, 2], [-5, -24, 9, -8, 14, 2], [0, -1, -14, 2]);
        oval(c, berry, 0, -11, 2.3);
      });
      c.restore();
    }
    oval(c, "#fff3b4", -11, 10, 9, 5, -0.24 - 0.24 * open);
  });
}
function vane({ c, t }) {
  const turnTo = cos(PI * ease(t, 0.54, 0.89));
  line(c, "#8579a7", 5, [0, -10], [0, 24]);
  paint(c, "#cf6062", [-36, 28], [-9, 15], [9, 15], [36, 28]);
  pose(c, 0, 0, 0, () => {
    c.scale(turnTo, 1);
    line(c, gold, 3, [-32, 4], [32, 4]);
    paint(c, orange, [43, 4], [29, -3], [29, 11]);
    paint(
      c,
      gold,
      [-44, -3],
      [-30, -3],
      [-23, 4],
      [-30, 10],
      [-44, 10],
      [-37, 4],
    );
    paint(
      c,
      red,
      [-19, -4],
      [-18, -22, -31, -21, -29, -8],
      [-33, -30, -9, -24, -6, -10],
    );
    line(c, orange, 3, [1, -6], [1, 4]);
    oval(c, gold, 0, -9, 14, 8, -0.19);
    oval(c, red, 9, -22, 7, 5);
    oval(c, orange, 10, -16, 8);
    oval(c, navy, 12, -18, 1.7);
    paint(c, cream, [17, -17], [24, -14], [17, -12]);
    oval(c, cream, 0, 4, 4);
  });
}
function flamingo({ c, t }) {
  const bend = wave(t) * 3.5 + 5 * peak(t, 0.68, 0.18);
  line(c, "#ff7390", 3, [-5, -3], [-5, 24]);
  line(
    c,
    red,
    3,
    [3, 0],
    [10, 11],
    [-9, 10 + bend * 0.65],
    [-13, 14 + bend * 0.65],
  );
  oval(c, teal, -6, 25, 24, 2);
  pose(c, -5, -4, 0.05 * wave(t), () => {
    paint(
      c,
      "#ff75a3",
      [-26, -3],
      [4, -22, 22, -4, 13, 4],
      [9, 12, -12, 12, -26, -3],
    );
    oval(c, "#ffa9be", -6, -1, 13, 6, -0.13);
    line(c, pink, 6, [12, 3], [32, 2, 6, -18 + bend, 25, -15 + bend]);
    oval(c, pink, 26, -14 + bend, 8, 6);
    oval(c, navy, 27, -15 + bend, 1.8);
    paint(
      c,
      cream,
      [31, -15 + bend],
      [41, -13 + bend],
      [38, -6 + bend],
      [31, -9 + bend],
    );
    paint(
      c,
      navy,
      [37, -13 + bend],
      [43, -10 + bend, 37, -2 + bend],
      [35, -8 + bend],
    );
  });
}
function piglet({ c, t }) {
  const bounce = peak(t, 0.2, 0.18) + 0.68 * peak(t, 0.69, 0.18);
  const sink = peak(t, 0.4, 0.11) + 0.76 * peak(t, 0.87, 0.1);
  const splash = peak(t, 0.49, 0.16) + 0.85 * peak(t, 0.93, 0.11);
  const mud = "#b76b49";
  oval(c, mud, 0, 20, 40 + 6 * splash, 7);
  oval(c, "#824341", -3, 20, 32, 4);
  pose(c, 0, 3 - 11 * bounce + 4 * sink, -0.1 * bounce, () => {
    c.scale(1 + 0.07 * sink, 1 - 0.13 * sink);
    line(c, pink, 3, [19, 9], [40, 2, 27, -8, 25, 0], [23, 8, 38, 5, 38, -2]);
    oval(c, "#e16b92", 0, 7, 23, 12);
    mirror(c, () => {
      oval(c, pink, 13, 15, 5, 5);
      paint(
        c,
        pink,
        [8, -10],
        [12, -20, 22, -17 - 2 * bounce],
        [22, -11, 17, -4],
      );
      paint(c, berry, [11, -9], [19, -15], [17, -6]);
    });
    oval(c, "#ffa3c6", 0, -1, 21, 15);
    mirror(c, () => {
      oval(c, navy, 10, -3, 2.4, 3 - 0.9 * sink);
      oval(c, red, 14, 3, 3, 1.8);
    });
    oval(c, "#eb568a", 0, 5, 10, 6);
    for (const x of [-4, 4]) oval(c, berry, x, 5, 1.7, 2.6);
    oval(c, mud, -12, 10, 4 * ease(t, 0.37, 0.45), 2.5);
  });
  mirror(c, () => {
    paint(c, mud, [17, 21], [20, 16, 28, 19 - 18 * splash], [27, 16, 35, 21]);
    oval(
      c,
      "#e69463",
      29 + 5 * splash,
      14 - 21 * splash,
      3 * splash,
      5 * splash,
      0.51,
    );
    oval(c, mud, 36 + 8 * splash, 17 - 11 * splash, 2.5 * splash);
  });
}
function peaPod({ c, t }) {
  const pop = ease(t, 0.05, 0.43) - 0.74 * ease(t, 0.72, 1);
  pose(c, 0, 0, -0.16 + 0.09 * wave(t), () => {
    paint(
      c,
      jade,
      [-43, -5],
      [-21, -13 - 9 * pop, 17, -8 - 8 * pop, 44, -8],
      [16, 29, -27, 25, -43, -5],
    );
    for (let i = -1; i <= 1; i++) {
      const x = i * 20,
        y = 5 - 9 * pop - 6 * peak(t, 0.45 + i * 0.11, 0.16);
      oval(c, lime, x, y, 11);
      for (let s of sides) oval(c, navy, x + s * 4, y, 1.6, 2.4);
      line(c, jade, 1.5, [x - 3, y + 3], [x, y + 6, x + 3, y + 3]);
    }
    paint(
      c,
      "#83ce4d",
      [-43, -5],
      [0, -16 + 38 * pop, 44, -8],
      [30, 26, -30, 26, -43, -5],
    );
    line(c, "#b8ef8a", 2, [-40, -3], [0, -14 + 38 * pop, 40, -6]);
    line(c, lime, 3, [40, -7], [45, -18, 56, -6, 49, -4]);
  });
}
function pricklyPear({ c, t }) {
  const lift = ease(t, 0.05, 0.33);
  const wink = peak(t, 0.72, 0.105);
  pose(c, 0, 9, 0.09 * wave(t), () => {
    const y = -9 - 7 * lift;
    mirror(c, (s) => {
      const grow = ease(t, s > 0 ? 0.15 : 0.23, s > 0 ? 0.37 : 0.51);
      pose(c, 12 + 9 * grow, y + 7 - 4 * grow, 0.86 * grow, () => {
        oval(c, jade, 0, 0, 8 * grow, 14 * grow);
        oval(c, "#86d35b", -1, -2, 6 * grow, 11 * grow);
        for (let i = 0; i < 3; i++)
          oval(
            c,
            cream,
            ((i % 2) * 5 - 3) * grow,
            (i * 5 - 6) * grow,
            1.2 * grow,
          );
      });
    });
    oval(c, jade, 0, y, 16, 18);
    oval(c, "#89d962", 0, y - 1, 14, 17);
    line(c, lime, 2.5, [-11, y - 5], [-8, y - 14, -2, y - 14]);
    oval(c, navy, -6, y, 2, 2.7);
    oval(c, navy, 6, y, 2, 2.7 - 2.3 * wink);
    line(c, navy, 2, [-3, y + 5], [0, y + 9, 3, y + 5]);
    const flower = ease(t, 0.29, 0.51);
    for (let i = 0; i < 5; i++)
      oval(
        c,
        pink,
        9 + 4 * cos((i * turn) / 5),
        y - 14 + 4 * sin((i * turn) / 5),
        3.3 * flower,
      );
    oval(c, gold, 9, y - 14, 3 * flower);
  });
  paint(c, "#cc5847", [-17, 12], [17, 12], [13, 26], [-13, 26]);
  box(c, "#ff985c", -20, 7, 40, 7, 2);
  line(c, cream, 2, [-13, 18], [13, 18]);
}
export default [
  {
    id: "sunset",
    color: "#ff8f60",
    duration: 2580,
    words: {
      es: [
        "atardecer",
        "atardeceres",
        "puesta de sol",
        "ocaso",
        "crepúsculo",
        "puesta del sol",
        "puestas de sol",
        "al caer el sol",
      ],
      ca: [
        "posta de sol",
        "posta del sol",
        "crepuscle",
        "sol ponent",
        "postes de sol",
      ],
      en: ["sunset", "sunsets", "sundown", "afterglow", "twilight"],
      ja: [
        "夕日",
        "ゆうひ",
        "夕焼け",
        "夕やけ",
        "夕焼",
        "ゆうやけ",
        "日暮れ",
        "ひぐれ",
        "夕陽",
      ],
    },
    scenes: [afterglow, saguaros, rooftops, venetian, hills],
  },

  {
    id: "dark",
    color: "#a19cec",
    duration: 2230,
    words: {
      es: ["oscuridad", "oscuro", "oscura", "oscuros", "oscuras", "tinieblas"],
      ca: ["foscor", "fosc", "fosca", "foscos", "fosques", "tenebres"],
      en: [
        "dark",
        "darkness",
        "darker",
        "darkest",
        "pitch black",
        "pitch-black",
      ],
      ja: [
        "暗闇",
        "くらやみ",
        "暗い",
        "くらい夜",
        "闇",
        "やみ",
        "真っ暗",
        "まっくら",
        "くらいよる",
      ],
    },
    scenes: [blink, eclipse, torch],
  },
  {
    id: "shadow",
    color: "#9f89c6",
    duration: 2410,
    words: {
      es: ["sombra", "sombras", "silueta", "siluetas"],
      ca: ["ombra", "ombres", "silueta", "siluetes"],
      en: ["shadow", "shadows", "shadowy", "silhouette", "silhouettes"],
      ja: [
        "影",
        "かげ",
        "人影",
        "ひとかげ",
        "影法師",
        "かげぼうし",
        "日陰",
        "ひかげ",
      ],
    },
    scenes: [rabbitPuppet, chasingShade, hugeShadow, longShadow],
  },
  {
    id: "bright",
    color: "#fff5a8",
    duration: 2150,
    words: {
      es: [
        "brillante",
        "brillantes",
        "brilla",
        "brillas",
        "brillar",
        "brillo",
        "brillan",
        "brillando",
        "brillaba",
      ],
      ca: [
        "brillant",
        "brillants",
        "brilla",
        "brilles",
        "brillar",
        "brillantor",
        "brillen",
        "brillava",
      ],
      en: ["bright", "brightly", "brighter", "brightest", "shining", "radiant"],
      ja: [
        "眩しい",
        "まぶしい",
        "輝く",
        "かがやく",
        "輝いて",
        "かがやいて",
        "明るい",
        "あかるい",
        "輝き",
        "かがやき",
      ],
    },
    scenes: [dazzle, marquee],
  },

  {
    id: "warm",
    color: "#ffa274",
    duration: 2240,
    words: {
      es: [
        "cálido",
        "cálida",
        "cálidos",
        "cálidas",
        "calidez",
        "tibio",
        "tibia",
        "tibios",
        "tibias",
      ],
      ca: [
        "càlid",
        "càlida",
        "càlids",
        "càlides",
        "calidesa",
        "escalfor",
        "tebi",
        "tèbia",
        "tebis",
        "tèbies",
      ],
      en: ["warm", "warmer", "warmth", "warmest", "cozy", "cosy"],
      ja: [
        "暖かい",
        "温かい",
        "あたたかい",
        "温もり",
        "ぬくもり",
        "あったかい",
        "暖かく",
        "温かく",
        "あたたかく",
      ],
    },
    scenes: [cuddleBottle, blanket],
  },
  {
    id: "cold",
    color: "#94e0ff",
    duration: 2070,
    words: {
      es: ["frío", "fría", "fríos", "frías", "escalofrío", "escalofríos"],
      ca: ["fred", "freda", "freds", "fredes", "calfred", "calfreds"],
      en: ["cold", "colder", "coldest", "chilly", "chills", "freezing"],
      ja: [
        "寒い",
        "さむい",
        "冷たい",
        "つめたい",
        "寒さ",
        "さむさ",
        "冷たく",
        "つめたく",
        "冷たさ",
        "つめたさ",
      ],
    },
    scenes: [chatter, mercury, littlePenguin],
  },
  {
    id: "storm",
    color: "#aba0f9",
    duration: 2290,
    words: {
      es: [
        "tormenta",
        "tormentas",
        "tempestad",
        "tempestades",
        "huracán",
        "tornado",
        "huracanes",
        "tornados",
      ],
      ca: [
        "tempesta",
        "tempestes",
        "tempestat",
        "huracà",
        "tornado",
        "huracans",
        "tornados",
      ],
      en: [
        "storm",
        "storms",
        "stormy",
        "tempest",
        "hurricane",
        "tornado",
        "hurricanes",
        "tornadoes",
      ],
      ja: [
        "嵐",
        "あらし",
        "台風",
        "たいふう",
        "暴風",
        "ぼうふう",
        "竜巻",
        "たつまき",
      ],
    },
    scenes: [funnel, squall],
  },

  {
    id: "blue",
    color: "#53aeff",
    duration: 2190,
    words: {
      es: ["azul", "azules", "azulado", "azulada"],
      ca: ["blau", "blava", "blaus", "blaves"],
      en: ["blue", "bluer", "azure", "cobalt blue"],
      ja: [
        "青",
        "あお",
        "青い",
        "あおい",
        "蒼い",
        "ブルー",
        "蒼",
        "群青",
        "ぐんじょう",
      ],
    },
    scenes: [kingfisher, cobaltInk, blueMorpho],
  },
  {
    id: "red",
    color: "#ff4357",
    duration: 2200,
    words: {
      es: ["rojo", "roja", "rojos", "rojas", "carmesí", "escarlata"],
      ca: [
        "vermell",
        "vermella",
        "vermells",
        "vermelles",
        "roig",
        "roja",
        "rojos",
        "roges",
      ],
      en: ["red", "scarlet", "crimson", "ruby red"],
      ja: ["赤", "あか", "赤い", "あかい", "真っ赤", "まっか"],
    },
    scenes: [ladybug, lipstick, hotPepper],
  },
  {
    id: "white",
    color: "#fff9f2",
    duration: 2490,
    words: {
      es: ["blanco", "blanca", "blancos", "blancas", "blancura"],
      ca: ["blanc", "blanca", "blancs", "blanques", "blancor"],
      en: ["white", "whiter", "pure white", "snow-white"],
      ja: ["白", "白い", "しろい", "真っ白", "まっしろ", "純白", "じゅんぱく"],
    },
    scenes: [swan, laundry],
  },
  {
    id: "black",
    color: "#8998bc",
    duration: 2130,
    words: {
      es: ["negro", "negra", "negros", "negras", "azabache"],
      ca: ["negre", "negra", "negres", "atzabeja"],
      en: ["black", "blacker", "jet black", "jet-black"],
      ja: [
        "黒",
        "くろ",
        "黒い",
        "くろい",
        "真っ黒",
        "まっくろ",
        "漆黒",
        "しっこく",
      ],
    },
    scenes: [raven, inkSquid],
  },

  {
    id: "color",
    color: "#f78ea5",
    duration: 2320,
    words: {
      es: [
        "color",
        "colores",
        "colorido",
        "multicolor",
        "de colores",
        "colorida",
        "coloridos",
        "coloridas",
        "multicolores",
      ],
      ca: [
        "color",
        "colors",
        "colorit",
        "multicolor",
        "de colors",
        "colorida",
        "colorits",
        "colorides",
        "multicolors",
      ],
      en: ["color", "colors", "colour", "colours", "colorful", "colourful"],
      ja: ["色", "いろ", "色彩", "しきさい", "カラフル", "彩り", "いろどり"],
    },
    scenes: [palette, chameleon, crayons],
  },
  {
    id: "golden",
    color: "#ffce4a",
    duration: 2270,
    words: {
      es: ["oro", "dorado", "dorada", "dorados", "doradas"],
      ca: ["or", "daurat", "daurada", "daurats", "daurades", "d’or"],
      en: ["gold", "golden", "golden glow"],
      ja: ["金色", "きんいろ", "黄金", "おうごん", "ゴールド", "こがね"],
    },
    scenes: [bullion, goldfish],
  },
  {
    id: "clear",
    color: "#9eeaff",
    duration: 2280,
    words: {
      es: [
        "transparente",
        "transparentes",
        "cristalino",
        "cristalina",
        "cielo despejado",
        "agua clara",
        "aguas cristalinas",
      ],
      ca: [
        "transparent",
        "transparents",
        "cristal·lí",
        "cristal·lina",
        "cel serè",
        "aigua clara",
        "aigües cristal·lines",
      ],
      en: [
        "clear",
        "crystal clear",
        "transparent",
        "clear skies",
        "crystal-clear",
        "clear sky",
      ],
      ja: [
        "透明",
        "とうめい",
        "透き通る",
        "すきとおる",
        "澄んだ",
        "すんだそら",
        "すんだみず",
        "透き通った",
        "すきとおった",
      ],
    },
    scenes: [dew, wiper],
  },

  {
    id: "fog",
    color: "#bfcee7",
    duration: 2440,
    words: {
      es: ["niebla", "neblina", "bruma", "brumas", "nieblas", "neblinas"],
      ca: ["boira", "boires", "boirina", "boirós", "boirosa", "boirines"],
      en: ["fog", "foggy", "mist", "misty", "haze", "hazy"],
      ja: [
        "霧",
        "きりの中",
        "霞",
        "かすみ",
        "靄",
        "きりのなか",
        "朝霧",
        "あさぎり",
      ],
    },
    scenes: [lampMist, shipMist],
  },
  {
    id: "thunder",
    color: "#ffc55e",
    duration: 1930,
    words: {
      es: ["trueno", "truenos", "truena", "tronando", "tronar"],
      ca: ["tro", "trons", "trona", "tronada", "tronar"],
      en: ["thunder", "thunders", "thundering", "thunderclap", "thunderclaps"],
      ja: [
        "雷鳴",
        "らいめい",
        "雷の音",
        "かみなりのおと",
        "雷が鳴る",
        "かみなりがなる",
        "雷が鳴った",
        "かみなりがなった",
      ],
    },
    scenes: [thunderDrum, rattling],
  },
  {
    id: "frost",
    color: "#b8efff",
    duration: 2460,
    words: {
      es: ["escarcha", "escarchado", "escarchada", "helada nocturna"],
      ca: ["gebre", "gebrada", "glaçada", "gelada nocturna"],
      en: ["frost", "frosty", "frosted", "hoarfrost"],
      ja: [
        "霜",
        "霜が降りる",
        "霜柱",
        "しもばしら",
        "しもがおりる",
        "霜が降りた",
        "しもがおりた",
      ],
    },
    scenes: [hoarfrost, frostPane],
  },
  {
    id: "ice",
    color: "#79e0ff",
    duration: 2050,
    words: {
      es: [
        "hielo",
        "hielos",
        "témpano",
        "témpanos",
        "congelado",
        "congelada",
        "carámbano",
        "carámbanos",
        "congelados",
        "congeladas",
      ],
      ca: [
        "glaç",
        "glaçons",
        "glaçó",
        "gel",
        "congelat",
        "congelada",
        "caramell de glaç",
        "congelats",
        "congelades",
      ],
      en: ["ice", "icy", "frozen", "icicle", "icicles"],
      ja: [
        "氷",
        "こおり",
        "氷河",
        "ひょうが",
        "凍る",
        "こおる",
        "氷柱",
        "つらら",
        "凍った",
        "こおった",
      ],
    },
    scenes: [cubes, skate],
  },

  {
    id: "heat",
    color: "#ff8957",
    duration: 2110,
    words: {
      es: [
        "calor",
        "calores",
        "caliente",
        "calientes",
        "sofocante",
        "ola de calor",
      ],
      ca: [
        "calor",
        "calors",
        "calent",
        "calenta",
        "xafogor",
        "calents",
        "calentes",
        "onada de calor",
      ],
      en: [
        "heat",
        "hot",
        "hotter",
        "hottest",
        "heatwave",
        "scorching",
        "heat wave",
      ],
      ja: ["暑い", "あつい", "熱い", "暑さ", "あつさ", "猛暑", "もうしょ"],
    },
    scenes: [eggPan, deskFan, perspire],
  },
  {
    id: "weather",
    color: "#9ad8ff",
    duration: 2520,
    words: {
      es: ["clima", "mal tiempo", "buen tiempo", "pronóstico del tiempo"],
      ca: ["clima", "mal temps", "bon temps", "previsió del temps"],
      en: ["weather", "weather forecast", "bad weather", "good weather"],
      ja: [
        "天気",
        "てんき",
        "空模様",
        "そらもよう",
        "天気予報",
        "てんきよほう",
        "いい天気",
        "いいてんき",
        "悪天候",
        "あくてんこう",
      ],
    },
    scenes: [forecast, vane],
  },
  {
    id: "pink",
    color: "#ff9ac8",
    duration: 2430,
    words: {
      es: [
        "color rosa",
        "rosado",
        "rosada",
        "rosados",
        "rosadas",
        "vestida de rosa",
        "vestido de rosa",
      ],
      ca: [
        "color rosa",
        "rosat",
        "rosats",
        "rosades",
        "vestida de rosa",
        "vestit de rosa",
        "rosada",
      ],
      en: ["pink", "pinkish", "hot pink", "rosy"],
      ja: ["ピンク", "桃色", "ももいろ", "桜色", "さくらいろ"],
    },
    scenes: [flamingo, piglet],
  },
  {
    id: "green",
    color: "#95ee6b",
    duration: 2180,
    words: {
      es: ["verde", "verdes", "verdoso", "verdosa", "verdosos", "verdosas"],
      ca: [
        "verd",
        "verda",
        "verds",
        "verdes",
        "verdós",
        "verdosa",
        "verdosos",
        "verdoses",
      ],
      en: ["green", "greener", "greenest", "emerald green"],
      ja: ["緑", "みどり", "緑色", "みどりいろ", "新緑", "しんりょく"],
    },
    scenes: [peaPod, pricklyPear],
  },
];

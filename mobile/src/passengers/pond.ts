import { passengers } from "./originals";
import { box, dot, oval, path, ramp, sparkle, taper, type Pen } from "../ink";
import type { Portrait } from "./types";

const ink = "#231e3d",
  cream = "#fff8dd";
const { sin, cos } = Math;
const sides = [-1, 1];

function outline(c: Pen, color: string, width: number) {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function reflect(c: Pen, draw: (side: number) => void) {
  for (const d of sides) {
    c.save();
    c.scale(d, 1);
    draw(d);
    c.restore();
  }
}

type Mood = "open" | "delighted" | "resting" | "watching" | "cold";

function eyes(
  c: Pen,
  x: number,
  y: number,
  t: number,
  mood: Mood,
  blush = "#ff9181",
) {
  const blink = Math.pow(Math.max(0, -cos(t * 2.05)), 112);
  reflect(c, () => {
    oval(c, x + 2.35, y + 2.58, 2, 1.04, blush);
    if (mood === "cold") {
      c.lineJoin = "round";
      c.lineCap = "round";
      path(c, ink, [x + 1.36, y - 1.16, x - 1.19, y, x + 1.36, y + 1.16], 1.21);
    } else if (mood === "resting" || mood === "delighted" || blink > 0.91) {
      const curve = mood === "delighted" ? -1 : 1;
      taper(
        c,
        ink,
        x - 1.68,
        y - curve * 0.25,
        x,
        y + 2.2 * curve,
        x + 1.68,
        y - curve * 0.25,
        0.66,
        0.66,
      );
    } else {
      const cy = mood === "watching" ? y - 0.84 : y;
      c.translate(x, cy);
      c.scale(1, 1 - blink * 0.81);
      oval(c, 0, 0, 1.4, 1.82, ink);
      dot(c, -0.42, -0.62, 0.45, "white");
    }
  });
}

function drop(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  path(c, "#3ab9ee", [-r, 0.18, 0, -1.95 * r, r, 0.18]);
  dot(c, 0, 0.1, r, "#3ab9ee");
  oval(c, -0.32 * r, 0, 0.28 * r, 0.48 * r, "white", 0.4);
  c.restore();
}

// The metal changes from warm brass at the silhouette to pale gold in the light.
function gild(c: Pen, x: number, y: number, w: number, h: number, t: number) {
  const g = c.createLinearGradient(x - w, y - h * 0.5, x + w, y + h * 0.5);
  const offset = 0.062 * sin(1.9 * t);
  g.addColorStop(0, "#a14b1e");
  g.addColorStop(0.12, "#ffba1c");
  g.addColorStop(0.26 + offset, "#ffea74");
  g.addColorStop(0.34 + offset, "#fffbd6");
  g.addColorStop(0.43 + offset, "#ffe34c");
  g.addColorStop(0.69, "#ffbd16");
  g.addColorStop(0.84, "#ec7615");
  g.addColorStop(1, "#ffdf58");
  return g;
}

const fringe = [
  0, -10, 10, -12.3, 9, -9, 13.5, -7.6, 10.5, -4, 7, -6, 4.5, -3.6, 0, -6,
];

function kappaHead(c: Pen, t: number, gold = false) {
  const edge = gold ? "#8d3e1c" : "#195943";
  oval(c, 0, 1, 12.2, 10.75, gold ? gild(c, 0, 0.2, 12.5, 9, t) : "#86dc6e");
  outline(c, edge, 1.1);
  if (gold) {
    oval(
      c,
      0,
      1,
      11.5,
      10,
      ramp(c, -8, 9, "#a64d0e", "#d3680d", "#fb9611", "#ac4317"),
    );
    oval(c, 0, 2.15, 10.45, 8.3, gild(c, 0, 1, 12, 5, t));
    oval(
      c,
      0,
      1.9,
      9.8,
      7.4,
      ramp(c, -5, 8, "#ffbb1b", "#ffe350", "#ffcb27", "#ffa511"),
    );
    oval(c, -3.45 + 0.8 * sin(t * 1.9), -2.62, 2.35, 0.68, "#fff9a5", -0.33);
  } else {
    oval(c, 0, 2.2, 9.9, 7.85, "#adf381");
  }
  reflect(c, () => {
    path(c, edge, fringe);
    if (gold) {
      path(
        c,
        "#ffd63f",
        [
          0, -10, 9.22, -11.6, 8.3, -8.7, 12.7, -7.42, 10.35, -4.75, 6.84,
          -6.68, 4.42, -4.25, 0, -6.6,
        ],
      );
      path(c, "#e9740e", [0, -8.3, 6.8, -8.9, 4.42, -4.25, 0, -6.6]);
      path(c, "#cb5c11", [6.84, -6.68, 8.3, -8.7, 10.35, -4.75]);
      path(c, "#fff9af", [10.35, -4.75, 12.7, -7.42, 11.5, -7.78]);
    }
  });
}

function dish(c: Pen, t: number, gold = false) {
  oval(c, 0, -9.85, 8.7, 3.35, gold ? "#8d3e1c" : "#195943");
  oval(
    c,
    0,
    -10.14,
    gold ? 8.12 : 7.65,
    2.57,
    gold ? gild(c, 0, -10, 8, 1, t) : "#ffed9d",
  );
  if (gold) oval(c, 0, -10.48, 6.08, 1.86, "#a44c16");
  oval(
    c,
    0,
    -10.4,
    5.76,
    1.52,
    gold ? ramp(c, -12, -9, "#cc6309", "#ffad0e", "#fff06e") : "#66e5e8",
  );
  oval(
    c,
    2.3 + 0.84 * sin(t * 2.8),
    -10.42,
    1.94,
    0.36,
    gold ? "#ffffd4" : "#e3ffff",
  );
  if (gold) {
    const a = 2.32 + 0.72 * sin(t * 1.9);
    sparkle(
      c,
      7.8 * cos(a),
      -10.1 + 2.2 * sin(a),
      2.48 + 0.62 * cos(t * 3.8),
      "#fff",
    );
    sparkle(c, 10.16, -6.25, 1.25 - 0.64 * cos(t * 3.8), "#fff");
  }
}

function bill(c: Pen, t: number, gold = false) {
  oval(c, 0, 2.96, 5.22, 2.35, gold ? gild(c, 0, 2.8, 5.6, 2, t) : "#ffb72d");
  outline(c, gold ? "#9b4014" : "#9b541e", 0.85);
  taper(
    c,
    gold ? "#9b4014" : "#b46024",
    -3.6,
    2.82,
    0,
    3.47,
    3.6,
    2.82,
    0.37,
    0.37,
  );
  oval(c, -1.22, 1.67, 1.76, 0.39, gold ? "#ffffd8" : "#ffdf6f", -0.08);
}

function cucumber(c: Pen, t: number) {
  c.save();
  c.translate(7.1, 6.24 + 0.52 * sin(t * 3.7));
  c.rotate(0.55 + 0.1 * sin(t * 3.7));
  box(c, -4.7, -2.84, 13.5, 5.68, 2.84, "#136b46");
  taper(c, "#5bc849", -2, -1.46, 2, -1.74, 6.2, -1.33, 0.55, 0.45);
  for (const x of [-0.6, 1.6, 4.2])
    dot(c, x, 0.35 + 0.39 * sin(x), 0.42, "#a2e955");
  oval(c, -3.5, 0, 2.32, 2.74, "#d7ff88");
  outline(c, "#157344", 0.63);
  for (const d of sides)
    oval(c, -3.5 + d * 0.65, -0.14, 0.34, 1.05, "#80c049", d * 0.33);
  c.restore();
  oval(c, 9.45, 6.63 + 0.4 * sin(t * 3.7), 2.55, 1.9, "#8dda68", -0.84);
  outline(c, "#286342", 0.69);
}

function koi(c: Pen, t: number) {
  const swim = sin(3.2 * t);
  c.save();
  c.translate(-0.4 + 0.7 * swim, -12.14 + 0.39 * cos(t * 3.2));
  c.rotate(-0.085 + 0.095 * swim);
  c.save();
  c.translate(-3.32, 0.36);
  c.rotate(0.28 * cos(t * 3.2));
  oval(c, -2, -0.9, 2.66, 1.14, "#fc5436", 0.53);
  oval(c, -1.9, 0.95, 2.53, 1.17, "#ff7335", -0.51);
  c.restore();
  oval(c, 0.62, -0.18, 4.75, 2.75, "#fff7da");
  c.save();
  c.clip();
  dot(c, 2.65, -2.63, 2.05, "#ff4a2e");
  dot(c, -2.36, -0.48, 2.04, "#ff4a2e");
  c.restore();
  dot(c, 3.31, -0.04, 0.73, ink);
  oval(c, -0.13, 1.12, 1.43, 0.82, "#ff792b", -0.55);
  c.restore();
  drop(c, -9.47 - 0.64 * swim, -13 + 0.68 * swim, 0.94, 2.31);
  drop(c, 8.4 + 0.8 * swim, -13.47 + 0.58 * swim, 0.86, -2.35);
}

function onsen(c: Pen, t: number) {
  c.save();
  c.translate(-0.36, -11.78);
  c.rotate(-0.12);
  box(c, -5.32, -1.91, 10.64, 3.47, 1.56, "#cff0fa");
  box(c, -5.58, -0.38, 11.16, 2.41, 1.2, "#85bedb");
  box(c, -5.58, -0.92, 11.16, 2.61, 1.24, "#fffceb");
  box(c, 2.44, -0.87, 0.92, 2.53, 0.3, "#5bb7de");
  c.restore();
  reflect(c, (d) => {
    const wave = sin(t * 2.86 + d);
    taper(
      c,
      "#f8ffffcf",
      11.48,
      -9.3,
      13.56 + wave,
      -11.16,
      11.94,
      -14.05 + wave * 0.48,
      0.69,
      0.35,
    );
  });
  oval(c, 0, 9.95, 18.5, 3.5, "#33bcd1");
  reflect(c, (d) =>
    oval(c, 10.9, 9.1 + 0.51 * sin(2.5 * t + d), 8.5, 3.95, "#85f3f2"),
  );
  const bob = 0.62 * sin(2.5 * t);
  c.save();
  c.translate(-8.32, 4.53 + bob);
  c.rotate(-0.12 + bob * 0.14);
  oval(c, 0, 0, 3.51, 3, "#ff8e14");
  oval(c, -0.18, -0.38, 3.21, 2.5, "#ffbd22");
  oval(c, -1.7, -1.42, 0.95, 0.46, "#fff290", -0.48);
  oval(c, -1.51, -3.33, 1.96, 0.92, "#247e4a", 0.49);
  c.restore();
  oval(c, -8, 7.47 + bob, 5.46, 0.78, "#c4fffe");
  oval(c, 9.14 + bob, 6.94, 3.1, 0.59, "#e5ffff");
}

function kappa(c: Pen, look: number, t: number) {
  if (!look) {
    if (!t) return passengers.kappa(c);
    c.rotate(0.038 * sin(2.1 * t));
    passengers.kappa(c);
    const ripple = sin(2.1 * t);
    c.globalAlpha *= Math.abs(ripple);
    oval(c, 2.62 * ripple, -10.41, 1.88, 0.37, "#eeffff");
    return;
  }
  if (look === 5) return santa(c, t);
  const gold = look === 3;
  if (look === 1) c.rotate(-0.13 + 0.04 * sin(3.7 * t));
  if (look === 2) c.translate(0, 0.92);
  if (look === 4) c.translate(0, 0.35 * sin(t * 2.5));
  kappaHead(c, t, gold);
  if (look === 1) {
    oval(c, -10.3, -9.6, 1.47, 4.3, "#ed4341", -0.72);
    oval(c, -11.73, -7.6, 1.45, 3.4, "#e0323f", -1.41);
    taper(c, "#fff7da", -11.35, -7.62, 0, -3.01, 11.36, -7.62, 1.2, 1.2);
    dot(c, 0, -5.61, 1.67, "#f0323d");
  }
  dish(c, t, gold);
  if (look === 2) koi(c, t);
  const mood =
    look === 1
      ? "delighted"
      : look === 2
        ? "watching"
        : look === 4
          ? "resting"
          : "open";
  eyes(
    c,
    5.8,
    0.1,
    look === 2 ? t + 0.56 : t,
    mood,
    gold ? "#f58021" : "#ff9181",
  );
  bill(c, t, gold);
  if (look === 1) cucumber(c, t);
  if (look === 4) onsen(c, t);
}

function umbrella(c: Pen, t: number) {
  const wind = 0.038 * sin(t * 2.7);
  c.save();
  c.translate(11, 4.2);
  c.rotate(wind);
  taper(c, "#804332", 0, 0, 0.34, -9, -0.76, -15.8, 0.71, 0.67);
  c.translate(-11, -4.2);
  c.beginPath();
  c.moveTo(-14.22, -9.14);
  c.bezierCurveTo(-10.53, -17.12, 9.7, -17.12, 13.66, -9.14);
  c.fillStyle = "#ffbd24";
  c.fill();
  c.beginPath();
  c.moveTo(-5.01, -9.16);
  c.bezierCurveTo(-4.32, -16.95, 3.78, -16.95, 4.45, -9.16);
  c.fillStyle = "#fff3a0";
  c.fill();
  for (const x of [-9.61, -0.28, 9.05])
    oval(
      c,
      x,
      -9.27,
      4.63,
      1.36,
      x < -1 ? "#ffac19" : x > 1 ? "#ff911b" : "#ffde49",
    );
  oval(c, -0.28, -14.91, 0.77, 0.76, "#ff9026");
  oval(c, -6.5, -12.7, 2.06, 0.5, cream, -0.31);
  c.restore();
  for (const d of sides) {
    const cycle = (t * 1.08 + (d < 0 ? 0.15 : 0.62)) % 1;
    c.save();
    c.globalAlpha *= Math.min(1, 4 * cycle, 5 * (1 - cycle));
    drop(c, d * 13.75, -7.9 + 10 * cycle, 0.85, -0.09);
    c.restore();
  }
  oval(c, 10.82, 4.08, 2.57, 1.92, "#76de7b", -0.44);
  outline(c, "#237656", 0.72);
}

function mic(c: Pen, t: number) {
  c.save();
  c.translate(6.78, 0.81 + 0.46 * sin(5.2 * t));
  c.rotate(-0.64 - 0.07 * sin(t * 5.2));
  box(c, -1.52, 0, 3.04, 10.35, 1.46, ink);
  dot(c, 0, -0.4, 3.01, ink);
  dot(c, 0, -0.61, 2.53, "#8acff3");
  box(c, -2.79, -0.75, 5.58, 1.02, 0.5, "#38519a");
  oval(c, -1.08, -2.04, 0.94, 0.44, "white", -0.36);
  oval(c, -0.14, 5.9, 2.6, 1.8, "#9b93fb", -0.06);
  outline(c, "#493974", 0.65);
  c.restore();
  c.save();
  c.translate(-0.16 + 0.29 * sin(5.2 * t), -11 + 0.32 * cos(5.2 * t));
  c.rotate(-0.13);
  dot(c, -0.65, 0.89, 1.36, ink);
  path(
    c,
    ink,
    [
      -0.31, 1.17, -0.31, -3.5, 2.45, -2.68, 2.45, -1.12, 0.59, -1.72, 0.59,
      1.17,
    ],
  );
  c.restore();
}

function crown(c: Pen, t: number) {
  c.save();
  c.translate(0, -7.02 + 0.22 * cos(3.18 * t));
  c.rotate(0.052 * sin(3.18 * t));
  path(
    c,
    ramp(c, -7, 0.36, "#fff59d", "#ffda31", "#f68819"),
    [
      -3.66, 0.1, -4.96, -6.03, -2.04, -3.51, 0, -7.71, 2.04, -3.51, 4.96,
      -6.03, 3.66, 0.1,
    ],
  );
  c.closePath();
  c.lineJoin = "round";
  outline(c, "#9e4e1f", 0.66);
  for (const d of [-1, 0, 1]) {
    const y = d ? -6.03 : -7.71;
    dot(c, d * 4.96, y, 0.91, "#ffd338");
    dot(c, d * 4.96 - 0.24, y - 0.29, 0.35, "#fffde1");
  }
  box(c, -4.02, -0.75, 8.04, 1.36, 0.59, "#ffe97a", "#9e4e1f", 0.5);
  oval(c, 0, -2.03, 1.36, 1.69, "#ed254b");
  outline(c, "#fff495", 0.55);
  dot(c, -0.34, -2.5, 0.43, "#ffd5da");
  c.restore();
}

function frog(c: Pen, look: number, t: number) {
  if (!look) {
    if (!t) return passengers.frog(c);
    const pulse = sin(3.36 * t);
    c.translate(0, 0.47 * pulse);
    c.scale(1 + 0.025 * pulse, 1 - 0.024 * pulse);
    return passengers.frog(c);
  }
  if (look === 5) return watermelon(c, t);
  const rain = look === 1,
    song = look === 2;
  const back = rain ? "#48c37a" : song ? "#9383f6" : "#22b27c";
  const throat = rain ? "#ffed98" : song ? "#ffd0d6" : "#d1ff94";
  const x = rain ? 6.39 : 6.96,
    y = rain ? -3.61 : -6.65;
  const note = sin(5.2 * t);
  if (song) c.rotate(0.085 * cos(2.6 * t));
  for (const d of sides) dot(c, d * x, y, rain ? 4.83 : 5.12, back);
  oval(c, 0, rain ? 3.15 : 2, 12.95, 9.23, back);
  oval(c, 0, rain ? 7.82 : 6.73, 10.11, 5.09, throat);
  for (const d of sides) {
    const px = x * d;
    oval(
      c,
      d * 8.76,
      rain ? 3.32 : 1.65,
      2.08,
      1.11,
      song ? "#ff799d" : "#ffac81",
    );
    dot(c, px, y, rain ? 3.32 : 3.6, "#fff6d6");
    if (song) {
      taper(
        c,
        ink,
        px - 1.81,
        y + 0.57,
        px,
        y - 2.39 - 0.2 * note,
        px + 1.81,
        y + 0.57,
        0.63,
        0.63,
      );
    } else {
      const dx = px - d * 0.34 + (rain ? 0.63 * sin(t * 2.7) : 0);
      const dy = y + 0.4 + (rain ? 0.32 * cos(t * 2.7) : 0);
      dot(c, dx, dy, rain ? 1.78 : 2.18, ink);
      if (rain) dot(c, dx - 0.43, dy - 0.59, 0.54, "white");
      else
        sparkle(
          c,
          dx - 0.32,
          dy - 0.22,
          1.42 + d * 0.32 * sin(t * 3.18),
          "#fffaba",
        );
    }
  }
  if (song) {
    oval(c, -0.68, 1.52, 4.12 + 0.38 * note, 2.77 + 0.79 * note, ink);
    c.save();
    c.clip();
    oval(c, -0.68, 3.85 + 0.33 * note, 3.35, 2.02, "#ff6484");
    c.restore();
    mic(c, t);
  } else if (rain) {
    taper(c, "#163833", -4.59, 1.8, 0, 5.41, 4.59, 1.8, 0.63, 0.63);
    reflect(c, () => {
      oval(c, 7.35, 9.26, 6.54, 3.5, "#ffb710", -0.22);
      oval(c, 6.19, 6.85, 5.34, 1.72, "#ffdd45", -0.19);
    });
    umbrella(c, t);
  } else {
    taper(c, "#163833", -4.7, -0.4, -0.34, 3.06, 4.7, -0.4, 0.63, 0.63);
    reflect(c, () => {
      oval(c, 8.13, 9.15, 7.44, 4.16, "#d72046", -0.32);
      oval(c, 7.13, 5.73, 6.38, 1.75, cream, -0.28);
    });
    dot(c, 0, 6.49, 2.2, "#ffb123");
    dot(c, 0, 6.49, 1.34, "#ff304e");
    crown(c, t);
  }
}

function pompom(c: Pen, t: number) {
  c.save();
  c.translate(0.14, -7.92);
  c.rotate(-0.1);
  oval(c, 0, -2.41, 10.61, 4.05, "#e8354a");
  oval(c, 6.65, -2.11, 3.54, 4.41, "#e8354a", -0.75);
  for (const d of [-2, -1, 0, 1, 2]) {
    taper(
      c,
      "#ff8765",
      4.07 * d,
      -1.39,
      3.8 * d,
      -3.52,
      3.12 * d + 0.21,
      -4.58 + 0.32 * d * d,
      0.45,
      0.23,
    );
  }
  box(c, -11.23, -1.54, 22.46, 3.83, 1.88, "#ffe8b7");
  box(c, -11.12, 0.09, 22.24, 1.02, 0.48, "#f44e48");
  c.translate(9.73 + 0.64 * sin(3.18 * t), -2.47 + 0.61 * cos(3.18 * t));
  dot(c, 0, 0, 2.91, "#fff8de");
  oval(c, 0.68, 0.93, 1.7, 1.21, "#ffe0a8", -0.4);
  c.restore();
}

function cocoa(c: Pen, t: number) {
  c.save();
  c.translate(-7.1, 5.04 + 0.44 * sin(3.18 * t));
  c.rotate(0.04 * sin(3.18 * t));
  const curl = sin(t * 3.18);
  taper(
    c,
    "#fffef1d9",
    -3.49,
    -3.1,
    -5.48 + 0.6 * curl,
    -6.03,
    -4.72,
    -8.13 + 0.5 * curl,
    0.62,
    0.28,
  );
  oval(c, -4.15, 0.95, 2.48, 2.09, "#12827f");
  oval(c, -4.26, 0.99, 1.12, 0.96, cream);
  box(c, -4.19, -1.76, 8.31, 6.53, 1.98, "#10b69d");
  oval(c, 0, -1.58, 4.17, 1.42, "#fffcdd");
  oval(c, 0, -1.56, 3.51, 0.93, "#894434");
  box(c, -2.14, -2.98, 2.21, 1.79, 0.53, "white");
  box(c, 0.31, -2.67, 1.64, 1.46, 0.43, "#ffddd1");
  oval(c, -4.49, 2.44, 2.45, 1.61, "#203352", 0.61);
  c.restore();
}

function skis(c: Pen) {
  for (const d of sides) {
    c.save();
    c.translate(11.41 * d, -1.1);
    c.rotate(0.23 * d);
    box(c, -1.66, -11.43, 3.32, 27.2, 1.66, "#ef4344");
    path(c, "#fff1c9", [-1.66, -8.03, 1.66, -9.31, 1.66, -7.62, -1.66, -6.31]);
    path(c, "#ffbf20", [-1.66, -5.6, 1.66, -6.91, 1.66, -5.22, -1.66, -3.9]);
    c.restore();
  }
}

function goggles(c: Pen, t: number) {
  c.save();
  c.beginPath();
  c.rect(-13, -17, 26, 13.66);
  c.clip();
  oval(c, 0, -6.81, 11.8, 7.48, "#ffb416");
  c.save();
  c.clip();
  box(c, -3.48, -14.4, 4.92, 6.4, 0.26, "#fff6d7");
  box(c, -0.33, -14.4, 1.48, 6.4, 0.26, "#e84840");
  c.restore();
  c.restore();
  reflect(c, () => {
    box(c, 8.9, -10.23, 3.55, 5.44, 1.46, "#f27c15");
    oval(c, 10.43, -4.46, 1.82, 4.86, "#ffb416", 0.24);
  });
  for (const color of [
    ink,
    ramp(c, -11, -4.5, "#433485", "#7555da", "#ff78be"),
  ]) {
    c.save();
    if (color !== ink) {
      c.translate(0, -1.56);
      c.scale(0.91, 0.8);
    }
    c.beginPath();
    c.moveTo(-10.38, -8.31);
    c.quadraticCurveTo(-10.38, -11.94, -6.73, -11.94);
    c.lineTo(6.73, -11.94);
    c.quadraticCurveTo(10.38, -11.94, 10.38, -8.31);
    c.bezierCurveTo(10.38, -2.08, 5.78, -2.11, 2.85, -4.48);
    c.quadraticCurveTo(0, -6.92, -2.85, -4.48);
    c.bezierCurveTo(-5.78, -2.11, -10.38, -2.08, -10.38, -8.31);
    c.fillStyle = color;
    c.fill();
    if (color !== ink) {
      c.clip();
      c.translate(1.18 * sin(t * 3.57), 0);
      for (const x of [-7, -3.87, 5.17]) {
        const w = x === -3.87 ? 1.21 : 2.47;
        path(c, "#ffffff99", [
          x,
          -12,
          x + w,
          -12,
          x + w - 5.7,
          -3,
          x - 5.7,
          -3,
        ]);
      }
    }
    c.restore();
  }
}

function ice(c: Pen, t: number) {
  const slab = [
    -13.91, -11.56, -10.52, -14.79, 9.45, -14.79, 13.91, -11.36, 13.91, 6.46,
    11.73, 10, -11.75, 10, -13.91, 6.46,
  ];
  path(c, "#65f2ff20", slab);
  c.closePath();
  outline(c, "#d7ffff", 0.95);
  path(
    c,
    "#9de8ffba",
    [
      -13.91, -11.56, -10.52, -14.79, 9.45, -14.79, 13.91, -11.36, 10.55, -10.4,
      -10.42, -10.4,
    ],
  );
  path(
    c,
    "#64cbffb8",
    [-13.8, -11.56, -10.42, -10.4, -10.42, 10.5, -13.8, 10.5],
  );
  path(c, "#8de2ffc0", [13.8, -11.36, 10.55, -10.4, 10.55, 8.5, 13.8, 8.5]);
  c.save();
  box(c, -10.42, -10.4, 20.97, 19.4, 0.88, "#b6ffff16");
  c.clip();
  const s = 1.67 * sin(t * 1.95);
  path(c, "#ffffff52", [-5 + s, -11, -0.9 + s, -11, -15 + s, 6, -19 + s, 6]);
  path(c, "#ffffff56", [10 + s, -4, 11.1 + s, -3, 2.5 + s, 8.5, 0.3 + s, 8.5]);
  c.restore();
  path(
    c,
    "#e8ffff",
    [
      -10.6, -10.9, 11, -10.9, 10.4, -10.1, 8.5, -10.1, 7.92, -6.83, 6.9, -10.1,
      -5.6, -10.1, -6.29, -8.38, -6.8, -10.1, -8.04, -10.1, -9.31, -4.54,
    ],
  );
  path(
    c,
    "#ecffff",
    [
      -13.9, 1.54, -10.42, 0.48, -10.42, 1.46, -7.1, 4.21, -10.91, 2.47, -11.39,
      1.52,
    ],
  );
  path(
    c,
    "#f7ffff",
    [
      13.77, -4.06, 11.24, -3.3, 9.1, -5.14, 9.8, -3.36, 8.24, -2.12, 11.15,
      -2.31,
    ],
  );
  sparkle(c, 10.48, -10.59, 1.98 + 0.45 * cos(3.9 * t), "#ffffff");
}

function snowman(c: Pen, t: number) {
  c.save();
  c.translate(9.4, 2.52 + 0.41 * sin(t * 3.48));
  c.rotate(0.16 + 0.08 * sin(t * 3.48));
  dot(c, 0.26, 4.14, 4.97, "#d1ecff");
  oval(c, 0.31, 2.22, 4.08, 1.1, "#f23343");
  dot(c, 0, -1.4, 4.02, "white");
  for (const d of sides) dot(c, 1.5 * d - 0.33, -1.66, 0.59, ink);
  path(c, "#ff8620", [-0.22, -0.77, -3.04, 0.11, -0.22, 0.3]);
  c.rotate(0.12);
  box(c, -2.22, -7.21, 4.59, 2.74, 0.54, "#26bca7");
  box(c, -2.83, -5.51, 5.87, 1.29, 0.51, "#0c837c");
  c.restore();
  oval(c, 7.83, 6.58 + 0.24 * sin(t * 3.48), 4.5, 1.69, "#203352", -0.27);
}

function penguin(c: Pen, look: number, t: number) {
  if (!look) {
    if (!t) return passengers.penguin(c);
    const waddle = sin(t * 3.81);
    c.translate(0, 0.51 * waddle * waddle);
    c.rotate(0.092 * waddle);
    return passengers.penguin(c);
  }
  if (look === 5) return present(c, t);
  const skiing = look === 2,
    frozen = look === 3,
    hug = look === 4;
  if (skiing) skis(c);
  if (frozen) box(c, -13.79, -13.98, 27.58, 24.43, 3.56, "#4396cc");
  c.save();
  if (skiing) c.rotate(0.11 * cos(3.57 * t));
  if (frozen) c.translate(0.36 * sin(32.67 * t), -0.26 * sin(25 * t));
  if (hug) {
    c.translate(-2.99, 0.25);
    c.rotate(0.159 + 0.03 * sin(t * 3.48));
  }
  oval(c, 0, 1, 11.55, 13.62, "#203352");
  reflect(c, () => oval(c, 3.51, 2.18, 6.18, 9.64, frozen ? "#ecfcff" : cream));
  if (hug) {
    c.beginPath();
    c.moveTo(-9, -5.34);
    c.bezierCurveTo(-9.05, -16.26, 9.05, -16.26, 9, -5.34);
    outline(c, "#ff94a9", 1.46);
    reflect(c, () => oval(c, 8.72, -6.09, 2.95, 3.4, "#fb7488"));
  } else if (skiing) goggles(c, t);
  else if (!frozen) pompom(c, t);
  eyes(
    c,
    4.1,
    -0.23,
    skiing ? t * 0.87 + 0.77 : t * 1.07 - 0.32,
    hug ? "delighted" : frozen ? "cold" : "open",
    frozen ? "#b28fea" : "#ff9181",
  );
  const chattering = frozen ? 0.34 * sin(t * 28.9) : 0;
  path(c, "#ff932b", [-3.32, 2.36, 0, 0.8, 3.32, 2.36, 0, 5.25 + chattering]);
  if (frozen || skiing)
    path(c, "#8f4127", [-2.31, 2.53, 2.31, 2.53, 0, 3.25 + chattering]);
  oval(
    c,
    0,
    8.35,
    10.36,
    2.3,
    skiing ? "#10b9bd" : hug ? "#fb516c" : "#e64043",
    0.08,
  );
  if (look === 1) cocoa(c, t);
  c.restore();
  if (frozen) ice(c, t);
  if (hug) snowman(c, t);
}

function snorkel(c: Pen, t: number) {
  box(c, -11.65, -2.98, 23.3, 3.92, 1.26, "#16789e");
  box(c, -10.52, -5.32, 21.04, 9.53, 4.55, "#116093");
  box(c, -10.08, -5.01, 20.16, 8.57, 4.03, "#41eee4");
  box(c, -8.87, -3.93, 17.74, 6.79, 3.29, "#bdffff");
  c.save();
  c.clip();
  c.translate(0.77 * sin(t * 2.4), 0);
  for (const x of [-6.96, 0.72, 2.65, 9.94])
    path(c, "#ffffffbc", [
      x,
      -4.1,
      x + 1.31,
      -4.1,
      x - 2.73,
      3.12,
      x - 4.04,
      3.12,
    ]);
  c.restore();
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  path(c, "#b32b37", [3.61, 4.16, 8.69, 4.16, 12.03, 0.78, 12.03, -8.15], 3.39);
  path(c, "#ff503b", [3.6, 3.92, 8.62, 3.92, 11.81, 0.77, 11.81, -8.3], 2.56);
  c.restore();
  box(c, 10.03, -10.19, 3.99, 3.45, 0.81, "#fff5d9");
  box(c, 10.03, -10.06, 3.99, 1.76, 0.55, "#ff503b");
  box(c, 1.31, 2.55, 4.08, 3.32, 1.5, ink);
  for (const d of sides) {
    const p = (t * 0.83 + (d === 1 ? 0.72 : 0.21)) % 1;
    const x = -12.14 + 0.62 * sin(6.28 * p);
    const y = -0.06 - 14.25 * p;
    c.save();
    c.globalAlpha *= Math.min(1, p * 5, (1 - p) * 4);
    dot(c, x, y, 1.14 + 0.78 * p, "#aaf8fe77");
    outline(c, "#eaffff", 0.4);
    dot(c, x - 0.48, y - 0.48, 0.34, "#fff");
    c.restore();
  }
}

function rainHood(c: Pen, t: number) {
  oval(c, 0, -0.6, 13.7, 13.29, "#d12647");
  oval(c, 0, -1.97, 13.4, 11.97, "#ff4558");
  oval(c, 0, 1, 11.6, 10.09, "#b5253b");
  c.save();
  c.beginPath();
  c.ellipse(0, -1.97, 13.4, 11.97, 0, 0, Math.PI * 2);
  c.clip();
  for (const d of sides) {
    dot(c, 5.23 * d, -11.04, 1.17, cream);
    dot(c, 10.13 * d, -7.91, 1.24, cream);
    dot(c, 12.61 * d, -2.91, 1.12, cream);
  }
  dot(c, 0, -12.19, 1.11, cream);
  c.restore();
  oval(c, 0, 1.45, 10.78, 9.34, "#ffdf43");
  for (const d of sides) {
    const p = (t * 0.81 + (d > 0 ? 0.76 : 0.32)) % 1;
    c.save();
    c.globalAlpha *= Math.min(1, 6 * p, 5 * (1 - p));
    drop(c, d * (10.53 + p * 4.28), -13.21 + p * 10.09, 1.06, -0.32 * d);
    c.restore();
  }
  reflect(c, () => {
    oval(c, 7.03, 8.91, 7.1, 3.44, "#e63347", -0.25);
    oval(c, 5.37, 7.71, 5.33, 1.56, "#ff7182", -0.23);
  });
}

function weatherDoll(c: Pen, t: number) {
  c.save();
  c.translate(-9.72, -4.06);
  c.rotate(0.04 + 0.13 * cos(4.38 * t));
  box(c, -0.35, 0.32, 0.7, 5.05, 0.3, "#ffcb48");
  dot(c, 0, 0, 0.99, "#ffbe12");
  path(c, "#f5feff", [-0.92, 6.7, -3.18, 11.36, 3.18, 11.36, 0.92, 6.7]);
  box(c, -2.25, 6.69, 4.5, 1.5, 0.74, "#ef394d");
  dot(c, 0, 4.69, 2.51, "#fffcf0");
  for (const d of sides) dot(c, d * 0.93, 4.6, 0.41, ink);
  taper(c, ink, -0.79, 5.54, 0, 6.21, 0.79, 5.54, 0.18, 0.18);
  c.restore();
}

function hatch(c: Pen, t: number) {
  c.save();
  c.translate(-2.31, -8.12 - 0.61 * sin(3.9 * t));
  c.rotate(-0.22 + 0.14 * sin(t * 3.9));
  c.beginPath();
  c.moveTo(-8.15, 1.94);
  c.bezierCurveTo(-7.54, -8.89, 7.02, -8.8, 8.17, 0.94);
  for (const [x, y] of [
    [5.35, -0.4],
    [3.66, 2.37],
    [0.62, -0.04],
    [-1.48, 2.84],
    [-4.27, -0.2],
    [-6.12, 2.45],
  ])
    c.lineTo(x, y);
  c.closePath();
  c.fillStyle = ramp(c, -5.93, 2.45, "#fffcec", "#fffaf8", "#bbf1ff");
  c.fill();
  c.lineJoin = "round";
  outline(c, "#6874bb", 0.53);
  oval(c, -4.74, -2.53, 1.67, 1.29, "#5dcde4", -0.84);
  dot(c, 1.61, -2.6, 1.77, "#c3a2ff");
  dot(c, 5.08, -2.12, 0.81, "#f894a2");
  dot(c, -1.28, -4.42, 0.76, "#f894a2");
  c.restore();
  path(
    c,
    ramp(c, 4.3, 10, "#fffef4", "#bcedff"),
    [
      -12.36, 3.06, -8.18, 5.55, -5.69, 3.9, -2.21, 6.39, 1.09, 4.72, 4.58,
      6.44, 8.4, 3.89, 10.66, 5.15, 12.36, 3.16, 10.32, 12.39, -10.34, 12.39,
    ],
  );
  outline(c, "#6874bb", 0.52);
  dot(c, -4.88, 7.63, 1.35, "#c3a2ff");
  dot(c, 8.38, 6.83, 1.19, "#5dcde4");
  reflect(c, (d) => {
    oval(
      c,
      10.44,
      3.02 - d * 1.18 * sin(5.83 * t),
      3.9,
      1.89,
      "#ffb822",
      -0.56 - 0.31 * d * sin(5.83 * t),
    );
  });
}

function chick(c: Pen, look: number, t: number) {
  if (!look) {
    if (!t) return passengers.chick(c);
    const chirp = Math.pow(Math.max(0, sin(t * 2.48)), 3);
    c.translate(0, -0.54 * chirp * sin(t * 11.7));
    c.rotate(0.066 * sin(t * 2.48));
    passengers.chick(c);
    if (chirp > 0.06) {
      oval(
        c,
        0,
        2.88,
        2.28,
        0.38 + 0.91 * chirp * Math.abs(sin(t * 11.7)),
        "#a74221",
      );
    }
    return;
  }
  if (look === 5) return hanami(c, t);
  const dive = look === 1,
    rain = look === 2;
  if (dive) {
    c.rotate(-0.095 + 0.063 * sin(2.4 * t));
    c.translate(0, 0.26 * sin(2.4 * t));
  }
  if (rain) {
    c.rotate(-0.049 * cos(4.38 * t));
    rainHood(c, t);
  } else {
    if (dive) {
      oval(c, -2.5, -10.2, 2.25, 4.63, "#ff9f24", -0.58 + 0.23 * sin(2.4 * t));
      oval(c, 1.35, -10.3, 2.1, 4.18, "#ffbe24", 0.62 + 0.21 * sin(2.4 * t));
    }
    oval(c, 0, 1.1, 11.84, 11.4, "#ffdf43");
    if (dive) snorkel(c, t);
    else hatch(c, t);
  }
  if (dive) {
    for (const d of sides) {
      const x = 4.26 * d + 0.62 * sin(2.4 * t);
      oval(c, x, -0.53, 1.48, 1.87, ink);
      dot(c, x - 0.52, -1.13, 0.48, "white");
    }
  } else
    eyes(
      c,
      rain ? 4.21 : 4.71,
      -0.73,
      t * 0.81 + 0.42,
      rain ? "open" : "delighted",
    );
  const y = dive ? 4.14 : 2.48;
  oval(c, 0, y, 3.54, 2.04, "#ff7c18");
  taper(c, "#c15720", -2.08, y, 0, y + 0.83, 2.08, y, 0.36, 0.36);
  if (rain) weatherDoll(c, t);
}

// Seasonal passengers keep the same silhouettes as their regular counterparts.
function santa(c: Pen, t: number) {
  const laugh = sin(6.22 * t);
  c.translate(0, 0.29 * laugh);
  c.rotate(0.037 * sin(3.11 * t));
  kappaHead(c, t);
  reflect(c, () => {
    oval(c, 9.53, 8.32, 4.63, 3.18, "#d91e3c", 0.47);
    dot(c, 7.07, 6.39, 2.77, "#fff7e1");
    dot(c, 4.25, 7.27, 3.38, "#fff7e1");
  });
  oval(c, 0, 7.34, 5.27, 4.18, "#fff7e1");
  eyes(c, 5.8, 0.09, t, "delighted");
  reflect(c, () => {
    taper(c, "white", 4.37, -2.9, 5.44, -3.59, 7.04, -2.96, 0.62, 0.44);
    oval(c, 5.49, 4.55 + 0.33 * laugh, 3.59, 1.48, "#fff", 0.18 * laugh);
  });
  bill(c, t);
  c.save();
  c.rotate(-0.081);
  c.beginPath();
  c.moveTo(-9.13, -7.8);
  c.bezierCurveTo(-8.04, -17.19, 8.39, -18.77, 11.54, -7.32);
  c.quadraticCurveTo(8.83, -10.02, 8.31, -7.29);
  c.fillStyle = "#f82c39";
  c.fill();
  taper(c, "#fd7763", -5.64, -10.14, -4.48, -13.09, -0.94, -13.24, 0.68, 0.28);
  path(c, "#ba153b", [5.91, -11.74, 11.03, -8.03, 8.69, -6.16]);
  box(c, -10.09, -9.95, 19.6, 3.61, 1.72, "#ffe7bf");
  box(c, -10.17, -10.34, 19.65, 3.4, 1.68, "#fffaf1");
  dot(c, 11.19 + 0.54 * sin(3.11 * t), -6.2 + 0.72 * laugh, 2.56, "#fffaf1");
  oval(c, -7.49, -10.1, 2.11, 1.03, "#087552", 0.65);
  oval(c, -5.86, -10.55, 1.12, 1.88, "#18a055", 0.29);
  dot(c, -6.21, -9, 1.03, "#fc3544");
  c.restore();
}

function watermelon(c: Pen, t: number) {
  const bob = 0.56 * sin(t * 3.39);
  c.translate(0, -0.32 + 0.21 * bob);
  reflect(c, () => dot(c, 6.88, -6.21, 5.05, "#48b974"));
  oval(c, 0, 1.98, 12.93, 9.36, "#48b974");
  oval(c, 0, 6.17, 10.34, 4.48, "#ffef9a");
  reflect(c, () => {
    dot(c, 6.88, -6.21, 3.52, cream);
    taper(c, ink, 5.18, -5.79, 6.88, -8.92, 8.58, -5.79, 0.65, 0.65);
    oval(c, 9.14, 0.19, 2.07, 1.13, "#fe8d6b");
    oval(c, 10.25, 7.13, 4.22, 5.59, "#205aae", 0.63);
  });
  // A twisted festival headband with two loose ends.
  c.save();
  c.translate(-8.57, -10.11);
  c.rotate(0.23 * bob);
  oval(c, -2.15, -1.56, 3.41, 1.03, "#ff4e3a", 0.72);
  oval(c, -3.09, 0.45, 2.89, 1.04, "#ff4e3a", -0.18);
  c.restore();
  c.beginPath();
  c.moveTo(-10.16, -10.02);
  c.quadraticCurveTo(0.14, -13.04, 10.21, -10.02);
  c.lineCap = "round";
  outline(c, "#fffced", 2.73);
  for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) {
    const y = -11.54 + 0.015 * x * x;
    path(c, "#ef3a3c", [x - 0.99, y + 0.78, x + 0.29, y - 0.86], 1.08);
  }
  taper(c, "#17372d", -3.87, -0.75, 0, 2.35, 3.87, -0.75, 0.59, 0.59);
  c.save();
  c.translate(0, 1.35 + bob);
  c.rotate(0.052 * cos(t * 3.39));
  for (const [rx, ry, color] of [
    [10.8, 7.69, "#0e7556"],
    [9.95, 6.7, "#e6ff98"],
    [9.16, 5.83, "#ff3857"],
  ] as const) {
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    c.fillStyle = color;
    c.fill();
  }
  for (const x of [-6.45, -3.48, 0, 3.48, 6.45])
    oval(c, x, 2.99 - 0.04 * x * x, 0.43, 0.83, ink, -0.086 * x);
  reflect(c, () => {
    oval(c, 9.12, 3.01, 2.46, 1.91, "#78db79", -0.68);
    outline(c, "#197458", 0.58);
  });
  c.restore();
}

function present(c: Pen, t: number) {
  const bounce = (1 - cos(3.23 * t)) * 0.5;
  c.save();
  c.translate(0, -0.81 + 1.83 * bounce);
  c.rotate(-0.077 + 0.046 * sin(3.23 * t));
  c.scale(0.914, 0.839);
  oval(c, 0, 1, 11.55, 13.62, "#203352");
  reflect(c, () => oval(c, 3.51, 2.18, 6.18, 9.64, cream));
  eyes(c, 4.1, -0.74, t, "delighted");
  path(c, "#ff8e2d", [-3.45, 1.62, 0, -0.06, 3.45, 1.62, 0, 4.48]);
  path(c, "#a43c2b", [-2.36, 1.64, 2.36, 1.64, 0, 3.33 - 0.73 * bounce]);
  c.restore();
  box(c, -12.55, 3.67, 25.1, 7.18, 0.82, "#d8193c");
  box(c, -12.55, 4.61, 25.1, 5.54, 0.61, "#ff3945");
  box(c, -2.39, 3.67, 4.78, 7.44, 0.16, "#ffc826");
  box(c, -1.93, 3.67, 0.83, 7.44, 0.12, "#ffeb7c");
  reflect(c, () =>
    oval(c, 8.81, 3.68 + 0.18 * bounce, 2.26, 1.83, "#203352", -0.48),
  );
  c.save();
  c.translate(-0.58, -9.25 + bounce * 1.58);
  c.rotate(-0.139 + 0.112 * sin(3.23 * t));
  reflect(c, () => {
    oval(c, 3.46, -3.17, 4.16, 1.97, "#ffca1d", -0.32);
    oval(c, 3.91, -3.1, 2.35, 0.91, "#ec841e", -0.32);
  });
  box(c, -11.83, -1.47, 23.66, 3.62, 0.86, "#c31e3b");
  box(c, -11.83, -1.73, 23.66, 3.04, 0.72, "#ff3945");
  box(c, -2.45, -1.73, 4.9, 3.82, 0.23, "#ffcf33");
  box(c, -1.88, -1.73, 0.86, 3.82, 0.18, "#ffec74");
  dot(c, 0, -2.39, 2.14, "#ffed70");
  c.restore();
}

function blossom(c: Pen, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(0.24 * sin(t * 3.1));
  for (let i = 0; i < 5; i++) {
    c.rotate((2 * Math.PI) / 5);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-3.12, -2.19, -1.42, -5.76, -0.57, -4.61);
    c.lineTo(0, -3.96);
    c.lineTo(0.57, -4.61);
    c.bezierCurveTo(1.42, -5.76, 3.12, -2.19, 0, 0);
    c.fillStyle = "#ff97bc";
    c.fill();
  }
  dot(c, 0, 0, 1.62, "#ff5686");
  dot(c, 0, 0, 0.9, "#ffec87");
  c.restore();
}

function hanami(c: Pen, t: number) {
  c.save();
  c.translate(2.25, 0);
  c.rotate(-0.092 + 0.045 * sin(t * 2.98));
  oval(c, -2.5, -10.2, 2.25, 4.63, "#ff9f24", -0.58);
  oval(c, 1.35, -10.3, 2.1, 4.18, "#ffbe24", 0.62);
  oval(c, 0, 1.12, 11.62, 11.37, "#ffdf43");
  eyes(c, 4.57, -0.69, t * 0.94 + 0.18, "open");
  oval(c, 0, 2.53, 3.52, 2.09, "#ff7c18");
  taper(c, "#bf481d", -2.09, 2.47, 0, 3.56, 2.09, 2.47, 0.37, 0.37);
  oval(c, 8.25, -6.62, 3.53, 1.47, "#5fb852", -0.74);
  blossom(c, 5.87, -8.4, t);
  c.restore();
  const p = (t * 0.39 + 0.24) % 1;
  c.save();
  c.globalAlpha *= Math.min(1, 7 * p, 7 * (1 - p));
  oval(
    c,
    -10.04 + 3 * sin(p * 5.86),
    -15.36 + 11.35 * p,
    1.74,
    0.98,
    "#ffc5dc",
    -p * 6.28,
  );
  c.restore();
  c.save();
  c.translate(-7.38, 5.04 + 0.36 * sin(t * 2.98));
  c.rotate(-0.32 + 0.058 * cos(t * 2.98));
  box(c, -0.5, -12.89, 1, 18.98, 0.45, "#915338");
  for (const [y, color, shadow] of [
    [-9.08, "#ff98b4", "#d43f77"],
    [-4.63, "#fff6e3", "#e7c5a2"],
    [-0.18, "#a5df4a", "#459843"],
  ] as const) {
    dot(c, 0, y, 2.64, shadow);
    dot(c, 0, y - 0.23, 2.44, color);
    oval(c, -0.91, y - 1.26, 0.81, 0.4, "#fffdeb", -0.57);
  }
  c.restore();
  oval(c, -5.38, 6.88, 3.71, 1.69, "#ffae20", -0.17);
}

export const batch = [
  {
    id: "kappa",
    name: "Kappa",
    variants: [
      "Un mordisco más",
      "Koi a bordo",
      "Kappa dorado",
      "Baño de yuzu",
    ],
    festive: "Papá Kappa",
    draw: kappa,
  },
  {
    id: "frog",
    name: "Rana",
    variants: [
      "Bajo el paraguas",
      "Karaoke en el estanque",
      "Príncipe de la charca",
    ],
    festive: "Sandía de feria",
    draw: frog,
  },
  {
    id: "penguin",
    name: "Pingüino",
    variants: [
      "Chocolate caliente",
      "Salto de esquí",
      "¡Congelado!",
      "Abrazo de nieve",
    ],
    festive: "Sorpresa de Navidad",
    draw: penguin,
  },
  {
    id: "chick",
    name: "Pollito",
    variants: ["Primer chapuzón", "Que salga el sol", "Fuera del cascarón"],
    festive: "Dango bajo los cerezos",
    draw: chick,
  },
] as const satisfies readonly Portrait[];

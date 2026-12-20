import type { Portrait } from "./types";
import { passengers } from "./originals";
import {
  box,
  dot,
  oval,
  path,
  ramp,
  sparkle,
  taper,
  type Paint,
  type Pen,
} from "../ink";

const ink = "#231e3d",
  ivory = "#fff4d4",
  gold = "#ffca39",
  red = "#ec3842";
const wave = Math.sin;

function place(c: Pen, x: number, y: number, angle: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  draw();
  c.restore();
}

function sides(c: Pen, draw: (d: number) => void) {
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    draw(d);
    c.restore();
  }
}

function fill(c: Pen, color: Paint) {
  c.fillStyle = color;
  c.fill();
}

function line(c: Pen, color: Paint, weight: number) {
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = weight;
  c.strokeStyle = color;
  c.stroke();
}

function arc(
  c: Pen,
  color: Paint,
  weight: number,
  x: number,
  y: number,
  cx: number,
  cy: number,
  endX: number,
  endY: number,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(cx, cy, endX, endY);
  line(c, color, weight);
}

function blink(t: number) {
  return wave(1.67 * t - 1.1) > 0.993;
}

function eye(c: Pen, x: number, y: number, closed: boolean, color = ink) {
  if (closed)
    arc(c, color, 1.19, x - 1.65, y + 0.4, x, y - 1.82, x + 1.65, y + 0.4);
  else {
    oval(c, x, y, 1.45, 1.85, color);
    dot(c, x - 0.4, y - 0.58, 0.49, "#fff");
  }
}

function cheek(c: Pen, x: number, y: number, color = "#ff9081") {
  oval(c, x, y, 1.94, 1.11, color);
}

function paw(
  c: Pen,
  x: number,
  y: number,
  angle: number,
  coat: string,
  shadow: string,
) {
  oval(c, x, y - 0.5, 2.65, 3.3, shadow, angle);
  oval(c, x, y, 2.53, 3.22, coat, angle);
}

// The notch at the top of each petal distinguishes cherry blossom from plum.
function blossom(c: Pen) {
  for (let i = 0; i < 5; i++) {
    c.rotate(Math.PI * 0.4);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-4.4, -3, -1.7, -6.3, 0, -4.37);
    c.bezierCurveTo(1.7, -6.3, 4.4, -3, 0, 0);
    fill(c, ramp(c, -5, -0.4, "#ff87ac", "#ed3366"));
  }
  dot(c, 0, 0, 1.74, gold);
  dot(c, -0.43, -0.55, 0.65, ivory);
}

function rabbit(c: Pen, look: number, t: number) {
  if (!look) {
    const hop = wave(1.86 * t) ** 6;
    c.rotate(0.023 * wave(1.86 * t));
    c.translate(0, -0.85 * hop);
    c.scale(1 + 0.015 * hop, 1 - 0.025 * hop);
    return passengers.rabbit(c);
  }
  if (look === 5) return easter(c, t);
  const sakura = look === 1,
    mochi = look === 2,
    moon = look === 3,
    dango = look === 4;
  const coat = moon
    ? "#a79bfd"
    : sakura
      ? "#ffe6ed"
      : dango
        ? "#ffda9e"
        : ivory;
  const lining = moon ? "#6255bb" : dango ? "#bc663f" : "#fc90a3";
  const sway = wave(t * 2.5);
  if (moon) {
    c.beginPath();
    c.moveTo(-3.1, -14.6);
    c.bezierCurveTo(-17, -16.3, -19.6, 5, -5.1, 6.8);
    c.lineTo(0.4, 2.4);
    c.bezierCurveTo(-9, 2, -12.3, -9.3, -3.1, -14.6);
    fill(c, ramp(c, -14, 6, "#fff38b", "#ffb424"));
    oval(c, -10.9, -9.8, 0.7, 1.9, ivory, 0.67);
  }
  const x = moon ? 2.8 : mochi || dango ? -2.4 : 0.55;
  place(
    c,
    x,
    mochi ? -0.57 + 0.45 * sway : 0,
    (sakura ? 0.12 : dango ? -0.1 : 0) + 0.025 * sway,
    () => {
      sides(c, (d) => {
        const flop = (sakura && d < 0) || (dango && d < 0) || (mochi && d > 0);
        const lean = flop ? (mochi ? -0.3 : dango ? 0.7 : 0.81) : 0.25;
        place(c, 3.9, -4.6, lean + 0.08 * wave(t * 3.7 + d), () => {
          if (mochi || (dango && d < 0)) c.scale(1, 0.89);
          else if (dango || moon) c.scale(1, 0.96);
          oval(c, 0, -4.6, 3.36, 6.34, coat);
          oval(c, 0, -5, 1.47, 4.32, lining);
        });
      });
      oval(c, 0, 2.04, 10.92, 10.34, coat);
      if (sakura) place(c, -7, -7.15, 0.18 * sway, () => blossom(c));
      if (mochi) {
        arc(c, red, 2.48, -9.32, -4, 0, -7.64, 9.25, -4);
        taper(c, red, -8.65, -4.3, -10.8, -6.2, -11.36, -8.97, 1.62, 0.57);
        taper(c, red, -8.83, -3.95, -11.29, -4.2, -12.13, -3.22, 1.46, 0.57);
        dot(c, -8.45, -4.46, 1.75, "#ff584d");
      }
      sides(c, (d) => {
        const y = mochi ? -0.64 : 0.13;
        cheek(c, 7.1, y + 2.32, moon ? "#ff9dca" : "#ff8b87");
        if (moon) {
          oval(c, 4.55, y, 1.91, 2.25, ink);
          sparkle(c, 4.48, y - 0.18, 1.58 + 0.25 * wave(t * 3.1), "#fffab8");
        } else if (mochi) {
          path(c, ink, [6.08, y - 1.03, 3.58, y + 0.12, 6.08, y + 1.14], 1.18);
        } else eye(c, 4.68, y, (sakura && d > 0) || blink(t));
      });
      if (moon) oval(c, 0, 3.11, 0.94, 1.09, ink);
      else if (mochi) dot(c, 0, 1.22, 0.89, ink);
      else {
        oval(c, 0, 3.05, 1.69, 1.92, ink);
        oval(c, 0.05, 3.94, 1.13, 0.79, "#fa6276");
      }
    },
  );
  if (sakura) {
    place(c, 10.1, 6.74, 0.46 + 0.28 * wave(5 * t), () => {
      paw(c, 0, -1.05, 0, coat, "#f299ab");
      dot(c, 0, -1.02, 1.16, "#ff8ea4");
    });
  } else if (mochi) {
    oval(c, -3, 5.16, 7.62, 2.42, "#b75632");
    box(c, -10.62, 5.12, 15.24, 6.6, 0.6, "#e39143");
    oval(c, -3, 5.21, 6.52, 1.68, "#8a3e32");
    oval(c, -3, 4.79, 5.14, 1.62 - 0.35 * sway, "#fff");
    place(c, 9, 4, -0.12 + 0.12 * sway, () => {
      box(c, -0.92, -14, 1.84, 18, 0.9, "#b25828");
      box(
        c,
        -5.1,
        -16.9,
        10.4,
        5.8,
        1.46,
        ramp(c, -16, -11, "#ffd877", "#b35529"),
      );
      box(c, -3.89, -16.9, 1.65, 5.8, 0.5, "#91432e");
      oval(c, 4.49, -14, 1.06, 2.81, "#ffde8d");
      paw(c, 0.1, 0.77, 0.31, ivory, "#dd8640");
    });
  } else if (moon) {
    place(c, 0.7 * sway, 0, 0, () => {
      dot(c, -10, 8.12, 5.19, "#fff9e3");
      dot(c, -4.06, 9.03, 3.81, "#fff9e3");
      dot(c, 9.8, 9.1, 3.68, "#fff9e3");
      arc(c, "#dedaff", 0.83, -12.6, 6.62, -11.14, 3.1, -8.75, 5.78);
    });
  } else {
    place(c, 8.98, 6.37, 0.16 + 0.093 * sway, () => {
      box(c, -0.51, -17.56, 1.02, 20.86, 0.45, "#b96134");
      for (const [index, color] of [
        "#85cd48",
        "#fff8de",
        "#ff8395",
      ].entries()) {
        const y = -3 - 5.22 * index;
        dot(c, 0, y + 0.3, 2.89, "#bb6146");
        dot(c, 0, y, 2.84, color);
        dot(c, -0.91, y - 1.23, 0.62, "#ffffffb0");
      }
      paw(c, -2.48, 1.25, 0.8, coat, "#d78452");
    });
  }
}

function maple(c: Pen) {
  arc(c, "#883038", 0.66, 0, 0.4, 0.5, 5.2, -1, 11);
  path(
    c,
    ramp(c, -10, 1, "#ff9146", "#ef272d", "#a71235"),
    [
      0, -10, 1.89, -5.26, 4.94, -7.35, 4.05, -3.2, 7.12, -3.91, 4.72, -0.72,
      5.1, 0.85, 1.19, 0.54, 0, 1.62, -1.19, 0.54, -5.1, 0.85, -4.72, -0.72,
      -7.12, -3.91, -4.05, -3.2, -4.94, -7.35, -1.89, -5.26,
    ],
  );
  taper(c, "#ffb03b", 0, 0.47, 0, -3, 0, -7.15, 0.41);
  sides(c, () => taper(c, "#ffb03b", 0, 0, 2, -1.4, 3.69, -4.82, 0.35));
}

function foxFire(c: Pen, t: number) {
  const bend = 0.82 * wave(4.3 * t);
  c.beginPath();
  c.moveTo(-0.32, 3.41);
  c.bezierCurveTo(-4.42, 3.34, -5.41, -0.65, -2.58, -4.31);
  c.quadraticCurveTo(-2.41, -2.98, -1.14, -2.23);
  c.bezierCurveTo(-1.75, -6.57, 3.6 + bend, -7.04, 1.58 + bend, -10.99);
  c.bezierCurveTo(8.25 + bend, -5.41, 3.17, -4.83, 3.97, -1.47);
  c.quadraticCurveTo(4.91, 2.95, -0.32, 3.41);
  fill(c, ramp(c, -10, 3, "#6167ff", "#13c4ff", "#56fff1"));
  c.beginPath();
  c.moveTo(1.9 + bend * 0.3, -5.63);
  c.bezierCurveTo(0.53, -3.39, 4.3, 1.54, 0.16, 2.32);
  c.bezierCurveTo(-3.97, 1.45, -1.02, -2.8, 1.9 + bend * 0.3, -5.63);
  fill(c, "#effff4");
}

function fox(c: Pen, look: number, t: number) {
  if (!look) {
    const nod = wave(t * 1.77);
    c.rotate(0.039 * nod);
    c.translate(0, 0.34 * nod * nod);
    return passengers.fox(c);
  }
  if (look === 5) return halloween(c, t);
  const autumn = look === 1,
    shrine = look === 2,
    fire = look === 3,
    post = look === 4;
  const coat = shrine
    ? "#fff8de"
    : fire
      ? "#4a42a1"
      : autumn
        ? "#f8ae31"
        : "#fa7b30";
  const tip = fire ? "#1de9ef" : shrine ? "#f73843" : "#703441";
  const sway = wave(t * 2.3);
  place(
    c,
    autumn ? 1.17 : post ? -0.98 : 0,
    shrine ? -1 : 0,
    (autumn ? -0.12 : post ? 0.09 : 0) + 0.02 * sway,
    () => {
      sides(c, (d) => {
        place(c, 6.81, -5.45, 0.06 * wave(t * 3.2 + d), () => {
          path(c, coat, [-5, -1, 4.43, -8.45, 4.59, 6]);
          path(c, tip, [-0.69, -1.65, 3.02, -6.11, 3.21, 2.33]);
          if (fire || shrine)
            path(c, tip, [0.49, -5.39, 4.43, -8.45, 4.5, -3.44, 3.07, -5.13]);
        });
      });
      oval(c, 0, 0.4, 11.77, 9.92, coat);
      c.beginPath();
      c.moveTo(-12.98, -0.12);
      c.quadraticCurveTo(-8.42, -1.32, 0, 2.48);
      c.quadraticCurveTo(8.42, -1.32, 12.98, -0.12);
      c.bezierCurveTo(10, 14, -10, 14, -12.98, -0.12);
      fill(c, fire ? "#b8b6ff" : shrine ? "#ffe3c2" : ivory);
      if (shrine || fire) {
        path(c, tip, [0, -8.28, 1.84, -5.2, 0, -2.8, -1.84, -5.2]);
        sides(c, () => {
          taper(c, tip, 3.51, -4.52, 4.7, -4.2, 6.46, -6.31, 0.92);
          if (shrine) {
            taper(c, tip, 7.39, 2.22, 9.06, 2.41, 11.82, 0.81, 0.85);
            taper(c, tip, 6.89, 4.49, 8.31, 4.82, 10.39, 3.64, 0.71);
          }
        });
      }
      sides(c, (d) => {
        if (fire) {
          taper(
            c,
            "#77fffa",
            3.82,
            -0.67,
            5.54,
            -0.87,
            7.66,
            -3.02,
            1.17,
            0.13,
          );
        } else if (shrine || autumn) {
          arc(c, ink, 1.25, 3.06, -0.93, 5.57, 1.16, 7.96, -1.8);
        } else eye(c, 4.87, -0.89, blink(t) || d > 0);
        if (post || autumn) cheek(c, 7.76, 2.04);
      });
      if (post) {
        arc(c, "#188465", 3.45, -10.27, -4.03, -0.42, -11.69, 10.42, -4.03);
        place(c, -7.73, -6.27, 0.13 * sway, () => {
          taper(c, "#1f936a", 0, 0, -2.9, -1.98, -4.54, -6.06, 1.78, 0.88);
          taper(c, "#2bb179", 0, 0, -2.61, -1.33, -6.12, -0.58, 1.76, 0.83);
          dot(c, 0, 0, 1.84, "#77c348");
        });
      }
      if (autumn)
        place(c, 0.46, 2.96, -1.285 + 0.052 * sway, () => {
          c.scale(0.79, 0.79);
          c.translate(0, -11.08);
          maple(c);
        });
      oval(c, 0, post ? 2.44 : 2.82, 1.85, 1.32, ink);
      if (shrine) {
        c.translate(0, -0.38);
        arc(c, "#d7253b", 2.53, -9.73, 5.61, 0, 9.81, 9.73, 5.61);
        dot(c, 0, 7.18, 3.11, "#b76024");
        dot(c, 0, 7.02, 2.96, gold);
        box(c, -3.4, 5.63, 6.8, 1.14, 0.57, "#ffea83");
        dot(c, 0, 8.06, 0.87, "#8e412c");
        box(c, -0.32, 8, 0.64, 2, 0.32, "#8e412c");
      }
    },
  );
  if (fire)
    sides(c, (d) => {
      place(c, 10.31, 3.03 + 0.63 * wave(t * 3.87 + d), -0.08, () =>
        foxFire(c, t + d),
      );
    });
  if (post)
    place(c, 7.36, 5.28 + 0.37 * sway, -0.22 + 0.04 * sway, () => {
      box(c, -6.87, -3.76, 13.74, 7.52, 0.77, "#ffe29b", "#ad532b", 0.6);
      path(c, "#d58545", [-6.82, -3.34, 0, 2.01, 6.82, -3.34]);
      path(c, "#fff8dd", [-6.82, -3.7, 0, 0.94, 6.82, -3.7]);
      dot(c, 0, 0.63, 1.55, red);
      paw(c, 4.88, 2.45, -0.82, "#ea6c2a", "#b3472b");
    });
}

function tea(c: Pen, t: number) {
  const gust = wave(2.7 * t);
  place(c, 2.32, 3.32 - 0.35 * gust, 0.042, () => {
    c.beginPath();
    c.moveTo(-7.2, 0);
    c.bezierCurveTo(-7.1, 9.71, 7.1, 9.71, 7.2, 0);
    fill(c, "#b72d3d");
    oval(c, 0, 0, 7.24, 2.38, "#f16a45");
    oval(c, 0, -0.12, 6.28, 1.85, "#19654e");
    oval(c, 0, 0.29, 5.8, 1.47, "#8cc543");
    arc(c, "#e0f582", 0.52, -3.89, -0.11, -2.19, 0.88, -0.51, 0.31);
    arc(c, "#ffb432", 0.65, -6.26, 2.57, 0, 5.14, 6.26, 2.57);
    sides(c, () => paw(c, 6.75, 3.46, -0.61, ink, "#3c345c"));
    c.beginPath();
    c.moveTo(3.82, -1.13);
    c.bezierCurveTo(7.21 + gust, -4.42, 2.71 + gust, -4.88, 6.07, -7.85);
    line(c, ramp(c, -8, -1, "#8c8fb500", "#8c8fb597"), 1.26);
    line(c, ramp(c, -8, -1, "#ffffff00", "#ffffffed"), 0.76);
  });
}

function bamboo(c: Pen, t: number) {
  place(c, -9.32, 1.91, -0.26 + 0.049 * wave(t * 3), () => {
    box(c, -1.9, -10.55, 3.8, 20, 0.65, "#2f9a5a");
    box(c, -1.62, -10.25, 0.96, 19, 0.4, "#91d751");
    for (const y of [-10.55, -4, 2.55]) {
      box(c, -2.18, y, 4.36, 1, 0.41, "#225c48");
      box(c, -2.1, y, 4.24, 0.45, 0.2, "#dcf48b");
    }
    oval(c, 0, -10.55, 1.85, 0.63, "#ddf897");
    paw(c, -0.48, 2.82, -0.81, ink, "#474166");
  });
  place(c, -11.57, -6.47, 0.1 * wave(3 * t), () => {
    taper(c, "#257857", 0, 0, 3, -5.46, 7.78, -6.9, 0.62, 0.19);
    oval(c, 4.76, -4.91, 4.92, 1.82, "#3eb858", -0.67);
    oval(c, 1.76, -5.09, 1.28, 3.63, "#7dc938", 0.15);
  });
  place(c, 0.27, 3.89, 0.04 * wave(6 * t), () => {
    oval(c, -3.52, -0.81, 4.05, 1.25, "#84cc3b", 0.26);
    taper(c, "#288c45", 0, 0, -3, -1, -6.98, -1.66, 0.37);
  });
}

function fan(c: Pen, t: number) {
  place(c, 8.89, 10.37, 0.15 + 0.112 * wave(3 * t), () => {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 9.03, -2.49, -0.65);
    c.closePath();
    fill(c, ramp(c, -9, -1, "#ff9a50", "#f23755", "#8f1b4c"));
    for (let i = 0; i <= 4; i++) {
      const a = -2.49 + i * 0.46;
      path(c, "#ffdb69", [0, 0, 8.94 * Math.cos(a), 8.94 * wave(a)], 0.48);
    }
    c.beginPath();
    c.arc(0, 0, 8.93, -2.5, -0.64);
    line(c, gold, 0.71);
  });
}

function panda(c: Pen, look: number, t: number) {
  if (!look) {
    c.translate(0.46 * wave(t * 1.36), 0.21 * wave(t * 2.72));
    passengers.panda(c);
    if (blink(t))
      sides(c, () => {
        dot(c, 4.98, -0.65, 1.25, ink);
        arc(c, ivory, 1, 3.26, -0.25, 5.24, 1.11, 6.95, -0.73);
      });
    return;
  }
  if (look === 5) return goldenWeek(c, t);
  const matcha = look === 1,
    sprout = look === 2,
    princess = look === 3;
  const sway = wave(t * 2.24);
  place(
    c,
    matcha ? -1.4 : sprout ? 1.76 : 0,
    matcha ? -1.8 : 0,
    (matcha ? 0.09 : sprout ? -0.07 : 0) + 0.028 * sway,
    () => {
      if (princess) {
        oval(c, 0, -11.88, 4.18, 3.78, ink);
        box(c, -4.31, -12.32, 8.62, 1.36, 0.6, gold);
      }
      sides(c, () => dot(c, 8.42, -8.06, 4.18, ink));
      oval(c, 0, 0.54, 12.16, 11.09, "#fffaed");
      sides(c, (d) => {
        const ex = matcha ? 5.17 : 5.38;
        const ey = matcha ? -0.61 : -0.37;
        oval(c, ex, ey, 3.44, 4.13, ink, 0.43);
        cheek(c, 8.3, ey + 3.7, "#ffa594");
        if (matcha) {
          arc(
            c,
            ivory,
            0.97,
            ex - 1.94,
            ey - 0.47,
            ex,
            ey + 1.28,
            ex + 1.56,
            ey - 0.94,
          );
        } else if (sprout && (d < 0 || blink(t))) {
          arc(
            c,
            ivory,
            0.99,
            ex - 1.78,
            ey + 0.49,
            ex - 0.37,
            ey - 1.63,
            ex + 1.46,
            ey + 0.02,
          );
        } else {
          dot(c, ex - 0.61, ey - 0.83, 1.07, "#fff");
          dot(c, ex + 0.83, ey + 1.24, 0.49, princess ? gold : ivory);
        }
        if (princess) {
          oval(c, 3.36, -5.4, 1.48, 0.71, ink);
          path(c, "#ef4558", [0, 9.32, 8.59, 5.23, 12.6, 10.42, 0, 12.61]);
          path(c, "#ffb637", [0, 8.25, 8.79, 4.95, 10.91, 6.14, 0, 10.46]);
        }
      });
      oval(c, 0, matcha ? 1.75 : 2.16, 1.58, 1.08, ink);
      if (sprout) {
        oval(c, 0, 4.61, 1.73, 1.58, ink);
        oval(c, 0.32, 5.39, 0.96, 0.64, "#ff6274");
      }
      if (princess) {
        place(c, -6.62, -9.26, 0.21, () => {
          c.scale(0.76, 0.76);
          blossom(c);
        });
        place(c, -8.76, -8.68, 0.2 * wave(3.4 * t), () => {
          box(c, -0.23, 0, 0.5, 4.72, 0.2, "#e09023");
          dot(c, 0, 4.67, 1.04, gold);
        });
        arc(c, ink, 0.78, -1.31, 4.25, 0, 5.55, 1.31, 4.25);
      }
    },
  );
  if (matcha) tea(c, t);
  else if (sprout) bamboo(c, t);
  else fan(c, t);
}

function strawHat(c: Pen) {
  oval(c, 0, -5.27, 14.41, 2.53, "#884032");
  c.beginPath();
  c.moveTo(-14.4, -5.39);
  c.quadraticCurveTo(-8.94, -12.47, 0, -15.21);
  c.quadraticCurveTo(8.94, -12.47, 14.4, -5.39);
  c.quadraticCurveTo(0, -7.73, -14.4, -5.39);
  fill(c, ramp(c, -15, -5, "#ffe699", "#efab35"));
  sides(c, () => {
    taper(c, "#d0882b", 6.01, -6.93, 4.92, -10.11, 0.74, -14.1, 0.49);
    taper(c, "#d0882b", 10.37, -6.3, 8.67, -9.6, 1.49, -13.94, 0.47);
  });
  arc(c, "#ffd870", 1.12, -14.25, -5.31, 0, -7.91, 14.25, -5.31);
  box(c, -2.15, -15.31, 4.3, 1.39, 0.67, "#ae5132");
}

function bottle(c: Pen, t: number) {
  place(c, -9.48, 5.36, 0.11 + wave(t * 2.7) * 0.08, () => {
    c.scale(0.91, 0.94);
    c.beginPath();
    c.moveTo(-1.83, -7.22);
    c.bezierCurveTo(-0.46, -2.79, -6.28, -2.9, -4.08, 3.74);
    c.lineTo(4.07, 3.74);
    c.bezierCurveTo(6.27, -2.9, 0.46, -2.79, 1.83, -7.22);
    fill(c, ramp(c, -7, 3, "#588dda", "#214997", "#11295f"));
    box(c, -2.53, -8.3, 5.06, 1.59, 0.57, "#1d275e");
    box(c, -1.2, -9.55, 2.4, 1.28, 0.24, "#f7aa54");
    box(c, -2.23, -5.83, 4.46, 0.96, 0.42, "#ffcc60");
    dot(c, 0, 0.85, 2.46, ivory);
    dot(c, 0, 0.85, 1.31, red);
    paw(c, -3.51, 1.18, -0.65, "#7e3b35", "#60273a");
  });
}

function kettleSpout(c: Pen, t: number) {
  c.beginPath();
  c.moveTo(-6.21, 1.31);
  c.bezierCurveTo(-8.89, 2.03, -11.83, -3.38, -14.46, -3.37);
  c.lineTo(-14.71, -0.87);
  c.bezierCurveTo(-11.2, 0.95, -13.27, 7.47, -6.76, 7.56);
  c.bezierCurveTo(-2.62, 7.55, -3.13, 1.32, -6.21, 1.31);
  fill(c, ramp(c, -3.1, 6.5, "#ffdb7e", "#d47634", "#9b3e30"));
  arc(c, "#ffc670", 0.66, -10.81, 0.66, -10.02, 1.59, -8.57, 1.84);
  oval(c, -13.22, -2.66, 2.42, 1.09, "#ffe48a", 0.45);
  oval(c, -13.22, -2.66, 1.83, 0.57, "#a24631", 0.45);
  const breeze = wave(t * 2.8);
  c.beginPath();
  c.moveTo(-13.82, -4.46);
  c.bezierCurveTo(
    -10.72 + breeze,
    -7.54,
    -16.64 + breeze,
    -7.86,
    -12.56,
    -11.32,
  );
  line(c, "#fff7e4d9", 1.13);
}

function tanuki(c: Pen, look: number, t: number) {
  if (!look) {
    c.rotate(0.052 * wave(t * 2.39) + 0.022 * wave(t * 4.78));
    return passengers.tanuki(c);
  }
  if (look === 5) return tsukimi(c, t);
  const thief = look === 1,
    hat = look === 2,
    kettle = look === 3;
  const sway = wave(t * 2.5);
  const shift = hat ? 1.73 : kettle ? 1.02 : 0;
  if (kettle) {
    arc(c, ink, 1.79, -10.1, 1.5, -0.92, -30.09, 12.5, 1.6);
    place(c, 9.63, 4.8, 0.16 + 0.079 * sway, () => {
      oval(c, 0, -4.27, 4.17, 8.94, "#81393a");
      c.clip();
      for (const y of [-9.96, -3.34]) box(c, -5, y, 10, 3.73, 0.35, "#f09b4b");
    });
  }
  place(c, shift, 0, (thief ? -0.09 : hat ? 0.075 : 0) + 0.031 * sway, () => {
    if (kettle) c.scale(0.83, 0.88);
    if (hat) c.scale(0.95, 0.98);
    if (thief) {
      oval(c, 0, 0.77, 13.89, 12.59, "#0c8362");
      sides(c, () => {
        dot(c, 9.07, -7.28, 4.1, "#14a375");
        dot(c, 8.97, -7.18, 1.94, "#7bcd70");
      });
    } else if (!hat) {
      sides(c, () => {
        dot(c, 8.18, -6.59, 4.31, "#743c37");
        dot(c, 8.18, -6.52, 2.4, "#f7a867");
      });
    }
    oval(c, 0, 1, thief ? 11.56 : 12.13, 10.83, kettle ? "#e98741" : "#be6541");
    oval(c, 0, 4.48, 10.36, 6.67, "#ffe1a9");
    sides(c, () => {
      const x = thief ? 5.33 : 5.65;
      oval(c, x, -0.07, thief ? 5.47 : 5.99, 3.74, "#53273d", 0.21);
      if (thief) {
        taper(c, "#ffdf52", 3.82, -0.34, 5.61, -0.45, 7.55, -2.25, 1.21, 0.14);
      } else if (hat || blink(t)) {
        arc(c, ivory, 1.12, 3.14, 0.18, 5.41, -2.53, 7.38, 0.16);
      } else {
        dot(c, x - 0.86, -0.83, 1.21, "#fff4c4");
        dot(c, x + 0.86, 0.72, 0.47, ivory);
      }
      cheek(c, 8.3, 3.46, "#ff8a64");
    });
    oval(c, 0, 2.68, 2.03, 1.32, ink);
    if (hat) {
      oval(c, 0, 5.22, 1.53, 1.29, ink);
      oval(c, 0.13, 5.88, 0.96, 0.58, "#fa6268");
    } else arc(c, ink, 0.89, -1.17, 4.85, 0.34, 6.41, 2.1, 4.14);
    if (thief) {
      arc(c, "#159b6d", 3.73, -10.52, 5.71, -0.31, 10.57, 10.52, 5.71);
      place(c, 5.48, 6.29, 0.17 * sway, () => {
        taper(c, "#2bc076", 0, 0, 2.78, 0.63, 5.01, -2.24, 1.83, 0.68);
        taper(c, "#7fce49", 0, 0, 2.5, 0.74, 3.08, 3.23, 1.6, 0.44);
        dot(c, 0, 0, 1.89, "#50d47a");
      });
      place(c, -0.74, -7.29, 0.13 * sway, () => {
        taper(c, "#16573c", 0, 0, 3.05, -5.34, 7.46, -5.41, 0.85, 0.49);
        oval(c, -2.62, -3.61, 6.41, 3.23, "#9edd31", 0.46);
        taper(c, "#409e40", 1.04, -1.95, -4.61, -3.67, -7.15, -5.93, 0.61);
      });
    }
    if (kettle) {
      oval(c, 0, -8.69, 8.73, 1.85, "#8a3427");
      oval(c, 0, -9.76, 7.96, 2.73, ramp(c, -12, -8, "#ffe382", "#d47431"));
      oval(c, 0, -12.44, 2.39, 1.68, ink);
      box(c, -8.83, -9.72, 17.66, 1.43, 0.61, "#ffdd73");
      oval(c, 0, 10.81, 11.94, 4.69, ramp(c, 6, 10, "#ffdb7e", "#ce672c"));
    }
  });
  if (hat) {
    place(c, 0.24, 0.42, 0.034 + 0.041 * sway, () => strawHat(c));
    bottle(c, t);
  }
  if (kettle) kettleSpout(c, t);
}

// Calendar costumes

function egg(c: Pen, turquoise: boolean) {
  c.beginPath();
  c.moveTo(0, -6.54);
  c.bezierCurveTo(-4.68, -6.54, -8.52, 5.48, 0, 5.48);
  c.bezierCurveTo(8.52, 5.48, 4.68, -6.54, 0, -6.54);
  fill(
    c,
    turquoise
      ? ramp(c, -6, 5, "#7efae7", "#0bb1b5")
      : ramp(c, -6, 5, "#ff9ace", "#ee3f71"),
  );
  c.clip();
  if (turquoise) {
    for (const y of [0, 3.3]) {
      path(
        c,
        y ? "#ee5d85" : ivory,
        [-6, y, -3, y - 1.5, 0, y, 3, y - 1.5, 6, y],
        1.58,
      );
    }
  } else {
    arc(c, gold, 2.13, -6, -2.86, 0, -0.3, 6, -2.86);
    for (const x of [-3.29, 0, 3.29]) dot(c, x, x ? 0.78 : 1.58, 1.04, ivory);
  }
  oval(c, -1.34, -4.23, 0.62, 1.08, "#ffffffbd", 0.66);
}

function easter(c: Pen, t: number) {
  const bounce = wave(2.79 * t);
  const coat = "#fff9ec";
  place(c, 0, -0.49 + 0.39 * bounce, 0.043 * wave(1.41 * t), () => {
    sides(c, (d) => {
      place(c, 3.76, -5.74, 0.52 + 0.09 * wave(t * 3.4 + d), () => {
        c.scale(1, 0.93);
        oval(c, 0, -4.43, 3.58, 5.72, coat);
        oval(c, 0, -5.14, 1.48, 3.81, "#ffafad");
      });
    });
    oval(c, 0, 0.7, 10.84, 9.69, coat);
    sides(c, () => {
      eye(c, 4.12, -1.16, blink(t + 0.51));
      cheek(c, 6.61, 0.94, "#ff9a90");
    });
    oval(c, 0, 0.09, 0.97, 0.72, "#de5a72");
    sides(c, () => arc(c, ink, 0.77, 0, 0.57, 0.61, 2.44, 2.1, 1.05));
    place(c, -0.47, -8.1, -0.06 + 0.1 * bounce, () => {
      sides(c, () => {
        oval(c, 2.36, -0.45, 2.57, 2.28, "#9676f6", -0.29);
        taper(c, "#694aca", 0.65, 0, 2.31, 0.12, 3.49, -0.54, 0.72);
      });
      dot(c, 0, 0, 1.68, "#ffbd44");
    });
  });
  sides(c, (d) => {
    const roll = wave(2.84 * t + d);
    place(c, 9.37 + 0.45 * roll, 5.06 + 0.37 * roll, 0.31 + 0.21 * roll, () =>
      egg(c, d < 0),
    );
    paw(c, 3.85, 7.54 + 0.17 * roll, 0.48, coat, "#f6bfab");
  });
}

function witchHat(c: Pen, t: number) {
  const flop = wave(3.3 * t);
  oval(c, 0, -5.62, 11.72, 2.21, ink);
  c.beginPath();
  c.moveTo(-7.27, -6.12);
  c.bezierCurveTo(-2.18, -16.67, 1.36, -18.4, 9.32, -11.69 + flop);
  c.quadraticCurveTo(6.49, -12.59 + flop, 5.14, -10.76);
  c.lineTo(7.71, -5.76);
  fill(c, ramp(c, -15, -5, "#3e275d", "#7546b0"));
  path(c, "#d84465", [-5.65, -9.41, 5.81, -9.41, 7.41, -6.09, -7.21, -6.09]);
  box(c, -1.97, -10.03, 4.62, 4.17, 0.51, "#ffb22b");
  box(c, -0.94, -9.04, 2.45, 2.12, 0.27, "#6a355d");
  arc(c, "#492a76", 1.6, -11.17, -6.19, 0, -5.26, 11.11, -6.18);
}

function halloween(c: Pen, t: number) {
  const swing = wave(2.17 * t);
  const coat = "#ff8b33";
  place(c, -1.74, 0, -0.033 + 0.037 * swing, () => {
    path(c, coat, [-1, -6, -11.18, -12.61, -10.83, 1]);
    path(c, "#812944", [-5.31, -6.77, -9.93, -9.68, -9.38, -1.61]);
    oval(c, 0, 1.14, 11.54, 9.59, coat);
    c.beginPath();
    c.moveTo(-12.45, 0.03);
    c.quadraticCurveTo(-7.47, -0.54, 0, 2.58);
    c.quadraticCurveTo(7.47, -0.54, 12.45, 0.03);
    c.bezierCurveTo(9.51, 13.4, -9.51, 13.4, -12.45, 0.03);
    fill(c, ivory);
    sides(c, (d) => {
      eye(c, 4.84, -0.78, d > 0 || blink(t));
      cheek(c, 7.91, 1.91, "#ff865d");
    });
    oval(c, 0, 2.67, 1.84, 1.24, ink);
    arc(c, ink, 0.88, -2.22, 4.33, 0.06, 6.62, 2.47, 4.11);
    path(c, "#47276d", [-10.96, 4.37, -10.61, 9.02, 3.18, 8.77]);
  });
  place(c, 1.69, 0.21, 0.105 + 0.039 * swing, () => witchHat(c, t));
  place(c, 9.11, 4.07 + 0.46 * swing, 0.16 * wave(t * 3.71), () => {
    box(c, -0.62, -6.17, 1.51, 3.74, 0.48, "#518551");
    sides(c, () => oval(c, 2.49, 0, 3.42, 4.42, "#dc4326", 0.14));
    oval(c, 0, -0.19, 3.82, 4.56, "#ff981d");
    sides(c, () => path(c, ink, [1.02, -0.53, 2.49, -3.01, 3.88, -0.53]));
    path(
      c,
      ink,
      [
        -4.09, 0.32, -1.44, 1.41, 0, 0.56, 1.44, 1.41, 4.09, 0.32, 2.27, 2.67,
        -2.27, 2.67,
      ],
    );
  });
}

function goldenWeek(c: Pen, t: number) {
  const sway = wave(t * 2.18);
  // Lift the viewfinder to one eye, squeeze the shutter and lower it.
  const shutter = Math.max(0, Math.sin(t * 1.96));
  const lift = shutter ** 3;
  place(c, -0.92, -0.86, -0.05 + 0.053 * sway, () => {
    sides(c, () => dot(c, 8.43, -7.72, 4.18, ink));
    oval(c, 0, 0.69, 11.91, 10.53, "#fffbe9");
    sides(c, (d) => {
      oval(c, 5.32, -0.09, 3.59, 4.06, ink, 0.49);
      if (d < 0 && (lift > 0.4 || blink(t))) {
        arc(c, ivory, 1.18, 3.31, -0.19, 5.39, -2.72, 7.14, -0.27);
      } else dot(c, 5.17, -0.88, 1.17, "#fff");
      cheek(c, 8.31, 3.82);
    });
    oval(c, 0, 1.74, 1.58, 1.07, ink);
    place(c, 0.17, 0, 0.05 * sway, () => {
      dot(c, 0, -13.17, 1.21, gold);
      c.beginPath();
      c.moveTo(-9.66, -6.31);
      c.bezierCurveTo(-9.51, -15.99, 8.11, -16.09, 9.64, -6.31);
      fill(c, ramp(c, -13.57, -6.4, "#1ed6ae", "#098a7a"));
      path(c, "#eefbaa", [-4.12, -8.23, 0, -12.67, 4.12, -8.23]);
      path(c, "#fffdf0", [-1.87, -10.63, 0, -12.67, 1.9, -10.65]);
      oval(c, 1.41, -6.78, 11.07, 1.62, "#d3562a");
      oval(c, 1.41, -7.52, 11.07, 1.63, "#ff9b29");
    });
  });
  place(c, 4.32, 5.18 - 4.71 * lift, -0.14 + 0.13 * lift + 0.037 * sway, () => {
    c.scale(0.91 + 0.08 * lift, 0.91 + 0.08 * lift);
    box(c, -7.89, -3.92, 15.78, 9.11, 1.07, "#383357");
    box(c, -7.89, -4.04, 15.78, 2.73, 0.82, "#c5c9e0");
    dot(c, -5.92, -2.69, 0.91, "#ec3e4f");
    box(c, 3.95, -3.54, 2.8, 1.4, 0.32, "#fff9c9");
    dot(c, 0, 0.57, 4.28, "#918aa8");
    dot(c, 0, 0.57, 3.55, ink);
    dot(c, 0, 0.57, 2.44, "#3872bc");
    dot(c, -0.82, -0.29, 1.09, "#a9fbff");
    dot(c, 0.86, 1.62, 0.54, "#fff");
    paw(c, -7.7, 2.84, 0.57, ink, "#59516c");
    paw(c, 7.17, 2.39, -0.48, ink, "#59516c");
    if (lift > 0.94) {
      const flash = 1 - (1 - lift) / 0.06;
      sparkle(c, 5.27, -2.81, 4.52 * flash, "#fffdf1");
    }
  });
}

function silverGrass(c: Pen, t: number) {
  for (let i = 0; i < 3; i++) {
    const gust = wave(t * 2.71 + i * 0.77);
    place(c, 10.14 + i, 8.18, -0.19 + i * 0.135 + 0.057 * gust, () => {
      const tip = -19.46 + 2.94 * Math.abs(i - 1);
      arc(c, "#ad6c2f", 0.55, 0, 0, 0.92, -8.64, 0, tip);
      taper(
        c,
        "#ffeaa0",
        0,
        tip + 5.64,
        0.94,
        tip + 1,
        -0.36,
        tip - 1.35,
        1.02,
        0.07,
      );
      taper(
        c,
        "#e4a452",
        0,
        tip + 5.81,
        -0.18,
        tip + 2.57,
        -0.48,
        tip - 1,
        0.36,
      );
    });
  }
}

function tsukimi(c: Pen, t: number) {
  const sway = wave(t * 2.15);
  dot(c, -6.57, -7.02, 8.19, ramp(c, -15, -1, "#fff297", "#ffbf36"));
  dot(c, -10.37, -10.47, 1.38, "#ffcb59");
  dot(c, -11.91, -7.96, 0.74, "#ffcb59");
  place(c, 2.08, 1.45 + 0.34 * sway, -0.15 + 0.063 * sway, () => {
    sides(c, () => {
      dot(c, 7.83, -7.19, 3.96, "#77353d");
      dot(c, 7.83, -7.19, 2.05, "#e88656");
    });
    oval(c, 0, 1, 11.84, 11.06, "#c36b3b");
    oval(c, 0, 3.61, 10.63, 6.34, "#ffdea7");
    sides(c, (d) => {
      oval(c, 5.21, -0.65, 5.54, 3.62, "#5b2b3b", 0.27);
      if (blink(t)) arc(c, ivory, 0.93, 2.91, -0.95, 4.92, 1.09, 6.73, -0.98);
      else {
        dot(c, 4.98 - d * 0.91, -1.64, 1.35, "#fff7c7");
        dot(c, 6 - d * 0.63, 0.41, 0.49, gold);
      }
      cheek(c, 7.31, 2.64);
    });
    oval(c, 0, 1.94, 2.05, 1.33, ink);
    oval(c, 0, 4.32, 1.08, 0.96, ink);
    place(c, 1.51, -9.41, 0.05 * sway, () => {
      taper(c, "#336836", -0.41, 0.18, 2.47, -1.63, 5.44, -1.24, 0.77, 0.33);
      oval(c, -2.75, -1.43, 4.46, 2.02, "#92b83b", 0.46);
    });
  });
  silverGrass(c, t);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3 - i; j++) {
      const x = -9.13 + (j - 1 + i * 0.5) * 3.56;
      const y = 5.47 - i * 2.98;
      dot(c, x, y + 0.28, 1.95, "#d99044");
      dot(c, x, y, 1.83, ramp(c, y - 1.8, y + 1.8, "#fff", "#ffe9b6"));
    }
  }
  box(c, -15.23, 6.44, 12.16, 2.65, 0.63, "#a44329");
  box(c, -15.36, 6.16, 12.42, 0.95, 0.41, "#f3ab48");
}

export const batch = [
  {
    id: "rabbit",
    name: "Conejo",
    variants: [
      "Guiño de cerezo",
      "Maestro del mochi",
      "Conejo de la luna",
      "Dango de primavera",
    ],
    festive: "Caza de huevos",
    draw: rabbit,
  },
  {
    id: "fox",
    name: "Zorro",
    variants: [
      "Hoja de arce",
      "Guardián del santuario",
      "Fuego de zorro",
      "Correo del bosque",
    ],
    festive: "Hechizo de calabaza",
    draw: fox,
  },
  {
    id: "panda",
    name: "Panda",
    variants: ["Matcha caliente", "Bambú tierno", "Princesa Kaguya"],
    festive: "Foto de recuerdo",
    draw: panda,
  },
  {
    id: "tanuki",
    name: "Tanuki",
    variants: ["Ladrón de hojas", "Tanuki de Shigaraki", "Tetera encantada"],
    festive: "Ofrenda a la luna",
    draw: tanuki,
  },
] as const satisfies readonly Portrait[];

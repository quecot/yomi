import type { Portrait } from "./types";
import { box, dot, oval, path, taper, type Paint, type Pen } from "../ink";

const ink = "#231e3d";
const cream = "#fff3d6";
const blush = "#ff8f83";
const white = "#fffdf2";
const sin = Math.sin;
const shapes = new Map<string, Path2D>();

// Fixed silhouettes shared by the four little townsfolk.
function shape(c: Pen, paint: Paint, d: string, width = 0) {
  let p = shapes.get(d);
  if (!p) {
    p = new Path2D(d);
    shapes.set(d, p);
  }
  if (width) {
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = paint;
    c.stroke(p);
  } else {
    c.fillStyle = paint;
    c.fill(p);
  }
  return p;
}
function at(c: Pen, x: number, y: number, a: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  draw();
  c.restore();
}
function pair(c: Pen, draw: (side: number) => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(side);
    c.restore();
  }
}
function eye(c: Pen, x: number, y: number, t: number, closed = 0) {
  const blink = Math.pow(Math.max(0, sin(1.57 * t - 0.94)), 140);
  if (closed || blink > 0.75) {
    const bend = closed < 0 ? -1 : 1;
    taper(
      c,
      ink,
      x - 1.66,
      y + 0.44 * bend,
      x,
      y - 1.9 * bend,
      x + 1.66,
      y + 0.44 * bend,
      0.6,
      0.6,
    );
    return;
  }
  const h = 1 - blink;
  oval(c, x, y, 1.42, 1.8 * h, ink);
  dot(c, x - 0.36, y - 0.61 * h, 0.46 * h, white);
}

function shiba(c: Pen, look: number, t: number) {
  const post = look === 1,
    bath = look === 2,
    sushi = look === 3,
    fetch = look === 4,
    king = look === 5;
  const fur = [
    "#f29238",
    "#d86b38",
    "#ffbf63",
    "#49445b",
    "#f4b45e",
    "#e17c31",
  ][look]!;
  const wiggle = sin(t * 3.5);
  c.rotate(post ? -0.08 : fetch ? 0.1 + wiggle * 0.04 : 0.02 * sin(t * 2));
  if (bath || sushi) c.translate(0, 0.55);
  if (king) c.translate(0, 0.37 * sin(2.4 * t) - 0.19);

  pair(c, (side) => {
    const twitch =
      side === 1 ? 0.12 * Math.pow(Math.max(0, sin(t * 2.5)), 9) : 0;
    at(c, 7, -6, twitch, () => {
      shape(c, fur, "M-5 -0.7 Q0.6 -9.6 2.8 -8.2 C4.9 -7 4.5 -0.2 3.7 4 Z");
      shape(
        c,
        sushi ? "#d87b4c" : "#b85342",
        "M-2 -0.5 Q1 -6.4 2.1 -5.9 Q3.2 -5.5 2.7 1 Z",
      );
    });
  });
  shape(
    c,
    fur,
    "M0 -9.75 C6.5 -9.75 10.1 -6.7 12 -1.3 C13.9 4.2 10.3 9.8 4.8 10.7 L-4.8 10.7 C-10.3 9.8 -13.9 4.2 -12 -1.3 C-10.1 -6.7 -6.5 -9.75 0 -9.75",
  );
  shape(
    c,
    cream,
    "M-11.5 4 Q-11.7 -0.1 -6.8 1.2 C-3.1 2.2 -3.8 -0.35 0 -0.35 C3.8 -0.35 3.1 2.2 6.8 1.2 Q11.7 -0.1 11.5 4 Q9 11.5 0 11 Q-9 11.5 -11.5 4",
  );
  pair(c, (side) => {
    oval(c, 4.64, -4.4, 1.62, 0.97, sushi ? "#ffc070" : cream, -0.27);
    oval(c, 8, 2.72, 1.93, 1.04, blush);
    if (sushi) oval(c, 5.35, -0.98, 2.13, 2.21, "#d98554");
    const smile = king || (sushi && side === 1);
    eye(
      c,
      fetch ? 4.84 : 5.32,
      fetch ? -0.48 : -1.02,
      t,
      bath ? -1 : smile ? 1 : 0,
    );
  });
  if (!look || sushi) {
    shape(
      c,
      ink,
      "M-2.54 3.2 Q-1.25 3.95 0 2.64 Q1.25 3.95 2.54 3.2 C2 7.5 -2 7.5 -2.54 3.2",
    );
    at(c, 0, 4.18, sushi ? -0.46 : 0, () => {
      box(c, -1.36, 0, 2.72, 2.62 + 0.38 * sin(t * 6), 1.31, "#ff6f76");
    });
  }
  shape(
    c,
    ink,
    "M0 2 L0 2.7 M-2.72 3.06 Q-1.42 4.52 0 2.7 Q1.43 4.52 2.72 3.06",
    0.8,
  );
  shape(
    c,
    ink,
    "M-2 1.05 C-2 -0.45 2 -0.45 2 1.05 Q2 2.35 0 2.64 Q-2 2.35 -2 1.05",
  );
  oval(c, -0.59, 0.72, 0.61, 0.28, "#736377");

  if (post) {
    at(c, 0, -0.42, 0.13 + 0.02 * wiggle, () => {
      shape(c, "#fa4744", "M-7.6 -8 C-14 -16.3 13 -16.3 7.6 -8 L6 -6.8 H-6 Z");
      box(c, -7.7, -9.77, 15.4, 2.8, 1.1, "#ad2940");
      oval(c, 0, -7.15, 7.95, 1.47, "#28294a");
      path(c, "#ffdd58", [-4.1, -11, 4.1, -11, 2.67, -9.66, -2.67, -9.66]);
      dot(c, 0, -10.19, 1.65, "#ffca30");
      dot(c, -0.31, -10.58, 0.59, "#fff9c2");
    });
    at(c, 0, 5.97, -0.07 + 0.05 * wiggle, () => {
      box(c, -6.6, -2.89, 13.2, 6.05, 0.75, "#fffdee", "#bd7547", 0.48);
      shape(c, "#d28857", "M-6.29 -2.61 L0 0.97 L6.29 -2.61", 0.54);
      dot(c, 0, 0.43, 1.27, "#f84743");
    });
  } else if (bath) {
    at(c, -0.3, -8.9, -0.08 + 0.038 * sin(2.5 * t), () => {
      box(c, -5.4, -1.43, 10.8, 2.89, 1.4, "#fffdf2");
      box(c, -4.87, -2.25, 9.74, 1.45, 0.7, "#b9f4f2");
      path(c, "#5cced7", [2.2, -2.26, 3.53, -2.26, 3.53, 1.48, 2.2, 1.48]);
      at(c, 0.1, -2.01, -0.12 * wiggle, () => {
        shape(
          c,
          "#ffdf29",
          "M-3.45 -2.52 Q0 -1.5 3.57 -3.7 Q3.81 0.6 0 0.35 Q-3.4 0.52 -3.45 -2.52",
        );
        dot(c, -1.75, -3, 2.27, "#ffe73f");
        oval(c, -3.95, -2.7, 1.29, 0.68, "#fa7d21");
        dot(c, -2.53, -3.45, 0.4, ink);
        oval(c, 0.93, -1.26, 1.46, 0.68, "#ffb721", -0.3);
      });
    });
    pair(c, (side) => {
      dot(c, 11.07, 6.69 + 0.25 * wiggle * side, 2.92, "#c6f6fd");
      dot(c, 8.12, 8, 2.8, white);
      dot(c, 10.83, 6.5, 2.1, white);
      if (side < 0) {
        dot(c, 13.6, 1.6 + wiggle, 1.64, "#a4f0fa");
        dot(c, 13.09, 1.17 + wiggle, 0.54, white);
      }
    });
  } else if (sushi) {
    at(c, -0.28, -9.6, -0.1 + 0.02 * wiggle, () => {
      box(c, -8, -2.5, 16, 4.9, 2.4, white);
      for (const x of [-6, -3, 0, 3, 6]) oval(c, x, 1, 1.83, 1.81, white);
      const salmon =
        "M-10 0 C-10 -6.6 9.5 -8 10.55 -0.5 Q11 1.2 8 0.49 Q1 -0.25 -7.5 0.95 Q-10.4 1.37 -10 0";
      c.clip(shape(c, "#ff674e", salmon));
      shape(
        c,
        "#ffca93",
        "M-9 -5 Q-6 0 -3.7 1.4 M-4 -6 Q-2.5 -1.2 1 1 M1 -7 Q2 -1 6 1 M6.2 -7 Q7 -2.5 11 0",
        1.32,
      );
    });
    shape(
      c,
      "#1c413d",
      "M-2.5 -14.92 Q-1 -15.65 1.56 -15.46 L2.63 -7.17 Q0.68 -6.07 -1.58 -6.64 Z",
    );
    taper(c, "#386656", -1.55, -14.23, -1.32, -11.7, -0.85, -9.5, 0.36, 0.28);
  } else if (fetch) {
    at(c, 0, 0, 0.09, () => {
      shape(
        c,
        "#ec3f48",
        "M-10 -9.4 Q0 -11.66 10 -8.35 L10.7 -5.18 Q0 -8.14 -10.9 -6 Z",
      );
      shape(c, "#fffaeb", "M-10.2 -8 Q0 -10 10.12 -6.97", 0.65);
      at(c, 9.26, -7.08, 0.18 * wiggle, () => {
        c.scale(0.81, 0.88);
        taper(c, "#e33245", 0, 0, 3, -0.42, 4.64, -3.1, 1.34, 0.61);
        taper(c, "#ff5f50", 0, 0, 2.9, 0.18, 5.03, 2.35, 1.36, 0.55);
        dot(c, 0, 0, 1.7, "#c53b42");
      });
    });
    at(c, 0, 6.61 + 0.15 * wiggle, -0.39 + 0.16 * sin(3 * t), () => {
      dot(c, 0, 0, 3.98, "#91be2e");
      dot(c, 0, -0.14, 3.64, "#cbec36");
      pair(c, () => shape(c, white, "M2.28 -3 Q-0.99 -0.43 2.27 2.81", 0.81));
    });
  } else if (king) {
    at(c, 0, -8.06, -0.045 + 0.054 * sin(t * 2.4), () => {
      oval(c, 0, -1.25, 5.94, 3.49, "#c92147");
      shape(
        c,
        "#ffbd23",
        "M-6.18 0.76 L-7.68 -5.67 L-3.28 -2.67 L0 -6.54 L3.28 -2.67 L7.68 -5.67 L6.18 0.76 Z",
      );
      for (const x of [-7.45, 0, 7.45])
        dot(c, x, x ? -5.21 : -6.16, 1.03, "#ffe45a");
      box(c, -6.93, -0.76, 13.86, 2.26, 1.13, "#ffe772");
      for (const x of [-4.71, 4.71]) dot(c, x, 0.18, 0.88, "#318ebe");
      path(c, "#e7334b", [0, -3.14, 1.96, -0.75, 0, 1.49, -1.96, -0.75]);
      dot(c, -0.58, -1.11 + 0.32 * wiggle, 0.45, "#ffdfab");
    });
    pair(c, () => {
      shape(
        c,
        "#7b37a1",
        "M0 6.19 Q5.58 5.62 11.62 3.57 Q14 5.41 14.12 10.54 H0 Z",
      );
      shape(c, "#fffaf1", "M1.6 6.92 Q6.25 6.67 11.15 4.49", 2.44);
      for (const [x, y] of [
        [5.1, 6.47],
        [8.88, 5.49],
      ] as const)
        oval(c, x, y, 0.41, 0.75, ink, -0.42);
    });
    dot(c, 0, 6.98, 2.48, "#ffc629");
    dot(c, 0, 6.99, 1.56, "#ce2d54");
    dot(c, -0.37, 6.37, 0.43, white);
  }
}

function cat(c: Pen, look: number, t: number) {
  const yarn = look === 1,
    soda = look === 2,
    lucky = look === 3,
    love = look === 5;
  const fur = lucky
    ? white
    : soda
      ? "#b16a49"
      : yarn
        ? "#716085"
        : love
          ? "#92689c"
          : "#6376a3";
  const play = sin(3.64 * t);
  if (!look) c.rotate(0.045 * sin(2.08 * t));
  if (love) {
    c.scale(0.97, 0.96);
    c.translate(0, -0.75);
    c.rotate(0.04 * play);
  }
  if (lucky) {
    c.translate(1.7, -0.68);
    c.scale(0.88, 0.93);
  }
  if (yarn) c.rotate(0.12 + 0.057 * play);
  if (soda) {
    c.translate(0, -0.22);
    c.scale(1, 0.94);
  }
  pair(c, (side) => {
    at(
      c,
      7,
      -5,
      side > 0 ? 0.085 * Math.pow(Math.max(0, sin(2.44 * t)), 7) : 0,
      () => {
        shape(
          c,
          fur,
          "M-6 -1.47 C-2.62 -4.85 2.62 -9.8 4.1 -8.89 Q5.65 -8.2 4.29 5 Z",
        );
        shape(c, "#ff999b", "M-2 -1.36 Q1.15 -5.94 3 -6.42 L3.36 0 Z");
      },
    );
  });
  oval(c, 0, 1.1, 12.06, 10.62, fur);
  if (lucky) {
    at(c, 0, 0, 0, () => {
      c.clip();
      oval(c, -6.99, -9.45, 8.91, 6.76, "#ffa728", -0.44);
      oval(c, 6.4, -10.2, 5.7, 5.64, "#474058", 0.38);
    });
  } else {
    shape(
      c,
      cream,
      "M0 -5.76 C1.83 -5.76 1.08 1.41 6.1 2 Q10.98 2.41 11.27 4.4 Q9.54 11.33 0 11.68 Q-9.54 11.33 -11.27 4.4 Q-10.98 2.41 -6.1 2 C-1.08 1.41 -1.83 -5.76 0 -5.76",
    );
  }
  pair(c, (side) => {
    const x = 5.42 - (yarn ? 0.75 * side : 0);
    if (!love)
      eye(
        c,
        x,
        soda || yarn ? -1.24 : -0.82,
        t + 0.2,
        lucky ? 1 : soda && side < 0 ? 1 : 0,
      );
    oval(c, 7.35, 2.11, 1.85, 1.01, blush);
    if (!lucky || side > 0) {
      taper(
        c,
        ink,
        9.44,
        0.9,
        11.7,
        0.54,
        14.18,
        -0.13 + 0.26 * play,
        0.46,
        0.22,
      );
      taper(c, ink, 9.7, 2.46, 11.6, 2.75, 13.68, 3.65, 0.43, 0.23);
    }
  });
  shape(
    c,
    ink,
    "M-2.38 2.72 Q-1 4.55 0 2.52 Q1 4.55 2.38 2.72 M0 2.46 L0 1.51",
    0.9,
  );
  shape(
    c,
    lucky ? "#ed3845" : "#cf5161",
    "M-1.27 1.24 C-1.57 0.09 1.57 0.09 1.27 1.24 Q0 3.23 -1.27 1.24",
  );
  if (yarn) {
    const thread = "#ec4173";
    at(c, -2.14 + 1.57 * play, -11.33, -0.34 + play * 0.32, () => {
      dot(c, 0, 0, 4.21, thread);
      shape(
        c,
        "#ff95a3",
        "M-3 2.08 Q-2 -1.19 1.99 -3.03 M-1.76 3.06 Q-1 0.12 3.2 -1.78 M-0.3 3.58 Q1 1.03 3.65 0 M-3.51 0.53 Q-3.47 -2.42 0 -3.5",
        0.78,
      );
    });
    shape(
      c,
      thread,
      "M-1.09 -8.34 C-4 -5.13 -6.86 -4.3 -10 -5.2 C-15.91 -6.83 -13.7 0.76 -11.39 2.8 Q-10.41 4.18 -8.21 5.45",
      1.33,
    );
    at(c, -9.16, 5.4 + 0.66 * play, 0.22, () => {
      oval(c, 0, 0.33, 3.34, 4.4, "#daae98");
      oval(c, 0, 0.64, 3.1, 4.2, cream);
      shape(c, thread, "M-3.32 -0.99 Q0 1.33 3.04 0.11", 1.23);
      shape(
        c,
        "#ce886f",
        "M-1.31 -3.29 L-1.32 -2.29 M0.63 -3.27 L0.63 -2.33",
        0.55,
      );
    });
  } else if (soda) {
    at(c, 0, -8.3, 0.05 * play, () => {
      shape(c, white, "M3.04 -0.24 L8.6 -7.06", 1.63);
      shape(
        c,
        "#ff5464",
        "M4.22 -0.69 L3.99 -2.75 M5.69 -2.63 L5.55 -4.76 M7.28 -4.5 L7.08 -6.64",
        1.38,
      );
      dot(c, 0, 0.32, 4.92, "#ffe399");
      oval(c, 0, -0.44, 4.97, 3.97, "#fff1c6");
      for (const i of [-2, -1, 0, 1, 2]) dot(c, i * 1.94, 2.09, 1.5, "#fff1c6");
      shape(c, "#497437", "M-1.03 -4.92 Q-1.28 -7.25 -4.41 -7.47", 0.6);
      dot(c, -1.51, -4.55, 2.44, "#f03548");
      dot(c, -2.27, -5.37, 0.61, white);
    });
    shape(c, "#40d49e", "M-12 4.6 Q0 6.31 12 4.6 L10.3 10 H-10.3 Z");
    shape(c, "#d4fff3", "M-12 4.51 Q0 6.19 12 4.51", 1.28);
    for (const i of [-9, -3, 0, 7.8])
      dot(c, i, 6.92 + 0.61 * sin(t * 3 + i), i === 0 ? 0.46 : 0.69, "#edffd2");
  } else if (lucky) {
    shape(c, "#df283a", "M-10.43 6.18 Q0 8.4 10.43 6.18", 3.27);
    dot(c, 0, 7.25, 2.82, "#ffbc1a");
    dot(c, -0.55, 6.54, 1.62, "#ffe964");
    dot(c, 0, 7.69, 0.73, "#933c24");
    at(c, 8.85, 6.59, 0.44, () => {
      oval(c, 0, 0, 4.3, 6.46, "#de8125");
      oval(c, 0, -0.12, 3.69, 5.88, "#ffcd36");
      for (const y of [-3.72, -2.23, -0.74, 0.75])
        oval(c, 0, y, 2.05, 0.38, "#e99712");
    });
    at(c, -12.72, 2.68 + play * 0.82, 0.16 + play * 0.13, () => {
      box(c, -3.45, -6.5, 7.5, 15.02, 3.75, "#efc695");
      box(c, -3.45, -6.81, 7.06, 15.39, 3.53, white);
      box(c, -3.58, 1.33, 7.78, 2.03, 1, "#eb3941");
      shape(
        c,
        "#d7896c",
        "M-2.64 -2.17 Q0 1.6 2.61 -2.17 M-1.08 -4.6 L-1.08 -2.47 M1.04 -4.6 L1.04 -2.47",
        0.7,
      );
    });
  } else if (love) {
    const heart =
      "M0 -2.57 C2.5 -6.21 7.25 -3.44 4.31 0.61 Q2.75 2.65 0 4.39 Q-2.75 2.65 -4.31 0.61 C-7.25 -3.44 -2.5 -6.21 0 -2.57";
    const beat = Math.pow((1 + sin(t * 5.2)) / 2, 4);
    shape(c, "#ffcf5a", "M-2 -1.62 Q0 -3.7 2 -1.62", 1.08);
    pair(c, (side) => {
      at(c, 5.62, -1.78, -0.07, () => {
        const s = 1 + beat * 0.07;
        c.scale(s, s);
        shape(c, "#ef2457", heart);
        c.scale(0.79, 0.76);
        shape(c, "#ffc4d0", heart);
        eye(c, -0.09, -0.14, t + 0.44, side > 0 ? 1 : 0);
        oval(c, 2.61, -2.08, 0.55, 1.04, white, 0.51);
      });
    });
    at(c, 0, 6.57, 0, () => {
      box(c, -7.42, -2.47, 14.84, 5.56, 0.74, "#ffadc3", "#cc3659", 0.44);
      path(c, "#fff4da", [-7.1, -2.12, 7.1, -2.12, 0, 1.36]);
      at(c, 0, 0.17, 0, () => {
        c.scale(0.43 + beat * 0.12, 0.46 + beat * 0.12);
        shape(c, "#eb1858", heart);
      });
      pair(c, () => oval(c, 7.52, 0.07, 2.36, 1.97, cream, -0.39));
    });
  }
}

function hamster(c: Pen, look: number, t: number) {
  const toast = look === 1,
    chef = look === 2,
    flower = look === 3,
    music = look === 5;
  const fur = music
    ? "#ed9656"
    : ["#ffb34e", "#e38941", "#955144", "#c67e53"][look]!;
  const munch = sin(5.25 * t);
  if (music) {
    c.translate(0, -0.65 + 0.37 * sin(10.5 * t));
    c.rotate(0.06 * munch);
    c.scale(0.85, 0.92);
    shape(
      c,
      "#483082",
      "M-11.86 -4.25 C-11 -18.28 11 -18.28 11.86 -4.25",
      2.14,
    );
    shape(c, "#b172fa", "M-8.16 -11.54 Q0 -17.72 8.16 -11.54", 1.13);
  }
  if (toast) {
    at(c, 0, 0, -0.06 + 0.04 * sin(t * 2.34), () => {
      const slice =
        "M-12.5 -6.83 C-21 -18.1 21 -18.1 12.5 -6.83 L12.5 6 Q12.5 11 8.5 11 L-8.5 11 Q-12.5 11 -12.5 6 Z";
      shape(c, "#b45528", slice);
      c.scale(0.925, 0.942);
      shape(c, "#ffad42", slice);
      c.scale(0.914, 0.933);
      shape(c, "#fff0b2", slice);
      shape(
        c,
        "#fa971e",
        "M-10 -10 Q-1 -14.3 8 -11 Q13 -10 10 -8 L10 -5 Q9.1 -3.9 8.39 -5 L8.16 -8 Q1 -9 -5 -8 Q-12 -7 -10 -10",
      );
      at(c, -1.74, -10.89, 0.22, () => {
        box(c, -3.83, -2.2, 7.66, 4.4, 1.27, "#e47d22");
        box(c, -3.83, -2.95, 7.66, 4.41, 1.26, "#ffde40");
        taper(
          c,
          "#fff6a8",
          -2.74,
          -1.81,
          -1.31,
          -2.07,
          -0.08,
          -1.91,
          0.4,
          0.34,
        );
      });
    });
    c.translate(0.04, 1.89);
    c.scale(0.75, 0.81);
  } else if (flower) {
    const phase = 0.055 * sin(t * 2.42);
    for (let i = 0; i < 14; i++) {
      at(c, 0, -0.57, (i * Math.PI) / 7 + phase, () => {
        oval(c, 0, -11.32, 2.75, 3.73, i % 2 ? "#ffac1f" : "#ffe036");
      });
    }
    c.translate(0, -0.19);
    c.scale(0.824, 0.868);
  } else if (chef) {
    c.translate(-1, 0.32);
    c.rotate(-0.043);
    c.scale(0.951, 0.963);
  }
  pair(c, (side) => {
    const flick = look === 0 ? 0.32 * sin(t * 3.88 + side) : 0;
    dot(c, 8.46, -7.35 + flick, 3.7, fur);
    dot(c, 8.52, -7.49 + flick, 2.27, "#ff9892");
  });
  oval(c, 0, 0.42, 11.67, 10.78, fur);
  shape(
    c,
    cream,
    "M-3.23 -9.92 Q0 -10.82 3.23 -9.92 C0.93 -7.39 0.31 -2.22 3.77 -0.17 L6 2.82 L-6 2.82 L-3.77 -0.17 C-0.31 -2.22 -0.93 -7.39 -3.23 -9.92",
  );
  oval(c, 0, 5.72, 10.72, 6.34, cream);
  pair(c, (side) => {
    const squash = 0.36 * munch * (side > 0 ? 1 : -0.6);
    oval(c, 7.62 + squash, 3.67, 5.66 + squash, 5.43, cream);
    eye(c, 5.9, -1.4, t + 0.42, toast || music ? 1 : chef && side > 0 ? -1 : 0);
    oval(c, 9.3 + squash, 1.89, 2.1, 1.12, blush);
  });
  at(c, 0, 0.265 * munch, 0, () => {
    if (music) {
      oval(c, 0, 3.09, 1.98, 2.18 + 0.44 * munch, ink);
      oval(c, 0, 4.03 + 0.38 * munch, 1.27, 0.76, "#ff6279");
      box(c, -1.04, 1.45, 2.08, 1.21, 0.32, white);
      oval(c, 0, 0.59, 1.28, 0.89, "#e86667");
      return;
    }
    box(c, -1.41, 1.35, 2.82, 2.28, 0.59, "#a65242");
    box(c, -1, 1.45, 2, 1.7, 0.26, white);
    shape(c, "#ad6150", "M0 1.64 V3.32", 0.24);
    shape(c, ink, "M-2 1.47 Q-1 2.37 0 1.21 Q1.16 2.37 2 1.47", 0.71);
    oval(c, 0, 0.55, 1.13, 0.8, "#ec6c6d");
  });
  if (chef) {
    at(c, -1.12, -9.55, -0.11 + 0.02 * munch, () => {
      dot(c, -4.81, -1.62, 3.61, white);
      dot(c, 0, -2.44, 4.35, white);
      dot(c, 4.8, -1.69, 3.61, white);
      box(c, -6.16, -1.12, 12.32, 4.82, 1.21, white);
      shape(c, "#dae4ef", "M-3.1 0 V2.1 M0 -0.97 V2.1 M3.1 0 V2.1", 0.92);
      box(c, -6.41, 2.55, 12.82, 1.73, 0.87, "#cbd8ed");
    });
    shape(c, "#e5383b", "M-11 5.15 Q0 9 11 5.15 L10 8.05 Q0 11 -10 8.05 Z");
    at(c, 10.49, 4.74, 0.272 + 0.072 * sin(t * 3.67), () => {
      box(c, -0.94, -6.7, 1.88, 11.52, 0.87, "#b26932");
      oval(c, 0, -7.08, 2.69, 3.62, "#e89f44");
      shape(
        c,
        "#613334",
        "M-2.62 -6.11 C-4.49 -12.93 4.57 -12.63 2.71 -6.43 Q2 -5.9 1.94 -3.86 Q0.72 -3.11 0.63 -5.43 Q0.42 -7 -0.85 -6.24 Q-1.83 -4 -2.62 -6.11",
      );
      oval(c, -0.9, -9.03, 0.57, 1, "#d99671", 0.76);
    });
  } else if (flower) {
    pair(c, () => {
      taper(c, "#4b9f37", 2.66, 10.25, 8, 4.21, 12.82, 5.39, 2.67, 0.84);
    });
    at(c, 0, 6.47 + munch * 0.48, 0.17 * munch, () => {
      shape(
        c,
        "#49445e",
        "M0 -3.56 C-4.5 -0.32 -3.28 3.83 0 3.82 C3.28 3.83 4.5 -0.32 0 -3.56",
      );
      pair(c, () => shape(c, "#cec4ad", "M0.31 -2.62 Q2 1.08 0.8 3", 0.69));
    });
  }
  if (music) {
    pair(c, (side) => {
      box(c, 9.49, -6.79, 5.22, 7.57, 2.56, "#583da5");
      box(c, 10.91, -6.54, 3.82, 6.47, 1.87, "#9764ea");
      box(c, 11.91, -5.13, 1.43, 3.84, 0.71, "#ffdb45");
      const shake = munch * side;
      at(c, 8.31, 7 + 0.91 * shake, 0.6 + 0.14 * shake, () => {
        box(c, -0.91, -7.1, 1.82, 10.8, 0.91, "#cb6f35");
        oval(c, 0, -8.4, 3.29, 4.09, "#f44442");
        shape(
          c,
          "#ffde3c",
          "M-3.06 -9.9 Q0 -8.68 3.06 -9.9 Q3.65 -8.2 3.06 -6.95 Q0 -5.39 -3.06 -6.95 Q-3.65 -8.2 -3.06 -9.9",
        );
        shape(c, "#139c78", "M-3.17 -8.77 Q0 -7.46 3.17 -8.77", 1.08);
        oval(c, -1.09, -10.93, 0.99, 0.51, "#fff6b3", -0.48);
        oval(c, 0, 0.17, 2.18, 1.94, "#ffc8a4");
        oval(c, -0.76, -0.74, 0.38, 0.75, "#de8d74");
      });
    });
  } else if (!toast) {
    pair(c, (side) => {
      const x = chef ? (side > 0 ? 10.25 : 4.63) : flower ? 3.68 : 3.91;
      const y = 6.06 + 0.49 * munch;
      oval(c, x, y, 2.2, 2.51, "#ffbc9c", -0.62);
      oval(c, x - 0.21, y - 0.25, 1.74, 1.94, "#ffd6b6", -0.61);
      oval(c, x + 0.12, y - 1.41, 0.26, 0.7, "#ec9b83", -0.52);
    });
  }
}

function sheep(c: Pen, look: number, t: number) {
  const salon = look === 1,
    book = look === 2,
    cake = look === 3,
    tree = look === 5;
  const wool = tree
    ? "#197552"
    : ["#fff5d9", "#ff9eb7", "#c4adf4", "#ffbbbe"][look]!;
  const skin = tree
    ? "#ffe5b5"
    : ["#c59071", "#ffe0b2", "#ffdaae", "#ffc483"][look]!;
  const sway = sin(2.6 * t);
  const whiteTuft = cake ? white : wool;
  c.rotate(salon ? -0.11 + 0.034 * sway : book ? 0.038 * sway : 0.024 * sway);
  if (cake) c.translate(0, 0.62);
  if (book) c.translate(0, -1.34);
  if (tree) {
    c.translate(0, 1.08);
    c.scale(0.978, 0.932);
  }

  oval(c, 0, 0.33, 12, 12.41, wool);
  pair(c, () => {
    dot(c, 9.1, 5.02, 4.38, wool);
    dot(c, 5.63, 8.03, 4.02, wool);
    dot(c, 10.11, 0.04, 3.17, wool);
    dot(c, 8.76, -4.8, 4.77, wool);
    dot(c, 5.14, -8.4, 4.39, wool);
  });
  dot(c, 0, -9.5, 4.6, wool);
  pair(c, (side) => {
    at(c, 8.5, -2.4, 0.09 * sin(3.5 * t + side), () => {
      oval(c, 3.28, 2.31, 3.69, 2.04, skin, 0.55);
      oval(c, 3.59, 2.67, 1.78, 0.96, "#bf7562", 0.55);
    });
  });
  oval(c, 0, 0.72, 8.85, 8.08, skin);
  pair(c, () => {
    const horn = book ? "#785390" : cake ? "#c36136" : "#ad5942";
    dot(c, 9.75, -5.46, 4.21, horn);
    shape(
      c,
      cake ? "#ffe598" : book ? "#ffb86d" : "#ffbc68",
      "M6.78 -4.61 C6.18 -8.87 12.49 -9.39 12.97 -5.88 C13.4 -2.76 9.28 -1.71 8.94 -4.24 Q8.66 -5.88 10.44 -5.7",
      1.47,
    );
  });
  pair(c, () => {
    dot(c, 4.8, -7.34, 3.95, whiteTuft);
    dot(c, 2.79, -6.97, 3.61, whiteTuft);
  });
  dot(c, 0, -6.44, 4.03, whiteTuft);
  if (tree) {
    pair(c, () => {
      dot(c, 6.05, -6.85, 3.54, "#2ba660");
      dot(c, 3.59, -6.61, 3.96, "#2ba660");
      dot(c, 3.12, -10.77, 3.11, "#45c468");
    });
    dot(c, 0, -6.43, 3.94, "#2ba660");
    dot(c, 0, -12.48, 3.44, "#45c468");
    shape(
      c,
      "#144734",
      "M-8.31 -7.29 Q-0.41 -2.47 8.31 -7.29 M-5.14 -11.47 Q0 -7.88 5.14 -11.47",
      0.62,
    );
    const bulbs = [
      [-7.53, -6.79],
      [-3.8, -5.46],
      [0, -4.76],
      [3.8, -5.46],
      [7.53, -6.79],
      [-4.66, -11.13],
      [0, -9.72],
      [4.66, -11.13],
    ] as const;
    bulbs.forEach(([x, y], i) => {
      const light = (1 + sin(4.8 * t + i * 2.84)) / 2;
      dot(
        c,
        x,
        y,
        1.14 + light * 0.22,
        ["#ff454d", "#ffdb45", "#83e8ff"][i % 3]!,
      );
      dot(c, x - 0.21, y - 0.24, 0.27 + 0.64 * light, "#fffac5");
    });
    at(c, 0, -14.51, 0.18 * sway, () => {
      path(
        c,
        "#ffce26",
        [
          0, -3.28, 1.14, -1.01, 3.66, -0.54, 1.74, 1.17, 2.27, 3.76, 0, 2.43,
          -2.27, 3.76, -1.74, 1.17, -3.66, -0.54, -1.14, -1.01,
        ],
      );
      oval(c, -0.47, 0.06, 0.61, 0.79, "#fff8bc", -0.26);
    });
    pair(c, () =>
      taper(c, "#df2948", 1.08, 7.65, 5.51, 8.57, 8.65, 5.44, 1.04, 1.71),
    );
    dot(c, 0, 7.6, 1.74, "#ffd238");
  }
  pair(c, (side) => {
    eye(
      c,
      4.23 + (book ? 0.52 * sway * side : 0),
      0.24,
      t + 0.72,
      salon ? 1 : cake && side === 1 ? -1 : 0,
    );
    oval(c, 6.05, book ? 3.7 : 2.72, 1.76, 1.01, salon ? "#fa777b" : "#ff9184");
  });
  const nose = salon ? "#d85463" : ink;
  shape(
    c,
    nose,
    "M-1.41 1.36 C-1.41 0.43 1.41 0.43 1.41 1.36 Q1.12 2.57 0 2.6 Q-1.12 2.57 -1.41 1.36",
  );
  shape(
    c,
    ink,
    "M0 2.22 V3.5 M-1.72 3.73 Q-0.85 4.72 0 3.44 Q0.85 4.72 1.72 3.73",
    0.72,
  );

  if (salon) {
    for (const i of [-1, 0, 1]) {
      at(c, 5.79 * i, i ? -10.56 : -7.47, i * 0.45 + sway * 0.044, () => {
        c.scale(0.92, 0.94);
        box(c, -3.25, -2.46, 6.5, 4.92, 1.46, "#2baba9");
        box(c, -2.68, -2.51, 5.17, 3.12, 1.19, "#6ef2de");
        for (const x of [-2.79, 2.79])
          box(c, x - 0.56, -2.85, 1.12, 5.7, 0.56, "#e4fff4");
        taper(c, white, -1.4, -1.46, 0, -1.68, 0.87, -1.5, 0.3, 0.3);
      });
    }
    at(c, 9.12, 3.56, 0.16 * sway, () => {
      for (let i = 0; i < 5; i++) {
        c.rotate((2 * Math.PI) / 5);
        oval(c, 0, -1.66, 1.14, 1.76, white);
      }
      dot(c, 0, 0, 1.28, "#ffb625");
    });
  } else if (book) {
    shape(c, ink, "M-0.98 -0.38 Q0 -1.09 0.98 -0.38", 0.9);
    pair(c, () => {
      dot(c, 4.39, 0.18, 3.65, "#fffdf52b");
      c.strokeStyle = ink;
      c.lineWidth = 0.88;
      c.stroke();
      taper(c, ink, 8.25, -0.31, 8.89, -0.73, 9.54, -0.75, 0.59, 0.32);
      oval(c, 6.08, -1.3, 0.44, 0.89, white, -0.68);
    });
    at(c, 0, 0.22 * sway, 0, () => {
      pair(c, () => {
        shape(c, "#14747c", "M0 6.32 Q6.5 4.94 11.35 4.33 L10.94 11.9 H0 Z");
        shape(
          c,
          cream,
          "M0 6.06 Q3.52 3.98 10.13 4.2 L10.13 5.23 Q3.9 5.69 0 7 Z",
        );
        shape(c, "#28beab", "M0 7.45 Q5.13 6.42 11.53 5.77 L11.36 12 H0 Z");
      });
      path(
        c,
        "#dc445c",
        [4.65, 5.34, 6.42, 5.15, 6.67, 8.89, 5.6, 8.18, 4.87, 9.06],
      );
      box(c, -0.66, 6.85, 1.32, 5.23, 0.61, "#196874");
    });
  } else if (cake) {
    at(c, 0, -10.72, 0.08 * sway, () => {
      oval(c, 0, 2, 7.17, 3.64, white);
      shape(
        c,
        "#ed3651",
        "M-3.91 -1.21 C-4 -5.49 4 -5.49 3.91 -1.21 Q3.2 2.83 0 4.65 Q-3.2 2.83 -3.91 -1.21",
      );
      shape(
        c,
        "#459638",
        "M0 -2 L-4.43 -1.27 L-2.83 -3.23 L-4.72 -5 L-0.49 -4.14 L0.7 -5.36 L1.27 -4.32 L4.14 -4.9 L2.66 -3.03 L4.02 -1.74 L0.57 -2.23 L-0.66 -0.94 Z",
      );
      for (const x of [-2.11, 2.11]) oval(c, x, -0.61, 0.39, 0.67, "#ffe991");
      for (const x of [-1.23, 1.23]) oval(c, x, 1.03, 0.39, 0.61, "#ffe991");
      oval(c, 0, 2.51, 0.36, 0.58, "#ffe991");
    });
    shape(
      c,
      "#e8455c",
      "M-12.81 4.82 Q0 7.89 12.81 4.82 L12.48 8.97 H-12.48 Z",
    );
    for (let i = -3; i <= 3; i++) {
      oval(c, i * 3.79, 7.93 - i * i * 0.14, 2.18, 1.56, white);
    }
  }
}

export const batch = [
  {
    id: "shiba",
    name: "Shiba inu",
    draw: shiba,
    festive: "Rey de Oriente",
    variants: [
      "Correo exprés",
      "Baño de espuma",
      "Nigiri de salmón",
      "¡A por la pelota!",
    ],
  },
  {
    id: "cat",
    name: "Gato",
    draw: cat,
    festive: "Carta de amor",
    variants: ["Ovillo travieso", "Soda de melón", "Maneki-neko"],
  },
  {
    id: "hamster",
    name: "Hámster",
    draw: hamster,
    festive: "A ritmo de maracas",
    variants: ["Tostada con miel", "Chef de chocolate", "Girasol glotón"],
  },
  {
    id: "sheep",
    name: "Oveja",
    draw: sheep,
    festive: "Abeto de lana",
    variants: ["Rulos de domingo", "Club de lectura", "Tarta de fresa"],
  },
] as const satisfies readonly Portrait[];

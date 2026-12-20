import { box, dot, oval, ramp, taper, type Paint, type Pen } from "../ink";
import type { Portrait } from "./types";

const ink = "#231e3d";
const milk = "#fff7df";
const red = "#ed3948";
const gold = "#ffcb43";
const sides = [-1, 1] as const;
const curves = new Map<string, Path2D>();

function shape(c: Pen, color: Paint, d: string, width = 0) {
  let p = curves.get(d);
  if (!p) {
    p = new Path2D(d);
    curves.set(d, p);
  }
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.stroke(p);
  } else {
    c.fillStyle = color;
    c.fill(p);
  }
}

function place(c: Pen, x: number, y: number, angle: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  draw();
  c.restore();
}

function pair(c: Pen, draw: (side: number) => void) {
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    draw(s);
    c.restore();
  }
}

function eye(c: Pen, x: number, y: number, t: number, happy = false, gaze = 0) {
  const blink = Math.sin(1.62 * t + 0.4) > 0.995;
  if (happy || blink) {
    taper(
      c,
      ink,
      x - 1.55,
      y + 0.42,
      x,
      y - 1.86,
      x + 1.55,
      y + 0.42,
      0.65,
      0.65,
    );
    return;
  }
  oval(c, x, y, 1.44, 1.84, ink);
  dot(c, x - 0.43, y - 0.6 + gaze, 0.49, "#ffffff");
}

function paw(c: Pen, x: number, y: number, angle: number) {
  place(c, x, y, angle, () => {
    oval(c, 0, 0, 2.44, 3.45, "#87422e");
    oval(c, 0, -0.2, 2.28, 2.75, "#ac5935");
    for (const x of [-0.65, 0.65]) oval(c, x, -2.25, 0.27, 0.79, "#87422e");
  });
}

function skipper(c: Pen) {
  place(c, 0, -8.65, -0.08, () => {
    shape(c, milk, "M-8 2 C-14 -2 -6 -5.8 0 -5.8 S14 -2 8 2 Z");
    shape(c, "#254377", "M-8 0 Q0 -2.6 8 0 L8 2.3 Q0 7 -8 2.3 Z");
    shape(c, gold, "M-7.8 1.1 Q0 0 7.8 1.1", 0.7);
    shape(c, ink, "M-8 2 Q0 1 8 2 Q4 6.9 -8 2");
    dot(c, 0, -1.92, 2.8, "#254377");
    dot(c, 0, -2.92, 0.78, gold);
    shape(c, gold, "M0 -2.5 V-0.3 M-1.6 -1.6 Q0 1.1 1.6 -1.6", 0.67);
  });
}

function tricorn(c: Pen) {
  place(c, 0, -8.6, 0.09, () => {
    shape(c, red, "M-8 3 Q-2 -7 8 1 L9 4 Q0 1 -8 4 Z");
    shape(
      c,
      red,
      "M-8 2 Q-13 -1 -14.5 4 Q-11.5 4.8 -8 2 Q-14 5 -11.5 8 Q-8 7 -8 2",
    );
    shape(
      c,
      gold,
      "M-11.7 -3.9 Q-9 -2 -6 -3.4 Q0 -10.2 6 -3.4 Q9 -2 11.7 -3.9 L9 3 Q0 0.7 -9 3 Z",
    );
    shape(
      c,
      "#372545",
      "M-11 -2.5 Q-7 -1.5 -5.6 -3 Q0 -8.1 5.6 -3 Q7 -1.5 11 -2.5 L8.6 2.3 Q0 0 -8.6 2.3 Z",
    );
    // A fishbone on the hat.
    shape(c, milk, "M-0.4 -1.92 L-3.8 -3.6 V-0.2 Z");
    shape(c, milk, "M-2.7 -1.92 H1 M-0.7 -3 V-0.9", 0.66);
    shape(c, milk, "M0.55 -3.8 Q3.1 -4.2 4 -1.9 Q3 0.25 0.55 0 Z");
    dot(c, 2.43, -2.15, 0.52, ink);
  });
}

function snorkel(c: Pen, t: number) {
  shape(
    c,
    "#156c82",
    "M0.7 4.45 Q5.8 6.53 9.3 5.84 Q12.6 5.45 12.6 2.8 V-10.6",
    2.5,
  );
  shape(
    c,
    "#56f4d5",
    "M0.7 4.15 Q5.8 6.23 9.3 5.54 Q12.2 5.15 12.2 2.6 V-10.6",
    1.27,
  );
  box(c, 10.82, -13.2, 3.52, 5.5, 0.78, red);
  box(c, 10.82, -11.55, 3.52, 1.4, 0, milk);
  for (let i = 0; i < 2; i++) {
    const phase = (t * 0.58 + i * 0.5 + 0.18) % 1;
    const x = -12 + 0.83 * Math.cos(phase * 5.5);
    const y = -4 - phase * 10.5;
    const radius = (0.85 + i * 0.45) * Math.sin(phase * Math.PI);
    dot(c, x, y, radius, "#baffff");
    dot(c, x, y, radius * 0.65, "#65cef2");
    dot(c, x - radius * 0.33, y - radius * 0.38, radius * 0.26, "#ffffff");
  }
}

function crab(c: Pen, t: number) {
  const bounce = Math.sin(t * 3.5);
  place(
    c,
    0,
    -9.79 + 0.13 * bounce,
    0.04 * bounce - 0.08 * Math.sin(t * 2.35),
    () => {
      pair(c, (s) => {
        shape(
          c,
          "#d22b39",
          "M3 -0.2 Q4.4 -0.3 6 1.5 M3 0.8 Q4.3 1.1 4.7 2.5",
          0.95,
        );
        shape(c, red, "M3 -0.7 Q6 0 6.8 -2.1", 1.3);
        place(c, 7.05, -1.26, 0.4 + 0.2 * s * Math.sin(5 * t), () => {
          shape(
            c,
            "#ff4930",
            "M0 0 C-3.9 -0.4 -2.2 -4.1 -1.7 -3.8 L0 -2 L1.3 -4 C2.6 -4 3.55 -0.15 0 0",
          );
          oval(c, -1.48, -2.04, 0.38, 0.73, "#ff9a67", 0.15);
        });
      });
      oval(c, 0, -0.2, 4.6, 2.9, "#ff5931");
      pair(c, () => {
        dot(c, 1.94, -2.78, 1.55, "#ff5931");
        dot(c, 1.94, -2.78, 0.84, ink);
        dot(c, 1.74, -3.03, 0.26, milk);
      });
      shape(c, "#902237", "M-0.9 -0.56 Q0 0.68 0.9 -0.56", 0.53);
    },
  );
}

function otter(c: Pen, look: number, t: number) {
  const captain = look === 1,
    dive = look === 2,
    pirate = look === 3,
    guest = look === 4;
  const bob = Math.sin(t * 2.35);
  c.translate(look === 5 ? 2.41 : 0, bob * 0.26);
  c.rotate(guest ? 0.08 * bob : pirate ? 0.06 : 0);
  pair(c, () => {
    dot(c, 9.38, -5.7, 2.83, "#ac5232");
    dot(c, 9.38, -5.7, 1.54, "#713740");
  });
  oval(c, 0, 0.95, 11.85, 10.6, ramp(c, -8, 9, "#e49046", "#bd612f"));
  if (!captain && !pirate && !guest) {
    shape(
      c,
      "#e49046",
      "M-4 -8 Q-4 -10.4 -1 -11.25 L-1 -9.85 Q0 -11.6 2 -11 Q0 -8.8 4 -7",
    );
  }
  shape(
    c,
    "#ffd491",
    "M-10 4 Q-10 0 -5 0.5 Q0 -2.8 5 0.5 Q10 0 10 4 C10 14 -10 14 -10 4",
  );
  pair(c, (s) => {
    oval(c, 7.82, 2.08, 1.87, 0.97, "#ff8274", -0.12);
    if (!dive && (look !== 5 || s > 0)) {
      shape(c, "#6f3938", "M8.54 3 L12.8 2.5 M8.62 4.3 L12.14 5.29", 0.54);
    }
    if (!pirate && !dive) oval(c, 4.95, -3.35, 1.35, 0.56, "#ffe4aa", 0.1);
  });
  if (captain) skipper(c);
  if (pirate) {
    shape(c, ink, "M-1 -7 L10.5 1.33", 0.94);
    tricorn(c);
    oval(c, 5.05, -0.05, 3.03, 2.59, ink, 0.28);
    shape(c, gold, "M4.16 -1.23 L5.84 1.06 M6.18 -0.88 L3.83 0.69", 0.67);
    place(c, 10.26, -3.47, -0.28 + 0.26 * Math.sin(3.79 * t), () => {
      dot(c, 0, 0, 0.74, gold);
      shape(c, gold, "M0 0.29 C-2.49 2.56 2.49 2.56 0 0.29", 0.68);
    });
  }
  if (dive) {
    snorkel(c, t);
    box(c, -10.68, -5.92, 21.36, 8.66, 3.36, "#d95717");
    box(c, -10.68, -6.37, 21.36, 8.44, 3.36, "#ffb829");
    box(
      c,
      -9.48,
      -5.27,
      18.96,
      6.44,
      2.55,
      ramp(c, -5, 1.2, "#33bdcc", "#acf5e9"),
    );
    pair(c, () => shape(c, "#eafff9", "M6.9 -1.3 L8.47 -3.42", 0.7));
  }
  const eyeY = dive ? -1.75 : guest ? -1.12 : -0.36;
  eye(c, -5.1, eyeY, t + 0.2, look === 5, guest ? -0.35 : 0);
  if (!pirate)
    eye(c, 5.1, eyeY, t + 0.2, captain || look === 5, guest ? -0.35 : 0);
  oval(c, 0, 2.23, 4.72, 2.9, milk);
  if (guest) oval(c, 0, 3.19, 1, 1.2, ink);
  else {
    if (captain || pirate) {
      oval(c, 0, 3.18, 1.48, 1.37, ink);
      oval(c, 0, 3.88, 0.99, 0.56, "#ff7780");
    }
    shape(
      c,
      ink,
      "M0 1.1 V2.31 Q-1.5 3.76 -2.38 2.43 M0 2.31 Q1.5 3.76 2.38 2.43",
      0.62,
    );
  }
  oval(c, 0, 0.73, 1.97, 1.24, ink);
  oval(c, -0.52, 0.41, 0.61, 0.24, "#a38996");
  if (!look) {
    place(c, 0, 6.06 + bob * 0.2, bob * 0.09, () => {
      shape(
        c,
        "#fa657e",
        "M-1.25 2.2 Q-5.8 0.4 -4.13 -0.85 Q-3.53 -2.2 -2.36 -1.9 Q-1.17 -3 0 -2.16 Q1.17 -3 2.36 -1.9 Q3.53 -2.2 4.13 -0.85 Q5.8 0.4 1.25 2.2",
      );
      pair(c, () => {
        shape(c, "#ffbdab", "M0.48 1.87 L1.07 -1.83 M1 1.75 L3.28 -0.96", 0.7);
        paw(c, 5.42, 1.5, -0.53);
      });
    });
  } else if (captain) {
    shape(c, "#235187", "M-11 5 Q-2 9 11 5 L9 11 H-9 Z");
    shape(c, red, "M-9 5.25 Q-4 6 -1 6.9 Q2 7.72 9 5.67 L1 9 H-3 Z");
    oval(c, 11.38, 4.9, 2.4, 4.6, "#235187", -0.12);
    oval(c, 11.13, 2.25, 2.49, 1.33, milk, -0.1);
    paw(c, 10.85, -1 + bob * 0.5, -0.47);
  } else if (dive) {
    box(c, -1.82, 2.38, 4.1, 2.92, 1.36, "#164164");
    oval(c, 0.25, 3.82, 1.18, 0.62, "#22869c");
    dot(c, -4.9, 5.98, 2.95, ramp(c, 3, 8.7, "#ffffff", "#efd9ff", "#9d95dc"));
    dot(c, -5.8, 4.82, 0.87, "#ffffff");
    paw(c, -8.29, 7.94, 0.42);
    paw(c, -1.58, 8.42, -0.47);
  } else if (look === 5) {
    lantern(c, t);
  } else if (guest) {
    crab(c, t);
    pair(c, () => paw(c, 7.24, 6.15 + bob * 0.34, -0.28));
  } else {
    shape(c, "#832353", "M-10 5 Q0 8.8 10 5 L9 10 H-9 Z");
    shape(c, gold, "M-8 5.86 Q0 8.32 8 5.86", 0.67);
    dot(c, 0, 7, 1.45, gold);
  }
}

function flipper(c: Pen, x: number, y: number, angle: number, shade: string) {
  place(c, x, y, angle, () => {
    shape(
      c,
      shade,
      "M-2.4 4.8 C-3 -0.37 -1.68 -4.23 0 -4.52 C2.1 -4.7 3.48 1.2 2 4.8 Q0 8 -2.4 4.8",
    );
    shape(
      c,
      "#fffef1",
      "M-1.82 4.8 Q-2.69 -3.33 0 -4.27 Q3.34 -4.3 1.8 4.8 Q0 7.4 -1.82 4.8",
    );
    shape(c, shade, "M-0.74 -2.68 L-0.84 -1.21 M0.42 -2.82 L0.66 -1.43", 0.45);
  });
}

function beachBall(c: Pen, t: number) {
  const b = Math.sin(2.2 * t);
  place(c, 2.22 * b, -10.25 - 1.26 * b * b, 0.22 + b, () => {
    dot(c, 0, 0, 4.27, "#ff4b45");
    shape(
      c,
      "#ffe446",
      "M-1 -1 Q-2.65 -3.04 -0.96 -4.16 A4.27 4.27 0 0 1 2.61 -3.38 Q-0.42 -3.37 -1 -1",
    );
    shape(
      c,
      milk,
      "M-1 -1 Q2.18 -2.31 4.11 -1.17 A4.27 4.27 0 0 1 3.65 2.22 Q3 -0.38 -1 -1",
    );
    shape(
      c,
      "#12cace",
      "M-1 -1 Q1.59 0.42 1.36 4.05 A4.27 4.27 0 0 1 -2 3.77 Q0.32 2.3 -1 -1",
    );
    shape(
      c,
      milk,
      "M-1 -1 Q-2.56 1.92 -3.83 1.88 A4.27 4.27 0 0 1 -4.07 -1.29 Q-2.6 -0.32 -1 -1",
    );
    dot(c, -1, -1, 0.99, "#ffffff");
    oval(c, 0.38, -3.08, 0.9, 0.36, "#fff9d7", -0.14);
  });
}

function conch(c: Pen, t: number) {
  place(c, 10.8, -1.15 + 0.25 * Math.sin(t * 2.9), 0.35, () => {
    shape(
      c,
      "#e55568",
      "M-4 1 Q-5 -1 -2.76 -3.57 L-2.06 -5.7 L-0.94 -4.45 L1.05 -6.38 L1.8 -4.52 L4.32 -5.67 L4.12 -3.49 L6.4 -3.72 L5 -0.8 Q6.62 4.64 0.45 5.38 L-5.7 5.32 Q-4.48 3.12 -4 1",
    );
    oval(c, 0.45, 0.22, 4.76, 4.57, ramp(c, -4.5, 5.2, "#ffaf76", "#ff7772"));
    shape(
      c,
      "#ffefd4",
      "M-2.08 -2.42 A3.83 3.83 0 1 1 -3.08 1.69 C-4.9 -2.9 1.46 -4.42 2.31 -0.7 C2.75 1.89 0 2.29 -0.57 0.94 Q-0.96 -0.2 0.36 -0.53",
      0.93,
    );
    shape(
      c,
      "#ffe996",
      "M-5.7 5.4 Q-4.64 3.29 -5.16 -0.11 Q-5.26 -2.46 -3.8 -2.79 Q-4.59 3.69 0.53 5.15 Q-3.49 4.9 -5.29 6.47 Z",
    );
  });
}

function reefCrown(c: Pen, t: number) {
  place(c, 0, -8.11, Math.sin(t * 1.5) * 0.035, () => {
    pair(c, () => {
      shape(
        c,
        "#ff5369",
        "M2 2.04 Q5 -1.43 5.5 -5.79 M4.5 -1 Q9.78 -1.36 10.33 -4.68 M5.98 -1.1 Q10.2 0 12.36 -1.72",
        1.94,
      );
      shape(
        c,
        "#ff9b91",
        "M5 -2.91 Q7.48 -3.94 7.74 -5.68 M9 -2.5 L8.61 -3.99",
        1.25,
      );
      dot(c, 5.62, -5.77, 0.96, "#ffc7bc");
      dot(c, 10.34, -4.74, 1.07, "#fff9e4");
      for (let i = 0; i < 3; i++) {
        dot(c, 4.4 + 2 * i, 0.75 + 0.3 * i * i, 1.18, "#d7c4f6");
        dot(c, 4.3 + 2 * i, 0.44 + 0.3 * i * i, 0.97, "#ffffff");
      }
    });
    shape(
      c,
      gold,
      "M0 -6.94 C2 -5.36 4.36 -2.99 4.04 -0.79 Q3.89 2.55 0 3.3 Q-3.89 2.55 -4.04 -0.79 C-4.36 -2.99 -2 -5.36 0 -6.94",
    );
    shape(
      c,
      ramp(c, -5, 2.21, "#a2ffed", "#00c9cb", "#08659b"),
      "M0 -5.63 Q3.07 -2.38 3 -0.92 Q2.91 1.77 0 2.3 Q-3.02 1.77 -3 -0.89 Q-3.07 -2.38 0 -5.63",
    );
    oval(c, -1.08, -1.96, 0.65, 1.27, "#ffffff", 0.41);
  });
}

function seal(c: Pen, look: number, t: number) {
  const play = look === 1,
    music = look === 2,
    queen = look === 3,
    snow = look === 5;
  const shade = queen ? "#b7a7ee" : "#a6c6df";
  const sway = Math.sin(t * 2.2);
  c.translate(
    music ? -2.58 : 0,
    play ? 2.53 - 0.27 * sway * sway : 0.18 * sway,
  );
  c.rotate(play ? 0.12 * sway : music ? 0.18 + 0.05 * sway : look ? 0 : -0.08);
  oval(
    c,
    0,
    1.7,
    11.94,
    10.48,
    ramp(
      c,
      -7.83,
      9,
      queen ? "#d1c1fb" : "#d2eafa",
      "#fffdf3",
      queen ? "#efe5ff" : "#dfedf5",
    ),
  );
  if (!queen) {
    oval(c, -4.28, -5.26, 1.58, 1.01, shade, -0.49);
    dot(c, -1.59, -6.37, 0.64, shade);
    dot(c, -2.33, -4.66, 0.53, shade);
  } else reefCrown(c, t);
  pair(c, (s) => {
    const y = play ? -1.73 : -0.45;
    const happy = music || (play && s === -1);
    eye(c, 5.18, y, t + 0.55, happy);
    if (queen && Math.sin(1.62 * (t + 0.55) + 0.4) <= 0.995)
      shape(c, ink, "M5.59 -1.56 Q6.63 -1.31 7.16 -2.64", 0.62);
    oval(c, 7.65, y + 2.17, 2.1, 1.11, "#ff989e", -0.13);
  });
  const noseY = play ? -0.84 : 0.51;
  place(c, 0, noseY, 0, () => {
    if (!queen && !music && !snow) {
      oval(c, 0, 2.52, 1.96, 1.72, ink);
      oval(c, 0, 3.29, 1.42, 0.86, "#ff7692");
    }
    pair(c, () => {
      oval(c, 1.71, 0.96, 2.61, 1.75, "#fffaeb");
      dot(c, 3.51, 0.99, 0.31, shade);
      dot(c, 2.81, 1.74, 0.27, shade);
      shape(c, ink, "M0 0.21 V1.34 Q1.23 3.74 2.59 1.89", 0.64);
      shape(c, "#514962", "M4.03 2.11 L10.11 2.68 M4.15 3.19 L9.33 4.86", 0.49);
    });
    if (!snow)
      shape(
        c,
        ink,
        "M0 0.95 C-3.1 -0.44 -1.4 -1.91 0 -1.28 C1.4 -1.91 3.1 -0.44 0 0.95",
      );
  });
  if (snow) {
    snowman(c, t);
  } else if (play) {
    flipper(c, -9.98, 3.09, -0.91, shade);
    flipper(c, 10.27, 2.33, 0.99, shade);
    c.rotate(-0.12 * sway);
    c.translate(0, -2.53 + 0.27 * sway * sway);
    beachBall(c, t);
  } else if (music) {
    conch(c, t);
    flipper(c, 11, 5.84, 0.38, shade);
    flipper(c, -4.42, 8.2, 0.69, shade);
  } else if (queen) {
    pair(c, () => {
      shape(c, "#1877bd", "M0 8 Q7 7 11 5 L10 11 H0");
      for (let i = 0; i < 4; i++) {
        const x = 2.15 + i * 2.49,
          y = 7.55 - i * i * 0.22;
        dot(c, x, y, 1.41, "#a899e4");
        dot(c, x - 0.14, y - 0.25, 1.21, "#fffdf2");
      }
    });
    dot(c, 0, 7.6, 2.26, gold);
    dot(c, 0, 7.49, 1.43, "#15c9c7");
  } else {
    flipper(c, 11, 3.74, 0.62 + 0.35 * Math.sin(4.4 * t), shade);
    flipper(c, -5.7, 8.57, 0.94, shade);
  }
}

function spout(c: Pen, t: number) {
  const lift = Math.sin(t * 2.82);
  place(c, -1, -7.75, 0.06 * lift, () => {
    c.scale(1, 0.96 + 0.07 * lift);
    pair(c, (s) => {
      if (s === 1) c.scale(1.08, 0.81);
      shape(
        c,
        "#84fcff",
        "M-0.4 0.45 Q-0.24 -6.79 3.91 -7.06 C7.94 -7.57 6.9 -2.96 4.39 -4.06 Q2 -5.21 1.04 0.45",
      );
      shape(
        c,
        "#ffffff",
        "M0.22 -0.55 Q1.56 -7.73 5.48 -6.3 Q2.33 -6.45 0.22 -0.55",
      );
      oval(
        c,
        6 + 0.35 * lift,
        -1.78 + s * 0.69 * lift,
        0.68,
        1.02,
        "#deffff",
        -0.43,
      );
    });
    oval(c, 0.47, -6.52 + 0.42 * lift, 0.77, 1.22, "#d7ffff", 0.11);
    oval(c, 0, 0.06, 2.4, 0.58, "#7ef6f2");
  });
}

function sailboat(c: Pen, t: number) {
  place(
    c,
    -0.47,
    -8.23 + 0.16 * Math.sin(t * 2.8),
    0.1 * Math.sin(t * 2.8),
    () => {
      shape(c, "#743956", "M-0.57 0 V-6.34", 0.53);
      shape(c, gold, "M-0.57 -6.31 L-4.39 -5.6 L-0.57 -4.56 Z");
      shape(c, "#fffae9", "M-0.03 -6.38 Q4.59 -3.76 5.17 -1.05 H0 Z");
      shape(c, red, "M-1.16 -4.36 L-1.15 -1.04 H-5.48 Z");
      shape(c, red, "M-5.9 -0.48 H6.22 L4.1 2 H-4.36 Z");
      for (let i = -1; i <= 1; i++) dot(c, i * 2.63, 0.55, 0.52, milk);
      shape(
        c,
        "#ebfffc",
        "M-7.94 2.25 Q-6.09 0.69 -4.09 1.8 Q-1.95 2.77 0 1.33 Q2 2.77 4.2 1.71 Q6.24 0.86 7.61 2.37 Q5.89 1.8 4.19 2.78 Q1.74 3.79 0 2.53 Q-2.18 3.97 -4.21 2.88 Q-6 1.78 -7.94 2.25",
      );
    },
  );
}

function island(c: Pen, t: number) {
  place(c, -0.78, -6.81, 0, () => {
    oval(c, 0, 0.6, 7, 1.28, "#fff1ad");
    oval(c, 0, 0.25, 5.7, 1.51, "#ffca54");
    shape(
      c,
      "#98492d",
      "M-2.06 0 Q-2.17 -3.11 1.12 -5.51 L1.52 -5.27 Q-0.58 -3.33 -0.02 0 Z",
    );
    place(c, 1.17, -5.2, 0.14 * Math.sin(2.4 * t), () => {
      shape(
        c,
        "#008053",
        "M0 0 Q4.76 -0.37 5.32 3.63 Q3.08 2.01 0 0.18 Q-3.71 1.02 -5.12 3.29 Q-5.77 0.07 0 0",
      );
      shape(
        c,
        "#74d332",
        "M0 0 Q-2.65 -3.97 -6.57 -0.53 Q-3.82 -1.04 0 0 Q2.36 -4.36 6.51 -1.88 Q3.65 -1.73 0 0",
      );
      shape(
        c,
        "#27af50",
        "M0 0 Q-4.18 -2.65 -7.9 1.02 L-5.91 0.8 L-6.06 1.59 Q-1.67 0.27 0 0 Q4.63 -2.72 6.62 1.32 L4.41 0.96 L4.56 1.59 Z",
      );
      dot(c, -0.84, 0.23, 0.81, "#b45722");
      dot(c, 0.69, 0.43, 0.94, "#8c3c2a");
    });
  });
  box(c, -3.05, -1.67, 6.1, 1.49, 0.57, "#ff4e4a");
  pair(c, () => {
    shape(
      c,
      "#ff4e4a",
      "M0.67 -2.13 Q0.84 -4.32 10.85 -3.37 L10.39 0.05 C10.06 5 0.83 4.5 0.67 -2.13",
    );
    shape(
      c,
      ramp(c, -2.88, 2.58, "#15355e", "#522e62"),
      "M1.67 -1.87 Q2.67 -3.17 9.69 -2.57 L9.43 -0.19 C8.86 3.73 2.14 3.05 1.67 -1.87",
    );
    shape(c, "#75dafd", "M5.05 -2.41 L7.18 1.72 M7.22 -2.42 L8.56 0.26", 0.61);
  });
}

function lighthouse(c: Pen, t: number) {
  place(c, -1.21, -7.07, 0, () => {
    const turn = Math.cos(t * 1.84);
    c.save();
    c.scale(turn, 1);
    shape(c, "#ffed9c80", "M0 -5.07 L13.2 -8.1 Q14.17 -5.8 12.84 -2.45 Z");
    shape(c, "#ffffbad0", "M0 -5.07 L12.9 -6.48 L12.81 -4.37 Z");
    c.restore();
    shape(
      c,
      "#20325d",
      "M-5.81 0.73 Q-4.92 -1.7 -2 -0.97 L1 -1.32 Q3.84 -2.08 5.71 0.75 Z",
    );
    shape(c, milk, "M-1.72 -4.11 H1.72 L2.39 0.66 H-2.39 Z");
    shape(c, red, "M-1.98 -2.85 H1.98 L2.17 -1.47 H-2.17 Z");
    box(c, -2.09, -6.51, 4.18, 2.61, 0.36, "#264673");
    box(c, -1.52, -6.36, 3.04, 2.19, 0.28, "#ffde43");
    dot(c, 0.37 * turn, -5.2, 0.78, "#fffeda");
    box(c, -2.58, -4.44, 5.16, 0.7, 0.33, "#183c6b");
    shape(c, red, "M-2.65 -6.33 Q0 -10.06 2.65 -6.33 Z");
    shape(
      c,
      "#affafa",
      "M-6.49 0.59 Q-4.13 -0.67 -1 0.55 Q2.37 1.76 6.06 0.19",
      0.57,
    );
  });
}

function whale(c: Pen, look: number, t: number) {
  const sail = look === 1,
    islander = look === 2,
    beacon = look === 3;
  const bob = Math.sin(2.18 * t + 1.1);
  const belly = beacon ? "#ace7fc" : "#fff7d9";
  const back = beacon
    ? "#5655b4"
    : sail
      ? "#15bbbd"
      : islander
        ? "#2ec7e8"
        : "#309bee";
  const fluke = beacon ? "#33378e" : sail ? "#067593" : "#1671c8";
  c.translate(-0.84, bob * 0.16);
  place(c, 11.02, -4.23, 0.08 * bob - 0.12, () => {
    shape(
      c,
      fluke,
      "M-4.7 6.5 Q0 4.6 -0.83 -1.71 Q-4.9 -2.38 -4.58 -6.49 Q-0.36 -6.63 0.32 -3.26 Q2.05 -6.16 5.05 -5.62 Q4.72 -1.7 1.04 -1.41 Q3.13 5.21 -1.61 8.83 Z",
    );
    shape(
      c,
      back,
      "M-4.58 -6.49 Q-1.15 -4.75 0.32 -3.26 Q-0.36 -6.63 -4.58 -6.49 M0.32 -3.26 Q2.05 -6.16 5.05 -5.62 Q1.54 -4.07 0.32 -3.26",
    );
  });
  if (islander) c.rotate(-0.045);
  const skin = ramp(
    c,
    -7,
    8,
    back,
    beacon ? "#383993" : sail ? "#2cccd4" : "#53c8ff",
  );
  oval(c, 0, 1.62, 12.28, sail ? 8.78 : 9.61, skin);
  shape(
    c,
    belly,
    "M-11 5.93 Q-8.51 3.84 -3.62 4.35 Q0 4.78 3.23 4.25 Q8.77 3.7 11 5.93 Q9.69 11.6 0 11.64 Q-9.69 11.6 -11 5.93",
  );
  pair(c, (s) => {
    shape(
      c,
      beacon ? "#69bbe0" : "#efcb9a",
      "M1.52 5.5 Q1.76 7.16 1.48 8.4 M4.62 5.24 Q5.36 6.63 5.56 8.23",
      0.52,
    );
    oval(
      c,
      10.72,
      5.44 - s * 0.29 * bob,
      4.17,
      1.86,
      fluke,
      0.62 - s * bob * 0.16,
    );
    oval(c, 8.32, 2.92, 1.98, 1.07, beacon ? "#ff93bd" : "#ff9687", -0.13);
    if (!islander) {
      if (beacon) {
        oval(c, 5.83, 0.19, 1.94, 2.11, "#c8f0ff");
        dot(c, 5.75, 0.17, 1.68, ink);
        dot(c, 5.16, -0.45, 0.6, "#ffef85");
        dot(c, 8.55, -1.54, 0.82, "#88e5ec");
        dot(c, 6.91, -3.32, 0.49, "#88e5ec");
        dot(c, 4.77, -4.45, 0.37, "#88e5ec");
      } else eye(c, 5.8, 0.19, t + 0.98, sail || (look === 5 && s < 0));
    }
  });
  if (sail || islander || look === 5) {
    shape(
      c,
      ink,
      "M-3.23 1.03 Q0 1.67 3.23 1.03 C2.91 5.72 -2.89 5.72 -3.23 1.03",
    );
    oval(c, 0, 3.47, 1.84, 0.83, "#ff777f");
  } else shape(c, ink, "M-3 1.81 Q0 4.83 3 1.81", 1.07);
  if (!islander && !beacon && look !== 5) {
    oval(c, -6.57, sail ? -3.3 : -3.81, 1.93, 0.69, "#bef9ff", -0.45);
    if (!sail) dot(c, -3.93, -4.8, 0.55, "#bef9ff");
  }
  if (sail) sailboat(c, t);
  else if (islander) island(c, t);
  else if (beacon) lighthouse(c, t);
  else if (look === 5) kabuto(c, t);
  else spout(c, t);
}

function pot(c: Pen, t: number) {
  place(c, 1.18, -7.55, 0.25 + 0.086 * Math.sin(3.11 * t), () => {
    shape(
      c,
      "#12599a",
      "M-6.73 1.54 Q-11.48 -2.52 -5.29 -5.63 L-5.33 -6.43 H5.33 L5.29 -5.63 Q11.48 -2.52 6.73 1.54 Z",
    );
    box(c, -5.49, -6.73, 10.98, 1.46, 0.46, "#1e3762");
    shape(
      c,
      "#fcf6df",
      "M-7.78 -3.45 Q-8.72 -1.58 -7.43 0.65 H7.43 Q8.72 -1.58 7.78 -3.45 Z",
    );
    for (let i = -1; i <= 1; i++) {
      place(c, 4.27 * i, -0.22, 0, () => {
        shape(c, "#3188d3", "M-2.16 0 Q0 -4.36 2.15 0 H1.3 Q0 -2.63 -1.3 0 Z");
        dot(c, 0, -0.34, 0.58, "#3188d3");
      });
    }
    box(c, -8.34, 0.39, 16.68, 2.03, 0.8, "#173b71");
    box(c, -6.98, 0.57, 3.64, 0.59, 0.28, "#4ca7d4");
  });
}

function explorer(c: Pen, t: number) {
  place(c, -0.75, -8.89, -0.15, () => {
    shape(c, "#ffcf3d", "M-7.4 1 Q-7.24 -5.55 0 -5.55 Q7.27 -5.55 7.36 1");
    shape(c, "#139391", "M-7.4 -1.75 Q0 -2.7 7.4 -1.75 L7.55 0.89 H-7.55 Z");
    oval(c, 0, 0.87, 10.38, 1.8, "#ffab23");
    oval(c, 0, 0.46, 10.38, 1.55, "#ffdd55");
    shape(c, "#fff4ac", "M-7.85 0.18 Q-5.45 -0.27 -2.8 -0.22", 0.56);
  });
  const sweep = Math.sin(2.31 * t);
  place(c, -4.83, -0.25, 0.22 * sweep - 0.22, () => {
    shape(c, "#72452a", "M0 -1.87 L-4.7 -3.19 L-4.7 3.19 L0 1.87 Z");
    box(c, -1.37, -2.22, 1.95, 4.44, 0.38, "#ffbb30");
    box(c, -4.31, -2.81, 1.82, 5.62, 0.37, "#ff9230");
    dot(c, -4.76, 0, 3.98, "#f89b25");
    dot(c, -5.07, 0, 3.73, "#ffda4e");
    dot(c, -5.07, 0, 3.05, "#543451");
    dot(c, -5.07, 0, 2.42, ramp(c, -2.41, 2.43, "#2bdbed", "#1661af"));
    oval(c, -6.07 + 0.45 * sweep, -0.99, 1.21, 0.67, "#ffffff", -0.45);
    dot(c, -4.44, 0.57, 0.45, "#acebff");
    shape(c, "#ed3545", "M-0.78 1.8 Q-3.28 3.62 -8.91 4.04", 2.11);
    dot(c, -2.54, 2.8, 0.51, "#ffb4a0");
    dot(c, -4.45, 3.33, 0.62, "#ffb4a0");
  });
  place(c, 5.53, 6.78, -0.25 + 0.12 * sweep, () => {
    shape(
      c,
      "#ffdf9f",
      "M-4.22 -3.64 Q-2.21 -2.91 0 -3.54 Q1.91 -4.17 4.69 -3.36 V3.76 H-4.22 Z",
    );
    box(c, -4.87, -3.83, 1.56, 7.63, 0.73, "#efb353");
    box(c, 3.79, -3.52, 1.26, 7.03, 0.57, "#efb353");
    shape(
      c,
      "#c43235",
      "M-2.49 -2.15 L-0.19 0.09 M-0.19 -2.15 L-2.49 0.09",
      0.78,
    );
    shape(c, "#79bfc1", "M0.58 -3.66 Q1.39 -2.45 3.89 -2.08 V-3.56 Z");
    dot(c, 0.69, -0.73, 0.36, "#995246");
    dot(c, 1.88, -0.05, 0.36, "#995246");
    dot(c, 2.34, 1.15, 0.36, "#995246");
    oval(c, 4.14, 1.43, 1.45, 2.36, "#ec3349", 0.45);
  });
}

function takoyaki(c: Pen, t: number) {
  place(c, 0, -8.51, 0.05 * Math.sin(2.68 * t), () => {
    place(c, 5.48, -3.26, 0.89, () =>
      box(c, -0.59, -4.69, 1.18, 6.2, 0.59, "#ffdb8d"),
    );
    shape(
      c,
      "#7c2936",
      "M-10 4 Q-9.21 -3.71 0 -3.86 Q8.85 -3.77 10.64 4.09 C7.21 1 8.39 5.16 6.29 4.11 C4.27 2.86 2.3 2.46 1.71 4.02 C0.97 6.41 -0.94 5.26 -0.88 3.41 C-1 1.76 -4.31 4.15 -6.46 3.62 C-8.19 3.08 -8.79 5.15 -10 4",
    );
    shape(
      c,
      "#ad4130",
      "M-9.95 2.84 Q-7.31 -4.05 0 -3.92 Q7.49 -3.79 10.07 2.54 Q0 0.83 -9.95 2.84",
    );
    shape(
      c,
      "#fff6c2",
      "M-9.02 2.52 Q-5.94 -1.31 -2.26 -2.35 C-0.88 -2.72 -5.1 0.69 -5.11 1.73 S1.43 -2.49 2.89 -2.09 S-1.73 1.72 -0.64 2.34 S6.11 -1.23 6.31 -0.57 Q6.53 -0.05 4.65 1.98",
      1.03,
    );
    for (const [x, y, a] of [
      [-6.58, 0, -0.52],
      [-1.11, -0.78, 0.5],
      [3.11, 1.32, -0.6],
      [6.65, 1.43, 0.8],
      [-3.55, 2.32, 0.27],
    ] as const) {
      place(c, x, y, a, () =>
        box(c, -0.87, -0.43, 1.78, 0.93, 0.19, "#258652"),
      );
    }
    shape(c, "#ff425b", "M-4.05 -3.13 L0.22 -4.97 L-0.44 -3 L3.61 -3.55", 1.13);
    shape(c, "#ff8593", "M-1.74 -4.85 L2.21 -2.71", 0.85);
  });
}

function octopus(c: Pen, look: number, t: number) {
  const trapped = look === 1,
    scout = look === 2,
    snack = look === 3;
  const swish = Math.sin(t * 3.1);
  const arms = trapped ? "#a752d5" : snack ? "#ec6a2e" : "#f0374c";
  const face = trapped ? "#ec83f2" : snack ? "#ffbc43" : "#ff6855";
  const shadow = trapped ? "#842dac" : snack ? "#b13729" : "#bc2345";
  const suckers = trapped ? "#f7acfd" : snack ? "#ffda85" : "#ffb4a0";
  c.translate(0, 0.19 * swish - 0.29);
  pair(c, (s) => {
    place(
      c,
      7.04,
      4.71,
      s * 0.11 * swish - (scout && s === 1 ? 0.45 : 0),
      () => {
        shape(
          c,
          shadow,
          "M-3.42 3 Q3.42 6.17 6.65 0.43 Q8.73 -3.5 6.8 -4.84 Q5.37 -5.77 4.72 -3 Q3.8 -0.4 -1.96 -1",
        );
        shape(
          c,
          arms,
          "M-2.49 3 C3.91 4.12 7.35 0.73 7.35 -3.6 Q6.81 -6.4 5.21 -4.87 C3.68 -3.66 5 0.39 -3.1 -1.8",
        );
        dot(c, 5.97, -3.45, 0.76, suckers);
        dot(c, 5.27, -1.21, 0.93, suckers);
      },
    );
    oval(c, 4.89, 6.68, 3.38, 2.86, shadow, -0.28);
  });
  oval(c, 0, -1.33, 10.78, 9.94, ramp(c, -10, 5, face, arms));
  pair(c, (s) => {
    oval(c, 2.87, 6.4 + s * 0.37 * swish, 2.48, 1.94, arms, -0.46);
    oval(c, 6.3, 6.36 - s * 0.42 * swish, 1.76, 1.57, arms, -0.49);
    if (!scout && look !== 5)
      oval(c, 6.83, 6.94 - s * 0.42 * swish, 0.81, 0.43, suckers, -0.53);
    oval(c, 7.24, 2.26, 2.04, 0.99, trapped ? "#ff8fa2" : "#ff9a8c", -0.1);
    if (trapped) {
      shape(
        c,
        ink,
        "M3.58 -0.44 C3.11 -2.4 6.42 -3.07 6.74 -0.56 C7.03 1.72 3.27 2.15 2.99 -0.51 Q2.96 -3.03 5.83 -2.96",
        0.8,
      );
      dot(c, 4.88, -0.53, 0.83, ink);
    } else eye(c, 4.79, -0.2, t + 1.77, snack || (scout && s === 1));
  });
  const mouthY = 2 + 0.13 * Math.cos(4.61 * t);
  oval(c, 0, mouthY + 0.33, 2.77, 2.39, shadow);
  oval(c, 0, mouthY, 2.86, 2.35, snack ? milk : "#ffd3a1");
  oval(c, 0, mouthY, 1.42, 1.08 + 0.33 * swish, ink);
  if (trapped) pot(c, t);
  else if (scout) explorer(c, t);
  else if (snack) takoyaki(c, t);
  else if (look === 5) seaDay(c, t);
  else {
    oval(c, -4.39, -7.39, 2.32, 1.06, "#ffb58e", -0.56);
    dot(c, -0.73, -8.7, 0.77, "#ffb58e");
    dot(c, 6.45, -5.39, 0.88, "#ff9577");
    dot(c, 4.27, -6.41, 0.49, "#ff9577");
  }
}

function lantern(c: Pen, t: number) {
  const drift = Math.sin(2.18 * t);
  place(c, 0, -7.62, -0.15, () => {
    shape(
      c,
      "#205586",
      "M-9.8 2.62 Q-1.2 -4.91 9.45 2.12 L10.28 4.21 Q-0.12 -1.34 -10.37 4.63 Z",
    );
    place(c, 6.02, 0.62, 0.16 * drift, () => {
      oval(c, 1.78, -1.92, 1.48, 2.67, "#166fa0", 0.83);
      oval(c, -1.44, -1.87, 1.31, 2.29, "#166fa0", -0.63);
      dot(c, 0, 0, 1.26, gold);
    });
  });
  shape(
    c,
    "#184877",
    "M-10.26 4.14 Q-4 8 0.73 7.88 Q7.56 6.61 10.82 3.84 L10 10 H-8 Z",
  );
  shape(c, "#57ccc6", "M6.59 5.42 L0.86 8.39 H4.68 L9.91 4.13 Z");
  paw(c, 5.84, 7.47, -0.87);
  place(
    c,
    -11.18 + 0.83 * drift,
    0.39 + 0.35 * Math.sin(t * 2.7),
    0.03 * drift,
    () => {
      const warm = c.createRadialGradient(0, 0, 1.02, 0, 0, 8.68);
      warm.addColorStop(0, "#ffdb65ab");
      warm.addColorStop(1, "#ffb31b00");
      dot(c, 0, 0, 8.68, warm);
      shape(c, "#902741", "M-4.38 -5.8 H4.38 L3.72 4.66 H-3.72 Z");
      shape(
        c,
        ramp(c, -5.31, 4.53, "#ff963b", "#fff7ad", "#ffbb47"),
        "M-3.63 -5.27 H3.64 L2.98 4.06 H-2.98 Z",
      );
      shape(c, "#ffeebd", "M1.99 -5.12 L1.64 3.91", 0.4);
      for (let i = 0; i < 5; i++) {
        place(c, -0.65, -0.52, i * Math.PI * 0.4, () => {
          oval(c, 0, -1.12, 0.77, 1.06, "#fe6748");
        });
      }
      dot(c, -0.65, -0.52, 0.6, "#fff286");
      box(c, -4.69, -5.9, 9.38, 0.99, 0.29, "#683049");
      box(c, -5.57, 3.88, 11.14, 1.49, 0.36, "#783841");
      shape(
        c,
        "#2faaca",
        "M-6.45 5.15 Q-5.08 4.35 -2.7 5.16 Q0 6.09 3 5.19 Q5.18 4.68 7.21 5.52 Q10.01 6.45 12.64 9.21 H-7.21 Z",
      );
      shape(
        c,
        "#bcffff",
        "M-5.36 5.81 Q-1.86 6.72 2.47 5.86 M1.56 7.34 H4.65",
        0.52,
      );
    },
  );
}

function snowman(c: Pen, t: number) {
  const wind = Math.sin(t * 3.2);
  place(c, -0.52, -8.07, -0.19 + 0.04 * wind, () => {
    box(c, -5.42, -6.58, 10.84, 7.35, 1.02, "#272440");
    box(c, -5.42, -2.57, 10.84, 2.09, 0, "#ef4444");
    box(c, -7.69, -0.72, 15.38, 1.54, 0.73, "#272440");
    box(c, -4.21, -5.42, 1.01, 2.42, 0.48, "#63597d");
    shape(
      c,
      "#028353",
      "M4.28 -1.55 Q1.8 -3.06 2.84 -5.85 Q5.55 -5.12 4.28 -1.55 Q5.91 -4.76 8.42 -3.21 Q7.12 -0.33 4.28 -1.55",
    );
    dot(c, 5.05, -1.21, 1.07, "#ff3743");
    dot(c, 3.35, -1.77, 0.86, "#ff6a44");
  });
  shape(
    c,
    "#ff701e",
    "M-0.52 -1.08 Q-2.5 -0.16 -0.8 1.84 L4.36 1.07 Q5.59 0.89 4.4 0.44 Z",
  );
  shape(c, "#ffaf36", "M-0.79 -0.83 Q-1.26 -0.48 -1.14 -0.14 L4.33 0.72 Z");
  place(c, 7.16, 6.51, 0.12 * wind, () => {
    shape(
      c,
      "#c72a47",
      "M1 1.38 C4.51 1.86 7.52 -1.08 7.63 -4.87 Q5.46 -6.44 4.54 -6.11 Q4.61 -3.06 0 -1.54 Z",
    );
    shape(c, milk, "M4.47 -4.69 L7.36 -3.26", 0.95);
  });
  shape(c, red, "M-11.34 4.68 Q0 7.93 11.34 4.68 V7.64 Q0 11.6 -11.34 7.64 Z");
  for (const x of [-8.76, -3, 2.77, 8.76]) {
    oval(c, x, 7.43 - x * x * 0.015, 0.74, 1.49, milk, 0.04 * x);
  }
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.31 + 0.37 * i) % 1;
    const x = (i === 1 ? 1 : -1) * (11.76 + 1.35 * Math.sin(phase * 5.18 + i));
    dot(
      c,
      x,
      -15.14 + 13.59 * phase,
      (0.89 + i * 0.07) * Math.sin(phase * Math.PI),
      "#fffef5",
    );
  }
}

function kabuto(c: Pen, t: number) {
  const sway = Math.sin(2.87 * t);
  place(c, -0.64, -7.24, 0.05 * sway, () => {
    pair(c, (s) => {
      place(c, 7.15, 0.24, s * 0.09 * sway, () => {
        shape(c, "#98253b", "M-2 -2 L3 0 L4.76 5.16 L0.27 3.5 Z");
        shape(c, "#fb4a38", "M-2 -2 L3 0 L4.76 5.16 Z");
      });
    });
    shape(c, "#223462", "M-10.47 1.1 L0 -7.94 L10.47 1.1 Z");
    shape(c, "#364d92", "M-10.47 1.1 L0 -7.94 V1.1 Z");
    shape(c, red, "M-10.47 1.1 L0 -2.81 L10.47 1.1 L0 2.53 Z");
    shape(c, "#f2712b", "M-10.47 1.1 L0 0.3 L10.47 1.1 L0 2.53 Z");
    pair(c, () => {
      shape(c, gold, "M0 -0.55 L7.85 -7.59 L6.06 -2.34 Z");
      shape(c, "#fff3a0", "M0 -0.55 L7.85 -7.59 L4.48 -2.83 Z");
    });
    shape(c, gold, "M0 -3.66 L2.25 -0.76 L0 1.93 L-2.25 -0.76 Z");
    shape(c, "#fff3a0", "M0 -3.66 V1.93 L-2.25 -0.76 Z");
  });
}

function seaDay(c: Pen, t: number) {
  const tide = Math.sin(t * 2.64);
  place(c, -0.4, -11.08 + 0.19 * tide, 0.06 * tide, () => {
    pair(c, () => {
      place(c, 2, 0.04, 0.22 * tide, () => {
        shape(
          c,
          "#dbebf7",
          "M0 0 Q2.96 -3.76 6.25 -2.01 Q3.3 -1.74 1.94 0.61 Q1.03 1.71 0 0",
        );
        shape(
          c,
          ink,
          "M4.32 -2.49 Q5.13 -2.57 6.25 -2.01 Q5.36 -1.87 4.61 -1.37 Z",
        );
      });
    });
    oval(c, 0, -0.79, 3.44, 3.15, "#fffbf1");
    dot(c, -1.52, -1.22, 0.53, ink);
    dot(c, 1.52, -1.22, 0.53, ink);
    shape(c, "#ffad22", "M-1.12 -0.08 Q0 -0.86 1.12 -0.08 L0 0.96 Z");
  });
  place(c, 0, 0.19 * tide, 0.06 * tide, () => {
    shape(
      c,
      "#d7e9ff",
      "M-12.42 2.55 C-14.91 9.22 14.91 9.22 12.42 2.55",
      4.42,
    );
    shape(
      c,
      "#fffdf1",
      "M-12.42 2.55 C-14.91 8.73 14.91 8.73 12.42 2.55",
      3.73,
    );
    pair(c, () => {
      shape(
        c,
        "#e64937",
        "M5.01 4.71 Q7.92 4.37 9.18 3.56 L11.32 7.53 Q9.34 8.38 5.73 8.99 Z",
      );
      shape(
        c,
        "#d53038",
        "M10.61 2.96 L14.41 2.29 Q14.63 -0.18 12.27 0.2 Q10.08 0.56 10.61 2.96",
      );
      oval(c, 9.69, 4.71, 1.69, 2.23, "#f45056", 0.51);
      dot(c, 9.38, 4.93, 0.72, "#ffb4a0");
    });
  });
}

export const batch = [
  {
    id: "otter",
    name: "Nutria",
    draw: otter,
    festive: "Farol de Obon",
    variants: [
      "Capitana de puerto",
      "A por perlas",
      "Corsaria carmesí",
      "Polizón con pinzas",
    ],
  },
  {
    id: "seal",
    name: "Foca",
    draw: seal,
    festive: "Muñeco de nieve",
    variants: ["Pelota al aire", "Canto de caracola", "Reina del arrecife"],
  },
  {
    id: "whale",
    name: "Ballena",
    draw: whale,
    festive: "Kabuto de papel",
    variants: ["Viento en popa", "Isla de verano", "Faro de medianoche"],
  },
  {
    id: "octopus",
    name: "Pulpo",
    draw: octopus,
    festive: "Gaviota a bordo",
    variants: ["Pulpo en su olla", "Rumbo al tesoro", "Takoyaki de Osaka"],
  },
] as const satisfies readonly Portrait[];

import type { Portrait } from "./types";
import {
  box,
  dot,
  oval,
  path,
  ramp,
  taper,
  type Paint,
  type Pen,
} from "../ink";

const ink = "#231e3d";
const ivory = "#fff4d2";
const gold = "#ffcc43";

// Contours in local face coordinates. Only the static silhouettes are cached.
const outlines = new Map<string, Path2D>();
function shape(c: Pen, paint: Paint, d: string, line = 0) {
  let p = outlines.get(d);
  if (!p) {
    p = new Path2D(d);
    outlines.set(d, p);
  }
  if (line) {
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = line;
    c.strokeStyle = paint;
    c.stroke(p);
  } else {
    c.fillStyle = paint;
    c.fill(p);
  }
}

function mirror(c: Pen, side: (s: number) => void) {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    side(s);
    c.restore();
  }
}

function eye(c: Pen, x: number, y: number, t: number, closed = false) {
  if (closed || Math.cos(t * 1.79 + 1.7) > 0.99) {
    taper(
      c,
      ink,
      x - 1.63,
      y + 0.49,
      x,
      y - 1.95,
      x + 1.63,
      y + 0.49,
      0.62,
      0.62,
    );
  } else {
    oval(c, x, y, 1.43, 1.83, ink);
    dot(c, x - 0.38, y - 0.59, 0.46, "#fff");
  }
}

// The carp is a windsock. Its open mouth stays attached to the horn.
function windsock(c: Pen, t: number) {
  c.save();
  c.translate(-6.2, -11.8);
  c.rotate(-0.035 + 0.062 * Math.sin(t * 2.7));
  shape(
    c,
    "#ed424e",
    "M0 -3 Q6 -4 12 -1.3 L16 -3 14.9 0 16 3 12 1.35 Q6 4 0 3Z",
  );
  shape(c, "#ff9464", "M0 3 Q6 4 12 1.35 L15.9 3 14.9 0 Q8 2 0 1Z");
  oval(c, 0, 0, 0.95, 3.04, ivory);
  dot(c, 3, -0.48, 2.02, ivory);
  dot(c, 2.65, -0.68, 1.14, ink);
  shape(c, gold, "M6 -2 Q8 -0.8 6 0.4 M8.6 -1.8 Q10.5 -0.65 8.6 0.55", 1.03);
  c.restore();
}

function breath(c: Pen, t: number) {
  c.save();
  c.translate(2.25, 4.85);
  c.rotate(0.08 * Math.sin(5 * t));
  c.scale(0.96 + 0.055 * Math.sin(4 * t), 0.97 + 0.06 * Math.sin(7 * t));
  shape(
    c,
    "#ff581c",
    "M0 0 C6 -2 4.4 -5.7 9.4 -7.7 Q8.4 -5.85 9.9 -5 Q12 -7 12 -10 C17 0 9 5 0 0",
  );
  shape(c, gold, "M0 0 Q5 -1 7.5 -4.55 L8 -2 Q11 -2 12 -6 C12 0 7 3 0 0");
  shape(c, "#fff7a0", "M0 0 Q4 -0.1 6.7 -1.9 Q7.6 1.9 0 0");
  c.restore();
}

function santJordi(c: Pen, t: number) {
  // The stem pivots between his teeth, with a four-stripe ribbon under the rose.
  c.save();
  c.translate(-0.21, 1.97 + 0.27 * Math.sin(t * 2.15));
  c.rotate(0.049 * Math.sin(t * 2.73));
  shape(c, "#15583e", "M-2 0.63 Q6 -0.44 10.43 -8.2", 1.04);
  shape(c, "#17854a", "M6.15 -3.1 Q3.8 -5.85 6.29 -8.62 Q8 -6.6 6.15 -3.1");
  shape(
    c,
    "#177348",
    "M8.64 -4.7 Q12.04 -5.85 14.64 -3.68 Q11.39 -1.98 8.64 -4.7",
  );
  c.save();
  c.translate(7.65, -4.4);
  c.rotate(-0.45 + 0.085 * Math.sin(4.21 * t));
  path(c, "#ffd747", [-1.42, 0, 1.42, 0, 1.42, 5, 0, 4.18, -1.42, 5]);
  c.fillStyle = "#d92034";
  for (let i = 0; i < 4; i++) c.fillRect(-1.41, i * 1.01 + 0.4, 2.82, 0.54);
  c.restore();
  c.translate(10.2, -8.63);
  c.rotate(0.45);
  shape(c, "#14663e", "M0 5 Q-2 4 -4.1 1.35 L0 3 4.1 1.35 Q2 4 0 5");
  shape(
    c,
    "#bc1539",
    "M-4.27 -1.71 C-4.46 -4.8 -1.51 -4.68 0 -4.21 C3.99 -5 4.97 -1.5 4.38 -0.1 C4.18 5.13 -4.82 5.04 -4.27 -1.71",
  );
  shape(
    c,
    "#ff4547",
    "M-3.63 -1.13 C-5.24 -5 -0.17 -5.57 1.9 -4.2 C4.33 -2.71 2.24 -0.61 0.51 0.13 Q-0.56 -2.1 -3.63 -1.13",
  );
  shape(
    c,
    "#ad0d35",
    "M-2.71 -2.3 C-1.25 -4.6 3.7 -3.1 1.04 -1 Q1.16 -3.29 -2.71 -2.3",
  );
  oval(c, -2.03, -3.58, 1.12, 0.4, "#ff9780", -0.49);
  shape(
    c,
    "#f51e3c",
    "M-4.81 -1.72 Q-0.23 -2.14 2.38 2.89 C-0.83 4.55 -4.95 2.82 -4.81 -1.72",
  );
  shape(
    c,
    "#ff5555",
    "M-1.01 3.44 Q0.5 -1.09 4.46 -2.22 Q5.53 3.28 -1.01 3.44",
  );
  c.restore();

  // A page lifts from the book, crosses the spine and settles on the other side.
  c.save();
  c.translate(-1.35, 5.63 + 0.16 * Math.sin(t * 2.15 + 0.62));
  mirror(c, () => {
    shape(c, "#942242", "M0 -0.89 Q3.99 -3.03 9.57 -2.44 L9.57 4.9 0 6Z");
    shape(c, "#e9ab4e", "M0 -0.38 Q3.96 -2.65 8.99 -2.63 L8.99 4.4 0 5Z");
    shape(c, ivory, "M0 -0.38 Q3.4 -3.18 8.32 -3.15 L8.32 3.23 0 4.58Z");
    taper(c, "#e6ae65", 6.39, -1.41, 3.51, -0.95, 1.51, 0.64, 0.33, 0.28);
    oval(c, 9.15, 1.54, 2.16, 2.1, "#26724d");
    oval(c, 8.76, 0.91, 2.12, 1.84, "#8ee590", -0.45);
  });
  const turn = Math.cos(t * 1.55);
  if (Math.abs(turn) > 0.02) {
    c.scale(turn, 1 + 0.2 * (1 - turn * turn));
    shape(
      c,
      "#fffcdd",
      "M0 -0.38 Q2.56 -3.19 6.96 -3.25 L6.58 1.98 Q3.31 2.35 0 4.47Z",
    );
    shape(c, "#c88e47", "M0 -0.38 Q2.56 -3.19 6.96 -3.25", 0.37);
  }
  c.restore();
  shape(c, "#ac653e", "M-1.35 5.28 L-1.35 9", 0.54);
}

function dragon(c: Pen, look: number, t: number) {
  const fire = look === 1,
    pearl = look === 2,
    storm = look === 3,
    carp = look === 4,
    jordi = look === 5;
  const [hide, mane, horn, nose, nostril] = (
    [
      ["#5bd8ad", "#137778", gold, "#fff1be", "#975232"],
      ["#ff8259", "#b53047", "#ffe37e", "#ffcd8c", "#a73e33"],
      ["#5bbaf6", "#3055ae", "#ffebbd", "#c5f6ff", "#3173aa"],
      ["#a089f7", "#4a3183", "#ffdb32", "#ffc5db", "#8d4575"],
      ["#ffa8bd", "#bc3f69", ivory, "#ffe9c3", "#ad4b51"],
      ["#89e086", "#177354", "#ffe159", "#fff1bd", "#916032"],
    ] as const
  )[look]!;
  const wave = Math.sin(2.15 * t);
  c.save();
  if (jordi) {
    c.translate(-2.18, -2.32);
    c.scale(0.87, 0.84);
  }
  c.translate(
    fire ? -1.25 : 0,
    (carp ? 1.05 : pearl ? -0.55 : 0) + 0.32 * wave,
  );
  if (fire) {
    c.rotate(-0.07);
    c.scale(0.93, 0.99);
  }
  if (carp) c.scale(1, 0.94);
  mirror(c, () => {
    if (storm) {
      path(
        c,
        horn,
        [3, -7, 4, -15, 9.8, -15, 6.8, -11.8, 10.2, -11.8, 4.3, -5],
      );
    } else {
      if (pearl) c.translate(0, 0.39);
      shape(
        c,
        horn,
        "M4.5 -6 Q7 -9.5 6.2 -13.8 M6.5 -10.5 Q8.8 -10.2 9.7 -12.35",
        2.32,
      );
    }
    if (pearl) {
      shape(c, mane, "M7 -4 Q9 -9 14 -10 L13 -5 15 -4 12 -1 13 1 7 2Z");
      path(c, "#86f1ea", [8, -3, 13, -8.3, 11.5, -4.2, 13.3, -3.8, 8.5, -0.7]);
    } else {
      shape(c, mane, "M6 -4 Q8 -8 13.1 -8.6 Q14 -2 8 -1Z");
      taper(c, horn, 9, -4.15, 10.6, -6.1, 12.05, -6.75, 1.32);
    }
    oval(c, 9.1, 4.5, 3.3, 5.25, mane, -0.16);
  });
  oval(c, 0, 0.8, 11.3, 10.18, hide);
  if (fire) {
    shape(
      c,
      mane,
      "M-8 -6 Q-3 -7 -4.6 -14 Q-2 -14 0 -11 L0.5 -15 Q7 -12 7.8 -6 Q4 -8 2.1 -4 Q-1 -8 -8 -6",
    );
    shape(c, gold, "M-2 -8 Q0 -9 2 -12 Q5 -10 4.4 -8 Q0 -9 -2 -8");
  } else if (pearl) {
    shape(
      c,
      "#dafffb",
      "M-8 -6 Q-3 -8 -3.8 -13 Q0 -13 2 -10 Q5 -11 5.4 -14 C12 -7 2 -2 0 -5 Q3 -6 2 -8 Q0 -5 -8 -6",
    );
  } else {
    shape(
      c,
      mane,
      "M-8 -6 Q-6.5 -10 -2.5 -9 Q-1 -11.6 3.2 -11 Q2.1 -10 2.5 -9 Q6.8 -10 8 -6 Q4 -7.6 1.55 -4 Q0 -4.4 -1 -6.5 Q-4.7 -5 -8 -6",
    );
  }
  if (carp) windsock(c, t);
  mirror(c, (s) => {
    oval(c, 8.05, 1.51, 1.94, 1.15, "#ff8a80");
    eye(
      c,
      5.56,
      -1.34 + (pearl ? 0.42 : 0),
      t,
      fire || (carp && s < 0) || (jordi && s > 0),
    );
    if (storm) taper(c, horn, 4.35, -3.9, 5.85, -3.42, 7.6, -4.9, 0.66, 0.25);
    if ((fire || jordi) && s === 1) return;
    c.translate(4.5, 3.55);
    c.rotate(0.07 * Math.sin(3.1 * t + s * 0.7));
    if (storm) {
      path(
        c,
        horn,
        [0, 1, 6, -2, 5.5, -0.1, 10.4, -3.5, 6.7, 1.5, 6.8, 0, 0, 2],
      );
    } else {
      shape(c, horn, "M0 0 C4 -0.4 10 4 9.7 -2.2 Q9.4 -4.1 7.9 -3.1", 1.07);
    }
  });
  oval(c, 0, 4.1, 6.55, 3.75, nose);
  mirror(c, () => oval(c, 2.14, 2.36, 0.79, 1.02, nostril, -0.36));
  if (fire) {
    oval(c, 1.2, 5.1, 1.49, 1.16, ink);
    breath(c, t);
  } else if (pearl) {
    c.translate(0, -0.44 + 0.32 * Math.sin(t * 2.15 + 0.7));
    dot(c, 0, 7.02, 3.78, "#4776bc");
    dot(c, 0, 7.02, 3.39, ramp(c, 3.6, 9, "#fff8fb", "#ffacd7", "#aa82fa"));
    oval(c, -1.12, 5.65, 1.04, 0.7, "#fff", -0.6);
    mirror(c, () => {
      oval(c, 4.17, 7.85, 2.32, 1.86, mane, -0.72);
      oval(c, 3.79, 7.21, 2.2, 1.7, hide, -0.72);
    });
  } else {
    shape(c, ink, "M-2.1 4.9 Q0 6.85 2.1 4.9", 0.94);
    if (storm)
      mirror(c, (s) => {
        c.translate(0.6 * wave * s, 0.19 * wave);
        dot(c, 12.18, 7.74, 3.63, "#e6dbff");
        dot(c, 8.4, 8.77, 3.15, "#fff2ef");
        dot(c, 11.42, 6.84, 2.55, "#fff2ef");
      });
  }
  c.restore();
  if (jordi) santJordi(c, t);
}

function kagamiMochi(c: Pen, t: number) {
  // The Daruma itself is the first rice cake. A little orange balances on the second.
  c.save();
  c.translate(0, -10.92);
  c.rotate(-0.064 * Math.sin(t * 2.37));
  oval(c, 0, -1.47, 8.37, 3.77, "#ffdcbd");
  oval(c, 0, -1.96, 8.31, 3.76, "#fffef1");
  mirror(c, () => {
    shape(c, "#db2736", "M0 1.74 Q5 1.92 8.2 -0.16", 0.81);
    shape(c, "#fcbb2f", "M0 2.59 Q4.56 2.73 8.76 0.25", 0.57);
    shape(
      c,
      "#e73a41",
      "M0 1.88 C1.54 -1.43 4.59 -1.11 3.63 0.44 Q2.98 1.41 0 1.88",
      0.68,
    );
  });
  dot(c, 0, 1.84, 1.21, "#f9b32e");
  c.translate(0.91 * Math.sin(t * 2.37 + 0.25), -7 + 0.2 * Math.sin(4.74 * t));
  c.rotate(0.16 * Math.sin(t * 2.37 + 0.28));
  oval(c, 0, 0, 3.85, 3.19, "#ff8c23");
  oval(c, -1.42, -1.1, 1, 0.57, "#ffde67", -0.61);
  shape(c, "#266942", "M0 -2.85 Q2.32 -6.01 6.3 -4.16 Q4 -1.2 0 -2.85");
  c.restore();
}

// A spring at its weighted base brings the doll back upright.
function daruma(c: Pen, look: number, t: number) {
  const brush = look === 1,
    plum = look === 2,
    sunrise = look === 3,
    mochi = look === 5;
  const shell = mochi
    ? "#fffef1"
    : (["#ef403e", "#2954a8", "#fa709b", "#ffc327"] as const)[look]!;
  const trim = sunrise || mochi ? "#fb5236" : plum ? "#ffdf9c" : gold;
  const face = plum ? "#fff2da" : mochi ? "#ffe6b7" : "#ffdfa1";
  const rock = Math.sin(2.37 * t);
  c.translate(brush ? -1.35 : 0, 8.6);
  c.rotate(
    rock * (sunrise ? 0.155 : 0.072) + (brush ? -0.105 : plum ? 0.09 : 0),
  );
  c.translate(0, -8.6);
  if (brush || sunrise) c.scale(0.92, 0.93);
  if (mochi) {
    c.translate(0, 2.1);
    c.scale(0.98, 0.754);
  }
  if (sunrise) {
    // Alternating folds frame the red sun on a ceremonial fan.
    c.save();
    c.translate(0, -4.3);
    c.rotate(0.057 * Math.sin(t * 3));
    for (let i = -4; i < 4; i++) {
      const a = i * 0.28,
        b = (i + 1) * 0.28;
      path(c, i % 2 === 0 ? "#ef6834" : "#ffdf62", [
        0,
        0,
        12.15 * Math.sin(a),
        -12.15 * Math.cos(a),
        12.15 * Math.sin(b),
        -12.15 * Math.cos(b),
      ]);
    }
    dot(c, 0, -8.35, 3.45, ivory);
    dot(c, 0, -8.35, 2.42, "#ed4030");
    c.restore();
  }
  shape(
    c,
    shell,
    "M0 -12 C8 -12 11.85 -6 12.5 2.3 Q13.2 12 0 12 Q-13.2 12 -12.5 2.3 C-11.85 -6 -8 -12 0 -12",
  );
  shape(
    c,
    face,
    "M0 -8.1 C6.45 -8.1 10 -5 10 -0.3 C10 4.25 5.3 5.4 0 5.4 C-5.3 5.4 -10 4.25 -10 -0.3 C-10 -5 -6.45 -8.1 0 -8.1",
  );
  oval(c, -3.7, -10, 2.21, 0.69, "#ffffff91", -0.24);
  mirror(c, (s) => {
    taper(c, trim, 8.2, 4.38, 7.85, 6.15, 6.24, 8.53, 0.76, 0.28);
    taper(c, trim, 10.73, 3.1, 10.91, 5.7, 9.07, 7.57, 0.65, 0.26);
    const brow = plum ? "#982749" : ink;
    shape(
      c,
      brow,
      "M0.8 -4.5 C1.4 -7.55 5.75 -8 8.14 -4.4 Q5.3 -5.82 3.55 -4.18 Q1.65 -2.65 0.8 -4.5",
    );
    if (plum) {
      eye(c, 4.45, -1.18, t, true);
    } else {
      oval(c, 4.52, -1.04, 3.26, 2.86, "#fffdf9");
      if (!brush || s === -1) {
        oval(c, 4.35 - s * 0.24 * rock, -1.05, 1.91, 2.03, ink);
        dot(c, 3.82 - s * 0.24 * rock, -1.69, 0.54, "#fff");
      }
    }
    oval(c, 7.5, 1.46, 1.74, 0.91, plum ? "#ff7991" : "#ff9072");
    shape(
      c,
      brow,
      "M0.22 2.22 Q1.79 1.1 3.15 2.46 Q4.35 3.42 6.36 2.2 Q5.43 5.17 1.9 3.42Z",
    );
    if (sunrise) taper(c, "#af401e", 4, 5.15, 5, 6.65, 5, 8.95, 0.48, 0.31);
  });
  oval(c, 0, 1.67, 1.06, 0.65, plum ? "#ed4658" : "#c53627");
  oval(c, 0, 8.64, 4.28, 2.55, trim);
  oval(c, 0, 8.99, 2.73, 1.92, shell);
  if (mochi) kagamiMochi(c, t);
  if (brush) {
    c.save();
    c.translate(10.5, 6.72);
    c.rotate(0.19 + 0.071 * Math.sin(t * 2.35));
    box(c, -1.57, -11.4, 3.14, 17, 1.3, "#ffa33b");
    box(c, -1.62, -11.2, 3.24, 3.1, 0.52, ink);
    box(c, -1.55, -8.8, 3.1, 0.84, 0.2, "#ffdf75");
    shape(
      c,
      ivory,
      "M-1.52 -10.67 Q-4.75 -15.4 1.81 -19.3 Q0.9 -17.64 2.44 -14.71 Q3.03 -12.7 1.52 -10.67Z",
    );
    shape(
      c,
      ink,
      "M-2.47 -13.56 Q-2.63 -16.77 1.81 -19.3 Q1.04 -17.63 2.44 -14.71 Q1.76 -15.12 1.12 -14.46 Q-0.4 -12.9 -2.47 -13.56",
    );
    c.restore();
  }
  if (plum) {
    c.save();
    c.translate(7.48, -8.18);
    c.rotate(0.23 * rock);
    oval(c, -4, -1.91, 3.49, 1.56, "#387f62", 0.59);
    oval(c, 2.14, 3.42, 3.14, 1.59, "#387f62", 0.78);
    for (let k = 0; k < 5; k++) {
      oval(c, 0, -2.36, 2.06, 2.6, "#fff1e8");
      oval(c, 0, -1.3, 1.18, 1.8, "#ff98b0");
      c.rotate(Math.PI * 0.4);
    }
    dot(c, 0, 0, 1.84, "#fdad23");
    dot(c, -0.45, -0.55, 0.58, "#fff9ac");
    c.restore();
  }
}

function courier(c: Pen, t: number) {
  // The cap sits a little to one side. Its brass badge is a tiny envelope.
  c.save();
  c.translate(-1, -9.48);
  c.rotate(-0.13);
  shape(c, "#3059aa", "M-8 0 Q-11 -5 0 -5.54 Q11 -5 8 0 L7 1.93 -7 1.93Z");
  shape(
    c,
    ink,
    "M-7 0.2 Q0 -0.9 7 0.2 Q9.88 3.33 3.92 3.14 Q-3.4 0.93 -7 2.1Z",
  );
  box(c, -2.94, -3.99, 5.88, 3.65, 0.61, gold);
  path(c, "#9a4829", [-2.3, -3.37, 0, -1.98, 2.3, -3.37], 0.51);
  c.restore();
  c.save();
  c.translate(0, 3.51);
  c.rotate(0.12 + 0.115 * Math.sin(t * 2.53));
  box(c, -5.7, 0, 11.4, 7.45, 0.74, "#fff9e0", "#c6724c", 0.59);
  path(c, "#ec975d", [-5.37, 0.28, 0, 3.44, 5.44, 0.28], 0.57);
  shape(
    c,
    "#f3394c",
    "M0 5.04 C-4.43 2.33 -1.32 0.04 0 1.99 C1.32 0.04 4.43 2.33 0 5.04",
  );
  c.restore();
}

function paperCrane(c: Pen, t: number) {
  const wave = Math.sin(t * 2.8);
  c.save();
  c.translate(2.36, -8.71 + 0.25 * wave);
  c.rotate(0.046 * wave);
  path(
    c,
    "#c42e68",
    [
      -3.2, 1.66, -6.54, -1.91, -8.86, -1, -6.2, -3.41, -0.63, 0, 8.91, -2.46,
      2, 1.84,
    ],
  );
  path(c, "#ff7ca1", [-3.42, 0.34, -5.2, -5.54, 1.76, -0.61, 1.32, 1.25]);
  c.save();
  c.rotate(0.11 * wave);
  path(c, "#ffced9", [-2.55, 1.17, 3.54, -5.87, 2.69, 0.54]);
  path(c, "#ff678f", [-2.55, 1.17, 3.54, -5.87, 0.53, 0.81]);
  c.restore();
  path(c, "#ee425d", [-4.77, -0.24, 4.34, 0.21, 0.71, 2.02, -2.46, 1.89]);
  c.restore();
}

function courtCrown(c: Pen, t: number) {
  // A hina doll's gilt crown with swinging peach-blossom beads.
  mirror(c, (s) => {
    shape(
      c,
      ink,
      "M0 -8.17 Q10 -14.75 11.43 -0.27 Q9.68 -3.77 5.5 -4.53 Q1.4 -5.52 0 -8.17",
    );
    shape(
      c,
      "#ec8b22",
      "M0 -7.02 Q4.5 -7.25 9.77 -5.25 L9.77 -8.08 Q4.4 -9.97 0 -9.43Z",
    );
    shape(
      c,
      "#ffde57",
      "M0 -8.1 Q4.5 -8.66 10.92 -6.43 L10.87 -8.28 Q4.41 -10.83 0 -10.07Z",
    );
    c.save();
    c.translate(10.13, -7.31);
    c.rotate(-0.12 + s * 0.155 * Math.sin(2.68 * t));
    shape(c, "#ffcf57", "M0 0 V5.95", 0.83);
    dot(c, 0, 0, 1.55, "#ff9fbd");
    dot(c, 0, 0, 0.68, "#fff8c8");
    dot(c, 0, 3.18, 0.96, "#fff2bf");
    oval(c, 0, 6.33, 1.17, 1.87, "#ff82a0");
    c.restore();
  });
  c.save();
  c.translate(0, -9.07);
  c.rotate(0.065 * Math.sin(2.55 * t));
  mirror(c, () => {
    shape(c, "#ffd943", "M0 1 Q1.51 -4.87 5.95 -4.23 Q6.04 -0.02 0 1");
    oval(c, 0, -2.58, 1.71, 3.49, "#ffdc52");
  });
  dot(c, 0, 0.1, 2.47, "#ffb329");
  dot(c, 0, 0.1, 1.53, "#e8284c");
  dot(c, -0.39, -0.38, 0.5, "#ffe2bd");
  c.restore();
}

function courtFan(c: Pen, t: number) {
  c.save();
  c.translate(3.83, 12.19 + 0.68 * Math.sin(t * 2.97));
  c.rotate(0.15 + 0.21 * Math.sin(t * 2.97 + 0.41));
  const spread = 0.263 + 0.018 * Math.sin(t * 2.97);
  for (let i = -4; i < 4; i++) {
    c.save();
    c.rotate(spread * (i + 0.5));
    const x = 10 * Math.tan(spread / 2);
    path(c, i % 2 ? "#e43860" : "#ff7182", [
      0,
      0,
      -x - 0.06,
      -10,
      x + 0.06,
      -10,
    ]);
    path(c, gold, [-x, -10, x, -10, x * 0.89, -9.17, -x * 0.89, -9.17]);
    c.restore();
  }
  c.translate(0, -6.68);
  for (let i = 0; i < 5; i++) {
    oval(c, 0, -1.22, 1.06, 1.34, ivory);
    c.rotate(0.4 * Math.PI);
  }
  dot(c, 0, 0, 0.98, "#f8b221");
  c.restore();
}

function crane(c: Pen, look: number, t: number) {
  const courierLook = look === 1,
    folded = look === 2,
    silk = look === 3,
    hina = look === 5;
  const dark = folded ? "#376095" : silk ? "#392649" : ink;
  const white = silk ? "#fff0cf" : folded ? "#e1faf9" : "#fffdf2";
  const bob = Math.sin(2.31 * t);
  c.translate(0, 0.33 * bob + (courierLook ? 0.1 : 0));
  c.rotate((courierLook ? -0.053 : silk ? 0.075 : 0) + 0.035 * bob);
  if (folded) {
    mirror(c, (s) => {
      c.save();
      c.rotate(-0.073 * Math.sin(t * 2.8 + s * 0.52));
      path(c, "#4471ab", [6.4, 5, 14.18, -9.37, 14.05, 3.93, 8, 9.56]);
      path(c, "#93c9f1", [6.4, 5, 14.18, -9.37, 12.2, 2.97, 8, 9.56]);
      c.restore();
    });
    path(
      c,
      white,
      [
        -11.4, 1.1, -8.77, -5.5, -4.63, -8.7, 4.63, -8.7, 8.77, -5.5, 11.4, 1.1,
        9.4, 7.7, 6, 11.2, -6, 11.2, -9.4, 7.7,
      ],
    );
    path(c, "#ed4861", [-4.63, -8.7, 0, -10.25, 4.63, -8.7, 0, -6.48]);
    mirror(c, () => {
      path(c, "#b5dff1", [4.63, -8.7, 8.77, -5.5, 11.4, 1.1, 8.95, -0.35]);
      path(c, "#81b6dc", [0, 5.36, 11.4, 1.1, 9.4, 7.7, 6, 11.2]);
      path(c, dark, [7.54, 4.25, 11.4, 1.1, 9.4, 7.7, 6, 11.2]);
    });
    paperCrane(c, t);
  } else {
    oval(c, 0, 1.07, 11.29, 11.2, white);
    mirror(c, () => {
      shape(
        c,
        dark,
        "M6.83 -7.82 Q12 -4.73 11.56 2.57 L10.7 10 4.42 10 C9 6 11.38 0.28 6.83 -7.82",
      );
      if (!silk && !hina) {
        taper(c, dark, 9.91, -2.63, 11.93, -3.05, 13.18, -5.14, 1.56);
        taper(c, dark, 10.47, -1.53, 12.96, -0.21, 13.67, -2.31, 1.22);
      }
    });
    oval(c, 0, courierLook ? -10.75 : -9.62, 5.37, 2.86, "#ef3447");
    oval(c, -1.84, -10.69, 1.66, 0.68, "#ff9d8e", -0.18);
    if (hina) {
      courtCrown(c, t);
      mirror(c, () => {
        path(c, "#dc4c83", [11.37, 2.28, 12.98, 8.7, 0, 11.08]);
        path(c, "#ffc2cc", [11.37, 2.28, 11.99, 4.4, 0, 12.82, 0, 11.08]);
      });
    }
    if (silk) {
      // The crane weaver's crossed silk collar and dangling hair ornaments.
      mirror(c, () => {
        shape(
          c,
          dark,
          "M0 -8.1 C5.6 -13.62 11.9 -8.88 11.45 1.85 Q8.93 -4.02 5.78 -4.33 Q1.96 -4.77 0 -8.1",
        );
        oval(c, 9.88, -7.69, 3.45, 3.83, dark);
      });
      path(c, "#e33b47", [-12, 2, 6, 10.75, -12, 11]);
      path(c, gold, [-12, 2, 6, 10.75, 2.61, 10.75, -12, 4.23]);
      path(c, "#c42548", [12, 2, -6, 10.75, 12, 11]);
      path(c, gold, [12, 2, -6, 10.75, -2.61, 10.75, 12, 4.23]);
      c.save();
      c.translate(10.4, -7.23);
      c.rotate(0.13 * Math.sin(3.1 * t));
      shape(c, gold, "M-3.1 0 L2.52 -3.65 M1 -2 V6 M-0.8 -1 V4.35", 0.59);
      oval(c, 1, 6.2, 0.98, 1.64, "#ffd246");
      oval(c, -0.8, 4.5, 0.95, 1.48, "#ff9358");
      dot(c, 1.1, -2.92, 2.28, gold);
      dot(c, -1.34, -0.48, 1.79, "#f45738");
      dot(c, 0.56, -3.61, 0.69, "#fff8c4");
      c.restore();
    }
  }
  mirror(c, (s) => {
    oval(c, 6.95, 1.61, 2.01, 1.14, silk ? "#ff9a8a" : "#ffaba0");
    eye(c, 4.79, -0.75, t, silk || (folded && s === 1));
  });
  if (courierLook) courier(c, t);
  const tip = courierLook ? 4.47 : 5.94;
  path(c, silk ? "#cc531f" : "#db7528", [
    -2.89,
    1.9,
    0,
    0.43,
    2.89,
    1.9,
    0,
    tip,
  ]);
  path(c, silk ? "#ffa330" : "#ffb72f", [-2.89, 1.9, 0, 0.43, 0, tip]);
  path(c, "#ffda53", [-2.89, 1.9, 0, 0.43, 2.89, 1.9, 0, 2.4]);
  if (hina) courtFan(c, t);
}

export const batch = [
  {
    id: "dragon",
    name: "Dragón",
    variants: [
      "Soplo de fuego",
      "Perla de la marea",
      "Dragón del trueno",
      "Carpa al viento",
    ],
    festive: "La rosa de Sant Jordi",
    draw: dragon,
  },
  {
    id: "daruma",
    name: "Daruma",
    variants: ["Pincel de los deseos", "Flor de ciruelo", "Sol naciente"],
    festive: "Mochi de Año Nuevo",
    draw: daruma,
  },
  {
    id: "crane",
    name: "Grulla",
    variants: ["Correo del cielo", "Mil grullas", "La tejedora"],
    festive: "Abanico imperial",
    draw: crane,
  },
] as const satisfies readonly Portrait[];

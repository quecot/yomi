import type { Portrait } from "./types";
import {
  box,
  dot,
  oval,
  path,
  ramp,
  taper,
  tau,
  type Paint,
  type Pen,
} from "../ink";

const ink = "#231e3d";
const milk = "#fff7da";

function both(c: Pen, draw: (side: number) => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(side);
    c.restore();
  }
}

function fill(c: Pen, color: Paint) {
  c.fillStyle = color;
  c.fill();
}

function stroke(c: Pen, color: Paint, width: number) {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function wave(t: number, period: number, phase = 0) {
  return Math.sin((t * tau) / period + phase);
}

function blink(t: number, phase = 0) {
  return wave(t, 4, phase) < -0.993;
}

function eye(c: Pen, x: number, y: number, closed: boolean, happy = false) {
  if (closed || happy) {
    taper(
      c,
      ink,
      x - 1.7,
      y,
      x,
      y + (happy ? -2.35 : 2.25),
      x + 1.7,
      y,
      0.62,
      0.62,
    );
  } else {
    oval(c, x, y, 1.49, 1.87, ink);
    dot(c, x - 0.45, y - 0.59, 0.49, "#fff");
  }
}

function star(c: Pen, x: number, y: number, r: number, paint: Paint) {
  const vertices: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10;
    const radius = i % 2 ? r * 0.58 : r;
    vertices.push(x + Math.sin(a) * radius, y - Math.cos(a) * radius);
  }
  path(c, paint, vertices);
}

// The front part of the ring crosses the globe. The back part tucks behind it.
function saturn(c: Pen, t: number) {
  c.save();
  c.translate(0, -10.4);
  c.rotate(-0.2 + 0.08 * wave(t, 6));
  c.beginPath();
  c.ellipse(0, 0, 8.7, 2.13, 0, Math.PI, tau);
  stroke(c, "#e78034", 1.65);
  dot(c, 0, 0, 4.85, ramp(c, -4.8, 4.8, "#fff5aa", "#ffae30", "#fe575e"));
  oval(c, -1.15, -2.59, 2.05, 0.78, "#fffad1", -0.23);
  c.beginPath();
  c.ellipse(0, 0, 8.7, 2.13, 0, 0, Math.PI);
  stroke(c, "#fff398", 1.65);
  c.restore();
}

function spyglass(c: Pen, t: number) {
  c.save();
  c.translate(3.85, -0.46);
  c.rotate(-0.6 + wave(t, 4) * 0.16);
  box(c, -1.6, -2.45, 4.4, 4.9, 0.8, ink);
  box(c, 1.18, -1.89, 7, 3.78, 0.35, "#e8811b");
  box(
    c,
    3.8,
    -2.83,
    6.7,
    5.66,
    0.8,
    ramp(c, -2.83, 2.83, "#ffed94", "#ffa326", "#d36128"),
  );
  box(c, 7.5, -3.95, 3.5, 7.9, 1.3, "#743953");
  oval(c, 10.36, 0, 2.57, 4.18, "#ffc23f");
  oval(c, 10.61, 0, 1.78, 3.22, "#163969");
  oval(c, 10.79, 0.46, 1.4, 2.36, ramp(c, -1.9, 2.82, "#2163b0", "#30edee"));
  dot(c, 10.7, -1.13, 0.73, "#fff");
  c.restore();
}

function school(c: Pen, t: number) {
  c.save();
  c.translate(-0.83, -7.23);
  c.rotate(-0.07 + 0.031 * wave(t, 2));
  box(c, -1.18, -8.24, 2.36, 1.39, 0.68, "#d88514");
  c.beginPath();
  c.moveTo(-8.37, -0.3);
  c.bezierCurveTo(-8.37, -10.37, 8.37, -10.37, 8.37, -0.3);
  fill(c, ramp(c, -7, 0, "#ffef67", "#ffc21e"));
  oval(c, -3.68, -5.42, 1.84, 0.64, "#fff9b9", -0.44);
  box(c, -8.21, -3.14, 16.42, 2.25, 0.54, "#ea8f16");
  oval(c, 0, -0.66, 11.36, 1.95, "#c37028");
  oval(c, 0, -1.05, 11.4, 1.85, "#ffdc28");
  dot(c, 0, -2.82, 1.63, "#3266a4");
  dot(c, 0, -2.82, 0.76, milk);
  c.restore();

  oval(c, 0, 8.62, 10.41, 2.94, "#2864a3");
  both(c, () => {
    path(c, "#fffdf2", [0, 6.72, 5.59, 5.21, 3.33, 8.13]);
    box(c, 5.42, 5.19, 2.23, 5.41, 1.1, "#ee403c");
  });
  // Pump the pencil up and down with the right wing.
  c.save();
  c.translate(9.95, 4.3 + 0.6 * wave(t, 2));
  c.rotate(0.25 + 0.12 * wave(t, 2, 0.9));
  box(c, -1.61, -8.15, 3.22, 11.4, 0.41, "#e53d32");
  box(c, -0.68, -8, 1.15, 10.51, 0.14, "#ff8971");
  path(c, "#ffdf9b", [-1.59, -7.84, 0, -11.87, 1.59, -7.84]);
  path(c, ink, [-0.68, -10.15, 0, -11.87, 0.68, -10.15]);
  box(c, -1.69, 1.4, 3.38, 1.66, 0.33, "#ffe34d");
  oval(c, -0.97, -0.22, 2.74, 2, "#8a4c46", -0.78);
  oval(c, -1.28, -0.73, 2.31, 1.49, "#c1754b", -0.78);
  c.restore();
}

function owl(c: Pen, look: number, t: number) {
  const reading = look === 1,
    watching = look === 2,
    planet = look === 3,
    maestro = look === 4;
  const feathers =
    ["#b95836", "#e6863b", "#a5b6da", "#583e8e", "#383458", "#be704b"][look] ??
    "#b95836";
  const brow =
    ["#7e3e3d", "#a8542e", "#5e668f", "#342653", ink, "#89443c"][look] ??
    "#7e3e3d";
  const face = planet ? "#d6b1ff" : watching || maestro ? "#fffef4" : "#fff0c1";
  const sway = wave(t, 4);
  c.translate(watching ? -0.9 : 0, reading ? -0.23 : -0.24 * sway);
  c.rotate(
    watching ? 0.05 + sway * 0.025 : reading ? 0.04 * sway : 0.07 * sway,
  );
  oval(c, 0, 1.6, 12.22, 11.84, feathers);
  both(c, () => {
    c.beginPath();
    c.moveTo(2.9, -9.1);
    c.quadraticCurveTo(7.5, -9.5, 11.6, -12.58);
    c.quadraticCurveTo(12.04, -7.1, 10.21, -3.05);
    c.lineTo(3, -6.9);
    fill(c, feathers);
    taper(
      c,
      planet ? "#ffcd5c" : brow,
      6.8,
      -7.34,
      9.2,
      -8.1,
      10.67,
      -10.59,
      1.45,
    );
  });
  oval(c, 0, 8.2, 8.2, 5.03, face);
  both(c, (side) => {
    oval(c, 4.75, 0.23, 5.94, 6.46, face, 0.21);
    const x = 4.58,
      y = reading ? -0.47 : -0.62;
    if (blink(t) || watching || (maestro && side === 1)) {
      eye(c, x, y, true, watching || maestro);
    } else {
      dot(c, x, y, 4, planet ? "#7c58c2" : maestro ? "#efac61" : "#ffb135");
      dot(c, x, y + (reading ? 0.75 : 0), 3.01, ink);
      if (planet) star(c, x, y, 2.38, "#fff78f");
      else {
        dot(c, x - 0.83, y + (reading ? -0.18 : -1.07), 0.97, "#fff");
        dot(c, x + 1.3, y + (reading ? 1.45 : 1.02), 0.43, "#ffe8c6");
      }
    }
    oval(c, 7.55, 3.12, 1.78, 0.92, "#ff9584", -0.17);
  });
  c.beginPath();
  c.moveTo(-1.9, 1.98);
  c.quadraticCurveTo(0, -0.1, 1.9, 1.98);
  c.quadraticCurveTo(1.7, 3.56, 0, 4.53);
  c.quadraticCurveTo(-1.7, 3.56, -1.9, 1.98);
  fill(c, "#fb7922");
  path(c, "#ffbe38", [-1.9, 1.98, 0, 0.68, 1.9, 1.98, 0, 2.67]);

  if (look === 5) {
    school(c, t);
  } else if (reading) {
    // Slouched beret and a book held open by the tips of both wings.
    oval(c, -2, -10.6, 8.23, 3.46, "#167866", -0.19);
    oval(c, -2.5, -11.28, 7.28, 2.73, "#33b982", -0.19);
    taper(c, "#167866", -1.37, -13.2, -1.4, -14.8, -0.21, -15, 0.65, 0.43);
    c.translate(0, 0.22 * wave(t, 3));
    both(c, () => {
      path(c, "#bd284d", [0, 6.25, 8.65, 3.8, 8.8, 10, 0, 10]);
      c.beginPath();
      c.moveTo(0, 5.7);
      c.quadraticCurveTo(3, 3.95, 7.58, 3.85);
      c.lineTo(7.58, 5.02);
      c.lineTo(0, 7.04);
      fill(c, "#fffcdf");
      path(c, "#ed4054", [0, 6.85, 8.65, 4.47, 8.8, 10, 0, 10]);
      oval(c, 9.2, 6.6, 2.9, 2.1, brow, 0.55);
    });
    path(
      c,
      "#ffcf48",
      [-5.05, 5.04, -3.15, 5.51, -3.15, 8.6, -4.1, 7.62, -5.05, 8.3],
    );
  } else if (watching) {
    oval(c, 0, 7.57, 10.8, 2.09, "#148a9d", 0.08);
    spyglass(c, t);
    oval(c, 9.84, 0.57 + wave(t, 4) * 0.8, 2.65, 3.66, "#8291bd", 0.5);
    oval(c, 9.41, -0.4 + wave(t, 4) * 0.8, 2, 2.8, "#c3d1e9", 0.5);
  } else if (planet) {
    saturn(c, t);
    both(c, () => dot(c, 2.7, 6.48, 0.81, "#8650b0"));
  } else if (maestro) {
    c.save();
    c.translate(-3.2, -8.7);
    c.rotate(-0.21);
    box(c, -4.11, -5.95, 8.22, 6, 1.15, ink);
    box(c, -4.11, -3.5, 8.22, 2.12, 0.38, "#f64957");
    oval(c, 0, -0.55, 6.67, 1.26, ink);
    c.restore();
    both(c, () => oval(c, 2.62, 6.76, 2.68, 1.87, "#ee2148", -0.35));
    dot(c, 0, 6.86, 1.59, "#ff695c");
    c.save();
    c.translate(10.5, 4.65);
    c.rotate(0.1 + 0.3 * wave(t, 1.5));
    taper(c, "#51305d", -0.08, 0, -0.08, -5.05, -0.08, -10.1, 0.87, 0.47);
    taper(c, "#fcf9d0", 0, 0, 0, -5.05, 0, -10.1, 0.65, 0.27);
    box(c, -0.84, -2.1, 1.68, 4.06, 0.66, "#ffab35");
    oval(c, 0.32, 1, 2.98, 2.35, "#726088", -0.65);
    c.restore();
  } else {
    both(c, () =>
      path(c, "#d98149", [1.55, 5.8, 3.09, 6.53, 4.65, 5.8, 3.12, 7.98]),
    );
    path(c, "#ffbd6b", [-2.05, -8.55, 0, -7.84, 2.05, -8.55, 0, -5.92]);
  }
}

function wing(c: Pen, t: number) {
  c.save();
  c.translate(8.07, 5.6);
  c.rotate(-0.11 + 0.115 * wave(t, 2));
  c.beginPath();
  c.moveTo(-1.4, -0.45);
  c.quadraticCurveTo(2.6, -9.3, 7.36, -11.3);
  c.quadraticCurveTo(5.3, -7.56, 6.88, -5.23);
  c.quadraticCurveTo(4.04, -5.26, 5.18, -2.04);
  c.quadraticCurveTo(2.17, -2.63, 2.7, 1.8);
  c.lineTo(-1.4, 3.1);
  fill(c, "#3e315e");
  taper(c, "#855ab7", 0.73, -1.04, 2.94, -5.44, 5.81, -8.21, 1.1);
  c.restore();
}

function headphones(c: Pen, t: number) {
  c.beginPath();
  c.ellipse(0, 0.21, 11.7, 12.1, 0, Math.PI, tau);
  stroke(c, ink, 3.1);
  stroke(c, "#35edc3", 1.68);
  both(c, () => {
    c.save();
    c.translate(11, 0.27);
    c.rotate(-0.17);
    box(c, -2.79, -4.86, 5.2, 9.72, 1.98, ink);
    box(c, -1.14, -3.98, 4.59, 7.96, 1.86, "#25e3cb");
    for (let i = 0; i < 3; i++) {
      const h = 2.63 + wave(t, 1, 2 * i);
      box(c, i - 0.11, -h / 2, 0.62, h, 0.29, "#205284");
    }
    c.restore();
  });
}

function pumpkin(c: Pen, t: number) {
  c.save();
  c.translate(0, -8.47 + wave(t, 2) * 0.22);
  c.rotate(-0.083 + 0.082 * wave(t, 4));
  taper(c, "#286641", 0, -3.51, -0.49, -6.15, 1.76, -6.27, 0.96, 0.53);
  oval(c, -2.33, -5.17, 2.44, 0.97, "#78bd37", 0.37);
  both(c, () => {
    oval(c, 4.17, 0, 3.45, 4.08, "#ec5721", 0.11);
    oval(c, 2.48, 0.04, 3.33, 4.54, "#ff801a", 0.03);
  });
  oval(c, 0, 0, 3.24, 4.72, "#ff9815");
  // The exposed candlelight ripples through the cutouts.
  const flame = ramp(
    c,
    -3,
    4,
    "#ffffc1",
    `rgb(255,${Math.round(226 + 23 * wave(t, 2))},92)`,
  );
  both(c, () => {
    path(c, "#7b263b", [1.01, -0.18, 2.83, -3.11, 4.65, -0.06]);
    path(c, flame, [1.45, -0.2, 2.89, -2.23 + wave(t, 1) * 0.34, 4.19, -0.13]);
  });
  path(
    c,
    "#84273b",
    [
      -4.17, 0.8, -1.61, 1.55, -1.48, 2.17, -0.39, 2.17, -0.28, 1.73, 4.14, 0.8,
      2.78, 2.81, 0.31, 3.79, -2.78, 2.81,
    ],
  );
  path(
    c,
    flame,
    [
      -3.19, 1.63, -1.78, 2.05, -1.69, 2.58, 0.13, 2.58, 0.21, 2.13, 3.11, 1.63,
      2.05, 2.59, 0.17, 3.35, -2.04, 2.59,
    ],
  );
  c.restore();
}

function bat(c: Pen, look: number, t: number) {
  const hanging = look === 1,
    music = look === 2,
    count = look === 3;
  const coat = hanging
    ? "#69579e"
    : count
      ? "#393051"
      : music
        ? "#593da0"
        : look === 5
          ? "#302458"
          : "#574484";
  const face = hanging
    ? "#ccbefd"
    : count
      ? "#fff2df"
      : music
        ? "#eb9bfc"
        : look === 5
          ? "#c28ff3"
          : "#ab96f1";
  const beat = wave(t, music ? 1 : 4);
  if (hanging) {
    // Swing from the rail, with both feet fixed at the pivot.
    both(c, () => box(c, 8.5, -17.6, 1.22, 3.65, 0.43, ink));
    box(c, -10.75, -14.93, 21.5, 1.6, 0.8, "#f09b36");
    box(c, -10.65, -14.92, 21.3, 0.73, 0.37, "#ffe788");
    c.translate(0, -14.13);
    c.rotate(Math.PI + 0.058 * beat);
    c.scale(0.98, 0.77);
    c.translate(0, -12.53);
    oval(c, 0, 10.1, 7.51, 3.38, coat);
    both(c, () => {
      oval(c, 3.05, 12.53, 1.41, 1.71, ink);
      oval(c, 3.16, 12.56, 0.39, 0.94, "#a69dd9");
    });
  } else {
    c.translate(0, (music ? 0.54 : 0.26) * beat);
    c.rotate((music ? 0.08 : 0.022) * beat);
  }

  both(c, () => {
    if (!hanging && !music && !count) wing(c, t);
    if (count) {
      path(c, "#6b2249", [2.4, 9, 14.71, -4.3, 13, 4.3, 10.1, 8.6]);
      path(c, "#ec244d", [5.2, 8.56, 14.71, -4.3, 11, 7.55]);
    }
    c.beginPath();
    c.moveTo(2.05, -7.1);
    c.bezierCurveTo(3.13, -10.22, 7.7, -14.33, 10.11, -14.4);
    c.bezierCurveTo(12.28, -14.36, 12.51, -6.2, 8.95, -1.57);
    fill(c, coat);
    c.beginPath();
    c.moveTo(4.83, -6.5);
    c.quadraticCurveTo(6.04, -10.14, 9.74, -12.24);
    c.quadraticCurveTo(10.58, -8.21, 8.02, -4.22);
    fill(c, count ? "#e93a64" : music ? "#ffb347" : "#ff8cae");
  });

  oval(c, 0, 1.08, 10.65, 10.61, coat);
  c.beginPath();
  c.moveTo(0, -3.02);
  c.bezierCurveTo(6.4, -9.64, 11.16, -2.95, 9.09, 3.4);
  c.bezierCurveTo(7.16, 10.51, -7.16, 10.51, -9.09, 3.4);
  c.bezierCurveTo(-11.16, -2.95, -6.4, -9.64, 0, -3.02);
  fill(c, face);

  both(c, (side) => {
    oval(c, 6.8, 2.91, 1.74, 0.99, count ? "#ff8784" : "#ff7197");
    eye(
      c,
      4.33,
      0.26,
      hanging || blink(t, 0.67),
      music || look === 5 || (count && side === -1),
    );
  });

  oval(c, 0, 1, 1.13, 0.77, ink);
  c.beginPath();
  c.moveTo(-3.04, 2.51);
  c.quadraticCurveTo(0, 3.1, 3.04, 2.51);
  c.bezierCurveTo(2.84, 7.48, -2.84, 7.48, -3.04, 2.51);
  fill(c, ink);
  oval(c, 0, 5.04, 1.46, 0.77, "#ff667e");
  both(c, () => {
    path(c, "#fffdf0", [0.92, 2.8, 2.54, 2.62, 1.96, count ? 5.19 : 4.42]);
  });
  if (look === 5) {
    pumpkin(c, t);
  } else if (hanging) {
    // Crossed wingtips, tucked just below the chin.
    both(c, () => {
      oval(c, 5.34, 8.15, 5.12, 2.46, "#43376b", -0.44);
      taper(c, "#8671c8", 7, 7.65, 4.7, 9.31, 0.62, 9.5, 0.93, 0.31);
    });
  } else if (music) {
    headphones(c, t);
    taper(c, "#ff6cb8", 3.56, -8.85, 0.82, -9.1, -3.61, -5.86, 1.85, 0.35);
    taper(c, "#ffc45b", 4.21, -9.53, 0.29, -10.45, -3, -8.24, 1.16, 0.28);
  } else if (count) {
    c.save();
    c.translate(0.08, -8.51);
    c.rotate(0.12 + 0.04 * beat);
    path(
      c,
      "#ffb323",
      [
        -4.23, 0.39, -5.07, -4.4, -2.24, -2.51, 0, -6.44, 2.24, -2.51, 5.07,
        -4.4, 4.23, 0.39,
      ],
    );
    box(c, -4.34, -0.89, 8.68, 1.58, 0.65, "#ffdf5b");
    path(c, "#e91c4d", [0, -4.41, 1.29, -2.62, 0, -1.13, -1.29, -2.62]);
    c.restore();
    both(c, () => path(c, "#d32853", [0, 7.63, 10, 5.12, 7.86, 10, 0, 10]));
    dot(c, 0, 8.06, 1.97, "#ffbf2b");
    dot(c, 0, 8.06, 1.22, "#fa3d5d");
  }
}

function sleepingCap(c: Pen, t: number) {
  c.save();
  c.lineCap = "round";
  c.translate(0, 0.35);
  c.beginPath();
  c.moveTo(-8.99, -5.14);
  c.bezierCurveTo(-7.42, -19.14, 9.23, -17.68, 11.01, -8.06);
  c.quadraticCurveTo(7.86, -10.01, 6.43, -6.21);
  fill(c, "#7044b5");
  c.save();
  c.clip();
  for (let i = -8; i <= 4; i += 5.65) {
    c.beginPath();
    c.moveTo(i, -4);
    c.quadraticCurveTo(i + 0.6, -12.1, i + 6.34, -15.52);
    stroke(c, "#b68ff3", 2.4);
  }
  c.restore();
  c.beginPath();
  c.moveTo(-8.16, -5.12);
  c.quadraticCurveTo(-0.22, -7.93, 6.94, -6.15);
  stroke(c, milk, 3.17);
  dot(
    c,
    10.67 + 0.37 * wave(t, 4),
    -7.47 + 0.42 * wave(t, 4, 0.7),
    2.57,
    "#ffcb37",
  );
  c.restore();
}

function clouds(c: Pen, t: number) {
  const drift = wave(t, 6);
  c.save();
  c.translate(0.38 * drift, -0.31 * drift);
  c.beginPath();
  c.moveTo(1.47, -15.34);
  c.bezierCurveTo(-6.18, -16.1, -7.62, -6.46, -0.73, -5.61);
  c.quadraticCurveTo(4.04, -5.19, 5.25, -10.09);
  c.bezierCurveTo(0.16, -7.64, -2.39, -12.38, 1.47, -15.34);
  fill(c, ramp(c, -15, -6, "#fff495", "#ffad2e"));
  dot(c, 4.35, -12.27, 0.88, "#fff9bd");
  for (const [x, y, r] of [
    [-7.28, -7.64, 2.41],
    [-4.45, -8.08, 3.09],
    [-1.79, -6.25, 2.51],
    [2, -6.13, 2.86],
    [5.5, -7.43, 3.71],
    [8.19, -6.12, 1.94],
  ] as const) {
    dot(c, x, y, r, "#fffbf5");
  }
  c.restore();
}

function maple(
  c: Pen,
  x: number,
  y: number,
  size: number,
  angle: number,
  hue: Paint,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  path(
    c,
    hue,
    [
      0, 1.99, -2.83, 2.51, -2.06, 1.04, -4.48, -0.57, -1.94, -0.74, -3.18,
      -3.74, -0.9, -2.19, 0, -5.49, 0.9, -2.19, 3.18, -3.74, 1.94, -0.74, 4.48,
      -0.57, 2.06, 1.04, 2.83, 2.51,
    ],
  );
  taper(c, "#fff2a7b8", 0, 2.76, 0, -0.6, 0, -3.12, 0.32, 0.04);
  both(c, () => taper(c, "#fff2a76a", 0, 1.12, 0.9, 0.14, 2.16, -1.97, 0.19));
  c.restore();
}

function momiji(c: Pen, t: number) {
  both(c, (side) => {
    const wind = wave(t, 3, 0.84 * side);
    maple(c, 8.75, -6.19, 0.84, 1.07 + wind * 0.168, "#c6243e");
    maple(c, 5.04, -8.08, 1.03, 0.56 + wind * 0.11, "#fc7323");
    maple(c, 6.92, -5.08, 0.66, 1.48 + wind * 0.21, "#ffd532");
  });
  maple(c, -0.12, -9.16, 1.12, -0.08 + 0.14 * wave(t, 3), "#e22f2a");
  oval(c, 0, 8.63, 10.44, 2.19, "#a62243", 0.03);
  oval(c, -4.73, 7.8, 5.75, 1.27, "#e0432b", 0.14);
  maple(c, 6.5, 6.78, 0.53, 0.26 + 0.27 * wave(t, 3), "#ffbb23");
}

function koala(c: Pen, look: number, t: number) {
  const asleep = look === 1,
    space = look === 2,
    cloud = look === 3;
  const gray = cloud
    ? "#9a89e4"
    : space
      ? "#7599bd"
      : asleep
        ? "#94a3cd"
        : look === 5
          ? "#ce9577"
          : "#91a9c1";
  const breath = wave(t, 4, 0.2);
  c.translate(0, (asleep ? 0.41 : 0.22) * breath);
  c.rotate(asleep ? -0.073 + 0.028 * breath : 0.04 * breath);
  if (space) {
    taper(c, ink, -11.36, -5.98, -11.85, -9.49, -12.1, -12.62, 0.53, 0.46);
    dot(c, -12.1, -12.62, 1.48, wave(t, 2) > 0.4 ? "#ffe66d" : "#ff4754");
    oval(c, 0, -1.84, 14.67, 13.37, "#fffcf3");
    oval(c, 0, -1.84, 13.51, 12.33, ink);
    oval(c, 0, -1.84, 12.93, 11.56, ramp(c, -13, 9, "#1475ae", "#5debe8"));
    both(c, () => {
      box(c, 12.01, -4.23, 3.21, 8.58, 1.62, "#fffcf3");
      box(c, 13.23, -2.95, 1.87, 5.98, 0.85, "#f86533");
    });
    c.save();
    c.translate(0, 0.53);
    c.scale(0.8, 0.87);
  }

  both(c, (side) => {
    c.save();
    c.translate(
      9.01,
      -5.17 + (asleep ? 0 : Math.max(0, wave(t, 3, side)) * 0.49),
    );
    dot(c, 0, 0, 5.91, cloud ? "#f7ebff" : gray);
    if (cloud) {
      dot(c, -0.39, -3.37, 3.65, "#f7ebff");
      dot(c, 3.06, -1.5, 2.97, "#f7ebff");
      dot(c, 3, 1.34, 2.71, "#f7ebff");
    }
    dot(c, 0, 0.2, cloud ? 4.02 : 4.19, cloud ? "#ffc0de" : "#fbe9d6");
    dot(c, 0.16, 0.48, 2.86, cloud ? "#fe8eb6" : "#f59b92");
    c.restore();
  });

  oval(c, 0, 1.47, 10.91, 10.16, gray);
  if (cloud) clouds(c, t);
  else if (asleep) sleepingCap(c, t);
  else if (look !== 5) {
    taper(c, gray, 0.98, -7.27, -0.69, -9.74, -3.95, -10.02, 1.66, 0.36);
    taper(c, gray, -0.43, -7.42, 1.67, -10.28, 4.19, -9.63, 1.51, 0.17);
  }
  oval(c, 0, 5.87, 5.95, 5.66, cloud ? "#ffecea" : "#fffaea");
  if (look === 5) momiji(c, t);
  both(c, (side) => {
    oval(c, 7.33, 3.04, 2.02, 1.04, cloud ? "#ff81af" : "#ff9688");
    eye(
      c,
      5.58,
      0.25,
      asleep || blink(t, -0.74),
      cloud || (space && side === 1),
    );
  });
  oval(c, 0, 1.06, 2.26, 3.31, ink);
  oval(c, -0.61, -0.41, 0.81, 1, "#716c8e", 0.43);
  if (asleep) {
    oval(c, 0, 5.36, 0.97, 0.78 + breath * 0.28, ink);
    oval(c, 0, 9.22, 10.34, 2.84, "#8357c8", -0.09);
    both(c, () => oval(c, 6.21, 7.83, 2.19, 1.81, "#b1bde0"));
  } else {
    taper(c, ink, -1.55, 4.81, 0, 6.8, 1.55, 4.81, 0.46, 0.46);
  }

  if (space) {
    c.restore();
    c.beginPath();
    c.moveTo(-9.74, -7.49);
    c.quadraticCurveTo(-7.47, -11.36, -1.76, -11.92);
    stroke(c, "#fffdf4", 1.47);
    dot(c, 1.34, -11.91, 0.77, "#fffdf4");
    oval(c, 0, 8.92, 10.98, 3.03, "#ff6a2d");
    box(c, -3.42, 6.19, 6.84, 3.35, 1.08, "#fffce4");
    box(c, -2, 7.01, 4, 1.86, 0.57, "#46b9d1");
  }
  if (cloud) {
    both(c, () => {
      dot(c, 9.35, 7.72, 2.91, "#fffbf5");
      dot(c, 5.58, 8.31, 2.24, "#fffbf5");
    });
  }
}

function jellyfish(c: Pen, t: number) {
  c.save();
  c.translate(-0.34, -7.74 + 0.33 * wave(t, 3));
  c.rotate(-0.1 + 0.11 * wave(t, 4));
  both(c, (side) => {
    for (const x of [2.96, 5.43]) {
      const end = x === 2.96 ? 3.46 : 4.55;
      c.beginPath();
      c.moveTo(x, -0.54);
      c.bezierCurveTo(
        x + side * wave(t, 2),
        1.67,
        x - 1.9,
        2.77,
        x + 0.96,
        end,
      );
      stroke(c, "#806af3", 1.64);
    }
  });
  c.beginPath();
  c.moveTo(-6.85, 0);
  c.bezierCurveTo(-6.85, -9.33, 6.85, -9.33, 6.85, 0);
  c.quadraticCurveTo(5.13, 2.2, 3.5, 0.6);
  c.quadraticCurveTo(1.73, 2.46, 0, 0.73);
  c.quadraticCurveTo(-1.73, 2.46, -3.5, 0.6);
  c.quadraticCurveTo(-5.13, 2.2, -6.85, 0);
  fill(c, ramp(c, -6.56, 1.4, "#84ffff", "#4fd5f4", "#6e80ee"));
  both(c, () => dot(c, 2.27, -2.39, 0.77, ink));
  taper(c, ink, -0.8, -1.41, 0, -0.29, 0.8, -1.41, 0.28, 0.28);
  oval(c, -2.76, -4.87, 1.44, 0.67, "#e3ffff", -0.47);
  c.restore();
}

function ukulele(c: Pen, t: number) {
  c.save();
  c.translate(-4.48, 6.65);
  c.rotate(-0.255 + 0.045 * wave(t, 2));
  box(c, 1, -1.09, 13.49, 2.18, 0.69, "#8c354a");
  box(c, 13.54, -1.73, 4.05, 3.46, 1.06, "#ec6325");
  for (const x of [14.61, 16.35]) {
    dot(c, x, -1.46, 0.54, "#fff0b4");
    dot(c, x, 1.46, 0.54, "#fff0b4");
  }
  dot(c, -1.36, 0, 4.44, "#d75226");
  dot(c, 2.74, 0, 3.29, "#d75226");
  dot(c, -1.36, 0, 3.89, "#ffb032");
  dot(c, 2.74, 0, 2.82, "#ffb032");
  dot(c, 1.62, 0.07, 1.84, "#ffe780");
  dot(c, 1.62, 0.07, 1.45, "#7d3246");
  box(c, -3.02, -1.73, 1.24, 3.46, 0.45, "#923449");
  for (const d of [-0.44, 0.44]) path(c, "#fff3b5", [-2.13, d, 13.73, d], 0.26);
  oval(c, -3.3, -1.19 + wave(t, 1) * 0.88, 2.59, 1.54, "#45c7b4", 0.53);
  oval(c, 11.07, 1.38, 2.06, 1.47, "#45c7b4", -0.36);
  c.restore();
}

function lure(c: Pen, t: number) {
  const x = 2.85 + wave(t, 4) * 1.01;
  const y = -10.86 + wave(t, 3) * 0.38;
  c.beginPath();
  c.moveTo(-3.72, -6.97);
  c.bezierCurveTo(-5, -15.75, x - 0.44, -16.32, x, y - 0.73);
  stroke(c, "#443080", 1.45);
  const pulse = 0.25 * wave(t, 2);
  dot(c, x, y, 4.27 + pulse, "#fff8a04a");
  dot(c, x, y, 3.46 + pulse, "#ffd96384");
  star(c, x, y, 3.22, "#ffef69");
  dot(c, x - 0.33, y - 0.42, 0.68, milk);
}

function tanabata(c: Pen, t: number) {
  c.save();
  c.translate(-9.8, -4.53);
  c.rotate(0.015 * wave(t, 4));
  c.beginPath();
  c.moveTo(-0.52, 13.71);
  c.bezierCurveTo(-4.36, 2.8, 0.54, -10.92, 18.85, -8.23);
  stroke(c, "#176c47", 1.16);
  taper(c, "#44ae36", 5.44, -5.97, 1.47, -6.33, 0.22, -9.42, 1.23);
  taper(c, "#79ce36", 6.53, -6.94, 4.57, -8.27, 4.92, -10.35, 1.08);
  taper(c, "#459332", 11.61, -8.61, 14.38, -9.94, 18.44, -10.01, 1.09);
  taper(c, "#4dba38", 14.79, -8.63, 18.71, -8.13, 21.49, -5.18, 1.29);
  for (const [x, y, offset, hue] of [
    [4.61, -5.82, 0, "#ee375c"],
    [14.51, -8.56, 1.21, "#7441c5"],
  ] as const) {
    c.save();
    c.translate(x, y);
    c.rotate(0.21 + 0.28 * wave(t, 3, offset));
    path(c, milk, [0, 0, 0, 2.44], 0.49);
    box(c, -1.69, 1.65, 3.38, 5.6, 0.28, hue);
    dot(c, 0, 2.49, 0.34, "#fffced");
    box(c, -1.69, 5.81, 3.38, 0.77, 0.11, "#ffbe4c");
    c.restore();
  }
  star(c, 9.29, -7.77, 2.72, "#ffe245");
  c.save();
  c.translate(10.03, -7.23);
  c.rotate(0.31 * wave(t, 3, 0.82));
  path(c, milk, [0, 0, 0, 4.24], 0.42);
  star(c, 0, 4.29, 2.12, "#ffbc22");
  c.restore();
  c.restore();
}

function axolotl(c: Pen, look: number, t: number) {
  const jelly = look === 1,
    song = look === 2,
    deep = look === 3;
  const body = deep
    ? ramp(c, -8, 8, "#7974ef", "#9cbeff", "#81ffee")
    : song
      ? "#83ecd2"
      : jelly
        ? "#ffecd8"
        : look === 5
          ? "#ffd2dc"
          : "#ffbdce";
  const fin = deep
    ? ramp(c, -12, 4, "#55ffec", "#3361f1", "#f068dc")
    : song
      ? "#0bafaa"
      : jelly
        ? "#fe816b"
        : look === 5
          ? "#049aaf"
          : "#f95381";
  const inner = deep ? "#81fff0" : song || look === 5 ? "#9cf5ca" : "#ffabc0";
  c.translate(0, wave(t, 4) * 0.28 - (song ? 1.49 : 0));
  c.rotate((song ? 0.046 : 0.025) * wave(t, song ? 2 : 4));
  both(c, (side) => {
    c.save();
    c.translate(8.52, -1.24);
    c.rotate(wave(t, 3, side * 0.32) * 0.076);
    for (const [x, y, rx, ry, theta] of [
      [-0.54, -6.46, 2.38, 5.39, 0.16],
      [2.59, -3.28, 2.13, 4.81, 0.83],
      [2.53, 1.77, 2.06, 3.74, 1.49],
    ] as const) {
      oval(c, x, y, rx, ry, fin, theta);
      oval(
        c,
        x + 0.74 * Math.sin(theta),
        y - 0.74 * Math.cos(theta),
        rx * 0.36,
        ry * 0.56,
        inner,
        theta,
      );
    }
    c.restore();
  });
  if (deep) lure(c, t);
  oval(c, 0, 1.32, 10.98, 9.84, body);
  if (look === 5) tanabata(c, t);
  else if (jelly) jellyfish(c, t);
  else if (!deep) {
    oval(c, -2.77, -6.01, 2.08, 0.89, "#fffcf6ae", -0.27);
    dot(c, 0.47, -6.43, 0.61, "#fffcf6ad");
  }
  c.save();
  if (song) c.translate(0, -0.44);
  both(c, () => {
    eye(c, 5.54, -0.17, blink(t, 1.67), song);
    oval(c, 7.5, 2.38, 1.85, 1.08, deep ? "#f88ed9" : "#ff7a8e");
    dot(c, 1.12, 0.3, 0.42, ink);
    if (deep) {
      dot(c, 2.05, -4.54, 0.74, "#c9fff5");
      dot(c, 4.26, -3.62, 0.52, "#c9fff5");
    }
  });
  c.restore();
  if (song) {
    oval(c, 0, 2.3, 1.45, 1.27 + 0.19 * wave(t, 1), ink);
    oval(c, 0, 2.84, 0.78, 0.39, "#fe99b0");
    c.translate(0, 1.12);
    ukulele(c, t);
  } else {
    taper(c, ink, -4.04, 2.22, 0, 5.6, 4.04, 2.22, 0.62, 0.62);
    oval(c, 0, 9.71, 6.9, 3.69, deep ? "#d2fffa" : "#fff0db");
  }
}

export const batch = [
  {
    id: "owl",
    name: "Búho",
    variants: [
      "Una página más",
      "Cazacometas",
      "Guardián de Saturno",
      "Nocturno en do",
    ],
    festive: "Lápiz en alto",
    draw: owl,
  },
  {
    id: "bat",
    name: "Murciélago",
    variants: ["Del revés", "Ritmo de menta", "Conde de cereza"],
    festive: "Calabaza alada",
    draw: bat,
  },
  {
    id: "koala",
    name: "Koala",
    variants: ["Cinco minutos más", "Paseo espacial", "Cuna de nubes"],
    festive: "Corona de arce",
    draw: koala,
  },
  {
    id: "axolotl",
    name: "Ajolote",
    variants: ["Medusa a bordo", "Serenata", "Farol abisal"],
    festive: "Deseos de papel",
    draw: axolotl,
  },
] as const satisfies readonly Portrait[];

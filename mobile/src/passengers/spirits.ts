import type { Portrait } from "./types";
import { box, dot, oval, path, ramp, taper, type Pen } from "../ink";

const ink = "#231e3d";
const milk = "#fff9e7";
const sun = "#ffcd36";
const { sin, cos } = Math;

function sides(c: Pen, paint: (side: number) => void) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    paint(side);
    c.restore();
  }
}

function eye(
  c: Pen,
  x: number,
  y: number,
  t: number,
  happy = false,
  color = ink,
) {
  if (happy || cos(2 * t + 1.4) > 0.995) {
    taper(
      c,
      color,
      x - 1.76,
      y + 0.45,
      x,
      y - 2.1,
      x + 1.76,
      y + 0.45,
      0.61,
      0.61,
    );
  } else {
    oval(c, x, y, 1.38, 1.84, color);
    dot(c, x - 0.36, y - 0.61, 0.45, "#fff");
  }
}

function grin(c: Pen) {
  c.beginPath();
  c.moveTo(-3.5, 1.8);
  c.quadraticCurveTo(0, 2.4, 3.5, 1.8);
  c.bezierCurveTo(3.35, 7.6, -3.35, 7.6, -3.5, 1.8);
  c.fillStyle = ink;
  c.fill();
  c.save();
  c.clip();
  oval(c, 0, 5.98, 2.7, 1.86, "#fc7181");
  sides(c, () => path(c, milk, [1.18, 1.7, 3.01, 1.6, 2.1, 3.85]));
  c.restore();
}

function horn(c: Pen, x: number, y: number, tilt: number, ivory: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.beginPath();
  c.moveTo(-2.32, 0);
  c.quadraticCurveTo(-1.13, -6.26, 0, -6.42);
  c.quadraticCurveTo(0.77, -6.45, 2.32, 0);
  c.quadraticCurveTo(0, 1.66, -2.32, 0);
  c.fillStyle = ivory
    ? ramp(c, -6, 0, milk, "#ffb277")
    : ramp(c, -6, 0, "#fff981", "#ffaf1b");
  c.fill();
  c.clip();
  path(
    c,
    ivory ? "#e76537" : "#954135",
    [-2.1, -4.36, 2, -2.72, 2, -1.22, -2.1, -2.82],
  );
  c.restore();
}

// A studded kanabō. The hand pivots the whole club over one shoulder.
function club(c: Pen, t: number) {
  c.save();
  c.translate(-9.29, 6.25);
  c.rotate(-0.17 + 0.044 * sin(3 * t));
  box(c, -1.1, -6, 2.2, 10, 1, "#864535");
  box(c, -2.66, -16.4, 5.32, 13.2, 1.75, ink);
  box(c, -2.16, -16.35, 3.64, 12.85, 1.64, "#56587d");
  box(c, -2.27, -4.19, 4.54, 1.35, 0.58, sun);
  for (let y = -14.1; y < -4.6; y += 3.38) {
    sides(c, () => dot(c, 2.47, y, 0.96, "#878ba8"));
    dot(c, -0.34, y, 1.12, "#d2dbf1");
    dot(c, -0.59, y - 0.34, 0.39, "#fff");
  }
  oval(c, -0.27, 0, 2.87, 2.56, "#478cdc");
  oval(c, -0.63, -0.23, 2.6, 2.1, "#70d5fc");
  c.restore();
}

function toffeeApple(c: Pen, t: number) {
  c.save();
  c.translate(-10.25, -0.18 + 0.65 * sin(3 * t));
  c.rotate(-0.14 + 0.12 * sin(3 * t));
  box(c, -0.57, 1, 1.14, 11, 0.45, "#9b5633");
  oval(c, 0, 6.95, 2.55, 2.05, "#ffacc7");
  c.beginPath();
  c.moveTo(0, -3.69);
  c.bezierCurveTo(-6.46, -6.66, -5.54, 4.78, -0.03, 4.17);
  c.bezierCurveTo(5.22, 4.77, 6.35, -6.78, 0, -3.69);
  c.fillStyle = ramp(c, -4.6, 4.1, "#ff6534", "#f7153a", "#ab0a3f");
  c.fill();
  oval(c, -2.29, -1.96, 0.83, 1.35, "#fff5cb", 0.54);
  dot(c, -2.86, 0.13, 0.42, "#ffea99");
  taper(c, "#844135", 0, -3.29, 0, -4.98, 0.88, -5.93, 0.46, 0.29);
  oval(c, 1.61, -5.12, 1.93, 0.97, "#4daf52", -0.44);
  c.restore();
}

function taiko(c: Pen, t: number) {
  sides(c, (side) => {
    c.translate(8.91, 6.73);
    c.rotate(0.29 + side * 0.264 * cos(7 * t));
    box(c, -0.85, -10.53, 1.7, 13.4, 0.85, "#a65429");
    box(c, -0.52, -10.85, 1.36, 8.41, 0.68, "#ffdf91");
    oval(c, 0, 0, 2.64, 2.54, "#ed6326");
    oval(c, -0.24, -0.34, 2.4, 2.09, "#ffac3d");
  });
  box(c, -8.1, 6.7, 16.2, 4, 1.28, "#c23030");
  oval(c, 0, 7.39, 8.16, 1.92, ink);
  oval(c, 0, 6.52, 7.94, 1.27, "#ffe3a9");
  for (let x = -6; x < 7; x += 3) dot(c, x, 8.01 - 0.026 * x * x, 0.39, sun);
}

function thunder(c: Pen, t: number) {
  c.save();
  c.rotate(0.051 * sin(3 * t));
  taper(c, "#842e42", -9, -9.4, 0, -15.5, 9, -9.4, 1.49, 1.49);
  for (const x of [-9.2, 0, 9.2]) {
    c.save();
    c.translate(x, x ? -9.9 : -12.05);
    dot(c, 0, 0, 3.72, "#be3231");
    dot(c, 0, -0.26, 3.23, "#ffdc58");
    dot(c, 0, -0.26, 2.57, ink);
    c.rotate(2 * t + x);
    for (let n = 0; n < 3; n++) {
      c.rotate((Math.PI * 2) / 3);
      dot(c, 0, -1.17, 0.76, milk);
      taper(c, milk, 0.13, -1.19, 1.39, -1.35, 1.98, 0.17, 0.69);
    }
    c.restore();
  }
  c.restore();
}

function bean(c: Pen, x: number, y: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  oval(c, 0, 0, 1.57, 1.34, "#b96831");
  oval(c, 0, -0.18, 1.5, 1.16, "#ffdb78");
  oval(c, -0.45, -0.66, 0.65, 0.31, milk, -0.28);
  c.restore();
}

function setsubun(c: Pen, t: number) {
  // Each bean follows a different arc from the same wooden masu.
  for (let n = 0; n < 3; n++) {
    const a = 4 * t + (n * Math.PI * 2) / 3 + 0.4;
    const x = -10.32 + 2.9 * sin(a);
    const y = 2.81 - (5.63 + 0.44 * n) * (1 - cos(a));
    bean(c, x, y, a + n * 0.37);
  }
  c.save();
  c.translate(-9.33, 3.48 + 0.19 * sin(4 * t));
  c.rotate(0.15 + 0.068 * sin(4 * t));
  path(
    c,
    "#b86a33",
    [-5.42, -1.21, 2.71, -1.89, 5.4, -0.44, 5.4, 6, -5.42, 6.05],
  );
  for (const x of [-3.4, -0.5, 2.4]) bean(c, x, -1.44 + x * x * 0.03, 0.3 * x);
  bean(c, -2.02, -0.1, 0.36);
  bean(c, 1.14, -0.32, -0.5);
  path(
    c,
    "#efab55",
    [-5.42, -0.88, -2.75, 0.2, 5.42, -0.66, 5.42, 6, -5.42, 6],
  );
  path(c, "#be6a34", [-5.42, -0.88, -2.75, 0.2, -2.75, 6, -5.42, 6]);
  path(
    c,
    "#ffe096",
    [
      -5.42, -1.42, -2.75, -0.34, 5.42, -1.15, 5.42, 0.02, -2.75, 0.83, -5.42,
      -0.24,
    ],
  );
  taper(c, "#d4843f", -1.39, 2.16, 0.74, 2.07, 2.46, 1.7, 0.29, 0.15);
  oval(c, 4.24, 3.93, 2.31, 1.71, "#8ee279", -0.64);
  c.restore();
}

function oni(c: Pen, look: number, t: number) {
  const blue = look === 1,
    drummer = look === 2,
    raijin = look === 3,
    apple = look === 4,
    beans = look === 5;
  const [skin, shade, locks, fringe, cheek] = [
    ["#ff7452", "#ed3443", "#333161", "#473f7c", "#ffaea1"],
    ["#81e5fa", "#4892f6", "#ffd25a", "#fff298", "#ff9586"],
    ["#ffbd52", "#ff742c", "#493047", "#633455", "#ff7058"],
    ["#b283ff", "#7449ca", "#ff9a22", "#ffe448", "#ff9dc1"],
    ["#ffb6c2", "#ff7388", "#7a3591", "#994bac", "#fa5362"],
    ["#aaff8b", "#4ac57d", "#be3046", "#f84840", "#ff977f"],
  ][look];
  if (raijin) thunder(c, t);
  c.save();
  c.translate(
    blue || apple || beans ? 1.71 : 0,
    (raijin ? 1.35 : 0) +
      (drummer ? -0.31 + 0.22 * sin(14 * t) : 0.28 * sin(3 * t)),
  );
  if (raijin) c.scale(0.9, 0.9);
  if (beans) c.rotate(0.059 * sin(4 * t));
  if (blue) c.rotate(0.06 * sin(2 * t) - 0.104);
  if (apple) c.rotate(0.043 * sin(2 * t) - 0.049);
  sides(c, () => {
    taper(c, shade, 10, -1.12, 12.75, -2.9, 13.31, -5.76, 2.74, 0.24);
    taper(c, "#bd4551", 10.6, -1.84, 11.57, -3.02, 12.46, -4.02, 1.15);
  });
  oval(c, 0, 0.98, 11.63, 10.13, ramp(c, -7, 9, skin, skin, shade));
  sides(c, () => {
    dot(c, 8.35, -5.95, 3.59, locks);
    dot(c, 4.96, -8.18, 3.96, locks);
    dot(c, 5.5, -8.74, 3.23, fringe);
    dot(c, 8.89, -6.86, 2.71, fringe);
  });
  dot(c, 0, -8.35, 4.07, locks);
  dot(c, -0.22, -9.25, 3.64, fringe);
  if (blue || beans) horn(c, 0, -8.81, 0.05, false);
  else
    sides(c, () =>
      horn(c, raijin ? 4.7 : 5.91, -8.81, raijin ? 0.06 : 0.22, raijin),
    );
  if (drummer) {
    taper(c, milk, 9.23, -6.76, 11.35, -10.64, 14.27, -10.75, 1.25, 0.58);
    taper(c, milk, 9.4, -6.76, 12.45, -7.75, 14.99, -6.2, 1.3, 0.64);
    taper(c, milk, -10.67, -5.34, 0, -7.56, 10.67, -5.34, 1.44, 1.44);
    dot(c, 0, -6.39, 1.6, "#e72d35");
  }
  sides(c, (side) => {
    oval(c, 7.28, 2.74, 2.24, 1.23, cheek);
    eye(
      c,
      4.82 + (apple || blue ? side * -0.58 : 0),
      0.13,
      t + look * 0.59,
      raijin || (side > 0 && apple),
    );
    if (beans) taper(c, ink, 3.19, -3.61, 4.56, -2.4, 6.33, -2.29, 0.67, 0.49);
    else
      taper(
        c,
        ink,
        3.27,
        -2.5,
        5.13,
        apple ? -4.31 : -3.19,
        6.55,
        apple ? -3.2 : -3.96,
        0.76,
        0.56,
      );
  });
  if (beans) {
    oval(c, 0, 4.46, 2.28, 2.1, ink);
    oval(c, 0, 5.43, 1.49, 0.83, "#fa7291");
    path(c, milk, [-1.91, 2.67, -0.35, 2.32, -1.05, 4.22]);
    // A nervous bead of sweat rolls past the ear.
    const drop = -0.98 + 0.65 * sin(4 * t);
    taper(c, "#039ade", 9.05, drop, 9.13, drop - 1.74, 8.63, drop - 3.99, 1.54);
    dot(c, 9.05, drop, 1.54, "#039ade");
    dot(c, 8.64, drop - 0.28, 0.57, milk);
  } else if (blue || apple) {
    taper(c, ink, -2.83, 2.66, -0.25, 4.41, 2.83, 2.3, 0.56, 0.51);
    path(c, milk, [0.36, 3.76, 2.59, 2.98, 1.87, 5.47]);
    if (apple) oval(c, -1.02, 4.02, 1.33, 1.49, "#ef3564", 0.33);
  } else {
    if (drummer) c.scale(1, 0.86);
    grin(c);
  }
  c.restore();

  if (blue) club(c, t);
  if (beans) setsubun(c, t);
  if (drummer) taiko(c, t);
  if (apple) toffeeApple(c, t);
  if (raijin) {
    c.save();
    c.translate(0.39 * sin(6 * t), 0);
    path(
      c,
      "#fff060",
      [
        -12.54, -5.9, -8.22, -5.9, -11.24, -0.97, -7.52, -1.59, -13.59, 6.83,
        -12.07, 1.5, -15.15, 2.1,
      ],
    );
    c.restore();
    sides(c, () => {
      dot(c, 10.55, 8.63, 3.46, milk);
      dot(c, 6.74, 8.74, 2.16, milk);
    });
  }
}

function yamabushiCap(c: Pen, gold: boolean) {
  sides(c, () => {
    taper(
      c,
      gold ? sun : "#eeaf2d",
      2.8,
      -10.42,
      9.6,
      -8.12,
      10.51,
      -2.39,
      0.47,
      0.55,
    );
    dot(c, 10.51, -2.51, 1.37, "#ffe580");
  });
  path(
    c,
    gold ? "#ff9727" : ink,
    [-4.81, -9.28, -3.38, -13.24, 3.38, -13.24, 4.81, -9.28, 0, -8.21],
  );
  path(
    c,
    gold ? "#ffd53e" : "#424367",
    [-2.08, -9, -1.62, -12.89, 1.62, -12.89, 2.08, -9, 0, -8.31],
  );
  oval(c, 0, -13.19, 3.46, 1.34, gold ? "#fff38c" : "#605a86");
  dot(c, 0, -10.67, 1.05, gold ? "#e63654" : "#ffd653");
}

function featherFan(c: Pen, t: number) {
  c.save();
  c.translate(-8.96, 5.43);
  c.scale(0.89, 0.89);
  c.rotate(-0.21 + 0.14 * sin(4 * t));
  box(c, -0.46, -5.1, 0.92, 10.33, 0.42, "#8b3824");
  for (let i = -3; i <= 3; i++) {
    c.save();
    c.rotate(i * 0.324);
    const length = 10.22 - 0.54 * i * i;
    taper(
      c,
      i % 2 ? "#cc1939" : "#ff433d",
      0,
      -0.7,
      0,
      -length,
      0,
      -length - 0.5,
      1.3,
      0.37,
    );
    taper(c, "#ff9270", 0, -0.52, 0, -length * 0.63, 0, -length + 0.6, 0.24);
    c.restore();
  }
  dot(c, 0, -0.66, 1.42, sun);
  oval(c, 0, 1.72, 2.4, 2.1, "#ec7735");
  oval(c, -0.24, 1.2, 2.12, 1.81, "#ffca5d");
  c.restore();
}

function foxMask(c: Pen, t: number) {
  c.save();
  c.translate(-7.8, -8.3);
  c.scale(0.91, 0.91);
  c.rotate(-0.43 + 0.058 * sin(3 * t));
  sides(c, () => {
    path(c, milk, [0.96, -2.75, 5.36, -6.29, 5.04, 1.62]);
    path(c, "#f04541", [2.74, -2.77, 4.71, -4.89, 4.52, -0.85]);
  });
  c.beginPath();
  c.moveTo(0, 5.69);
  c.bezierCurveTo(-8.55, 2.67, -6.76, -4.43, 0, -4.43);
  c.bezierCurveTo(6.76, -4.43, 8.55, 2.67, 0, 5.69);
  c.fillStyle = milk;
  c.fill();
  sides(c, () => {
    taper(c, ink, 0.96, 0.56, 2.52, 0.38, 3.96, -0.95, 0.53, 0.14);
    oval(c, 1.74, -1.71, 0.84, 0.56, "#ea333d", -0.36);
    taper(c, "#e8303d", 2.13, 2.21, 3.63, 1.36, 5.05, 0.62, 0.46, 0.24);
  });
  dot(c, 0, -2.9, 0.74, "#e99b22");
  oval(c, 0, 2.84, 0.94, 0.61, ink);
  c.restore();
}

function butterfly(c: Pen, t: number) {
  c.save();
  c.translate(10.02, -1.24);
  c.scale(0.92, 0.95);
  c.rotate(0.16 * sin(3 * t));
  sides(c, () => {
    c.scale(0.7 + 0.3 * cos(8 * t), 1);
    oval(c, 2.49, -3.62, 2.18, 3.65, ink, 0.68);
    oval(c, 2.97, -1.97, 2.16, 1.47, ink, -0.23);
    oval(c, 2.59, -3.82, 1.65, 2.82, "#ffbb16", 0.68);
    oval(c, 2.77, -1.86, 1.41, 0.83, "#ff7621", -0.23);
    dot(c, 3.34, -4.8, 0.66, milk);
    taper(c, ink, 0, -2.08, 0.09, -3.98, 0.73, -4.64, 0.23, 0.22);
  });
  oval(c, 0, -1.38, 0.64, 1.69, ink);
  c.restore();
}

function mummyWrap(c: Pen, t: number) {
  const fold = "#cfad8f";
  const flap = 1.22 * sin(4 * t);
  c.beginPath();
  c.moveTo(6.08, -7.59);
  c.bezierCurveTo(10.58, -12.91, 12.17, -7.96 + flap, 15.17, -11.43 + flap);
  c.lineTo(14.28, -9.19 + flap);
  c.lineTo(15.31, -8.31 + flap);
  c.quadraticCurveTo(10.76, -8.63 + flap, 6.08, -5.12);
  c.fillStyle = milk;
  c.fill();
  c.save();
  oval(c, 0, -1.51, 10.95, 12.22, ink);
  c.clip();
  const strip = (
    x: number,
    y: number,
    angle: number,
    width: number,
    color: string,
  ) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    box(c, -15, -width / 2, 30, width + 0.42, 0.12, fold);
    box(c, -15, -width / 2, 30, width, 0.12, color);
    c.restore();
  };
  strip(0, -11.6, 0.14, 5.8, "#f3d49c");
  strip(0, -8.84, -0.31, 4.2, milk);
  strip(0, -6.94, 0.12, 4.48, "#ffedc8");
  strip(-0.07, -10.64, 0.35, 2.67, "#fff2d7");
  strip(0, 9.77, -0.12, 8.2, "#ffe5b5");
  strip(0, 4.65, -0.32, 5.16, milk);
  strip(0, 4.32, 0.17, 4.58, "#ffe5ba");
  strip(-10.18, 0, 1.22, 3.7, milk);
  strip(10.07, -0.2, -1.28, 3.6, "#fff2ce");
  c.restore();
  sides(c, (side) => {
    eye(c, 4.16 + 0.27 * side, -1.97, t + 0.19, false, "#ffcd34");
    oval(c, 5.99, 0.47, 1.49, 0.78, "#e86889");
  });
  // One strip unravels just below the nose.
  c.beginPath();
  c.moveTo(-8.87, 3.7);
  c.quadraticCurveTo(-10.91, 5.85, -12.76, 2.51 + flap);
  c.lineTo(-12.74, 3.92 + flap);
  c.lineTo(-13.48, 4.2 + flap);
  c.quadraticCurveTo(-12.08, 7.83, -7.32, 6.22);
  c.fillStyle = "#ffefc9";
  c.fill();
  taper(c, ink, -3.52, 4.74, -1.97, 7.36, 0.76, 5.16, 0.46, 0.53);
}

function tengu(c: Pen, look: number, t: number) {
  const fan = look === 1,
    mask = look === 2,
    emperor = look === 3,
    mummy = look === 5;
  const [skin, shade, hair, wing, brows] = [
    ["#ff6853", "#d72736", "#31274c", "#4c416e", "#fff5de"],
    ["#ffda69", "#f17d33", "#ffe3b2", "#fffbe4", ink],
    ["#ff8ea3", "#f53a59", "#343660", "#565c9c", ink],
    ["#96ddfc", "#5a71e6", "#27224f", "#514398", milk],
  ][mummy ? 3 : look];
  c.save();
  c.translate(fan ? 0.56 : -1.36, 0.21 * sin(2 * t));
  c.rotate((emperor ? -0.024 : 0.025) * sin(2 * t));
  sides(c, () => {
    c.beginPath();
    c.moveTo(6.26, -6.68);
    c.quadraticCurveTo(10.07, -5.41, 12.44, -8.76);
    c.quadraticCurveTo(13.3, -4.21, 11.05, -1.7);
    c.lineTo(13.29, -2.98);
    c.quadraticCurveTo(13.68, 1.3, 10.68, 2.89);
    c.lineTo(12.46, 2.55);
    c.quadraticCurveTo(10.81, 7.18, 6.05, 8.94);
    c.fillStyle = hair;
    c.fill();
    taper(c, wing, 8.62, -3.51, 11.57, -4.59, 12.33, -8.39, 1.51, 0.14);
  });
  if (mummy) mummyWrap(c, t);
  else {
    oval(c, 0, -2.07, 10.36, 9.56, hair);
    oval(c, 0, 1.27, 10.07, 9.76, ramp(c, -8.61, 9, skin, skin, shade));
    taper(c, hair, -3.66, -8.35, 1.26, -7.41, 2.5, -6.02, 2.33, 0.26);
    if (!mask) yamabushiCap(c, emperor);
    else {
      taper(c, "#eb2e42", 0, -9.94, 5.17, -9.73, 9.84, -7.37, 0.88, 0.73);
      dot(c, 9.25, -7.7, 1.6, sun);
    }
    sides(c, (side) => {
      oval(c, 6.6, 1.11, 2.04, 1.19, fan ? "#ff925a" : "#ffa6a3");
      taper(
        c,
        brows,
        2.21,
        -4.56,
        5.55,
        emperor ? -7.12 : -5.24,
        7.09,
        emperor ? -5.37 : -6.48,
        0.98,
        0.34,
      );
      eye(
        c,
        4.2 + 0.37 * side,
        -1.98,
        t + 0.58 + look * 0.66,
        fan || (mask && side < 0),
      );
    });
    if (emperor) oval(c, -0.24, 5.76, 1.11, 1.28, ink);
    else if (fan) {
      oval(c, -1.79, 5.63, 2.29, 1.64, ink);
      oval(c, -1.79, 6.46, 1.49, 0.7, "#f35771");
    } else taper(c, ink, -3.27, 4.68, -0.84, 7.48, 1.64, 5.03, 0.54, 0.53);
  }

  // The bridge widens into a rounded, lacquer-red tip.
  c.save();
  c.translate(0.02, mummy ? 2 : 1.75);
  c.rotate(-0.08);
  const length = fan ? 11.18 : 13.04;
  box(c, -1.77, -1.66, length + 3.13, 4.14, 2.03, "#b92937");
  box(
    c,
    -1.75,
    -1.93,
    length + 3.1,
    3.82,
    1.91,
    ramp(c, -2, 2, "#ff825a", "#fc3032"),
  );
  oval(c, length - 0.67, -0.08, 2.39, 2.29, "#fa3c33");
  oval(c, length - 0.21, -1.02, 1.05, 0.62, "#ffc39c", 0.31);
  box(c, 0.08, -1.39, length * 0.56, 0.78, 0.39, "#ffac78");
  if (mummy) {
    for (let i = 0; i < 3; i++) {
      const x = 2.54 + i * 2.59;
      path(c, "#a37c65", [
        x,
        -2.1,
        x + 2.97,
        -2.1,
        x + 1.67,
        2.51,
        x - 1.27,
        2.51,
      ]);
      path(c, i === 1 ? "#ffdfae" : milk, [
        x,
        -2.1,
        x + 2.65,
        -2.1,
        x + 1.36,
        2,
        x - 1.27,
        2,
      ]);
    }
  }
  c.restore();
  c.restore();
  if (fan) featherFan(c, t);
  if (mask) foxMask(c, t);
  if (emperor) butterfly(c, t);
}

// One large floating teardrop and a smaller flame inside it.
function wisp(c: Pen, t: number, pink: boolean) {
  c.save();
  c.translate(0, 0.55 * sin(t * 3));
  c.rotate(0.13 * cos(t * 4));
  c.beginPath();
  c.moveTo(1.43 + sin(t * 5), -7.62);
  c.bezierCurveTo(-0.15, -4.22, 3.58, -3.54, 3.58, -0.21);
  c.bezierCurveTo(3.58, 4.85, -3.62, 4.74, -3.62, -0.12);
  c.quadraticCurveTo(-3.62, -3.01, -1.65, -4.76);
  c.lineTo(-1.59, -3.54);
  c.quadraticCurveTo(-1.02, -6.31, 1.43 + sin(t * 5), -7.62);
  c.fillStyle = pink
    ? ramp(c, -6, 3, "#ffbbbb", "#ff287c", "#bf32c5")
    : ramp(c, -6, 3, "#b1fcf6", "#12caf2", "#365be1");
  c.fill();
  dot(c, 0, 0.95, 1.95, pink ? "#fff893" : "#9effea");
  taper(
    c,
    pink ? "#fff893" : "#9effea",
    0,
    0.62,
    -0.43,
    -1.26,
    0.63,
    -3.17,
    1.85,
  );
  dot(c, -0.34, 1.54, 1, milk);
  c.restore();
}

function kingyo(c: Pen, t: number) {
  c.save();
  c.translate(-9.77, -4.85);
  c.scale(0.933, 0.933);
  c.rotate(0.074 * sin(t * 3));
  path(
    c,
    "#ceffff",
    [0, 0, -2.65, -2.83, -0.27, -2.33, 1.42, -3.18, 2.69, -2.72],
  );
  c.beginPath();
  c.moveTo(0, -0.91);
  c.bezierCurveTo(-2.21, 1.7, -5.39, 5.75, -4.74, 9.82);
  c.quadraticCurveTo(0, 12.64, 4.74, 9.82);
  c.bezierCurveTo(5.26, 6.06, 2.46, 1.64, 0, -0.91);
  c.fillStyle = "#e1fffa";
  c.fill();
  c.strokeStyle = "#509dc7";
  c.lineWidth = 0.58;
  c.stroke();
  c.save();
  c.clip();
  taper(c, "#71dbff", -5, 8.36, -0.11, 5.39, 5, 8.36, 3.95, 3.95);
  oval(c, 0, 4.96, 3.66, 1.07, "#a9f6ff");
  c.translate(0.36 * sin(4 * t), 7.37);
  c.rotate(0.14 * cos(4 * t));
  path(c, "#ff7126", [-0.82, 0, -3.72, -1.86, -3.19, -0.03, -3.78, 1.72]);
  oval(c, 0.75, 0, 2.31, 1.67, "#fe482a");
  dot(c, 1.65, -0.41, 0.46, ink);
  oval(c, 0.06, -0.88, 0.62, 0.38, "#ffda82", -0.46);
  c.restore();
  box(c, -1.57, -0.64, 3.14, 1.16, 0.57, "#ef4462");
  oval(c, -2.75, 5.41, 0.46, 1.18, "#fff", 0.36);
  c.restore();
}

function umbrella(c: Pen, t: number) {
  c.save();
  c.translate(0, -5.51);
  c.rotate(-0.13 + 0.061 * sin(2 * t));
  box(c, -0.86, -9.14, 1.72, 3.75, 0.86, ink);
  oval(c, 0, 0.48, 14.71, 1.69, "#8c2049");
  sides(c, () => {
    c.beginPath();
    c.moveTo(-0.01, -7.81);
    c.quadraticCurveTo(9, -6.33, 15.03, 0.59);
    c.quadraticCurveTo(12.98, 1.78, 9.74, 0.24);
    c.quadraticCurveTo(7.48, 1.44, 4.78, 0.12);
    c.quadraticCurveTo(2.39, 1.24, -0.01, 0.12);
    c.fillStyle = "#fe433f";
    c.fill();
    c.beginPath();
    c.moveTo(0, -7.81);
    c.quadraticCurveTo(7.07, -4.68, 9.74, 0.24);
    c.quadraticCurveTo(7.48, 1.44, 4.78, 0.12);
    c.quadraticCurveTo(3.74, -4.02, 0, -7.81);
    c.fillStyle = "#ff9460";
    c.fill();
    taper(c, "#ffeaa7", 0, -4.04, 6.74, -4, 12.55, -1.51, 0.61, 0.58);
  });
  taper(c, "#c5214c", 0, -7.46, 0, -3.61, 0, 0.21, 0.2, 0.42);
  oval(c, 0, -7.52, 1.62, 0.68, sun);
  c.restore();
}

function skull(c: Pen) {
  dot(c, 0, -7.89, 3.86, ink);
  oval(c, 0, -7.95, 3.61, 3.35, milk);
  for (const x of [-1.18, 0, 1.18])
    box(c, x - 0.48, -5.93, 0.96, 1.92, 0.42, milk);
  sides(c, () => oval(c, 1.35, -7.65, 0.91, 1.17, ink));
}

function pumpkin(c: Pen, t: number) {
  c.save();
  c.translate(3.08, -8.41);
  c.rotate(0.23 + 0.085 * sin(t * 4));
  taper(c, "#395437", 0, -3.55, 0.11, -5.72, -1.09, -6.37, 0.93, 0.63);
  sides(c, () => {
    oval(c, 2.76, -0.29, 3.18, 4.29, "#f55f22", 0.17);
    oval(c, 1.39, 0.02, 2.84, 4.45, "#ff961c", 0.14);
  });
  oval(c, 0, -0.15, 2.56, 4.48, "#ffaf22");
  sides(c, () => path(c, ink, [0.85, 0.23, 2.06, -2.07, 3.25, 0.16]));
  path(
    c,
    ink,
    [
      -3.01, 0.94, -0.77, 1.72, -0.54, 1.21, 0.47, 1.19, 0.67, 1.7, 3.08, 0.87,
      1.44, 2.93, -1.69, 2.89,
    ],
  );
  c.restore();
}

function sweets(c: Pen, t: number) {
  c.save();
  c.translate(-9.44, 6.52 + 0.37 * sin(3 * t));
  c.rotate(-0.12 + 0.079 * sin(4 * t));
  box(c, -0.59, -7.58, 1.18, 11.14, 0.53, "#a35b7c");
  box(c, -0.35, -7.58, 0.84, 11.14, 0.42, milk);
  oval(c, 0.36, 0.34, 2.59, 2.03, "#ae67b5");
  oval(c, 0.51, 0.63, 2.46, 1.89, "#f4d3ff");
  c.translate(0, -8.86);
  c.rotate(2 * t);
  dot(c, 0, 0, 4.46, "#d42063");
  dot(c, 0, 0, 4.14, "#ff4880");
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-0.47, -2.55, 0.35, -4.11);
    c.quadraticCurveTo(1.16, -4.01, 2.13, -3.48);
    c.quadraticCurveTo(0.07, -2.1, 0, 0);
    c.fillStyle = i % 2 ? "#fff576" : milk;
    c.fill();
  }
  dot(c, 0, 0, 0.67, "#fff3a5");
  c.restore();

  c.save();
  c.translate(10.23, 3.92 + 0.28 * sin(3 * t));
  c.scale(0.92, 0.92);
  c.rotate(-0.39 + 0.13 * sin(4 * t));
  sides(c, () =>
    path(c, "#17b3a8", [1.18, 0, 4.58, -2.05, 4.28, -0.15, 4.8, 1.99]),
  );
  dot(c, 0, 0, 2.56, "#22d9bd");
  dot(c, 0, 0, 1.42, "#fcf098");
  dot(c, -1.18, -1.17, 0.61, milk);
  c.restore();
}

function ghost(c: Pen, look: number, t: number) {
  const fish = look === 1,
    kasa = look === 2,
    fire = look === 3,
    treat = look === 5;
  const float = 0.49 * sin(2 * t);
  c.save();
  c.translate(fish ? 1.83 : look === 0 || treat ? 0.84 : 0, float);
  if (fire) {
    c.beginPath();
    c.moveTo(-9.19, -3.25);
    c.quadraticCurveTo(-8.48, -9.8, -3.16, -13.07);
    c.lineTo(-3, -10.52);
    c.quadraticCurveTo(-0.57, -14.33, 5.82 + sin(t * 3), -15.02);
    c.quadraticCurveTo(3.44, -12.05, 5.91, -9.38);
    c.lineTo(7.68, -11.28);
    c.lineTo(10.03, -2.45);
    c.fillStyle = "#75ffe4";
    c.fill();
  }
  c.beginPath();
  c.moveTo(-11.91, 9.36);
  c.bezierCurveTo(-11.81, 4.16, -13.01, -10.23, 0, -10.23);
  c.bezierCurveTo(12.94, -10.23, 10.97, 2.21, 12.18, 9.4);
  c.quadraticCurveTo(8.22, 4.67, 5.17, 8.5);
  c.quadraticCurveTo(0, 10.21, -4.16, 7.47);
  c.quadraticCurveTo(-7.81, 5.27, -11.91, 9.36);
  c.fillStyle = fire
    ? ramp(c, -10, 8, "#6d3ba6", "#31215c", ink)
    : treat
      ? ramp(c, -9, 9, "#fff4fc", "#f4d2ff", "#b677ec")
      : fish
        ? ramp(c, -8, 8, "#caffeb", "#9cffe3", "#38d3bf")
        : kasa
          ? ramp(c, -6, 8, "#fff197", "#ffda68", "#ff9b26")
          : ramp(c, -10, 9, "#fffeee", "#fffdfb", "#c7dafa");
  c.fill();
  if (fire) {
    c.lineWidth = 0.89;
    c.strokeStyle = "#50f5ef";
    c.stroke();
    skull(c);
  } else if (fish) {
    taper(c, "#fa4264", -9.64, -5.67, -0.06, -9.44, 9.4, -6.43, 1.17, 1.23);
    oval(c, 7.01, -10.32, 1.65, 3.82, "#ff5572", 0.36);
    oval(c, 9.87, -8.46, 1.73, 3.44, "#ef3353", 1.08);
    dot(c, 6.25, -7.45, 1.65, sun);
  } else if (treat) pumpkin(c, t);
  else if (!kasa) {
    taper(c, "#a197e8", -9.52, -5.14, 0, -6.58, 9.52, -5.14, 1.17, 1.17);
    path(c, "#7366bd", [-6.03, -4.76, 0, -14.6, 6.03, -4.76]);
    path(c, milk, [-4.86, -5.47, 0, -13.18, 4.86, -5.47]);
  }
  sides(c, (side) => {
    const offset = fish ? -0.93 : look === 0 ? -0.63 : 0;
    oval(
      c,
      7.11 + side * offset,
      2.44,
      2.22,
      1.16,
      fire ? "#f06fc8" : "#ff9186",
    );
    eye(
      c,
      4.67 + side * offset,
      -0.16,
      t + 1.47 + look * 0.72,
      (kasa && side < 0) || (fish && side > 0),
      fire ? "#70ffea" : ink,
    );
  });
  if (fire || kasa || treat) {
    c.beginPath();
    c.moveTo(-3.56, 1.78);
    c.quadraticCurveTo(0, 3.38, 3.56, 1.78);
    c.bezierCurveTo(3.47, 6.91, -3.47, 6.91, -3.56, 1.78);
    c.fillStyle = fire ? "#6cfce7" : ink;
    c.fill();
    if (treat) oval(c, 0, 4.95, 1.63, 0.69, "#f75579");
    if (kasa) {
      c.save();
      c.translate(0.17, 3.75);
      c.rotate(-0.24 + 0.22 * sin(4 * t));
      box(c, -1.57, 0, 3.14, 3.84, 1.5, "#ff4565");
      c.restore();
    }
  } else if (fish) {
    taper(c, ink, -3.18, 2.61, -0.88, 5.92, 1.59, 2.61, 0.57, 0.56);
  } else oval(c, -0.66, 3.03, 1.17, 1.55, ink);

  sides(c, (side) => {
    if ((fish || kasa || treat) && side < 0) return;
    c.translate(8.16, 6.44 + 0.59 * sin(3 * t + side));
    c.rotate(side * 0.14 * cos(t * 3));
    oval(
      c,
      0,
      0,
      3.22,
      1.94,
      fire ? "#60fadd" : fish ? "#259f99" : kasa ? "#da6e30" : "#9eafea",
      -0.33,
    );
    oval(
      c,
      0.29,
      0.41,
      3.09,
      1.78,
      fire ? "#543684" : fish ? "#c7ffe5" : kasa ? "#ffed85" : milk,
      -0.33,
    );
  });
  if (kasa) {
    box(c, -11.31, -5.37, 1.31, 17, 0.58, "#943831");
    box(c, -11.24, -5.37, 0.52, 17, 0.26, "#ffad50");
    oval(c, -10.77, 6.35, 2.61, 1.99, "#da6e30");
    oval(c, -10.77, 6.69, 2.59, 1.95, "#ffed85");
    umbrella(c, t);
  }
  c.restore();

  if (fire) {
    sides(c, (side) => {
      c.translate(11.93, -5.29);
      c.scale(0.89, 0.88);
      wisp(c, t + side, true);
    });
  } else if (fish) kingyo(c, t);
  else if (treat) sweets(c, t);
  else if (!kasa) {
    c.save();
    c.translate(-10.68, -6.38);
    wisp(c, t, false);
    c.restore();
  }
}

export const batch = [
  {
    id: "oni",
    name: "Oni",
    variants: [
      "Maza de hierro",
      "Taiko de verano",
      "Raijin",
      "Manzana de feria",
    ],
    festive: "¡Fuera, oni!",
    draw: oni,
  },
  {
    id: "tengu",
    name: "Tengu",
    variants: ["Abanico de plumas", "Máscara de zorro", "Mariposa imperial"],
    festive: "Momia nariguda",
    draw: tengu,
  },
  {
    id: "ghost",
    name: "Obake",
    variants: ["Pez de feria", "Paraguas travieso", "Fuego fatuo"],
    festive: "Truco o trato",
    draw: ghost,
  },
] as const satisfies readonly Portrait[];

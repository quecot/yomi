import { dot, oval, path, taper, type Pen, type Random } from "./ink";

// Enamel, shaded sill, surround and roof. Warm and cool pairs are chosen
// together so the outlines and the three faces stay legible at phone size.
export const liveries = [
  ["#fa5146", "#b52442", "#fff1c3", "#30396b"],
  ["#16b5a0", "#117282", "#fff2c8", "#21576b"],
  ["#ff9c30", "#db4f23", "#fff1be", "#713951"],
  ["#e75d93", "#992d64", "#fff1d5", "#55375d"],
  ["#8875ed", "#5740a3", "#ffe3f3", "#35355c"],
  ["#418bea", "#2052a7", "#d1f8fc", "#203965"],
  ["#89bb39", "#40794b", "#fff2aa", "#195354"],
  ["#69457d", "#3f2a58", "#ffc490", "#423058"],
  ["#f8ca3f", "#ce731a", "#fffae3", "#314579"],
  ["#6bdbcc", "#2992af", "#e5ffff", "#22547c"],
] as const;

export const coats = [
  ["#fff1cf", "#df773b"],
  ["#f9f6ef", "#64617b"],
  ["#ffd38a", "#b94923"],
  ["#d1d5e8", "#4c5476"],
] as const;

const ink = "#231e3d";
function pair(c: Pen, side: () => void) {
  for (const direction of [-1, 1]) {
    c.save();
    c.scale(direction, 1);
    side();
    c.restore();
  }
}
function eyes(c: Pen, x: number, y: number, closed = false) {
  pair(c, () => {
    oval(c, x + 2.4, y + 2.6, 2.06, 1.08, "#ff9181");
    if (closed)
      taper(
        c,
        ink,
        x - 1.83,
        y - 0.24,
        x,
        y + 2.2,
        x + 1.84,
        y - 0.24,
        0.65,
        0.65,
      );
    else {
      oval(c, x, y, 1.38, 1.8, ink);
      dot(c, x - 0.41, y - 0.61, 0.43, "#ffffff");
    }
  });
}

function rabbit(c: Pen) {
  const fur = "#fff1c3";
  pair(c, () => {
    oval(c, 4.6, -10.6, 3.5, 7.55, fur, 0.2);
    oval(c, 4.6, -10.6, 1.32, 5.4, "#fda6a8", 0.2);
  });
  oval(c, 0, 2.4, 11, 10, fur);
  eyes(c, 4.7, 0.42, true);
  dot(c, 0, 3, 0.94, ink);
}

function kappa(c: Pen) {
  const green = "#195943";
  oval(c, 0, 1, 12.2, 10.75, "#86dc6e");
  c.strokeStyle = green;
  c.lineWidth = 1.15;
  c.stroke();
  oval(c, 0, 2.2, 9.9, 7.85, "#adf381");
  pair(c, () =>
    path(
      c,
      green,
      [0, -10, 10, -12.3, 9, -9, 13.5, -7.6, 10.5, -4, 7, -6, 4.5, -3.6, 0, -6],
    ),
  );
  eyes(c, 5.8, 0.1);
  oval(c, 0, -9.85, 8.7, 3.35, green);
  oval(c, 0, -10.14, 7.65, 2.48, "#ffed9d");
  oval(c, 0, -10.4, 5.8, 1.54, "#66e5e8");
  oval(c, 0, 3, 5.23, 2.36, "#ffb72d");
  c.lineWidth = 0.86;
  c.strokeStyle = "#9b541e";
  c.stroke();
  taper(c, "#b46024", -3.6, 2.92, 0, 3.31, 3.6, 2.92, 0.36, 0.36);
}

function fox(c: Pen) {
  const fur = "#f98b2d";
  pair(c, () => {
    path(c, fur, [1, -7, 11.5, -15.3, 11.1, 1]);
    path(c, "#84364a", [6.1, -7, 10.3, -12.1, 10, -3.2]);
  });
  oval(c, 0, 1.1, 12, 10.4, fur);
  c.beginPath();
  c.moveTo(-13, 0.2);
  c.quadraticCurveTo(-8.3, -1.1, 0, 3.1);
  c.quadraticCurveTo(8.3, -1.1, 13, 0.2);
  c.bezierCurveTo(11, 14, -11, 14, -13, 0.2);
  c.fillStyle = "#fff2cf";
  c.fill();
  eyes(c, 5.5, -0.75, true);
  oval(c, 0, 3.3, 1.94, 1.42, ink);
}

function panda(c: Pen) {
  pair(c, () => dot(c, 8.8, -8.3, 4.35, ink));
  oval(c, 0, 1, 12.65, 11.5, "#fffaef");
  pair(c, () => {
    oval(c, 5.42, 0.14, 3.4, 4.44, ink, 0.44);
    dot(c, 4.98, -0.65, 1.03, "#fffdf8");
    oval(c, 8.2, 4, 1.9, 1.09, "#ffaca2");
  });
  oval(c, 0, 3.25, 1.54, 1.06, ink);
}

function tanuki(c: Pen) {
  pair(c, () => {
    dot(c, 8.28, -7.1, 4.45, "#743c37");
    dot(c, 8.28, -7.1, 2.29, "#ec9463");
  });
  oval(c, 0, 1.05, 12.5, 11.2, "#bf6843");
  oval(c, 0, 4.5, 10.6, 6.42, "#ffe2ab");
  pair(c, () => {
    oval(c, 5.76, 0.04, 6.1, 3.87, "#552f42", 0.2);
    dot(c, 5.1, -0.82, 1.04, "#fff9cd");
  });
  oval(c, 0, 3.15, 2.17, 1.42, ink);
  taper(c, "#1e694a", -0.8, -9.23, 1, -13.4, 7, -14.76, 1, 0.68);
  oval(c, -2.4, -11.46, 6.5, 2.87, "#7ebc30", 0.39);
}

function penguin(c: Pen) {
  oval(c, 0, 1, 11.55, 13.62, "#203352");
  pair(c, () => oval(c, 3.51, 2.18, 6.18, 9.64, "#fff8dd"));
  eyes(c, 4.1, -0.2);
  path(c, "#ff932b", [-3.3, 2.4, 0, 0.83, 3.3, 2.4, 0, 5.33]);
  oval(c, 0, 8.4, 10.4, 2.19, "#e64043", 0.09);
}

function frog(c: Pen) {
  const back = "#49b669";
  pair(c, () => dot(c, 6.94, -6.9, 5.12, back));
  oval(c, 0, 2, 13, 9.25, back);
  oval(c, 0, 6.7, 10.1, 5.06, "#ffed98");
  pair(c, () => {
    dot(c, 6.94, -6.9, 3.61, "#fff6d6");
    dot(c, 6.72, -6.5, 1.84, ink);
    oval(c, 9, 1.6, 2, 1.08, "#ffac81");
  });
  taper(c, "#17372d", -5.1, 0.2, 0, 3.8, 5.1, 0.2, 0.67, 0.67);
}

function chick(c: Pen) {
  oval(c, -2.5, -10.2, 2.25, 4.63, "#ff9f24", -0.58);
  oval(c, 1.35, -10.3, 2.1, 4.18, "#ffbe24", 0.62);
  oval(c, 0, 1.1, 11.84, 11.4, "#ffdf43");
  eyes(c, 4.75, -0.65);
  oval(c, 0, 2.64, 3.55, 2.05, "#ff7c18");
  taper(c, "#c15720", -2.08, 2.7, 0, 3.49, 2.08, 2.7, 0.36, 0.36);
}

export const passengers = {
  rabbit,
  kappa,
  fox,
  panda,
  tanuki,
  penguin,
  frog,
  chick,
};
type Passenger = keyof typeof passengers;
const names = Object.keys(passengers) as Passenger[];
export type Carriage = {
  left: Passenger;
  right: Passenger;
  paint: number;
  coat: number;
};

// Draw only on boarding. Screen rotations, minute ticks and late tempo
// responses must not reroll the same carriage.
export function board(last?: Carriage, random: Random = Math.random): Carriage {
  const seats = names.filter(
    (name) => name !== last?.left && name !== last?.right,
  );
  function seat() {
    return seats.splice(Math.floor(random() * seats.length), 1)[0];
  }
  function choose(size: number, previous?: number) {
    const index = Math.floor(
      random() * (previous === undefined ? size : size - 1),
    );
    return previous !== undefined && index >= previous ? index + 1 : index;
  }
  return {
    left: seat(),
    right: seat(),
    paint: choose(liveries.length, last?.paint),
    coat: choose(coats.length, last?.coat),
  };
}

export function drawPassengers(c: Pen, car: Carriage) {
  for (const seat of ["left", "right"] as const) {
    c.save();
    const x = seat === "left" ? 54.5 : 94.5;
    c.beginPath();
    c.roundRect(x - 16.15, -56.65, 32.3, 24.3, 6.7);
    c.clip();
    c.translate(x, -40.4);
    passengers[car[seat]](c);
    c.restore();
  }
}

import { dot, path, randomFrom, tau, type Pen } from "./ink";
import type { Encounter } from "./passport-state";
import { finish } from "./passengers/render";

const stations = [
  "東京",
  "京都",
  "大宮",
  "広島",
  "名古屋",
  "仙台",
  "盛岡",
  "金沢",
  "長野",
  "新潟",
  "博多",
  "三島",
];
const inks = {
  spring: ["#fce0e6", "#aa3052"],
  summer: ["#cef0e3", "#a13932"],
  autumn: ["#ffe1bd", "#ad391d"],
  winter: ["#d5eafa", "#af3645"],
  christmas: ["#d1efec", "#b32642"],
  spooky: ["#e8ddf7", "#683570"],
  festival: ["#ffe0cf", "#af2852"],
  secret: ["#ffe095", "#8c4510"],
} as const;
type Motif = keyof typeof inks;
const two = (n: number) => String(n).padStart(2, "0");

export function ticketDetails(e: Encounter) {
  // The two passengers on the same train share a station and local date.
  let seed = 5381;
  for (const ch of e.track + "/" + e.at)
    seed = (Math.imul(seed, 33) ^ ch.charCodeAt(0)) >>> 0;
  const local = new Date(e.at - e.zone * 60000);
  const day = two(local.getUTCDate()),
    month = two(local.getUTCMonth() + 1);
  const year = String(local.getUTCFullYear());
  const trim = finish(e, e.look);
  const motif: Motif =
    trim === "winter"
      ? "christmas"
      : trim === "secret" || trim === "spooky" || trim === "festival"
        ? trim
        : e.season;
  const [paper, ink] = inks[motif];
  return {
    paper,
    ink,
    motif,
    station: stations[seed % stations.length],
    angle: (e.side === "left" ? -1 : 1) * (0.1 + (seed % 12) / 100),
    date: day + "." + month + "." + year.slice(-2),
    iso: year + "-" + month + "-" + day,
  };
}

// One static sheet of fine paper grain, shared by all the tickets.
export function paperGrain(c: Pen) {
  const { width, height } = c.canvas;
  const pixels = c.createImageData(width, height);
  const random = randomFrom(792);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = random() < 0.57;
    pixels.data[i] = light ? 255 : 62;
    pixels.data[i + 1] = light ? 255 : 48;
    pixels.data[i + 2] = light ? 249 : 33;
    pixels.data[i + 3] = random() * (light ? 41 : 13);
  }
  c.putImageData(pixels, 0, 0);
  c.save();
  c.lineCap = "round";
  for (let i = 0; i < 340; i++) {
    const x = random() * width,
      y = random() * height;
    path(
      c,
      i % 3 ? "#ffffff48" : "#5034100f",
      [x, y, x + random() * 6, y + random() * 4 - 2],
      0.9,
    );
  }
  c.restore();
}

export function stampTicket(c: Pen, t: ReturnType<typeof ticketDetails>) {
  c.save();
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.translate(c.canvas.width / 2, c.canvas.height / 2);
  c.scale(c.canvas.width / 120, c.canvas.height / 120);
  c.rotate(t.angle);
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = c.fillStyle = t.ink;
  c.beginPath();
  c.arc(0, 0, 55, 0, tau);
  c.lineWidth = 4;
  c.stroke();
  c.save();
  c.translate(0, -14);
  if (t.motif === "spring" || t.motif === "festival") {
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5);
      c.beginPath();
      c.moveTo(0, -4);
      c.quadraticCurveTo(-19, -18, -7, -29);
      c.lineTo(0, -24);
      c.lineTo(7, -29);
      c.quadraticCurveTo(19, -18, 0, -4);
      c.fill();
    }
    dot(c, 0, 0, 3.5, t.ink);
  } else if (t.motif === "christmas") {
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6);
      path(c, t.ink, [0, 0, 0, -29], 4.5);
      path(c, t.ink, [-8, -23, 0, -15, 8, -23], 4);
    }
  } else if (t.motif === "autumn") {
    path(
      c,
      t.ink,
      [
        0, -30, 7, -11, 21, -23, 17, -5, 32, -8, 20, 9, 26, 13, 4, 16, 2, 28,
        -2, 28, -4, 16, -26, 13, -20, 9, -32, -8, -17, -5, -21, -23, -7, -11,
      ],
    );
  } else if (t.motif === "secret") {
    const star: number[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        r = i % 2 ? 15 : 31;
      star.push(Math.sin(a) * r, -Math.cos(a) * r);
    }
    path(c, t.ink, star);
  } else if (t.motif === "spooky") {
    path(
      c,
      t.ink,
      [
        -36, -14, -14, -8, -9, -20, -3, -13, 3, -13, 9, -20, 14, -8, 36, -14,
        32, 6, 23, 2, 15, 13, 9, 10, 0, 22, -9, 10, -15, 13, -23, 2, -32, 6,
      ],
    );
  } else {
    dot(c, 22, -15, 8, t.ink);
    path(
      c,
      t.ink,
      [-35, 16, -21, 5, -11, -12, 3, -12, 19, 7, 35, 16, -35, 16],
      4,
    );
    path(
      c,
      t.ink,
      [-20, 2, -11, -11, 4, -11, 14, 3, 6, -1, 0, 5, -7, -2, -12, 3, -17, -1],
    );
  }
  c.restore();
  c.font = 'bold 21px "Hiragino Sans", sans-serif';
  c.textAlign = "center";
  c.fillText(t.station + "駅", 0, 36, 72);
  // Sparse flecks of dry ink. Keep the station name legible at phone size.
  c.globalCompositeOperation = "destination-out";
  const random = randomFrom(
    t.station.charCodeAt(0) + Math.round(t.angle * 100),
  );
  for (let i = 0; i < 420; i++)
    dot(
      c,
      random() * 116 - 58,
      random() * 116 - 58,
      0.2 + random() * 0.85,
      "#00000091",
    );
  c.restore();
}

export type Pen = CanvasRenderingContext2D;
export type Paint = string | CanvasGradient;
export type Random = () => number;
export const tau = Math.PI * 2;

export function randomFrom(seed: number): Random {
  let state = seed;
  return () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
}

export function ramp(c: Pen, start: number, end: number, ...colors: string[]) {
  const gradient = c.createLinearGradient(0, start, 0, end);
  colors.forEach((color, i) =>
    gradient.addColorStop(i / (colors.length - 1), color),
  );
  return gradient;
}

export function glow(
  c: Pen,
  x: number,
  y: number,
  radius: number,
  color: string,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function dot(
  c: Pen,
  x: number,
  y: number,
  radius: number,
  color: Paint,
) {
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function path(c: Pen, color: Paint, points: number[], weight = 0) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  if (weight) {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

export function oval(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  paint: Paint,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  c.fillStyle = paint;
  c.fill();
}

// A curved, tapering silhouette with a broad root. The control point
// determines the bend and the two radii let the tip close to a point.
export function taper(
  c: Pen,
  color: Paint,
  x: number,
  y: number,
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  root: number,
  tip = 0,
) {
  const length = Math.hypot(tx - x, ty - y) || 1;
  const nx = (ty - y) / length,
    ny = (x - tx) / length;
  const waist = (root + tip) * 0.73;
  c.beginPath();
  c.moveTo(x - nx * root, y - ny * root);
  c.quadraticCurveTo(
    cx - nx * waist,
    cy - ny * waist,
    tx - nx * tip,
    ty - ny * tip,
  );
  c.quadraticCurveTo(
    tx - ny * tip * 1.6,
    ty + nx * tip * 1.6,
    tx + nx * tip,
    ty + ny * tip,
  );
  c.quadraticCurveTo(
    cx + nx * waist,
    cy + ny * waist,
    x + nx * root,
    y + ny * root,
  );
  c.quadraticCurveTo(
    x + ny * root * 1.6,
    y - nx * root * 1.6,
    x - nx * root,
    y - ny * root,
  );
  c.fillStyle = color;
  c.fill();
}

export function surface(
  w: number,
  h: number,
  ratio: number,
  sheet = document.createElement("canvas"),
) {
  sheet.width = Math.max(1, Math.round(w * ratio));
  sheet.height = Math.max(1, Math.round(h * ratio));
  const pen = sheet.getContext("2d");
  if (!pen) throw Error("Canvas unavailable");
  pen.scale(sheet.width / w, sheet.height / h);
  return { sheet, pen };
}

export function box(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: Paint,
  stroke?: string,
  line = 1,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = line;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

export function sparkle(
  c: Pen,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.06, y - r * 0.12, x + r * 0.78, y);
  c.quadraticCurveTo(x + r * 0.06, y + r * 0.12, x, y + r);
  c.quadraticCurveTo(x - r * 0.06, y + r * 0.12, x - r * 0.78, y);
  c.quadraticCurveTo(x - r * 0.06, y - r * 0.12, x, y - r);
  c.fillStyle = color;
  c.fill();
}

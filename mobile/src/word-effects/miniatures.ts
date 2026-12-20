// At lyric size the presenter's face is about 14 CSS pixels tall. Retain
// Fran's swept quiff, open frames, cheek marks and blue pocket sweatshirt.
type Pen = CanvasRenderingContext2D;
export type Expression =
  | "smile" | "wink" | "sing" | "surprise" | "sad"
  | "sleep" | "think" | "laugh" | "angry" | "love";

export function presenter(
  c: Pen, t: number, x: number, y: number, size = 1, tilt = 0, mood: Expression = "smile",
) {
  const outline = "#2c2130", skin = "#f8bf94", ink = "#1c1c21";
  const { sin, cos, PI, max } = Math;
  const beat = sin(t * PI);
  function ellipse(x: number, y: number, w: number, h: number, fill: string, a = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  function color(fill: string, width = 0) {
    c.fillStyle = fill;
    c.fill();
    if (width) stroke(outline, width);
  }
  function stroke(fill: string, width: number) {
    c.strokeStyle = fill;
    c.lineWidth = width;
    c.stroke();
  }
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size, size);
  c.lineJoin = c.lineCap = "round";

  c.beginPath();
  c.moveTo(-14, 19);
  c.quadraticCurveTo(-13, 7, -5, 6);
  c.lineTo(5, 6);
  c.quadraticCurveTo(13, 7, 14, 19);
  c.quadraticCurveTo(0, 24, -14, 19);
  color("#59678c", 1.65);
  c.beginPath();
  c.moveTo(-12, 14);
  c.quadraticCurveTo(-10, 8, -5, 9);
  stroke("#98b1e3", 1.8);
  c.fillStyle = "#3e486a";
  c.fillRect(4, 15, 5.5, 4);
  c.fillStyle = "#899ac3";
  c.fillRect(4, 15, 5.5, 1.3);
  ellipse(0, 10.8, 6.7, 3.8, "#354262");
  ellipse(0, 10, 5.1, 3.4, "#e09973");

  const nod = mood === "sleep" ? 1.3 : mood === "laugh" ? sin(t * 32) * .8 : .45 * sin(t * 12);
  c.translate(0, -3.6 + nod);
  c.rotate((mood === "think" ? -.17 : .06) + .045 * sin(t * PI * 3));
  for (const s of [-1, 1]) {
    ellipse(s * 13.5, 1.8, 4, 5.4, outline, s * .23);
    ellipse(s * 13.4, 1.8, 2.9, 4.4, skin, s * .23);
    ellipse(s * 14.4, 2, 1.3, 2.2, "#d7906c", s * .23);
  }
  c.beginPath();
  c.moveTo(-14, -4);
  c.bezierCurveTo(-14, -17, 14, -18, 14, -4);
  c.bezierCurveTo(15, 8, 9, 13, 0, 13);
  c.bezierCurveTo(-10, 13, -15, 7, -14, -4);
  color(skin, 1.25);
  c.beginPath();
  c.moveTo(-14.5, 0);
  c.quadraticCurveTo(-16.8, -9, -10, -13);
  c.lineTo(-12, -13);
  c.bezierCurveTo(-3, -21, 8, -19, 10, -12.8);
  c.quadraticCurveTo(17, -13.5, 14.2, 0);
  c.bezierCurveTo(11, -4, 13, -8, 8, -9.1);
  c.quadraticCurveTo(-6, -12, -7.6, -6.6);
  c.lineTo(-8.7, -9.2);
  c.quadraticCurveTo(-13, -7.9, -14.5, 0);
  color("#4d3931", 1.35);
  c.beginPath();
  c.moveTo(-10, -12);
  c.quadraticCurveTo(0, -19.5, 6, -14.5);
  c.quadraticCurveTo(1, -15.5, -10, -12);
  color("#926a54");
  c.beginPath();
  c.moveTo(-7, -11);
  c.quadraticCurveTo(3, -17, 8, -10);
  color("#33241f");
  const happy = mood === "laugh" || mood === "love";
  const sleepy = mood === "sleep";
  const sad = mood === "sad";
  const blink = max(0, 1 - Math.abs(t - .675) * 19);
  for (const s of [-1, 1]) {
    ellipse(s * 9, 4.1, 2.6, 1.35, happy ? "#fa8276" : "#eb987e", s * -.13);
    c.save();
    c.scale(s, 1);
    c.beginPath();
    const brow = sad ? -2 : mood === "angry" ? 2.2 : mood === "surprise" ? -1 : 0;
    c.moveTo(3.4, -5.75 + brow);
    c.quadraticCurveTo(6, -7.15, 8.6, -5.95 - brow * .45);
    stroke("#49332b", 1.4);
    if (mood === "love") {
      c.beginPath();
      c.moveTo(6, 3.4);
      c.bezierCurveTo(-.8, -1.6, 4.6, -3.8, 6, -1.1);
      c.bezierCurveTo(7.6, -3.8, 12.8, -1.6, 6, 3.4);
      color("#d92b62");
    } else if (sleepy || happy || (mood === "wink" && s === 1 && t > .2 && t < .82)) {
      c.beginPath();
      c.moveTo(3.7, .9);
      c.quadraticCurveTo(6, sleepy ? 3.6 : -2.5, 8.3, .9);
      stroke(ink, 1.85);
    } else {
      ellipse(6 + s * (mood === "think" ? 1.35 : .5 * cos(t * 7)),
        mood === "think" ? -.35 : .45, 1.47, max(.48, 2.48 * (1 - blink)), ink);
      if (mood === "surprise") ellipse(6.15, -.3, .56, .7, "#fff");
    }
    c.beginPath();
    c.moveTo(.9, 2.7);
    c.quadraticCurveTo(.3, -3.4, 2.2, -3.4);
    c.quadraticCurveTo(7.2, -4.25, 12.6, -3.1);
    c.lineTo(11.8, 2.3);
    stroke(ink, 1.75);
    c.restore();
  }
  c.beginPath();
  c.moveTo(-1.4, -2.4);
  c.lineTo(1.4, -2.4);
  stroke(ink, 1.8);
  if (mood === "surprise" || mood === "sing" || mood === "laugh") {
    const wide = mood === "laugh";
    const open = mood === "sing" ? 2.2 + sin(t * 36) : 1.55 + beat;
    ellipse(0, 6.9, wide ? 4.25 : 2.15, open, "#652e32");
    ellipse(0, 7 + open * .56, wide ? 2.6 : 1.25, open * .4, "#ff8587");
  } else {
    c.beginPath();
    const frown = sad || mood === "angry";
    c.moveTo(-2.65, 6.8);
    c.quadraticCurveTo(0, frown ? 3.9 : sleepy || mood === "think" ? 7.2 : 10.1, 2.65, 6.7);
    stroke("#773e32", 1.45);
  }
  c.restore();
}

// Tiny Liquid Glass surfaces for a bubble, display or mug. Two opposed rims,
// a coloured tint and one moving reflection. No screen capture or per-frame blur.
export function glassPanel(
  c: Pen, t: number, x: number, y: number, width: number, height: number,
  radius = 7, tint = "#5499cf",
) {
  const w = width / 2, h = height / 2;
  const r = Math.max(0, Math.min(w, h, radius));
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.roundRect(-w, -h, width, height, r);
  const alpha = c.globalAlpha;
  c.fillStyle = "#133641";
  c.globalAlpha = alpha * .66;
  c.fill();
  c.fillStyle = tint;
  c.globalAlpha = alpha * .54;
  c.fill();
  c.globalAlpha = alpha;
  const rim = c.createLinearGradient(-w, -h, w, h);
  rim.addColorStop(0, "#ffffff");
  rim.addColorStop(.27, "#c5eeff96");
  rim.addColorStop(.54, "#7497c459");
  rim.addColorStop(.86, "#cdffffc9");
  rim.addColorStop(1, "#ffffff");
  c.strokeStyle = rim;
  c.lineWidth = Math.min(2, h * .5);
  c.stroke();
  c.clip();
  const depth = c.createLinearGradient(0, -h, 0, h);
  depth.addColorStop(0, "#ffffff78");
  depth.addColorStop(.32, "#ffffff08");
  depth.addColorStop(.76, "#0916442b");
  depth.addColorStop(1, "#b3edff58");
  c.fillStyle = depth;
  c.fillRect(-w, -h, width, height);
  const sx = w * (3.5 * t - 1.9);
  c.beginPath();
  c.moveTo(sx, -h);
  c.lineTo(sx + w * .4, -h);
  c.lineTo(sx - w * .12, h);
  c.lineTo(sx - w * .52, h);
  c.fillStyle = "#ffffff2b";
  c.fill();
  c.restore();
}

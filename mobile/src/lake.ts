import { mix, smooth, wrap, type Daylight } from "./daylight";
import {
  box,
  dot,
  oval,
  glow,
  ramp,
  randomFrom,
  sparkle,
  surface,
  taper,
  tau,
  type Pen,
  type Random,
} from "./ink";

// Generous shapes with a single cut of shade, drawn from back to front.
function skyAndClouds(
  c: Pen,
  w: number,
  h: number,
  size: number,
  sky: Daylight,
  random: Random,
) {
  const { p, moon, night, disc } = sky;
  const y = h * sky.sunY,
    x = w * sky.sunX,
    r = sky.radius * size;
  c.fillStyle = ramp(c, 0, h * 0.49, p.sky, p.middle, p.haze);
  c.fillRect(0, 0, w, h);
  c.save();
  c.lineCap = "round";
  c.globalAlpha = night;
  for (let i = 0; i < 58; i++) {
    const u = random() * w,
      v = h * (0.08 + 0.32 * random());
    if (i % 7 === 0) sparkle(c, u, v, size * 3.7, "#ffefb3");
    else dot(c, u, v, (0.64 + random() * 0.76) * size, "#fffeecce");
  }
  c.globalAlpha = disc;
  glow(c, x, y, r * 3.45, p.sun + (moon ? "47" : "6b"));
  c.translate(x, y);
  c.scale(r, r);
  dot(c, 0, 0, 1.16, p.sun + "3a");
  dot(
    c,
    0,
    0,
    1,
    moon
      ? "#fff7ce"
      : ramp(
          c,
          -1,
          1,
          "#fff7c2",
          mix(p.sun, "#ffcf48", sky.light * 0.78),
          "#ffbb59",
        ),
  );
  if (moon) {
    c.beginPath();
    c.arc(0, 0, 1, 0.35, 4.34);
    c.bezierCurveTo(-0.7, -0.03, 0.06, 0.69, 0.94, 0.34);
    c.fillStyle = "#ffd477";
    c.fill();
    sparkle(c, 0.85, -0.66, 0.28, "#fffde5");
  } else {
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8);
      taper(c, "#fff5bf", 0, -1.27, 0, -1.4, 0, -1.53, 0.082, 0.018);
    }
  }
  c.restore();
  // One scalloped silhouette per cloud.
  c.save();
  c.globalAlpha = 0.34 + 0.66 * sky.light;
  function cloud(x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(-64, 0);
    c.bezierCurveTo(-80, 0, -75, -22, -53, -19);
    c.bezierCurveTo(-50, -35, -34, -36, -26, -31);
    c.bezierCurveTo(-18, -60, 22, -54, 26, -24);
    c.bezierCurveTo(44, -33, 54, -19, 54, -14);
    c.bezierCurveTo(78, -16, 77, 0, 64, 0);
    c.closePath();
    c.fillStyle = mix(p.rim, p.cloud, 0.08);
    c.fill();
    c.clip();
    // A scalloped underside and a pocket of light on the sunward side.
    c.translate(sky.direction * 9, 0);
    c.beginPath();
    c.moveTo(-79, 1);
    c.lineTo(-79, -26);
    c.quadraticCurveTo(-68, -31, -54, -13);
    c.bezierCurveTo(-40, -25, -23, -18, -19, -10);
    c.bezierCurveTo(-6, -20, 17, -15, 19, -6);
    c.quadraticCurveTo(40, -12, 69, 1);
    c.fillStyle = mix(p.rim, p.cloud, 0.64);
    c.fill();
    c.restore();
  }
  cloud(w * 0.018, h * 0.337, size * 0.92);
  cloud(w * 0.956, h * 0.317, size * (sky.season === "summer" ? 1.17 : 0.89));
  cloud(w * 0.63, h * 0.386, size * 0.45);
  c.restore();
}

function fuji(c: Pen, x: number, y: number, size: number, sky: Daylight) {
  const { p, season, direction } = sky;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const stone = mix(p.town, p.far, 0.77);
  c.beginPath();
  c.moveTo(-169, 119);
  c.bezierCurveTo(-97, 87, -64, 48, -31, 10);
  c.quadraticCurveTo(-24, 0, -14, 0);
  c.lineTo(14, 0);
  c.quadraticCurveTo(24, 0, 31, 10);
  c.bezierCurveTo(64, 48, 97, 87, 169, 119);
  c.closePath();
  c.fillStyle = ramp(c, 0, 110, stone, mix(stone, p.haze, 0.24));
  c.fill();
  c.clip();
  c.save();
  c.scale(
    1,
    { spring: 0.91, summer: 0.57, autumn: 0.76, winter: 1.16 }[season],
  );
  c.beginPath();
  c.moveTo(-110, -1);
  c.lineTo(110, -1);
  c.lineTo(110, 59);
  c.lineTo(36, 39);
  c.bezierCurveTo(19, 31, 22, 57, 9, 49);
  c.bezierCurveTo(1, 45, 2, 31, -9, 36);
  c.bezierCurveTo(-20, 42, -17, 57, -32, 51);
  c.lineTo(-110, 35);
  c.fillStyle = p.snow;
  c.fill();
  c.restore();
  c.beginPath();
  c.moveTo(-7, -1);
  c.quadraticCurveTo(-10, 30, -59, 94);
  c.quadraticCurveTo(-78, 115, -89, 119);
  c.lineTo(-178, 119);
  c.lineTo(-178, -1);
  c.fillStyle = p.town + "25";
  c.fill();
  // The shadow swings around the mountain as the light crosses the sky.
  c.scale(direction < 0 ? -1 : 1, 1);
  c.beginPath();
  c.moveTo(-10, 0);
  c.quadraticCurveTo(-20, 44, -108, 118);
  c.lineTo(-194, 118);
  c.lineTo(-194, -1);
  c.fillStyle = p.town;
  c.globalAlpha = Math.abs(direction) * 0.44;
  c.fill();
  c.restore();
}

function shore(
  c: Pen,
  w: number,
  horizon: number,
  size: number,
  sky: Daylight,
  random: Random,
) {
  const { p, light, season } = sky;
  const winter = season === "winter";
  const leaves = {
    spring: ["#fb94ae", "#ffbfca"],
    summer: ["#329a80", "#75c65f"],
    autumn: ["#df4f31", "#ff9d32"],
    winter: ["#5984a6", "#b2dded"],
  }[season].map((v) => mix(p.town, v, 0.19 + 0.81 * light));
  c.save();
  c.translate(0, horizon);
  c.scale(size, size);
  const width = w / size;
  c.beginPath();
  c.rect(0, -112, width, 114);
  c.clip();
  const hill = mix(p.far, leaves[0], 0.42);
  c.beginPath();
  c.moveTo(-3, -76);
  c.bezierCurveTo(width * 0.16, -77, width * 0.31, -7, width * 0.55, -28);
  c.bezierCurveTo(width * 0.71, -37, width * 0.8, -82, width + 2, -64);
  c.lineTo(width + 2, 1);
  c.lineTo(-3, 1);
  c.fillStyle = ramp(c, -67, 0, mix(hill, p.haze, 0.22), hill);
  c.fill();
  // Rounded tree canopies. The houses share a quiet, unbroken waterline.
  for (let x = -4; x < width + 15; x += 13 + random() * 14) {
    const r = 15 + random() * 10;
    const y = -Math.abs(x / width - 0.52) * 42 - 5 * random();
    const crown = leaves[Math.floor(random() * 2)];
    dot(c, x, y, r, mix(crown, p.town, 0.32));
    c.save();
    c.clip();
    oval(
      c,
      x + sky.direction * r * 0.22,
      y - r * 0.42,
      r * 0.95,
      r * 0.91,
      crown,
    );
    if (winter) oval(c, x, y - r * 0.56, r * 0.93, r * 0.56, p.snow);
    c.restore();
  }
  c.fillStyle = mix(p.shore, leaves[0], 0.31);
  c.fillRect(0, -10, width, 11);
  const wall = mix(p.town, "#ffe8b8", light * 0.92);
  const roof = mix(p.shore, "#ad4d4c", light * 0.69);
  const window = mix("#ffda78", p.town, light);
  for (let x = -5; x < width; ) {
    const ww = 17 + random() * 11,
      top = -14 - random() * 10;
    const tone = mix(p.town, wall, 0.6 + random() * 0.4);
    box(c, x, top, ww, 1 - top, 2, tone);
    const cast = ww * (0.19 + 0.09 * Math.abs(sky.direction));
    c.fillStyle = p.shore + "38";
    c.fillRect(sky.direction < 0 ? x + ww - cast : x, top, cast, -top);
    box(c, x, top, ww, 4, 1, "#321c4529");
    c.beginPath();
    c.moveTo(x - 2, top + 1);
    c.lineTo(x + 4, top - 7);
    c.lineTo(x + ww - 4, top - 7);
    c.lineTo(x + ww + 2, top + 1);
    c.closePath();
    c.fillStyle = winter ? mix(p.snow, "#ffffff", 0.06) : roof;
    c.fill();
    c.fillStyle = sky.p.shore + "35";
    c.beginPath();
    const end = sky.direction < 0 ? x + ww : x,
      inward = sky.direction < 0 ? -1 : 1;
    c.moveTo(end - 2 * inward, top + 1);
    c.lineTo(end + 4 * inward, top - 7);
    c.lineTo(end + (cast + 4) * inward, top + 1);
    c.fill();
    for (const dx of [-4, 4])
      box(c, x + ww / 2 + dx - 2.4, top + 4.8, 4.8, 6.1, 1.1, window);
    x += ww + 4 + random() ** 2 * 18;
  }
  box(c, -1, -3, width + 2, 5, 2, p.shore);
  c.restore();
}
// Paint the opposite bank into the static panorama once. Wide slices
// break the inverted shapes up without making a second copy every frame.
function reflections(
  c: Pen,
  w: number,
  h: number,
  edge: number,
  size: number,
  random: Random,
) {
  const depth = 98 * size,
    ratio = c.canvas.height / h;
  const { sheet, pen } = surface(w, depth, 1);
  pen.translate(0, depth);
  pen.scale(1, -1);
  pen.drawImage(
    c.canvas,
    0,
    (edge - depth) * ratio,
    c.canvas.width,
    depth * ratio,
    0,
    0,
    w,
    depth,
  );
  c.save();
  for (let y = 0; y < depth; ) {
    const k = y / depth;
    const height = Math.min(depth - y, (2.6 + random() * 4.8) * size);
    const dx = (random() - 0.5) * size * (4 + 21 * k);
    c.globalAlpha = 0.52 * (1 - k) ** 2;
    c.drawImage(
      sheet,
      0,
      (y * sheet.height) / depth,
      sheet.width,
      (height * sheet.height) / depth,
      -Math.abs(dx) + dx,
      edge + y * 0.69,
      w + 2 * Math.abs(dx),
      height * 0.69 + 0.3,
    );
    y += height;
  }
  c.restore();
  sheet.width = sheet.height = 1;
}

// A low, overlapping pair of crests. Points at the edges, light in the middle.
function ripple(
  c: Pen,
  x: number,
  y: number,
  width: number,
  thickness: number,
  color: string,
) {
  c.beginPath();
  c.moveTo(x - width * 0.55, y);
  c.bezierCurveTo(
    x - width * 0.24,
    y - thickness * 0.12,
    x - width * 0.27,
    y - thickness * 0.95,
    x,
    y - thickness * 0.5,
  );
  c.quadraticCurveTo(
    x + width * 0.16,
    y - thickness * 0.76,
    x + width * 0.51,
    y,
  );
  c.quadraticCurveTo(
    x + width * 0.1,
    y + thickness * 0.28,
    x + width * 0.05,
    y + thickness * 0.66,
  );
  c.quadraticCurveTo(
    x - width * 0.05,
    y + thickness * 0.13,
    x - width * 0.55,
    y,
  );
  c.fillStyle = color;
  c.fill();
}

export function panorama(
  c: Pen,
  w: number,
  h: number,
  sun: number,
  sky: Daylight,
  seed: number,
) {
  const { p, moon, disc, light, night } = sky;
  const size = Math.min(w / 400, h / 532, 1.4);
  const horizon = h * 0.507;
  const random = randomFrom(seed);
  skyAndClouds(c, w, h, size, sky, randomFrom(seed ^ 2793));
  fuji(c, w * (0.294 + random() * 0.04), horizon - size * 112, size, sky);
  c.fillStyle = ramp(c, horizon, h * 0.86, p.water, p.deep);
  c.fillRect(0, horizon, w, h - horizon);
  shore(c, w, horizon, size, sky, random);
  reflections(c, w, h, horizon + size * 2, size, randomFrom(seed ^ 421));
  const reflected = moon ? "#daeaff" : p.sun;
  c.save();
  c.beginPath();
  c.rect(0, horizon + size * 2, w, h - horizon);
  c.clip();
  c.globalAlpha = disc;
  glow(
    c,
    sun,
    horizon + size * 23,
    88 * size,
    reflected + (moon ? "5f" : "77"),
  );
  c.restore();
  for (let i = 0; i < 23; i++) {
    const y = horizon + (0.02 + random() * 0.26) * h;
    ripple(
      c,
      random() * w,
      y,
      size * (15 + random() * 43),
      size * (2.3 + random() * 2.5),
      i % 3 ? p.rim + "52" : p.shore + "2a",
    );
  }
  const gleams = [
    [-6, 6, 48, 3.6],
    [11, 10, 41, 5.1],
    [-8, 16, 66, 6.8],
    [-30, 20, 23, 3.3],
    [9, 26, 46, 4.5],
    [-3, 34, 39, 5.3],
    [15, 41, 21, 3.6],
    [-7, 51, 18, 3.3],
  ];
  const glints = Array.from({ length: 12 }, () => ({
    x: random() * w,
    y: horizon + h * (0.025 + random() * 0.18),
    phase: random() * tau,
  }));
  const stars = Array.from({ length: 8 }, () => ({
    x: random() * w,
    y: h * (0.1 + random() * 0.21),
    phase: random() * tau,
  }));
  return (pen: Pen, t: number) => {
    pen.save();
    if (night > 0)
      for (const star of stars) {
        const u = 0.5 + 0.5 * Math.sin(t * 1.21 + star.phase);
        pen.globalAlpha = night * u;
        sparkle(pen, star.x, star.y, size * (2 + 3 * u), "#fff3b8");
      }
    for (let i = 0; i < gleams.length; i++) {
      const [x, y, length, depth] = gleams[i];
      const wave = Math.sin(t * 1.37 + i * 4.4);
      pen.globalAlpha = disc * (0.83 - i * 0.077 + wave * 0.08);
      ripple(
        pen,
        sun + (x + wave * 6) * size,
        horizon + (y + 1.2 * Math.sin(t * 1.45 + i)) * size,
        (length + wave * 7) * size,
        depth * size,
        reflected,
      );
    }
    for (const point of glints) {
      const u = Math.max(0, Math.sin(t * 1.5 + point.phase));
      if (u <= 0) continue;
      pen.globalAlpha = u * 0.88;
      sparkle(pen, point.x, point.y, size * u * 5, reflected);
    }
    if (light > 0.04 && sky.season !== "winter") {
      pen.lineCap = "round";
      pen.lineJoin = "round";
      pen.globalAlpha = smooth(light * 2);
      for (let i = 0; i < 3; i++) {
        const x = wrap(t * 8.4 + i * 17, w + 67) - 21;
        const y = h * 0.276 + (i - 1) ** 2 * 7 + Math.sin(t * 0.65 + i) * 2;
        const wing = Math.sin(t * 3.6 + i) * 2.8;
        taper(pen, p.shore, x, y + 1.6, x - 2, y - 2.6, x - 6.5, y + wing, 1.2);
        taper(pen, p.shore, x, y + 1.6, x + 2, y - 2.6, x + 6.5, y + wing, 1.2);
      }
    }
    pen.restore();
  };
}

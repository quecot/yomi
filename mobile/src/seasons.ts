import { clamp, mix, smooth, wrap, type Daylight } from "./daylight";
import {
  dot,
  glow,
  oval,
  path,
  randomFrom,
  surface,
  taper,
  tau,
  type Pen,
  type Random,
} from "./ink";

// Small silhouettes with a lit and a shaded face. The same marks appear
// on the branch and on the leaves and petals that turn in the wind.
function petal(c: Pen, face: string, edge: string) {
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-0.85, -0.46, -0.49, -1.23, -0.16, -1.03);
  c.lineTo(0, -0.83);
  c.bezierCurveTo(0.26, -1.49, 0.94, -0.62, 0, 0);
  c.fillStyle = face;
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(0.29, -0.45, 0, -0.83);
  c.bezierCurveTo(0.26, -1.49, 0.94, -0.62, 0, 0);
  c.fillStyle = edge;
  c.fill();
}

function maple(c: Pen, face: string, edge: string) {
  c.save();
  taper(c, edge, 0, 0.22, -0.06, 0.62, 0.17, 0.89, 0.085);
  for (const color of [face, edge]) {
    c.beginPath();
    c.moveTo(0, -1.14);
    c.quadraticCurveTo(0.24, -0.9, 0.26, -0.51);
    c.quadraticCurveTo(0.49, -0.78, 0.9, -0.8);
    c.quadraticCurveTo(0.79, -0.37, 0.57, -0.2);
    c.quadraticCurveTo(0.91, -0.23, 1.15, -0.04);
    c.quadraticCurveTo(0.89, 0.25, 0.43, 0.24);
    c.lineTo(0.63, 0.51);
    c.quadraticCurveTo(0.35, 0.57, 0, 0.39);
    c.quadraticCurveTo(-0.14, -0.19, 0, -1.14);
    c.fillStyle = color;
    c.fill();
    c.scale(-1, 1);
  }
  c.restore();
}

const foliage = {
  spring: ["#c94370", "#ee739a", "#ffafbf", "#ffd5d7", "#fff2e8"],
  autumn: ["#972335", "#d63c24", "#f65920", "#ff9d22", "#ffca49"],
  summer: ["#074353", "#11645a", "#328455", "#81b937", "#d2df61"],
  winter: ["#35557a", "#627cac", "#92bade", "#bdd6ee", "#f5faff"],
};
function tones(sky: Daylight) {
  return foliage[sky.season].map((color, i) => {
    const day = mix(color, sky.p.rim, 0.08);
    const night = mix(sky.p.shore, sky.p.snow, 0.025 + i * 0.115);
    return mix(night, day, 0.055 + 0.945 * smooth((sky.altitude + 1.1) / 2.05));
  });
}

function bough(ratio: number, sky: Daylight, random: Random) {
  const { sheet, pen: c } = surface(207, 179, ratio);
  const colors = tones(sky);
  const branch = mix("#17183c", "#553349", sky.light);
  c.lineCap = "round";
  c.lineJoin = "round";
  const winter = sky.season === "winter";
  for (const [x, y, cx, cy, tx, ty, r] of [
    [-14, 0, 47, 54, 164, 56, 12],
    [20, 24, 24, 84, 72, 138, 8],
    [55, 39, 92, 15, 147, 14, 6],
    [38, 86, 12, 120, 18, 158, 5],
    [78, 47, 96, 87, 143, 108, 6],
    [98, 52, 143, 27, 184, 39, 4.9],
    [105, 84, 92, 96, 98, 119, 3.5],
    [44, 99, 60, 86, 85, 93, 3.3],
    [120, 54, 145, 85, 180, 82, 4.2],
  ] as const) {
    taper(c, branch, x, y, cx, cy, tx, ty, r, 1.2);
    if (winter && r >= 4.2) {
      // Snow settles on the upper face of a branch, tapering at its tip.
      const drift = mix(sky.p.snow, sky.p.far, 0.29);
      taper(
        c,
        drift,
        x,
        y - r * 0.68,
        cx,
        cy - r * 0.69,
        tx,
        ty - 1,
        r * 0.72,
        1.9,
      );
      taper(c, sky.p.snow, x, y - r, cx, cy - r, tx, ty - 1.8, r * 0.59, 1.2);
      if (Math.abs(tx - x) > 65)
        oval(
          c,
          (x + cx * 2 + tx) / 4,
          (y + cy * 2 + ty) / 4 - r * 1.09,
          r * 1.75,
          r * 0.72,
          sky.p.snow,
          Math.atan2(ty - y, tx - x),
        );
    }
  }
  if (!winter)
    for (const [x, y, rad] of [
      [29, 39, 21],
      [94, 22, 21],
      [59, 82, 18],
      [16, 99, 22],
      [152, 43, 25],
      [101, 59, 20],
      [131, 91, 21],
      [68, 128, 21],
      [15, 143, 17],
      [167, 79, 16],
      [38, 110, 17],
      [125, 30, 17],
      [52, 32, 16],
      [94, 104, 15],
      [185, 42, 12],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(random() * tau);
      c.scale(rad, rad);
      const i = 1 + Math.floor(random() * 3);
      if (sky.season === "spring") {
        dot(c, 0, 0, 0.93, colors[i]);
        for (let j = 0; j < 5; j++) {
          c.rotate(tau / 5);
          c.save();
          c.translate(0, -0.1);
          c.scale(1.1, 1.05);
          petal(c, colors[i + 1], mix(colors[i + 1], colors[i], 0.37));
          c.restore();
        }
        dot(c, 0, 0, 0.32, colors[1]);
        dot(c, 0, 0, 0.16, sky.p.rim);
      } else if (sky.season === "autumn")
        maple(c, colors[i], mix(colors[i], colors[i + 1], 0.68));
      else {
        for (const a of [-0.69, 0.6]) {
          c.rotate(a);
          c.beginPath();
          c.moveTo(0, 0.46);
          c.bezierCurveTo(-1.05, 0.02, -0.75, -1.04, 0, -1.44);
          c.bezierCurveTo(0.83, -1.01, 0.99, 0.06, 0, 0.46);
          c.fillStyle = colors[i];
          c.fill();
          c.beginPath();
          c.moveTo(0, 0.46);
          c.quadraticCurveTo(0.25, -0.31, 0, -1.44);
          c.bezierCurveTo(0.83, -1.01, 0.99, 0.06, 0, 0.46);
          c.fillStyle = mix(colors[i], colors[i + 1], 0.52);
          c.fill();
          c.rotate(-a);
        }
      }
      c.restore();
    }
  return sheet;
}

// Two rolling banks with broad tufts of grass and soft winter snow.
function reeds(
  width: number,
  ratio: number,
  sky: Daylight,
  random: Random,
  near: boolean,
) {
  const { sheet, pen: c } = surface(width, 108, ratio);
  const colors = tones(sky);
  const base = mix("#0b1025", colors[0], near ? 0.25 : 0.58);
  const edge = mix(base, colors[2], 0.38);
  const floor = (x: number) =>
    70 +
    11 * Math.cos(((x * tau) / width) * 3) +
    3 * Math.sin(((x * tau) / width) * 7);
  const bank = [];
  for (let i = 0; i <= width; i += 2) bank.push(i, floor(i));
  path(c, base, [...bank, width, 108, 0, 108]);
  if (sky.season === "winter") {
    const lip = mix(sky.p.snow, sky.p.town, near ? 0.45 : 0.13);
    const drift = mix(lip, sky.p.town, 0.51);
    c.translate(0, near ? -6 : -10);
    path(c, lip, [...bank, width, 120, 0, 120]);
    const flank = [];
    for (let i = 0; i <= width; i += 2)
      flank.push(i, floor(i) + 10 + 6 * Math.sin((i * tau * 4) / width));
    path(c, drift, [...flank, width, 120, 0, 120]);
    return sheet;
  }
  for (let i = 0; i < width / 19; i++) {
    const x = random() * (width - 38) + 14;
    const y = floor(x) + 4;
    const height = 7 + random() * 14;
    const color = i % 3 === 0 ? edge : base;
    for (let j = -1; j <= 1; j++)
      oval(
        c,
        x + 8 * j,
        y - height * 0.66,
        4.6,
        height * (1 - 0.15 * Math.abs(j)),
        color,
        0.19 + 0.53 * j,
      );
    if (i % 3 === 0) {
      taper(c, color, x, y, x + 1, y - 26, x + 15, y - 37, 2.7, 0.77);
      oval(
        c,
        x + 14,
        y - 36,
        sky.season === "autumn" ? 11 : 6,
        3.3,
        colors[3],
        -0.54,
      );
      taper(
        c,
        mix(colors[3], colors[4], 0.65),
        x + 11,
        y - 37,
        x + 15,
        y - 40,
        x + 18,
        y - 40,
        1.37,
      );
    }
  }
  return sheet;
}

// The masks are baked once. A petal turns edge-on, then opens to show
// its paler underside. Snow near the lens has a soft, out-of-focus edge.
function sprite(sky: Daylight, back: boolean) {
  const { pen: c, sheet } = surface(24, 24, 2);
  const palette = tones(sky);
  c.translate(12, 12);
  if (sky.season === "winter") {
    glow(c, 0, 0, 11, back ? "#ffe6ba70" : "#cbe5ff42");
    glow(c, 0, 0, 7, back ? "#ffecacdd" : "#f9fdffdb");
    dot(c, 0, 0, 3.4, back ? "#fffaccdb" : "#d9eaffda");
    oval(c, -0.65, -0.95, 2.8, 2.4, "#fffefa");
  } else if (sky.season === "spring") {
    c.translate(0, 5);
    c.scale(10, 10);
    petal(
      c,
      mix(palette[back ? 4 : 3], "#ffe0f2", 0.3),
      mix(palette[back ? 3 : 1], "#ff91bf", 0.36),
    );
  } else if (sky.season === "autumn") {
    c.scale(9, 9);
    maple(
      c,
      mix(palette[back ? 3 : 2], "#ff7618", 0.28),
      mix(palette[back ? 4 : 1], "#f55220", 0.18),
    );
  } else {
    glow(c, 0, 0, 12, "#cbff5673");
    glow(c, 0, 0, 6, "#faff63b0");
    glow(c, 0, 0, 3, "#fffd5fe6");
    dot(c, 0, 0, 1.38, "#ffffdf");
  }
  return sheet;
}

function drift(
  w: number,
  h: number,
  scale: number,
  seed: number,
  sky: Daylight,
  near: boolean,
) {
  const { season, p, light } = sky;
  const winter = season === "winter",
    summer = season === "summer",
    spring = season === "spring";
  const normal = sprite(sky, false);
  const lit = summer ? normal : sprite(sky, true);
  const random = randomFrom(seed ^ (near ? 57129 : 79631));
  const base = winter ? 38 : summer ? 16 : spring ? 18 : 12;
  const count = Math.round((near ? 0.7 : 1) * base * Math.min(1.8, w / 400));
  const motes = Array.from({ length: count }, () => {
    const depth =
      (near ? 0.65 : 0.24) + random() ** 1.55 * (near ? 0.82 : 0.39);
    return {
      x: random() * (w + 48),
      y: random(),
      a: random() * tau,
      rate: random() * 0.75 + 0.73,
      depth,
      size: (0.75 + random() * 0.52) * depth * scale,
    };
  });
  function draw(c: Pen, t: number, d: number, nose: number) {
    const rail = h * 0.745;
    const breeze = Math.sin(t * 0.52) * 8 + Math.sin(t * 0.28) * 11;
    for (const m of motes) {
      const time = t * m.rate,
        wave = m.a + time,
        z = m.depth;
      if (summer) {
        // Fireflies gather at dusk. During the day there are only a few
        // specks of pollen rising in the light above the reeds.
        const flicker =
          0.5 + 0.5 * Math.sin(wave * 1.58 + Math.sin(wave * 0.41));
        const radius = m.size * (8 + 8 * flicker);
        const x =
          wrap(
            m.x - d * z * 0.79 + 13 * Math.sin(wave * 0.43) + breeze * z,
            w + 48,
          ) - 24;
        const y =
          h * ((near ? 0.837 : 0.585) + 0.102 * (m.y - 0.5)) +
          z * (13 * Math.sin(wave * 0.7) + 7 * Math.cos(wave * 1.26));
        if (light < 0.97) {
          c.globalAlpha = (1 - light) * (0.06 + 0.94 * flicker ** 2);
          c.drawImage(normal, x - radius, y - radius, radius * 2, radius * 2);
          if (!near) {
            c.globalAlpha *= 0.56;
            const reflection = y + 5 + z * (12 - 5 * Math.sin(wave * 0.7));
            c.drawImage(
              normal,
              x - radius * 0.74,
              reflection - radius * 0.3,
              radius * 1.48,
              radius * 0.6,
            );
          }
        }
        if (light > 0 && m.y < 0.56) {
          c.globalAlpha = light * flicker * 0.79;
          oval(c, x, y - z * 30, 2.5 * m.size, m.size, p.rim, Math.sin(wave));
        }
        continue;
      }
      // Use song time for gravity, the integral of train speed for parallax.
      // A sinusoidal crosswind and a little lift just behind the train.
      const fall = winter ? 24 : spring ? 18 : 21;
      const travel = time * (0.57 + z * 0.65);
      const sway =
        Math.sin(wave * 1.35) * (winter ? 3 : 12) + Math.cos(wave * 0.69) * 9;
      const wind = (breeze + sway) * z;
      const x = wrap(m.x - d * z * 0.92 + wind + travel * 4, w + 48) - 24;
      // Distant leaves finish their flight on the water, while the ones
      // in the foreground cross the bridge and catch the train's wake.
      const land = !near && !winter;
      const water = h * (0.538 + z * 0.158);
      const drift = fall * 1.4;
      const span = land ? water + drift + 16 : h + 48;
      const at = wrap(m.y * span + travel * fall, span) - 16;
      const afloat = land ? clamp((at - water) / drift) : 0;
      let y =
        at +
        Math.cos(wave * 1.6) *
          z *
          (winter ? 2 : 5) *
          (land ? smooth((water - at) / 18) : 1);
      if (afloat > 0) {
        y = water + afloat * 2;
        const rim = (1 - (1 - afloat) ** 3) * 16 * scale;
        c.globalAlpha = 0.54 * (1 - afloat) ** 2;
        c.beginPath();
        c.ellipse(x, y + 1, rim, rim * 0.22, 0, 0, tau);
        c.ellipse(
          x,
          y + 1,
          Math.max(0, rim - 1.55),
          Math.max(0, rim * 0.22 - 0.91),
          0,
          0,
          tau,
        );
        c.fillStyle = p.rim;
        c.fill("evenodd");
      }
      const wake = near
        ? smooth((x - nose + 255) / 62) *
          smooth((nose - x - 121) / 83) *
          smooth(1 - Math.abs(y - rail + 25) / 56)
        : 0;
      y -= wake * (10 + Math.sin(wave * 2.72) * 6);
      const window = near
        ? smooth((nose - x) / 22) *
          smooth((x - nose + 201) / 28) *
          smooth(1 - Math.abs(y - rail + 46) / 37)
        : 0;
      if (winter) {
        const beam = near
          ? (1 - light) *
            smooth(1 - Math.abs(x - nose - 19) / 42) *
            smooth(1 - Math.abs(y - rail + 21) / 15)
          : 0;
        c.globalAlpha = clamp(
          (near ? 0.78 : 0.51) + Math.sin(wave) * 0.18 + beam * 0.59,
        );
        c.globalAlpha *= 1 - window * 0.65;
        const diam = (2.9 + 7.7 * m.size) * (1 + beam * 0.92);
        c.drawImage(
          beam > 0.16 ? lit : normal,
          x - diam / 2,
          y - diam / 2,
          diam,
          diam,
        );
      } else {
        const roll = wave * 2 + Math.sin(wave * 0.67) * 1.72 + wake * 1.36;
        const tilt = Math.sin(roll);
        const r = m.size * (spring ? 13.5 : 9.85);
        const sink = smooth(afloat * 5);
        c.save();
        c.translate(x, y);
        c.scale(1, 1 - sink * 0.76);
        c.rotate(
          m.a + time * 0.59 + Math.sin(wave * 1.13) * 0.98 + wake * 1.78,
        );
        c.transform(
          0.18 + Math.abs(tilt) * 0.82,
          0,
          0.26 * Math.cos(roll),
          1,
          0,
          0,
        );
        c.globalAlpha =
          (near ? 0.96 - window * 0.61 : 0.86) *
          (1 - smooth(afloat * 1.6 - 0.6));
        c.drawImage(tilt > 0 ? normal : lit, -r, -r, 2 * r, 2 * r);
        c.restore();
      }
    }
    c.globalAlpha = 1;
  }
  return {
    draw,
    dispose() {
      normal.width = normal.height = 1;
      if (normal !== lit) lit.width = lit.height = 1;
    },
  };
}

function dragonflies(c: Pen, t: number, w: number, h: number, sky: Daylight) {
  if (sky.season !== "summer" || sky.light < 0.05) return;
  // Two dragonflies dart over the sunlit water, hover, then dart again.
  c.save();
  c.globalAlpha = sky.light;
  for (let i = 0; i < 2; i++) {
    const a = t + i * 17;
    const x = wrap(64 + a * 14 + Math.sin(a * 1.13) * 9, w + 46) - 22;
    const y =
      h * (0.593 + 0.03 * i) +
      Math.sin(a * 1.58) * 3.5 +
      Math.cos(a * 0.74) * 5;
    const wing = Math.sin(a * 31) * 2.36 - 2.4;
    oval(c, x, y + 9, 7, 0.93, sky.p.shore + "50");
    taper(c, "#b53532", x + 2, y, x - 3, y + 1, x - 9, y, 1.28, 0.36);
    for (const side of [-1, 1]) {
      taper(
        c,
        "#ffffebe6",
        x + 1,
        y,
        x + side * 4,
        y + wing - 3,
        x + side * 6.5,
        y + wing * 1.48,
        1.47,
        0.61,
      );
      oval(
        c,
        x + 1 + side * 3,
        y + wing * 0.28,
        3.8,
        0.83,
        "#fffac6aa",
        side * 0.15,
      );
    }
    oval(c, x + 1.5, y, 2.17, 1.45, "#f97e2d");
    dot(c, x + 4, y, 1.45, sky.p.shore);
  }
  c.restore();
}

export function seasonal(
  w: number,
  h: number,
  ratio: number,
  seed: number,
  sky: Daylight,
) {
  const size = Math.min(w / 400, h / 480, 1.45);
  const branches = bough(ratio * size * 0.72, sky, randomFrom(seed ^ 708));
  const bank = reeds(688, ratio * size, sky, randomFrom(seed ^ 810), false);
  const grass = reeds(542, ratio * size, sky, randomFrom(seed ^ 842), true);
  const far = drift(w, h, size, seed, sky, false),
    near = drift(w, h, size, seed, sky, true);
  function scroll(
    c: Pen,
    image: HTMLCanvasElement,
    width: number,
    offset: number,
    y: number,
  ) {
    for (let i = -wrap(offset, width * size); i < w; i += width * size)
      c.drawImage(image, i, y, width * size + 0.4, 108 * size);
  }
  return {
    far(c: Pen, t: number, d: number) {
      far.draw(c, t, d, 0);
      dragonflies(c, t, w, h, sky);
    },
    near(c: Pen, t: number, d: number, x: number) {
      c.save();
      c.translate(-4, h * 0.052);
      c.rotate(0.007 * Math.sin(t * 1.15) + 0.006 * Math.sin(t * 0.64));
      c.drawImage(branches, 0, 0, 149 * size, 129 * size);
      c.restore();
      scroll(c, bank, 688, d * 1.26, h * 0.889 - size * 72);
      scroll(c, grass, 542, d * 1.89, h * 0.935 - size * 72);
      near.draw(c, t, d, x);
    },
    dispose() {
      far.dispose();
      near.dispose();
      for (const image of [branches, bank, grass])
        image.width = image.height = 1;
    },
  };
}

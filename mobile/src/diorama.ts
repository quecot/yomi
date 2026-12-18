import { clamp, smooth, type Season } from "./daylight";
import { box, dot, glow, oval, path, ramp, taper, tau, type Pen } from "./ink";
import { circuit, pitch } from "./miniature";

// The train greets us at the front of the set. Use the same angle for the
// record label, the terrain and all the anchors, before applying camera tilt.
export const greeting = 3.95;
export const revolution = circuit / 2;
export function recordPose(seconds: number) {
  const angle = (((seconds % revolution) - greeting) * tau) / revolution;
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  return {
    angle,
    cos,
    sin,
    point(x: number, z: number) {
      return { x: x * cos - z * sin, z: x * sin + z * cos };
    },
  };
}
type Pose = ReturnType<typeof recordPose>;
const paper = "#fff6e0";
const ink = "#1e1a34";
const level = 6;
const signYaw = -0.17;
const treeX = 88,
  treeZ = -45;

type Swatch = [string, string, string];
const seasons: Record<
  Season,
  {
    crown: Swatch;
    shrub: Swatch;
    grass: [string, string];
    snowline: number;
  }
> = {
  winter: {
    crown: ["#fffef1", "#dfebff", "#8caada"],
    shrub: ["#f5ffff", "#9fd5e0", "#49899c"],
    grass: ["#fffdec", "#a7d7ed"],
    snowline: 48,
  },
  spring: {
    crown: ["#ffe5d7", "#ffabc0", "#e66498"],
    shrub: ["#d5ed88", "#78b875", "#30746a"],
    grass: ["#bcde77", "#72be86"],
    snowline: 56,
  },
  summer: {
    crown: ["#eeff95", "#80d255", "#219478"],
    shrub: ["#adf37d", "#4dc286", "#16746a"],
    grass: ["#b9eb6b", "#4aad89"],
    snowline: 67,
  },
  autumn: {
    crown: ["#ffdb77", "#ff8648", "#c3324d"],
    shrub: ["#ffe883", "#f0a448", "#af4f45"],
    grass: ["#ffcf60", "#c88a59"],
    snowline: 60,
  },
};

// The curved footprint leaves the spindle and the two fixed rails clear
// throughout the turn. All horizontal details live in the record plane.
function ground(c: Pen, pose: Pose, season: Season) {
  const winter = season === "winter";
  const radius = 87,
    span = 1.22;
  const start = -Math.PI / 2 - span,
    end = -Math.PI / 2 + span;
  const x = radius * Math.sin(span),
    z = -radius * Math.cos(span);
  c.save();
  c.scale(1, pitch);
  function rim(dy: number, r: number, paint: string | CanvasGradient) {
    // A wide, gradient-stroked arc can leave vertical streaks beyond its
    // round caps on iOS. Fill one closed outline, including both ends.
    c.save();
    c.translate(0, dy / pitch);
    c.rotate(pose.angle);
    c.beginPath();
    c.arc(0, 0, radius + r, start, end);
    c.arc(x, z, r, end, end + Math.PI);
    c.arc(0, 0, radius - r, end, start, true);
    c.arc(-x, z, r, start + Math.PI, start + tau);
    c.closePath();
    c.restore();
    // Keep the light in screen space while the outline turns.
    c.fillStyle = paint;
    c.fill();
  }
  rim(2, 32.5, "#09081685");
  rim(0, 30, "#244462");
  rim(-2.5, 30, winter ? "#609bb8" : "#33796c");
  rim(-level, 30, ramp(c, -125, 108, ...seasons[season].grass));
  c.translate(0, -level / pitch);
  c.rotate(pose.angle);
  oval(c, 2, -87, 65, 23, "#28536e60");
  oval(c, 0, -66, 35, 9, winter ? "#ffffff" : "#c6e999");
  oval(c, 0, -66, 32, 7.9, winter ? "#8dcbed" : "#58bece");
  oval(c, -1, -67, 30, 6, winter ? "#b6eafa" : "#488abf");
  box(c, -14, -62.5, 18, 2.4, 1.2, "#d0fff9");
  box(c, 7, -64, 9, 1.8, 0.9, "#e4fff9");
  c.restore();
}

function puff(c: Pen, x: number, y: number, r: number, colors: Swatch) {
  const g = c.createRadialGradient(
    x - r * 0.45,
    y - r * 0.55,
    0.2,
    x,
    y,
    r * 1.1,
  );
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.64, colors[1]);
  g.addColorStop(1, colors[2]);
  dot(c, x, y, r, g);
}

// The canopy has depth too. The outer boughs come forward on the return
// trip, while the highlights stay at the upper left, facing the light.
const crown = [
  [-14, -10, 45, 15],
  [13, -12, 42, 17],
  [22, 1, 36, 12],
  [-21, 2, 36, 13],
  [8, 14, 39, 13],
  [-7, 13, 47, 15],
  [10, 8, 54, 10],
  [-6, -18, 36, 12],
];
function tree(c: Pen, pose: Pose, season: Season) {
  oval(c, 4, 1, 17, 3.9, "#18312c64");
  taper(c, "#6a3c4c", 0, 1, 2, -16, 0, -42, 3.8, 2.1);
  for (const [x, z] of [
    [-19, -5],
    [15, -9],
    [2, 16],
  ]) {
    const end = pose.point(x, z);
    path(
      c,
      "#6a3c4c",
      [
        1,
        -12,
        end.x * 0.78,
        end.z * pitch * 0.78 - 26,
        end.x,
        end.z * pitch - 40,
      ],
      3.5,
    );
  }
  path(c, "#ce765a", [-1, -3, -1, -17], 1.3);
  const colors = seasons[season].crown;
  const opacity = c.globalAlpha;
  for (const [u, v, h, r] of crown) {
    const { x, z } = pose.point(u, v);
    puff(c, x, z * pitch - h, r, colors);
  }
  const tip = pose.point(3, -1);
  puff(c, tip.x, tip.z * pitch - 55, 17, colors);
  puff(c, 0, -40, 18, colors);
  // Soften the join of the overlapping lobes as they round the trunk.
  for (const [u, v, h, r] of crown) {
    const { x, z } = pose.point(u, v);
    if (z <= -3) continue;
    const y = z * pitch - h;
    c.globalAlpha = opacity * smooth((z + 3) / 10);
    puff(c, x, y, r, colors);
    oval(c, x - 0.42 * r, y - 0.43 * r, 2.5, 1.35, paper, -0.66);
    dot(c, x - 0.07 * r, y - 0.62 * r, 1.14, "#fffaf5");
  }
  c.globalAlpha = opacity;
}

function pine(c: Pen, s: number, snow: boolean) {
  c.save();
  c.scale(s, s);
  oval(c, 2, 0.5, 9, 2.9, "#22243d64");
  box(c, -2, -14, 4, 15, 2, "#754650");
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(0, -i * 10);
    c.scale(i ? 0.72 : 1, i ? 0.83 : 1);
    c.beginPath();
    c.moveTo(-11, -11);
    c.quadraticCurveTo(-12, -7, 0, -7);
    c.quadraticCurveTo(12, -7, 11, -11);
    c.lineTo(2.8, -32);
    c.quadraticCurveTo(0, -39, -2.8, -32);
    c.closePath();
    const g = c.createLinearGradient(-10, 0, 10, 0);
    g.addColorStop(0, i ? "#b9e696" : "#68c699");
    g.addColorStop(0.58, i ? "#5fbb8d" : "#248983");
    g.addColorStop(1, "#246765");
    c.fillStyle = g;
    c.fill();
    if (snow) {
      c.clip();
      c.fillStyle = ramp(c, -36, -13, "#fffff6", "#bdddf2");
      c.beginPath();
      c.moveTo(-13, -40);
      c.lineTo(13, -40);
      c.lineTo(13, -17);
      c.quadraticCurveTo(1, -9, -13, -16);
      c.fill();
    }
    c.restore();
  }
  c.restore();
}

// Fuji is an elliptical cone. A horizontal section projects to an ellipse
// with a sloping diameter. Trace its two extremes and the near half of its
// base, then put the snow line on that same surface in local coordinates.
function mountain(c: Pen, pose: Pose, season: Season) {
  const height = 78;
  function ring(h: number) {
    const u = 1 - h / height;
    const rx = 16 + 49 * u * (0.5 + 0.5 * u),
      rz = 9 + 13 * u;
    const half = Math.hypot(rx * pose.cos, rz * pose.sin);
    const slope = (pitch * (rx * rx - rz * rz) * pose.sin * pose.cos) / half;
    const near = (pitch * rx * rz) / half;
    return { half, slope, near };
  }
  const base = ring(0),
    top = ring(height);
  c.save();
  c.beginPath();
  c.moveTo(-base.half, -base.slope);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; i++) {
      const h = ((side < 0 ? i : 10 - i) * height) / 10;
      const section = ring(h);
      c.lineTo(side * section.half, side * section.slope - h);
    }
  }
  for (let i = 1; i <= 24; i++) {
    const a = (i * Math.PI) / 24;
    c.lineTo(
      base.half * Math.cos(a),
      base.slope * Math.cos(a) + base.near * Math.sin(a),
    );
  }
  c.closePath();
  c.clip();
  const cone = c.createRadialGradient(
    -base.half * 0.42,
    -47,
    3,
    3,
    -30,
    base.half * 0.88 + 6,
  );
  cone.addColorStop(0, "#a6cdff");
  cone.addColorStop(0.55, "#769bf1");
  cone.addColorStop(1, "#3954ad");
  c.fillStyle = cone;
  c.fillRect(-72, -90, 144, 128);
  c.save();
  c.scale(base.half / 65, 1);
  path(c, "#35479563", [1, -80, 24, -34, 21, -43, 54, 14, 84, 30, 28, -90]);
  taper(c, "#caebff85", -15, -60, -23, -39, -42, -18, 2.3, 0.3);
  c.restore();
  const snow = c.createLinearGradient(-top.half, -60, top.half * 1.75, -73);
  snow.addColorStop(0, paper);
  snow.addColorStop(0.47, "#fffdff");
  snow.addColorStop(1, "#abc5ff");
  c.beginPath();
  c.moveTo(-70, -90);
  const snowline = seasons[season].snowline;
  const u = 1 - snowline / height;
  const azimuth = Math.atan2(
    -(9 + 13 * u) * pose.sin,
    (16 + 49 * u * (0.5 + 0.5 * u)) * pose.cos,
  );
  for (let i = 0; i <= 48; i++) {
    const a = Math.PI * (1 - i / 48);
    const longitude = a + azimuth;
    const h =
      snowline +
      4.2 * Math.sin(7 * longitude) +
      2.4 * Math.sin(11 * longitude + 0.3) +
      1.8 * Math.cos(4 * longitude);
    const { half, slope, near } = ring(h);
    const x = half * Math.cos(a),
      y = slope * Math.cos(a) + near * Math.sin(a) - h;
    if (i === 0) c.lineTo(-70, y);
    c.lineTo(x, y);
    if (i === 48) c.lineTo(70, y);
  }
  c.lineTo(70, -90);
  c.fillStyle = snow;
  c.fill();
  c.fillStyle = ramp(c, -20, 12, "#5ca2ea00", "#395fbe");
  c.fillRect(-72, -20, 144, 58);
  c.restore();
  c.save();
  c.translate(0, -height);
  c.scale(1, pitch);
  c.rotate(pose.angle);
  oval(c, 0, 0, 16.2, 9.1, paper);
  oval(c, 0, 0, 14.5, 7.8, "#d3dafc");
  oval(c, 0, -0.9, 12.2, 5.4, "#a8b3e5");
  c.restore();
}

export function musicMark(c: Pen, color: string) {
  for (const x of [-8, 7]) {
    oval(c, x - 2, 5 - x * 0.16, 5.6, 4.2, color, -0.3);
    box(c, x, -7 - x * 0.16, 3.45, 12.4, 1, color);
  }
  path(c, color, [-8, -6, 10.45, -9, 10.45, -3.7, -8, -0.7]);
}

// Keep both uprights vertical. Construct the casing from the projected
// corners so that there is a visible edge even when the face is end-on.
function sign(c: Pen, pose: Pose) {
  const yaw = pose.angle + signYaw;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  for (const x of [-23, 23]) {
    c.save();
    c.translate(x * cos, x * sin * pitch);
    oval(c, 1, 0, 6.5, 2.4, "#090b2355");
    box(c, -2.8, -32, 5.6, 33, 2.2, "#463261");
    box(c, -2.4, -31, 1.9, 31, 0.95, "#ab94e4");
    c.restore();
  }
  const facing = cos >= 0 ? 1 : -1;
  const ux = cos * facing,
    uy = sin * facing * pitch;
  const dx = -sin * facing,
    dy = ux * pitch;
  const edge = dx > 0 ? 1 : -1;
  const corner = (x: number, z: number, h: number) => [
    x * ux + z * dx,
    x * uy + z * dy - h,
  ];
  const hull = [
    ...corner(-edge * 33, -2.7, 63),
    ...corner(edge * 33, -2.7, 63),
    ...corner(edge * 33, 2.7, 63),
    ...corner(edge * 33, 2.7, 17),
    ...corner(-edge * 33, 2.7, 17),
    ...corner(-edge * 33, -2.7, 17),
    ...corner(-edge * 33, -2.7, 63),
  ];
  path(c, ink, hull, 9);
  path(c, "#513492", hull);
  path(c, "#513492", hull, 6);
  path(c, "#b29bee", [
    ...corner(-33, -2.7, 65),
    ...corner(33, -2.7, 65),
    ...corner(33, 2.7, 65),
    ...corner(-33, 2.7, 65),
  ]);
  if (ux < 0.008) return;
  c.save();
  c.transform(ux, uy, 0, 1, dx * 4, dy * 4);
  box(
    c,
    -36,
    -66,
    72,
    52,
    6,
    ramp(c, -66, -14, "#c5b3ff", "#9676f1", "#7454cc"),
    "#e3d8ff",
    1.6,
  );
  box(c, -31, -63, 62, 1.45, 0.72, "#ffffff9c");
  if (facing > 0) {
    c.fillStyle = "#fffef5";
    c.textAlign = "center";
    c.font = '900 26px "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    c.fillText("音楽", 0, -21);
    c.font = '700 9px "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    c.fillText("おん", -13, -48.5);
    c.fillText("がく", 13, -48.5);
  } else {
    for (const x of [-27, 27]) {
      box(c, x - 2, -57, 4, 38, 2, "#6746ac");
      for (const y of [-54, -22]) dot(c, x, y, 1.45, "#f2eaff");
    }
    c.translate(2, -39);
    c.scale(1.55, 1.55);
    musicMark(c, "#6746ac");
    c.translate(0, -1.2);
    musicMark(c, paper);
  }
  c.restore();
}

// Everything below is measured from the centre of the vinyl, in its own
// coordinate system. A change of azimuth only changes projected depth.
type Model = "tree" | "pine" | "bush" | "sign" | "fuji";
const anchors: [Model, number, number, number][] = [
  ["fuji", 0, -89, 1],
  ["sign", -73, -45, 1],
  ["tree", treeX, treeZ, 1],
  ["pine", -58, -68, 0.86],
  ["pine", 48, -61, 1],
  ["pine", 66, -53, 0.58],
  ["pine", -106, -21, 0.65],
  ["pine", 101, -22, 0.72],
  ["bush", -45, -65.5, 7.5],
  ["bush", -34, -65.5, 5.5],
  ["bush", 34, -56, 7],
  ["bush", 64, -73, 10],
  ["bush", 82, -67, 9],
  ["bush", -90, -59, 9],
  ["bush", -98, -13, 5],
  ["bush", -90, -21, 4.5],
  ["bush", 77, -32, 7],
  ["bush", 87, -26, 5],
  ["bush", 99, -38, 7],
  ["bush", 95, -15, 5],
  ["bush", -52, -34, 6],
  ["bush", -61, -27, 4.5],
];
// Pop each piece up from its own mounting point once as the scene arrives.
const entryDelay = {
  fuji: 0.07,
  pine: 0.2,
  bush: 0.25,
  tree: 0.18,
  sign: 0.31,
};
export function unfold(time: number) {
  const u = clamp(time / 0.62);
  return (
    smooth(u / 0.72) + 0.078 * Math.sin(Math.PI * smooth((u - 0.36) / 0.64))
  );
}
export function diorama(c: Pen, pose: Pose, season: Season, elapsed: number) {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  ground(c, pose, season);
  const widths = {
    tree: 33,
    fuji: Math.hypot(65 * pose.cos, 22 * pose.sin),
    sign: 37 * Math.abs(Math.cos(pose.angle + signYaw)) + 7.2,
    bush: 1,
    pine: 11,
  };
  const pieces = anchors.map(([kind, x, z, s]) => ({
    kind,
    ...pose.point(x, z),
    width: widths[kind] * s,
    painted: false,
    localX: x,
    localZ: z,
    s,
  }));
  // A wide model can hide a tree well before their centres line up.
  // Compare against its supporting plane instead of sorting by centre.
  function sideOf(large: (typeof pieces)[number], p: (typeof pieces)[number]) {
    const x = p.localX - large.localX,
      z = p.localZ - large.localZ;
    if (large.kind === "fuji")
      return x * pose.sin * (22 / 65) ** 2 + z * pose.cos;
    if (large.kind === "sign" && Math.hypot(x, z) < 48)
      return (
        (z * Math.cos(signYaw) - x * Math.sin(signYaw)) *
        Math.cos(pose.angle + signYaw)
      );
    return p.z - large.z;
  }
  // Only overlapping silhouettes impose a drawing order. A prop on
  // the far side of the record cannot affect the order of a nearby pair.
  function paint(a: (typeof pieces)[number]) {
    if (a.painted) return;
    a.painted = true;
    for (const b of pieces) {
      if (b.painted || Math.abs(a.x - b.x) >= a.width + b.width) continue;
      const behind =
        a.kind === "fuji" || (a.kind === "sign" && b.kind !== "fuji")
          ? sideOf(a, b) < 0
          : sideOf(b, a) > 0;
      if (behind) paint(b);
    }
    const { kind, x, z, s } = a;
    c.save();
    c.translate(x, z * pitch - level);
    if (elapsed < 1) {
      const scale = unfold(elapsed - entryDelay[kind]);
      if (!scale) {
        c.restore();
        return;
      }
      c.scale(scale, scale);
    }
    switch (kind) {
      case "bush":
        oval(c, 2, 0, s * 1.1, s * 0.28, "#1534564f");
        puff(c, 0, 1 - s, s, seasons[season].shrub);
        break;
      case "pine":
        pine(c, s, season === "winter");
        break;
      case "fuji":
        mountain(c, pose, season);
        break;
      case "sign":
        sign(c, pose);
        break;
      case "tree":
        tree(c, pose, season);
        break;
    }
    c.restore();
  }
  for (const p of pieces) paint(p);
  c.restore();
}

export function drift(c: Pen, t: number, season: Season) {
  const phase = (tau * t) / revolution;
  const snow = season === "winter",
    firefly = season === "summer";
  const count = snow ? 17 : 5;
  c.save();
  const alpha = c.globalAlpha * smooth(t / 0.6);
  for (let i = 0; i < count; i++) {
    const u = (i / count + (t * 2) / revolution) % 1;
    const wave = i * 2.4 + phase * 2;
    c.globalAlpha = alpha * 0.93 * smooth(u * 6) * (1 - smooth(u * 4 - 3));
    if (snow || firefly) {
      const x = Math.sin(i * 2.4) * 119 + 9 * Math.sin(wave);
      const y = snow ? -118 + 164 * u : -10 - 83 * u + 7 * Math.cos(wave);
      if (firefly) glow(c, x, y, 7, "#ffee745e");
      dot(c, x, y, 0.8 + 0.38 * (i % 4), snow ? "#fffefd" : "#fff1a7");
    } else {
      // A fallen petal keeps the position the branch had on release.
      const start = recordPose(t - (u * revolution) / 2).point(treeX, treeZ);
      const x =
        start.x + Math.cos(i * 3) * 15 - 43 * u + 9 * Math.sin(i + u * 9);
      const y = start.z * pitch - 52 + 82 * u;
      oval(
        c,
        x,
        y,
        season === "spring" ? 2.55 : 3.35,
        0.45 + 1.13 * Math.abs(Math.cos(wave)),
        season === "spring" ? "#ffc4d4" : i % 2 ? "#ffab48" : "#ff6943",
        i + phase * 3,
      );
    }
  }
  c.restore();
}

import { clamp, smooth } from "./daylight";
import { box, dot, glow, path, sparkle, tau, type Pen } from "./ink";
import { finish } from "./passengers/render";
import type { Encounter } from "./passport-state";

type Face = Pick<Encounter, "id" | "look">;
export const returnDuration = 1820;

export function highlightColor(face: Face) {
  switch (finish(face, face.look)) {
    case "secret":
      return "#ffe179";
    case "rare":
      return "#dec2ff";
    case "special":
      return "#8deeff";
    case "winter":
      return "#8af5dd";
    case "festival":
      return "#ffb4cc";
    case "spooky":
      return "#ffb063";
    default:
      return "";
  }
}

export type CoverFrame = {
  width: number;
  height: number;
  radius: number;
  top: number;
};
const thumbnail: CoverFrame = { width: 44, height: 44, radius: 10, top: 17 };

// Album art is measured in CSS pixels. The train and the ticket share the
// same small enamel window in drawing units, independent of the album.
export function reflection(
  c: Pen,
  face: Face,
  progress: number,
  cover?: CoverFrame | true,
) {
  const color = highlightColor(face);
  if (!color || progress <= 0 || progress >= 1) return;
  const art = cover === true ? thumbnail : cover;
  // The large desktop sleeve stays quiet. Only the toolbar thumbnail glints.
  if (art && (art.width > 80 || art.height > 80)) return;
  const stroke = art ? 1.55 : 1.3;
  // The centre of the stroke lies just outside the album. Offset the
  // corner by the same distance so the two curves stay concentric.
  const w = art ? art.width / 2 + 1 : 18,
    h = art ? art.height / 2 + 1 : 14,
    radius = art ? art.radius + 1 : 8;
  const u = smooth(progress / 0.15) * (1 - smooth((progress - 0.72) / 0.28));
  c.save();
  c.globalAlpha *= u;
  c.shadowColor = color;
  c.shadowBlur = 3;
  box(c, -w, -h, w * 2, h * 2, radius, "#0000", color, stroke);
  c.shadowBlur = 0;
  c.save();
  c.clip();
  const x = (smooth((progress - 0.04) / 0.64) * 2 - 1) * (w + 22);
  const shine = c.createLinearGradient(x - 12, -5, x + 12, 5);
  shine.addColorStop(0, "#ffffff00");
  shine.addColorStop(0.44, color + "40");
  shine.addColorStop(0.62, "#ffffef80");
  shine.addColorStop(1, "#ffffff00");
  c.fillStyle = shine;
  c.fillRect(-w, -h, w * 2, h * 2);
  c.restore();
  const corner = radius * (1 - Math.SQRT1_2);
  // A short landscape header may leave only 3 px above the cover.
  // Slide the top spark along its corner so the entire halo stays in view.
  const top = art ? Math.max(corner, 11 - art.top) : 3;
  for (const [dx, dy, delay] of [
    [-1, 1, 0],
    [1, -1, 0.23],
    [1, 1, 0.44],
  ]) {
    const f = clamp((progress - delay) / 0.49);
    if (f <= 0 || f >= 1) continue;
    const s = Math.sin(Math.PI * f);
    const px = dx * (w - (art ? corner : 2));
    const py = (dy < 0 ? top - h : h - (art ? corner : 3)) - (art ? f - 0.5 : f) * 4;
    glow(c, px, py, 9 * s, color + "99");
    sparkle(c, px, py, 6 * s, color);
    sparkle(c, px, py, 3.5 * s, "#fffef1");
  }
  c.restore();
}

// The arrowhead travels with the wet end of the stroke. Ease out of the
// circle into a short diagonal so it finishes with a clear, square corner.
function returnArrow(c: Pen, red: string, progress: number) {
  const trace = smooth((progress - 0.055) / 0.32);
  if (!trace) return;
  const start = 0.886 * Math.PI;
  const end = -0.75 * Math.PI;
  const angle = start + (end - start) * Math.min(1, trace / 0.945);
  const tip = clamp((trace - 0.945) / 0.055);
  const settle = clamp((progress - 0.35) / 0.11);
  const bounce = Math.sin(settle * Math.PI * 2) * (1 - settle);
  const x = 16 * Math.cos(angle) * (1 - tip) - 14.4 * tip - 0.45 * bounce;
  const y = 16 * Math.sin(angle) * (1 - tip) - 5.3 * tip + bounce;
  c.save();
  c.lineWidth = 4.15;
  c.beginPath();
  c.arc(0, 0, 16, start, angle, true);
  if (tip) c.lineTo(x, y);
  c.stroke();
  c.translate(x, y);
  c.rotate(angle - end + bounce * 0.075);
  // Keep both tails inside the paper while moving, then open the tip.
  const head = (5.1 + 3.05 * tip + 0.78 * bounce) * smooth(trace / 0.15);
  if (head) path(c, red, [0, -head, 0, 0, head, 0], 4.15);
  c.restore();
}

// A complete seal issues a ticket. A return traces the ring around the
// same mountain, keeping the illustration upright.
export function seal(
  c: Pen,
  holiday: boolean,
  radius: number,
  lettering = "",
  progress = 1,
) {
  const red = "#ad3446";
  c.save();
  c.scale(radius / 22, radius / 22);
  c.rotate(-0.15);
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = red;
  if (lettering) {
    c.lineWidth = 1.85;
    c.beginPath();
    c.arc(0, 0, 20.5, 0, tau);
    c.stroke();
  } else {
    c.save();
    c.rotate(0.15);
    returnArrow(c, red, progress);
    c.restore();
    c.scale(0.65, 0.65);
  }
  c.translate(0, lettering ? -3 : 1.8);
  if (holiday) {
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      path(c, red, [0, 0, 0, -12], 2.1);
      path(c, red, [-3.1, -9, 0, -6, 3.1, -9], 1.85);
    }
  } else {
    path(
      c,
      red,
      [-14, 5, -9, 1, -3.5, -8, 1.5, -8, 8.5, 1, 14, 5, -14, 5],
      lettering ? 1.9 : 2.7,
    );
    path(
      c,
      red,
      [
        -7, -1, -3.6, -8.3, 1.5, -8.3, 6, -2, 2.4, -3.7, 0, -0.5, -2.7, -3.1,
        -4.8, -1.5,
      ],
    );
    dot(c, 9.6, -8.7, 3.25, red);
  }
  if (lettering) {
    c.fillStyle = red;
    c.font = 'bold 8.25px "Hiragino Sans", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(lettering, 0, 13.3, 22);
  }
  c.restore();
}

// A second visit leaves a small ink impression above the actual rider.
// No text or portrait, and nothing new to collect.
export function returnStamp(c: Pen, face: Face, progress: number) {
  if (progress <= 0 || progress >= 1) return;
  const press = clamp(progress / 0.18);
  const lift = smooth((progress - 0.76) / 0.24);
  const spring = Math.sin(press * Math.PI) * (1 - press);
  const size =
    (1 - 0.48 * (1 - press) ** 3 + 0.16 * spring) * (1 - 0.14 * lift);
  c.save();
  c.globalAlpha *= smooth(progress / 0.135) * (1 - lift);
  c.translate(0, -57.5 + 6 * (1 - press) ** 3 - 3 * spring - lift * 4);
  c.scale(size, size);
  c.rotate(-0.06 * (1 - press) + 0.08 * lift);
  c.shadowBlur = 4;
  c.shadowColor = "#21193466";
  c.shadowOffsetY = 1.6;
  dot(c, 0, 0, 16.4, "#fff4dc");
  c.shadowColor = "#0000";
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  seal(c, finish(face, face.look) === "winter", 15, "", progress);
  // A little dry ink breaks up the edges of the impression.
  for (let j = 0; j < 43; j++) {
    const a = j * 2.39996,
      r = j % 2 ? 11.6 : (j * 37) % 10;
    dot(
      c,
      Math.sin(a) * r,
      Math.cos(a) * r,
      0.18 + (j % 4) * 0.075,
      "#fff4dc91",
    );
  }
  c.restore();
}

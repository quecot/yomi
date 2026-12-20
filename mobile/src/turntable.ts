import {
  box,
  dot,
  glow,
  oval,
  path,
  sparkle,
  surface,
  tau,
  type Pen,
} from "./ink";
import { calendarSeason, smooth, type Season } from "./daylight";
import { celebrations } from "./passengers/calendar";
import { diorama, drift, greeting, musicMark, recordPose } from "./diorama";
import {
  circuit,
  junction,
  loopLength,
  miniature,
  pitch,
  rail,
  toyMotion,
} from "./miniature";

const ink = "#1e1a34";
const paper = "#fff6e0";
const lime = "#d9fe75";

function spindle(c: Pen, angle: number) {
  c.save();
  c.scale(1, pitch);
  c.rotate(angle);
  dot(c, 0, 0, 55, "#0d0e16");
  dot(c, 0, 0, 53, "#b0cd4e");
  dot(c, 0, 0, 50.5, lime);
  dot(c, 0, 0, 42, "#bdd966");
  dot(c, 0, 0, 41, lime);
  c.save();
  c.translate(0, -22);
  c.rotate(-0.05);
  musicMark(c, ink);
  c.restore();
  box(c, -12, 23, 24, 1.9, 0.95, "#555e2d");
  box(c, -8, 28, 16, 1.9, 0.95, "#555e2d");
  c.restore();
  oval(c, 2, 1, 7, 3.1, "#41315159");
  box(c, -3.1, -7, 6.2, 9, 2.7, ink);
  box(c, -2.2, -7.5, 3.9, 7.4, 1.6, "#a899c0");
  oval(c, -0.1, -7.1, 2.45, 1.42, paper);
}

function platter(c: Pen) {
  const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, "#000000ea");
  shadow.addColorStop(0.77, "#000000a8");
  shadow.addColorStop(1, "#00000000");
  c.save();
  c.translate(0, 25);
  c.scale(184, 82);
  dot(c, 0, 0, 1, shadow);
  c.restore();

  const edge = c.createLinearGradient(-166, 0, 166, 0);
  for (const [i, color] of [
    [0, "#775ebd"],
    [0.08, "#c0acff"],
    [0.24, "#9679e4"],
    [0.54, "#7656c8"],
    [0.8, "#5c45a7"],
    [0.96, "#574081"],
    [1, "#8261bf"],
  ] as const)
    edge.addColorStop(i, color);
  const r = 164;
  const h = r * pitch;
  oval(c, 0, 16, r - 5, h - 1, "#322459");
  oval(c, 0, 13, r, h, edge);
  c.fillStyle = edge;
  c.fillRect(-r, 0, 2 * r, 13);
  oval(c, 0, 6, r, h, "#7051a6");
  oval(c, 0, 5, r, h, "#c6b4fa");
  oval(c, 0, 2, r, h, "#eae3ff");
  oval(c, 0, 0, r, h, "#181628");
  c.save();
  c.scale(1, pitch);
  const wax = c.createConicGradient(-0.4, 0, 0);
  for (const [i, color] of [
    [0, "#252236"],
    [0.07, "#4e4c66"],
    [0.12, "#2d2c44"],
    [0.2, "#151422"],
    [0.29, "#232338"],
    [0.37, "#484861"],
    [0.42, "#373350"],
    [0.49, "#161725"],
    [0.54, "#625d78"],
    [0.61, "#202033"],
    [0.72, "#111220"],
    [0.84, "#45405e"],
    [0.95, "#171827"],
    [1, "#252236"],
  ] as const)
    wax.addColorStop(i, color);
  dot(c, 0, 0, 161.8, wax);
  for (let i = 60; i < 161; i += 2.9) {
    c.beginPath();
    c.arc(0, 0, i, 0, tau);
    c.lineWidth = i > 156 ? 1.3 : 0.72;
    c.strokeStyle = "#090815ab";
    c.stroke();
  }
  for (const i of [57, 86, 111, 159.5]) {
    c.beginPath();
    c.arc(0, 0, i, 0, tau);
    c.strokeStyle = "#d6defb52";
    c.lineWidth = 0.9;
    c.stroke();
  }
  c.restore();
}

function rails(c: Pen, halfWidth: number) {
  // An integer number of ties and samples per circle keeps the front arc
  // exactly aligned on both visits, including the split in the points.
  const count = 90,
    stride = loopLength / count;
  const end = Math.ceil((halfWidth + 100) / stride);
  function line(offset: number, y: number, weight: number, color: string) {
    c.beginPath();
    for (let i = -end * 3; i <= (count + end) * 3; i++) {
      const p = rail((i * stride) / 3, offset);
      c.lineTo(p.x, p.z * pitch + y);
    }
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke();
  }
  c.save();
  c.lineCap = "round";
  line(0, 3.2, 14, "#101127");
  line(0, 2, 13, "#4b435f");
  for (let i = -end; i <= count + end; i++) {
    if (Math.abs(i * stride) <= junction) continue;
    const a = rail(i * stride, -14),
      b = rail(i * stride, 14);
    const width = Math.hypot(b.z - a.z, (b.x - a.x) * pitch) / 28;
    path(
      c,
      "#27243f",
      [a.x, a.z * pitch + 3, b.x, b.z * pitch + 3],
      4.9 * width,
    );
    path(
      c,
      "#8f7690",
      [a.x, a.z * pitch + 1.6, b.x, b.z * pitch + 1.6],
      4.1 * width,
    );
  }
  for (const off of [-9.7, 9.7]) {
    line(off, 1.5, 2.7, "#24233e");
    line(off, 0.1, 1.9, "#aea5bd");
    line(off, -0.55, 0.7, "#fff4ea");
  }
  c.restore();
}

function signal(c: Pen, t: number) {
  c.save();
  c.translate(162.5, 10);
  oval(c, 2, 1, 12, 3.1, "#09091faa");
  box(c, -7, -5, 14, 6, 2.6, "#6c6685");
  box(c, -2.45, -32, 5, 29, 1.8, "#3b3456");
  for (const y of [-9, -16]) box(c, -2.45, y, 5, 3.6, 0.46, "#ffc444");
  box(c, -7, -47, 15, 27, 6.8, "#080a19", "#bbafda", 1.6);
  const green = t % circuit > 4.96;
  for (const [h, on, color] of [
    [-39, !green, "#ff645c"],
    [-28, green, "#aef856"],
  ] as const) {
    dot(c, 0.5, h, 4.45, on ? color : "#2f2c47");
    if (on) {
      glow(c, 0.5, h, 10, color + "65");
      dot(c, -0.5, h - 1.2, 1.45, "#fff7c5");
    }
  }
  c.restore();
}

function ambience(c: Pen, t: number) {
  for (const [x, y, size, shift] of [
    [-133, -83, 5, 2],
    [64, -116, 4.2, 1.4],
    [140, -51, 3.8, 0],
    [-23, -121, 3.4, 3],
  ]) {
    sparkle(
      c,
      x,
      y,
      size * (0.74 + 0.26 * Math.cos(shift + (t * tau * 7) / circuit)),
      "#ffe694",
    );
  }
}

// Only the fixed lighting, platter and track belong on the cached sheet.
export function turntableScene(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  sleeve: number,
  density: number,
) {
  const scale = Math.min(sleeve / 350, height / 260);
  const w = width / scale;
  const h = height / scale;
  const ratio =
    scale *
    Math.min(2.5, density || 1, Math.sqrt(1_500_000 / (width * height)));
  const { pen: c } = surface(w, h, ratio, canvas);
  const { sheet, pen: bg } = surface(w, h, ratio);
  bg.translate(w / 2, h / 2 + 15);
  platter(bg);
  rails(bg, w / 2);
  return {
    draw(
      time: number,
      season: Season = calendarSeason(new Date()),
      active = celebrations(new Date()),
    ) {
      c.clearRect(0, 0, w, h);
      c.save();
      // Let the platter settle as the train approaches, only on first entry.
      if (time < 0.72) {
        const u = smooth(time / 0.55);
        c.translate(
          0,
          13 * (1 - u) - 1.8 * Math.sin(Math.PI * smooth(time / 0.72)),
        );
        c.globalAlpha = 0.18 + 0.82 * smooth(time / 0.3);
      }
      c.drawImage(sheet, 0, 0, w, h);
      c.translate(w / 2, h / 2 + 15);
      const pose = recordPose(time);
      spindle(c, pose.angle);
      ambience(c, time);
      const train = toyMotion(time, w / 2, active);
      const behind = rail(train.at).z < 0;
      if (behind) miniature(c, train, w / 2);
      diorama(c, pose, season, time);
      drift(c, time, season);
      signal(c, time);
      if (!behind) miniature(c, train, w / 2);
      c.restore();
    },
    dispose() {
      sheet.width = sheet.height = canvas.width = canvas.height = 1;
    },
  };
}

// Share the existing player frame loop. Release the two canvases when a track
// starts, and never fast-forward through the arrival after the app is hidden.
export function turntableView(canvas: HTMLCanvasElement) {
  const sleeve = canvas.parentElement!;
  let scene: ReturnType<typeof turntableScene> | undefined;
  let dirty = true,
    failed = false,
    parked = false;
  let last = 0,
    elapsed = 0;
  let season: Season | undefined;
  let checkSeason = 0;
  let active = celebrations(new Date());
  const invalidate = () => {
    dirty = true;
  };
  window.addEventListener("resize", invalidate);
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(invalidate).observe(sleeve);

  function dispose() {
    if (!canvas.hidden) canvas.hidden = true;
    scene?.dispose();
    scene = undefined;
    last = elapsed = checkSeason = 0;
    dirty = true;
  }
  return {
    dispose,
    draw(now: number, still: boolean) {
      if (failed || (!dirty && !scene)) return;
      if (!season || now >= checkSeason) {
        const date = new Date();
        const local = calendarSeason(date);
        const next = celebrations(date);
        if (
          season !== local ||
          next.size !== active.size ||
          [...next].some((id) => !active.has(id))
        )
          parked = false;
        season = local;
        active = next;
        checkSeason =
          now + 60_000 - date.getSeconds() * 1000 - date.getMilliseconds();
      }
      if (!dirty && still && parked) return;
      try {
        if (dirty) {
          const { clientWidth, clientHeight } = sleeve;
          scene?.dispose();
          scene = undefined;
          dirty = false;
          if (!clientWidth || !clientHeight) return;
          scene = turntableScene(
            canvas,
            window.innerWidth,
            clientHeight,
            clientWidth,
            window.devicePixelRatio,
          );
        }
        if (last && !parked && now - last < 220) elapsed += (now - last) / 1000;
        last = now;
        parked = still;
        scene!.draw(still ? greeting : elapsed, season, active);
        if (canvas.hidden) canvas.hidden = false;
      } catch {
        failed = true;
        dispose();
      }
    },
  };
}

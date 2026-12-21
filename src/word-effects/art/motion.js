const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (x, radius) => 1 - smooth(0, radius, Math.abs(x));

function stroke(ctx, color, width) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function note(ctx, double, color) {
  const head = (x, y) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 0.11, 0.074, -0.42, 0, 2 * Math.PI);
    ctx.fill();
  };
  ctx.fillStyle = color;
  head(-0.08, 0);
  ctx.beginPath();
  ctx.moveTo(0, -0.025);
  ctx.lineTo(0, -0.35);
  if (double) {
    ctx.lineTo(0.27, -0.393);
    ctx.lineTo(0.27, -0.078);
    stroke(ctx, color, 0.042);
    ctx.fillRect(0, -0.35, 0.27, 0.033);
    head(0.19, -0.05);
  } else {
    ctx.bezierCurveTo(0.036, -0.254, 0.202, -0.275, 0.155, -0.105);
    stroke(ctx, color, 0.045);
    ctx.quadraticCurveTo(0.123, -0.214, 0, -0.215);
    ctx.fill();
  }
}

function shoe(ctx, x, side, lift, tap, color) {
  ctx.save();
  ctx.translate(x, 0.92);
  ctx.scale(side * 1.29, 1.22);
  ctx.beginPath();
  ctx.ellipse(0.04, 0.135, 0.23 - 0.09 * lift, 0.029, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,189,160,.22)";
  ctx.fill();
  if (tap > 0) {
    ctx.save();
    ctx.globalAlpha *= tap;
    ctx.beginPath();
    ctx.moveTo(0.31, 0.056);
    ctx.lineTo(0.408, -0.034);
    ctx.moveTo(0.34, 0.123);
    ctx.lineTo(0.47, 0.12);
    stroke(ctx, "#ffe0a0", 0.04);
    ctx.restore();
  }
  ctx.translate(0.085 * lift, -0.185 * lift + 0.018 * tap);
  ctx.rotate(-0.44 * lift + 0.06 * tap);
  ctx.beginPath();
  ctx.moveTo(-0.122, -0.139);
  ctx.lineTo(-0.106, -0.032);
  stroke(ctx, "#fff0ce", 0.105);
  ctx.beginPath();
  ctx.moveTo(-0.17, -0.145);
  ctx.lineTo(-0.077, -0.152);
  stroke(ctx, color, 0.049);
  ctx.beginPath();
  ctx.moveTo(-0.168, -0.078);
  ctx.quadraticCurveTo(-0.079, -0.031, 0.037, -0.092);
  ctx.bezierCurveTo(0.195, -0.17, 0.31, -0.02, 0.238, 0.062);
  ctx.quadraticCurveTo(0.155, 0.131, -0.166, 0.081);
  ctx.quadraticCurveTo(-0.205, 0.021, -0.168, -0.078);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-0.148, 0.081);
  ctx.quadraticCurveTo(0.145, 0.138, 0.234, 0.046);
  stroke(ctx, "#fff3d4", 0.052);
  ctx.beginPath();
  ctx.moveTo(0.01, -0.062);
  ctx.lineTo(0.044, -0.008);
  ctx.moveTo(0.073, -0.088);
  ctx.lineTo(0.11, -0.034);
  stroke(ctx, "#8f4156", 0.032);
  ctx.restore();
}

const dance = {
  id: "dance",
  color: "#ff8ca1",
  duration: 2380,
  words: {
    es: [
      "baile",
      "bailar",
      "baila",
      "bailo",
      "bailas",
      "bailamos",
      "bailando",
      "bailarás",
      "danza",
      "danzar",
      "danzando",
    ],
    ca: [
      "ball",
      "ballar",
      "balla",
      "ballo",
      "balles",
      "ballem",
      "ballant",
      "dansa",
      "dansar",
      "dansant",
    ],
    en: ["dance", "dancing", "dances", "danced", "twirl", "waltz"],
    ja: [
      "踊り",
      "おどり",
      "踊る",
      "おどる",
      "踊ろう",
      "おどろう",
      "踊って",
      "おどって",
      "踊りたい",
      "おどりたい",
      "ダンス",
    ],
  },
  draw({ ctx, t, w, em, ruby, count, ink, glyph, accent }) {
    if (t <= 0 || t >= 1) return;
    const visible = smooth(0, 0.105, t) * (1 - smooth(0.884, 1, t));
    const sway = Math.sin(((t - 0.11) * Math.PI) / 0.17);
    ink({ x: 0.038 * em * sway * visible, rotate: 0.023 * sway * visible });
    function step(group, offset) {
      let lift = 0,
        lean = 0,
        press = 0;
      for (let beat = 0; beat < 5; beat++) {
        const sign = beat % 2 ? -1 : 1;
        const peak =
          beat === 4
            ? 0.856 + 0.01 * group
            : 0.141 + 0.166 * beat + 0.08 * group + sign * offset;
        const d = t - peak;
        const rise = pulse(d, beat === 4 ? 0.079 : 0.071);
        lift += rise * (beat === 2 || beat === 4 ? 1 : 0.82);
        lean += sign * rise;
        press += pulse(d - 0.069, 0.036) + 0.66 * pulse(d + 0.066, 0.025);
      }
      return { lift, lean, press };
    }
    for (let i = 0; i < count; i++) {
      const { lift, lean, press } = step(
        i % 2,
        0.018 * (i / Math.max(1, count - 1) - 0.5),
      );
      const side = i % 2 ? 1 : -1;
      glyph(i, {
        x: em * side * 0.031 * lean,
        y: em * (0.036 * press - 0.165 * lift),
        rotate: side * lean * (ruby ? 0.065 : 0.136),
        scaleX: 1 + 0.052 * press - 0.02 * lift,
        scaleY: 1 - 0.074 * press + 0.053 * lift,
        color: `rgb(${Math.round(219 + 36 * lift)}, ${Math.round(255 - 50 * lift)}, ${Math.round(119 + 51 * lift)})`,
      });
    }
    ctx.save();
    ctx.scale(em, em);
    ctx.globalAlpha *= visible;
    ctx.lineCap = ctx.lineJoin = "round";
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const { lift, press } = step(i, 0);
      const color = i ? "#ffcb70" : accent;
      const extent = w / (2 * em);
      shoe(
        ctx,
        side * Math.max(0.306, Math.min(0.67, extent * 0.46)),
        side,
        lift,
        press,
        color,
      );
      ctx.save();
      ctx.translate(
        side * (extent + 0.043 * sway),
        (ruby ? -1.16 : -0.72) - 0.09 * lift,
      );
      ctx.rotate(side * (0.23 - 0.15 * sway));
      const size = (0.75 + 0.22 * lift) * (0.56 + 0.44 * visible);
      ctx.scale(size, size);
      note(ctx, !i, color);
      ctx.restore();
    }
    ctx.restore();
  },
};

function flightPath(a, ruby) {
  const top = ruby ? -1.29 : -0.925;
  const right = a + 0.382;
  const knots = [
    [0, -a + 0.025, 0.77],
    [0.232, -0.08, 1.247, -a + 0.21, 1.08, -0.29, 1.28],
    [0.301, 0.122, 0.875, 0.16, 1.209, 0.228, 0.987],
    [0.366, -0.289, 1.004, 0.012, 0.759, -0.26, 0.81],
    [0.49, 0.69 * a + 0.117, 0.913, -0.336, 1.34, 0.39 * a, 1.24],
    [0.635, right, -0.05, a + 0.28, 0.64, right, 0.401],
    [0.775, 0.59 * a, top, right, top + 0.36, a + 0.208, top],
    [1, -a - 0.17, top + 0.17, 0.087 * a, top, -0.69 * a, top - 0.173],
  ];
  return (time) => {
    const u = Math.min(1, Math.max(0, time));
    const index = knots.findIndex((p, i) => i && u <= p[0]);
    const [t0, x0, y0] = knots[index - 1];
    const [t1, x3, y3, x1, y1, x2, y2] = knots[index];
    const s = (u - t0) / (t1 - t0);
    const v = 1 - s;
    const value = (p, q, r, end) =>
      p * v ** 3 + 3 * q * v * v * s + 3 * r * v * s * s + end * s ** 3;
    return [value(x0, x1, x2, x3), value(y0, y1, y2, y3)];
  };
}

function plane(ctx, open, bank, accent) {
  const panel = (fill, ...points) => {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const tip = 0.41,
    fold = -0.205 + 0.07 * open;
  const upper = (0.048 + 0.215 * open) * (1 - 0.29 * bank);
  const lower = (0.076 + 0.218 * open) * (1 + 0.21 * bank);
  panel("#82ceff", tip, 0, -0.372, -upper, fold, -0.012);
  panel("#488abb", tip, 0, fold, -0.012, -0.235, lower * 0.761);
  panel(accent, tip, 0, -0.235, lower * 0.761, -0.055, 0.073);
  panel("#f7fffb", tip, 0, -0.328, lower, -0.079, 0.042);
  panel("#ccefff", tip, 0, -0.079, 0.042, -0.328, lower, -0.014, 0.095);
  panel("#ffffff", tip, 0, -0.373, -upper, -0.295, -0.129 * open);
}

const flight = {
  id: "flight",
  color: "#8cdcff",
  duration: 2540,
  words: {
    es: [
      "volar",
      "vuelo",
      "vuelos",
      "vuela",
      "vuelas",
      "volamos",
      "volando",
      "volé",
      "volarás",
    ],
    ca: [
      "volar",
      "un vol",
      "en ple vol",
      "alçar el vol",
      "aixecar el vol",
      "volem alt",
      "vola",
      "volava",
      "volant alt",
      "surto volant",
      "volaré",
      "volaràs",
    ],
    en: [
      "fly",
      "flying",
      "flight",
      "flights",
      "flew",
      "flown",
      "glide",
      "soar",
      "soaring",
    ],
    ja: [
      "飛ぶ",
      "とぶ",
      "飛んで",
      "とんで",
      "飛ぼう",
      "とぼう",
      "飛び立つ",
      "とびたつ",
      "飛びたい",
      "とびたい",
      "飛んだ",
      "とんだ",
    ],
  },
  draw({ ctx, t, w, em, ruby, room, ink, accent }) {
    if (t <= 0 || t >= 1) return;
    const visible = smooth(0, 0.088, t) * (1 - smooth(0.874, 1, t));
    const open = smooth(0.036, 0.188, t);
    const a = w / (2 * em);
    const direction =
      room && room.right < 0.8 * em && room.left > room.right ? -1 : 1;
    const at = flightPath(a, ruby);
    const [x, y] = at(t);
    const [x0, y0] = at(t - 0.008);
    const [x1, y1] = at(t + 0.008);
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const climb = pulse(t - 0.588, 0.265);
    ink({
      y:
        em *
        (0.038 * pulse(t - 0.12, 0.105) -
          0.094 * climb +
          0.027 * pulse(t - 0.87, 0.09)),
      x: direction * em * 0.045 * visible * Math.sin(2 * Math.PI * t),
      rotate: direction * (-0.039 * climb + 0.024 * pulse(t - 0.78, 0.152)),
      scale: 1 + 0.024 * climb,
    });
    ctx.save();
    ctx.scale(direction * em, em);
    ctx.lineCap = "round";
    ctx.globalAlpha *= visible;
    ctx.save();
    ctx.setLineDash([0.083, 0.075]);
    let px = x,
      py = y,
      length = 0;
    const opacity = ctx.globalAlpha;
    for (let part = 0; part < 9; part++) {
      ctx.globalAlpha = opacity * 0.83 * (1 - smooth(3, 9, part));
      ctx.lineDashOffset = length;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let sample = 1; sample <= 10; sample++) {
        const u = t - (10 * part + sample) * 0.005;
        if (u < 0) break;
        const [tx, ty] = at(u);
        length += Math.hypot(tx - px, ty - py);
        ctx.lineTo(tx, ty);
        px = tx;
        py = ty;
      }
      stroke(ctx, accent, 0.036);
      if (t < (part + 1) * 0.05) break;
    }
    ctx.restore();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const loop = pulse(t - 0.303, 0.119);
    const size =
      (0.54 + 0.46 * visible) *
      (1 - 0.39 * loop - 0.17 * pulse(t - 0.638, 0.102));
    ctx.scale(size, size);
    plane(ctx, open, Math.sin(Math.PI * (t * 4 - 0.29)), accent);
    ctx.restore();
  },
};

export default [dance, flight];

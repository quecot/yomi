const collection = [];
export default collection;

const TAU = 2 * Math.PI;
const ease = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const swell = (x, radius) => 1 - ease(0, radius, Math.abs(x));
const windowAt = (x, start, finish, fade) =>
  ease(start, start + fade, x) * (1 - ease(finish - fade, finish, x));
const position = (i, count) => (count > 1 ? i / (count - 1) : 0.5);
const cream = "#fff1ce";
const dark = "#272039";

function instrument(id, color, duration, words, perform) {
  collection.push({
    id,
    color,
    duration,
    words,
    draw(input) {
      const { ctx, t, em, w } = input;
      if (t <= 0 || t >= 1) return;
      const show = windowAt(t, 0, 1, 0.116);
      ctx.save();
      ctx.scale(em, em);
      ctx.globalAlpha *= show;
      ctx.lineCap = ctx.lineJoin = "round";
      perform({ ...input, show, a: w / (2 * em) }, pen(ctx));
      ctx.restore();
    },
  });
}

function pen(ctx) {
  function trace(segments) {
    ctx.beginPath();
    ctx.moveTo(...segments[0]);
    for (let i = 1; i < segments.length; i++) {
      const s = segments[i];
      if (s.length === 2) ctx.lineTo(...s);
      else if (s.length === 4) ctx.quadraticCurveTo(...s);
      else ctx.bezierCurveTo(...s);
    }
  }
  function stroke(color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function paint(color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  function fill(color, ...segments) {
    trace(segments);
    ctx.closePath();
    paint(color);
  }
  function line(color, width, ...segments) {
    trace(segments);
    stroke(color, width);
  }
  function oval(color, x, y, rx, ry = rx, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, TAU);
    paint(color);
  }
  function arc(color, width, x, y, r, from, to) {
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
    stroke(color, width);
  }
  function box(color, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    fill(
      color,
      [x + r, y],
      [x + w - r, y],
      [x + w, y, x + w, y + r],
      [x + w, y + h - r],
      [x + w, y + h, x + w - r, y + h],
      [x + r, y + h],
      [x, y + h, x, y + h - r],
      [x, y + r],
      [x, y, x + r, y],
    );
  }
  function at(x, y, angle, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  function fade(alpha, draw) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    draw();
    ctx.restore();
  }
  return { fill, line, oval, arc, box, at, fade };
}

instrument(
  "music",
  "#c2a2ff",
  2490,
  {
    es: ["música", "melodía", "melodías", "ritmo", "compás"],
    ca: ["música", "melodia", "melodies", "ritme", "compàs"],
    en: ["music", "melody", "melodies", "rhythm", "tune", "tunes"],
    ja: [
      "音楽",
      "おんがく",
      "旋律",
      "メロディー",
      "メロディ",
      "リズム",
      "せんりつ",
    ],
  },
  (
    { t, a, em, show, glyph, count, ink, accent },
    { at, arc, oval, line, box, fade },
  ) => {
    const play = windowAt(t, 0.075, 0.954, 0.113);
    const turn = TAU * (1.29 * t - 0.027 * Math.sin(TAU * t));
    const pulse = Math.cos(turn * 4);
    ink({ rotate: 0.024 * play * pulse, y: -em * 0.034 * play });
    for (let i = 0; i < count; i++) {
      const phase = 2 * turn - TAU * position(i, count) * 0.82;
      glyph(i, {
        y: em * 0.076 * Math.sin(phase) * play,
        rotate: 0.053 * Math.cos(phase) * play,
      });
    }
    const size = Math.min(1, (a + 0.54) / 1.29) * (0.79 + 0.21 * show);
    at(0, 1.035, 0, size, () => {
      const extent = Math.min(1.78, a / size + 0.33);
      const staff = (x) => -0.084 * Math.sin(4.3 * x - turn * 2) - 0.05 * x;
      fade(0.75 * play, () => {
        for (let row = -2; row <= 2; row++) {
          const points = [];
          for (let step = 0; step <= 25; step++) {
            const x = -0.33 + ((extent + 0.33) * step) / 25;
            points.push([x, staff(x) + row * 0.086]);
          }
          line("#a897dc", 0.025, ...points);
        }
      });
      for (let i = 0; i < 3; i++) {
        const cycle = (t * 1.27 + i / 3) % 1;
        const x = -0.12 + (extent + 0.19) * cycle;
        const color = [cream, "#ffa7bf", "#81eddd"][i];
        fade(play * windowAt(cycle, 0.04, 1, 0.147), () => {
          at(x, staff(x) + [0.086, 0, -0.086][i], -0.047, 1, () => {
            oval(color, 0, 0, 0.124, 0.088, -0.39);
            line(
              color,
              0.052,
              [0.089, -0.023],
              [0.089, -0.319],
              [0.213, -0.295, 0.197, -0.178],
            );
          });
        });
      }
      at(-0.438, 0, 0, 1 + 0.022 * pulse * play, () => {
        oval(accent, 0, 0, 0.476);
        oval("#30284a", 0, 0, 0.448);
        at(0, 0, turn, 1, () => {
          for (let i = 0; i < 4; i++) {
            const radius = 0.253 + 0.049 * i;
            arc("#574977", 0.018, 0, 0, radius, 0, TAU);
            arc("#d1c3ff", 0.022, 0, 0, radius, 0.37, 0.98 - i * 0.043);
            arc("#a196ea", 0.023, 0, 0, radius, 3.54, 3.9 + i * 0.071);
          }
          oval("#ffa4a2", 0, 0, 0.205);
          arc(cream, 0.045, 0, 0, 0.143, 2.97, 4.75);
          oval(dark, 0, 0, 0.048);
        });
        at(-0.54, -0.236, 0.59 * (1 - play) - 0.226 * play * t, 1, () => {
          line(dark, 0.111, [0, 0], [0.064, 0.394], [0.212, 0.452]);
          line("#cde8ff", 0.055, [0, 0], [0.064, 0.394], [0.212, 0.452]);
          oval("#979ac7", 0, 0, 0.099);
          oval(cream, 0, 0, 0.046);
          at(0.207, 0.452, 0.32, 1, () =>
            box("#8bf2ce", -0.06, -0.049, 0.15, 0.098, 0.023),
          );
        });
      });
    });
  },
);

instrument(
  "guitar",
  "#ffbe69",
  2320,
  {
    es: ["guitarra", "guitarras", "guitarrista", "rasgueo", "rasgueando"],
    ca: ["guitarra", "guitarres", "guitarrista", "rasgueig"],
    en: ["guitar", "guitars", "guitarist", "strum", "strumming", "strummed"],
    ja: [
      "ギター",
      "アコギ",
      "ギタリスト",
      "エレキギター",
      "アコースティックギター",
    ],
  },
  (
    { t, a, em, show, ink, glyph, count, accent },
    { at, fill, oval, line, arc, box, fade },
  ) => {
    const beats = [0.145, 0.302, 0.472, 0.698, 0.812];
    const strum = (time) =>
      beats.reduce((sum, beat, i) => {
        const d = time - beat;
        return (
          sum +
          (i % 2 ? -0.77 : 1) *
            (d < 0 ? 0 : Math.sin(58 * d) * Math.exp(-22 * d))
        );
      }, 0);
    const ring = strum(t);
    ink({ rotate: -0.054 * ring * show, x: 0.042 * em * ring * show });
    for (let i = 0; i < count; i++) {
      const ripple = strum(t - 0.067 * position(i, count)) * show;
      glyph(i, {
        y: -0.14 * em * ripple,
        rotate: 0.106 * ripple,
        scaleY: 1 + 0.077 * ripple,
      });
    }
    const size = Math.min(1, (a + 0.49) / 1.25) * (0.724 + 0.24 * show);
    at(0, 0.951 + 0.078 * (1 - show), -0.157 - 0.058 * ring, size, () => {
      const body = [
        [-0.24, 0],
        [-0.24, -0.268, -0.46, -0.334, -0.576, -0.272],
        [-0.765, -0.172, -0.738, -0.4, -1.002, -0.384],
        [-1.425, -0.359, -1.41, 0.351, -0.99, 0.378],
        [-0.756, 0.402, -0.76, 0.177, -0.58, 0.256],
        [-0.369, 0.35, -0.24, 0.19, -0.24, 0],
      ];
      at(0, 0.059, 0, 1, () => fill("#a84b37", ...body));
      fill(accent, ...body);
      line(
        "#ffe0a2",
        0.037,
        [-1.201, -0.178],
        [-1.123, -0.37, -0.946, -0.358, -0.838, -0.293],
      );
      oval("#aa4b28", -0.69, 0, 0.19);
      oval("#ffe1a4", -0.69, 0, 0.159);
      oval("#3d2230", -0.69, 0, 0.133);
      box("#7a3430", -1.031, -0.152, 0.09, 0.304, 0.03);
      box("#642f31", -0.507, -0.088, 1.369, 0.176, 0.029);
      for (let j = 0; j < 7; j++) {
        const x = -0.403 + j * 0.125 + j * j * 0.008;
        line("#d39973", 0.026, [x, -0.08], [x, 0.08]);
      }
      box("#ee9959", 0.817, -0.126, 0.415, 0.252, 0.082);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          oval(cream, 0.896 + 0.127 * i, side * 0.147, 0.038, 0.05);
      }
      for (let i = -1; i <= 1; i++) {
        const y = 0.048 * i;
        const bend = 0.089 * strum(t + i * 0.009);
        line(
          "#fff2c7",
          0.021,
          [-0.987, y],
          [-0.629, y + bend, -0.304, y],
          [0.852, y],
        );
      }
      for (const [i, beat] of beats.entries()) {
        const d = t - beat,
          side = i % 2 ? -1 : 1;
        fade(swell(d, 0.118), () => {
          const y = side * (0.806 * ease(-0.068, 0.068, d) - 0.403);
          at(-0.657 + 0.245 * y, y, -0.309 - 1.8 * y, 1.13, () => {
            const pick = [
              [-0.121, -0.086],
              [-0.054, -0.175, 0.167, -0.144, 0.14, -0.057],
              [0.1, 0.096, 0.009, 0.174, -0.046, 0.126],
              [-0.151, 0.009, -0.121, -0.086],
            ];
            line("#8b294c", 0.047, ...pick);
            fill("#ff619b", ...pick);
            line(
              "#ffe4db",
              0.032,
              [-0.073, -0.064],
              [-0.025, -0.092, 0.044, -0.076],
            );
          });
          if (d > 0) {
            const angle = side > 0 ? 1.58 : 4.72;
            fade(ease(0, 0.021, d), () => {
              arc(
                cream,
                0.055,
                -0.639,
                0,
                0.325 + d,
                angle - 0.531,
                angle + 0.531,
              );
              arc(
                "#ffadda",
                0.042,
                -0.639,
                0,
                0.422 + d,
                angle - 0.315,
                angle + 0.315,
              );
            });
          }
        });
      }
    });
  },
);

instrument(
  "piano",
  "#7fefd2",
  2470,
  {
    es: ["piano", "teclas del piano", "teclas de piano", "pianista", "pianos"],
    ca: ["piano", "tecles del piano", "tecles de piano", "pianista", "pianos"],
    en: ["piano", "pianist", "pianos", "piano keys", "tickle the ivories"],
    ja: ["ピアノ", "鍵盤", "けんばん", "ピアニスト"],
  },
  ({ a, t, show, em, count, ink, glyph, accent }, { at, box, line, fade }) => {
    const notes = [
      [0.088, 0],
      [0.177, 2],
      [0.267, 4],
      [0.346, 6],
      [0.445, 3],
      [0.451, 5],
      [0.457, 7],
      [0.609, 4],
      [0.708, 2],
      [0.808, 0],
    ];
    const strength = (beat, time) => {
      const dt = time - beat;
      return ease(-0.018, 0.023, dt) * (1 - ease(0.043, 0.127, dt));
    };
    const chord = strength(0.453, t);
    ink({ y: -0.035 * em * chord, scaleX: 1 + 0.042 * chord });
    for (let i = 0; i < count; i++) {
      let lift = 0,
        press = 0;
      for (const [beat, key] of notes) {
        const distance = Math.abs(position(i, count) - key / 7);
        const weight = count === 1 ? 0.73 : swell(distance, 0.255);
        lift = Math.max(lift, strength(beat + 0.014, t) * weight);
        press = Math.max(press, swell(t - beat + 0.02, 0.029) * weight);
      }
      glyph(i, {
        y: em * (0.026 * press - 0.117 * lift),
        scaleY: 1 + 0.075 * lift - 0.051 * press,
      });
    }
    const size = Math.min(1, (a + 0.49) / 1.311) * (0.855 + 0.145 * show);
    at(0, 0.995 + 0.172 * (1 - show), 0, size, () => {
      box("#35736f", -1.29, -0.391, 2.58, 0.785, 0.098);
      box("#203138", -1.29, -0.424, 2.58, 0.747, 0.093);
      box("#f08b75", -1.215, -0.331, 2.43, 0.065, 0.023);
      for (let key = 0; key < 8; key++) {
        let down = 0;
        for (const [beat, number] of notes) {
          if (number === key) down = Math.max(strength(beat, t), down);
        }
        const x = (key - 4) * 0.3 + 0.012;
        const y = -0.265 + 0.048 * down;
        const height = 0.492 + 0.075 * down;
        box("#a6b8b8", x, y, 0.276, height + 0.071 - 0.036 * down, 0.045);
        box("#fff8e6", x, y, 0.276, height, 0.043);
        fade(down, () => {
          box(key === 5 ? "#ffcd79" : accent, x, y, 0.276, height, 0.043);
          line(
            "#ffffff",
            0.039,
            [x + 0.07, 0.18 + 0.097 * down],
            [x + 0.2, 0.18 + 0.097 * down],
          );
        });
      }
      for (const boundary of [1, 2, 4, 5, 6]) {
        const x = (boundary - 4) * 0.3;
        box("#171624", x - 0.087, -0.282, 0.174, 0.367, 0.039);
        box("#393751", x - 0.07, -0.279, 0.14, 0.298, 0.022);
        line("#706c89", 0.021, [x - 0.035, -0.231], [x - 0.035, -0.053]);
      }
      line("#90dbc7", 0.027, [-1.185, -0.39], [1.185, -0.39]);
    });
  },
);

instrument(
  "drum",
  "#ff816c",
  2130,
  {
    es: [
      "tambor",
      "tambores",
      "bombo",
      "tocar la batería",
      "toca la batería",
      "ritmo de batería",
    ],
    ca: [
      "tambor",
      "tambors",
      "bombo",
      "tocar la bateria",
      "toca la bateria",
      "ritme de bateria",
    ],
    en: ["drum", "drums", "drumbeat", "drumbeats", "drummer", "drumming"],
    ja: ["太鼓", "たいこ", "ドラム", "ドラムセット", "ドラマー"],
  },
  (
    { t, a, show, em, ink, glyph, count, accent },
    { at, oval, line, arc, box, fade },
  ) => {
    const rhythm = [
      [0.11, -1],
      [0.211, 1],
      [0.321, -1],
      [0.382, 1],
      [0.476, 0],
      [0.602, 1],
      [0.679, -1],
      [0.75, 1],
      [0.833, 0],
    ];
    function drumBeat(side) {
      let snap = 0,
        shake = 0,
        hit = 0;
      for (const [beat, hand] of rhythm) {
        if (hand && hand !== side) continue;
        const d = t - beat;
        snap += swell(d, 0.053) - 0.25 * swell(d + 0.042, 0.033);
        if (d >= 0) shake += Math.sin(109 * d) * Math.exp(-21 * d);
        hit += swell(d - 0.017, 0.052);
      }
      return { snap, shake, hit };
    }
    const left = drumBeat(-1),
      right = drumBeat(1),
      kick = drumBeat(0);
    ink({
      y: em * (0.049 * kick.snap - 0.082 * kick.hit),
      rotate: (right.hit - left.hit) * 0.039,
      scaleX: 1 + 0.079 * kick.hit,
      scaleY: 1 - 0.098 * kick.snap + 0.059 * kick.shake,
    });
    for (let i = 0; i < count; i++) {
      const x = position(i, count);
      const hit = left.shake * (1 - x) + right.shake * x;
      glyph(i, { y: -0.077 * em * hit, rotate: (x - 0.5) * 0.081 * hit });
    }
    const size = Math.min(1, (a + 0.53) / 1.215) * (0.774 + 0.226 * show);
    at(0, 1.031, 0, size, () => {
      for (const side of [-1, 1]) {
        const { shake, snap, hit } = side === -1 ? left : right;
        const x = 0.839 * side;
        const y = side < 0 ? -0.362 : -0.31;
        line("#b6c4d5", 0.034, [x, y - 0.064], [x, 0.288]);
        line(
          "#94a8b8",
          0.035,
          [x - 0.157, 0.385],
          [x, 0.225],
          [x + 0.146, 0.388],
        );
        at(x, y, side * (0.137 + 0.32 * shake), 1, () => {
          oval("#be763a", 0, 0.033, 0.322, 0.053);
          oval("#ffce68", 0, 0, 0.328, 0.061);
          oval(cream, -0.027, -0.031, 0.124, 0.036);
          oval(dark, 0, -0.063, 0.035);
          if (side === 1) oval("#ebb25c", 0, 0.091, 0.293, 0.042);
        });
        at(side * 0.509, -0.032 + 0.068 * shake, side * -0.125, 1, () => {
          box("#bc4650", -0.261, -0.104, 0.522, 0.321, 0.082);
          box(accent, -0.234, -0.113, 0.41, 0.285, 0.066);
          oval("#f8dcc1", 0, -0.099, 0.265, 0.092);
          oval("#ffffff", 0, -0.11, 0.214, 0.056);
          for (const dx of [-0.161, 0.139])
            line(cream, 0.03, [dx, -0.023], [dx, 0.163]);
          line("#cadae3", 0.041, [-0.213, 0.171], [0, 0.238, 0.212, 0.171]);
        });
        const handX = side * 1.126,
          handY = -0.104;
        const angle = side * (0.52 - snap * 0.49);
        const tipX = handX - side * 0.607 * Math.cos(angle);
        const tipY = handY - side * 0.607 * Math.sin(angle);
        line("#8c4d37", 0.073, [handX, handY + 0.021], [tipX, tipY + 0.021]);
        line(cream, 0.048, [handX, handY], [tipX, tipY]);
        oval("#fff8e4", tipX, tipY, 0.05);
        fade(hit, () => {
          const cx = side * 0.493;
          line(cream, 0.036, [cx, -0.247], [cx - 0.035 * side, -0.351]);
          line(
            "#ffb865",
            0.034,
            [cx - 0.105 * side, -0.201],
            [cx - 0.186 * side, -0.28],
          );
        });
      }
      at(0, 0.097, 0, 1 + 0.091 * kick.hit, () => {
        oval("#ba4044", 0, 0, 0.385);
        oval(accent, 0, -0.027, 0.381);
        oval("#fff2d4", 0, -0.027, 0.312);
        oval("#27304b", 0, -0.027, 0.26);
        arc(
          "#626d8d",
          0.033,
          0,
          -0.027,
          0.191 + 0.016 * kick.shake,
          3.61,
          5.062,
        );
        oval("#0e1629", 0.096, 0.071, 0.071);
        for (let j = 0; j < 6; j++) {
          const angle = (TAU * j) / 6;
          oval(
            cream,
            0.344 * Math.cos(angle),
            -0.027 + 0.344 * Math.sin(angle),
            0.023,
          );
        }
      });
    });
  },
);

instrument(
  "violin",
  "#efa460",
  2570,
  {
    es: ["violín", "violines", "violinista", "violinistas"],
    ca: ["violí", "violins", "violinista", "violinistes"],
    en: ["violin", "violins", "violinist", "violinists", "fiddle"],
    ja: ["バイオリン", "ヴァイオリン", "バイオリニスト", "ヴァイオリニスト"],
  },
  (
    { t, em, a, ink, glyph, count, show, accent },
    { at, line, fill, oval, arc, box },
  ) => {
    const phrase = windowAt(t, 0.04, 0.985, 0.157);
    const phase = TAU * (1.725 * t + 0.044 * Math.sin(TAU * 3 * t));
    const draw = Math.sin(phase) * phrase;
    const vibrato = Math.cos(TAU * 12.3 * t) * phrase;
    ink({
      x: em * (0.047 * draw + 0.008 * vibrato),
      rotate: -0.036 * draw,
      scaleX: 1 + 0.023 * draw,
    });
    for (let i = 0; i < count; i++) {
      const u = position(i, count);
      const wave = Math.sin(phase + u * 2.39);
      glyph(i, {
        y: -0.079 * em * wave * phrase,
        rotate: 0.021 * vibrato * Math.sin(u * Math.PI),
      });
    }
    at(
      0.016,
      1.121,
      -0.174 + 0.023 * draw,
      Math.min(1, (a + 0.49) / 1.117) * (0.81 + 0.19 * show),
      () => {
        const plate = [
          [-0.995, 0],
          [-1.007, -0.254, -0.82, -0.452, -0.62, -0.312],
          [-0.568, -0.275, -0.544, -0.265, -0.523, -0.291],
          [-0.555, -0.182, -0.387, -0.137, -0.362, -0.249],
          [-0.32, -0.217, -0.286, -0.306, -0.166, -0.29],
          [0.138, -0.253, 0.104, 0.253, -0.166, 0.29],
          [-0.286, 0.306, -0.32, 0.217, -0.362, 0.249],
          [-0.387, 0.137, -0.555, 0.182, -0.523, 0.291],
          [-0.544, 0.265, -0.568, 0.275, -0.62, 0.312],
          [-0.82, 0.452, -1.007, 0.254, -0.995, 0],
        ];
        at(0, 0.041, 0, 1, () => fill("#873e2a", ...plate));
        fill(accent, ...plate);
        line(
          "#ffda93",
          0.031,
          [-0.956, -0.083],
          [-0.924, -0.259, -0.806, -0.372, -0.653, -0.285],
        );
        line(
          "#c26336",
          0.029,
          [-0.326, 0.209],
          [-0.217, 0.267, -0.073, 0.265, -0.023, 0.118],
        );
        oval("#552c29", -0.84, 0.157, 0.167, 0.121, -0.34);
        fill(
          "#49232a",
          [-1.025, -0.031],
          [-0.867, -0.045, -0.71, -0.097],
          [-0.645, 0, -0.71, 0.097],
          [-0.867, 0.045, -1.025, 0.031],
        );
        for (const sign of [-1, 1]) {
          const y = sign * 0.139;
          line(
            "#6c3129",
            0.035,
            [-0.648, y - sign * 0.02],
            [-0.683, y + sign * 0.063, -0.587, y + sign * 0.088, -0.52, y],
            [
              -0.47,
              y - sign * 0.061,
              -0.384,
              y - sign * 0.051,
              -0.41,
              y + sign * 0.029,
            ],
          );
          oval("#542a24", -0.648, y - sign * 0.02, 0.028);
          oval("#542a24", -0.41, y + sign * 0.029, 0.025);
        }
        box("#d17940", -0.149, -0.056, 1.037, 0.112, 0.041);
        fill(
          "#332337",
          [-0.299, -0.088],
          [0.763, -0.044],
          [0.763, 0.044],
          [-0.299, 0.088],
        );
        box(cream, -0.578, -0.099, 0.047, 0.198, 0.017);
        for (let i = -1; i <= 1; i++) {
          line(
            "#ffe1a3",
            0.013,
            [-0.724, 0.04 * i],
            [-0.514, 0.033 * i + 0.011 * vibrato],
            [0.773, 0.023 * i],
          );
        }
        for (let i = 0; i < 4; i++) {
          const x = 0.64 + i * 0.081,
            sign = i % 2 ? 1 : -1;
          line("#9a542c", 0.026, [x, 0], [x, 0.106 * sign]);
          oval("#ca8761", x, 0.104 * sign, 0.046, 0.034);
        }
        oval(accent, 0.966, -0.018, 0.115, 0.115);
        arc("#8d452b", 0.028, 0.971, -0.018, 0.059, 0.168, 5.02);
        oval("#8d452b", 0.974, -0.018, 0.018);
        const tilt = -0.862 + 0.028 * vibrato;
        const shift = -0.106 + 0.225 * draw;
        at(
          -0.483 + shift * Math.cos(tilt),
          shift * Math.sin(tilt),
          tilt,
          0.837,
          () => {
            line(
              "#602739",
              0.101,
              [-0.725, 0.024],
              [-0.665, -0.091, 0.321, -0.064, 0.755, -0.064],
            );
            line(
              "#f7ac65",
              0.056,
              [-0.725, 0.011],
              [-0.665, -0.109, 0.321, -0.082, 0.755, -0.082],
            );
            line("#fff2ca", 0.043, [-0.719, 0.024], [0.642, 0.024]);
            box("#593345", 0.503, -0.089, 0.167, 0.143, 0.024);
            box("#ffeece", 0.526, -0.088, 0.047, 0.143, 0.008);
            oval("#ffa85f", 0.619, -0.028, 0.021);
          },
        );
      },
    );
  },
);

instrument(
  "voice",
  "#ff9fc4",
  2450,
  {
    es: [
      "voz",
      "voces",
      "cantar",
      "canción",
      "canciones",
      "canta",
      "canto",
      "cantas",
      "cantamos",
      "cantando",
      "cantante",
      "cántame",
    ],
    ca: [
      "la veu",
      "una veu",
      "meva veu",
      "teva veu",
      "seva veu",
      "nostra veu",
      "les veus",
      "amb veu",
      "en veu alta",
      "cantar",
      "cançó",
      "cançons",
      "canta",
      "canto",
      "cantes",
      "cantem",
      "cantant",
      "canta’m",
    ],
    en: [
      "voice",
      "voices",
      "sing",
      "sings",
      "i sang",
      "you sang",
      "we sang",
      "sung",
      "song",
      "songs",
      "singing",
      "singer",
    ],
    ja: [
      "声",
      "こえ",
      "歌",
      "歌う",
      "うた",
      "うたう",
      "歌って",
      "うたって",
      "歌おう",
      "うたおう",
      "歌声",
      "うたごえ",
      "歌手",
      "かしゅ",
    ],
  },
  (
    { t, show, em, a, count, ink, glyph, accent },
    { at, oval, box, line, fill, arc, fade },
  ) => {
    const phrases = [
      [0.151, 0.105],
      [0.332, 0.139],
      [0.54, 0.205],
      [0.787, 0.136],
    ];
    const vowel = (u) =>
      Math.max(...phrases.map(([center, width]) => swell(u - center, width)));
    const breath = vowel(t);
    const tilt = 0.127 * Math.sin(TAU * 1.56 * t) * show;
    ink({
      scaleX: 1 + 0.048 * breath,
      scaleY: 1 + 0.069 * breath,
      y: -0.063 * em * breath,
      rotate: 0.16 * tilt,
    });
    for (let i = 0; i < count; i++) {
      const x = position(i, count) - 0.5;
      const peak = vowel(t - 0.137 * Math.abs(x)) * (1 - 2 * x * x);
      glyph(i, { y: -0.059 * peak * em, rotate: x * 0.122 * peak });
    }
    const size = Math.min(1, (a + 0.5) / 1.22) * (0.7 + 0.3 * show);
    at(0, 0.995, tilt, size, () => {
      for (const side of [-1, 1]) {
        for (let n = 0; n < 3; n++) {
          const amplitude = vowel(t - 0.047 * n);
          const radius = 0.51 + n * 0.19 + 0.09 * amplitude;
          const angle = side > 0 ? 0 : Math.PI;
          const wide = 0.194 + 0.143 * amplitude;
          fade(0.24 + 0.76 * amplitude, () => {
            arc(
              n === 1 ? "#ffd695" : accent,
              0.045 + 0.019 * amplitude,
              0,
              -0.058,
              radius,
              angle - wide,
              angle + wide,
            );
          });
        }
      }
      line("#ba758b", 0.068, [0, 0.262], [0, 0.444]);
      box("#ffc5b7", -0.219, 0.398, 0.438, 0.086, 0.043);
      line(
        "#a56581",
        0.089,
        [-0.325, -0.015],
        [-0.325, 0.359, 0.325, 0.359, 0.325, -0.015],
      );
      line(
        "#ffddbe",
        0.041,
        [-0.327, -0.028],
        [-0.327, 0.333, 0.327, 0.333, 0.327, -0.028],
      );
      at(0, -0.081, -0.46 * tilt, 1 + 0.051 * breath, () => {
        box(accent, -0.259, -0.34, 0.518, 0.662, 0.204);
        box("#ffe5c8", -0.238, -0.334, 0.409, 0.579, 0.185);
        box("#664361", -0.2, -0.265, 0.394, 0.425, 0.118);
        for (let row = 0; row < 3; row++) {
          const y = -0.17 + 0.114 * row;
          line("#ffd4c0", 0.044, [-0.208, y], [0.212, y]);
        }
        fill(
          accent,
          [-0.054, -0.3],
          [0.046, -0.3],
          [0.08, 0.171],
          [-0.072, 0.171],
        );
        line(cream, 0.026, [-0.016, -0.238], [-0.016, 0.054]);
        oval("#663855", 0, 0.23, 0.052);
        oval("#99ffe3", 0, 0.23, 0.031 * (0.66 + 0.34 * breath));
      });
      for (const side of [-1, 1]) {
        oval(accent, side * 0.31, -0.014, 0.069);
        oval(cream, side * 0.31, -0.014, 0.03);
      }
    });
  },
);

instrument(
  "whistle",
  "#71e4da",
  2080,
  {
    es: ["silbido", "silbar", "silba", "silbas", "silbando", "silbidos"],
    ca: ["xiulet", "xiular", "xiula", "xiules", "xiulant", "xiulets"],
    en: ["whistle", "whistles", "whistling", "whistled"],
    ja: [
      "口笛",
      "くちぶえ",
      "口笛を吹く",
      "ホイッスル",
      "くちぶえをふく",
      "口笛を吹いて",
      "くちぶえをふいて",
    ],
  },
  (
    { t, a, em, show, count, ink, glyph, accent },
    { at, line, fill, arc, box, oval, fade },
  ) => {
    const trill = (time) =>
      swell(time - 0.231, 0.157) + swell(time - 0.576, 0.273);
    const breath = trill(t);
    const pitch = Math.sin(TAU * (4.37 * t + 1.65 * t * t));
    const squeeze = swell(t - 0.09, 0.071) + swell(t - 0.374, 0.077);
    ink({
      scaleX: 1 - 0.053 * squeeze,
      scaleY: 1 + 0.047 * breath,
      rotate: -0.036 * breath,
    });
    for (let i = 0; i < count; i++) {
      const u = position(i, count);
      const lift = trill(t - 0.106 * u);
      glyph(i, {
        y: em * (0.033 * squeeze - (0.089 + 0.069 * u + 0.019 * pitch) * lift),
        rotate: 0.075 * Math.cos(u * 5.37) * lift,
        x: 0.036 * em * lift,
      });
    }
    const size = Math.min(1, (a + 0.525) / 1.364) * (0.734 + 0.266 * show);
    at(0, 1.094, -0.027, size, () => {
      at(
        -0.456 - 0.056 * breath,
        0.038 - 0.059 * breath,
        0.109 * squeeze - 0.142 * breath,
        1,
        () => {
          arc("#ffcf6f", 0.059, 0.387, 0.068, 0.129, -0.62, TAU - 0.62);
          fill(
            "#2f9095",
            [-0.742, -0.227],
            [-0.15, -0.227],
            [0.064, 0.151],
            [-0.723, 0.048],
          );
          box(accent, -0.744, -0.308, 0.684, 0.326, 0.057);
          oval("#2c8c96", 0, 0.023, 0.373);
          oval(accent, -0.012, -0.006, 0.359);
          box("#224c64", -0.292, -0.395, 0.219, 0.176, 0.027);
          line("#ceffe8", 0.043, [-0.722, -0.261], [-0.348, -0.261]);
          line("#3a8390", 0.055, [-0.744, -0.248], [-0.744, -0.02]);
          oval("#195b69", -0.012, 0.017, 0.251);
          oval("#2a8893", -0.028, 0.047, 0.201);
          const orbit = 39 * t;
          oval(
            "#ffca6b",
            -0.008 + 0.086 * breath * Math.cos(orbit),
            0.088 - 0.093 * breath + 0.085 * breath * Math.sin(orbit),
            0.108,
          );
          arc("#caffef", 0.04, -0.01, -0.005, 0.312, -1.473, -0.178);
        },
      );
      for (const [start, end] of [
        [0.102, 0.405],
        [0.406, 0.901],
      ]) {
        const u = (t - start) / (end - start);
        const head = ease(0, 0.315, u),
          tail = ease(0.593, 1, u);
        if (head <= tail) continue;
        const reach = Math.min(1.394, a / size + 0.354);
        const point = (p, track) => {
          const x = -0.539 + p * (reach + 0.539);
          const y =
            -0.307 +
            0.337 * ease(0.05, 0.47, p) +
            (0.049 + 0.104 * p) * Math.sin(8.46 * p - u * TAU) +
            track * (0.052 + 0.047 * p);
          return [x, y];
        };
        fade(windowAt(u, 0, 1, 0.17), () => {
          for (const track of [-1, 1]) {
            const contour = [];
            for (let j = 0; j <= 32; j++)
              contour.push(point(tail + ((head - tail) * j) / 32, track));
            line(
              track < 0 ? "#e7fff0" : accent,
              track < 0 ? 0.042 : 0.055,
              ...contour,
            );
          }
          const [x, y] = point(head, 0);
          at(x - 0.072, y, 0.212 * pitch, 0.767 + 0.203 * breath, () => {
            oval("#ffcf6f", 0, 0, 0.118, 0.082, -0.456);
            fill(
              "#ffcf6f",
              [0.059, 0],
              [0.059, -0.348],
              [0.114, -0.37],
              [0.128, -0.278, 0.29, -0.282, 0.254, -0.126],
              [0.213, -0.226, 0.123, -0.186, 0.107, -0.218],
              [0.107, -0.021],
            );
          });
        });
      }
    });
  },
);

instrument(
  "silence",
  "#acc8ff",
  2430,
  {
    es: [
      "silencio",
      "silencios",
      "callada",
      "callado",
      "calla",
      "quietud",
      "en silencio",
      "cállate",
    ],
    ca: [
      "silenci",
      "silencis",
      "callada",
      "callat",
      "calla",
      "quietud",
      "en silenci",
    ],
    en: ["silence", "silent", "silently", "quiet", "quietly", "hush"],
    ja: [
      "静寂",
      "せいじゃく",
      "静か",
      "しずか",
      "沈黙",
      "ちんもく",
      "黙って",
      "だまって",
    ],
  },
  (
    { t, a, count, em, show, glyph, ink, accent },
    { at, line, oval, fill, fade },
  ) => {
    const close = ease(0.256, 0.585, t);
    const still = ease(0.349, 0.727, t);
    const exhale = close * (1 - ease(0.823, 1, t));
    ink({
      scaleX: 1 - 0.046 * exhale,
      y: 0.027 * em * exhale,
      scaleY: 1 - 0.039 * exhale,
      opacity: 1 - 0.089 * exhale,
    });
    for (let i = 0; i < count; i++) {
      const u = position(i, count);
      const vibration = Math.sin(31 * t - 6.7 * u) * show * (1 - close);
      glyph(i, {
        x: -0.063 * em * (u - 0.5) * exhale,
        y: 0.056 * em * vibration,
        rotate: 0.044 * vibration,
        scaleY: 1 - 0.022 * vibration,
      });
    }
    const size = Math.min(1, (a + 0.51) / 1.41);
    at(0, 0.905 + 0.082 * close, 0, size, () => {
      const span = Math.min(1.42, a / size + 0.26);
      const open = 1 - close;
      oval(accent, 0, 0, 0.421, 0.407 - 0.045 * close);
      oval("#343461", 0, 0, 0.382, 0.367 - 0.045 * close);
      for (const side of [-1, 1]) {
        const x = side * (span - 0.21 * still);
        at(x, 0, 0.09 * open * Math.sin(t * 38), 1, () => {
          fill(
            accent,
            [-0.35, -0.11],
            [-0.22, -0.11],
            [-0.02, -0.29],
            [-0.02, 0.29],
            [-0.22, 0.11],
            [-0.35, 0.11],
          );
          fade(open, () => {
            for (const r of [0.14, 0.27])
              line(cream, 0.068, [0.06, -r], [0.06 + r, 0, 0.06, r]);
          });
          fade(close, () => {
            for (const d of [-1, 1])
              line("#ff9f86", 0.084, [0.1, -0.123 * d], [0.32, 0.123 * d]);
          });
        });
        const cx = side * 0.171;
        fade(open, () => {
          oval("#edf5ff", cx, -0.041, 0.076, 0.108 * open + 0.003);
          oval("#496b96", cx + 0.011, -0.033, 0.039, 0.059 * open + 0.001);
        });
        fade(0.31 + 0.69 * close, () => {
          const y = -0.135 * open - 0.06 * close;
          line(
            "#dce9ff",
            0.05,
            [cx - 0.098, y],
            [cx, y - 0.089 + 0.214 * close, cx + 0.098, y],
          );
        });
        fade(close, () => {
          line(
            accent,
            0.032,
            [cx + side * 0.082, -0.038],
            [cx + side * 0.13, -0.005],
          );
          oval("#ff9db6", cx + side * 0.048, 0.1, 0.075, 0.04);
        });
      }
      line(
        "#dce9ff",
        0.05,
        [-0.071, 0.129],
        [0, 0.069 + 0.156 * close, 0.071, 0.129],
      );
    });
  },
);

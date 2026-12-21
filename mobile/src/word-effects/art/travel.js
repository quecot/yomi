const effects = [];
export default effects;

const tau = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x));
const bell = (x, center, spread) => Math.exp(-(((x - center) / spread) ** 2));
function ease(start, end, t) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}
function tint([r, g, b], amount) {
  const lerp = (a, b) => Math.round(a + (b - a) * clamp(amount));
  return "rgb(" + [lerp(217, r), lerp(254, g), lerp(117, b)].join(",") + ")";
}

function add(id, color, duration, words, paint) {
  effects.push({
    id,
    color,
    duration,
    words,
    draw(args) {
      const { ctx: c, em, w, t } = args;
      const fade = ease(0, 0.09, t) * ease(1, 0.9, t);
      if (!fade) return;
      const unit = em / 28;
      const edge = Math.min(91, w / (2 * unit) + 16);
      c.save();
      c.scale(unit, unit);
      c.lineCap = c.lineJoin = "round";
      c.globalAlpha *= fade;
      paint(c, args, unit, edge, fade);
      c.restore();
    },
  });
}

function path(c, first, ...points) {
  c.beginPath();
  c.moveTo(...first);
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
}
function line(c, color, width, ...points) {
  path(c, ...points);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
function shape(c, color, ...points) {
  path(c, ...points);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function oval(c, color, x, y, rx, ry = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function box(c, color, x, y, w, h, radius = 0.6) {
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fillStyle = color;
  c.fill();
}
function arc(c, color, width, x, y, radius, start, end) {
  c.beginPath();
  c.arc(x, y, radius, start, end);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function layer(c, opacity, draw) {
  if (opacity <= 0) return;
  c.save();
  c.globalAlpha *= clamp(opacity);
  draw();
  c.restore();
}

const cream = "#fff3d9";
const navy = "#172934";
const saffron = "#ffbf57";

add(
  "car",
  "#ff8063",
  2170,
  {
    es: [
      "coche",
      "coches",
      "auto",
      "autos",
      "carro",
      "carros",
      "taxi",
      "taxis",
    ],
    ca: ["cotxe", "cotxes", "automòbil", "automòbils", "taxi", "taxis"],
    en: ["car", "cars", "cab", "cabs", "taxi", "taxis"],
    ja: ["車", "くるま", "自動車", "タクシー", "じどうしゃ"],
  },
  (c, { t, count, ink, glyph, accent }, unit, edge, fade) => {
    const travel = 2 * t - 1;
    const x = (edge - 14) * (travel + 0.1 * Math.sin(tau * t));
    const hop = bell(t, 0.495, 0.105);
    const impact = bell(t, 0.66, 0.045);
    const drive = ease(0.03, 0.21, t) * ease(0.99, 0.77, t);
    ink({
      x: unit * fade * (1.7 * bell(t, 0.82, 0.11) - bell(t, 0.13, 0.07)),
      scaleY: 1 + 0.042 * hop - 0.037 * impact,
    });
    for (let i = 0; i < count; i++) {
      const pass = 0.315 + 0.31 * ((i + 0.5) / count);
      const spring = bell(t, pass, 0.07);
      glyph(i, {
        y: unit * (1.08 * bell(t, pass + 0.103, 0.056) - 2.5 * spring),
        rotate:
          0.044 * (bell(t, pass - 0.04, 0.055) - bell(t, pass + 0.05, 0.064)),
        color: tint([255, 201, 141], fade * (0.65 * hop + 0.48 * spring)),
      });
    }
    c.translate(0, 40.6);
    const scale = 0.61 + 0.39 * drive;
    const bump = 2.05 * hop;
    oval(c, "#91544999", x, 0.15, 16 * scale - 3 * hop, 1.27);
    for (let i = 0; i < 4; i++) {
      const age = (t * 3.25 + i * 0.25) % 1;
      const dx = x - (16 + 15 * age) * scale;
      const strength = Math.sin(age * Math.PI) * ease(-edge, -edge + 6, dx);
      layer(c, 0.74 * strength, () => {
        const r = 0.85 + age * 1.88;
        oval(
          c,
          i % 2 ? "#c6ac85" : "#f8d598",
          dx,
          -3.7 - 6 * age * age,
          r,
          r * 0.76,
        );
      });
    }
    c.translate(x, -bump);
    c.scale(scale, scale);
    c.rotate(0.078 * (bell(t, 0.575, 0.083) - bell(t, 0.41, 0.075)));
    c.save();
    c.translate(0, 0.8 * impact + 0.18 * Math.sin(t * 41));
    box(c, "#623e30", -8.3, -19.5, 14.3, 2, 0.9);
    box(c, saffron, -6.9, -22.1, 11.5, 3.8, 1);
    for (const p of [-4.6, 2.1])
      line(c, "#93562d", 1.2, [p, -21.9], [p, -18.9]);
    shape(
      c,
      accent,
      [-17.6, -4.7],
      [-19, -10, -14.6, -12.1],
      [-11.2, -17.1, -9.8, -18.6, -4.4, -18.6],
      [1.7, -18.6],
      [7, -18.6, 9, -15, 11.4, -11.7],
      [17.2, -11.4, 19.7, -8.7, 18.2, -5.1],
      [16.4, -3.6],
      [-15.8, -3.6],
    );
    shape(
      c,
      "#213d51",
      [-12.5, -11.6],
      [-9.2, -17, -6, -17],
      [-3.5, -17],
      [-3.5, -11.6],
    );
    shape(
      c,
      "#244a60",
      [-2, -17],
      [1.6, -17],
      [5.2, -17, 9, -11.6],
      [-2, -11.6],
    );
    line(c, "#a2d4d2", 1.05, [1.1, -16.4], [4.4, -12.3]);
    line(c, "#ffbd8b", 1.2, [-14.6, -10.3], [8.4, -10.3], [13.8, -10]);
    line(c, "#a9453d", 1.18, [-0.6, -8.6], [1.4, -8.6]);
    box(c, "#ffa434", -17.9, -9, 2.6, 3.1, 1);
    oval(c, cream, 16, -8.4, 1.6, 1.9, -0.44);
    box(c, cream, 15.4, -5.8, 4, 1.9);
    box(c, cream, -19, -5.8, 4, 1.9);
    c.restore();
    for (const axle of [-10.7, 10.8]) {
      c.save();
      c.translate(axle, -4.35);
      c.rotate(x / 4.35);
      oval(c, "#10171e", 0, 0, 4.88);
      arc(c, "#52616b", 0.83, 0, 0, 3.93, 0, tau);
      oval(c, cream, 0, 0, 2.56);
      oval(c, accent, 0, 0, 1.14);
      line(c, "#8b9292", 0.78, [0, 1.16], [0, 2.15]);
      c.restore();
    }
  },
);

add(
  "bike",
  "#77e3cc",
  2480,
  {
    es: ["bici", "bicis", "bicicleta", "bicicletas"],
    ca: ["bici", "bicis", "bicicleta", "bicicletes"],
    en: ["bike", "bikes", "bicycle", "bicycles"],
    ja: ["自転車", "じてんしゃ", "チャリ"],
  },
  (c, { t, ink, count, glyph, accent }, unit, edge, fade) => {
    const pedal = -tau * t * 2.15;
    const lift = bell(t, 0.46, 0.133);
    const landing = bell(t, 0.64, 0.06);
    const x = (edge - 21.5) * (1 - 2 * t);
    const ride = ease(0, 0.17, t) * ease(0.99, 0.8, t);
    ink({
      rotate: 0.03 * lift - 0.019 * landing,
      y: unit * (landing - 0.8 * lift),
    });
    for (let i = 0; i < count; i++) {
      const wave = 0.46 + 0.21 * ((i + 0.5) / count);
      const chime = bell(t, wave, 0.06) + 0.52 * bell(t, wave + 0.13, 0.06);
      glyph(i, {
        x: unit * fade * 0.8 * Math.sin(pedal + i * 0.84),
        y: -unit * 1.65 * chime,
        scale: 1 + 0.046 * chime,
        color: tint([164, 255, 241], fade * (0.58 * ride + 0.44 * chime)),
      });
    }
    c.translate(x, 41.9);
    const size = 0.7 + 0.3 * ride;
    c.scale(size, size);
    oval(c, "#47776988", 11.8, 0, 7, 1.15);
    oval(c, "#47776988", -12.2, 0, 7.1 - 3 * lift, 1.1 - 0.35 * lift);
    c.translate(12, -7);
    c.rotate(0.132 * lift - 0.016 * landing);
    c.translate(-12, 0);
    for (const axle of [-12, 12]) {
      c.save();
      c.translate(axle, 0);
      c.rotate(pedal * 1.46);
      for (let n = 0; n < 3; n++) {
        c.rotate(Math.PI / 3);
        line(c, "#7b99a1", 0.65, [-6.1, 0], [6.1, 0]);
      }
      arc(c, "#223541", 2.5, 0, 0, 6.35, 0, tau);
      arc(c, cream, 1.15, 0, 0, 6.59, 0, tau);
      arc(c, saffron, 1.67, 0, 0, 6.68, 1, 2);
      c.restore();
    }
    line(c, "#93b3b9", 0.84, [12, -1.1], [1, -0.6], [1, 3.6], [12, 1.1]);
    line(c, accent, 1.94, [-12, 0], [-10, -1.9, -9.1, -10]);
    line(
      c,
      accent,
      1.97,
      [-9.3, -7.8],
      [-6.5, 0.9, 1, 1.5],
      [12, 0],
      [4.1, -8],
      [1, 1.5],
    );
    line(c, "#89afa9", 1.54, [3.8, -7.5], [5, -11.2]);
    line(c, "#f59b6a", 2.62, [2, -11.4], [7.3, -11.4]);
    line(c, cream, 1.48, [-9.2, -9.2], [-9.1, -13.2], [-6.2, -14]);
    line(c, saffron, 1.97, [-7.8, -13.6], [-5.2, -14.2]);
    for (const axle of [-12, 12]) oval(c, accent, axle, 0, 1.43);
    oval(c, navy, 1, 1.5, 2.48);
    arc(c, accent, 1.05, 1, 1.5, 2.03, 0, tau);
    for (const side of [-1, 1]) {
      const px = 1 + side * 3.35 * Math.cos(pedal);
      const py = 1.5 + side * 3.35 * Math.sin(pedal);
      line(c, "#d4f2e7", 0.94, [1, 1.5], [px, py]);
      line(c, saffron, 1.24, [px - 1.06, py], [px + 1.06, py]);
    }
    oval(c, "#79d384", -14.3, -13.6, 4.3, 1.45, 0.24);
    for (let i = 0; i < 3; i++) {
      oval(
        c,
        ["#ff7792", "#ffe383", "#ff8a72"][i],
        -17 + i * 2.55,
        -14 - (i % 2) * 1.4 + 0.36 * Math.sin(pedal + i),
        1.65,
      );
    }
    shape(
      c,
      "#d48852",
      [-18.6, -12.6],
      [-10.7, -12.6],
      [-11.6, -8.3],
      [-17.4, -8.3],
    );
    line(c, "#ffd27c", 1.25, [-18.3, -12.6], [-10.9, -12.6]);
    line(c, "#ffc17d", 0.75, [-17, -10.4], [-12.2, -10.4]);
    for (const delay of [0.36, 0.5]) {
      const phase = clamp((t - delay) / 0.24);
      layer(c, Math.sin(phase * Math.PI), () => {
        arc(c, saffron, 1.2, -17.9, -13.4, 2.65 + 3.55 * phase, 3.12, 4.16);
      });
    }
  },
);

add(
  "rocket",
  "#ff765d",
  2160,
  {
    es: ["cohete", "cohetes", "nave espacial", "naves espaciales"],
    ca: ["coet", "coets", "nau espacial", "naus espacials"],
    en: ["rocket", "rockets", "spaceship", "spaceships"],
    ja: ["ロケット", "宇宙船", "うちゅうせん"],
  },
  (c, { t, ruby, ink, glyph, count, accent }, unit, edge, fade) => {
    const ignition = ease(0.04, 0.28, t);
    const flight = Math.pow(ease(0.11, 0.985, t), 1.24);
    const size =
      (ruby ? 0.75 : 1.085) *
      (0.76 + 0.24 * ignition - 0.14 * ease(0.79, 0.99, t));
    const room = edge - 14;
    const x = room * (2 * flight - 1);
    const y = ruby ? -37.4 - 1.25 * flight : -25.9 - 8.55 * flight;
    const rumble = bell(t, 0.18, 0.095);
    ink({
      x: unit * 0.55 * rumble * Math.sin(102 * t),
      scaleY: 1 - 0.064 * rumble + 0.027 * bell(t, 0.36, 0.12),
    });
    for (let i = 0; i < count; i++) {
      const position = (i + 0.5) / count;
      const shock = bell(t, 0.28 + 0.49 * position, 0.084);
      const flare = bell(t, 0.35 + 0.49 * position, 0.115);
      glyph(i, {
        y: unit * fade * (1.4 * shock - 1.9 * flare),
        rotate: -0.055 * flare,
        color: tint([255, 189, 149], fade * (0.47 * shock + 0.65 * flare)),
      });
    }
    const tail = x - 11 * size;
    const trail = Math.min(45, tail + edge - 1);
    if (trail > 3) {
      for (const side of [-1, 1]) {
        const tint = c.createLinearGradient(tail - trail, 0, tail, 0);
        tint.addColorStop(0, "#ff827000");
        tint.addColorStop(1, side > 0 ? "#ff826b" : "#ffd597");
        const tip = y + (3 + side * 2.3) * size;
        line(
          c,
          tint,
          1.62 * size,
          [tail, tip],
          [
            tail - 0.54 * trail,
            tip + 4 * size,
            tail - trail,
            tip + (3 + side * 1.2) * size,
          ],
        );
      }
    }
    c.translate(x, y + 0.38 * rumble * Math.sin(t * 77));
    c.rotate(
      -0.16 - (ruby ? 0.085 : 0.34) * flight - 0.13 * bell(t, 0.46, 0.22),
    );
    c.scale(size, size);
    const flame =
      Math.max(0, Math.min((x + edge) / size - 11, 13)) *
      ignition *
      (0.9 + 0.1 * Math.sin(t * 65));
    shape(
      c,
      "#ff733d",
      [-9, -3.15],
      [-12, -4.1, -11 - flame, 0.4],
      [-12.4, 3.75, -9, 3.12],
    );
    shape(c, "#fff398", [-9, -2.1], [-10.8 - flame * 0.6, 0], [-9, 2.1]);
    box(c, "#89cbd9", -11.15, -3.35, 3.1, 6.7, 0.7);
    for (const side of [-1, 1]) {
      shape(
        c,
        accent,
        [-8.7, 2.2 * side],
        [-12, 8.8 * side],
        [-5, 8.55 * side, -1.5, 4.25 * side],
      );
    }
    shape(
      c,
      cream,
      [-9.6, -3.65],
      [-2.35, -7.35, 7.1, -5.6, 13.3, 0],
      [7.1, 5.6, -2.35, 7.35, -9.6, 3.65],
    );
    shape(
      c,
      "#b9e4eb",
      [-9.6, 1.9],
      [0.2, 5.3, 8.6, 2.05, 13.3, 0],
      [7.1, 5.6, -2.35, 7.35, -9.6, 3.65],
    );
    shape(
      c,
      accent,
      [6.65, -3.96],
      [10.5, -2.47, 13.7, 0],
      [10.5, 2.47, 6.65, 3.96],
      [8.1, 0.35, 6.65, -3.96],
    );
    oval(c, "#205177", 1.3, -0.15, 3.69);
    oval(c, "#57c5df", 1.3, -0.15, 2.55);
    oval(c, "#f4ffff", 2.1, -1.04, 0.92);
    shape(
      c,
      accent,
      [-11.7, 0],
      [-3.1, -2.42, -3.1, 0],
      [-3.1, 2.42, -11.7, 0],
    );
  },
);

add(
  "boat",
  "#65d6f2",
  2580,
  {
    es: ["barco", "barcos", "velero", "veleros", "barca", "barcas"],
    ca: ["vaixell", "vaixells", "veler", "velers", "barca", "barques"],
    en: ["boat", "boats", "sailboat", "sailboats", "ship", "ships"],
    ja: ["船", "ふね", "帆船", "ヨット", "小舟", "こぶね"],
  },
  (c, { t, count, ink, glyph, accent }, unit, edge, fade) => {
    const phase = t * tau * 1.45;
    const lift = Math.sin(phase);
    const x = (edge - 21) * (ease(0.035, 0.99, t) * 1.84 - 0.92);
    const swell = ease(0, 0.16, t) * ease(1, 0.84, t);
    ink({
      rotate: -0.016 * Math.cos(phase) * fade,
      x: unit * 0.8 * lift * fade,
    });
    for (let i = 0; i < count; i++) {
      const wave = phase - ((i + 0.5) / count - 0.5) * 3.4;
      glyph(i, {
        y: -unit * 1.84 * Math.sin(wave) * swell,
        rotate: -0.042 * Math.cos(wave) * swell,
        color: tint([149, 233, 255], swell * (0.72 + 0.27 * Math.sin(wave))),
      });
    }
    const sea = (offset, width, color, travel) => {
      const margin =
        Math.min(edge - 1.3, 22 + 0.52 * edge) * (0.42 + 0.58 * swell);
      const paths = [];
      for (let k = 0; k <= 48; k++) {
        const p = (2 * k) / 48 - 1;
        paths.push([
          margin * p,
          offset + 1.1 * Math.sin(phase * travel - p * 10.4),
        ]);
      }
      const gradient = c.createLinearGradient(-margin, 0, margin, 0);
      gradient.addColorStop(0, color + "00");
      gradient.addColorStop(0.25, color);
      gradient.addColorStop(0.75, color);
      gradient.addColorStop(1, color + "00");
      line(c, gradient, width, ...paths);
    };
    sea(37.7, 2.35, "#318fc0", 1.3);
    c.save();
    c.translate(x, 37.3 - lift * 1.22);
    c.rotate(-0.112 * Math.cos(phase) - 0.026);
    c.scale(0.7 + 0.3 * swell, 0.7 + 0.3 * swell);
    line(c, "#dbad7c", 1.25, [-2, -1.8], [-2, -20.2]);
    const wind = Math.sin(phase * 2.15);
    shape(
      c,
      "#ff7c69",
      [-2.1, -20.2],
      [-5.9, -21.3 + wind, -9.2, -19.2 + wind],
      [-5.4, -19.2 + wind, -2.1, -17.5],
    );
    shape(
      c,
      cream,
      [-3.1, -17.8],
      [-10.2 - wind, -13.5, -13.4, -5.8, -13, -4.1],
      [-7.8, -5.4, -3.1, -4.2],
    );
    shape(
      c,
      "#ffbb68",
      [-0.82, -18.6],
      [10.75 + wind, -10.5, 11.9, -4.65],
      [5, -5.84, -0.82, -4.15],
    );
    shape(
      c,
      "#ff8964",
      [-0.82, -8.3],
      [5, -9.1, 10.46, -7.7],
      [11.3, -6],
      [5.28, -7.34, -0.82, -6.54],
    );
    shape(
      c,
      "#4071a1",
      [-15, -2.8],
      [16.2, -3.5],
      [11.2, 2.8, 7, 3.2],
      [-8.4, 3.2],
      [-12.1, 2.75, -15, -2.8],
    );
    line(c, cream, 1.68, [-15.3, -3.1], [-3, -1.9, 16.7, -3.8]);
    for (let i = 0; i < 3; i++) oval(c, accent, -7 + i * 5.5, 0.02, 0.83);
    c.restore();
    sea(40.1, 2.1, accent, 1);
    for (let i = 0; i < 2; i++) {
      const dx = x - 10.5 - 5.4 * i + 1.33 * lift;
      line(
        c,
        "#dcfffd",
        1.15,
        [dx, 40.6 + i],
        [dx - 3.2, 39.6 + i, dx - 5.5, 40.2 + i],
      );
    }
  },
);

add(
  "home",
  "#ffc76f",
  2520,
  {
    es: ["casa", "casas", "hogar", "hogares", "casita", "casitas"],
    ca: ["casa", "cases", "llar", "llars", "caseta", "casetes"],
    en: ["home", "homes", "house", "houses", "cottage"],
    ja: ["家", "いえ", "おうち", "自宅", "じたく", "我が家", "わがや"],
  },
  (c, { t, count, ruby, ink, glyph, accent }, unit, edge, fade) => {
    const scale =
      0.3 +
      0.7 * ease(0.012, 0.29, t) +
      0.061 * bell(t, 0.29, 0.046) -
      0.026 * bell(t, 0.37, 0.038) -
      0.7 * ease(0.83, 1, t);
    const settle = bell(t, 0.28, 0.061) - 0.46 * bell(t, 0.395, 0.05);
    const warm = ease(0.22, 0.57, t) * ease(0.94, 0.735, t);
    ink({
      y: unit * fade * 0.98 * settle,
      scaleY: 1 - 0.061 * settle,
      shadow: "0 0 " + unit * 8 + "px rgba(255,157,91," + 0.52 * warm + ")",
    });
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count;
      const on =
        ease(0.21 + 0.21 * p, 0.32 + 0.21 * p, t) *
        ease(0.91 - 0.08 * p, 0.74 - 0.08 * p, t);
      glyph(i, {
        color: tint([255, 224, 158], on),
        y: -unit * on * (1.32 - 2.6 * Math.abs(p - 0.5)),
        rotate: 0.033 * (p * 2 - 1) * on,
      });
    }
    c.translate(0, ruby ? 40.9 : -17.35);
    c.scale(Math.min(1, (edge - 2) / 28.5), 1);
    const garden = ease(0.1, 0.39, t) * ease(0.97, 0.77, t);
    oval(c, "#477b6e", 0, -0.18, 27.8 * scale, 1.92 * scale);
    for (const [dx, height] of [
      [-19.6, 14],
      [18.1, 9.5],
      [24.3, 6.1],
    ]) {
      c.save();
      c.translate(dx, -0.8);
      const sprout = garden * (0.96 + 0.08 * bell(t, 0.38 + dx * 0.002, 0.09));
      c.scale(sprout, sprout);
      line(c, "#c88859", 1.6, [0, 0], [0, -height * 0.58]);
      oval(
        c,
        dx < 0 ? "#75b685" : "#62a887",
        0,
        -height * 0.61,
        height * 0.32,
        height * 0.47,
      );
      oval(
        c,
        "#aad478",
        -height * 0.075,
        -height * 0.796,
        height * 0.203,
        height * 0.267,
      );
      c.restore();
    }
    c.save();
    c.scale(0.66 + 0.34 * scale, scale);
    for (let i = 0; i < 2; i++) {
      const age = (t * 1.67 + 0.5 * i + 0.27) % 1;
      const opacity = (ruby ? 0.42 : 0.62) * warm * Math.sin(Math.PI * age);
      layer(c, opacity, () => {
        const sx = 8.8 + 6.8 * age * age;
        const sy = -20.4 - (ruby ? 3.7 : 4.85) * age;
        oval(c, "#c9d7e3", sx, sy, 0.95 + 1.7 * age, 0.8 + age);
        oval(c, "#c9d7e3", sx + 1.45, sy - 0.57, 0.85 + 1.02 * age);
      });
    }
    box(c, "#ae5348", 6.5, -19, 4.15, 8, 0.4);
    box(c, "#ef9274", 5.95, -20.2, 5.25, 2.35);
    shape(
      c,
      "#fee2ad",
      [-12.1, -0.7],
      [-12.1, -12.9],
      [0, -20.8],
      [12.1, -12.9],
      [12.1, -0.7],
    );
    shape(
      c,
      "#e7b487",
      [0, -19.5],
      [12.1, -12.9],
      [12.1, -9.95],
      [0, -17.4],
      [-12.1, -9.95],
      [-12.1, -12.9],
    );
    line(c, "#963f3d", 3.22, [-13.95, -11.9], [0, -21], [13.95, -11.9]);
    line(c, "#ff8060", 2.92, [-14.1, -13.1], [0, -22.35], [14.1, -13.1]);
    oval(c, "#427572", 0, -14.45, 2.47);
    oval(c, "#fff3c1", 0, -14.45, 1.16);
    box(c, "#396766", -2.54, -8.84, 5.08, 8.68, [2.5, 2.5, 0, 0]);
    oval(c, accent, 1.1, -4.22, 0.66);
    for (const side of [-1, 1]) {
      const x = 7.39 * side;
      const glow =
        ease(0.32 + side * 0.08, 0.45 + side * 0.08, t) *
        ease(0.86 - side * 0.054, 0.75 - side * 0.054, t);
      box(c, "#395262", x - 2.67, -9.4, 5.34, 5.8, 0.7);
      layer(c, glow, () => {
        const halo = c.createRadialGradient(x, -6.4, 1, x, -6.4, 7);
        halo.addColorStop(0, "#ffb41a");
        halo.addColorStop(1, "#ffb41a00");
        oval(c, halo, x, -6.4, 7);
        box(c, "#fff59c", x - 2.42, -9.22, 4.84, 5.22, 0.48);
      });
      line(c, "#9c6041", 0.81, [x, -9.4], [x, -3.6]);
      line(c, "#9c6041", 0.81, [x - 2.65, -6.85], [x + 2.65, -6.85]);
      line(c, "#a75843", 1.09, [x - 3, -3.6], [x + 3, -3.6]);
    }
    line(c, "#c28256", 1.32, [-12, -0.72], [12, -0.72]);
    c.restore();
  },
);

add(
  "lighthouse",
  "#ffe492",
  2590,
  {
    es: ["faro", "faros", "luz del faro"],
    ca: ["far", "fars", "llum del far"],
    en: ["lighthouse", "lighthouses", "beacon"],
    ja: ["灯台", "とうだい", "灯標"],
  },
  (c, { t, count, ink, glyph, accent }, unit, edge, fade) => {
    const rock = -Math.min(51, edge - 14);
    const length = edge - rock - 1.5;
    const rotation = (t - 0.495) * tau * 1.28;
    const reach = Math.max(0.04, 0.5 + 0.5 * Math.cos(rotation));
    const pan = ease(0.14, 0.79, t);
    const lamp = ease(0.04, 0.22, t) * ease(0.97, 0.76, t);
    const y = 20.55 + (1 - fade) * 2;
    ink({
      x: unit * 0.68 * fade * Math.sin(rotation),
      shadow: "0 0 " + unit * 6.7 + "px rgba(255,215,143," + 0.33 * lamp + ")",
    });
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count;
      const sweep = lamp * bell(pan, p, 0.215);
      glyph(i, {
        y: unit * -1.54 * sweep,
        scale: 1 + 0.047 * sweep,
        color: tint([255, 241, 181], 0.37 * lamp + 0.78 * sweep),
        shadow:
          "0 0 " + unit * 7.4 + "px rgba(255,217,120," + 0.72 * sweep + ")",
      });
    }
    const beamLength = length * reach;
    const beamY = 22 + 3.95 * Math.sin(rotation);
    layer(c, lamp * (0.34 + 0.66 * reach), () => {
      const light = c.createLinearGradient(rock, 0, rock + beamLength, 0);
      light.addColorStop(0, "#ffedabf0");
      light.addColorStop(0.49, "#ffdb817f");
      light.addColorStop(1, "#fff2a300");
      for (const radius of [8.2, 4]) {
        shape(
          c,
          light,
          [rock, y - 1.65],
          [rock + beamLength, beamY - radius * reach],
          [rock + beamLength, beamY + radius * reach],
          [rock, y + 1.65],
        );
      }
    });
    for (let j = 0; j < 3; j++) {
      const center = rock + (0.45 + 0.19 * j) * length;
      const span = Math.min(0.095 * length, 7.1);
      const bob = Math.sin(t * 10.8 + 1.96 * j);
      const waterline = 37.1 + 1.84 * j + 0.86 * bob;
      line(
        c,
        j === 1 ? "#99d8e1" : "#559bb9",
        1.52,
        [center - span, waterline],
        [
          center + 0.67 * bob,
          waterline + 1.29,
          center + span,
          waterline - 0.26,
        ],
      );
      layer(c, lamp * reach, () => {
        line(
          c,
          "#ffe2a6",
          1.11,
          [center - span * 0.44 + bob, waterline + 2.33],
          [center + span * 0.3, waterline + 2.25],
        );
      });
    }
    c.translate(rock, 40.6);
    shape(
      c,
      "#517687",
      [-12, 0.4],
      [-8.6, -3],
      [-5.2, -3.7],
      [-2.65, -6.2],
      [4.1, -5.8],
      [6.89, -3.5],
      [11.5, -2.05],
      [15, 0.4],
    );
    shape(
      c,
      "#314758",
      [-7, 0.4],
      [-2.65, -6.2],
      [0.2, -2.8],
      [3.3, -4],
      [9.7, 0.4],
    );
    c.translate(0, (1 - fade) * 2);
    shape(c, cream, [-5, -3.1], [-3.04, -17.43], [3.04, -17.43], [5, -3.1]);
    shape(
      c,
      "#fa6556",
      [-4.63, -5.8],
      [-4.04, -10.1],
      [3.65, -13.4],
      [4.24, -9.1],
    );
    shape(
      c,
      "#84444e40",
      [0.68, -17.43],
      [3.04, -17.43],
      [5, -3.1],
      [1.8, -3.1],
    );
    box(c, navy, -1.09, -6.82, 2.18, 3.83, [1.09, 1.09, 0, 0]);
    box(c, "#d35348", -4.94, -18.81, 9.88, 2.59, 0.55);
    box(c, "#ffe8b9", -3.22, -22.12, 6.44, 3.9);
    for (const side of [-1, 1])
      line(c, "#a44441", 0.91, [side * 2.91, -22], [side * 2.91, -18]);
    shape(c, "#ff7962", [-4.43, -22.1], [0, -24.69], [4.43, -22.1]);
    layer(c, lamp, () => {
      const glow = c.createRadialGradient(0, -20.05, 0.82, 0, -20.05, 6);
      glow.addColorStop(0, accent);
      glow.addColorStop(1, "#ffd48000");
      oval(c, glow, 0, -20.05, 6);
      oval(c, "#fffbd9", 0.4, -20.16, 1.66);
    });
    line(
      c,
      "#69b8cb",
      1.44,
      [-12, 1.04],
      [-6, 0.17, -1.5, 1.22],
      [6, 2.13, 15.1, 0.97],
    );
  },
);

add(
  "journey",
  "#ff795f",
  2560,
  {
    es: [
      "viaje",
      "viajes",
      "viajar",
      "viajando",
      "viajamos",
      "viajas",
      "viajaré",
      "travesía",
    ],
    ca: [
      "viatge",
      "viatges",
      "viatjar",
      "viatjant",
      "viatgem",
      "viatjaré",
      "travessia",
    ],
    en: [
      "journey",
      "journeys",
      "trip",
      "trips",
      "travel",
      "traveling",
      "travelling",
      "travelled",
      "traveled",
      "voyage",
    ],
    ja: [
      "旅",
      "たび",
      "旅行",
      "りょこう",
      "旅立ち",
      "たびだち",
      "旅立つ",
      "たびだつ",
      "旅に出る",
      "たびにでる",
    ],
  },
  (c, { t, count, ink, glyph, accent }, unit, edge, fade) => {
    const unfolding = ease(0.025, 0.36, t) * ease(0.97, 0.77, t);
    const pin = ease(0.335, 0.455, t) * ease(0.84, 0.72, t);
    const bounce = bell(t, 0.455, 0.043) - 0.45 * bell(t, 0.535, 0.038);
    const width =
      Math.min(1.23, (edge - 1) / 25) *
      (0.18 + 0.82 * unfolding + 0.04 * bell(t, 0.35, 0.04));
    const vertical = 0.66 + 0.34 * ease(0, 0.16, t) * ease(1, 0.84, t);
    ink({
      scaleX: 1 - 0.052 * bell(t, 0.105, 0.065) + 0.035 * unfolding,
      y: unit * (0.76 * bounce - 0.65 * unfolding),
    });
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count;
      const fold = bell(t, 0.19 + 0.34 * Math.abs(p - 0.5), 0.071);
      const visit = bell(t, 0.23 + 0.29 * p, 0.088);
      glyph(i, {
        rotate: 0.068 * (i % 2 ? -1 : 1) * fold,
        y: unit * fade * ((i % 2 ? 1 : -1) * fold - 1.51 * visit),
        color: tint([255, 196, 144], fade * (0.47 * unfolding + 0.53 * visit)),
      });
    }
    c.translate(0, 40.85);
    oval(c, "#99785665", 0.8, 0.37, 21.8 * width, 1.55);
    c.scale(width, vertical);
    const paper = [
      [-23, -16],
      [-8, -20.5],
      [7, -16.3],
      [22, -21],
      [24, -4.65],
      [8.5, -0.15],
      [-7, -4.1],
      [-22, 0.72],
    ];
    shape(c, "#ffebbc", ...paper);
    c.save();
    c.clip();
    shape(
      c,
      "#82c7a5",
      [-24, -19],
      [-6, -22],
      [-5, -15.3],
      [-11, -13],
      [-13.8, -9.7],
      [-18.1, -10.5],
      [-24, -7.9],
    );
    shape(
      c,
      "#8fcbaa",
      [9.22, -3.8],
      [12.2, -10.65],
      [17.1, -9.1],
      [20, -11.5],
      [25, -10.27],
      [25, -3.46],
      [10, 1],
    );
    shape(
      c,
      "#79bfde",
      [-5, -24],
      [5.55, -12, -8.5, -10.5, 5, 1],
      [9.3, 0.5],
      [-5.6, -10, 9.8, -12, -2, -24],
    );
    line(c, "#fff8d7", 1.35, [-23, -4.6], [-8, -10.4], [5, -8.1], [23, -17.1]);
    line(c, "#fff8d7", 1.13, [6.6, -1.1], [12.4, -9.3], [9.2, -21.21]);
    shape(c, "#6c51412f", [-8, -20.5], [7, -16.3], [8.5, -0.15], [-7, -4.1]);
    shape(c, "#ffffff25", [7, -16.3], [22, -21], [24, -4.65], [8.5, -0.15]);
    c.restore();
    line(c, "#fff4cc", 1.12, ...paper, paper[0]);
    line(c, "#7e5e474f", 0.92, [-8, -19.9], [-7.1, -4.46]);
    line(c, "#fff7dd", 1.08, [7.1, -15.94], [8.4, -0.7]);
    const route = [
      [-17.1, -6],
      [-14.6, -6.83],
      [-12.6, -9.35],
      [-10.8, -12.1],
      [-7.9, -13.65],
      [-4.5, -13.38],
      [-1.4, -12.12],
      [0.75, -9.35],
      [3.32, -7.32],
      [6.6, -6.71],
      [9.4, -7.73],
      [11.7, -9.5],
      [14.7, -10.6],
    ];
    const progress = ease(0.14, 0.456, t) * ease(0.833, 0.68, t);
    for (let i = 0; i < route.length; i++) {
      const radius =
        (i === 0 ? 1.78 : 0.97) * ease(i, i + 1, progress * route.length);
      if (radius) oval(c, "#ae413a", ...route[i], radius);
    }
    if (pin) {
      c.translate(14.7, -10.6);
      c.scale(pin, pin * (1 + bounce * 0.165));
      oval(c, "#734c4180", 0.23, -0.15, 3.21, 1.12);
      shape(
        c,
        "#ae413a",
        [0, 0.6],
        [-1.1, -1.8, -5.1, -4.8, -5.1, -7.56],
        [-5.1, -14.97, 5.1, -14.97, 5.1, -7.56],
        [5.1, -4.8, 1.57, -1.88, 0, 0.6],
      );
      shape(
        c,
        accent,
        [0, -0.53],
        [-1, -2.7, -4.55, -5.4, -4.55, -7.75],
        [-4.55, -14.1, 4.55, -14.1, 4.55, -7.75],
        [4.55, -5.4, 1, -2.7, 0, -0.53],
      );
      oval(c, cream, 0, -7.94, 1.94);
    }
  },
);

add(
  "road",
  "#ffca60",
  2520,
  {
    es: [
      "camino",
      "caminos",
      "carretera",
      "carreteras",
      "ruta",
      "rutas",
      "sendero",
      "senderos",
    ],
    ca: [
      "camí",
      "camins",
      "carretera",
      "carreteres",
      "ruta",
      "rutes",
      "corriol",
      "corriols",
    ],
    en: [
      "road",
      "roads",
      "highway",
      "highways",
      "lane",
      "path",
      "paths",
      "crossroads",
    ],
    ja: [
      "道",
      "みち",
      "道路",
      "帰り道",
      "一本道",
      "どうろ",
      "かえりみち",
      "いっぽんみち",
    ],
  },
  (c, { t, count, ink, glyph, accent }, unit, edge, fade) => {
    const travel = ease(0, 0.17, t) * ease(1, 0.84, t);
    const turn = Math.sin(tau * (t - 0.06));
    const half = Math.min(53, edge - 1.5);
    const horizon = 23.8;
    ink({
      scaleX: 1 + 0.043 * travel - 0.055 * bell(t, 0.07, 0.047),
      y: unit * travel * (-0.9 + 0.57 * Math.cos(tau * t * 1.54)),
    });
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count - 0.5;
      const vanishing = p - 0.13 * turn;
      const sunlight = bell(vanishing, 0, 0.235);
      glyph(i, {
        y: unit * travel * (3.3 * vanishing * vanishing - 1.18),
        rotate: 0.076 * travel * vanishing,
        color: tint([255, 206, 113], (0.32 + 0.68 * sunlight) * travel),
      });
    }
    c.translate(0, horizon + 1.95 * (1 - travel));
    c.scale(0.52 + 0.48 * travel, 0.82 + 0.18 * travel);
    const sunX = -half * 0.16 + 3.15 * turn;
    oval(c, accent, sunX, -1.02, 6.1);
    shape(
      c,
      "#bf7960",
      [-half * 0.95, 6.6],
      [-half * 0.62, 0.4],
      [-half * 0.43, 2.64],
      [sunX + 2.2, -0.7],
      [half * 0.37, -4.27],
      [half * 0.91, 5.76],
    );
    shape(
      c,
      "#417d71",
      [-half, 9.72],
      [-0.79 * half, -3.47, -0.57 * half, -3.53],
      [-0.18 * half, 1.1, 0.15 * half, 1.41],
      [0.41 * half, -0.41, 0.72 * half, -1.89],
      [0.93 * half, 1.42, half, 9.72],
      [0.55 * half, 13.2],
      [-0.55 * half, 13.2],
    );
    shape(
      c,
      "#78b274",
      [-half, 9.72],
      [-0.74 * half, 1.3, -0.09 * half, 1.49],
      [0.37 * half, 1.51, 0.81 * half, 4.26, half, 9.72],
      [half * 0.45, 17.21],
      [-half * 0.42, 17.21],
    );
    function point(z, lateral = 0) {
      const curvature = Math.sin(z * tau - 0.87 + turn * 1.02 - t * 1.73);
      const x = curvature * Math.min(8.2, half * 0.23) * (1 - 0.29 * z);
      return [x + lateral * (1.12 + 14.6 * z ** 1.38), 1.2 + z * 20.4];
    }
    const side = (direction) =>
      Array.from({ length: 37 }, (_, i) => point(i / 36, direction));
    const left = side(-1),
      right = side(1);
    shape(c, "#394a5a", ...left, ...right.slice().reverse());
    line(c, "#f6eac0", 1.02, ...left);
    line(c, "#f6eac0", 1.02, ...right);
    for (let i = 0; i < 5; i++) {
      const p = (t * 1.28 + i / 5) % 1;
      const start = Math.max(0, p - 0.056) ** 2;
      const end = Math.min(1, p + 0.055) ** 2;
      const dash = Array.from({ length: 8 }, (_, k) =>
        point(start + (k / 7) * (end - start)),
      );
      layer(c, ease(0.01, 0.2, p) * ease(1, 0.955, p), () => {
        line(c, accent, 0.71 + 1.52 * p * p, ...dash);
      });
    }
    for (let i = 0; i < 3; i++) {
      const p = (1.28 * t + i / 3) % 1,
        z = p * p;
      layer(c, ease(0.2, 0.57, p) * ease(1, 0.92, p), () => {
        for (const side of [-1, 1]) {
          const [x, y] = point(z, side * 1.24);
          const h = 2 + 5.4 * z;
          line(c, cream, 1.1 + 1.4 * z, [x, y], [x, y - h]);
          oval(c, "#fa6953", x, y - h, 0.78 + 1.19 * z);
        }
      });
    }
    for (const d of [-1, 1]) {
      const sx = d * (half * 0.68 + 1.38 * turn) + 3.3 * turn;
      const sy = 6.7 + d * 1.54 * turn;
      const h = d > 0 ? 8.45 : 6.74;
      line(c, "#513f3d", 1.08, [sx, sy], [sx, sy - 2.65]);
      shape(
        c,
        "#1d524e",
        [sx, sy - h],
        [sx + 3.31, sy - 1.33],
        [sx - 3.31, sy - 1.33],
      );
      shape(
        c,
        "#2a6858",
        [sx, sy - h - 1.73],
        [sx + 2.27, sy - 4.54],
        [sx - 2.27, sy - 4.54],
      );
    }
  },
);

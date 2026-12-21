const { sin, cos, PI, min, max, exp } = Math;
const turn = PI * 2;
const ramp = (t, a, b) => {
  const u = max(0, min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, center, width) => exp(-(((t - center) / width) ** 2));
const fade = (t) => ramp(t, 0, 0.115) * (1 - ramp(t, 0.82, 1));

function stage({ ctx: c, em, w, t }, y, span = 54) {
  c.scale(em / 32, em / 32);
  c.translate(0, y);
  const size = min(1, ((w * 32) / em + 40) / span);
  c.scale(size, size);
  c.lineCap = c.lineJoin = "round";
  c.globalAlpha *= fade(t);
  function path(fill, stroke, width, ...points) {
    c.beginPath();
    c.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      if (p.length === 2) c.lineTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  const shape = (fill, ...points) => path(fill, null, 0, ...points);
  const line = (stroke, width, ...points) =>
    path(null, stroke, width, ...points);
  function oval(fill, x, y, rx, ry = rx, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, turn);
    c.fillStyle = fill;
    c.fill();
  }
  function glint(x, y, r, tint = "#fffbd6") {
    c.save();
    c.translate(x, y);
    c.shadowColor = tint;
    c.shadowBlur = em * 0.18;
    shape(
      tint,
      [0, -r],
      [0.12 * r, -0.1 * r, 0.83 * r, 0],
      [0.1 * r, 0.08 * r, 0, r],
      [-0.1 * r, 0.1 * r, -0.83 * r, 0],
      [-0.12 * r, -0.08 * r, 0, -r],
    );
    c.restore();
  }
  return { c, shape, line, oval, glint };
}

export default [
  {
    id: "dragon",
    color: "#65edb6",
    duration: 2400,
    words: {
      es: ["dragón", "dragones", "dragoncito"],
      ca: ["drac", "dracs", "dragonet"],
      en: ["dragon", "dragons", "dragonling"],
      ja: ["龍", "竜", "ドラゴン", "りゅう"],
    },
    draw(p) {
      const { t, ruby, ink, em, accent } = p;
      const { c, shape, line, oval } = stage(p, ruby ? 33 : -32, 76);
      const sneeze = pulse(t, 0.48, 0.055),
        inhale = pulse(t, 0.35, 0.085);
      const bob = sin(turn * (1.5 * t + 0.12));
      c.translate(-7 + 3 * sneeze - 2 * inhale, 1.4 * bob);
      c.scale(0.76 + 0.24 * ramp(t, 0, 0.23), 0.76 + 0.24 * ramp(t, 0, 0.23));
      const tail = 6 * sin(turn * (1.45 * t - 0.25));
      shape(
        "#408593",
        [-24, tail - 4],
        [-19, tail + 8, -14, -1, -9, 2],
        [-4, 6, 0, 4, 3, -2],
        [8, -1],
        [3, 13, -7, 12, -12, 7],
        [-15, 4, -22, tail + 12, -24, tail - 4],
      );
      line(
        accent,
        3,
        [-23, tail],
        [-18, tail + 5, -16, -1, -9, 3],
        [-5, 6, -1, 6, 2, 1],
      );
      for (let i = 0; i < 3; i++) {
        const x = -14 + i * 5,
          y = 1 + sin(i * 1.5 - 0.7) * 2;
        shape("#ffac6a", [x - 1, y], [x - 3, y - 5], [x + 3, y + 1]);
      }
      c.rotate(0.26 * sneeze - 0.21 * inhale);
      shape("#f4cf86", [4, -3], [-3, -6, -2, -12], [2, -9, 8, -9, 9, -4]);
      shape("#ffa576", [10, -5], [8, -9, 9, -13], [14, -9, 14, -5]);
      shape(
        "#169f91",
        [5, -5],
        [-5, -8],
        [-4, -1, 2, 1],
        [-3, 2],
        [1, 7, 6, 4],
      );
      shape(
        accent,
        [1, 2],
        [-1, -10, 13, -12, 16, -4],
        [22, -5, 24, -2, 22, 3],
        [20, 10, 4, 10, 1, 2],
      );
      shape("#fff1bf", [4, 5], [13, 5, 21, 3], [21, 9, 6, 11, 4, 5]);
      line("#215256", 1.3, [12, 3], [14, 5, 21, 3]);
      oval("#1e3942", 10, -2, 2.2, 2.6 - 2.15 * sneeze);
      oval("#ffffff", 10.6, -3 + sneeze, 0.75 * (1 - sneeze));
      oval("#318873", 19.8, -1.3, 1, 0.85);
      oval("#ffa993", 7, 1, 2.1, 1.1);
      const fire = ramp(t, 0.417, 0.51) * (1 - ramp(t, 0.55, 0.735));
      if (fire > 0) {
        c.save();
        c.translate(22, -0.8);
        c.rotate(-0.15 - 0.38 * sneeze);
        c.scale(fire, fire);
        shape(
          "#ff772e",
          [0, 0],
          [6, -7, 9, -2, 12, -8],
          [14, -6, 14, -4, 14, -3],
          [20, -5],
          [17, 7, 8, 8, 0, 0],
        );
        shape("#ffe67a", [1, 0], [6, -3, 8, 0, 12, -3], [12, 2, 6, 4, 1, 0]);
        c.restore();
      }
      for (let i = 0; i < 2; i++) {
        const u = ramp(t, 0.51 + i * 0.105, 0.78 + i * 0.105);
        c.save();
        c.globalAlpha *= sin(PI * u);
        c.translate(30 + 12 * u, -4 - (i ? 6 : 14) * u);
        oval("#baf4df", 0, 0, 1 + u * 3);
        oval("#d6fff1", -1.3, -1, 1 + u * 1.7);
        c.restore();
      }
      ink({
        x: em * 0.047 * sneeze,
        scaleY: 1 + fade(t) * (0.055 * inhale - 0.065 * sneeze),
        rotate: 0.022 * fade(t) * bob,
      });
    },
  },
  {
    id: "crown",
    color: "#ffd261",
    duration: 2000,
    words: {
      es: ["corona", "coronas", "diadema"],
      ca: ["corona", "corones", "diadema"],
      en: ["crown", "crowns", "tiara", "crowned", "tiaras"],
      ja: ["王冠", "おうかん", "ティアラ", "冠", "かんむり"],
    },
    draw(p) {
      const { t, ruby, em, ink, accent } = p;
      const { c, shape, line, oval, glint } = stage(p, ruby ? -33 : -17);
      const drop = ramp(t, 0.09, 0.35),
        hit = pulse(t, 0.35, 0.04),
        bounce = pulse(t, 0.475, 0.08);
      const tilt =
        0.39 * (1 - drop) - 0.19 * bounce + 0.075 * pulse(t, 0.61, 0.06);
      const size = ruby ? 0.625 : 1;
      c.translate(
        6 * (drop - 1),
        size * (6 * (drop - 1) - 4 * bounce + hit - 4 * ramp(t, 0.82, 1)),
      );
      c.rotate(tilt);
      c.scale(size * (1 + 0.065 * hit), size * (1 - 0.15 * hit));
      shape("#b05943", [-17, -18], [0, -11, 17, -18], [12, -3], [-12, -3]);
      shape(
        accent,
        [-17, -18],
        [-7, -5, 0, -23],
        [7, -5, 17, -18],
        [13, -2],
        [0, 2, -13, -2],
      );
      shape(
        "#e79338",
        [-16, -16],
        [-11, -7, -5, -12],
        [-7, -5],
        [7, -5],
        [8, -10, 16, -16],
        [13, -2],
        [0, 2, -13, -2],
      );
      line("#fff4af", 1.5, [-13, -5], [0, -2, 13, -5]);
      for (const x of [-17, 0, 17]) {
        const y = x === 0 ? -23 : -18;
        oval(accent, x, y, 2.6);
        oval("#fffac9", x - 0.7, y - 0.7, 1.15);
      }
      shape("#a33a52", [0, -16], [3.8, -11], [0, -6], [-3.8, -11]);
      shape("#ff8497", [0, -16], [2, -11], [-3.8, -11]);
      glint(-15, -18, 5 * pulse(t, 0.45, 0.09));
      glint(15, -16, 6 * pulse(t, 0.68, 0.08));
      ink({
        y: em * 0.066 * hit,
        rotate: fade(t) * tilt * 0.1,
        scaleY: 1 - 0.08 * hit + 0.035 * bounce,
      });
    },
  },
  {
    id: "sword",
    color: "#bcecff",
    duration: 1830,
    words: {
      es: ["espada", "espadas", "sable", "katana"],
      ca: ["espasa", "espases", "sabre", "katana"],
      en: ["sword", "swords", "sabre", "katana", "sabers", "sabres"],
      ja: ["剣", "つるぎ", "刀", "かたな", "日本刀", "にほんとう"],
    },
    draw(p) {
      const { t, em, glyph, count, accent } = p;
      const { c, shape, line, oval, glint } = stage(p, 33, 84);
      const swing = ramp(t, 0.17, 0.41),
        ready = ramp(t, 0, 0.17),
        out = ramp(t, 0.74, 0.98);
      const angle = 0.15 * ready - 0.255 * swing + 0.22 * out;
      c.translate(-7 * ready + 9 * swing + 7 * out, 0);
      c.rotate(angle);
      c.save();
      c.globalAlpha *= pulse(t, 0.32, 0.084);
      shape(
        "#66b3d2",
        [30, 0],
        [20, 16, -17, 11, -29, 7],
        [1, 10, 17, 4, 30, 0],
      );
      line("#c8fbff", 1, [-13, 14], [11, 15, 30, 4]);
      c.restore();
      shape(accent, [-12, -4], [21, -3.2], [31, 0], [21, 3.2], [-12, 4]);
      shape("#6298bc", [-12, 0], [31, 0], [21, 3.2], [-12, 4]);
      line("#ffffff", 1, [-9, -3.2], [20, -2.5]);
      line("#87528f", 5.7, [-27, 0], [-14, 0]);
      for (let x = -25; x < -15; x += 4)
        line("#df9ecd", 1.5, [x, -2.2], [x + 2, 2.2]);
      oval("#ffc06d", -28, 0, 3.6);
      oval("#ffe69c", -28.8, -1, 1.6);
      shape(
        "#f0ad53",
        [-9, -10],
        [-16, -11, -17, -6, -17, 0],
        [-17, 6, -16, 11, -9, 10],
        [-14, 5, -14, -5, -9, -10],
      );
      oval("#ffe7a0", -13, 0, 4.6);
      oval("#91426f", -13, 0, 2.7);
      const shine = ramp(t, 0.34, 0.65);
      glint(-7 + 36 * shine, -3 + shine, 7 * sin(PI * shine));
      for (let i = 0; i < count; i++) {
        const lift =
          fade(t) * pulse(t, 0.27 + (0.18 * (i + 0.5)) / count, 0.068);
        glyph(i, { y: -em * 0.1 * lift, rotate: 0.057 * lift });
      }
    },
  },
  {
    id: "castle",
    color: "#c2b3ff",
    duration: 2520,
    words: {
      es: ["castillo", "castillos", "alcázar"],
      ca: ["castell", "castells", "fortí"],
      en: ["castle", "castles", "fortress", "fortresses"],
      ja: ["城", "お城", "おしろ", "古城"],
    },
    draw(p) {
      const { t, ink, em, accent, ruby } = p;
      const { c, shape, line, oval } = stage(p, ruby ? 48 : -17, 58);
      c.scale(1, 0.88);
      const raise = ramp(t, 0.08, 0.42);
      function tower(x, lift, y, r) {
        c.save();
        c.translate(x, 0);
        c.scale(r, lift);
        shape(accent, [-6, 0], [-6, y], [6, y], [6, 0]);
        shape("#8779bc", [1, 0], [1, y], [6, y], [6, 0]);
        shape("#5e578e", [-6, y], [6, y], [6, y + 3], [-6, y + 1]);
        shape("#ee668b", [-8, y], [0, y - 9], [8, y]);
        shape("#a83364", [0, y - 9], [8, y], [2, y]);
        line("#ffb492", 1.2, [-6, y - 1], [-1, y - 7]);
        line("#423967", 3.6, [-1, y + 5], [-1, y + 7]);
        oval("#ffe6a4", -1, y + 6.2, 1, 1.8);
        c.restore();
      }
      const flutter = sin(3 * turn * t);
      line("#ffdaa8", 1, [0, -22 * raise], [0, -33 * raise]);
      shape(
        "#ffb756",
        [0, -33 * raise],
        [
          4,
          (-36 + flutter) * raise,
          6,
          -30 * raise,
          11,
          (-33 + 2 * flutter) * raise,
        ],
        [7, (-26 + flutter) * raise, 4, -31 * raise, 0, -28 * raise],
      );
      tower(0, raise, -19, 1.24);
      tower(-15, ramp(t, 0, 0.29), -12, 1);
      tower(15, ramp(t, 0.16, 0.46), -12, 1);
      c.save();
      c.scale(1, ramp(t, 0.04, 0.28));
      shape("#968ad2", [-11, 0], [-11, -8], [11, -8], [11, 0]);
      for (let x = -10; x <= 10; x += 5) line("#ccbfff", 3, [x, -8], [x, -10]);
      shape("#453d68", [-4, 0], [-4, -9, 4, -9, 4, 0]);
      const light = ramp(t, 0.42, 0.64) * (1 - ramp(t, 0.8, 0.94));
      c.globalAlpha *= light;
      c.shadowColor = "#ffd58c";
      c.shadowBlur = em * 0.26;
      shape(
        "#ffe9a4",
        [-3 * light, 0],
        [-3 * light, -8, 3 * light, -8, 3 * light, 0],
      );
      c.restore();
      ink({
        y: em * 0.04 * (pulse(t, 0.27, 0.055) + pulse(t, 0.45, 0.05)),
        scaleX: 1 + 0.03 * raise * fade(t),
      });
    },
  },
  {
    id: "ghost",
    color: "#c9f5ff",
    duration: 2500,
    words: {
      es: ["fantasma", "fantasmas", "espectro", "espectros"],
      ca: ["fantasma", "fantasmes", "espectre", "espectres"],
      en: ["ghost", "ghosts", "phantom", "phantoms"],
      ja: ["幽霊", "ゆうれい", "お化け", "おばけ", "ゴースト"],
    },
    draw(p) {
      const { t, em, w, ruby, glyph, count, accent } = p;
      const { c, shape, line, oval } = stage(p, ruby ? 33 : -33);
      const travel = ramp(t, 0.06, 0.9),
        boo = pulse(t, 0.48, 0.092);
      const x = (travel - 0.5) * min(82, ((w * 32) / em) * 0.84);
      c.translate(x, 2 * cos(turn * t * 2) + boo);
      c.rotate(0.14 * sin(turn * t * 2));
      c.scale(0.84 + 0.16 * boo, 0.83 + 0.1 * boo);
      const toe = 2 * sin(turn * 3 * t);
      c.shadowBlur = 0.24 * em;
      c.shadowColor = "#88aff5aa";
      shape(
        accent,
        [-11, 2],
        [-13, -16, 10, -18, 11, -2],
        [12, 5, 9, 7, 13, 10 + toe],
        [9, 14, 6, 8, 3, 10],
        [-2, 15, -3, 8 - toe, -6, 10 - toe],
        [-10, 12 - toe, -14, 11, -16, 7],
        [-11, 8, -11, 5, -11, 2],
      );
      c.shadowBlur = 0;
      shape(
        "#8fbdeb",
        [-13, 9],
        [-6, 9, -10, -3, -9, -5],
        [-13, 7, 3, 13, 10, 3],
        [10, 7, 12, 9, 13, 10 + toe],
        [9, 14, 6, 8, 3, 10],
        [-2, 15, -3, 8 - toe, -6, 10 - toe],
        [-10, 12 - toe, -12, 10, -13, 9],
      );
      for (const s of [-1, 1]) {
        line(accent, 4.7, [s * 9, 2], [s * 13, 3, s * 15, 2 - 8 * boo]);
        oval("#243656", s * 4 + 1, -3.5, 1.55, 2.25);
        oval("#ffa2b8", s * 6.8 + 1, 0, 1.8, 1);
      }
      oval("#423656", 1, 0.9, 1.4 + boo, 1.1 + 2 * boo);
      for (let i = 0; i < count; i++) {
        const shiver =
          pulse(t, 0.48 + 0.09 * ((i + 0.5) / count - 0.5), 0.095) * fade(t);
        glyph(i, {
          y: (ruby ? -1 : 1) * 0.065 * em * shiver,
          rotate: 0.048 * sin(i + 36 * t) * shiver,
        });
      }
    },
  },
  {
    id: "magic",
    color: "#dca3ff",
    duration: 2220,
    words: {
      es: [
        "magia",
        "hechizo",
        "brujería",
        "conjuro",
        "mágico",
        "mágica",
        "hechizos",
      ],
      ca: [
        "màgia",
        "encanteri",
        "bruixeria",
        "conjur",
        "màgic",
        "màgica",
        "encanteris",
      ],
      en: [
        "magic",
        "witchcraft",
        "sorcery",
        "enchantment",
        "magical",
        "under your spell",
      ],
      ja: ["魔法", "まほう", "呪文", "じゅもん", "魔法使い", "まほうつかい"],
    },
    draw(p) {
      const { t, em, count, glyph, accent } = p;
      const { c, line, oval, glint } = stage(p, 33, 76);
      const cast = ramp(t, 0.12, 0.55),
        retract = ramp(t, 0.65, 0.96);
      function curve(u) {
        const a = u * turn * 1.22 - PI * 0.65;
        return [
          -7 + u * 19 + cos(a) * (12 - 6 * u),
          -1 + sin(a) * (10 - 5 * u),
        ];
      }
      const tip = curve(cast);
      c.save();
      c.globalAlpha *= 1 - ramp(t, 0.64, 0.87);
      for (let i = 1; i <= 42; i++) {
        const u = (i * cast) / 42;
        line(
          i < 21 ? "#b989ed" : accent,
          0.55 + i * 0.05,
          curve(((i - 1) * cast) / 42),
          curve(u),
        );
      }
      c.restore();
      for (let i = 0; i < 5; i++) {
        const u = ramp(t, 0.22 + 0.07 * i, 0.68 + 0.065 * i);
        const [x, y] = curve(0.23 * i);
        glint(
          x + (i - 2) * 4 * u,
          y - 4 * u,
          (3 + (i % 2) * 2) * sin(PI * u),
          i % 2 ? "#ffe894" : "#e8ceff",
        );
      }
      const x = tip[0] - retract * 23,
        y = tip[1] + retract * 4;
      const lean =
        0.06 +
        0.47 * ramp(t, 0, 0.15) +
        0.075 * sin(turn * cast) -
        0.16 * retract;
      c.translate(x, y);
      c.rotate(-lean);
      line("#592e83", 5, [-24, 0], [0, 0]);
      line("#bf8fff", 1.6, [-23, -1.3], [-1, -1.3]);
      line("#ffcf6b", 5, [-24, 0], [-21, 0]);
      line("#fff5df", 4.8, [-6, 0], [0, 0]);
      oval("#ffd063", 0, 0, 2.9);
      glint(0, 0, 4 + 4 * pulse(t, 0.54, 0.09));
      for (let i = 0; i < count; i++) {
        const lift =
          fade(t) * pulse(t, 0.33 + (0.3 * (i + 0.5)) / count, 0.108);
        glyph(i, {
          y: -em * 0.11 * lift,
          scale: 1 + 0.053 * lift,
          rotate: -0.053 * lift,
        });
      }
    },
  },
  {
    id: "mermaid",
    color: "#57efdd",
    duration: 2340,
    words: {
      es: [
        "sirena azul",
        "sirenas del mar",
        "sirenita",
        "sirena del mar",
        "canto de sirena",
        "canto de sirenas",
      ],
      ca: [
        "sirena del mar",
        "cant de sirenes",
        "sireneta",
        "cant de sirena",
        "sirenes del mar",
      ],
      en: ["mermaid", "mermaids", "merfolk"],
      ja: ["人魚", "にんぎょ", "人魚姫", "マーメイド", "にんぎょひめ"],
    },
    draw(p) {
      const { t, ruby, em, ink, accent } = p;
      const { c, shape, line, oval } = stage(p, ruby ? 46 : -19, 70);
      const song = sin(turn * 2 * t),
        curl = sin(turn * (t - 0.2));
      const rise = ramp(t, 0.02, 0.25) * (1 - ramp(t, 0.78, 1));
      oval("#326799", 0, 0, 30, 3);
      shape(
        "#5587a3",
        [-25, 0],
        [-19, -13, -6, -8, 2, -7],
        [8, -4, 11, -1, 12, 0],
      );
      c.save();
      c.translate(-9, -4 + 3 * (1 - rise));
      c.rotate(0.057 * song);
      shape(
        "#ad467e",
        [-9, -16],
        [-10, -31, 7, -29, 8, -18],
        [8, -13, 5, -10, 8, -6],
        [-2, -9, -12, 4, -19, -5],
        [-12, -4, -12, -12, -9, -16],
      );
      shape(
        "#ed5789",
        [-9, -17],
        [-11, -10, -13, -4, -19, -5],
        [-11, 0, -5, -8, -4, -12],
      );
      line("#ffbf95", 3.2, [-1, -11], [-6, -10, -7, -3, -11, -2]);
      line("#ffbf95", 3.2, [3, -11], [9, -6, 11, -9, 13, -12 + 2 * song]);
      oval("#ffbf95", 1, -8, 4, 6);
      shape("#a875fd", [-3, -11], [2, -13, 6, -11], [5, -8], [1, -7], [-3, -9]);
      oval("#ffd272", 1, -10, 1.3);
      c.save();
      c.translate(1, -18);
      c.rotate(-0.17 + 0.16 * song);
      oval("#ffc59d", 0, 0, 7.5, 7);
      shape(
        "#f95b93",
        [-10, 1],
        [-12, -14, 6, -12, 8, -4],
        [5, -3, 2, -5, 1, -6],
        [-1, -2, -5, -3, -10, 1],
      );
      for (const s of [-1, 1])
        line(
          "#432f50",
          1.3,
          [1 + 3 * s - 1, -0.5],
          [1 + 3 * s, 1, 1 + 3 * s + 1, -0.5],
        );
      oval("#812b50", 1, 3.3, 1.2, 1.1 + 0.63 * song);
      for (let i = 0; i < 5; i++)
        oval(
          "#ffdd63",
          -6 + 1.6 * cos((turn * i) / 5),
          -4 + 1.6 * sin((turn * i) / 5),
          1.2,
        );
      c.restore();
      const finY = -6 - 4 * curl;
      shape(
        "#199a9f",
        [-3, -5],
        [5, -8, 13, -2, 20, -4],
        [24, -5, 24, finY + 2, 25, finY],
        [28, finY + 1],
        [27, 6, 12, 4, 2, 2],
        [-3, 1, -5, -1, -3, -5],
      );
      shape(
        accent,
        [-3, -5],
        [7, -8, 12, 1, 25, finY],
        [20, 4, 8, 1, 2, 0],
        [-2, -1, -4, -3, -3, -5],
      );
      line("#ddfff9", 1.1, [1, -3], [3, -1, 5, -3], [7, 0, 9, -2]);
      c.translate(26, finY);
      c.rotate(0.3 * song);
      shape(
        accent,
        [0, 2],
        [-1, -5, -6, -4, -5, -12],
        [1, -10, 2, -7, 1, -2],
        [3, -8, 9, -7, 11, -9],
        [11, -3, 7, 0, 0, 2],
      );
      c.restore();
      for (let i = 0; i < 2; i++) {
        const u = (t * 1.32 + i * 0.5) % 1;
        c.save();
        c.translate(4 + 15 * u, -20 - 10 * u);
        const k = sin(PI * u);
        c.scale(k, k);
        line("#ffdf75", 1.6, [0, 0], [0, -6], [3, -4]);
        oval("#ffdf75", -1, 0, 2, 1.5, -0.4);
        c.restore();
      }
      line("#a7f6ff", 1.5, [-23, 1], [-16, 0, -8, 2], [0, 3, 6, 2]);
      line("#66c9ee", 1.6, [13, 1], [19, 3 + song, 26, 0]);
      ink({ rotate: 0.032 * rise * curl, y: -em * 0.05 * fade(t) * song });
    },
  },
  {
    id: "treasure",
    color: "#ffc061",
    duration: 2560,
    words: {
      es: ["tesoro", "tesoros", "cofre", "cofres"],
      ca: ["tresor", "tresors", "cofre", "cofres"],
      en: ["treasure", "treasures", "loot", "treasure chest"],
      ja: ["宝物", "宝", "宝箱", "たからもの", "たからばこ"],
    },
    draw(p) {
      const { t, em, accent, ink, ruby } = p;
      const { c, shape, line, oval, glint } = stage(p, ruby ? 48 : -18);
      const open = ramp(t, 0.18, 0.38) * (1 - ramp(t, 0.77, 0.89));
      const shake = sin(turn * t * 5) * pulse(t, 0.126, 0.095) * fade(t);
      const jump = ramp(t, 0.29, 0.73),
        flip = sin(PI * jump),
        slam = pulse(t, 0.895, 0.038) * fade(t);
      c.translate(1.7 * shake, 0);
      c.rotate(0.065 * shake);
      c.scale(1 + 0.06 * slam, 1 - 0.09 * slam);
      c.save();
      c.translate(0, -11 - 5 * open);
      c.scale(1, 0.77 + 0.23 * open);
      shape(
        accent,
        [-17, 1],
        [-17, -8, -14, -11, -10, -11],
        [10, -11],
        [16, -11, 17, -8, 17, 1],
      );
      shape(
        "#ab4a3c",
        [-15, -1],
        [-15, -7, -13, -9, -10, -9],
        [10, -9],
        [14, -9, 15, -7, 15, -1],
      );
      for (const x of [-11, 11]) line("#ffd685", 2.7, [x, -8], [x, -1]);
      c.globalAlpha *= open;
      shape("#60233b", [-14, 0], [-14, -8, 14, -8, 14, 0]);
      c.restore();
      c.save();
      c.globalAlpha *= open;
      c.shadowColor = "#ffb23c";
      c.shadowBlur = 0.29 * em;
      for (let i = -2; i <= 2; i++) {
        oval(
          i % 2 ? "#ffc957" : "#ffec86",
          i * 6,
          -12 - (2 - Math.abs(i)),
          4,
          3,
          0.24 * i,
        );
      }
      c.restore();
      shape(
        "#d57c3d",
        [-17, -12],
        [17, -12],
        [16, -1],
        [13, 0],
        [-14, 0],
        [-16, -1],
      );
      shape("#8d393b", [-16, -7], [16, -7], [15, -2], [-15, -2]);
      for (const x of [-12, 12]) line(accent, 3, [x, -11], [x, -2]);
      line("#ffe69d", 2.2, [-16, -12], [16, -12]);
      shape("#ffcb55", [-4, -13], [4, -13], [4, -6], [0, -4], [-4, -6]);
      line("#672437", 2.6, [0, -10], [0, -8]);
      c.save();
      c.globalAlpha *= flip;
      c.translate(-4 + 9 * jump, -14 - 12 * flip);
      c.scale(0.21 + 0.79 * Math.abs(cos(turn * jump)), 1);
      oval("#f39e34", 0, 0, 5.1, 5.4);
      oval("#ffea82", -0.5, -0.6, 4.5, 4.6);
      oval("#ffb934", -0.5, -0.6, 2.9, 3);
      line("#fff3a5", 1.5, [-0.5, -2.1], [-0.5, 0.8]);
      c.restore();
      glint(15, -18, 5 * pulse(t, 0.47, 0.087));
      glint(-17, -13, 4 * pulse(t, 0.63, 0.065));
      ink({
        x: 0.024 * em * shake,
        y: em * (0.054 * slam - 0.045 * flip),
        scale: 1 + 0.045 * flip,
      });
    },
  },
];

const { sin, cos, abs, min, max, exp, PI } = Math;
const turn = 2 * PI;
const sides = [-1, 1];
const plum = "#382644",
  wine = "#8a3556",
  berry = "#ff5978",
  pink = "#ffacb9";
const honey = "#ffc65a",
  sunny = "#ffea91",
  orange = "#ef7845",
  cream = "#fff9e3";
const navy = "#263558",
  lilac = "#9a8bea",
  sky = "#77dcff",
  sea = "#277699";
const teal = "#237466",
  mint = "#76ecc1",
  leaf = "#8bdd75",
  peach = "#ffba81";
const unit = (n) => min(1, max(0, n));
function ease(t, a, b) {
  const k = unit((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const bump = (t, at, width) => exp(-(((t - at) / width) ** 2));
const arch = (t, a, b) => sin(PI * unit((t - a) / (b - a)));

function art(c) {
  function finish(f, s, w) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function path(f, s, w, start, ...points) {
    c.beginPath();
    c.moveTo(...start);
    for (const p of points) {
      if (p.length === 2) c.lineTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if (f) c.closePath();
    finish(f, s, w);
  }
  function line(s, w, ...points) {
    path(null, s, w, ...points);
  }
  function oval(x, y, rx, ry, f, s, w = 2.2, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, turn);
    finish(f, s, w);
  }
  function dot(x, y, r, f, s, w) {
    oval(x, y, r, r, f, s, w);
  }
  function box(x, y, w, h, r, f, s, weight = 2.3) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    finish(f, s, weight);
  }
  function at(x, y, angle = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
  }
  function end() {
    c.restore();
  }
  function heart(x, y, r, f = berry, a = 0, edge = wine) {
    if (r < 0.1) return;
    at(x, y, a, r / 10);
    path(
      f,
      edge,
      1.6,
      [0, -5],
      [-5, -14, -18, -5, 0, 9],
      [18, -5, 5, -14, 0, -5],
    );
    line("#fff4dcbd", 1.8, [-5, -2.3], [-5, -4.6, -3.2, -4.8]);
    end();
  }
  function star(x, y, r, f = honey, angle = 0, edge = "#a9573c") {
    if (r < 0.1) return;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = angle + (i * PI) / 5;
      const h = i % 2 ? 0.54 * r : r;
      pts.push([x + h * sin(a), y - h * cos(a)]);
    }
    path(f, edge, min(2.5, 0.18 * r), ...pts);
  }
  function drop(x, y, r, a = 0, f = sky) {
    if (r < 0.1) return;
    at(x, y, a, r / 4);
    path(f, sea, 1.5, [0, -6], [-13, 9, 13, 9, 0, -6]);
    dot(-1.1, 0.6, 1.35, cream);
    end();
  }
  function bloom(x, y, r, color, angle = 0) {
    at(x, y, angle, r / 11);
    for (let i = 0; i < 6; i++) {
      at(0, 0, (i * PI) / 3);
      oval(0, -6.4, 3.8, 5.8, color, wine, 1.3);
      end();
    }
    dot(0, 0, 5.2, honey, wine, 1.4);
    end();
  }
  function bolt(x, y, s, angle = 0) {
    if (s < 0.01) return;
    at(x, y, angle, s);
    path(
      sunny,
      "#c54d4c",
      2.4,
      [-1, -11],
      [7, -11],
      [1, -2],
      [8, -2],
      [-6, 12],
      [-2, 2],
      [-8, 2],
    );
    end();
  }
  function face(x, y, s, mood, blink = 0, look = 0) {
    at(x, y, 0, s);
    for (const k of sides) {
      const u = k * 7.4;
      if (mood === "ache")
        line(plum, 2.5, [u + k * 2.2, -4], [u - k * 1.5, -1], [u + k * 2.2, 1]);
      else if (mood === "laugh" || mood === "sleep") {
        line(
          plum,
          2.3,
          [u - 3, -1],
          [u, mood === "laugh" ? -6.5 : 2.6, u + 3, -1],
        );
      } else if (mood === "love") heart(u, -1.5, 5.4);
      else {
        if (mood === "sad" || mood === "glare") {
          const dir = mood === "sad" ? 1 : -1;
          line(
            plum,
            2.2,
            [u - 2.8 * k, -6 - 1.6 * dir],
            [u + 3 * k, -6 + 1.6 * dir],
          );
        }
        oval(u + look, -1, 2.3, 3.2 - blink * 2.8, plum);
      }
      if (mood !== "glare") oval(k * 11.6, 3.9, 3.2, 1.8, "#ff7b89");
    }
    if (mood === "laugh" || mood === "ache") {
      oval(0, 5.2, 4.5, 3.4, plum);
      oval(0, 6.7, 2.7, 1.6, berry);
    } else if (mood === "sleep") dot(0, 5, 1.65, plum);
    else if (mood === "flat") line(plum, 2, [-3, 5], [3, 5]);
    else
      line(
        plum,
        2.2,
        [-3.5, 5],
        [0, mood === "sad" || mood === "glare" ? 0.8 : 9, 3.5, 5],
      );
    end();
  }
  function shadow(x, y, w) {
    oval(x, y, w, 2.8, "#3d315364");
  }
  return {
    path,
    line,
    oval,
    dot,
    box,
    at,
    end,
    heart,
    star,
    drop,
    bloom,
    bolt,
    face,
    shadow,
  };
}

export default [
  {
    id: "sad",
    color: "#95bdff",
    duration: 2390,
    words: {
      es: [
        "triste",
        "tristes",
        "tristeza",
        "tristezas",
        "tristemente",
        "me entristece",
      ],
      ca: ["trist", "trista", "tristos", "tristes", "tristesa", "tristament"],
      en: [
        "sad",
        "sadness",
        "sadly",
        "sadder",
        "sorrow",
        "sorrowful",
        "saddest",
      ],
      ja: [
        "悲しい",
        "かなしい",
        "悲しみ",
        "かなしみ",
        "悲しくて",
        "かなしくて",
        "悲しむ",
        "かなしむ",
        "哀しい",
        "哀しみ",
      ],
    },
    scenes: [
      function personalRain({ c, t, fran, ink }) {
        const { path, line, oval } = art(c);
        const slump = ease(t, 0.095, 0.37) - 0.36 * ease(t, 0.734, 0.94);
        const x = -6 + 10 * ease(t, 0.09, 0.86);
        ink({ y: 0.039 * slump, rotate: 0.023 * slump });
        oval(x, 24, 17 + 18 * slump, 3.6, "#62c3efad");
        for (let i = 0; i < 10; i++) {
          const q = (t * 2.6 + i * 0.17) % 1;
          const u = x + (i - 4.5) * 5.2 - 5 * q,
            y = -12 + q * 35;
          line(i % 2 ? "#9feaff" : "#78a1ff", 2.4, [u, y], [u + 0.8, y - 5]);
          if (q > 0.76) oval(u, 24, 16 * (q - 0.76), 1.3, null, "#aff0ff", 1.3);
        }
        fran(x, 5.4 + 4 * slump, 0.74, -0.14 * slump, "sad");
        const y = -10 + 0.84 * sin(9 * t);
        path(
          "#7581bb",
          navy,
          2.4,
          [x - 26, y],
          [x - 36, y - 2, x - 30, y - 13, x - 19, y - 10],
          [x - 13, y - 19, x + 3, y - 18, x + 9, y - 11],
          [x + 21, y - 18, x + 35, y + 1, x + 20, y],
        );
        line("#d5deff", 2.4, [x - 15, y - 11], [x - 9, y - 17, x, y - 12]);
      },
      function wilt({ c, t, ink }) {
        const { path, oval, line, box, bloom, shadow, face } = art(c);
        const droop = ease(t, 0.12, 0.41) + 0.1 * bump(t, 0.45, 0.055);
        const petal = ease(t, 0.378, 0.872);
        const x = 1 + 23 * droop,
          y = -14.6 + 12.6 * droop;
        ink({ y: 0.035 * droop, rotate: 0.037 * droop });
        shadow(0, 24, 22);
        line(teal, 4.8, [-6, 7], [-10, -20, x - 7, -25, x, y]);
        path(
          leaf,
          teal,
          2,
          [-7, 0],
          [-11, -15, -25, -9 + 9 * droop],
          [-20, 2 + 7 * droop, -7, 0],
        );
        path("#ed795e", wine, 2.2, [-21, 8], [9, 8], [5, 23], [-17, 23]);
        box(-24, 4, 36, 7, 3, "#ffa570", wine, 2);
        line("#ffd091", 3, [-15, 14], [-14, 19]);
        bloom(x, y, 12, pink, 0.9 * droop);
        face(x, y, 0.45, "sad");
        oval(
          x + 3 + 13 * petal + 5 * sin(8 * petal),
          y + 6 + 19 * petal,
          3.4,
          5,
          pink,
          wine,
          1.6,
          4.5 * petal,
        );
      },
      function deflate({ c, t, ink }) {
        const { path, line, face, at, end } = art(c);
        const leak = ease(t, 0.137, 0.785),
          wobble = sin(t * 19) * sin(leak * PI);
        ink({ scaleX: 1 - 0.06 * leak, y: 0.032 * leak });
        const x = -5 + 10 * leak + 7 * wobble,
          y = -5 + leak * 13;
        const w = 1 - 0.4 * leak,
          h = 1 - 0.28 * leak;
        line(
          "#fff3c5",
          2.1,
          [x, y + h * 18],
          [x + 18 * wobble, 25, -12, 19, -21, 27],
        );
        at(x, y, 0.15 * wobble, w, h);
        path(
          "#ba88e6",
          plum,
          2.5,
          [0, 17],
          [-17, 14, -27, -21, 0, -22],
          [30, -21, 20, 13, 0, 17],
        );
        path("#a870c7", plum, 2, [0, 15], [5, 21], [-5, 21]);
        line(cream, 3.5, [-13, -8], [-12, -14, -6, -16]);
        face(0, 0, 1.05, "sad", bump(t, 0.519, 0.05));
        end();
        for (let i = 0; i < 3; i++) {
          const q = (t * 2.3 + 0.33 * i) % 1;
          c.save();
          c.globalAlpha *= sin(PI * q) * sin(PI * leak);
          line(
            "#c7e7ff",
            2.6,
            [x + 4 + q * 22, y + h * 20],
            [x + 14 + q * 21, 12, x + 19 + 28 * q, 2 + i * 7],
          );
          c.restore();
        }
      },
      function droopyEars({ c, t }) {
        const { at, end, oval, dot, line, drop } = art(c);
        const f = ease(t, 0.071, 0.384) - 0.4 * ease(t, 0.725, 0.923);
        const sniff = 0.9 * sin(34 * t) * bump(t, 0.64, 0.16);
        at(0, -4 + 6 * f, 0.07 * sin(8 * t));
        for (const s of sides) {
          at(15 * s, -11, s * (0.29 + 1.02 * (1 - f)), s, 1);
          oval(5, 10, 10.5, 19.8, "#914747", plum, 2.7, -0.26);
          line("#e58150", 3.3, [10, 7], [15, 14, 13, 19]);
          end();
        }
        oval(0, 0, 22, 19.6, "#eda668", plum, 2.7);
        oval(7, -3, 10.6, 13, "#bb604c");
        for (const s of sides) {
          const x = s * 9;
          line(plum, 2.7, [x - s * 3, -11], [x + s * 3, -7]);
          oval(x, -1, 4, 5.4, plum);
          dot(x - 1, -3, 1.75, cream);
          line(sky, 2.4, [x - 3, 3], [x, 5, x + 3, 3]);
          if (s < 0)
            drop(
              -11,
              5 + 13 * ease(t, 0.33, 0.695),
              3.7 * arch(t, 0.205, 0.769),
            );
        }
        oval(0, 10, 11.4, 8.8, cream);
        oval(0, 6 + sniff, 5.9, 3.9, plum);
        line(plum, 2, [-4, 15], [0, 11, 4, 15]);
        end();
      },
      function meltdown({ c, t }) {
        const { path, line, oval, dot, face, at, end } = art(c);
        const ooze = ease(t, 0.077, 0.893),
          roll = ease(t, 0.27, 0.68);
        oval(1, 22.5, 11 + 30 * ooze, 4.3, "#ffa1b1", wine, 2);
        path(
          "#ffcd7c",
          "#974f43",
          2.5,
          [-19, -2],
          [15, -2],
          [4, 23],
          [-10, 23],
        );
        for (const n of [0, 1]) {
          line("#cb793d", 2.3, [-14 + n * 10, 4], [-5 + n * 9, 18]);
          line("#cb793d", 2.3, [10 - n * 11, 4], [1 - n * 11, 18]);
        }
        at(-2, -1 + 7 * ooze, 0.07 * ooze, 1 + 0.12 * ooze, 1 - 0.17 * ooze);
        path(
          pink,
          wine,
          2.5,
          [-20, 4],
          [-24, -25, 18, -27, 20, 1],
          [23, 10, 16, 10, 14, 6],
          [13, 11 + 12 * ooze, 6, 14 + 12 * ooze, 6, 7],
          [0, 4, -5, 11, -10, 6],
          [-15, 11, -22, 10, -20, 4],
        );
        line(cream, 2.9, [-14, -7], [-11, -13, -6, -13]);
        face(0, -2, 0.86, "sad");
        end();
        at(5 + 28 * roll, -19.5 + 35.5 * roll * roll + 2 * ooze, 4.8 * roll);
        line(teal, 2.1, [0, 0], [1, -7, 6, -8]);
        dot(0, 0, 5.7, berry, wine);
        dot(-1.7, -1.8, 1.7, cream);
        end();
      },
    ],
  },
  {
    id: "happy",
    color: "#ffda62",
    duration: 2100,
    words: {
      es: [
        "feliz",
        "felices",
        "felicidad",
        "contento",
        "contenta",
        "alegre",
        "alegres",
      ],
      ca: [
        "feliç",
        "feliços",
        "felices",
        "felicitat",
        "content",
        "contenta",
        "alegre",
        "alegres",
      ],
      en: ["happy", "happiness", "happier", "happiest", "cheerful", "joyful"],
      ja: [
        "幸せ",
        "しあわせ",
        "嬉しい",
        "うれしい",
        "嬉しくて",
        "うれしくて",
        "楽しい",
        "たのしい",
        "喜び",
        "よろこび",
      ],
    },
    scenes: [
      function sunshine({ c, t, ink }) {
        const { at, end, dot, line, face, oval } = art(c);
        const bounce = 0.5 + 0.5 * cos(20 * (t - 0.48));
        const scale = 0.84 + 0.16 * ease(t, 0.07, 0.233);
        ink({ y: -0.035 * bounce, scaleX: 0.99 + 0.035 * bounce });
        at(0, 0, 0.13 * sin(t * 11), scale);
        for (let i = 0; i < 12; i++) {
          at(0, 0, (i * PI) / 6 + t * 1.35);
          const r = i % 2 ? 4.4 : 4.8 + 0.9 * bounce;
          oval(0, -22.7, 2.8, r, i % 2 ? orange : honey, "#b95644", 1.5);
          end();
        }
        dot(0, 0, 17.4 + bounce, honey, "#963c43", 2.4);
        dot(-0.5, -1.8, 15.6, sunny);
        line(cream, 2.9, [-12, -7], [-9, -12, -5, -12]);
        face(0, 1 + 1.5 * bounce, 1.07, bounce > 0.28 ? "laugh" : "smile");
        end();
      },
      function partyPopper({ c, t, ink }) {
        const { at, end, path, oval, line, box, star } = art(c);
        const launch = ease(t, 0.166, 0.498),
          snap = bump(t, 0.237, 0.049);
        ink({ rotate: 0.037 * snap, y: -0.043 * snap });
        at(-16 - 5 * snap, 4 + 3.7 * snap, -0.58 + 0.09 * snap);
        path("#ff5972", wine, 2.6, [-34, 0], [4, -14], [4, 14]);
        path(sunny, null, 0, [-27, -1], [-20, -4], [-14, 6], [-20, 4]);
        path(sunny, null, 0, [-13, -7], [-7, -9], [0, 11], [-7, 8]);
        oval(4, 0, 6.7, 14, "#894274", wine, 2.4);
        line("#ffc475", 2.7, [1, -11], [-5, -2, 1, 10]);
        end();
        for (let i = 0; i < 3; i++) {
          const y = -14 + 14 * i + sin(13 * t + i) * 3;
          at(-12, 1, 0, 0.04 + launch * (1 - 0.27 * i), launch + 0.035);
          line(
            [honey, sky, pink][i],
            3.6,
            [0, 0],
            [8, y - 13, 17, y, 28, y - 1],
            [40, y - 2, 37, y - 14, 30, y - 8],
            [24, y - 1, 38, y + 7, 49, y + 1],
          );
          end();
        }
        for (let i = 0; i < 12; i++) {
          const q = unit((t - 0.15 - 0.012 * i) / 0.7);
          const x = -14 + (11 + i * 5.1) * (1 - (1 - q) ** 3);
          const y = -1 + 25 * q * q - (i % 4) * 9.5 * sin(PI * q);
          const size = sin(q * PI);
          at(x, y, i + 6 * q, size);
          if (i % 4 === 2) star(0, 0, 5.8);
          else box(-3, -1.9, 6.3, 3.9, 0.8, [mint, berry, sky, honey][i % 4]);
          end();
        }
      },
      function leapfrog({ c, t, ink }) {
        const { path, at, end, dot, oval, line, face } = art(c);
        const jump = arch(t, 0.17, 0.767),
          squat = bump(t, 0.163, 0.05) + bump(t, 0.77, 0.054);
        const x = -22 + 44 * ease(t, 0.16, 0.777);
        ink({ y: -0.052 * jump + 0.02 * squat });
        for (const s of sides) {
          oval(23 * s, 22, 23, 4.1, "#4899b8");
          at(
            s * 23,
            18 + (s < 0 ? 3 * bump(t, 0.17, 0.07) : 3 * bump(t, 0.78, 0.074)),
            0,
            s,
            1,
          );
          path(
            leaf,
            teal,
            2.3,
            [-22, 1],
            [-12, -8, 15, -5, 20, -1],
            [7, 1],
            [20, 3],
            [7, 7, -13, 6, -22, 1],
          );
          end();
        }
        at(
          x,
          4 - 15 * jump + 4 * squat,
          0.11 * sin(7 * t),
          1 + 0.12 * squat,
          1 - 0.24 * squat,
        );
        for (const s of sides) {
          at(s * 11, 6, -s * 0.52 * jump, s, 1);
          oval(4, 4, 7.6, 4.7, "#5ac978", teal);
          line(teal, 4.1, [4, 5], [10, 6 + 7 * jump]);
          line(leaf, 3.4, [7, 6 + 7 * jump], [13, 6 + 7 * jump]);
          end();
          dot(s * 9, -8, 7.2, leaf, teal, 2.3);
        }
        oval(0, 1, 17.1, 11.7, leaf, teal, 2.3);
        oval(0, 6, 11.2, 6, sunny);
        face(0, -2, 1.08, jump > 0.46 ? "laugh" : "smile");
        end();
      },
      function surpriseBox({ c, t }) {
        const { at, end, box, star, face, oval, shadow } = art(c);
        const open = ease(t, 0.166, 0.404) - ease(t, 0.717, 0.945);
        const spring = bump(t, 0.405, 0.073) - 0.5 * bump(t, 0.5, 0.05);
        shadow(0, 23, 26);
        at(-35 * open, -3 + open - 3 * spring, -1.15 * open, 1 - 0.16 * open);
        for (const s of sides)
          oval(s * 8, -9, 8.6, 5.6, pink, wine, 2, -0.32 * s);
        box(-21, -5, 42, 9, 3, "#ff9679", wine);
        box(-4.5, -5, 9, 9, 1, sunny);
        end();
        at(
          4 * open,
          10 - 18.6 * open - 1.5 * spring,
          0.16 * sin(13 * t),
          0.59 + 0.41 * open,
        );
        star(0, 0, 17.4, sunny);
        face(0, 0, 0.74, "laugh");
        end();
        box(-18, 1, 36, 21, 3, "#f8546e", wine, 2.6);
        box(-4, 2, 8, 19, 1, honey);
        box(-15, 5, 7, 3, 1, pink);
        for (let i = 0; i < 3; i++) {
          const k = arch(t, 0.18 + 0.068 * i, 0.691 + 0.07 * i);
          star(
            18 + 11 * i,
            6 - k * (26 - 9 * i),
            k * 5.8,
            [mint, honey, pink][i],
            t * 4,
          );
        }
      },
      function spinningJoy({ c, t, ink }) {
        const { at, end, path, dot, line, face } = art(c);
        const spin = 5.1 * ease(t, 0.06, 0.886);
        ink({ rotate: 0.024 * sin(5 * spin) });
        line(wine, 6.6, [2, 2], [19, 25]);
        line(honey, 3.1, [2, 2], [19, 25]);
        for (let i = 0; i < 5; i++) {
          at(0, -1, (i * turn) / 5 + spin);
          path(
            [sky, pink, honey, mint, lilac][i],
            plum,
            2,
            [0, 0],
            [-14, -12, -6, -26],
            [10, -25, 17, -13, 0, 0],
          );
          path(
            "#fff4dfac",
            null,
            0,
            [-6, -25],
            [2, -13, 0, 0],
            [-9, -13, -6, -25],
          );
          end();
        }
        dot(0, -1, 10.3, sunny, wine);
        face(0, -1, 0.6, "laugh");
        for (const s of sides) {
          const q = 0.5 + 0.5 * cos(6 * spin + s);
          line(
            cream,
            2.7,
            [s * (29 + 8 * q), -6],
            [s * (34 + 8 * q), 0, s * (31 + 8 * q), 8],
          );
        }
      },
    ],
  },
  {
    id: "feeling",
    color: "#ff9cae",
    duration: 2340,
    words: {
      es: [
        "sentimiento",
        "sentimientos",
        "emoción",
        "emociones",
        "siento",
        "sientes",
        "lo que siento",
        "lo que sientes",
        "me siento",
        "te sientes",
      ],
      ca: [
        "sentiment",
        "sentiments",
        "emoció",
        "emocions",
        "el que sento",
        "el que sents",
        "em sento",
        "et sents",
      ],
      en: [
        "feeling",
        "feelings",
        "emotion",
        "emotions",
        "i feel",
        "you feel",
        "how i feel",
        "how you feel",
      ],
      ja: [
        "気持ち",
        "きもち",
        "想い",
        "感情",
        "感じる",
        "かんじる",
        "感じて",
        "かんじて",
        "このおもい",
        "君への思い",
      ],
    },
    scenes: [
      function innerVoice({ c, t, fran, ink }) {
        const { heart, at, end, line } = art(c);
        const thump =
          bump(t, 0.26, 0.051) +
          bump(t, 0.47, 0.052) +
          0.68 * bump(t, 0.71, 0.064);
        ink({ scale: 1 + 0.037 * thump });
        fran(
          0,
          -3 - thump,
          0.94,
          -0.05 * cos(11 * t),
          t < 0.29 ? "think" : "love",
        );
        heart(0, 12, 11 + 5 * thump);
        for (const s of sides) {
          at(0, 0, 0, s, 1);
          line(
            "#ff9dae",
            2.4,
            [15, 10],
            [23, 10],
            [28, 2 - 7 * thump],
            [34, 16 + 4 * thump],
            [38, 9],
            [48, 9],
          );
          end();
        }
      },
      function moodMeter({ c, t, ink }) {
        const { path, line, dot, face, at, end, box } = art(c);
        const q = ease(t, 0.12, 0.69),
          swing = 0.3 * bump(t, 0.71, 0.071) - 0.12 * bump(t, 0.836, 0.048);
        const a = -1.12 + 2.14 * q + swing;
        ink({ rotate: a * 0.023 });
        path("#6765a3", navy, 3, [-40, 15], [-37, -36, 37, -36, 40, 15]);
        path("#fff1ce", navy, 2, [-33, 13], [-28, -29, 28, -29, 33, 13]);
        for (const n of [-1, 0, 1]) {
          const x = 27 * n,
            y = n ? -2 : -16;
          const lift = bump(a, n, 0.5);
          dot(x, y, 9.8 + lift * 1.7, [sky, honey, pink][n + 1], navy, 2);
          face(x, y, 0.59, ["sad", "flat", "laugh"][n + 1]);
        }
        box(-43, 13, 86, 10, 4, "#67598e", navy);
        at(0, 14, a);
        path(berry, wine, 2, [-4, 0], [0, -21], [4, 0]);
        end();
        dot(0, 14, 6, honey, navy);
        dot(-1, 13, 2.6, cream);
      },
      function changeOfHeart({ c, t, ink }) {
        const { at, end, path, line, drop, face, star } = art(c);
        const rise = ease(t, 0.24, 0.48),
          spring = bump(t, 0.472, 0.071);
        const beat = bump(t, 0.19, 0.072) + 0.72 * bump(t, 0.751, 0.077);
        ink({ y: 0.044 - 0.081 * rise, scale: 1 + 0.046 * spring });
        at(
          0,
          5 - 6 * rise - 1.8 * spring,
          0.12 * sin(12 * t),
          1 + 0.09 * beat,
          0.99 + 0.076 * spring,
        );
        path(
          rise < 0.53 ? "#87c7f4" : "#ff7896",
          rise < 0.53 ? navy : wine,
          2.8,
          [0, -13],
          [-15, -36, -47, -4, 0, 25],
          [47, -4, 15, -36, 0, -13],
        );
        line(cream, 3.1, [-19, -8], [-17, -14, -12, -14]);
        face(
          0,
          -1 + 3 * (1 - rise),
          1.28,
          rise < 0.49 ? "sad" : "laugh",
          1 - abs(1 - 2 * rise),
        );
        end();
        for (const s of sides) {
          const tear = ease(t, 0.052, 0.469);
          drop(
            s * (12 + 17 * tear),
            5 + 17 * tear,
            5 * arch(t, 0.056, 0.505),
            -0.32 * s,
          );
          const joy = arch(t, 0.305, 1.024);
          star(
            s * (26 + 10 * joy),
            -6 - 7 * joy + s * 3,
            8 * joy,
            sunny,
            s * t,
          );
          if (joy > 0.05)
            line(
              honey,
              2.9 * joy,
              [32 * s, 4],
              [(32 + 9 * joy) * s, 4 + 4 * joy],
            );
        }
      },
    ],
  },
  {
    id: "pain",
    color: "#ff755f",
    duration: 2050,
    words: {
      es: [
        "dolor",
        "dolores",
        "duele",
        "duelen",
        "me dolió",
        "te duele",
        "doler",
        "doloroso",
        "dolorosa",
        "me duele",
      ],
      ca: [
        "dolor",
        "dolors",
        "fa mal",
        "em dol",
        "et dol",
        "dolorós",
        "dolorosa",
        "em fa mal",
        "et fa mal",
      ],
      en: [
        "pain",
        "pains",
        "painful",
        "hurt",
        "hurts",
        "hurting",
        "it hurts",
        "ache",
      ],
      ja: [
        "痛い",
        "痛み",
        "いたみ",
        "痛くて",
        "苦しい",
        "くるしい",
        "痛む",
        "胸がいたい",
      ],
    },
    scenes: [
      function soreThumb({ c, t, ink }) {
        const { at, end, box, dot, line, bolt, path } = art(c);
        const pulse =
          bump(t, 0.225, 0.076) +
          bump(t, 0.48, 0.093) +
          0.7 * bump(t, 0.748, 0.109);
        const recoil =
          bump(t, 0.305, 0.065) +
          bump(t, 0.57, 0.075) +
          0.7 * bump(t, 0.838, 0.076);
        ink({ rotate: 0.03 * pulse });
        at(
          -4 + 3 * pulse - 1.5 * recoil,
          0.5 - 4 * pulse + 1.5 * recoil,
          -0.24 + 0.2 * pulse - 0.1 * recoil,
        );
        box(-10, -21, 21, 45, 10, peach, "#963e44", 2.7);
        path(
          peach,
          "#963e44",
          2.2,
          [-6, 23],
          [-14, 21, -22, 10, -17, 5],
          [-13, 2, -7, 9, -4, 10],
          [2, 8, 14, 12, 10, 21],
        );
        box(-21, 17, 34, 8, 3, "#62cbdb", navy);
        box(-12, -14, 25, 13, 4, "#fff6cf", "#a65849");
        box(-5, -13, 11, 11, 2, "#f7ba67");
        for (const k of sides)
          for (const y of [-10, -6]) dot(9 * k, y, 1.1, wine);
        line("#fff0bc", 2, [-5, -17], [0, -19]);
        end();
        for (const s of sides) {
          const flare = s < 0 ? pulse : 0.78 * pulse + 0.42 * recoil;
          bolt(
            s * (22 + 11 * flare),
            -8 - 5 * flare,
            0.28 + 0.83 * flare,
            s * (0.41 + 0.21 * flare),
          );
        }
      },
      function toothache({ c, t }) {
        const { at, end, path, line, face, drop, bolt } = art(c);
        const ouch =
          bump(t, 0.221, 0.085) + bump(t, 0.497, 0.079) + bump(t, 0.787, 0.066);
        at(-2.8 * ouch, 0, -0.07 * ouch);
        path(
          "#f4fbff",
          sea,
          2.8,
          [0, -18],
          [-19, -28, -29, -11, -19, 4],
          [-16, 11, -17, 23, -10, 23],
          [-5, 23, -5, 7, 0, 7],
          [6, 7, 5, 23, 10, 23],
          [17, 23, 16, 11, 20, 0],
          [28, -14, 16, -28, 0, -18],
        );
        path(
          "#83bad4",
          navy,
          2,
          [12, -20],
          [20, -16, 22, -11],
          [15, -7],
          [12, -13],
          [6, -16],
        );
        line("#bbeaf7", 3, [-18, -5], [-19, -12, -14, -14]);
        face(0, -3, 1.02, ouch > 0.47 ? "ache" : "sad");
        end();
        bolt(27 + 5 * ouch, -10, 0.63 + 0.37 * ouch, 0.52);
        drop(-27 - 7 * ouch, 6 * ouch, 5 * ouch, -1.06);
      },
      function prickly({ c, t }) {
        const { path, line, box, face, bolt, at, end } = art(c);
        const reach = ease(t, 0.048, 0.373) - ease(t, 0.537, 0.77);
        const prick = bump(t, 0.435, 0.087),
          wince = bump(t, 0.53, 0.13);
        at(-16, 2, -0.09 * prick);
        path(
          "#62c794",
          teal,
          2.6,
          [-11, 12],
          [-11, 2],
          [-25, 1, -27, -16, -20, -16],
          [-13, -16, -22, -7, -11, -7],
          [-13, -30, 13, -30, 11, -6],
          [20, -5, 12, -15, 19, -16],
          [28, -17, 24, 1, 11, 2],
          [11, 12],
        );
        for (const [x, y] of [
          [-8, -16],
          [2, -20],
          [16, -1],
          [22, -7],
        ])
          line(sunny, 2.1, [x, y], [x + (x < 0 ? -4 : 5), y - 3]);
        face(0, -6, 0.62, prick > 0.24 ? "sad" : "smile");
        box(-16, 10, 32, 13, 4, orange, wine);
        line(honey, 3.1, [-12, 13], [12, 13]);
        end();
        at(27 - 10 * reach, -7 + 11 * wince, -0.55 * wince);
        box(9, -3, 17, 23, 5, lilac, navy);
        path(
          peach,
          wine,
          2.4,
          [14, -2],
          [0, -3],
          [-12, -4, -12, 5, -5, 5],
          [0, 5],
          [-4, 17, 6, 19, 16, 14],
        );
        line("#c26a54", 2, [2, 8], [7, 8]);
        end();
        bolt(11, -15, 0.96 * arch(t, 0.317, 0.687), 0.36);
      },
      function stubbedToe({ c, t, ink }) {
        const { at, end, path, box, line, star, shadow } = art(c);
        const hit = bump(t, 0.395, 0.05),
          recoil = arch(t, 0.401, 0.815);
        const kick = ease(t, 0.083, 0.384) - 0.74 * ease(t, 0.415, 0.726);
        ink({ y: 0.035 * hit - 0.035 * recoil, rotate: -0.035 * recoil });
        shadow(-16, 20, 29);
        box(21, -19, 24, 39, 3, "#97615b", plum, 2.6);
        line("#cf8570", 3.1, [27, -12], [27, 13]);
        line("#79465c", 2.2, [35, -13], [41, 0, 36, 12]);
        at(
          -27 + 27 * kick,
          5 - 10.5 * recoil,
          -0.36 * recoil,
          1 - 0.13 * hit,
          1,
        );
        box(-15, -19, 16, 22, 3, "#a5e8e0", teal);
        line("#2e7799", 3.4, [-14, -12], [0, -12]);
        path(
          berry,
          wine,
          2.5,
          [-19, 11],
          [-18, -6],
          [-2, -6],
          [8, 0],
          [19, -2, 23, 5, 21, 11],
        );
        box(-21, 8, 43, 7, 3, cream, plum, 2);
        line(cream, 2.5, [-4, -2], [-6, 2]);
        line(cream, 2.5, [2, 0], [0, 4]);
        end();
        for (let i = 0; i < 3; i++) {
          const f = arch(t, 0.348 + i * 0.028, 0.82);
          star(
            18 + i * 9 - 13 * f,
            5 - (25 - 4 * i) * f,
            7.6 * f,
            i % 2 ? orange : sunny,
            t * 6 + i,
          );
        }
      },
    ],
  },
  {
    id: "desire",
    color: "#ffa093",
    duration: 2320,
    words: {
      es: [
        "te deseo",
        "me deseas",
        "desearte",
        "desear",
        "deseaba",
        "ansias",
        "ganas de ti",
        "te deseaba",
      ],
      ca: [
        "et desitjo",
        "desitjar",
        "desitjar-te",
        "desitjava",
        "desitges",
        "ganes de tu",
        "em desitges",
      ],
      en: [
        "desire",
        "desires",
        "desired",
        "craving",
        "crave",
        "yearning",
        "longing",
        "yearn for",
      ],
      ja: [
        "欲望",
        "よくぼう",
        "欲しくて",
        "ほしくて",
        "憧れ",
        "あこがれ",
        "君を求めて",
        "きみをもとめて",
      ],
    },
    scenes: [
      function outOfReach({ c, t, ink }) {
        const { at, end, box, path, line, heart, oval, face, shadow } = art(c);
        const reach = ease(t, 0.04, 0.446) - 0.61 * ease(t, 0.55, 0.887);
        const chase = ease(t, 0.33, 0.699);
        ink({ y: -0.034 * reach });
        shadow(-18, 24, 26);
        at(-30 + 12 * reach, 5 - 6 * reach, 0.26 * reach);
        box(-12, 6, 24, 14, 6, "#8d8ae8", navy);
        oval(0, -4, 16.4, 15.8, peach, plum);
        path(
          "#87445c",
          plum,
          2.3,
          [-16, 3],
          [-23, -19, -7, -26, 6, -19],
          [12, -18, 16, -21, 18, -16],
          [18, -10, 14, -9, 9, -10],
          [8, -15],
          [-1, -9],
          [1, -14],
          [-9, -8],
          [-11, 1],
        );
        face(2, -1, 1.05, "love");
        oval(2, 5, 3.9, 3.3, plum);
        oval(2, 6, 2.2, 1.4, berry);
        end();
        for (const s of sides) {
          const x = -6 + 18 * reach + 2 * s,
            y = 8 + 7 * s - 10 * reach;
          const arm = [
            [-26 + 12 * reach + s * 7, 17 - 2 * reach],
            [-13 + 10 * reach, 21 + s * 4, x, y],
          ];
          line(navy, 10.4, ...arm);
          line(lilac, 6.1, ...arm);
          at(x, y, -0.33 * reach);
          path(
            peach,
            wine,
            1.9,
            [-3, 4],
            [-7, 0, -4, -5, 0, -8],
            [4, -11, 6, -7, 3, -4],
            [10, -6, 12, -2, 9, 0],
            [11, 5, 3, 7, -3, 4],
          );
          line("#ba5748", 1.6, [4, 1], [9, 0]);
          end();
        }
        heart(
          29 + 14 * chase,
          1 - 15 * chase + 2.4 * sin(11 * t),
          13.8 + 2 * cos(14 * t),
          berry,
          0.17 * sin(10 * t),
        );
      },
      function hungryCat({ c, t }) {
        const { at, end, path, face, oval, line, dot, drop } = art(c);
        const sniff =
          bump(t, 0.294, 0.068) + bump(t, 0.49, 0.083) + bump(t, 0.697, 0.07);
        at(-24 + 5 * sniff, 2 - 3 * sniff, 0.06 * sniff);
        path(
          "#f1a45d",
          wine,
          2.7,
          [-20, -4],
          [-21, -21],
          [-7, -13],
          [0, -16, 6, -13],
          [19, -21],
          [18, -4],
          [27, 22, -28, 23, -20, -4],
        );
        for (const s of sides) {
          path(pink, null, 0, [11 * s, -11], [16 * s, -15], [15 * s, -8]);
          line(plum, 1.7, [15 * s, 4], [24 * s, 2]);
        }
        face(3, -1, 1.15, "love");
        drop(10, 8 + 9 * ease(t, 0.27, 0.738), 3.3 * arch(t, 0.231, 0.82));
        end();
        oval(27, 14, 23, 6.4, "#bfd8f3", navy);
        oval(27, 12.5, 18, 3.6, cream);
        at(26, 5 - 2 * sniff, -0.05 * sin(12 * t));
        path(
          "#5ac1d1",
          navy,
          2,
          [-14, -2],
          [0, -15, 9, -2, 12, -2],
          [22, -9],
          [21, 8],
          [12, 3],
          [1, 13, -11, 9, -14, -2],
        );
        dot(-7, -1, 2, navy);
        line("#beffea", 2.5, [0, -3], [3, 1, 0, 4]);
        end();
        for (const x of [21, 32]) {
          const v = 5 * sin(14 * t + x);
          line(cream, 2, [x, -8], [x + v, -15, x - v, -17, x, -22]);
        }
      },
      function mothToFlame({ c, t }) {
        const { at, end, path, line, box, oval, dot } = art(c);
        const lean = 5 * sin(t * 17);
        const near = ease(t, 0.024, 0.478) - ease(t, 0.54, 0.91);
        box(13, 5, 24, 19, 4, "#ffc893", wine);
        oval(25, 5, 12, 4, cream, wine);
        line(plum, 3, [25, 4], [24, -5]);
        path(
          "#ff7543",
          "#bd4050",
          2.3,
          [24, 0],
          [3, -4, 26 + lean, -16, 23 + lean, -27],
          [33, -21, 44, -5, 24, 0],
        );
        path(
          sunny,
          null,
          0,
          [24, 0],
          [15, -6, 24, -8, 26, -17],
          [32, -8, 33, -1, 24, 0],
        );
        at(
          -33 + 30 * near,
          5 - 10 * near + 4 * sin(13 * t),
          0.76 + 0.28 * near,
          0.95,
        );
        for (const k of sides) {
          const wing = 0.74 + 0.24 * cos(39 * (t - 0.48));
          at(0, 0, 0, k * wing, 1);
          oval(10, 1, 8.7, 11, "#d97bab", plum, 2, 0.33);
          path(
            "#b2a3ff",
            plum,
            2.2,
            [0, 1],
            [4, -15, 24, -16, 22, -7],
            [20, 2, 10, 3, 0, 1],
          );
          dot(14, -6, 3.6, sunny, wine, 1.3);
          line(lilac, 2, [0, -5], [2, -12, 7, -13]);
          end();
        }
        oval(0, 2, 3.9, 9, "#835577", plum);
        dot(0, -6, 4, cream, plum);
        end();
      },
    ],
  },
  {
    id: "missyou",
    color: "#ddaaf5",
    duration: 2510,
    words: {
      es: [
        "te extraño",
        "te echo de menos",
        "te extrañé",
        "extrañarte",
        "me haces falta",
        "te añoro",
        "te extrañaba",
        "me extrañas",
        "te echaba de menos",
      ],
      ca: [
        "et trobo a faltar",
        "trobar-te a faltar",
        "et trobo molt a faltar",
        "t’enyoro",
        "enyorança",
        "em fas falta",
        "m’enyores",
        "t’enyorava",
      ],
      en: [
        "miss you",
        "missing you",
        "missed you",
        "miss me",
        "miss him",
        "miss her",
        "miss us",
        "missed me",
        "missing me",
      ],
      ja: [
        "会いたい",
        "あいたい",
        "逢いたい",
        "会いたくて",
        "あいたくて",
        "恋しい",
        "こいしい",
        "逢いたくて",
        "会いたかった",
        "あいたかった",
      ],
    },
    scenes: [
      function keepsake({ c, t, fran }) {
        const { at, end, box, oval, dot, heart, line, drop } = art(c);
        const hug = ease(t, 0.13, 0.51),
          sigh = ease(t, 0.542, 0.845);
        const x = 23 - 17 * hug,
          y = -2 + 7 * hug + 3 * sigh;
        fran(-21 + 5 * hug, 2 + 2.8 * sigh, 1.11, 0.05 + 0.22 * hug, "sad");
        at(x, y, 0.19 - 0.45 * hug, 1 - 0.1 * hug);
        box(-16, -18, 32, 37, 3, cream, wine);
        box(-12, -14, 24, 23, 1, "#828ddd");
        for (const s of sides) {
          oval(5 * s, 5, 6, 4, s < 0 ? berry : navy);
          dot(s * 5, -1.7, 5.4, s < 0 ? wine : plum);
          dot(s * 5, 0, 4.2, peach);
        }
        heart(0, -8, 5.2);
        for (const s of sides)
          oval(s * 15, 8, 4.9, 6, peach, wine, 1.9, s * 0.22);
        end();
        const arm = [
          [-28 + 6 * hug, 15],
          [-14, 25, x - 14, y + 12 * hug + 6 * (1 - hug)],
        ];
        line(navy, 11, ...arm);
        line("#7186b9", 6.1, ...arm);
        oval(x - 13, y + 12 * hug + 6 * (1 - hug), 5.8, 5, peach, wine);
        drop(
          -31 + 6 * hug - 4 * sigh,
          1 + 18 * sigh,
          4.5 * arch(t, 0.273, 0.927),
        );
      },
      function separatedBoats({ c, t, ink }) {
        const { at, end, path, line, heart, oval } = art(c);
        const apart = ease(t, 0.122, 0.823);
        ink({ scaleX: 1 + 0.055 * apart });
        for (const s of sides) {
          const x = s * (15 + apart * 21),
            y = 6 + 2 * sin(t * 15 + s);
          oval(x, y + 10, 17, 2.8, "#58b9f4a3");
          at(x, y, 0.14 * sin(13 * t + s), s, 1);
          path(cream, navy, 2, [-13, 0], [-4, -13], [10, 1]);
          path(
            s === 1 ? "#ff819d" : sky,
            navy,
            2.4,
            [-16, -4],
            [0, 1],
            [17, -5],
            [11, 8],
            [-10, 8],
          );
          line(navy, 1.7, [0, 1], [-9, 7]);
          end();
        }
        const height = arch(t, 0.07, 0.957);
        heart(0, -8 - 9 * apart, 10 * height, pink, 0.19 * sin(15 * t));
        for (let i = 0; i < 4; i++) {
          const x = -43 + 23 * i;
          line(
            sky,
            2.4,
            [x, 21],
            [x + 6, 17 + 3 * sin(11 * t + i), x + 15, 21],
          );
        }
      },
      function vacantSeat({ c, t, ink }) {
        const { at, end, box, line, dot, oval, face, heart, drop } = art(c);
        const part = ease(t, 0.19, 0.73);
        const reach = ease(t, 0.18, 0.48) - ease(t, 0.51, 0.78);
        const sigh = ease(t, 0.52, 0.79);
        const lift = ease(t, 0.14, 0.53);
        const away = ease(t, 0.49, 0.85);
        const left = -18 - 8 * part;
        const right = 18 + 23 * part;
        ink({
          x: -0.026 * part,
          y: -0.037 * reach + 0.026 * sigh,
          rotate: -0.018 * reach,
        });
        for (const side of sides) {
          const empty = side > 0;
          at(
            empty ? right : left,
            empty ? -4 * arch(t, 0.19, 0.73) : 1,
            empty ? 0.14 * arch(t, 0.19, 0.73) : 0,
            empty ? 1 - 0.21 * part : 1,
            1,
          );
          box(-15, -18, 30, 39, 7, "#68375c", plum);
          box(-14, -18, 28, 29, 7, "#c54968", plum);
          line("#ff95a3", 2.4, [-10, -10], [-10, -14, -5, -14]);
          box(-18, 7, 36, 12, 4, "#fe7881", plum);
          for (const k of sides)
            line("#8f5069", 4.2, [10 * k, 20], [10 * k, 24]);
          end();
        }
        at(left, 1);
        oval(2 * reach, 5, 11, 10, "#7774bf", plum);
        for (const k of sides) oval(k * 7, 14, 5.2, 4.2, peach, plum);
        at(
          6 * reach - sigh,
          -7 - 4 * reach + 5 * sigh,
          -0.22 * reach + 0.31 * sigh,
        );
        for (const k of sides) dot(k * 10, -9, 5, peach, plum);
        oval(0, 0, 15, 13, "#ffd08c", plum, 2.6);
        face(1, 0, 0.9, "sad", bump(t, 0.69, 0.048), 1.3);
        end();
        const paw = [9 + 21 * reach, 9 - 10 * reach];
        for (const [color, weight] of [
          [plum, 12],
          [peach, 7.5],
        ]) {
          line(color, weight, [8, 8], [13 + 10 * reach, 11, ...paw]);
        }
        dot(...paw, 5, peach, plum, 1.8);
        drop(
          9 - 5 * sigh,
          -2 + 20 * ease(t, 0.62, 0.87),
          4.8 * arch(t, 0.55, 0.9),
          -0.22,
        );
        end();
        const x = 18 - 7 * lift + 32 * away;
        const y = -3 - 12 * lift - 8 * away;
        const size = 9 + 3.8 * lift - 7 * away + 1.3 * bump(t, 0.39, 0.055);
        heart(x, y, size, "#ff608b", -0.23 * lift + 0.54 * away, cream);
      },
      function noMail({ c, t }) {
        const { box, at, end, path, line, oval, heart, face, drop } = art(c);
        const open = ease(t, 0.11, 0.353) - ease(t, 0.76, 0.945);
        const lean = ease(t, 0.05, 0.385) - ease(t, 0.475, 0.742);
        const letDown = ease(t, 0.312, 0.544);
        at(-14, 0, 0, 0.97);
        box(-18, -1, 11, 27, 2, "#ce8557", wine);
        line("#ffbf79", 2.3, [-15, 10], [-15, 21]);
        path(
          "#68b1d1",
          navy,
          2.6,
          [-33, 6],
          [-33, -13],
          [-33, -22, -26, -22],
          [1, -22],
          [13, -22, 14, -13, 14, 6],
        );
        line("#b1ebec", 3.5, [-26, -16], [-8, -16]);
        box(-4, -19, 21, 25, 7, navy, sea);
        at(-22, -6, 1.34 * open);
        line(wine, 3.6, [0, 0], [0, -17]);
        box(-1, -20, 12, 7, 1, berry, wine, 1.8);
        end();
        at(5, 5, 2.07 * open);
        box(-10, -25, 21, 25, 7, "#5196c0", navy);
        line("#ace0fa", 2.7, [-4, -20], [3, -20]);
        end();
        oval(-22, -6, 3, 3, honey, wine);
        end();
        at(35 - 9 * lean, 1 - 5 * lean + 4 * letDown, -0.19 * lean);
        oval(0, 10, 11, 11, "#d28570", plum);
        for (const s of sides) {
          const tilt = s * (0.29 + 1.18 * letDown);
          oval(
            s * (7 + 7 * letDown),
            -13 + 8 * letDown,
            5.7,
            13.1,
            cream,
            plum,
            2.2,
            tilt,
          );
          oval(
            s * (7 + 7 * letDown),
            -13 + 8 * letDown,
            2.3,
            8,
            pink,
            null,
            0,
            tilt,
          );
        }
        oval(0, 0, 15.6, 13.6, cream, plum, 2.4);
        face(
          -2,
          0.3,
          0.91,
          letDown > 0.25 ? "sad" : "smile",
          bump(t, 0.584, 0.066),
          -1,
        );
        heart(0, 16, 5.5 + 1.3 * sin(21 * t));
        drop(-11, 3 + 15 * ease(t, 0.504, 0.829), 4.6 * arch(t, 0.37, 0.92));
        end();
      },
      function waitingByTheDoor({ c, t, ink }) {
        const { at, end, oval, line, dot, heart, box, drop, shadow } = art(c);
        const alert = ease(t, 0.065, 0.255) - ease(t, 0.29, 0.612);
        const wait = ease(t, 0.311, 0.636);
        const wag = sin(33 * t) * alert;
        ink({ y: 0.032 * wait - 0.034 * alert });
        shadow(0, 23, 49);
        box(11, -26, 34, 49, 6, "#bf7353", "#683446", 2.6);
        box(16, -21, 24, 40, 4, "#8a4950", "#723646", 2);
        box(18, -19, 20, 35, 3, "#e99059");
        dot(19, 1, 3.6, sunny, wine);
        line(honey, 3.3, [8, 22], [48, 22]);
        at(-18, 0);
        for (const [colour, width] of [
          [plum, 9],
          ["#d68051", 5],
        ]) {
          line(
            colour,
            width,
            [-10, 13],
            [-18, 22, -29, 14, -31 + 3 * wag, 4 + 8 * wait + 6 * wag],
          );
        }
        oval(-4, 8, 14, 14.8, "#d68051", plum);
        for (const s of sides) oval(3 + s * 9, 20, 7, 4.4, cream, plum);
        box(-12, 6 + 6 * wait, 27, 6.7, 3.2, berry, wine);
        heart(5, 10 + 4 * wait, 5.4, sunny);
        at(
          4 + 4 * alert,
          -6 - 4 * alert + 10 * wait,
          -0.24 * alert + 0.18 * wait,
        );
        oval(0, 0, 16, 14.7, "#f8b66d", plum, 2.5);
        for (const s of sides) {
          oval(
            s * (15.4 + 2 * alert) - 1,
            -1 - 9 * alert,
            5.2,
            10,
            "#a55547",
            plum,
            2,
            -s * (0.21 + 0.48 * alert),
          );
          const x = 2 + 5.2 * s;
          oval(x, -2, 2.7, 3.4, plum);
          dot(x + 0.7, -3.3, 1.2, cream);
          line(
            plum,
            2.1,
            [x - 2 * s, -8 + alert * 3],
            [x + 3 * s, -6 - alert * 2],
          );
        }
        oval(4, 6, 9.7, 6.3, cream);
        oval(5, 3, 4.3, 2.9, plum);
        line(plum, 1.9, [2, 10], [5, 6 - 3 * wait, 8, 10]);
        drop(-5, 3 + 12 * ease(t, 0.5, 0.851), 4.2 * arch(t, 0.38, 0.936));
        end();
        end();
        heart(28, -10, 7.4 + 1.5 * sin(13 * t), berry, 0, cream);
      },
    ],
  },
  {
    id: "sorry",
    color: "#ffb4a1",
    duration: 2140,
    words: {
      es: [
        "lo siento",
        "lo siento mucho",
        "disculpa",
        "disculpas",
        "discúlpame",
        "pido perdón",
        "te pido perdón",
      ],
      ca: [
        "ho sento",
        "em sap greu",
        "ho sento molt",
        "disculpa’m",
        "disculpes",
        "demano perdó",
        "em sap molt greu",
        "et demano perdó",
      ],
      en: [
        "sorry",
        "apologies",
        "apologize",
        "apologise",
        "so sorry",
        "my apologies",
        "apology",
      ],
      ja: [
        "ごめん",
        "ごめんね",
        "ごめんなさい",
        "すみません",
        "すまない",
        "申し訳ない",
        "もうしわけない",
        "ごめんよ",
        "ごめんな",
      ],
    },
    scenes: [
      function deepBow({ c, t, ink }) {
        const { at, end, oval, dot, line, drop, shadow } = art(c);
        const bow = ease(t, 0.095, 0.374) - ease(t, 0.654, 0.886);
        ink({ y: 0.041 * bow, scaleY: 1 - 0.042 * bow });
        shadow(0, 23, 24);
        oval(0, 9 - bow * 4, 16, 13, "#62c2c8", navy);
        for (const s of sides) {
          oval(11 * s, 20, 7.6, 4.5, "#cd8159", plum);
          oval(
            (14 - 9 * bow) * s,
            11 + 6 * bow,
            5,
            8.7,
            peach,
            plum,
            2.1,
            0.59 * s,
          );
        }
        at(0, -5 + 9 * bow, 0, 1 + 0.17 * bow, 1 - 0.06 * bow);
        for (const s of sides) {
          dot(s * 14, -13 + 3 * bow, 6.9, "#ca775b", plum, 2.5);
          dot(s * 14, -13 + 3 * bow, 3.4, pink);
        }
        oval(0, 0, 18.5, 15.8, "#e7a067", plum, 2.5);
        const y = 8 * bow;
        oval(0, y + 4, 8, 5.5 - bow * 2, cream);
        oval(0, y + 2.3, 3.1, 2.3, plum);
        for (const s of sides) {
          line(plum, 2.35, [s * 6, y - 1.8], [s * 9, y - 0.3, s * 12, y - 3]);
          line(plum, 2.1, [s * 5, y - 6], [s * 10, y - 4.5]);
        }
        end();
        const slip = ease(t, 0.32, 0.68);
        drop(
          24 + bow * 6 + 5 * slip,
          -13 + 10 * bow + 20 * slip,
          5.7 * bow * (1 - ease(t, 0.62, 0.74)),
          0.45 * (1 - slip),
        );
        for (const s of sides)
          line(
            honey,
            2.7,
            [s * 24, -16 - 4 * bow],
            [s * (25 + 4 * bow), -16 - 9 * bow],
          );
      },
      function bowToTheOwner({ c, t, ink }) {
        const { at, end, path, dot, box, line, oval, drop, face, shadow } =
          art(c);
        const bow =
          ease(t, 0.19, 0.46) -
          0.75 * ease(t, 0.55, 0.74) +
          0.47 * ease(t, 0.74, 0.86);
        const pardon = ease(t, 0.56, 0.76),
          wobble = sin(26 * t) * (1 - pardon);
        ink({ y: 0.048 * bow, rotate: 0.032 * bow });
        shadow(1, 26, 54);
        const wheel = 19 + 6 * ease(t, 0.09, 0.39);
        dot(wheel, 23 - 6 * arch(t, 0.13, 0.33), 5, "#8795b1", navy, 1.8);
        dot(wheel, 23 - 6 * arch(t, 0.13, 0.33), 1.9, cream);
        at(8, 22, 0.25, 0.82);
        box(-13, -6, 27, 10, 4, berry, wine, 1.6);
        path(sky, berry, 3, [-10, -5], [-7, -12], [3, -12], [7, -5]);
        dot(-6, 4, 5.2, navy);
        dot(-6, 4, 2.3, cream);
        end();
        at(41, 1 + wobble + 2 * bump(t, 0.77, 0.05), -0.1);
        box(-12, 3, 24, 19, 6, mint, teal);
        for (const s of sides) {
          dot(s * 10, -15, 7, "#974637", plum);
          dot(s * 12, 10, 4.7, peach, plum, 1.7);
        }
        dot(0, -5, 16, "#974637", plum);
        oval(0, -2, 15, 13, peach);
        path(
          "#974637",
          null,
          0,
          [-15, -10],
          [-4, -18, 15, -10],
          [9, -4, 3, -11],
          [-5, -5, -15, -9],
        );
        face(-1, -2, 0.91, pardon < 0.5 ? "sad" : "smile", 0, -1.1);
        drop(-10, 5 + 7 * ((t * 3) % 1), 3.7 * (1 - pardon));
        end();
        line(navy, 9, [-42, 14], [-45, 23]);
        line(navy, 9, [-36, 14], [-34, 23]);
        at(-40, 16, bow * 0.59 + 0.04);
        box(-11, -19, 23, 22, 5, lilac, navy);
        line("#d3cdfb", 6, [0, -10], [6, -1], [15, -5]);
        dot(0, -26, 16, plum);
        oval(2, -23, 14.7, 12.6, peach);
        path(
          plum,
          null,
          0,
          [-13, -25],
          [-12, -42, 15, -39, 16, -29],
          [9, -33],
          [5, -27],
          [4, -31],
        );
        face(5, -23, 0.82, bow > 0.46 ? "sleep" : "sad", 0, 1);
        drop(-17, -22 + 5 * bow, 4, -0.3);
        end();
        at(-19 + 7 * bow, -2 + 7 * bow, 0.04 + 0.14 * bow, 0.9);
        line(navy, 9, [-18, 9], [-12, 11], [-5, 7]);
        line(lilac, 5.4, [-18, 9], [-12, 11], [-5, 7]);
        for (const s of sides) {
          at(0, 2, 0.19 * s, s, 1);
          path(
            peach,
            plum,
            1.8,
            [0, 5],
            [0, -8],
            [1, -14, 5, -11, 5, -6],
            [9, 1, 7, 6],
            [3, 7],
          );
          box(1, 4, 8, 5, 1.5, lilac, navy, 1.6);
          end();
        }
        end();
      },
      function whoops({ c, t }) {
        const { at, end, path, face, drop, oval, line, shadow } = art(c);
        const tip = ease(t, 0.129, 0.394),
          startle = bump(t, 0.399, 0.084);
        const hide = ease(t, 0.454, 0.776) - 0.69 * ease(t, 0.776, 0.946);
        shadow(0, 23, 45);
        at(-18, -2 - 4 * startle + 7 * hide, -0.16 * startle);
        path(
          "#dea588",
          plum,
          2.5,
          [-16, -1],
          [-18, -18],
          [-6, -11],
          [1, -14, 7, -11],
          [16, -18],
          [16, 1],
          [22, 21, -22, 21, -16, -1],
        );
        face(1, 1, 1, "sad", 0.98 * hide, 1.2);
        for (const s of sides)
          oval(
            s * (12 - 4 * hide),
            16 - 13 * hide,
            5.2,
            7.3,
            peach,
            plum,
            2,
            0.28 * s,
          );
        end();
        drop(-38, -13 - 4 * startle, 5 * arch(t, 0.217, 0.801), -0.66);
        at(
          14 + tip * 10,
          7 + 0.9 * tip - 5 * arch(t, 0.125, 0.424),
          1.39 * tip,
        );
        oval(12, 0, 7, 7, null, sea, 4);
        path(
          "#b2e2f4",
          navy,
          2.4,
          [-11, -10],
          [11, -10],
          [9, 9],
          [5, 12, -7, 12, -9, 9],
        );
        oval(0, -10, 11.2, 3.6, "#843e44", navy);
        line(cream, 2.8, [-6, -4], [-5, 5]);
        end();
        oval(36, 21, 15 * tip, 4.5 * tip, "#bb745a", wine);
        for (const s of sides)
          drop(
            34 + (s + 1) * 6,
            18 - startle * (11 + s * 4),
            3.5 * startle,
            s * 0.57,
            "#c58257",
          );
      },
    ],
  },
  {
    id: "forgive",
    color: "#96edc5",
    duration: 2490,
    words: {
      es: [
        "perdona",
        "perdóname",
        "perdonar",
        "te perdono",
        "perdonarte",
        "perdón",
        "me perdonas",
      ],
      ca: [
        "perdona",
        "perdona’m",
        "perdonar",
        "et perdono",
        "perdonar-te",
        "perdó",
        "em perdones",
      ],
      en: [
        "forgive",
        "forgiveness",
        "forgiven",
        "forgiving",
        "forgave",
        "forgive me",
      ],
      ja: [
        "許して",
        "ゆるして",
        "許す",
        "ゆるす",
        "許せる",
        "ゆるせる",
        "許した",
        "ゆるした",
        "許される",
        "ゆるされる",
      ],
    },
    scenes: [
      function makeUp({ c, t, ink }) {
        const { at, end, face, oval, dot, line, heart, shadow } = art(c);
        const close = ease(t, 0.12, 0.45),
          squeeze = bump(t, 0.49, 0.079) + 0.7 * bump(t, 0.74, 0.065);
        const space = 29 - 14 * close - 1.3 * squeeze;
        const lift = -3 * close - 2 * squeeze;
        ink({ scaleX: 1 - 0.04 * squeeze, y: 0.031 * close });
        shadow(0, 23, 37);
        for (const s of sides) {
          const fur = s < 0 ? "#edac61" : "#b1c6fb";
          at(s * space, 0, 0, -s, 1);
          oval(0, 11, 13, 12, s < 0 ? berry : teal, plum);
          oval(-7, 20, 7, 4.7, fur, plum);
          at(0, -4 + lift + (s > 0 ? 4 * arch(t, 0.06, 0.41) : 0), 0.2 * close);
          for (const k of sides) {
            dot(k * 11, -10, 5.9, fur, plum);
            dot(k * 11, -10, 2.8, pink);
          }
          oval(0, 0, 15.8, 13.7, fur, plum);
          oval(2, 4, 7.2, 4.3, cream);
          face(
            1,
            0.5,
            0.91,
            close < 0.75 ? (s < 0 ? "glare" : "sad") : "laugh",
            0,
            1.2,
          );
          end();
          end();
        }
        for (const s of sides) {
          const reach = ease(t, 0.21, 0.47);
          const paw = [
            s * (space + 9 - 33 * reach),
            17 - 9 * reach + 3.7 * s * reach,
          ];
          const arm = [
            [s * (space + 10), 8],
            [s * (space + 4), 16 + 3 * s * reach, ...paw],
          ];
          line(plum, 11.2, ...arm);
          line(s < 0 ? "#edac61" : "#b1c6fb", 6.7, ...arm);
        }
        heart(
          0,
          -16 - 5 * close,
          (8.4 + 2.3 * squeeze) * ease(t, 0.29, 0.427),
          berry,
          -0.1,
          cream,
        );
      },
      function forgivenPup({ c, t, ink }) {
        const { at, end, line, box, path, heart, oval, dot, shadow } = art(c);
        const pet = ease(t, 0.122, 0.389) - 0.47 * ease(t, 0.721, 0.94);
        const relief = ease(t, 0.33, 0.531);
        const wag = relief * sin(37 * t);
        const rub = pet * cos(24 * t);
        ink({ y: 0.023 * pet - 0.043 * relief, rotate: 0.013 * wag });
        shadow(1, 24, 48);
        at(30, 14, -0.09);
        path(
          "#ee627a",
          wine,
          2.4,
          [-15, 6],
          [-16, -2],
          [-11, -3],
          [-9, 1],
          [-4, -6],
          [1, -3],
          [5, -10],
          [19, -12, 22, 0, 20, 6],
        );
        path(
          cream,
          wine,
          2.1,
          [-17, 4],
          [21, 4],
          [21, 11, 14, 10],
          [-13, 10],
          [-18, 10, -17, 4],
        );
        line(pink, 2.9, [7, -6], [15, -5, 15, -1]);
        path(berry, wine, 1.9, [-22, 5], [-26, -1], [-19, -3]);
        dot(-17, -8, 2.1, pink);
        end();
        at(-18, 8 - 4 * relief + rub);
        for (const [colour, width] of [
          [plum, 9],
          ["#f3ad5c", 5],
        ]) {
          line(
            colour,
            width,
            [-10, 9],
            [-21, 18, -27, 5, -30 + 5 * wag, -1 + 8 * wag],
          );
        }
        oval(0, 9, 13, 10.7, "#dd8858", plum);
        for (const s of sides) oval(s * 8, 14, 6.7, 4.2, cream, plum);
        at(1, -3 + 3 * (1 - relief), 0.065 * rub + 0.16 * (1 - relief));
        oval(0, 0, 17.4, 14.9, "#ffbc6b", plum, 2.6);
        for (const s of sides) {
          oval(
            16 * s,
            -3 - 5 * relief,
            6.3,
            10.9,
            "#a65144",
            plum,
            2.3,
            -s * (0.22 + 0.65 * relief + 0.1 * wag),
          );
          if (relief < 0.52) {
            line(plum, 2.4, [s * 4, -9], [s * 10, -6]);
            oval(s * 7, -1.6, 2.9, 3.9, plum);
            dot(s * 7 + 1, -3, 1.4, cream);
          } else {
            line(plum, 2.6, [s * 7 - 3, -1], [s * 7, -8, s * 7 + 3, -1]);
            oval(s * 11, 3, 3.4, 1.9, "#fc7a7a");
          }
        }
        oval(0, 6, 9.2, 6.6, cream);
        oval(0, 3, 4.5, 3, plum);
        if (relief < 0.52) line(plum, 2.1, [-3, 10], [0, 6, 3, 10]);
        else oval(0, 10, 3.9, 3 + 3.1 * relief, berry, wine, 1.8);
        end();
        end();
        at(
          -35 + 14 * pet + 5 * rub,
          -21 + 8 * pet + 1.3 * rub,
          0.19 * (1 - pet),
        );
        box(-21, -6, 16, 13, 3, mint, navy);
        path(
          peach,
          wine,
          2.2,
          [-7, -4],
          [2, -11, 15, -7, 21, -3],
          [25, 1, 22, 5, 18, 4],
          [9, 1],
          [3, 5, -2, 6, -7, 5],
        );
        line("#a85348", 1.8, [9, 1], [15, 0]);
        end();
        heart(
          15 + 6 * relief,
          -10 - 8 * relief,
          10.3 * ease(t, 0.357, 0.482) + 1.5 * bump(t, 0.61, 0.073),
          berry,
          0.18,
          cream,
        );
      },
    ],
  },
  {
    id: "forget",
    color: "#b2c6ed",
    duration: 2420,
    words: {
      es: [
        "olvidar",
        "olvidarte",
        "olvidarme",
        "olvidé",
        "olvidas",
        "olvides",
        "olvido",
        "olvidado",
        "te olvidé",
        "olvídame",
      ],
      ca: [
        "oblidar",
        "oblidar-te",
        "oblidar-me",
        "oblido",
        "oblides",
        "oblidis",
        "oblit",
        "oblidat",
        "oblida’m",
      ],
      en: [
        "forget",
        "forgets",
        "forgot",
        "forgotten",
        "forgetting",
        "forget me",
        "forget you",
      ],
      ja: [
        "忘れる",
        "わすれる",
        "忘れて",
        "わすれて",
        "忘れた",
        "わすれた",
        "忘れたい",
        "わすれたい",
        "忘れない",
        "わすれない",
        "忘れられない",
        "わすれられない",
      ],
    },
    scenes: [
      function erasedPhoto({ c, t, ink }) {
        const { at, end, box, dot, path, line } = art(c);
        const x = -32 + ease(t, 0.1, 0.778) * 65;
        const y = -3 + 7 * cos(31 * t);
        ink({ x: 0.014 * sin(31 * t) });
        at(0, 0, -0.08);
        box(-33, -22, 66, 44, 4, cream, plum);
        c.save();
        c.beginPath();
        const edge = min(28, x + 3);
        c.rect(edge, -17, 28 - edge, 30);
        c.clip();
        box(-28, -17, 56, 30, 1, "#b3d9f6");
        dot(16, -9, 5.4, honey);
        path(
          "#337977",
          null,
          0,
          [-28, 12],
          [-13, -11],
          [2, 5],
          [11, -3],
          [28, 12],
        );
        path(mint, null, 0, [-20, 13], [-2, 1], [11, 4], [16, 0], [28, 13]);
        c.restore();
        at(x, y, 0.46);
        box(-9, -12, 18, 24, 3, pink, wine);
        box(-9, -12, 18, 11, 3, "#4e8fcb", navy);
        line(cream, 2.5, [-5, -7], [2, -7]);
        end();
        for (let i = 0; i < 5; i++) {
          const k = (t * 3 + i / 5) % 1;
          dot(x - 19 * k, 12 + i, sin(k * PI) * 2.3, i % 2 ? pink : lilac);
        }
        end();
      },
      function trainOfThought({ c, t }) {
        const { at, end, path, dot, box, oval, face, line } = art(c);
        const fade = ease(t, 0.304, 0.636),
          puzzled = ease(t, 0.44, 0.784);
        const blink = bump(t, 0.521, 0.048) + bump(t, 0.677, 0.036);
        at(-25, 4 - 2 * bump(t, 0.29, 0.1), -0.23 * puzzled);
        box(-13, 10, 26, 10, 5, "#a283ce", navy);
        oval(0, -1, 16.2, 15.1, peach, plum);
        path(
          "#7c4962",
          plum,
          2,
          [-15, -2],
          [-21, -21, -4, -22, 3, -17],
          [19, -21, 21, -2, 13, -2],
          [7, -7],
          [0, -4],
          [1, -10],
          [-10, -3],
        );
        face(0, 1, 0.93, puzzled < 0.12 ? "flat" : "sad", blink, 1);
        end();
        const evaporate = ease(t, 0.636, 0.922);
        for (let i = 0; i < 2; i++)
          dot(-5 + 6 * i, 1 - 6 * i, (2.3 + i) * (1 - evaporate), cream);
        at(
          24 + 4 * evaporate,
          -7 - 4 * evaporate,
          0.12 * evaporate,
          0.8 + 0.2 * ease(t, 0.08, 0.3),
        );
        c.globalAlpha *= 1 - evaporate;
        path(
          cream,
          "#9780cb",
          2.3,
          [-14, 11],
          [-29, 8, -22, -10, -14, -8],
          [-8, -26, 6, -14, 6, -10],
          [19, -15, 26, -3, 20, 3],
          [24, 14, 7, 16, 3, 13],
          [-1, 16, -9, 17, -14, 11],
        );
        c.globalAlpha *= 1 - fade;
        oval(0, -2, 10, 10.5, "#6a4878", plum, 1.9);
        dot(7, -9, 5.1, "#6a4878", plum, 1.8);
        line(berry, 2.2, [3, -9], [8, -6]);
        oval(0, 0, 8.8, 8, peach);
        path(
          "#6a4878",
          null,
          0,
          [-10, -1],
          [-8, -15, 7, -13, 10, -1],
          [4, -5],
          [-1, -3],
          [0, -6],
        );
        face(0, 1, 0.59, "smile");
        end();
        const shock = arch(t, 0.469, 0.932);
        if (shock > 0.01)
          for (const s of sides)
            line(honey, 2.6, [-44, -9 + 5 * s], [-44 - 8 * shock, -9 + 10 * s]);
      },
      function leftBehind({ c, t, fran }) {
        const { at, end, box, line, dot, oval, path } = art(c);
        const walk = ease(t, 0.025, 0.45),
          turnBack = ease(t, 0.48, 0.68);
        const step = sin(4 * PI * walk),
          check = ease(t, 0.31, 0.45);
        const pat = bump(t, 0.425, 0.045) + bump(t, 0.535, 0.046);
        const empty = ease(t, 0.53, 0.68),
          startle = bump(t, 0.62, 0.08);
        box(-51, 7, 40, 18, 3, "#b9634d", wine);
        box(-54, 2, 46, 8, 2, "#f3a86e", wine);
        box(-47, 12, 32, 10, 2, "#dd8864", wine, 1.6);
        dot(-31, 17, 2.9, sunny, wine, 1.4);
        oval(-32, 3, 17, 1.9, "#a85644");
        for (const [paint, weight] of [
          [wine, 7.7],
          [honey, 4.3],
        ]) {
          dot(-41, -6, 6.5, null, paint, weight);
          line(paint, weight, [-34, -6], [-16, -6], [-16, 0]);
          line(paint, weight, [-23, -6], [-23, -1]);
        }
        line(sunny, 1.6, [-32, -7], [-17, -7]);
        const x = 5 + 30 * walk - 5 * turnBack;
        oval(x, 25, 17, 2.5, "#585079");
        at(x, 1 - 1.8 * abs(step) - 1.7 * startle);
        for (const s of sides) {
          const foot = s * (5 + 5 * step);
          line(navy, 6.8, [s * 4, 12], [foot, 21]);
          box(foot - 3, 19, 10, 5, 2.5, orange, plum, 1.5);
        }
        box(-10, 5, 23, 14, 4, "#5c83bb", navy, 1.7);
        fran(
          2 - 8 * turnBack,
          -9,
          0.88,
          0.07 * step - 0.25 * turnBack,
          check > 0.8 ? "surprise" : "smile",
        );
        box(2, 7, 12, 10, 2, "#34558d", navy, 1.6);
        line(sky, 1.8, [3, 8], [13, 8]);
        if (empty > 0.02) {
          at(10, 8, 0, empty);
          path(
            cream,
            navy,
            1.7,
            [-5, 0],
            [3, -2],
            [10, 1, 10, 7],
            [4, 13, -3, 9],
          );
          line("#c2bfd1", 1.6, [1, 2], [3, 7]);
          end();
        }
        const px = 16 - 4 * check - 5 * pat + 8 * empty,
          py = 10 - 5 * step + 2 * pat - 6 * empty;
        line(navy, 8, [9, 0], [18, 3, px, py]);
        line("#839feb", 4.5, [9, 0], [18, 3, px, py]);
        oval(px, py, 5.1, 4.9, peach, plum, 1.7);
        if (pat > 0.12)
          for (const s of sides)
            line(honey, 2.2, [17, 13 + s * 2], [17 + 5 * pat, 13 + s * 5]);
        end();
        const shock = arch(t, 0.48, 0.95);
        if (shock > 0.01)
          for (const s of sides) {
            line(
              sunny,
              2.8,
              [x - 24, -12 + s * 3],
              [x - 25 - 8 * shock, -12 + s * 7],
            );
          }
      },
    ],
  },
  {
    id: "believe",
    color: "#f8d681",
    duration: 2480,
    words: {
      es: [
        "creer",
        "te creo",
        "me crees",
        "creo en ti",
        "crees en mí",
        "creer en",
        "créeme",
        "creí en ti",
        "no lo creo",
        "creía en ti",
      ],
      ca: [
        "creure",
        "et crec",
        "em creus",
        "crec en tu",
        "creus en mi",
        "creure en",
        "creu-me",
        "no ho crec",
        "creia en tu",
        "crec en mi",
      ],
      en: [
        "believe",
        "believing",
        "believes",
        "believed",
        "belief",
        "believe in",
        "believe me",
      ],
      ja: [
        "信じる",
        "しんじる",
        "信じて",
        "しんじて",
        "信じたい",
        "しんじたい",
        "信じてる",
        "しんじてる",
        "信じてた",
        "しんじてた",
      ],
    },
    scenes: [
      function fairyAtBedtime({ c, t, ink }) {
        const { at, end, path, line, dot, oval, star, face, box } = art(c);
        const reveal = ease(t, 0.12, 0.4),
          glow = bump(t, 0.47, 0.115) + 0.7 * bump(t, 0.73, 0.078);
        const wake = ease(t, 0.205, 0.37),
          rise = wake * 9 + glow * 2;
        ink({ y: -0.04 * glow, rotate: -0.02 * wake });
        box(-57, 5, 50, 20, 9, "#c1bbff", navy);
        at(-32, 12 - rise, -0.12 * wake);
        oval(0, 0, 18, 16, peach, plum);
        face(3, 1, 0.96, wake < 0.55 ? "sleep" : "flat", 0, 1);
        if (wake > 0.55) {
          oval(3, 6, 3.8, 4, plum);
          for (const s of sides) dot(4 + s * 7, -1, 1, cream);
        }
        path(
          lilac,
          plum,
          2,
          [-18, -3],
          [-18, -20, 1, -23, 14, -13],
          [17, -9],
          [-10, -13, -23, -5],
        );
        line("#e5dcff", 5, [-17, -6], [-4, -15, 15, -9]);
        dot(-22, -4, 4.2, cream);
        end();
        path(
          "#5885c7",
          navy,
          2,
          [-59, 26],
          [-59, 12],
          [-28, 21 - rise * 0.6, -5, 12],
          [-5, 26],
        );
        for (const x of [-47, -18])
          oval(x, 16 - rise * 0.22, 5, 4.6, peach, plum, 1.6);
        at(
          39 - 11 * reveal + 4 * cos(10 * t),
          3 + 4 * sin(14 * t),
          0.12 * sin(10 * t),
          0.55 + 0.45 * reveal,
        );
        for (const s of sides) {
          const flap = 0.74 + 0.24 * sin(36 * t);
          oval(13 * s, -4, 7 * flap, 13, "#a5ecff", "#6ab5db", 1.5, 0.84 * s);
          oval(11 * s, 6, 5, 9 * flap, "#daf9ff", "#6ab5db", 1.5, -s * 0.94);
          line(peach, 3.7, [2 * s, 9], [6 * s - 2, 18 + 2 * s * cos(14 * t)]);
        }
        path(mint, teal, 1.6, [-3, -3], [-10, 11], [0, 15, 10, 11], [4, -3]);
        dot(4, -16, 5, honey);
        dot(0, -8, 11, honey, orange, 1.8);
        dot(-1, -6, 8.4, peach);
        path(
          honey,
          null,
          0,
          [-9, -7],
          [-4, -7, -2, -12],
          [6, -8, 9, -8],
          [6, -17, -8, -18, -9, -7],
        );
        face(-1, -5, 0.49, "smile", 0, -1);
        line(peach, 4, [-4, 2], [-13, 3 - 5 * glow]);
        line(cream, 2.5, [-10, 5 - 5 * glow], [-25, -9 - glow * 4]);
        star(-25, -9 - glow * 4, 6 + 3 * glow, sunny, t * 3);
        end();
        for (let i = 0; i < 3; i++) {
          const k = (t * 2 + 0.33 * i) % 1;
          star(5 - k * 14, -9 - k * 15, 3.9 * sin(PI * k) * reveal, sunny, k);
        }
      },
      function prayer({ c, t, ink }) {
        const { path, line, at, end, oval, box } = art(c);
        const fold = ease(t, 0.08, 0.39),
          lift = bump(t, 0.5, 0.135) + 0.58 * bump(t, 0.78, 0.1);
        ink({ y: -0.045 * lift, scaleX: 1 + 0.04 * fold });
        at(0, -15 - lift * 2.4);
        oval(0, 0, 19 + 6 * lift, 13, "#ffc24a24");
        for (const s of sides) {
          for (let j = 0; j < 3; j++) {
            const y = 9 * j - 8;
            line(
              j === 1 ? cream : honey,
              2.8,
              [16 * s, y],
              [(23 + lift * 10) * s, y * 1.4],
            );
          }
        }
        box(-3.6, -11, 7.2, 25, 1.5, honey);
        box(-11, -4.6, 22, 6.8, 1.5, honey);
        line(cream, 1.9, [-2, -9], [-2, 10]);
        line(cream, 1.9, [-9, -3], [9, -3]);
        end();
        for (const s of sides) {
          at((1 - fold) * 7 * s, -lift * 3.2, 0.08 * (1 - fold) * s, s, 1);
          path(
            peach,
            wine,
            1.9,
            [1, 21],
            [1, 0],
            [1, -7, 7, -7, 8, 0],
            [12, 10],
            [25, 14],
            [18, 25],
            [8, 25, 1, 21],
          );
          line("#ffe5b5", 2.5, [4, -1], [4, 13]);
          path(
            "#ffce98",
            "#bf7058",
            1.5,
            [2, 19],
            [2, 10],
            [2, 6, 7, 6, 8, 11],
            [9, 15, 14, 17],
          );
          path("#6577cd", navy, 2, [20, 9], [39, 20], [39, 26], [14, 26]);
          line("#b0ccff", 4.6, [20, 12], [15, 24]);
          end();
        }
      },
      function keepingTheFlame({ c, t }) {
        const { at, end, path, line, box } = art(c);
        const shield = ease(t, 0.096, 0.412) - 0.37 * ease(t, 0.757, 0.955);
        const gust = 5 * sin(17 * t) + 8 * bump(t, 0.236, 0.083);
        box(-7, 5, 14, 18, 3, cream, wine);
        line(plum, 3, [0, 4], [0, -4]);
        path(
          "#ff7348",
          "#c6434a",
          2.2,
          [0, 3],
          [-20, 1, -2 + gust, -15, -5 + gust, -21 - 5 * shield],
          [11 + gust, -16, 16, 2, 0, 3],
        );
        path(
          sunny,
          null,
          0,
          [0, 1],
          [-8, -1, 0, -7, 1 + gust / 2, -12],
          [8, -5, 5, 1, 0, 1],
        );
        for (const s of sides) {
          at(s * (26 - 9 * shield), 8, 0.38 * s * shield, s, 1);
          path(
            peach,
            wine,
            2.4,
            [-3, 10],
            [15, 3, 18, -15, 9, -24],
            [6, -28, 2, -24, 4, -17],
            [7, -10, 1, -5, 0, -4],
            [-5, -10, -11, -6, -6, 2],
            [-9, 5],
          );
          line("#bc6846", 1.7, [2, -5], [4, -1, 2, 3]);
          box(-10, 7, 18, 9, 3, mint, teal);
          end();
        }
      },
      function whenPigsFly({ c, t, fran, ink }) {
        const { at, end, path, line, oval, dot, shadow } = art(c);
        const fly = ease(t, 0.19, 0.46),
          flap = sin(t * 32),
          astonished = bump(t, 0.49, 0.115);
        const nod = bump(t, 0.68, 0.05) + bump(t, 0.805, 0.05);
        ink({ y: -0.054 * fly + 0.022 * nod });
        fran(
          -36 - 3 * astonished,
          3 + 4 * nod,
          1.04,
          -0.08 - 0.18 * astonished + 0.11 * nod,
          t < 0.33 ? "think" : t < 0.64 ? "surprise" : "laugh",
        );
        for (const s of sides) {
          const z = astonished + 0.55 * nod;
          if (z > 0.14)
            line(honey, 3.3, [-19, -13 + 7 * s], [-19 + 8 * z, -14 + 12 * s]);
        }
        const x = 27 + 6 * cos(7 * t),
          y = 10 - fly * (13 + 2.7 * cos(t * 17));
        shadow(x, 26, 20 - fly * 9);
        at(x, y, 0.13 * fly * flap);
        line(
          pink,
          3,
          [16, 1],
          [30, 1, 23, -10, 20, -5],
          [18, -1, 26, -2, 27, -8],
        );
        for (const s of sides) {
          line(pink, 6, [s * 11, 7], [s * (11 + 3 * fly), 14 - s * fly * flap]);
          line(
            wine,
            3.6,
            [s * (11 + 3 * fly) - 1, 15 - s * fly * flap],
            [s * (11 + 3 * fly) + 1, 15 - s * fly * flap],
          );
        }
        oval(2, 1, 18, 12, "#f891ad", wine);
        at(6, -6, 0.47 * flap * fly + 0.3 * (1 - fly), 0.13 + 0.85 * fly);
        path(
          cream,
          "#83bbdf",
          1.9,
          [-5, 6],
          [-9, -4, -5, -7, 14, -12],
          [17, -8, 12, -5],
          [18, -2, 9, 1],
          [12, 6, 4, 6],
        );
        line("#a0cfea", 2, [0, 0], [7, -3]);
        end();
        oval(-10, 1, 14, 12, pink, wine);
        for (const s of sides) {
          path(
            "#fa859d",
            wine,
            1.8,
            [-10 + s * 5, -9],
            [-10 + s * 13, -14],
            [-10 + s * 12, -4],
          );
          dot(-12 + s * 7, -0.4, 2.3, plum);
        }
        oval(-13, 5, 7.6, 5.3, "#ed6284", wine, 1.5);
        for (const s of sides) oval(-13 + s * 3, 5, 1.3, 2.2, plum);
        end();
      },
    ],
  },
  {
    id: "trust",
    color: "#74e4d5",
    duration: 2410,
    words: {
      es: [
        "confianza",
        "confiar",
        "confío",
        "confías",
        "confía en mí",
        "confiar en ti",
        "confío en ti",
        "confías en mí",
      ],
      ca: [
        "confiança",
        "confiar",
        "confio",
        "confies",
        "confia en mi",
        "confiar en tu",
        "confio en tu",
        "confies en mi",
      ],
      en: ["trust", "trusting", "trusted", "trust me", "trust you", "rely on"],
      ja: [
        "信頼",
        "しんらい",
        "信じ合う",
        "しんじあう",
        "信頼して",
        "しんらいして",
        "信じ合って",
        "しんじあって",
        "信じ合える",
        "しんじあえる",
      ],
    },
    scenes: [
      function trustFall({ c, t, ink }) {
        const { at, end, line, oval, dot, path, face, box, shadow } = art(c);
        const fall = ease(t, 0.15, 0.51),
          catchIt = bump(t, 0.522, 0.079);
        const lift = ease(t, 0.58, 0.8),
          lean = 1.02 * fall + 0.15 * catchIt - 0.29 * lift;
        const headX = -32 + 41 * sin(lean),
          headY = 24 - 41 * cos(lean);
        const backX = -32 + 22 * sin(lean) + 8 * cos(lean);
        const backY = 24 - 22 * cos(lean) + 8 * sin(lean);
        const handX = max(-5, backX),
          handY = backY;
        ink({ y: 0.058 * catchIt, rotate: 0.04 * fall });
        shadow(0, 26, 51);
        at(35 + catchIt * 3 - lift * 4, 3 + 5 * catchIt);
        for (const s of sides)
          line(
            navy,
            7.5,
            [5 * s, 9],
            [13 * s - 6, 14],
            [13 * s, 21 - 5 * catchIt],
          );
        box(-12, -9, 24, 22, 6, mint, teal);
        dot(0, -12, 15, "#8e4732", plum);
        dot(10, -20, 8, "#8e4732", plum);
        oval(-2, -9, 13.6, 11.9, peach);
        path(
          "#8e4732",
          null,
          0,
          [-15, -18],
          [-11, -25, 8, -21, 12, -11],
          [6, -12, 0, -18],
          [-7, -12, -15, -14],
        );
        face(-4, -9, 0.84, t < 0.55 ? "smile" : "laugh", 0, -1);
        end();
        line(
          teal,
          8,
          [28, 2 + catchIt * 6],
          [16, 4],
          [max(6, headX + 11), headY + 9],
        );
        dot(max(6, headX + 11), headY + 9, 5.4, peach, plum, 1.6);
        at(-32, 24, lean);
        for (const s of sides) line("#898dda", 7, [s * 4, -12], [s * 5, -1]);
        line(navy, 6, [-10, 0], [4, 0]);
        box(-10, -28, 20, 19, 5, orange, wine);
        line(honey, 7, [-4, -23], [-17, -21 - 5 * fall]);
        dot(-19, -21 - 5 * fall, 4.6, peach, plum, 1.6);
        dot(0, -40, 14.5, plum);
        oval(-1, -38, 13.8, 12.2, peach);
        path(
          plum,
          null,
          0,
          [-14, -45],
          [-9, -57, 7, -54, 12, -43],
          [6, -44],
          [3, -40],
          [1, -45],
          [-6, -42],
        );
        face(-2, -38, 0.84, t < 0.15 ? "smile" : "sleep");
        line(plum, 2, [-5, -34], [-2, -30, 1, -34]);
        end();
        line(
          mint,
          8,
          [38, 4 + catchIt * 5],
          [24, 16 + catchIt * 4],
          [handX + 4, handY],
        );
        dot(handX + 1, handY, 5.6, peach, plum, 1.6);
      },
      function safeHands({ c, t }) {
        const { at, end, path, face, oval, line, heart, box } = art(c);
        const curl = ease(t, 0.09, 0.53);
        const breath = sin(t * 11);
        for (const s of sides) {
          at(
            s * (19 - 5 * curl),
            7.6 + 4.4 * curl,
            -s * (0.17 + 0.31 * curl),
            s,
            1,
          );
          box(15, 6, 16, 17, 4, "#54cbba", navy);
          path(
            peach,
            wine,
            2.2,
            [-15, 1],
            [-5, -2],
            [5, 1, 7, -9, 12, -13],
            [17, -16, 20, -9, 15, -5],
            [30, -12, 30, -5, 19, 11],
            [-6, 16, -11, 10, -15, 1],
          );
          line("#ce724d", 1.7, [16, -6], [12, 1]);
          end();
        }
        at(0, -7 + 7 * curl + 1.5 * breath, -0.14 * curl);
        const tail = [
          [5, 6],
          [29, 18, 32, -9 - 4 * breath, 19, -7],
        ];
        line(plum, 9, ...tail);
        line("#c692d6", 5, ...tail);
        oval(3, 2, 17, 11.7, "#b37fc8", plum);
        at(-7, -3, -0.11);
        path(
          "#d7b4ee",
          plum,
          2.3,
          [-14, -1],
          [-15, -14],
          [-5, -8],
          [4, -9],
          [15, -13],
          [14, -2],
          [19, 16, -19, 16, -14, -1],
        );
        face(0, 0, 0.79, curl < 0.36 ? "smile" : "sleep");
        end();
        end();
        heart(17, -10 - 11 * curl, 7.2 * arch(t, 0.26, 0.973), pink, 0.27);
      },
    ],
  },
  {
    id: "lost",
    color: "#a7a6f9",
    duration: 2450,
    words: {
      es: [
        "perdido",
        "perdida",
        "perdidos",
        "perdidas",
        "me perdí",
        "sin rumbo",
        "te perdiste",
        "nos perdimos",
      ],
      ca: [
        "perdut",
        "perduda",
        "perduts",
        "perdudes",
        "em vaig perdre",
        "sense rumb",
        "et vas perdre",
        "ens vam perdre",
      ],
      en: [
        "lost",
        "get lost",
        "lost my way",
        "lost your way",
        "adrift",
        "lost again",
      ],
      ja: [
        "迷う",
        "まよう",
        "迷って",
        "まよって",
        "迷子",
        "まいご",
        "迷った",
        "まよった",
        "道に迷う",
        "みちにまよう",
      ],
    },
    scenes: [
      function lostDowntown({ c, t, ink }) {
        const { at, end, box, line, dot, oval, face, drop, path } = art(c);
        const scan =
          ease(t, 0.08, 0.236) -
          2 * ease(t, 0.293, 0.522) +
          1.73 * ease(t, 0.588, 0.824);
        const pace = sin(t * 25),
          panic = ease(t, 0.19, 0.449);
        ink({ x: 0.029 * scan, y: -0.01 * abs(pace) });
        for (const s of sides) {
          at(0, 0, 0, s, 1);
          for (let i = 0; i < 2; i++) {
            const x = 18 + 16 * i - 3 * s * scan;
            const y = -8 - i * 14 + s * 2;
            if (i === 1) {
              line("#8799db", 2.8, [x + 8, y + 1], [x + 8, y - 5]);
              dot(x + 8, y - 5, 2, berry);
            }
            box(x, y, 19, 18 - y, 2, i ? "#53579b" : "#7580bd", navy);
            for (let row = 0; row < 3 + i * 2; row++) {
              for (let column = 0; column < 2; column++) {
                const on = (row + column + i + s) % 3 !== 0;
                box(
                  x + 3 + column * 8,
                  y + 4 + 6.6 * row,
                  4.6,
                  4,
                  0.7,
                  on ? sunny : "#363b79",
                );
              }
            }
          }
          path(
            "#50536f",
            navy,
            1.7,
            [8, 14],
            [54 - s * 3 * scan, 14],
            [59 - s * 3 * scan, 20],
            [12, 20],
          );
          end();
        }
        at(4.3 * scan, -1.3 * abs(pace));
        box(-10, 1, 20, 19, 4, "#f47056", wine);
        for (const s of sides)
          oval(6 * s, 22 + 2.7 * pace * s, 5.7, 4, "#7ea8fc", navy);
        at(1.9 * scan, -5, 0.134 * scan);
        for (const s of sides) {
          dot(14 * s, -6, 6.8, "#713f52", plum);
          dot(13 * s, -9, 3.2, pink, wine, 1.5);
        }
        oval(0, 0, 16, 15.1, peach, plum, 2.5);
        path(
          "#713f52",
          plum,
          2,
          [-15, -2],
          [-18, -21, 13, -23, 16, -6],
          [8, -3],
          [8, -9],
          [0, -4],
          [0, -8],
          [-10, -3],
        );
        face(1.6 * scan, 2.7, 0.99, "sad", bump(t, 0.35, 0.05), 2.3 * scan);
        oval(1.6 * scan, 7.2, 5.1, 4.3, peach);
        oval(1.6 * scan, 7.3, 2.8, 1.9 + 1.65 * panic, plum);
        end();
        for (const s of sides)
          oval(11 * s, 10, 4.5, 6, peach, wine, 1.9, s * 0.43);
        drop(
          scan < 0 ? 21 : -21,
          -14 + 3 * pace,
          5 * abs(scan) * panic,
          -0.67 * scan,
        );
        end();
      },
      function crossroads({ c, t, fran }) {
        const { at, end, path, box, dot, line, drop } = art(c);
        const look = sin(t * 12);
        fran(-19, 3, 0.91, 0.13 * look, "think");
        box(16, -25, 7, 50, 3, "#e69957", wine);
        for (let i = 0; i < 3; i++) {
          const s = i % 2 ? -1 : 1;
          at(19.5, -16 + 13 * i, 0.13 * sin(10 * t + i * 2), s, 1);
          path(
            [berry, sky, honey][i],
            navy,
            2.2,
            [-14, -5.5],
            [15, -5.5],
            [22, 0],
            [15, 5.5],
            [-14, 5.5],
          );
          dot(0, 0, 1.9, plum);
          line(cream, 1.9, [6, -2], [13, -2]);
          end();
        }
        drop(-40, -13 + 7 * sin(6 * t), 4.3 * arch(t, 0.123, 0.815), -0.58);
      },
      function lostInTheWoods({ c, t, ink }) {
        const { line, at, end, path, oval, box, face, drop, shadow } = art(c);
        const look =
          ease(t, 0.076, 0.26) -
          2 * ease(t, 0.331, 0.562) +
          1.6 * ease(t, 0.631, 0.878);
        const step = sin(t * 25);
        ink({ x: 0.04 * look });
        shadow(0, 22, 53);
        for (const s of sides) {
          at(39 * s - 3 * look, 0, s * 0.073, s, s > 0 ? 1 : 0.9);
          box(-4, 7, 8, 14, 2, "#e3934e", wine);
          path(
            s < 0 ? "#399f83" : "#5fbc8f",
            "#22465e",
            2.6,
            [0, -25],
            [12, -6],
            [7, -6],
            [17, 5],
            [10, 5],
            [18, 14],
            [-17, 14],
            [-9, 5],
            [-15, 5],
            [-7, -6],
            [-11, -6],
          );
          line(mint, 2.1, [-6, -8], [0, -18]);
          end();
        }
        at(7 * look, -3 * abs(step));
        for (const s of sides)
          oval(s * 8, 20 + 3 * step * s, 6, 4.8, "#c28760", plum);
        box(-12, 0, 24, 19, 5, berry, plum);
        at(2 * look, -5, 0.18 * look);
        oval(0, 0, 15.1, 14.1, peach, plum);
        face(1.8 * look, 2.5, 0.96, "sad", bump(t, 0.37, 0.054), 2.1 * look);
        path(honey, wine, 2.5, [-14, -6], [-11, -21, 11, -21, 14, -6]);
        oval(0, -6, 20, 3.6, "#ffa052", wine, 2);
        end();
        at(0, 14, -0.22 * look);
        path(
          cream,
          navy,
          2.2,
          [-15, -5],
          [-5, -8],
          [5, -5],
          [15, -8],
          [15, 6],
          [5, 9],
          [-5, 6],
          [-15, 9],
        );
        line("#64bcce", 2.9, [-8, 3], [-1, -2], [7, 2]);
        for (const s of sides) oval(15 * s, 0, 4, 5.2, peach, wine);
        end();
        drop(look < 0 ? 20 : -20, -11 + step * 2, 4.8 * abs(look), -0.6 * look);
        end();
      },
    ],
  },
  {
    id: "brokenheart",
    color: "#ff789b",
    duration: 2340,
    words: {
      es: [
        "corazón roto",
        "corazón partido",
        "corazones rotos",
        "rompiste mi corazón",
        "desamor",
        "me rompiste el corazón",
        "me partiste el corazón",
      ],
      ca: [
        "cor trencat",
        "cors trencats",
        "cor partit",
        "desamor",
        "em vas trencar el cor",
        "m’has trencat el cor",
      ],
      en: [
        "broken heart",
        "broken hearts",
        "heartbreak",
        "heartbroken",
        "broke my heart",
        "break my heart",
        "breaking my heart",
      ],
      ja: [
        "失恋",
        "しつれん",
        "心が壊れる",
        "こころがこわれる",
        "心が痛い",
        "こころがいたい",
        "失恋した",
        "しつれんした",
      ],
    },
    scenes: [
      function brittleCandy({ c, t, ink }) {
        const { at, end, path, line, dot, shadow } = art(c);
        const crack = ease(t, 0.192, 0.418),
          shock = bump(t, 0.289, 0.052);
        const drift = ease(t, 0.514, 0.879);
        ink({ scaleX: 1 + 0.056 * shock, rotate: -0.039 * shock });
        shadow(0, 24, 28 + 13 * crack);
        for (const s of sides) {
          at(
            s * (8 * crack + 4 * drift),
            -2 - shock * 5 + 4 * drift + 3 * s * drift,
            s * (0.15 * crack + 0.22 * drift),
            s,
            1,
          );
          path(
            s < 0 ? "#ff7991" : "#f0476b",
            wine,
            2.7,
            [0, -13],
            [12, -34, 48, -9, 0, 23],
            [s * 4, 8],
            [-s * 4, 2],
            [s * 5, -6],
          );
          line("#ffbad1", 3.6, [8, -15], [13, -18, 18, -13]);
          if (s > 0) line("#b13a58", 2.5, [18, 0], [16, 6, 10, 9]);
          end();
          const f = arch(t, 0.258, 0.595);
          if (f > 0.01) {
            line(honey, 3, [s * 5, -18], [s * (6 + 5 * f), -18 - 8 * f]);
            dot(s * 4, 8 + 11 * crack, f * 2.5, pink);
          }
        }
      },
      function twoBalloons({ c, t }) {
        const { at, end, heart, path, line, oval } = art(c);
        const loosen = ease(t, 0.231, 0.757);
        for (const s of sides) {
          const x = s * (10 + 26 * loosen),
            y = -2 - (6.6 + 2 * s) * loosen + 1.6 * sin(12 * t + s);
          const u = (3 + 16 * loosen) * s;
          line(cream, 1.8, [x, y + 8], [x - s * 9, 16, u + 7 * s, 10, u, 24]);
          at(x, y, s * (0.14 + 0.24 * loosen));
          heart(0, 0, 15.2, s < 0 ? pink : berry);
          path(s < 0 ? pink : berry, wine, 1.4, [0, 12], [-4, 16], [4, 16]);
          end();
        }
        at(1 + loosen * 10, 18 + loosen * 3, 0.76 * loosen);
        for (const s of sides)
          oval(s * 4.6, 0, 5, 3.1, honey, wine, 1.6, -0.51 * s);
        end();
      },
      function unravel({ c, t }) {
        const { at, end, line, heart, oval, dot } = art(c);
        const pull = ease(t, 0.063, 0.685),
          shake = sin(t * 33) * arch(t, 0.08, 0.58);
        at(-9 - 2 * shake, 0, -0.19 - 0.096 * pull);
        heart(0, 0, 26.6, "#e55378");
        line(wine, 3.6, [0, -12], [-5, -4], [3, 3], [-2, 9], [0, 19]);
        for (let i = 0; i < 5; i++) {
          const y = 15 - i * 6;
          const lift = ease(t, 0.118 + 0.125 * i, 0.25 + 0.125 * i);
          const x = 5.3 - 9 * lift;
          dot(-5, y, 1.8, plum);
          dot(5, y - 3, 1.8, plum);
          line(cream, 2.3, [-5, y], [0, y - 2 - 6 * lift, x, y - 3]);
        }
        end();
        const x = 18 + 17 * pull,
          y = 6 + 10 * sin(9 * t);
        line(
          "#ffe9ae",
          2.3,
          [-1, 11 - 19 * pull],
          [18, 27, x - 16, y - 8, x, y],
        );
        at(x, y, 0.36 + 0.17 * sin(17 * t));
        line("#4b557c", 4.1, [0, 0], [8, -20]);
        line("#c1ebfc", 2.3, [0, 0], [8, -20]);
        oval(0, 0, 2.1, 3, null, cream, 1.9, 0.36);
        end();
      },
    ],
  },
  {
    id: "regret",
    color: "#c9a6f2",
    duration: 2390,
    words: {
      es: [
        "arrepentimiento",
        "me arrepiento",
        "te arrepientes",
        "arrepentido",
        "arrepentida",
        "me arrepentí",
      ],
      ca: [
        "penediment",
        "me’n penedeixo",
        "em penedeixo",
        "et penedeixes",
        "penedit",
        "penedida",
        "te’n penedeixes",
      ],
      en: [
        "regret",
        "regrets",
        "regretting",
        "regretted",
        "remorse",
        "regretful",
      ],
      ja: [
        "後悔",
        "後悔して",
        "こうかいして",
        "悔やむ",
        "くやむ",
        "悔やんで",
        "くやんで",
        "後悔する",
        "こうかいする",
      ],
    },
    scenes: [
      function tooLate({ c, t, fran }) {
        const { at, end, path, line, box, oval, bloom, drop, shadow } = art(c);
        const tip = ease(t, 0.07, 0.333);
        const breakOff = ease(t, 0.28, 0.466);
        const flinch = bump(t, 0.34, 0.066),
          wince = ease(t, 0.29, 0.49) - 0.27 * ease(t, 0.69, 0.91);
        shadow(19, 24, 39);
        fran(
          -23,
          2 - 5 * flinch + 3 * wince,
          1.05,
          0.24 * wince,
          t < 0.3 ? "smile" : t < 0.401 ? "surprise" : "sad",
        );
        at(13 + 2 * tip, 9 + 2 * tip, 0.97 * tip);
        at(3 * breakOff, -1 - 7.5 * breakOff, 0.6 * breakOff);
        line(teal, 3.9, [0, -6], [0, -26]);
        path(
          leaf,
          teal,
          1.8,
          [0, -14],
          [-14, -12, -13, -23],
          [-1, -23, 0, -14],
        );
        bloom(0, -27, 10, berry, 0.11);
        end();
        at(-5 * breakOff, 2 * breakOff, -0.46 * breakOff);
        path(
          "#95e5f8",
          navy,
          2.6,
          [-6, -17],
          [2, -17],
          [-3, -6],
          [3, 0],
          [-4, 4],
          [1, 13],
          [-9, 13],
          [-18, 3, -6, -6, -6, -9],
        );
        line(cream, 2.5, [-8, 1], [-9, 4, -7, 7]);
        end();
        at(2 * breakOff, -7 * breakOff, 0.5 * breakOff);
        path(
          "#74b4e5",
          navy,
          2.6,
          [6, -17],
          [2, -17],
          [-3, -6],
          [3, 0],
          [-4, 4],
          [1, 13],
          [9, 13],
          [19, 2, 6, -6, 6, -10],
        );
        end();
        if (breakOff < 0.38) {
          path(
            "#91daf4",
            null,
            0,
            [-5, -15.6],
            [5, -15.6],
            [5, -1],
            [7, 11.5],
            [-6, 11.5],
            [-6, -1],
          );
          line("#cef2ec", 3.3, [-6, -15], [6, -15]);
        }
        end();
        const hand = [-1 - 26 * wince, 4 - 16 * wince - 2 * flinch];
        const arm = [
          [-15, 16],
          [-3 + 7 * wince, 16, ...hand],
        ];
        line(navy, 10.7, ...arm);
        line("#819cda", 6.1, ...arm);
        at(...hand, -0.8 - 1.94 * wince);
        box(-5, -9, 11, 16, 5, peach, wine);
        oval(-5.2, 1, 3, 4.7, peach, wine, 1.6, -0.5);
        line("#cc7152", 1.4, [0, -7], [0, -3]);
        end();
        drop(-36, 1 + 18 * ease(t, 0.365, 0.791), 4.8 * arch(t, 0.316, 0.915));
        for (const s of sides) {
          const i = arch(t, 0.26, 0.581);
          if (i > 0.01)
            line(
              honey,
              3,
              [18 + s * 6, -8],
              [18 + s * (6 + 8 * i), -8 - 10 * i],
            );
        }
      },
      function takeItBack({ c, t, ink }) {
        const { at, end, box, line, path, oval, face, drop, dot, shadow } =
          art(c);
        const toss = ease(t, 0.045, 0.318),
          panic = ease(t, 0.27, 0.42);
        const grab = ease(t, 0.32, 0.565),
          pull = ease(t, 0.58, 0.82);
        const reach = grab - pull,
          lunge = 25 * reach + 6 * panic;
        const x = -12 + toss * 46 - 54 * pull;
        const y =
          -6 +
          6 * toss -
          9 * arch(t, 0.04, 0.318) +
          9 * pull -
          13 * arch(t, 0.58, 0.82);
        ink({ rotate: 0.07 * reach, x: 0.05 * reach });
        shadow(-1, 26, 53);
        oval(35, 2, 20, 6, navy, sky);
        at(-38 + lunge, -5 + 9 * reach, 0.57 * reach);
        box(-13, 8, 25, 20 - 7 * reach, 6, lilac, navy);
        dot(0, -2, 17, "#9e4637", plum);
        oval(1.5, 1, 15, 14, peach);
        path(
          "#9e4637",
          null,
          0,
          [-14, -4],
          [-11, -21, 15, -16, 16, -5],
          [9, -10],
          [3, -3],
          [3, -8],
          [-4, -4],
        );
        face(4, 1, 0.95, panic < 0.24 ? "flat" : "sad", 0, 1);
        if (panic > 0.24) oval(4, 7, 3.3, 3.7, plum);
        drop(-15, 2 + 8 * reach, 4 * panic);
        end();
        if (panic > 0.08)
          for (let i = 0; i < 2; i++) {
            const u = -35 + lunge + 8 * i;
            line(honey, 3, [u, -19 + 7 * reach], [u + 5 * i, -27 + 7 * reach]);
          }
        const handX = -12 + 8 * arch(t, 0.05, 0.26) + 39 * reach - 7 * pull;
        const handY =
          -2 -
          10 * arch(t, 0.05, 0.26) -
          12 * arch(t, 0.28, 0.535) +
          6 * grab -
          14 * arch(t, 0.58, 0.82);
        line(lilac, 9, [-29 + lunge, 12 + 5 * reach], [handX - 7, handY + 3]);
        oval(handX, handY, 7, 5, peach, plum, 1.7);
        at(
          x,
          y,
          0.16 + 1.3 * arch(t, 0.045, 0.32) - 0.55 * arch(t, 0.58, 0.82),
        );
        for (const s of sides) {
          dot(8 * s, -11, 5.3, "#cd7840", plum, 1.7);
          oval(s * 7, 8, 4, 6, "#da8d41", plum, 1.4, 0.54 * s);
        }
        dot(0, 6, 7, honey, wine, 1.5);
        oval(0, -4, 11, 10, "#eda458", wine, 1.8);
        for (const s of sides) dot(5 * s, -5, 1.9, plum);
        oval(0, -0.5, 5, 4, cream);
        dot(0, -2, 1.9, plum);
        end();
        if (pull > 0) {
          line(lilac, 8, [-40 + lunge, 14], [x - 8, y + 10]);
          dot(x - 8, y + 8, 5, peach, plum, 1.7);
        }
        path("#6576ad", navy, 2.4, [16, 4], [54, 4], [49, 25], [21, 25]);
        for (let i = 0; i < 3; i++)
          line("#a4c1ee", 2.5, [27 + 8 * i, 10], [28 + 7 * i, 20]);
        box(15, 2, 40, 6, 3, "#a2b4e3", navy);
      },
    ],
  },
  {
    id: "passion",
    color: "#ff7654",
    duration: 2130,
    words: {
      es: [
        "pasión",
        "pasiones",
        "apasionado",
        "apasionada",
        "apasionadamente",
        "apasionados",
        "apasionadas",
      ],
      ca: [
        "passió",
        "passions",
        "apassionat",
        "apassionada",
        "apassionats",
        "apassionades",
        "apassionadament",
      ],
      en: [
        "passion",
        "passions",
        "passionate",
        "passionately",
        "ardor",
        "ardour",
      ],
      ja: [
        "情熱",
        "じょうねつ",
        "情熱的",
        "じょうねつてき",
        "熱い想い",
        "あついおもい",
        "熱い思い",
      ],
    },
    scenes: [
      function fervor({ c, t, ink }) {
        const { at, end, heart, path, dot } = art(c);
        const beat = 0.5 + 0.5 * cos(19 * (t - 0.48)),
          wind = 7 * sin(13 * t);
        ink({ scale: 1 + 0.035 * beat });
        at(0, 2, 0.063 * sin(11 * t), 0.94 + 0.06 * beat);
        path(
          "#ff6e32",
          wine,
          2.4,
          [0, 24],
          [-10, 20, -30, 10, -22, -14],
          [-15, -5, -8, -6, -10, -18],
          [-2, -12, 4 + wind, -19, 1 + wind, -29],
          [16 + wind, -20, 10, -8, 17, -9],
          [22, -10, 23, -15, 24, -16],
          [30, 6, 16, 19, 0, 24],
        );
        path(
          sunny,
          null,
          0,
          [-1, 20],
          [-13, 15, -21, 5, -16, -9],
          [-7, 4, -3, -5, 3 + wind, -18],
          [3, -9, 17, -7, 17, 3],
          [16, 11, 9, 16, -1, 20],
        );
        heart(0, 6, 13.7 + 2 * beat, "#f4355a", -0.06);
        end();
        for (let i = 0; i < 6; i++) {
          const p = (2 * t + i * 0.19) % 1;
          dot(
            (i % 2 ? -1 : 1) * (22 + 13 * p),
            12 - p * 36,
            2.7 * sin(p * PI),
            i % 3 ? orange : honey,
          );
        }
      },
      function flamenco({ c, t, ink }) {
        const { at, end, path, line, dot, oval, bloom, shadow } = art(c);
        const turn = sin(8 * t - 1.7),
          beat = bump(t, 0.468, 0.058) + bump(t, 0.793, 0.057);
        ink({ rotate: turn * 0.03, y: 0.028 * beat });
        shadow(1, 24, 31);
        line(plum, 4.7, [1, 7], [-5, 23], [-10, 23]);
        line(
          plum,
          4.7,
          [3, 8],
          [10 + 10 * turn, 20 - 7 * beat],
          [15 + 11 * turn, 21 - 7 * beat],
        );
        at(0, -1 + 2 * beat, -0.17 * turn);
        const x = 8 * turn;
        line(wine, 6, [-5, -3], [-17, -9, -18, -24, -6, -23]);
        line(peach, 3.8, [-5, -3], [-17, -9, -18, -24, -6, -23]);
        line(wine, 6, [4, -2], [18, 3, 22, -9, 32, -10]);
        line(peach, 3.8, [4, -2], [18, 3, 22, -9, 32, -10]);
        dot(-4, -18, 5.4, plum);
        oval(2, -13, 7.3, 8.5, plum);
        oval(5, -12, 5.7, 6.1, peach);
        line(plum, 1.6, [6, -12], [8, -12]);
        bloom(8, -19, 4.2, berry);
        path("#ef3355", wine, 2, [-8, -6], [1, -2], [7, -6], [5, 4], [-5, 4]);
        path(
          "#b31b51",
          plum,
          2.4,
          [-4, 2],
          [-12, 8, -21 + x, -3, -34 + x, 9],
          [-18, 26, 17, 27, 34 + x, 7],
          [19 + x, -5, 16, 10, 4, 2],
        );
        path(
          "#ff5360",
          null,
          0,
          [-4, 3],
          [-14, 11, -25 + x, 3, -31 + x, 8],
          [-18, 18, 0, 22, 30 + x, 7],
          [19 + x, 0, 14, 11, 4, 3],
        );
        line(honey, 2.3, [-26 + x, 10], [-7 + x, 18, 11, 13, 22 + x, 8]);
        end();
      },
      function breathless({ c, t, ink }) {
        const { at, end, path, line, oval, bloom, heart } = art(c);
        const lean = ease(t, 0.074, 0.43) - 0.28 * ease(t, 0.694, 0.957);
        const blush = 0.64 * lean + 0.36 * bump(t, 0.491, 0.117);
        const sway = sin(10 * t) * lean;
        ink({ rotate: 0.028 * sway, scale: 1 + 0.048 * blush });
        for (const s of sides) {
          const skin = s < 0 ? "#d67d5b" : "#ffbe94";
          const hair = s < 0 ? "#51355a" : "#ad3453";
          at(
            s * (29 - 13.3 * lean),
            -1 + s * (1.6 + sway),
            -0.21 * s * lean,
            -s,
            1,
          );
          if (s > 0) oval(-11, 2, 11.2, 20, hair, plum, 2.4, 0.34);
          path(skin, plum, 2, [-10, 4], [2, 4], [1, 16], [-11, 16]);
          oval(-4, 17, 15.5, 6.6, s > 0 ? berry : "#726cbe", plum);
          path(
            skin,
            plum,
            2.5,
            [-13, -3],
            [-9, -19, 12, -16, 13, -6],
            [16, 0],
            [12, 1],
            [14, 12, 5, 15, -4, 12],
            [-12, 10, -14, 5, -13, -3],
          );
          path(
            hair,
            plum,
            2.3,
            [-8, 7],
            [-27, 3, -18, -19, -6, -18],
            [1, -23, 12, -16, 16, -17],
            [18, -12, 11, -8, 4, -10],
            [1, -4, -7, -5],
            [-5, 1],
          );
          oval(-9, 2, 4.8, 5.6, skin, plum, 2.1, -0.25);
          oval(2, 5, 4 + 1.8 * blush, 2 + 2 * blush, "#f4566b");
          if (lean < 0.59) oval(8, -1, 2.3, 3.6, plum);
          else line(plum, 2.4, [3.5, -2], [7, 1.6, 10, -2]);
          oval(13 + 1.5 * lean, 5, 2.7, 2.5, berry, wine, 1.4);
          if (s > 0) bloom(-12, -12, 6.8, "#ff6f62", 0.3);
          end();
          const lift = arch(t, 0.18 + s * 0.08, 0.974 + s * 0.04);
          heart(
            s * (31 + 15 * lift),
            -5 - 12 * lift,
            9.4 * lift,
            s < 0 ? berry : pink,
            0.24 * s,
          );
        }
      },
    ],
  },
  {
    id: "envy",
    color: "#b1e66c",
    duration: 2230,
    words: {
      es: ["envidia", "envidio", "envidias", "envidioso", "envidiosa"],
      ca: ["enveja", "envejo", "enveges", "envejós", "envejosa"],
      en: ["envy", "envious", "envying", "envied"],
      ja: [
        "羨ましい",
        "うらやましい",
        "羨む",
        "うらやむ",
        "羨んで",
        "うらやんで",
        "うらやましくて",
        "羨ましくて",
      ],
    },
    scenes: [
      function sweeterSlice({ c, t }) {
        const { at, end, dot, line, oval, face, star, shadow } = art(c);
        const lean = ease(t, 0.14, 0.41) - 0.7 * ease(t, 0.636, 0.889);
        shadow(0, 21, 45);
        at(-24 + 6 * lean, 5 + 5 * lean, 0.19 * lean);
        dot(0, 0, 14.6, "#d5ac59", "#7f4247", 2.5);
        for (const [x, y] of [
          [-5, -10],
          [7, 8],
          [-8, 7],
          [9, -8],
        ])
          dot(x, y, 1.9, "#774846");
        face(1, 0, 0.87, "glare", bump(t, 0.68, 0.042), 1.3);
        end();
        at(20, -1 + sin(13 * t) * 1.8, -0.11 * sin(10 * t));
        dot(0, 0, 19.4, orange, "#803441", 2.5);
        oval(0, -2, 18.5, 16.7, "#fc8fb4", wine, 1.8);
        dot(0, -1, 7, "#ad6444", wine);
        dot(0, 0, 5.1, plum);
        for (let i = 0; i < 8; i++) {
          at(0, -1, (PI * i) / 4);
          line([cream, sunny, mint][i % 3], 2.7, [0, -15], [3.6, -11]);
          end();
        }
        end();
        star(38, -17, 4.5 + sin(18 * t) * 2, sunny);
      },
      function otherSide({ c, t }) {
        const { line, path, box, at, end, face, bloom, oval } = art(c);
        const stretch = ease(t, 0.092, 0.477) - ease(t, 0.618, 0.883);
        box(-47, 15, 94, 7.5, 3.7, "#8e553f", wine);
        for (const x of [-27, 26]) {
          line(teal, 3.9, [x, 16], [x, x < 0 ? 7 : -12]);
          path(
            leaf,
            teal,
            2,
            [x, 15],
            [x + 3, 4, x + 16, 6],
            [x + 8, 16, x, 15],
          );
        }
        line(teal, 4, [-27, 17], [-28, 4, -26 + stretch * 10, 3 - 8 * stretch]);
        at(-26 + stretch * 10, 1 - 8 * stretch, 0.3 * stretch);
        oval(0, -1, 10, 11, "#c0df58", teal, 2.3);
        face(1, 0, 0.61, "glare", 0, 0.91);
        end();
        for (let x = -9; x < 10; x += 9) {
          path(
            "#ffd7a5",
            "#8a5847",
            2,
            [x - 4, 21],
            [x - 4, -3],
            [x, -9],
            [x + 4, -3],
            [x + 4, 21],
          );
        }
        bloom(25, -11, 14, "#fe8eaf", 0.34 * sin(9 * t));
        face(25, -11, 0.52, "laugh");
      },
    ],
  },
  {
    id: "jealous",
    color: "#a3df76",
    duration: 2170,
    words: {
      es: ["celos", "celoso", "celosa", "celosos", "celosas"],
      ca: ["gelosia", "gelosies", "gelós", "gelosa", "gelosos", "geloses"],
      en: ["jealous", "jealousy", "jealously", "jealous of"],
      ja: [
        "嫉妬",
        "しっと",
        "やきもち",
        "嫉妬して",
        "しっとして",
        "妬いてる",
        "ヤキモチ焼き",
        "やきもちを焼く",
        "妬く",
        "ジェラシー",
      ],
    },
    scenes: [
      function peeking({ c, t }) {
        const { at, end, box, oval, face, heart, dot, path } = art(c);
        const open = ease(t, 0.097, 0.38) - ease(t, 0.652, 0.889);
        const peek = 5.8 * sin(11 * t);
        box(-45, -22, 55, 46, 5, "#36305a", "#74548d");
        at(-19 + peek, 3 - 3 * open);
        for (const s of sides)
          path(honey, wine, 1.6, [14 * s, -6], [17 * s, -18], [3 * s, -12]);
        oval(0, 0, 17, 15, "#9ed553", teal);
        face(1, 0, 1, "glare", bump(t, 0.69, 0.047), 1.8);
        end();
        for (const s of sides) {
          box(-46, s * (7 + 9 * open) - 4, 57, 9, 2.7, "#b58be0", navy, 2.3);
          box(-46, 21 * s - 4, 57, 8, 2, "#8556a7", navy);
          oval(-22 + s * 10, 5 + 8 * open, 6, 4, leaf, teal, 2);
          const x = 32 + s * (11 - 3 * open);
          oval(x, 13, 10, 8, s > 0 ? "#9c99f9" : pink, plum);
          dot(x, 4, 9.2, peach, plum, 2.3);
          dot(x - 3 * s, 3, 1.7, plum);
        }
        heart(32, -10 - 4 * open, 8.3 + 2 * cos(14 * t));
      },
      function favourite({ c, t, ink }) {
        const { at, end, line, path, oval, box, face, heart, shadow } = art(c);
        const pat = (0.5 + 0.5 * sin(23 * t)) * ease(t, 0.06, 0.33);
        const bristle = ease(t, 0.136, 0.384) - 0.4 * ease(t, 0.677, 0.9);
        const shake = sin(41 * t) * bristle;
        ink({ x: 0.011 * shake });
        shadow(0, 24, 46);
        for (const s of sides) {
          const upset = s < 0;
          at(
            upset ? -26 + 5 * bristle + shake : 21,
            upset ? 6 - bristle * 3 : 6 + 4 * pat,
            upset ? 0.15 * bristle : -0.1 * pat,
          );
          const fur = upset ? "#c4dd5b" : "#ffba77";
          path(
            fur,
            plum,
            2.7,
            [-17, -4],
            [-19, -20],
            [-6, -12],
            [0, -14, 6, -12],
            [18, -20],
            [17, -4],
            [24, 22, -24, 22, -17, -4],
          );
          for (const k of sides) {
            path(pink, null, 0, [10 * k, -12], [15 * k, -15], [14 * k, -9]);
            line(cream, 1.9, [14 * k, 3], [(s === k ? 22 : 18) * k, 2]);
          }
          face(1, 1, 1.17, upset ? "glare" : "laugh", 0, 2);
          end();
        }
        at(23 + 6 * sin(14 * t), -14 + 4 * pat, 0.05 * pat);
        box(16, -10, 13, 14, 2, lilac, navy);
        path(
          peach,
          wine,
          2.3,
          [17, -9],
          [5, -11, -3, -12, -12, -6],
          [-19, -2, -14, 4, -7, 2],
          [-5, 6, 2, 4, 6, 2],
          [17, 2],
        );
        line("#aa5254", 1.8, [-7, 2], [-2, -1]);
        end();
        heart(1, -13 - 7 * pat, 7 + 2 * pat, berry, -0.23);
        for (const s of sides)
          line(
            orange,
            2.6,
            [-32 + 8 * s, -19],
            [-32 + 11 * s, -20 - 6 * bristle],
          );
      },
    ],
  },
  {
    id: "pride",
    color: "#ffca68",
    duration: 2310,
    words: {
      es: ["orgullo", "orgulloso", "orgullosa", "orgullosos", "orgullosas"],
      ca: ["orgull", "orgullós", "orgullosa", "orgullosos", "orgulloses"],
      en: ["pride", "proud", "proudly", "proud of you"],
      ja: [
        "誇り",
        "ほこりにおもう",
        "誇らしい",
        "ほこらしい",
        "誇りに思う",
        "誇れる",
        "ほこれる",
        "誇りに思ってる",
        "誇り高き",
      ],
    },
    scenes: [
      function showingOff({ c, t, ink }) {
        const { at, end, oval, dot, line, path, shadow } = art(c);
        const fan = ease(t, 0.113, 0.432) - 0.66 * ease(t, 0.786, 0.966);
        const strut = 1.7 * sin(16 * t);
        ink({ scaleX: 1 + 0.046 * fan, y: -0.015 * fan });
        shadow(0, 24, 26);
        for (let i = -4; i <= 4; i++) {
          const angle = i * (0.108 + 0.25 * fan) + 0.023 * sin(11 * t + i);
          at(0, 16, angle);
          oval(0, -22, 9.4, 21, i % 2 ? "#50c8ac" : "#7cdb8f", teal, 2.1);
          oval(0, -32, 5.9, 7.7, honey, teal, 1.7);
          oval(0, -31, 3.6, 4.8, "#3955a4");
          dot(-1, -32, 1.4, sky);
          end();
        }
        for (const s of sides)
          line(honey, 3.2, [s * 4, 16], [s * 5, 23 + s * strut]);
        at(strut, 5 - 3 * fan, 0.09 * strut);
        oval(0, 8, 10.5, 12.7, "#4a84c6", navy);
        line(navy, 12, [-2, 6], [1, -5]);
        line("#5ccdeb", 8.2, [-2, 6], [1, -5]);
        dot(1, -5, 8.3, "#73d0fc", navy);
        path(honey, wine, 1.3, [8, -7], [15, -4], [8, -2]);
        line(navy, 2, [1, -7], [4, -5, 6, -7]);
        for (const s of sides) {
          line(navy, 1.8, [0, -12], [3 * s, -16]);
          dot(s * 3, -16, 2.1, honey, navy, 1.1);
        }
        end();
      },
      function proudMoment({ c, t, fran }) {
        const { star, dot, path, at, end, line } = art(c);
        const lift = ease(t, 0.07, 0.389),
          shine = bump(t, 0.616, 0.067);
        fran(-9, 5 - lift * 6, 0.99, -0.09 * lift, t < 0.44 ? "smile" : "wink");
        at(
          16 + 5 * lift,
          11 - lift * 11,
          0.13 + 0.16 * sin(10 * t),
          0.66 + 0.34 * lift,
        );
        for (const s of sides) {
          path(
            berry,
            wine,
            1.9,
            [2 * s, 2],
            [10 * s, 5],
            [13 * s, 23],
            [8 * s, 19],
            [2 * s, 23],
          );
        }
        dot(0, -3, 14.3, honey, "#a4523c", 2.6);
        dot(0, -3, 10.6, sunny, "#e58942", 1.8);
        star(0, -3, 7.7, orange);
        line(cream, 2.4, [-10, -8], [-8, -13, -4, -13]);
        end();
        for (const s of sides)
          star(38 * s, -6 - 7 * lift, 4 + 3 * shine, sunny, 0.2 * s);
      },
    ],
  },
  {
    id: "bored",
    color: "#b9acda",
    duration: 2560,
    words: {
      es: [
        "aburrido",
        "aburrida",
        "aburrimiento",
        "me aburro",
        "te aburres",
        "aburridos",
        "aburridas",
      ],
      ca: [
        "avorrit",
        "avorrida",
        "avorriment",
        "m’avorreixo",
        "t’avorreixes",
        "avorrits",
        "avorrides",
      ],
      en: ["bored", "boredom", "boring", "bored of"],
      ja: [
        "退屈",
        "たいくつ",
        "つまらない",
        "つまんない",
        "飽きた",
        "もうあきた",
        "退屈だ",
      ],
    },
    scenes: [
      function slowAfternoon({ c, t }) {
        const { at, end, dot, oval, line, path, shadow } = art(c);
        const slump = ease(t, 0.111, 0.672),
          yawn = arch(t, 0.23, 0.716);
        const eye = bump(t, 0.77, 0.09) + 0.64 * yawn;
        shadow(-10, 21, 36);
        at(-14 + 7 * t, 7);
        path(
          "#91d19d",
          teal,
          2.4,
          [-31, 10],
          [-17, 3],
          [9, -3, 5, -14, 15, -12],
          [27, -9, 24, 9, 14, 11],
          [-9, 15, -31, 10],
        );
        dot(-9, -4, 17, "#c495d9", plum, 2.6);
        line(
          "#7e58a3",
          4.3,
          [-21, 0],
          [-30, -20, 7, -24, 1, -1],
          [-3, 12, -21, -1, -10, -7],
          [-5, -9, -5, -5, -8, -3],
        );
        for (const s of sides) {
          const x = 15 + s * 6 + 4 * slump,
            y = -19 + 11 * slump;
          line(teal, 4.6, [15 + 5 * s, -3], [x, y]);
          oval(x, y, 5.2, 5.4 - 3 * eye, cream, teal, 2);
          dot(x + 1, y + 1 - eye, 2.1, plum);
          line("#48876d", 2.9, [x - 4, y - 1], [x + 4, y - 1]);
        }
        oval(15, 3, 3.7 + 1.5 * yawn, 1.2 + 5 * yawn, plum);
        oval(15, 4 + 3 * yawn, 3.2 * yawn, 1.9 * yawn, berry);
        end();
        at(32, -4, 0.055 * sin(17 * t));
        dot(0, 0, 14.5, cream, navy, 2.6);
        dot(0, 0, 11.4, null, lilac, 1.6);
        line(navy, 2.6, [-6, 2], [0, 0], [0, -7]);
        const angle = (Math.floor(t * 7) * PI) / 6;
        line(berry, 2, [0, 0], [10 * sin(angle), -10 * cos(angle)]);
        end();
      },
      function passingTime({ c, t }) {
        const { at, end, box, path, line, dot, oval, face } = art(c);
        const swing = cos(17 * t);
        box(-47, 14, 94, 9.5, 3, "#d89163", wine);
        at(-25, 0, 0.14 + 0.054 * sin(8 * t));
        box(-14, -16, 29, 30, 11, peach, plum);
        path(
          "#625078",
          plum,
          2,
          [-16, 4],
          [-22, -27, 9, -28, 15, -14],
          [20, -9, 11, -5, 9, -8],
          [2, -5],
          [2, -10],
          [-7, -4],
          [-10, 2],
        );
        face(
          2,
          1,
          0.83,
          "flat",
          0.57 + 0.42 * bump(t, 0.672, 0.061),
          swing + 0.6,
        );
        oval(-10, 8, 6.8, 7.1, peach, wine);
        end();
        path(null, "#9095cf", 4.4, [-1, 14], [1, -13], [36, -13], [37, 14]);
        for (let i = 0; i < 4; i++) {
          const a = i === 0 ? min(0, swing) : i === 3 ? max(0, swing) : 0;
          at(5 + 9 * i, -12, 0.91 * a);
          line(cream, 1.9, [0, 0], [0, 17]);
          dot(0, 17, 4.7, i % 2 ? sky : mint, navy, 1.5);
          dot(-1, 15.5, 1.45, cream);
          end();
        }
      },
    ],
  },
  {
    id: "worry",
    color: "#aab9ed",
    duration: 2310,
    words: {
      es: [
        "preocupación",
        "preocupaciones",
        "me preocupa",
        "te preocupa",
        "preocupado",
        "preocupada",
        "no te preocupes",
        "me preocupo",
        "te preocupas",
      ],
      ca: [
        "preocupació",
        "preocupacions",
        "em preocupa",
        "et preocupa",
        "preocupat",
        "preocupada",
        "no et preocupis",
        "em preocupo",
        "et preocupes",
      ],
      en: ["worry", "worries", "worried", "worrying", "worried about"],
      ja: [
        "心配",
        "しんぱい",
        "心配して",
        "しんぱいして",
        "不安",
        "ふあん",
        "心配だ",
        "しんぱいだ",
        "心配しないで",
        "しんぱいしないで",
      ],
    },
    scenes: [
      function motherHen({ c, t }) {
        const { at, end, oval, dot, path, line, drop } = art(c);
        const rock = sin(24 * t) * arch(t, 0.065, 0.882);
        const crane =
          bump(t, 0.273, 0.091) + bump(t, 0.499, 0.095) + bump(t, 0.757, 0.084);
        at(-22 + 5 * crane, 1 + 3 * crane, 0.08 * crane);
        for (let i = 0; i < 3; i++)
          dot(i * 6, -19 + 3 * abs(i - 1), 5.7, berry, wine);
        oval(-3, 4, 20, 15.8, cream, navy);
        oval(5, -3, 13.8, 15.1, cream, navy);
        oval(-10, 8, 10.3, 6.2, "#ffd992", wine, 2, -0.48);
        path(orange, wine, 2, [17, -4], [27, 1], [17, 4]);
        dot(11, -4, 2.8, plum);
        line(plum, 2.1, [6, -7], [12, -10]);
        end();
        drop(-39, -12 + 5 * crane, 4.7 * arch(t, 0.109, 0.797), -0.54);
        at(25, 4, rock * 0.4);
        oval(0, 0, 11.8, 16, "#ffeda9", wine);
        line(wine, 2, [0, -15], [-3, -7], [2, -3], [-1, 4]);
        dot(6, 6, 2.1, orange);
        end();
        path(
          "#ba6942",
          wine,
          2,
          [4, 12],
          [23, 15, 47, 11],
          [42, 30, 9, 29, 4, 12],
        );
        line(honey, 2.3, [12, 16], [26, 23, 40, 16]);
      },
      function fretting({ c, t, ink }) {
        const { at, end, oval, line, dot, drop, box, shadow } = art(c);
        const pace = sin(10 * t - 0.96),
          shake = sin(47 * t);
        const bite = 0.5 + 0.5 * cos(24 * t);
        const walk = sin(32 * t);
        ink({ x: 0.047 * pace, rotate: 0.024 * pace });
        shadow(13 * pace, 25, 24);
        at(15 * pace, -1 - abs(walk) * 1.5, 0.067 * pace);
        box(-12, 1, 24, 20, 8, "#7660ad", plum);
        for (const s of sides)
          oval(s * 8 + 3 * walk, 22 + 2 * walk * s, 7.1, 4.8, "#9d90dc", plum);
        at(shake, -5, 0.13 * sin(12 * t));
        for (const s of sides) {
          dot(s * 15, -10, 10, "#a9a5db", navy, 2.8);
          dot(s * 15, -10, 6.6, pink);
        }
        oval(0, 0, 18.2, 16.4, "#cec7f8", navy, 2.6);
        for (const s of sides) {
          const x = 8.6 * s;
          line(plum, 2.9, [x - 3.3 * s, -10], [x + 3 * s, -6]);
          oval(x + 1.9 * pace, -2, 2.7, 3.5, plum);
          oval(s * 13, 3, 3.3, 1.8, "#ff808e");
        }
        oval(0, 1, 4.3, 5.2, plum);
        line(plum, 2.7, [-6, 10], [0, 2 - bite, 6, 10]);
        for (const s of sides) {
          at(s * (6.5 - bite), 15 - 3 * bite + s * shake, s * 0.43);
          oval(0, 0, 5.7, 8.4, "#b2a8ec", navy);
          line(navy, 1.6, [0, -7], [0, -4]);
          end();
        }
        end();
        for (const s of sides) {
          const f = (t * 2.42 + (s > 0 ? 0.54 : 0)) % 1;
          drop(
            (22 + 11 * f) * s,
            -13 + 17 * f * f,
            5.6 * sin(PI * f),
            0.61 * s,
          );
        }
        end();
      },
    ],
  },
  {
    id: "tired",
    color: "#a9b5ec",
    duration: 2460,
    words: {
      es: [
        "cansado",
        "cansada",
        "cansados",
        "cansancio",
        "agotado",
        "agotada",
        "cansadas",
        "agotados",
        "agotadas",
      ],
      ca: [
        "cansat",
        "cansada",
        "cansats",
        "cansament",
        "esgotat",
        "esgotada",
        "cansades",
        "esgotats",
        "esgotades",
      ],
      en: ["tired", "tiredness", "weary", "exhausted", "worn out", "sleepy"],
      ja: [
        "疲れた",
        "つかれた",
        "疲れて",
        "つかれて",
        "疲れる",
        "つかれる",
        "眠い",
        "ねむい",
        "疲れ切った",
        "つかれきった",
      ],
    },
    scenes: [
      function runningOnEmpty({ c, t, ink }) {
        const { at, end, box, face, line, bolt, shadow } = art(c);
        const drain = ease(t, 0.032, 0.571);
        const flicker = 0.5 + 0.5 * sin(31 * t);
        ink({ y: 0.035 * drain, scaleY: 1 - 0.045 * drain });
        shadow(-1, 23, 35);
        at(-2, -4 + 10 * drain, -0.17 + 0.28 * drain);
        box(24, -8, 11, 16, 3, "#919cc5", navy);
        box(-31, -15, 59, 30, 6, "#b1bddc", navy, 2.6);
        box(-26.5, -11, 50, 22, 3, "#434974", navy, 1.8);
        box(
          -25,
          -9,
          10 + 27 * (1 - drain),
          18,
          2.7,
          drain > 0.5 ? "#ff6472" : honey,
        );
        box(-10, -9, 27, 18, 6, "#949ccc");
        face(3, 0, 0.78, drain > 0.81 ? "sleep" : "flat", 0.8 * drain);
        line(cream, 1.9, [-25, -13], [-12, -13]);
        end();
        bolt(-38, -7, 0.48 + 0.28 * flicker, -0.34);
      },
      function needsCoffee({ c, t }) {
        const { at, end, oval, dot, path, line, box } = art(c);
        const nod =
          ease(t, 0.133, 0.484) -
          0.85 * ease(t, 0.559, 0.62) +
          0.8 * ease(t, 0.654, 0.909);
        box(-43, 14, 86, 10, 4, "#b87458", wine);
        at(-11, -5 + 9 * nod, 0.19 * nod);
        for (const s of sides) dot(15 * s, -12, 7.9, navy, plum);
        oval(0, 0, 21.8, 17, cream, plum, 2.8);
        for (const s of sides) {
          oval(s * 10, -1, 6.9, 8.3, navy, null, 0, -0.41 * s);
          if (nod < 0.57) oval(s * 9, -1, 2.1, 2.4 * (1 - nod), cream);
          else line(cream, 2.2, [s * 6, -1], [s * 9, 2, s * 12, -1]);
        }
        oval(0, 4, 3.8, 2.6, plum);
        end();
        for (const s of sides) oval(-11 + s * 15, 15, 8.5, 5.2, navy, plum);
        oval(35, 6, 6.1, 5.7, null, "#8ae9d8", 3.7);
        path("#83decd", teal, 2.2, [13, -3], [35, -3], [32, 14], [17, 14]);
        oval(24, -3, 10.8, 3.7, "#8b5142", mint);
        for (let i = 0; i < 2; i++) {
          const x = 21 + 8 * i,
            u = 7 * cos(13 * t + i);
          line("#ffe9c6", 2.1, [x, -9], [x + u, -14, x - u, -18, x, -22]);
        }
      },
    ],
  },
  {
    id: "nervous",
    color: "#b0baff",
    duration: 2160,
    words: {
      es: [
        "nervioso",
        "nerviosa",
        "nerviosos",
        "nervios",
        "nerviosismo",
        "nerviosas",
      ],
      ca: [
        "nerviós",
        "nerviosa",
        "nerviosos",
        "nervis",
        "nerviosisme",
        "nervioses",
      ],
      en: [
        "nervous",
        "nerves",
        "nervously",
        "nervousness",
        "jittery",
        "anxious",
      ],
      ja: [
        "緊張",
        "きんちょう",
        "緊張する",
        "きんちょうする",
        "緊張して",
        "きんちょうして",
        "緊張してる",
        "きんちょうしてる",
      ],
    },
    scenes: [
      function tieTug({ c, t, fran, ink }) {
        const { at, end, path, dot, line, drop } = art(c);
        const shake = sin(56 * t) * arch(t, 0.039, 0.91);
        const pull =
          bump(t, 0.28, 0.076) + bump(t, 0.521, 0.086) + bump(t, 0.759, 0.072);
        ink({ x: 0.013 * shake });
        fran(1.9 * shake, -2 + 1.2 * pull, 1, 0.053 * shake, "surprise");
        at(0, 10 + 4 * pull, 0.17 * shake + 0.23 * pull);
        path(berry, wine, 1.9, [-3, 0], [-5, 11], [0, 14], [5, 11], [3, 0]);
        path("#ff8473", wine, 1.8, [-5, -3], [5, -3], [3, 1], [-3, 1]);
        end();
        line("#636ac3", 8.4, [15, 18], [6, 12 + 5 * pull]);
        dot(6 - 2 * pull, 12 + 5 * pull, 5.5, peach, wine);
        for (const s of sides) {
          const q = (2.5 * t + (s < 0 ? 0.49 : 0)) % 1;
          drop(s * (20 + 13 * q), -14 + 19 * q * q, 5 * sin(q * PI), s * 0.62);
          line(
            honey,
            2.6,
            [s * 22, 9],
            [s * (25 + pull * 3), 12],
            [s * 23, 16],
          );
        }
      },
      function knockingKnees({ c, t, ink }) {
        const { at, end, line, box, path, star, shadow } = art(c);
        const knock =
          (0.5 + 0.5 * cos(35 * (t - 0.48))) *
          (0.26 + 0.74 * arch(t, 0.015, 0.945));
        ink({ rotate: 0.018 * sin(35 * t) });
        shadow(0, 24, 34);
        for (const s of sides) {
          at(0, 0, 0, s, 1);
          const x = 18 - 11 * knock;
          const leg = [
            [16, -20],
            [x, -3],
            [17, 16],
          ];
          line(navy, 15.7, ...leg);
          line("#7287d0", 11.3, ...leg);
          line("#afc8ff", 2.8, [18, -20], [x + 2, -4]);
          box(10, 6, 14, 8, 2, cream, navy, 1.7);
          at(17, 16, -0.24 * knock);
          path(
            berry,
            wine,
            2.4,
            [-7, -3],
            [6, -3],
            [13, -1, 19, -3, 19, 7],
            [-7, 7],
          );
          line(cream, 2.6, [-6, 6], [18, 6]);
          line(cream, 1.8, [5, 0], [7, 3]);
          end();
          line(sky, 2.6, [29, -12], [32 + 6 * knock, -9, 32, -3]);
          line(cream, 2.4, [38, -16], [44 + 4 * knock, -11, 41, -5]);
          end();
        }
        star(0, -5, 6 * knock ** 3, sunny, 0.2);
      },
    ],
  },
];

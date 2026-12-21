const { sin, cos, PI, abs, min, max } = Math,
  tau = PI * 2,
  sides = [-1, 1];
const plum = "#412541",
  dark = "#282343",
  brown = "#773842",
  wine = "#852143";
const skin = "#ffc087",
  light = "#ffe0a1",
  shade = "#ec805f",
  ochre = "#c47651",
  umber = "#995037";
const cream = "#fff6db",
  white = "#fffefa",
  red = "#fa4863",
  pink = "#ff96ae",
  gold = "#ffcc49";
const navy = "#243a68",
  blue = "#4694e7",
  lilac = "#9775eb",
  cyan = "#75dcf8",
  mint = "#69e7c6",
  jade = "#197074";

function step(t, a, b) {
  const k = max(0, min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
}
const hit = (t, a, r) => 1 - step(abs(t - a), 0, r);
const hold = (t, a, b, d, e) => step(t, a, b) - step(t, d, e);
function group(c, x, y, r, sx, sy, f) {
  c.save();
  c.translate(x, y);
  if (r) c.rotate(r);
  c.scale(sx, sy);
  f();
  c.restore();
}
function at(c, x, y, r, k, f) {
  if (k > 0.003) group(c, x, y, r, k, k, f);
}
function finish(c, color, stroke, w) {
  if (color) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }
}
function draw(c, color, stroke, w, p, ...q) {
  c.beginPath();
  c.moveTo(...p);
  for (const s of q) {
    if (s.length === 2) c.lineTo(...s);
    else if (s.length === 4) c.quadraticCurveTo(...s);
    else c.bezierCurveTo(...s);
  }
  finish(c, color, stroke, w);
}
const fill = (c, color, ...p) => draw(c, color, null, 0, ...p);
const rim = (c, color, stroke, ...p) => draw(c, color, stroke, 2.5, ...p);
const line = (c, color, w, ...p) => draw(c, null, color, w, ...p);
function tube(c, color, stroke, w, ...p) {
  line(c, stroke, w + 4.6, ...p);
  line(c, color, w, ...p);
}
function oval(c, x, y, a, b, color, stroke, w = 2.5, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, tau);
  finish(c, color, stroke, w);
}
const dot = (c, x, y, r, color, stroke, w) =>
  oval(c, x, y, r, r, color, stroke, w);
function box(c, x, y, w, h, r, color, stroke, l = 2.5) {
  const a = x + w,
    b = y + h;
  draw(
    c,
    color,
    stroke,
    l,
    [x + r, y],
    [a - r, y],
    [a, y, a, y + r],
    [a, b - r],
    [a, b, a - r, b],
    [x + r, b],
    [x, b, x, b - r],
    [x, y + r],
    [x, y, x + r, y],
  );
}
function glint(c, x, y, r, color = cream) {
  at(c, x, y, 0, r / 10, () =>
    fill(
      c,
      color,
      [0, -10],
      [2, -1, 9, 0],
      [2, 1, 0, 10],
      [-2, 1, -9, 0],
      [-2, -1, 0, -10],
    ),
  );
}
function star(c, x, y, r, angle = 0, color = gold) {
  at(c, x, y, angle, r / 10, () => {
    rim(
      c,
      color,
      brown,
      [0, -10],
      [3, -4],
      [10, -3],
      [5, 2],
      [6, 9],
      [0, 6],
      [-6, 9],
      [-5, 2],
      [-10, -3],
      [-3, -4],
    );
    line(c, cream, 1.7, [-4, -1], [-1, -2]);
  });
}
function heart(c, x, y, r, angle = 0, color = red) {
  at(c, x, y, angle, r / 10, () => {
    draw(
      c,
      color,
      wine,
      2,
      [0, 9],
      [-19, -2, -7, -15, 0, -6],
      [7, -15, 19, -2, 0, 9],
    );
    oval(c, -4, -4, 2.3, 1.6, cream, null, 0, -0.6);
  });
}
function eye(c, x, y, r = 3, closed = 0) {
  if (closed > 0.58)
    line(
      c,
      dark,
      0.82 * r,
      [x - 1.25 * r, y],
      [x, y + 1.25 * r, x + 1.25 * r, y],
    );
  else {
    oval(c, x, y, r, r * (1.19 - closed), dark);
    dot(c, x + 0.24 * r, y - 0.43 * r, 0.36 * r, white);
  }
}
function arcMarks(c, x, y, s, force, color = gold) {
  if (force < 0.01) return;
  group(c, x, y, 0, s, 1, () => {
    for (const i of [-1, 0, 1])
      line(
        c,
        i ? color : cream,
        3,
        [2, 6 * i],
        [4 + 8 * force, (7 + 5 * force) * i],
      );
  });
}
function drop(c, x, y, r, color, edge) {
  at(c, x, y, 0, r / 10, () => {
    rim(
      c,
      color,
      edge,
      [0, -14],
      [2, -9, 10, -2, 10, 3],
      [10, 15, -10, 15, -10, 3],
      [-10, -2, -2, -9, 0, -14],
    );
    line(c, cream, 2.4, [-5, 1], [-6, 4, -4, 6]);
  });
}
function blossom(c, x, y, k, angle) {
  at(c, x, y, angle, k, () => {
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5;
      dot(c, 6 * cos(a), 6 * sin(a), 4.4, i % 2 ? pink : "#ffb2ca", wine, 1.3);
    }
    dot(c, 0, 0, 4.7, gold, brown, 1.6);
  });
}
function cuff(c, x, y, w, color) {
  box(c, x - w / 2, y, w, 9, 2.6, color, plum);
  line(c, cream, 1.8, [x - w * 0.31, y + 3], [x + w * 0.31, y + 3]);
}
function palm(c, skinTone, edge) {
  rim(
    c,
    skinTone,
    edge,
    [-9, 18],
    [-12, 9, -22, 1],
    [-27, -6, -21, -10, -17, -5],
    [-12, 0],
    [-16, -16],
    [-16, -22, -10, -23, -9, -17],
    [-6, -7],
    [-6, -22],
    [-6, -28, 1, -28, 1, -22],
    [2, -8],
    [4, -19],
    [6, -25, 12, -23, 11, -17],
    [9, -5],
    [13, -12],
    [16, -17, 21, -13, 19, -9],
    [15, 6],
    [11, 14, 9, 18],
  );
  line(c, edge, 1.9, [-12, 0], [-5, 1, -3, 7]);
  line(c, edge, 1.9, [-1, 1], [5, -2, 9, 0]);
  line(c, cream, 2.6, [-3, -19], [-3, -13]);
}

export default [
  {
    id: "hand",
    color: "#ffbe83",
    duration: 2260,
    words: {
      es: ["mano", "manos", "manita", "de la mano", "palma de la mano"],
      ca: ["mà", "mans", "maneta", "manetes", "de la mà", "palmell"],
      en: ["hand", "hands", "palm of my hand", "hand in hand"],
      ja: [
        "手",
        "両手",
        "りょうて",
        "手のひら",
        "てのひら",
        "掌",
        "片手",
        "かたて",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const wave = sin(15 * t - 0.55) * hold(t, 0.02, 0.17, 0.74, 0.99);
        ink({ rotate: 0.035 * wave });
        at(c, -6 * wave, 0, -0.46 * wave, 0.92, () => {
          palm(c, skin, brown);
          cuff(c, 0, 17, 24, blue);
          for (let i = -2; i <= 2; i++)
            dot(
              c,
              4.6 * i,
              16 + 1.5 * cos(i + wave),
              3.2,
              i % 2 ? gold : mint,
              plum,
              1.5,
            );
        });
        for (const s of sides) {
          const r = sin(15 * t + s);
          line(
            c,
            gold,
            3,
            [s * 30, -13 + r * 4],
            [s * 39, 0, s * 31, 12 + r * 3],
          );
          line(
            c,
            cream,
            2.6,
            [s * 40, -6 + r * 3],
            [s * 45, 0, s * 41, 6 + r * 3],
          );
        }
      },
      ({ c, t, ink }) => {
        const reach = hold(t, 0.14, 0.4, 0.74, 0.94),
          dip = hit(t, 0.43, 0.12) + 0.6 * hit(t, 0.68, 0.13);
        const palmY = 9 + 3 * dip,
          nose = 2 * reach + dip;
        ink({ y: 0.029 * dip });
        at(c, -2 * (1 - reach), palmY, 0, 1, () => {
          rim(
            c,
            skin,
            plum,
            [-37, -6],
            [-18, -6],
            [-5, -10],
            [-2, -12, 4, -8, -4, -4],
            [8, -6],
            [18, -10, 24, -4, 16, 0],
            [0, 9],
            [-15, 13, -37, 7],
          );
          line(c, shade, 2, [-13, -1], [-6, 2, 2, 0]);
          line(c, light, 2.6, [-31, -2], [-22, -2]);
          box(c, -53, -12, 20, 25, 4, blue, navy);
          line(c, cream, 3, [-39, -8], [-39, 9]);
          dot(c, -46, 5, 2.5, gold);
        });
        at(c, 27, -8 + nose, 0.07 + 0.12 * reach, 1, () => {
          oval(c, 1, 19, 15, 13, "#df9052", plum);
          box(c, -13, 10, 28, 9, 4, red, wine);
          for (const s of sides)
            at(c, s * 15, -5, -s * 0.4 * reach, 1, () => {
              oval(c, 4 * s, 3, 8, 14, "#a8553c", plum, 2.4, -s * 0.37);
            });
          oval(c, 0, 0, 19, 17, "#f5ae58", plum);
          for (const s of sides) {
            if (abs(t - 0.64) < 0.034)
              line(c, dark, 2.6, [s * 5, -1], [s * 9, -4, s * 12, -1]);
            else dot(c, s * 8, -2, 2.7, dark);
            oval(c, 5 * s, 7, 7.5, 6.4, cream);
          }
          oval(c, 0, 4, 5.3, 3.3, dark);
          line(c, brown, 2, [-3, 9], [0, 12, 3, 9]);
        });
        const x = 17 - 24 * reach,
          y = 16 - 17 * reach - 14 * sin(PI * reach) + 3 * dip;
        tube(c, "#e6a057", plum, 10, [23, 11], [16, 17, x, y]);
        oval(c, x, y, 10, 6.5, cream, plum, 2.3);
        for (const d of sides)
          line(c, "#cb966e", 1.7, [x + 3 * d, y + 1], [x + 4 * d, y + 5]);
        heart(
          c,
          -18,
          -14,
          8.3 * hold(t, 0.33, 0.5, 0.66, 0.89) + 1.7 * dip,
          -0.18,
        );
      },
      ({ c, t, ink }) => {
        const grow = step(t, 0.14, 0.59),
          bend = sin(13 * t);
        const lift = hold(t, 0.03, 0.37, 0.72, 1);
        ink({ y: -0.037 * lift });
        at(c, 0, 5 - 5 * lift, -0.04 * lift, 1, () => {
          rim(
            c,
            ochre,
            plum,
            [-30, 4],
            [-15, 3, -14, -3, -7, -4],
            [9, -5],
            [14, -3, 12, 2, 7, 3],
            [18, 3],
            [35, -3],
            [45, -5, 47, 1, 40, 5],
            [15, 18, 4, 20],
            [-15, 20, -30, 17],
          );
          line(c, light, 2.6, [-8, 3], [5, 8, 17, 4]);
          box(c, -49, 0, 21, 21, 4, mint, navy);
          line(c, cream, 3, [-34, 4], [-34, 17]);
          oval(c, 0, -4, 8, 4, "#95533d", plum, 2.1);
          const x = 3 * bend * grow,
            y = -5 - 13 * grow;
          line(c, jade, 3.5, [0, -4], [3, -9, x, y]);
          for (const s of sides)
            group(c, x, y + (s + 1) * 2, 0.13 * bend, s * grow, grow, () => {
              rim(
                c,
                s > 0 ? "#80e47c" : mint,
                jade,
                [0, 1],
                [1, -9, 11, -10, 16, -7],
                [12, 1, 8, 5, 0, 1],
              );
              line(c, cream, 1.6, [3, 0], [9, -4]);
            });
        });
        glint(c, 24, -14, 6 * hit(t, 0.56, 0.16));
      },
      ({ c, t, ink }) => {
        const slap = hit(t, 0.31, 0.14),
          lift = step(t, 0.62, 0.93),
          press = step(t, 0.04, 0.31);
        ink({ scaleX: 1 + 0.04 * slap, y: 0.035 * slap });
        group(
          c,
          -4 * lift,
          2 - 0.7 * slap,
          -0.21 + 0.23 * press + 0.2 * lift,
          0.81 + 0.16 * press + 0.08 * slap,
          0.94 - 0.07 * slap,
          () => {
            const prints = [
              [-13, -5, -20, -10, red],
              [-10, -3, -14, -19, gold],
              [-3, -6, -3, -25, mint],
              [4, -4, 7, -22, cyan],
              [10, -1, 16, -15, lilac],
            ];
            for (const [x, y, X, Y] of prints)
              line(c, plum, 11, [x, y], [X, Y + 3 * (1 - press)]);
            oval(c, 0, 7, 17, 18, plum);
            for (const [x, y, X, Y, color] of prints) {
              line(c, "#ff6987", 7, [x, y + 3], [X, Y + 3 * (1 - press)]);
              line(
                c,
                color,
                7,
                [X, Y + 3 * (1 - press)],
                [(x + X) * 0.5, (y + Y) * 0.5],
              );
            }
            oval(c, 0, 7, 15, 16, "#ff6987");
            heart(c, 0, 8, 9, 0, cream);
            line(c, pink, 2.4, [-12, 7], [-10, 12, -9, 14]);
          },
        );
        for (let i = 0; i < 8; i++) {
          const s = i % 2 ? 1 : -1,
            u = step(t, 0.19 + 0.024 * i, 0.63 + 0.024 * i);
          at(
            c,
            s * (18 + 30 * u),
            -12 + 4.9 * i - 6 * sin(PI * u),
            s * 0.77,
            sin(PI * u),
            () => {
              oval(c, 0, 0, 3, 5, [pink, cyan, gold, mint][i % 4], plum, 1.5);
            },
          );
        }
      },
      ({ c, t }) => {
        const hop = hit(t, 0.36, 0.18) + 0.7 * hit(t, 0.72, 0.15);
        const twitch = sin(24 * t);
        oval(c, -6, 0, 37, 26, "#fff2ac", "#e68645", 2.5);
        oval(c, -6, 0, 32, 22, "#ffcf66");
        at(c, -8, 4 - 4 * hop, 0.1 * hop, 1, () => {
          for (const s of sides)
            at(c, 4 * s, -4, s * (0.22 + 0.28 * hop + 0.09 * twitch), 1, () => {
              oval(c, 0, -9, 4.4, 12, dark);
              oval(c, 0, -10, 1.6, 7, "#70415a");
            });
          fill(
            c,
            dark,
            [-7, 18],
            [-2, 11],
            [-13, 7, -13, 0, -22, 1],
            [-28, -2, -20, -8, -10, -7],
            [-5, -14, 9, -11, 12, -4],
            [16, 1, 13, 5, 12, 8],
            [21, 15],
            [22, 19],
            [3, 23],
          );
          dot(c, -9, -2, 2.2, cream);
        });
        at(c, 27, 7, -0.75 + 0.14 * hop, 0.68, () => {
          rim(
            c,
            skin,
            brown,
            [-12, 20],
            [-16, 1],
            [-19, -14, -12, -16, -9, -6],
            [-7, -23],
            [-4, -30, 3, -27, 2, -21],
            [1, -5],
            [10, -20],
            [15, -26, 19, -20, 16, -14],
            [9, 0],
            [15, 0],
            [22, 5, 14, 10],
            [9, 20],
          );
          tube(c, skin, brown, 5, [9, -1], [2, 3]);
          cuff(c, 0, 17, 26, blue);
        });
      },
    ],
  },
  {
    id: "face",
    color: "#ffa882",
    duration: 2220,
    words: {
      es: ["cara", "caras", "rostro", "rostros", "carita", "semblante"],
      ca: ["cara", "cares", "rostre", "rostres", "carona", "fesomia"],
      en: ["face", "faces", "my face", "your face"],
      ja: ["顔", "かお", "横顔", "よこがお", "素顔", "すがお"],
    },
    scenes: [
      ({ c, t, fran, ink }) => {
        const peek = hold(t, 0.11, 0.36, 0.7, 0.91),
          laugh = peek * sin(32 * t);
        ink({ y: -0.034 * peek, rotate: 0.016 * laugh });
        fran(
          0,
          3 - 5 * peek + 1.2 * laugh,
          1.12,
          0.105 * peek,
          peek > 0.63 ? "laugh" : "think",
        );
        for (const s of sides) {
          const x = s * (8 + 20 * peek);
          group(c, x, 6 * peek - 1, s * 0.3 * peek, s * 0.59, 0.59, () => {
            palm(c, skin, brown);
            cuff(c, 0, 17, 24, lilac);
          });
          arcMarks(c, s * 35, -10, s, hit(t, 0.4, 0.15));
        }
      },
      ({ c, t, ink }) => {
        const sweep = step(t, 0.22, 0.66),
          tilt = 0.29 - 0.64 * step(t, 0.08, 0.44) + 0.3 * step(t, 0.5, 0.91);
        ink({ rotate: tilt * 0.07 });
        at(c, -3, -4, tilt, 0.95, () => {
          tube(c, gold, brown, 8, [0, 13], [0, 28]);
          oval(c, 0, 0, 25, 21, gold, brown, 2.9);
          oval(c, 0, 0, 20.7, 17.7, "#b9f3fe", navy, 2.1);
          c.save();
          c.clip();
          at(c, 9 * (1 - sweep) - 2, 2 + 0.9 * sin(16 * t), 0, 1, () => {
            oval(c, 0, 2, 17, 19, "#713850");
            oval(c, 0, 1, 14.7, 14, light, brown, 1.9);
            fill(
              c,
              "#753950",
              [-17, -2],
              [-19, -23, 19, -23, 17, 0],
              [7, -4, 4, -9],
              [-2, -2, -17, -2],
            );
            for (const s of sides) {
              eye(c, 6 * s, 0, 2.2, s < 0 ? hit(t, 0.5, 0.11) : 0);
              oval(c, 10 * s, 5, 3.3, 2, "#ff9290");
            }
            line(c, plum, 2, [-4, 6], [0, 11, 4, 6]);
          });
          const x = 53 * sweep - 29;
          line(c, "#ffffff80", 5, [x + 12, -18], [x - 11, 16]);
          c.restore();
          dot(c, 0, 20, 3.8, red, brown, 1.5);
        });
        glint(c, 28, -12, 8 * hit(t, 0.51, 0.23));
        glint(c, -34, 9, 6 * hit(t, 0.7, 0.17), gold);
      },
      ({ c, t }) => {
        const near = hold(t, 0.06, 0.4, 0.61, 0.93),
          sniff = hit(t, 0.43, 0.1) + 0.65 * hit(t, 0.59, 0.09);
        at(c, -12 + 6 * near, 0, 0.08 * sniff, 1, () => {
          oval(c, -16, -4, 17, 20, "#513261", dark);
          oval(c, -29, -12, 10, 10, "#8a5880", dark);
          rim(
            c,
            ochre,
            plum,
            [-19, 20],
            [-19, 5],
            [-25, -24, 9, -30, 17, -9],
            [17, -6],
            [29, 2, 18, 3],
            [18, 8],
            [14, 9],
            [17, 11],
            [15, 20, 6, 17],
            [2, 24],
            [-20, 24],
          );
          rim(
            c,
            "#613d70",
            plum,
            [-25, 10],
            [-40, -7, -17, -32, 3, -24],
            [16, -21, 19, -17, 16, -12],
            [3, -16, -9, -1, -14, 11],
            [-20, 16, -25, 10],
          );
          oval(c, -12, 4, 5.3, 6, ochre, plum, 1.8);
          dot(c, -13, 10, 3.8, gold, brown, 1.6);
          line(c, plum, 2.6, [4, -5], [10, 0, 14, -6], [16, -7]);
          oval(c, 3, 5, 6, 3, "#ef7969");
          line(c, wine, 2.4, [10, 8], [13, 10, 17, 8]);
          line(c, "#b2739c", 3, [-23, -12], [-18, -20, -9, -20]);
        });
        const x = 40 - 13 * near - 2 * sniff;
        line(c, jade, 3.8, [45, 22], [x + 3, 13, x, 2]);
        oval(c, 39 - 6 * near, 13, 9, 4, mint, jade, 1.9, -0.45);
        blossom(c, x, 1 - 2 * sniff, 1.1, 0.6 * near + 0.24 * sniff);
      },
      ({ c, t, ink }) => {
        const turn = -1 + 2 * step(t, 0.04, 0.4) - 1.3 * step(t, 0.54, 0.91),
          blink = hit(t, 0.46, 0.075);
        ink({ x: 0.038 * turn });
        at(c, 3 * turn, 1, 0.12 * turn, 1, () => {
          rim(
            c,
            "#ffae50",
            brown,
            [-24, -6],
            [-22, -24],
            [-8, -16],
            [8, -16],
            [22, -24],
            [24, -6],
            [39, 24, -39, 24, -24, -6],
          );
          for (const s of sides) {
            fill(c, "#ff7e85", [s * 14, -13], [s * 20, -18], [s * 21, -9]);
            for (const j of [-1, 1])
              line(c, brown, 2, [s * 19, 6], [s * 32, 6 + j * 4]);
            eye(c, s * 11 + 4 * turn, -2, 3.2, blink);
          }
          oval(c, 4 * turn, 7, 12, 7, cream);
          oval(c, 4 * turn, 4, 3, 2, brown);
          const x = 4 * turn;
          line(
            c,
            brown,
            2,
            [x - 6, 8],
            [x - 3, 11, x, 7],
            [x + 3, 11, x + 6, 8],
          );
          for (const i of [-1, 0, 1])
            line(c, "#c45937", 2.5, [i * 5, -14], [i * 4, -10]);
        });
        for (const s of sides)
          for (const j of sides)
            line(
              c,
              blink > 0.2 ? gold : mint,
              3.4,
              [s * 32, j * 21],
              [s * 42, j * 21],
              [s * 42, j * 11],
            );
      },
    ],
  },
  {
    id: "mouth",
    color: "#ff8b91",
    duration: 2210,
    words: {
      es: ["boca", "bocas", "boquita"],
      ca: ["boca", "boques", "boqueta"],
      en: ["mouth", "mouths", "open mouth"],
      ja: ["口", "くち", "口元", "くちもと", "口もと", "お口", "おくち"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const yawn = hold(t, 0.09, 0.4, 0.57, 0.94),
          quiver = sin(32 * t) * yawn;
        ink({ scaleY: 1 + 0.056 * yawn });
        group(c, 0, 0, 0.067 * quiver, 1 - 0.1 * yawn, 1 + 0.09 * yawn, () => {
          oval(c, 0, 0, 29, 23, gold, brown, 2.7);
          for (const s of sides) {
            line(c, plum, 3, [s * 5, -9], [s * 11, -14 + 4 * yawn, s * 17, -9]);
            oval(c, 18 * s, 0, 5, 3.4, "#ff906a");
          }
          const h = 3 + 10 * yawn;
          oval(c, 0, 6, 8 + 3 * yawn, h, "#54203c", wine, 2.2);
          oval(c, 0, 6 + 0.56 * h, 6, 0.29 * h, "#ff6d89");
          if (yawn > 0.35)
            line(c, cream, 2.7, [-4, 8 - h], [0, 7 - h, 4, 8 - h]);
        });
        at(c, -31 + 11 * yawn, 11 - 2 * yawn, 0.3, 0.61, () => {
          palm(c, skin, brown);
          cuff(c, 0, 17, 23, lilac);
        });
        for (let i = 0; i < 2; i++) {
          const u = step(t, 0.19 + 0.18 * i, 0.68 + 0.2 * i),
            r = sin(PI * u);
          if (r > 0.02)
            oval(
              c,
              28 + 17 * u,
              1 - 18 * u,
              (6 - i) * r,
              (6 - i) * r,
              "#90ecff83",
              cyan,
              2,
            );
        }
      },
      ({ c, t, ink }) => {
        const feed = step(t, 0.05, 0.55),
          bite = step(t, 0.46, 0.6),
          chomp = hit(t, 0.59, 0.09) + hit(t, 0.76, 0.075);
        ink({ scaleY: 1 - 0.05 * chomp });
        at(c, -14, 0, -0.09 * chomp, 1, () => {
          const gap = 4 + 8 * (1 - bite) - 2 * chomp;
          rim(
            c,
            "#78dfb1",
            navy,
            [-24, 17],
            [-41, -27, 2, -32, 11, -14],
            [29, -20, 36, -8, 29, -gap + 1],
            [0, -gap + 2],
            [-14, 0, 0, gap - 2],
            [28, gap - 1],
            [35, 13, 24, 20, 10, 20],
            [-10, 25, -24, 17],
          );
          fill(
            c,
            "#662748",
            [28, -gap + 1],
            [3, -gap + 1],
            [-15, 0, 0, gap - 1],
            [30, gap - 1],
            [21, 0],
          );
          for (const x of [3, 15])
            fill(c, white, [x, -gap + 1], [x + 6, -gap + 1], [x + 3, -gap + 6]);
          dot(c, -2, -15, 8, cream, navy, 2.1);
          eye(c, 0, -15, 3.4, chomp);
          dot(c, 25, -14, 1.7, navy);
          oval(c, -15, 1, 5.7, 3.8, "#ffa18a");
        });
        at(c, 40 - 42 * feed, 1, feed * 1.27, 1 - bite, () => {
          dot(c, 0, 0, 11.5, "#f7b760", brown, 2.2);
          for (const [x, y] of [
            [-4, -4],
            [4, -3],
            [0, 5],
          ])
            dot(c, x, y, 2.4, brown);
        });
        for (let i = 0; i < 5; i++) {
          const u = step(t, 0.5 + i * 0.02, 0.84 + i * 0.02);
          if (u > 0 && u < 1)
            dot(
              c,
              10 + (14 + i * 5) * u,
              (i % 2 ? 12 : -11) * sin(PI * u) + 11 * u,
              2.7 * sin(PI * u),
              i % 2 ? gold : ochre,
            );
        }
      },
      ({ c, t, ink }) => {
        const blow = hold(t, 0.09, 0.59, 0.62, 0.69),
          pop = hit(t, 0.685, 0.08);
        ink({ scaleX: 1 + 0.04 * blow - 0.05 * pop });
        at(c, -11 - 7 * blow, 0, -0.11 * blow, 1, () => {
          oval(c, 0, 1, 23 + 2 * blow, 22, skin, brown);
          rim(
            c,
            "#963e43",
            plum,
            [-23, 0],
            [-32, -23, 2, -34, 19, -16],
            [24, -12, 21, -8, 16, -10],
            [4, -9, -4, -19, -6, -16],
            [-6, -9, -15, -4, -17, -8],
          );
          eye(c, -3, -3, 3.3, pop);
          eye(c, 13, -4, 3.3, pop);
          oval(c, -10, 5, 5 + blow, 3, pink);
          oval(c, 7, 8, 4 + 2 * pop, 3 + 3 * pop, wine);
        });
        at(
          c,
          -2 + 21 * blow,
          7 - 6 * blow,
          0,
          0.16 + 0.87 * blow - 0.15 * step(t, 0.63, 0.72),
          () => {
            dot(c, 0, 0, 23, "#f56d9e", wine);
            dot(c, -3, -3, 18, "#ff91ba");
            line(c, cream, 4, [-14, -7], [-11, -14, -4, -15]);
            dot(c, 3, -15, 2.1, white);
          },
        );
        for (let i = 0; i < 8; i++) {
          const a = (tau * i) / 8,
            u = step(t, 0.615, 0.87);
          if (u > 0 && u < 1)
            oval(
              c,
              20 + (17 + 17 * u) * cos(a),
              (13 + 14 * u) * sin(a),
              5 * sin(PI * u),
              2.8 * sin(PI * u),
              pink,
              null,
              0,
              a,
            );
        }
      },
      ({ c, t }) => {
        const run = hold(t, 0.04, 0.49, 0.63, 0.95);
        const x = -24 + 49 * run;
        at(c, 0, 0, 0.04 * sin(14 * t), 1, () => {
          for (const s of sides) {
            rim(c, gold, brown, [s * 15, -14], [s * 24, -26], [s * 25, -11]);
          }
          box(c, -34, -20, 68, 42, 18, lilac, plum);
          for (const s of sides) eye(c, s * 13, -10, 3.1, hit(t, 0.52, 0.08));
          box(c, -27, -2, 54, 18, 9, "#43203d", plum);
          oval(c, 4, 12, 12, 4, red);
          for (let i = -2; i <= 2; i++)
            fill(c, white, [9 * i - 3, -1], [9 * i + 4, -1], [9 * i, 6]);
          box(c, -27, -3, x + 28, 20, min(5, (x + 28) / 2), lilac);
          line(c, plum, 4, [-26, 6], [x, 6]);
          for (let u = -23; u < x; u += 5) line(c, cream, 2.5, [u, 3], [u, 9]);
          box(c, x - 4, -1, 9, 13, 2, gold, brown, 2);
          at(c, x, 8, -0.45 * sin(11 * t), 1, () =>
            oval(c, 0, 6, 4, 6, null, gold, 3),
          );
        });
      },
      ({ c, t, ink }) => {
        const sing =
          hit(t, 0.2, 0.13) + hit(t, 0.47, 0.22) + 0.67 * hit(t, 0.79, 0.12);
        ink({ scaleY: 1 + 0.051 * sing });
        at(c, 0, 2 - 0.8 * sing, 0.054 * sin(13 * t), 1, () => {
          for (const s of sides)
            group(c, 23 * s, 8, -s * 0.39 * sing, s, 1, () => {
              rim(
                c,
                blue,
                navy,
                [0, -2],
                [8, -7, 18, -4, 23, 1],
                [18, 9, 6, 12, 0, 7],
              );
            });
          oval(c, 0, -2, 31, 21, blue, navy, 2.8);
          oval(c, 0, 6, 28, 16, cream, navy, 2.4);
          const h = 3.6 + 8.8 * sing;
          oval(c, 0, 6, 23, h, plum, navy, 2.2);
          oval(c, 0, 6 + 0.5 * h, 13, h * 0.36, "#f47997");
          for (const s of sides) {
            eye(c, 20 * s, -10, 3.5, hit(t, 0.47, 0.09));
            oval(c, s * 26, -4, 3.3, 2, pink);
          }
          line(c, cyan, 3, [-10, -17], [-4, -20, 1, -19]);
        });
        for (let i = 0; i < 5; i++) {
          const u = (1.83 * t + 0.22 * i) % 1,
            r = (i % 2 ? 4 : 5.6) * sin(PI * u);
          if (r < 0.2) continue;
          const x = (i % 2 ? 1 : -1) * (31 + 13 * u + 2 * sin(14 * t + i)),
            y = -2 - 21 * u;
          dot(c, x, y, r, "#8ddfff88", cyan, 1.8);
          dot(c, x - 0.3 * r, y - 0.4 * r, 0.24 * r, cream);
        }
      },
    ],
  },
  {
    id: "lips",
    color: "#ff6889",
    duration: 2150,
    words: {
      es: ["labio", "labios", "mis labios", "tus labios"],
      ca: ["llavi", "llavis", "els teus llavis"],
      en: ["lips", "lip", "your lips", "my lips"],
      ja: ["唇", "くちびる", "口唇", "リップ"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const gloss = step(t, 0.12, 0.62),
          dab = hold(t, 0.03, 0.25, 0.59, 0.84);
        ink({ rotate: 0.025 * dab });
        at(c, -5, -4, -0.08, 1, () => {
          rim(
            c,
            "#e32b58",
            wine,
            [-31, 0],
            [-19, -6, -11, -24, 0, -12],
            [11, -24, 19, -6, 31, 0],
            [19, 26, -19, 26, -31, 0],
          );
          fill(
            c,
            "#ff6680",
            [-30, 0],
            [-13, -5, 10, 1, 30, 0],
            [12, 22, -10, 27, -30, 0],
          );
          fill(
            c,
            wine,
            [-28, 0],
            [-8, -6, 6, -6, 28, 0],
            [9, -1, 0, 10, -28, 0],
          );
          line(c, pink, 3, [-17, -9], [-13, -13, -9, -13]);
          if (gloss > 0.01)
            line(
              c,
              cream,
              3.2,
              [-12, 9],
              [
                -10 + 11 * gloss,
                10 + 4 * gloss,
                -12 + 23 * gloss,
                9 + 2 * sin(PI * gloss),
              ],
            );
        });
        at(
          c,
          -18 + 25 * gloss + 8 * (1 - dab),
          7 + 4 * (1 - dab),
          0.3 - 0.08 * gloss,
          0.93,
          () => {
            tube(c, cream, brown, 4, [0, 0], [30, 0]);
            box(c, 20, -6, 21, 12, 2, lilac, plum);
            line(c, gold, 3, [23, -5], [23, 5]);
            oval(c, 0, 0, 8, 4.2, red, wine, 2);
          },
        );
        glint(c, 17, -16, 7.6 * hit(t, 0.66, 0.21));
      },
      ({ c, t }) => {
        const purse = hold(t, 0.06, 0.29, 0.51, 0.76),
          away = step(t, 0.32, 0.84);
        at(c, -17 - 4 * purse, 0, 0.06 * purse, 1, () => {
          rim(
            c,
            light,
            brown,
            [-21, -20],
            [-13, -25, 4, -25, 7, -15],
            [11, -10, 21, -9, 14, -5],
            [9, -4],
            [13, 6],
            [11, 18, 3, 19],
            [-9, 19],
            [-15, 25],
            [-27, 19],
            [-30, -8, -21, -20],
          );
          line(c, brown, 3, [-11, -13], [-5, -9, 1, -14], [4, -16]);
          oval(c, -8, -3, 9, 5, "#ffa18a");
          const x = 17 + 5 * purse;
          rim(
            c,
            "#ef3667",
            wine,
            [4, 3],
            [8, -4, x, -6, x + 2, -1],
            [x + 3, 2, x - 1, 3],
            [x + 6, 11, x - 8, 14, 4, 3],
          );
          line(c, wine, 2.2, [8, 3], [x, 3]);
          line(c, pink, 2.2, [12, 7], [16, 8]);
        });
        heart(
          c,
          5 + 33 * away,
          1 - 16 * away,
          12 * hold(t, 0.28, 0.45, 0.72, 0.95),
          0.13 + away * 0.4,
        );
        heart(c, 12 + 19 * away, 6 + 9 * away, 7 * hit(t, 0.59, 0.23), -0.3);
      },
      ({ c, t, ink }) => {
        const bite = hold(t, 0.09, 0.34, 0.56, 0.75),
          release = hit(t, 0.79, 0.14);
        const tremor = bite * sin(31 * t);
        ink({ x: 0.018 * tremor, scaleY: 1 - 0.03 * bite });
        at(c, 1.3 * tremor, 0, 0.08 - 0.13 * bite, 1, () => {
          rim(
            c,
            "#7a2348",
            plum,
            [-35, -3],
            [0, -21, 35, -3],
            [19, 14, -18, 13, -35, -3],
          );
          rim(
            c,
            cream,
            wine,
            [-20, -8],
            [17, -8],
            [16, 1 + 3 * bite],
            [3, 3 + 3 * bite, -16, 1 + 3 * bite],
          );
          rim(
            c,
            "#e73566",
            wine,
            [-35, -3],
            [-18, -17, -10, -26, 0, -16],
            [9, -26, 21, -14, 35, -3],
            [20, -3, 10, -9, 0, -5],
            [-14, -9, -20, -2, -35, -3],
          );
          const y = 21 - 7 * bite + 3 * release;
          rim(
            c,
            "#ff5c83",
            wine,
            [-35, -3],
            [-22, -2, -17, 1, -10, 1 + 3 * bite],
            [-2, 4 + 2 * bite, 9, 4 + 2 * bite, 17, 1],
            [24, -1, 29, -2, 35, -3],
            [20, y + 5, -16, y + 7, -35, -3],
          );
          line(c, pink, 3.8, [-17, -12], [-10, -18, -6, -16]);
          line(
            c,
            "#ffc3cc",
            3.3,
            [-10, 13 - 4 * bite],
            [-3, 16 - 4 * bite, 6, 14 - 4 * bite],
          );
        });
        for (const s of sides)
          arcMarks(c, s * 37, -4, s, hit(t, 0.41, 0.18) + release);
      },
      ({ c, t }) => {
        const sip = hold(t, 0.1, 0.31, 0.68, 0.88),
          level = step(t, 0.22, 0.77);
        const x = -8 - 4 * sip;
        const straw = [
          [25, 10],
          [20, -17],
          [x, -9],
        ];
        tube(c, cream, navy, 4, ...straw);
        for (let i = 0; i < 4; i++) {
          const u = (t * 2 + 0.25 * i) % 1;
          line(
            c,
            red,
            2.8,
            [19 + (x - 20) * u, -18 + 8 * u],
            [20 + (x - 20) * u, -15 + 8 * u],
          );
        }
        at(c, x, -8, -0.14, 1, () => {
          rim(
            c,
            "#f44766",
            wine,
            [-35, -3],
            [-19, -4, -9, -19, 1, -7],
            [9, -12, 15, -6, 10, -2],
            [2, 6, -15, 5, -35, -3],
          );
          rim(
            c,
            "#ff8190",
            wine,
            [-35, -3],
            [-22, 2, -10, -1, 7, 2],
            [17, 6, 2, 14, -11, 13],
            [-21, 12, -29, 6, -35, -3],
          );
          line(c, cream, 2.8, [-16, 8], [-11, 10, -6, 9]);
          dot(c, 8, 0, 3, cream, wine, 1.7);
        });
        rim(c, "#c7f5ff", navy, [5, -4], [43, -4], [38, 26], [10, 26]);
        const y = 1 + 12 * level;
        fill(
          c,
          "#f89538",
          [9 + 2 * level, y],
          [20, y + 3 * sin(14 * t), 39 - 2 * level, y],
          [35, 23],
          [13, 23],
        );
        oval(c, 24, -4, 19, 3, cyan, navy, 2);
        line(c, cream, 2.4, [13, 2], [15, 14]);
        dot(c, 39, 0, 8, gold, brown, 2.1);
        for (const s of sides) line(c, cream, 1.7, [34, 5 * s], [44, -5 * s]);
        for (let i = 0; i < 3; i++)
          dot(
            c,
            19 + i * 5,
            21 - (7 - 2 * level) * ((t * 3 + i * 0.33) % 1),
            1.7,
            cream,
          );
      },
    ],
  },
  {
    id: "arms",
    color: "#fbb478",
    duration: 2290,
    words: {
      es: ["brazos", "brazo", "entre tus brazos", "en mis brazos"],
      ca: ["braços", "braç", "entre els teus braços", "als meus braços"],
      en: ["arms", "arm", "in your arms", "in my arms", "open arms"],
      ja: [
        "腕",
        "うで",
        "両腕",
        "りょううで",
        "腕の中",
        "うでのなか",
        "腕のなか",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const flex = hold(t, 0.09, 0.38, 0.68, 0.96),
          pump = hit(t, 0.4, 0.12) + 0.57 * hit(t, 0.63, 0.11);
        ink({ scaleX: 1 + 0.048 * pump });
        at(c, 0, 1, 0.06 * sin(13 * t), 1, () => {
          const y = 5 - 15 * flex - 2 * pump;
          rim(
            c,
            skin,
            brown,
            [32, 2],
            [23, y - 5, 9, y - 10, -5, y + 2],
            [-9, 1, -12, 2, -14, 7],
            [-15, -4, -20, -11, -24, -15],
            [-35, -17],
            [-42, 11, -40, 23, -30, 23],
            [-9, 25, 17, 25, 35, 19],
          );
          fill(
            c,
            shade,
            [-36, 15],
            [-21, 22, 1, 10, 29, 17],
            [19, 24, -23, 24, -31, 21],
          );
          line(c, brown, 2.4, [-15, 8], [-10, 2, -4, 5]);
          line(c, cream, 3, [3, y + 1], [10, y - 5, 17, y - 2]);
          at(c, -28, -15, 0.42 - 0.58 * flex, 0.87, () => {
            box(c, -12, -8, 25, 16, 6, skin, brown);
            for (const x of [-4, 3]) line(c, brown, 1.8, [x, -6], [x, -1]);
            oval(c, 8, 4, 7, 4, skin, brown, 2, -0.5);
          });
          rim(c, blue, navy, [29, -1], [45, 0], [44, 23], [27, 21]);
          line(c, cream, 3, [33, 4], [32, 18]);
        });
        for (const s of sides)
          glint(c, 8 + 15 * s, -20, 6.5 * hit(t, 0.5 + 0.07 * s, 0.22), gold);
      },
      ({ c, t, fran, ink }) => {
        const reach = hold(t, 0.03, 0.35, 0.55, 0.85),
          fold = step(t, 0.59, 0.86);
        ink({ scaleX: 1 + 0.055 * reach });
        for (const s of sides)
          group(c, 0, 0, 0, s, 1, () => {
            tube(
              c,
              lilac,
              navy,
              11,
              [9, 11],
              [18, 15, 20 + 10 * reach, 15 - 9 * reach],
            );
          });
        fran(
          0,
          1 - 2 * reach,
          1.11,
          0.08 * sin(10 * t),
          reach + fold > 0.6 ? "laugh" : "smile",
        );
        for (const s of sides)
          group(c, 0, 0, 0, s, 1, () => {
            const x = 20 + 24 * reach - 15 * fold,
              y = 1 - 5 * reach + 17 * fold + 1.3 * s * fold;
            tube(
              c,
              lilac,
              navy,
              10,
              [20 + 10 * reach, 15 - 9 * reach],
              [x - 3 + 9 * fold, y + 4],
            );
            at(c, x, y, 0.8 * reach - 1.46 * fold, 0.52 - 0.21 * fold, () =>
              palm(c, skin, brown),
            );
            heart(
              c,
              26,
              -14 - 3 * reach,
              8.7 * hit(t, 0.45 + 0.05 * s, 0.27),
              0.22,
            );
          });
      },
      ({ c, t, ink }) => {
        const lean =
          10 * hit(t, 0.22, 0.2) -
          13 * hit(t, 0.49, 0.22) +
          17 * hit(t, 0.76, 0.21);
        const gripY = -15 + lean * lean * 0.021;
        ink({ rotate: lean * 0.0016 });
        box(c, -51, 20, 102, 7, 3, "#ab604a", plum);
        for (const s of sides) {
          const base = 28 * s;
          box(c, base - 12, 16, 24, 6, 3, s < 0 ? cyan : pink, plum, 2);
          const flesh = s < 0 ? ochre : skin,
            edge = s < 0 ? plum : brown;
          group(c, 0, 0, 0, s, 1, () => {
            const x = lean * s + 3;
            rim(
              c,
              flesh,
              edge,
              [46, 2],
              [40, -4, 33, -3, 30, 3],
              [x + 2, gripY - 4],
              [x - 4, gripY + 5],
              [9, 13, 22, 22, 29, 18],
              [46, 14],
            );
            line(c, edge, 2.1, [30, 3], [29, 6, 30, 9]);
            line(c, light, 2.5, [x + 4, gripY + 5], [x * 0.48 + 14, 8]);
            rim(
              c,
              s < 0 ? blue : red,
              dark,
              [45, -6],
              [54, -3],
              [54, 16],
              [42, 17],
            );
            line(c, cream, 2.6, [46, 0], [45, 11]);
          });
        }
        at(c, lean, gripY, 0.02 * lean, 1, () => {
          box(c, -11, -8, 21, 16, 5, ochre, plum);
          box(c, -4, -8, 14, 16, 5, skin, brown);
          for (const y of [-2, 3]) line(c, brown, 1.7, [-3, y], [4, y]);
          tube(c, skin, brown, 4.4, [6, -4], [1, -9], [-5, -7]);
          tube(c, ochre, plum, 4.1, [-7, -2], [-3, -5], [1, -4]);
        });
        for (const s of sides)
          arcMarks(c, lean + 15 * s, gripY, s, hit(t, 0.45, 0.18));
      },
      ({ c, t, ink }) => {
        const holdTight = hold(t, 0.06, 0.36, 0.64, 0.9),
          rock = sin(12 * t);
        ink({ rotate: 0.022 * rock });
        at(c, 2 * rock, -1, 0.085 * rock, 1, () => {
          for (const s of sides) {
            const x = s * (28 - 6 * holdTight);
            tube(c, lilac, navy, 11, [s * 42, -8], [x, 10]);
            oval(c, s * 11, -15, 6.5, 6.5, ochre, plum);
            dot(c, s * 11, -15, 3.2, pink);
          }
          oval(c, 0, 9, 14, 13, ochre, brown);
          oval(c, 0, 10, 9.3, 9, light);
          oval(c, 0, -6, 15, 12, skin, brown);
          for (const s of sides) {
            oval(c, s * (12 + rock), 19, 6.4, 5.8, ochre, brown, 2.1, s * 0.34);
            oval(c, s * (12 + rock), 19, 3.7, 3.1, light);
            eye(c, s * 7, -8, 2, holdTight);
          }
          oval(c, 0, -3, 7, 5, cream);
          oval(c, 0, -4, 3, 1.9, brown);
          line(c, brown, 1.6, [-3, -1], [0, 1, 3, -1]);
          for (const s of sides) {
            const x = s * (17 - 13 * holdTight),
              y = 11 + s * 3;
            tube(
              c,
              lilac,
              navy,
              9,
              [s * (28 - 6 * holdTight), 10],
              [x + s * 3, y],
            );
            line(c, cream, 2.8, [x + 7 * s, y - 4], [x + 7 * s, y + 4]);
            oval(c, x, y, 7, 5, skin, brown, 2.2, -s * 0.33);
          }
        });
        heart(c, 30, -15, 7 * hit(t, 0.45, 0.22), 0.24);
      },
    ],
  },
  {
    id: "chest",
    color: "#ff927b",
    duration: 2260,
    words: {
      es: ["pecho", "pechos", "en mi pecho", "en tu pecho"],
      ca: ["pit", "pits", "al meu pit", "al teu pit"],
      en: ["chest", "my chest", "your chest", "rib cage"],
      ja: ["胸", "むね", "胸の中", "むねのなか", "胸元", "むなもと"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const beat =
          hit(t, 0.21, 0.103) + hit(t, 0.46, 0.14) + 0.78 * hit(t, 0.69, 0.11);
        ink({ scale: 1 + 0.051 * beat });
        group(c, 0, 0, 0, 1 + 0.04 * beat, 1, () => {
          rim(
            c,
            blue,
            navy,
            [-38, 18],
            [-36, -13, -25, -18, -9, -21],
            [10, -21],
            [31, -14, 36, -10, 39, 18],
            [27, 19],
            [25, 25],
            [-26, 25],
            [-27, 19],
          );
          fill(c, "#3370bd", [-27, 16], [-12, 23, 24, 17], [24, 24], [-25, 24]);
          line(c, navy, 2, [-4, -8], [-4, 23]);
          for (const y of [0, 10, 19]) dot(c, -1, y, 1.7, cream);
          rim(c, skin, brown, [-12, -22], [12, -22], [0, -7]);
          for (const s of sides)
            rim(
              c,
              cream,
              navy,
              [12 * s, -22],
              [0, -8],
              [13 * s, -4],
              [21 * s, -16],
            );
          heart(c, 14, 3 - 5 * beat, 8 + 4 * beat, 0.1 * sin(23 * t));
          rim(c, cyan, navy, [4, 7], [24, 7], [23, 17], [14, 22], [5, 17]);
          line(c, white, 2, [8, 10], [20, 10]);
        });
        arcMarks(c, 35, -5, 1, beat);
      },
      ({ c, t, ink }) => {
        const air = hold(t, 0.03, 0.43, 0.5, 0.92);
        const pulse =
          hit(t, 0.26, 0.12) + hit(t, 0.47, 0.11) + hit(t, 0.73, 0.12);
        ink({ scaleX: 1 + 0.05 * air, y: -0.036 * air });
        group(c, 0, 1 - 2 * air, 0, 0.85 + 0.2 * air, 0.94 + 0.08 * air, () => {
          rim(
            c,
            "#194d76",
            navy,
            [-9, -25],
            [9, -25],
            [10, -19],
            [31, -15, 37, -13, 39, 7],
            [28, 8],
            [24, 25],
            [-24, 25],
            [-28, 8],
            [-39, 7],
            [-37, -13, -31, -15, -10, -19],
          );
          line(c, cyan, 3, [-8, -24], [-9, -18], [-32, -15, -34, -9, -36, 3]);
          line(c, cyan, 3, [8, -24], [9, -18], [32, -15, 34, -9, 36, 3]);
          line(c, "#9aebff", 5, [0, -14], [0, 12]);
          for (const s of sides)
            group(c, 0, 0, 0, s, 1, () => {
              line(c, cream, 3, [2, -13], [11, -18, 21, -12]);
              for (let i = 0; i < 4; i++) {
                const x = 17 + 6 * air + 1.6 * sin(i),
                  y = -8 + 7 * i;
                line(
                  c,
                  "#bbf4ff",
                  3.8,
                  [2, y],
                  [x - 2, y - 6 + 2 * i, x, y + 4],
                );
              }
            });
          heart(c, 7, 2, 9.6 + 3 * pulse);
        });
      },
      ({ c, t, ink }) => {
        const strikes = [0.25, 0.47, 0.72];
        const beat = strikes.reduce((p, m) => p + hit(t, m, 0.09), 0);
        const puff = hold(t, 0.03, 0.24, 0.77, 0.97);
        ink({ scaleX: 1 + 0.055 * beat, y: -0.03 * puff + 0.02 * beat });
        const fur = "#6b5489",
          edge = "#281e3c",
          muzzle = "#e6b598";
        at(c, 0, 1 - 2 * puff + beat, 0, 1, () => {
          rim(
            c,
            fur,
            edge,
            [-36, 22],
            [-54, 22, -54, -2, -38, -8],
            [-22, -15, 22, -15, 38, -8],
            [54, -2, 54, 22, 36, 22],
            [21, 26],
            [-21, 26],
          );
          group(c, 0, 0, 0, 1 + 0.05 * puff, 1 + 0.05 * puff, () => {
            rim(
              c,
              muzzle,
              edge,
              [0, 1],
              [-15, -7, -31, -2, -30, 11],
              [-30, 25, -9, 28, 0, 22],
              [9, 28, 30, 25, 30, 11],
              [31, -2, 15, -7, 0, 1],
            );
            line(c, "#ab695d", 2.3, [0, 7], [0, 17]);
            for (const s of sides)
              line(c, light, 2.4, [6 * s, 5], [13 * s, 2, 20 * s, 5]);
          });
          at(c, 0, -13 + 1.6 * beat, 0, 1, () => {
            for (const s of sides) dot(c, s * 16, 1, 5, muzzle, edge, 2);
            oval(c, 0, -1, 16, 14, fur, edge);
            fill(c, fur, [-6, -11], [-7, -17], [1, -14], [5, -17], [6, -10]);
            oval(c, 0, 3, 13, 10, muzzle);
            for (const s of sides) {
              dot(c, s * 7, 0, 2.5, edge);
              line(c, edge, 2.6, [3 * s, -3], [10 * s, -6]);
            }
            oval(c, 0, 4, 5.2, 2.8, edge);
            line(c, edge, 1.9, [-4, 8], [0, 10, 4, 8]);
          });
          for (const s of sides) {
            const k = strikes.filter((m, i) => i % 2 === (s + 1) / 2);
            const swing = k.reduce((p, m) => p + hit(t, m, 0.18), 0);
            const impact = k.reduce((p, m) => p + hit(t, m + 0.019, 0.097), 0);
            const x = s * (40 - 24 * swing),
              y = 1 + 11 * swing - 5 * sin(PI * swing);
            tube(
              c,
              fur,
              edge,
              13,
              [s * 42, 12],
              [s * 43, 24, x + s * 7, 16, x, y],
            );
            at(c, x, y, s * (0.32 - 0.72 * swing), 1, () => {
              box(c, -10, -9, 20, 18, 6, "#92749e", edge);
              for (let j = -1; j <= 1; j++)
                line(c, edge, 1.9, [j * 5, -7], [j * 5, -3]);
              oval(c, -s * 6, 5, 5.2, 3.8, "#b79cb9", edge, 2);
            });
            if (impact > 0.04)
              for (const [dx, dy] of [
                [0, -1],
                [-0.87, -0.5],
                [-0.94, 0.43],
              ]) {
                const r = 9 * impact;
                line(
                  c,
                  cream,
                  3.1,
                  [x + s * dx * 11, y + dy * 11],
                  [x + s * dx * (11 + r), y + dy * (11 + r)],
                );
              }
          }
        });
      },
      ({ c, t, ink }) => {
        const listen = hold(t, 0.06, 0.36, 0.7, 0.91),
          beat = hit(t, 0.38, 0.09) + hit(t, 0.57, 0.1);
        ink({ scale: 1 + 0.044 * beat });
        at(c, -10, 0, 0, 1, () => {
          rim(
            c,
            "#6f9ee4",
            navy,
            [-34, 18],
            [-31, -11, -24, -14, -10, -21],
            [12, -21],
            [27, -15, 33, -13, 35, 18],
            [23, 18],
            [22, 24],
            [-22, 24],
            [-23, 18],
          );
          rim(
            c,
            skin,
            brown,
            [-12, -20],
            [12, -20],
            [10, -4, -10, -4, -12, -20],
          );
          line(c, cream, 3.5, [-15, -17], [-9, 1, 10, 1, 15, -17]);
          for (const s of sides) line(c, navy, 2.2, [22 * s, 17], [21 * s, 7]);
          heart(c, 3, 5, 9 + 3 * beat);
        });
        const x = 24 - 21 * listen,
          y = 15 - 8 * listen;
        const tubePath = [
          [x, y],
          [x + 2, 29, 40, 31, 40, 2],
        ];
        tube(c, "#47878e", navy, 3.6, ...tubePath);
        for (const s of sides) {
          const hook = [
            [40, 4],
            [40 + s * 13, -1, 40 + s * 10, -20, 40 + s * 5, -20],
          ];
          tube(c, cream, navy, 2.9, ...hook);
          dot(c, 40 + 5 * s, -20, 3.1, mint, navy, 1.8);
        }
        dot(c, x, y, 9 + 1.2 * beat, cyan, navy, 2.6);
        dot(c, x, y, 5.7, "#47708a", white, 1.7);
        glint(c, x + 4, y - 5, 5 * beat);
      },
      ({ c, t }) => {
        const lock = step(t, 0.06, 0.32),
          spread = hold(t, 0.22, 0.46, 0.67, 0.91);
        const shine = step(t, 0.28, 0.77),
          click = hit(t, 0.36, 0.11);
        at(c, 0, -13 + 2 * click, 0.06 * sin(t * 11), 0.98, () => {
          rim(
            c,
            "#839bd3",
            navy,
            [-15, 8],
            [-18, -6, -10, -12, 0, -12],
            [11, -12, 17, -5, 15, 8],
            [0, 14],
          );
          line(c, "#c8e7f3", 3, [-10, -4], [-6, -9, 4, -8]);
          box(c, -15, -2, 30, 8, 3, dark, navy, 2);
          for (const s of sides) dot(c, 6 * s, 2, 2.1, cream);
          rim(
            c,
            red,
            wine,
            [-3, -11],
            [-6, -17, 14, -19, 20, -10],
            [10, -12, 3, -8],
          );
          dot(c, 0, -10, 3.5, gold, brown, 1.7);
        });
        group(c, 0, 8 + click, 0, 0.96, 0.75, () => {
          rim(
            c,
            navy,
            dark,
            [-21, -17],
            [21, -17],
            [22, 18],
            [0, 27],
            [-22, 18],
          );
          for (const s of sides)
            group(c, s * 6 * (1 - lock), 0, 0, s, 1, () => {
              rim(
                c,
                "#5c75a9",
                navy,
                [0, -6],
                [13, -22],
                [28, -18],
                [26, 7],
                [19, 18],
                [0, 24],
              );
              fill(
                c,
                "#a4cadd",
                [2, -5],
                [12, -20],
                [22, -17],
                [17, 4],
                [2, 16],
              );
              rim(
                c,
                "#7493ca",
                navy,
                [18, -20],
                [35, -20, 39, -12, 40, -1],
                [28, 4],
                [19, -4],
              );
              line(c, gold, 3.1, [25, -12], [36, -6]);
              line(c, cream, 2.5, [3, -7], [14, -20]);
              line(c, navy, 2.7, [2, 17], [18, 11]);
              group(c, 4, 2, -0.17 * spread, 0.35 + 0.65 * spread, 1, () => {
                rim(
                  c,
                  gold,
                  brown,
                  [0, -3],
                  [16, -5, 19, -8],
                  [20, 2, 5, 7],
                  [2, 5],
                );
                line(c, cream, 1.7, [5, -1], [14, -3]);
              });
            });
          rim(c, red, wine, [-7, 0], [0, -6], [7, 0], [0, 11]);
          fill(c, pink, [-4, 0], [0, -4], [0, 7]);
          heart(c, 0, 3, 6 + 4 * hit(t, 0.49, 0.15));
          glint(c, -27 + 54 * shine, -9 + 4 * shine, 8 * sin(PI * shine));
        });
      },
    ],
  },
  {
    id: "body",
    color: "#7ee0d6",
    duration: 2330,
    words: {
      es: ["cuerpo", "cuerpos", "mi cuerpo", "tu cuerpo"],
      ca: ["cos", "cossos", "el meu cos", "el teu cos"],
      en: ["body", "bodies", "whole body"],
      ja: ["体", "からだ", "身体", "しんたい", "全身", "ぜんしん"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const spring = sin(PI * step(t, 0.1, 0.86)),
          fly = spring * spring,
          land = hit(t, 0.14, 0.095) + hit(t, 0.83, 0.11);
        ink({ y: 0.048 * land - 0.041 * fly });
        oval(c, 0, 26, 20 - 6 * fly, 2.5, "#414a78");
        group(
          c,
          0,
          4 - 5 * fly,
          0,
          1 + 0.08 * land,
          0.88 + 0.09 * fly - 0.08 * land,
          () => {
            for (const s of sides) {
              const x = s * (5 + 14 * fly),
                y = 21 - 4 * fly;
              tube(c, navy, dark, 6, [4 * s, 6], [x, y]);
              tube(c, gold, plum, 4, [x, y], [x + 5 * s, y - 0.8]);
              const w = s * (11 + 13 * fly),
                a = 7 - 24 * fly;
              tube(c, ochre, plum, 5, [6 * s, -6], [w, a]);
              dot(c, w, a, 3.4, light, brown, 1.6);
            }
            box(c, -8, -10, 16, 19, 5, mint, navy);
            line(c, white, 2.6, [-6, 1], [6, -3]);
            dot(c, 0, -17, 8, ochre, plum, 2.3);
            fill(
              c,
              dark,
              [-8, -16],
              [-10, -27, 6, -29, 9, -19],
              [3, -21, -1, -19, -8, -16],
            );
            for (const s of sides) dot(c, 3.3 * s, -16, 1.3, dark);
          },
        );
        for (const s of sides)
          line(
            c,
            cyan,
            3,
            [s * (28 + 4 * fly), 5],
            [s * 37, 0, s * (29 + 4 * fly), -9],
          );
      },
      ({ c, t }) => {
        const twist = sin(8 * t - 2),
          bend = step(t, 0.17, 0.5) - step(t, 0.56, 0.9);
        oval(c, 0, 23, 24, 4, "#aa603c", plum);
        oval(c, 0, 22, 22, 2.6, light);
        line(c, plum, 3, [0, 1], [0, 20]);
        const joint = (x, y) => dot(c, x, y, 3.2, light, brown, 1.7);
        for (const s of sides) {
          const x = s * 6 + 8 * twist;
          tube(c, "#eab467", brown, 4, [s * 4, 4], [x, 12], [s * 11, 20]);
          joint(x, 12);
        }
        oval(c, 0, 4, 8, 5, ochre, brown, 2);
        at(c, 0, 1, 0.26 * twist, 0.92, () => {
          rim(
            c,
            "#efbd77",
            brown,
            [-5, 1],
            [-10, -10, -9, -13],
            [0, -18, 9, -13],
            [8, -4, 5, 1],
          );
          line(c, cream, 2.3, [-5, -11], [-3, -6]);
          oval(c, 1, -21, 6.5, 7.4, skin, brown, 2.2);
          for (const s of sides) {
            const x = s * (17 + 4 * bend),
              y = -5 - 7 * bend * s;
            const u = s * (22 + 6 * bend),
              v = y + 8 - 16 * bend;
            tube(c, skin, brown, 4, [s * 8, -11], [x, y], [u, v]);
            joint(8 * s, -11);
            joint(x, y);
            oval(c, u, v, 3.1, 4, light, brown, 1.7, s * 0.66);
          }
        });
      },
      ({ c, t, ink }) => {
        const spread = 0.09 + 0.91 * sin(PI * step(t, 0.055, 0.94));
        const swept = step(t, 0.055, 0.497);
        ink({ scaleX: 1 + 0.05 * spread });
        oval(c, 0, 0, 47, 28, "#e1faff", navy, 2.2);
        for (const s of sides)
          group(c, 0, 0, 0, s, 1, () => {
            const x = 17 + 13 * swept;
            fill(
              c,
              "#9bcde9",
              [3, -8],
              [x - 5, -9 - 10 * swept, x, -6 - 11 * swept],
              [x + 8, 2, 14, 11],
              [20, 22 - 4 * swept],
              [4, 26],
              [0, 9],
            );
            const a = 1.2 - 1.65 * spread;
            const handX = 7 + 21 * cos(a),
              handY = -6 + 20 * sin(a);
            tube(c, blue, navy, 7, [5, 4], [7 + 11 * spread, 21 - 5 * spread]);
            oval(
              c,
              9 + 11 * spread,
              22 - 5 * spread,
              6.6,
              4.2,
              plum,
              navy,
              1.8,
              -0.31,
            );
            tube(c, red, wine, 7, [6, -5], [handX, handY]);
            oval(c, handX, handY, 5, 5.5, gold, brown, 1.9);
            dot(c, handX + 2, handY + 3, 2.8, gold);
            for (let j = 0; j < 3; j++) {
              const spray = hit(t, 0.32 + 0.035 * j, 0.18);
              dot(
                c,
                32 + 4 * j + 7 * spray,
                -7 + 9 * j - 4 * spread - 7 * spray,
                1.8 + 1.1 * spray,
                white,
              );
            }
          });
        box(c, -9, -9, 18, 18, 5, red, wine);
        line(c, cream, 2, [0, -4], [0, 7]);
        box(c, -11, -11, 22, 6, 3, mint, jade, 1.8);
        oval(c, 0, -16, 12, 10, skin, brown, 2);
        rim(
          c,
          "#7552ba",
          plum,
          [-12, -16],
          [-12, -31, 12, -31, 12, -16],
          [0, -21, -12, -16],
        );
        line(c, lilac, 4, [-10, -18], [0, -22, 10, -18]);
        for (const s of sides) eye(c, 4.6 * s, -14, 1.7, hit(t, 0.51, 0.2));
        line(c, brown, 1.6, [-2, -11], [0, -9, 2, -11]);
      },
      ({ c, t, ink }) => {
        const extend = hold(t, 0.03, 0.44, 0.65, 0.96),
          lean = 0.1 + 0.95 * extend;
        ink({ rotate: -0.034 * extend });
        oval(c, -4, 25, 22, 2.5, "#4b3c6b");
        tube(c, light, plum, 5, [-4, 3], [-5, 21], [1, 23]);
        tube(
          c,
          skin,
          plum,
          5,
          [-4, 3],
          [-12 - 23 * extend, 20 - 29 * extend],
          [-17 - 23 * extend, 20 - 31 * extend],
        );
        at(c, -4, 3, lean, 1, () => {
          tube(c, skin, brown, 4, [0, -9], [-13, -13], [-22, -9 + 6 * extend]);
          tube(c, light, brown, 4, [1, -9], [10, -14], [17, -21]);
          rim(
            c,
            red,
            wine,
            [-6, -10],
            [0, -14, 6, -10],
            [5, -1],
            [10, 5],
            [-10, 5],
            [-5, -1],
          );
          line(c, cream, 2.3, [-4, -5], [4, -5]);
          dot(c, -6, -21, 4.7, brown, plum, 1.8);
          dot(c, 0, -18, 7.3, skin, brown);
          fill(
            c,
            plum,
            [-7, -17],
            [-8, -28, 6, -28, 7, -21],
            [-2, -20, -4, -14, -7, -17],
          );
          line(c, brown, 1.7, [1, -17], [3, -15, 5, -17]);
        });
        star(c, 29, -12 - 4 * extend, 6 * hit(t, 0.52, 0.34), t * 3);
      },
    ],
  },
  {
    id: "skin",
    color: "#ffc59f",
    duration: 2270,
    words: {
      es: [
        "piel",
        "pieles",
        "mi piel",
        "tu piel",
        "a flor de piel",
        "piel de gallina",
      ],
      ca: [
        "pell",
        "pells",
        "la teva pell",
        "la meva pell",
        "a flor de pell",
        "pell de gallina",
      ],
      en: ["skin", "my skin", "your skin", "bare skin", "goosebumps"],
      ja: ["肌", "はだ", "素肌", "すはだ", "皮膚", "ひふ"],
    },
    scenes: [
      ({ c, t }) => {
        const fall = step(t, 0.07, 0.35),
          shine = step(t, 0.32, 0.74);
        at(c, 0, 6, 0.08 * sin(9 * t), 1, () => {
          rim(
            c,
            ochre,
            plum,
            [-43, -12],
            [3, -8, 29, -12],
            [44, -13, 48, 15, 35, 16],
            [0, 12, -43, 17],
          );
          box(c, -48, -13, 14, 31, 4, mint, jade);
          fill(
            c,
            skin,
            [-32, -8],
            [-11, -6, 18, -9, 34, -8],
            [42, -6, 39, 6, 29, 5],
            [-18, 0, -32, 7],
          );
          for (const [x, y] of [
            [-22, -3],
            [-14, 0],
            [-21, 4],
            [23, 7],
            [31, 3],
            [19, 0],
          ])
            dot(c, x, y, 1.6, brown);
          const r = sin(PI * shine);
          if (r > 0.01) oval(c, 5, -7, 22 * r, 3 + 2 * r, cream);
          if (shine > 0.03)
            line(c, cream, 3, [-9, -6], [0, -3, 3 + 14 * shine, -6]);
        });
        drop(c, 4, -16 + 17 * fall, 8 * (1 - step(t, 0.31, 0.47)), white, blue);
        for (const s of sides)
          glint(
            c,
            4 + s * 21,
            -10,
            8 * hit(t, 0.51 + 0.085 * s, 0.19),
            s < 0 ? gold : "#dfffff",
          );
      },
      ({ c, t, ink }) => {
        const gust = step(t, 0.03, 0.86),
          chill = hold(t, 0.16, 0.38, 0.65, 0.91);
        const shiver = chill * sin(63 * t);
        ink({ x: 0.014 * shiver });
        at(c, 0, 7 + 1.3 * shiver, 0.04 * shiver, 1, () => {
          rim(
            c,
            skin,
            brown,
            [-39, -12],
            [-2, -11, 21, -8],
            [33, -12],
            [45, -10, 50, -3, 48, 4],
            [48, 11, 42, 14, 35, 10],
            [28, 6, 19, 9],
            [2, 14, -39, 15],
          );
          fill(
            c,
            "#f99c76",
            [-38, 8],
            [-5, 12, 24, 4],
            [33, 9],
            [21, 6, -7, 14, -38, 13],
          );
          line(c, brown, 2.1, [34, -7], [27, -1, 36, 2], [42, 3]);
          for (let i = 0; i < 3; i++)
            line(
              c,
              brown,
              1.7,
              [35 + 5 * i, 6 + (i % 2)],
              [34 + 5 * i, 10 + (i % 2)],
            );
          box(c, -51, -15, 17, 33, 4, lilac, plum);
          line(c, cream, 3, [-40, -11], [-40, 14]);
          for (let i = 0; i < 6; i++) {
            const x = -27 + i * 8.5,
              y = -11 + i * 0.5;
            const rise = hold(
              t,
              0.26 - 0.03 * i,
              0.53 - 0.03 * i,
              0.73 - 0.03 * i,
              0.94 - 0.03 * i,
            );
            const h = 5 * rise;
            fill(
              c,
              skin,
              [x - 5, y + 3],
              [x - 3, y - h * 1.5, x + 3, y - h * 1.5, x + 5, y + 3],
            );
            line(c, brown, 2, [x - 4, y], [x, y - 2 * h, x + 4, y]);
            line(
              c,
              umber,
              2,
              [x, y - h * 0.6],
              [x + 5 - 4 * rise, y - 2 - 8 * rise],
            );
            dot(c, x - 2, y + 7, 1.6, ochre);
            oval(c, x + 2, y + 12, 2.2, 1.2, light);
          }
        });
        const x = 34 - 69 * gust;
        at(c, x, -17, 1.9 * gust, 0.95, () => {
          for (let i = 0; i < 3; i++)
            at(c, 0, 0, (i * PI) / 3, 1, () => {
              line(c, cyan, 3.1, [-10, 0], [10, 0]);
              for (const s of sides)
                line(c, "#dfffff", 2, [8 * s, -3.2], [5 * s, 0], [8 * s, 3.2]);
            });
        });
        for (let j = 0; j < 2; j++)
          line(
            c,
            cyan,
            2.7,
            [x + 12, -20 + 6 * j],
            [x + 18, -18 + 6 * j, x + 22, -22 + 6 * j],
          );
      },
      ({ c, t, ink }) => {
        const pinch = hold(t, 0.04, 0.22, 0.66, 0.82);
        const pull =
          hold(t, 0.16, 0.5, 0.63, 0.79) -
          0.14 * hit(t, 0.81, 0.07) +
          0.07 * hit(t, 0.9, 0.065);
        const edge = 24 + 19 * pull;
        ink({ scaleX: 1 + 0.085 * pull, rotate: -0.023 * pinch });
        at(c, -15, -1, 0, 1, () => {
          dot(c, -25, 3, 6, shade, brown);
          oval(c, 0, -4, 27, 22, "#71374d", plum);
          rim(
            c,
            skin,
            brown,
            [-24, 2],
            [-24, -21, 21, -23, 24, -3],
            [25, 4, edge, 6, edge, 12],
            [edge, 21, 19, 19, 12, 24],
            [-7, 32, -25, 20, -24, 2],
          );
          fill(
            c,
            "#71374d",
            [-24, 4],
            [-28, -12, -15, -22, 2, -22],
            [18, -22, 25, -15, 24, -4],
            [17, -8, 12, -5, 7, -13],
            [4, -6, -4, -7, -10, -10],
            [-16, -4, -22, -6, -24, 4],
          );
          line(c, "#ce7991", 2.7, [-18, -15], [-13, -20, -8, -19]);
          oval(c, -15, 9, 6, 4, "#fa9076");
          oval(c, 0, 6, 3.6, 2.9, shade, brown, 1.6);
          eye(c, -10, 0, 3.2);
          if (pinch > 0.52) line(c, plum, 2.9, [8, -3], [13, 0], [8, 3]);
          else eye(c, 10, 0, 3.2);
          line(c, plum, 2.7, [-6, 14], [-2, 19, 5 + 5 * pull, 13]);
          const w = 7 + 8 * pull;
          oval(c, edge - w - 1, 12, w, 5.6, "#fd896c");
          for (let i = 0; i < 4; i++)
            dot(
              c,
              edge - 5 - i * (2.8 + 3 * pull),
              10 + 3 * (i % 2),
              1.5,
              brown,
            );
          if (pull > 0.14) line(c, light, 2.3, [16, 7], [edge - 6, 8]);
        });
        const tip = edge - 15 + 8 * (1 - pinch),
          gap = 6 + 7 * (1 - pinch);
        at(c, tip, 11, -0.1 - 0.12 * pull, 1, () => {
          const reach = 23;
          rim(
            c,
            light,
            brown,
            [reach + 6, -10],
            [reach - 7, -21, 8, -gap - 11, 0, -gap - 5],
            [-9, -gap + 1, 1, -gap + 9, 6, -gap + 2],
            [16, -gap - 3, 18, -gap + 1],
            [22, gap - 1, 5, gap - 5],
            [1, gap - 6, -7, gap - 4, -5, gap + 2],
            [-3, gap + 7, 12, gap + 8, reach + 8, 10],
          );
          line(c, shade, 2.2, [11, -gap - 4], [11, -gap]);
          oval(c, 2, gap, 3.7, 2.1, "#ef9789");
          line(c, cream, 1.5, [0, gap], [3, gap]);
          box(c, reach + 1, -11, 10, 23, 3, mint, plum, 2);
          line(c, cream, 2.2, [reach + 5, -8], [reach + 5, 8]);
        });
        if (pull > 0.24)
          for (const s of sides)
            line(
              c,
              gold,
              2.6,
              [edge - 16, -7],
              [edge - 17 + 7 * s, -9 - 6 * pull],
            );
      },
      ({ c, t }) => {
        const sweep = step(t, 0.12, 0.52),
          back = step(t, 0.61, 0.92);
        const brush = hold(t, 0.04, 0.28, 0.6, 0.98);
        at(c, -13, 0, 0.05 * brush, 1, () => {
          rim(
            c,
            light,
            brown,
            [-19, -22],
            [7, -26, 17, -20, 18, -10],
            [20, -2, 27, 0, 21, 4],
            [20, 8],
            [14, 9],
            [18, 12],
            [14, 24, -2, 23, -15, 18],
            [-29, 12, -27, -13, -19, -22],
          );
          fill(
            c,
            "#88525f",
            [-22, -19],
            [-16, -25, 9, -26, 13, -21],
            [-2, -20, -7, -9, -20, -2],
          );
          line(c, plum, 2.8, [-5, -8], [1, -3, 9, -8], [11, -10]);
          line(c, plum, 2, [-4, -7], [-7, -5]);
          oval(
            c,
            -5,
            4,
            8 + 5 * sweep,
            4 + 3 * brush,
            sweep > 0.24 ? "#fa837c" : "#f2a079",
          );
          for (const [x, y] of [
            [-10, 1],
            [-6, 5],
            [-2, 1],
            [1, 6],
          ])
            dot(c, x, y, 1.2, brown);
          line(c, wine, 2.5, [8, 12], [10, 14, 17, 11]);
        });
        at(
          c,
          7 - 22 * sweep + 37 * back,
          7 - 4 * brush,
          -0.13 + 0.41 * sweep - 0.53 * back,
          1,
          () => {
            box(c, 14, -4, 24, 8, 3, lilac, plum);
            rim(
              c,
              pink,
              wine,
              [-4, -10],
              [-11, -8, -12, 8, -4, 10],
              [10, 6],
              [10, -6],
            );
            line(c, "#ffdbbc", 2.7, [-5, -5], [-6, 1, -4, 6]);
            box(c, 8, -6, 11, 12, 2, gold, brown);
            line(c, cream, 2, [11, -3], [16, -3]);
          },
        );
        for (let i = 0; i < 3; i++) {
          const u = step(t, 0.43 + 0.07 * i, 0.73 + 0.07 * i);
          glint(
            c,
            2 + 11 * i,
            -2 - 14 * u,
            5 * sin(PI * u),
            i === 1 ? cream : pink,
          );
        }
      },
    ],
  },
  {
    id: "blood",
    color: "#ff4866",
    duration: 2080,
    words: {
      es: ["sangre", "mi sangre", "tu sangre", "en mis venas"],
      ca: ["sang", "la meva sang", "la teva sang", "a les venes"],
      en: ["blood", "my blood", "your blood", "in my veins"],
      ja: [
        "血",
        "血潮",
        "ちしお",
        "血液",
        "けつえき",
        "血が流れる",
        "ちがながれる",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const merge = step(t, 0.06, 0.46),
          squash = hit(t, 0.43, 0.094),
          bounce = hit(t, 0.57, 0.14);
        ink({ scaleY: 1 - 0.052 * squash + 0.042 * bounce });
        oval(c, 0, 25, 19 + 4 * squash, 2.6, "#81294f");
        for (const s of sides)
          drop(
            c,
            s * (37 - 28 * merge),
            9 - 12 * sin(PI * merge),
            8 * (1 - step(t, 0.31, 0.46)),
            pink,
            wine,
          );
        group(
          c,
          0,
          5 + 3 * squash - 4 * bounce,
          0,
          0.88 + 0.15 * merge + 0.22 * squash,
          0.87 + 0.13 * merge - 0.2 * squash,
          () => {
            drop(c, 0, 0, 17, red, wine);
            for (const s of sides) eye(c, s * 7, 0, 2.3, squash);
            line(c, wine, 2.3, [-4, 6], [0, 10 + 3 * bounce, 4, 6]);
          },
        );
        for (const s of sides)
          heart(
            c,
            s * 26,
            -8 - 9 * step(t, 0.44, 0.79),
            8 * hit(t, 0.58 + 0.04 * s, 0.19),
            s * 0.3,
          );
      },
      ({ c, t }) => {
        const pulse = sin(19 * t);
        for (const s of sides) {
          const y = s * (15 + 2 * pulse);
          tube(
            c,
            "#ff8390",
            wine,
            5,
            [-48, y - 3],
            [-10, y + 14, 20, y - 12, 48, y + 1],
          );
        }
        for (let i = 0; i < 5; i++) {
          const u = (i * 0.2 + 0.8 * t) % 1;
          const r = 0.86 * sin(PI * u) ** 0.33;
          if (r > 0.04)
            at(
              c,
              -52 + 104 * u,
              5 * sin(tau * u) + 4 * sin(7 * u + i),
              t * 4 + i * 1.5,
              r,
              () => {
                oval(c, 0, 0, 13, 9, red, wine, 2.9);
                oval(c, 0, 0, 7, 4, "#af214c");
                line(c, "#ffb8a4", 2.4, [-9, -3], [-6, -7, 2, -6]);
              },
            );
        }
      },
      ({ c, t }) => {
        const level = step(t, 0.08, 0.74),
          drip = step(t, 0.45, 0.92);
        const hose = [
          [-6, 18],
          [-6, 27, 29, 29, 29, 14],
          [29, -4],
        ];
        tube(c, red, cream, 2.8, ...hose);
        at(c, -8, 0, 0.08 * sin(t * 11), 1, () => {
          oval(c, 0, -21, 6, 5, null, cream, 3);
          box(c, -18, -18, 36, 37, 6, "#cbeeff", navy);
          const y = 12 - 26 * level;
          fill(
            c,
            red,
            [-14, y],
            [1, y + 5 * sin(t * 16), 14, y],
            [14, 13],
            [12, 16, -14, 15],
          );
          box(c, -8, -8, 16, 16, 3, cream);
          heart(c, 0, 0, 6 + hit(t, 0.51, 0.2));
          for (const y of [-8, -2, 4, 10])
            line(c, "#9d5475", 1.7, [13, y], [16, y]);
        });
        box(c, 24, -16, 10, 17, 4, "#c4efff", navy);
        drop(c, 29, -12 + 9 * drip, 3.8, red, wine);
        line(c, cream, 3, [29, -15], [29, -24]);
      },
    ],
  },
  {
    id: "finger",
    color: "#ffd09c",
    duration: 2070,
    words: {
      es: ["dedo", "dedos", "yemas de los dedos", "meñique", "pulgar"],
      ca: [
        "el dit",
        "un dit",
        "dits",
        "punta dels dits",
        "dit petit",
        "polze",
        "dit gros",
        "dit del mig",
      ],
      en: ["finger", "fingers", "fingertips", "fingertip", "pinky", "thumb"],
      ja: [
        "指",
        "ゆび",
        "指先",
        "ゆびさき",
        "小指",
        "こゆび",
        "人差し指",
        "ひとさしゆび",
        "親指",
        "おやゆび",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const press = hit(t, 0.37, 0.19) + hit(t, 0.67, 0.17);
        const touch = step(press, 0.6, 1);
        ink({ x: 0.046 * touch });
        box(c, 28, -20, 14, 40, 5, "#6375ad", navy);
        box(
          c,
          15 + 6 * touch,
          -13,
          16 - 6 * touch,
          26,
          5,
          touch > 0.45 ? mint : red,
          plum,
        );
        line(c, cream, 2.7, [19 + 6 * touch, -9], [19 + 6 * touch, -2]);
        at(c, -26 + 10 * step(press, 0, 0.6) + 6 * touch, 0, 0, 1, () => {
          rim(
            c,
            skin,
            brown,
            [-13, -11],
            [-5, -16, 0, -15, 8, -13],
            [11, -11, 11, -7, 8, -5],
            [24, -5],
            [33, -5, 33, 5, 24, 5],
            [10, 5],
            [11, 10, 7, 11],
            [8, 16, 1, 17],
            [-10, 17, -14, 12, -19, 11],
            [-21, -10],
          );
          line(c, brown, 2.1, [8, -5], [0, -5], [-3, -8]);
          line(c, brown, 1.9, [9, 5], [2, 5]);
          line(c, brown, 1.9, [6, 11], [0, 11]);
          oval(c, 24, -1, 4, 2.4, "#ffead0");
          box(c, -26, -13, 11, 27, 2, lilac, navy);
        });
        arcMarks(c, 41, 0, 1, touch);
      },
      ({ c, t, ink }) => {
        const tug = hold(t, 0.11, 0.38, 0.56, 0.89),
          lift = hit(t, 0.49, 0.17);
        ink({ x: -0.03 * tug });
        const x = -13 - 9 * tug;
        const thread = [
          [x + 12, -6],
          [2, -14 - 5 * tug, 5, 13 - 10 * tug, 17, 6 - 6 * tug],
          [3, -13, 19, -24, 28, -12],
          [38, -24, 56, -5, 29, 9],
          [34, 14, 37, 18 + 4 * lift, 47, 14],
        ];
        line(c, wine, 5.7, ...thread);
        line(c, red, 3.6, ...thread);
        at(c, x, 0, -0.13 + 0.09 * tug, 1, () => {
          rim(
            c,
            skin,
            brown,
            [-15, 18],
            [-20, 7, -17, -4],
            [7, -3],
            [10, -19],
            [11, -26, 19, -25, 19, -18],
            [17, 4],
            [12, 16, 9, 20],
          );
          for (let i = 0; i < 3; i++) {
            const x = -18 + 8 * i,
              y = -11 - 3 * (i === 1);
            box(c, x, y, 9.5, 18, 4.5, light, brown, 2.1);
            line(c, shade, 1.7, [x + 3, 0], [x + 6, 0]);
          }
          rim(
            c,
            light,
            brown,
            [-16, 14],
            [-22, 9, -25, -2, -18, -5],
            [-10, -6, 4, 1, 1, 6],
            [-2, 11, -9, 4, -11, 6],
            [-6, 9, -6, 14],
          );
          line(c, red, 4, [8, -9], [17, -5]);
          line(c, red, 3, [9, -4], [18, -10]);
          oval(c, 15, -17, 2.5, 3.6, pink);
          cuff(c, -3, 16.5, 29, blue);
        });
        heart(c, 27, -5, 7.4 * hit(t, 0.54, 0.25));
      },
    ],
  },
  {
    id: "feet",
    color: "#ffc49e",
    duration: 2170,
    words: {
      es: [
        "pies",
        "pie",
        "descalzo",
        "descalza",
        "descalzos",
        "descalzas",
        "de puntillas",
      ],
      ca: [
        "peus",
        "peu",
        "descalç",
        "descalça",
        "descalços",
        "descalces",
        "de puntetes",
      ],
      en: ["feet", "foot", "barefoot", "toe", "toes", "tiptoe", "tiptoes"],
      ja: [
        "足",
        "あし",
        "足元",
        "あしもと",
        "裸足",
        "はだし",
        "つま先",
        "つまさき",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const stroke = sin(13 * t - 1),
          tickle = hold(t, 0.1, 0.32, 0.7, 0.93);
        const twitch = sin(39 * t) * tickle;
        ink({ rotate: 0.022 * twitch });
        at(c, -10 - 3 * tickle, 2, 0.25 + 0.16 * twitch, 0.93, () => {
          rim(
            c,
            skin,
            brown,
            [-15, -10],
            [-8, -20, 17, -14, 15, -1],
            [14, 7, 5, 8, 10, 17],
            [13, 31, -12, 31, -11, 16],
            [-10, 4, -22, 4, -15, -10],
          );
          oval(c, -2, -4, 11, 6, shade);
          oval(c, 0, 18, 7, 5.5, shade);
          for (let i = 0; i < 5; i++) {
            const r = 5.7 - 0.77 * i;
            const x = [-12, -2, 6, 12.5, 17.5][i];
            const y = [-17, -20, -18, -14, -9][i] + 1.6 * twitch;
            dot(c, x, y, r, light, brown, 1.95);
          }
        });
        at(c, 27 - 8 * tickle, 5 * stroke, 0.46 * stroke - 0.15, 1, () => {
          rim(
            c,
            cyan,
            navy,
            [-19, -3],
            [-10, -15, 1, -13, 8, -8],
            [4, -3],
            [12, -6],
            [22, 4],
            [4, 10, -9, 8, -19, -3],
          );
          line(c, cream, 2.7, [-14, -3], [3, -1, 24, 6]);
          line(c, blue, 1.9, [-4, -1], [0, -5]);
        });
      },
      ({ c, t, ink }) => {
        const lifts = [
          hit(t, 0.18, 0.18) + hit(t, 0.57, 0.2),
          hit(t, 0.39, 0.23) + hit(t, 0.79, 0.18),
        ];
        ink({ y: -0.029 * (lifts[0] + lifts[1]) });
        for (const s of sides)
          group(c, s * 12, 0, 0, s, 1, () => {
            oval(c, 12, 23, 21, 3, "#514169");
            const rise = lifts[s < 0 ? 0 : 1],
              heel = 11 - 15 * rise;
            const shift = 4 * rise;
            rim(
              c,
              skin,
              brown,
              [-9 + shift, -18],
              [9 + shift, -18],
              [9 + shift, heel - 6],
              [13 + shift, heel, 19, 11, 26, 11],
              [35, 10, 37, 19, 29, 20],
              [18, 22, 12, 17, 5, heel + 7],
              [-3, heel + 11, -10 + shift, heel + 5, -9 + shift, heel - 4],
            );
            oval(c, -2 + shift, heel + 1, 4.6, 4.2, "#ff996d");
            line(c, light, 2.7, [4 + shift, -9], [4 + shift, heel - 7]);
            for (let j = 0; j < 4; j++)
              line(
                c,
                brown,
                1.5,
                [19 + 3.5 * j, 13 + 0.38 * j],
                [20 + 3.5 * j, 16 + 0.38 * j],
              );
            oval(c, 29, 14, 3.4, 2, pink);
            box(
              c,
              -12 + shift,
              -22 - 4 * rise,
              24,
              15 + 2 * rise,
              3,
              s < 0 ? blue : lilac,
              navy,
            );
            line(
              c,
              cyan,
              2.5,
              [-9 + shift, -12 - 2 * rise],
              [9 + shift, -12 - 2 * rise],
            );
            if (rise > 0.11) line(c, gold, 2.8, [29, -1], [37, 1, 38, 7]);
          });
      },
      ({ c, t, ink }) => {
        const cross = hold(t, 0.08, 0.4, 0.61, 0.92),
          rise = hit(t, 0.5, 0.32);
        ink({ y: -0.042 * rise, rotate: 0.016 * sin(12 * t) });
        oval(c, 0, 25, 23 - 7 * rise, 2.6, "#564467");
        for (const s of sides)
          group(c, s * 16, -20, s * (0.12 + 0.54 * cross), s, 1, () => {
            tube(c, skin, brown, 9, [0, 0], [0, 24]);
            for (const j of [0, 1]) {
              line(c, red, 2.3, [-5, 6 + 9 * j], [5, 13 + 9 * j]);
              line(c, red, 2.3, [5, 6 + 9 * j], [-5, 13 + 9 * j]);
            }
            rim(
              c,
              pink,
              wine,
              [-6, 18],
              [0, 23, 5, 18],
              [7, 27],
              [5, 40 - 2 * rise],
              [0, 44, -5, 40 - 2 * rise],
              [-10, 29, -6, 18],
            );
            line(c, cream, 2.8, [-4, 24], [-3, 33]);
            line(c, wine, 2, [-4, 38 - 2 * rise], [4, 38 - 2 * rise]);
            for (const j of sides)
              oval(c, 4 + 5 * j, 16, 5, 3, "#ff85a4", wine, 1.6, j * 0.45);
            line(c, pink, 2.4, [6, 17], [14, 20 + 4 * sin(17 * t), 14, 26]);
          });
        rim(
          c,
          lilac,
          plum,
          [-19, -25],
          [19, -25],
          [32, -17],
          [20, -13, 11, -17],
          [0, -11, -10, -17],
          [-20, -13, -32, -17],
        );
        for (const s of sides)
          glint(c, s * 28, 3, 6.5 * hit(t, 0.5 + 0.06 * s, 0.17));
      },
      ({ c, t, ink }) => {
        const dip = hold(t, 0.09, 0.35, 0.63, 0.93),
          kick = hit(t, 0.56, 0.17);
        ink({ y: 0.037 * dip - 0.043 * kick });
        line(c, blue, 5, [-46, 11], [-17, 5, 0, 12], [19, 16, 45, 8]);
        at(c, -16, -8 + 12 * dip, 0.18 - 0.41 * kick, 0.95, () => {
          rim(
            c,
            light,
            brown,
            [-12, -16],
            [8, -16],
            [9, -2],
            [18, 5, 23, 6],
            [34, 6],
            [43, 6, 44, 15, 36, 16],
            [15, 17, 12, 13, 3, 15],
            [-12, 20, -16, 12, -13, 4],
          );
          oval(c, -6, 8, 5.3, 3.2, "#ffac7e");
          for (let i = 0; i < 4; i++)
            oval(c, 28 + i * 3.1, 8.1 + i * 0.48, 2.3, 2, red, null, 0, -0.38);
          box(c, -14, -19, 24, 10, 3, "#5486c7", navy);
          line(c, cyan, 2.7, [-11, -11], [6, -11]);
          dot(c, 2, -1, 2.9, gold, brown, 1.8);
        });
        rim(
          c,
          "#52ccee",
          navy,
          [-44, 16],
          [-27, 8, -19, 22, -6, 15],
          [8, 9, 15, 22, 27, 14],
          [40, 10, 48, 15],
          [39, 25, 13, 25, 0, 22],
          [-25, 26, -35, 25, -44, 16],
        );
        line(c, cream, 2.6, [-23, 16], [-14, 21, -4, 16]);
        for (let i = 0; i < 4; i++) {
          const u = step(t, 0.28 + 0.06 * i, 0.66 + 0.06 * i),
            size = sin(PI * u);
          if (size > 0.01)
            oval(
              c,
              16 + 5 * i + (10 + i) * u,
              12 - (20 + 4 * i) * size,
              2.6 * size,
              4 * size,
              cyan,
              navy,
              1.3,
              0.5,
            );
        }
      },
    ],
  },
  {
    id: "back",
    color: "#86c3eb",
    duration: 2290,
    words: {
      es: ["espalda", "espaldas", "de espaldas", "mi espalda"],
      ca: ["esquena", "esquenes", "d’esquena", "la meva esquena"],
      en: [
        "my back",
        "your back",
        "her back",
        "his back",
        "back to back",
        "behind my back",
        "behind your back",
      ],
      ja: ["背中", "せなか", "背筋", "せすじ", "後ろ姿", "うしろすがた"],
    },
    scenes: [
      ({ c, t }) => {
        const sway = sin(14 * t),
          bounce = abs(cos(14 * t));
        at(c, 3 * sway, 2 - 2 * bounce, 0.09 * sway, 1, () => {
          for (const s of sides)
            tube(c, gold, brown, 9, [10 * s, -2], [21 * s, 12 + s * 4 * sway]);
          box(c, -16, -6, 32, 28, 7, gold, brown);
          oval(c, 0, -12, 15, 13, skin, brown);
          rim(
            c,
            "#76435b",
            plum,
            [-15, -8],
            [-19, -23, 0, -30, 10, -20],
            [17, -18, 18, -10, 11, -4],
            [7, -7],
            [3, -2],
            [-2, -6],
            [-8, -3],
            [-8, -7],
            [-13, -4],
          );
          for (const s of sides) line(c, navy, 5, [16 * s, -3], [10 * s, 5]);
          at(c, -3 * sway, 10 + 2 * bounce, -0.13 * sway, 1, () => {
            box(c, -14, -12, 28, 25, 7, blue, navy);
            box(c, -10, 0, 20, 10, 3, cyan, navy, 2);
            line(c, cream, 2.3, [-10, -6], [9, -6]);
            line(c, gold, 2.7, [7, -5], [9 + 3 * sway, -1]);
            dot(c, -4, 5, 2.5, red);
          });
        });
        for (const s of sides)
          line(
            c,
            gold,
            2.7,
            [s * 30, -2 + 4 * s * sway],
            [s * 36, 5 + 4 * s * sway],
          );
      },
      ({ c, t, ink }) => {
        const arch = hold(t, 0.07, 0.41, 0.58, 0.9);
        ink({ y: -0.043 * arch });
        const y = 3 - 22 * arch;
        tube(
          c,
          "#f59650",
          brown,
          6,
          [-23, 4],
          [-47, 10, -32, -23, -47, -14 + 6 * sin(15 * t)],
        );
        rim(
          c,
          "#ffb256",
          brown,
          [-28, 17],
          [-28, y - 8, 0, y - 15, 21, 1],
          [26, 8, 27, 20, 23, 22],
          [13, 22],
          [10, 15],
          [-9, 5 + 4 * (1 - arch), -17, 21],
          [-27, 22],
        );
        for (let i = 0; i < 3; i++) {
          const x = -14 + 8 * i;
          line(c, brown, 3.2, [x, y + 3 + 0.9 * i], [x + 3, y + 9 + 0.6 * i]);
        }
        at(c, 25, 1 + 7 * arch, 0.21 * arch, 1, () => {
          rim(
            c,
            light,
            brown,
            [-13, 0],
            [-11, -15],
            [-4, -9],
            [6, -9],
            [12, -15],
            [14, 0],
            [15, 17, -15, 17, -13, 0],
          );
          for (const s of sides)
            line(c, plum, 2, [s * 4, 0], [s * 7, 3, s * 9, 0]);
          oval(c, 0, 4, 2, 1.6, wine);
        });
        line(c, cream, 2.5, [-23, y - 2], [-15, y - 10, -2, y - 8]);
      },
    ],
  },
  {
    id: "shoulder",
    color: "#f89b7e",
    duration: 2180,
    words: {
      es: ["hombro", "hombros", "en tu hombro"],
      ca: ["espatlla", "espatlles", "a la teva espatlla"],
      en: ["shoulder", "shoulders", "on your shoulder"],
      ja: [
        "肩",
        "肩越し",
        "かたごし",
        "肩を寄せて",
        "かたをよせて",
        "肩を並べて",
        "かたをならべて",
      ],
    },
    scenes: [
      ({ c, t }) => {
        const nuzzle = hold(t, 0.1, 0.41, 0.53, 0.84),
          balance = sin(18 * t);
        at(c, 0, 1 + 0.8 * balance, 0, 1, () => {
          rim(
            c,
            skin,
            brown,
            [-33, 15],
            [-31, -9],
            [-13, -9],
            [-10, 3],
            [8, 6],
            [21, 20],
            [-12, 24],
          );
          rim(
            c,
            blue,
            navy,
            [-44, 11],
            [-33, 5],
            [-22, 16, -7, 9, -8, 3],
            [23, 5, 30, 7, 34, 24],
            [-44, 24],
          );
          line(c, cyan, 3, [-38, 10], [-24, 21, -12, 16, 0, 7]);
          oval(c, -24, -11, 16, 13, skin, brown);
          fill(
            c,
            "#713d56",
            [-39, -5],
            [-46, -25, -22, -33, -10, -17],
            [-28, -17, -26, -6, -35, -1],
          );
          eye(c, -16, -11, 2.2, nuzzle);
          oval(c, -17, -5, 3.8, 2, "#ff9493");
          line(c, navy, 2.8, [10, 7], [22, 6, 24, 10], [26, 16, 24, 23]);
          const perch = hold(t, 0.07, 0.37, 0.68, 0.98);
          at(
            c,
            22 - 6 * perch,
            -11 + 7.5 * perch,
            -0.16 * nuzzle + 0.062 * balance,
            0.95,
            () => {
              rim(
                c,
                jade,
                navy,
                [4, -5],
                [29, 10 + 4 * balance],
                [14, 13],
                [5, 6],
              );
              for (const s of sides) {
                line(c, brown, 2.4, [s * 4, 4], [s * 4, 12]);
                line(
                  c,
                  gold,
                  2.5,
                  [s * 4 - 4, 12],
                  [s * 4 + 1, 11],
                  [s * 4 + 3, 12],
                );
              }
              oval(c, 1, -2, 11, 10, mint, jade);
              dot(c, -5, -11, 9, mint, jade);
              fill(c, gold, [-13, -12], [-20, -8], [-13, -5]);
              eye(c, -7, -13, 2.1, nuzzle);
              oval(
                c,
                8,
                -3 - 4 * (1 - perch),
                9,
                4.5,
                blue,
                navy,
                1.8,
                0.4 - 0.96 * (1 - perch),
              );
            },
          );
        });
      },
      ({ c, t, fran, ink }) => {
        const relax = hold(t, 0.08, 0.36, 0.77, 0.97);
        const pressure = 0.5 + 0.5 * cos(24 * t);
        ink({ y: 0.023 * relax * pressure });
        fran(
          0,
          -3 + 4 * relax,
          0.99,
          0.08 * sin(10 * t),
          relax > 0.65 ? "sleep" : "smile",
        );
        const y = 4 + 4 * relax * pressure;
        rim(
          c,
          lilac,
          navy,
          [-35, 25],
          [-35, y - 2, -21, y - 1, -9, 10],
          [-6, 17, 6, 17, 9, 10],
          [21, y - 1, 35, y - 2, 35, 25],
        );
        line(c, "#dccbff", 3, [-9, 13], [0, 23, 9, 13]);
        for (const s of sides)
          group(c, 0, 0, 0, s, 1, () => {
            const p = 0.5 + 0.5 * cos(24 * t + 0.7 * s),
              x = 31 - 8 * relax + 2 * p;
            line(c, navy, 2, [25, 16], [24, 24]);
            at(
              c,
              x,
              -12 + 15 * relax + 4 * p - 0.7 * s,
              -0.07 - 0.14 * p,
              0.94,
              () => {
                tube(c, skin, brown, 10, [18, -10], [4, -4]);
                box(c, 11, -16, 16, 13, 4, mint, jade);
                rim(
                  c,
                  skin,
                  brown,
                  [-10, 0],
                  [-6, -11, 11, -9, 12, 0],
                  [12, 4, 8, 6, 6, 4],
                  [6, 10, 0, 10, -1, 5],
                  [-3, 10, -9, 9, -8, 3],
                  [-14, 7, -15, 0, -10, 0],
                );
                line(c, brown, 1.8, [-1, 5], [-1, 1]);
                line(c, brown, 1.8, [6, 4], [6, 1]);
              },
            );
            arcMarks(c, 37, 13, 1, relax * p);
          });
      },
      ({ c, t }) => {
        const tap = hit(t, 0.29, 0.1) + hit(t, 0.47, 0.1),
          turn = step(t, 0.33, 0.69);
        at(c, -12, 0, 0.04 * tap, 1, () => {
          rim(
            c,
            blue,
            navy,
            [-31, 24],
            [-30, 4, -18, 4, -10, 2],
            [8, 1],
            [33, 2, 33, 6 + tap * 3, 36, 24],
          );
          line(c, cyan, 3, [18, 7], [23, 12, 23, 21]);
          line(c, navy, 2, [-17, 8], [0, 18, 15, 9]);
          box(c, -13, -2, 28, 9, 3, lilac, navy, 2.1);
          at(c, 5 * turn, -11, 0.11 * turn, 1, () => {
            oval(c, 0, 0, 16, 13, skin, brown);
            if (turn > 0.43) {
              eye(c, 10, -2, 2.05, hit(t, 0.74, 0.07));
              oval(c, 10, 4, 3.7, 2.3, "#ff7e7c");
            }
            rim(
              c,
              "#724660",
              plum,
              [-16, 4],
              [-20, -20, 14, -20, 15 - 9 * turn, -4],
              [15 - 9 * turn, 8, 10 - 11 * turn, 7, 8 - 12 * turn, 11],
              [-9, 11, -12, 9, -16, 4],
            );
            oval(c, 11 - 12 * turn, 4, 4, 5, skin, brown, 1.8);
          });
        });
        at(c, 32, -8 + 10 * tap, -0.3, 0.86, () => {
          rim(
            c,
            light,
            brown,
            [17, -6],
            [1, -8],
            [-13, -5],
            [-23, 2, -19, 9, -14, 5],
            [-5, 1],
            [-7, 7],
            [-3, 11, 4, 6, 8, 4],
            [18, 5],
          );
          line(c, brown, 1.8, [-10, -1], [-15, 2]);
          box(c, 15, -8, 10, 16, 2, mint, jade);
        });
        for (const s of sides) glint(c, 14 + 9 * s, -5, 6 * tap, gold);
      },
    ],
  },
  {
    id: "knee",
    color: "#f9bb8e",
    duration: 2220,
    words: {
      es: [
        "rodilla",
        "rodillas",
        "de rodillas",
        "arrodillado",
        "arrodillada",
        "arrodillarse",
        "me arrodillo",
      ],
      ca: [
        "genoll",
        "genolls",
        "de genolls",
        "agenollat",
        "agenollada",
        "agenollar-se",
        "m’agenollo",
      ],
      en: [
        "knee",
        "knees",
        "on my knees",
        "kneeling",
        "kneel",
        "knelt",
        "on your knees",
      ],
      ja: [
        "膝",
        "ひざ",
        "膝をつく",
        "ひざをつく",
        "跪く",
        "ひざまずく",
        "跪いて",
        "ひざまずいて",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const kneel = step(t, 0.05, 0.42),
          rise = step(t, 0.73, 0.98),
          down = kneel - 0.58 * rise;
        const reach = hold(t, 0.19, 0.46, 0.7, 0.96);
        ink({ y: 0.037 * down, rotate: 0.013 * reach });
        box(c, -39, 20, 45, 8, 4, "#984571", plum);
        line(c, pink, 2.5, [-35, 22], [-5, 22]);
        const hipX = -15 + 2 * down,
          hipY = 2 + 2 * down;
        const kneeY = 1 + 16 * down;
        tube(c, "#7972ca", plum, 8, [hipX, hipY], [-8, kneeY], [-32, 16]);
        tube(c, navy, dark, 6, [-32, 17], [-35, 11]);
        dot(c, -8, kneeY, 5.7, lilac, navy, 2);
        tube(c, blue, navy, 8, [hipX, hipY], [10, 3 * down], [11, 20]);
        tube(c, cream, navy, 6, [11, 21], [20, 21]);
        line(c, cyan, 2, [6, 0], [12, 0], [14, 5]);
        at(c, hipX, hipY, 0.15 + 0.18 * down, 1, () => {
          rim(c, red, wine, [-8, 1], [-7, -16, 5, -16, 8, -9], [8, 2]);
          line(c, cream, 2, [-6, -3], [6, -3]);
          oval(c, 0, -22, 10.5, 9.4, skin, brown);
          rim(
            c,
            "#614265",
            plum,
            [-9, -18],
            [-18, -31, 1, -37, 9, -27],
            [10, -22],
            [4, -25],
            [-4, -22, -6, -17],
          );
          eye(c, 5, -21, 1.7, hit(t, 0.63, 0.1));
          oval(c, 3, -17, 3, 1.8, pink);
        });
        const x = 3 + 22 * reach,
          y = hipY - 8 - 5 * reach;
        tube(
          c,
          skin,
          brown,
          5,
          [hipX + 4, hipY - 10],
          [hipX + 12, hipY - 5],
          [x, y],
        );
        line(c, mint, 3, [x - 3, y + 7], [x + 9, y - 11]);
        oval(c, x + 9, y, 5.6, 2.5, mint, jade, 1.5, -0.3);
        dot(c, x, y, 4, skin, brown, 1.8);
        blossom(c, x + 9, y - 11, 0.78, -0.5 * reach);
        for (const s of sides)
          glint(c, -8 + 12 * s, 13, 5.7 * hit(t, 0.45, 0.16), gold);
      },
      ({ c, t, ink }) => {
        const tap = hit(t, 0.32, 0.15),
          kick = hit(t, 0.49, 0.18) + 0.24 * hit(t, 0.75, 0.095);
        ink({ rotate: -0.034 * kick });
        tube(c, ochre, plum, 15, [-30, -9], [1, -9]);
        box(c, -45, -20, 27, 22, 5, mint, jade);
        line(c, cream, 3, [-23, -17], [-23, -1]);
        at(c, 1, -9, -1.04 * kick, 1, () => {
          tube(c, skin, brown, 13, [0, 0], [0, 25]);
          line(c, light, 2.5, [-3, 6], [-3, 17]);
          box(c, -7, 17, 14, 9, 2, cream, plum, 1.9);
          rim(
            c,
            red,
            wine,
            [-8, 22],
            [6, 22],
            [15, 25, 17, 29, 15, 33],
            [-8, 33],
          );
          line(c, cream, 2.4, [-6, 30], [12, 30]);
        });
        dot(c, 0, -9, 8.7, skin, brown, 2.2);
        at(
          c,
          26 - 12 * tap,
          -17 + 8 * tap - 1.65 * kick,
          -0.28 * (1 - tap),
          0.86,
          () => {
            tube(c, gold, brown, 4, [0, 0], [25, 0]);
            box(c, -6, -9, 12, 18, 3, "#7179ac", navy);
          },
        );
        glint(c, 13, -13, 8 * hit(t, 0.36, 0.09));
      },
    ],
  },
  {
    id: "bone",
    color: "#fff0c9",
    duration: 2100,
    words: {
      es: ["hueso", "huesos", "hasta los huesos", "esqueleto"],
      ca: [
        "ossos",
        "fins als ossos",
        "esquelet",
        "os del braç",
        "os de la cama",
      ],
      en: ["bone", "bones", "skeleton", "to the bone"],
      ja: ["骨", "ほね", "骨まで", "ほねまで", "骨格", "こっかく"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const wag = sin(15 * t),
          bounce = abs(cos(15 * t));
        ink({ rotate: wag * 0.022 });
        at(c, 0, -3 + 2 * bounce, 0.11 * wag, 1, () => {
          for (const s of sides) {
            oval(
              c,
              22 * s,
              -5,
              10,
              15,
              "#995035",
              plum,
              2.5,
              s * (0.5 + 0.23 * wag),
            );
          }
          oval(c, 0, -1, 22, 19, "#f8af61", brown);
          oval(c, -9, -5, 8, 9, umber);
          for (const s of sides) eye(c, 9 * s, -5, 3, hit(t, 0.61, 0.1));
          oval(c, 0, 6, 13, 9, cream);
          oval(c, 0, 2, 5, 3.6, dark);
          at(c, 0, 13, -0.19 * wag, 1, () => {
            rim(
              c,
              cream,
              brown,
              [-23, -4],
              [-26, -14, -41, -7, -33, 0],
              [-41, 7, -26, 14, -23, 4],
              [23, 4],
              [26, 14, 41, 7, 33, 0],
              [41, -7, 26, -14, 23, -4],
            );
            line(c, "#e9b97e", 2.4, [-22, 2], [21, 2]);
          });
          for (const s of sides)
            fill(c, white, [s * 5, 8], [s * 10, 8], [s * 7, 14]);
        });
      },
      ({ c, t, ink }) => {
        const dance = sin(17 * t),
          bob = abs(dance);
        ink({ rotate: 0.026 * dance, y: -0.023 * bob });
        oval(c, 0, 27, 26, 2.6, "#4c4163");
        const bone = (x, y, a, b) => {
          line(c, navy, 7.5, [x, y], [a, b]);
          line(c, cream, 4.6, [x, y], [a, b]);
          for (const [p, q] of [
            [x, y],
            [a, b],
          ])
            oval(c, p, q, 3.1, 2.8, white);
        };
        for (const s of sides) {
          const k = 7 * s + 6 * dance,
            foot = 13 * s + 8 * dance;
          const footY = 22 - 6 * max(0, s * dance);
          bone(5 * s, 8, k, 14);
          bone(k, 14, foot, footY);
          tube(c, cream, navy, 4.5, [foot, footY], [foot + 5 * s, footY + 1]);
          const h = -1 + 8 * s * dance;
          bone(8 * s, -5, 20 * s, h);
          bone(21 * s, h, 32 * s, h - 11);
          oval(c, 34 * s, h - 12, 4.3, 4.5, cream, navy, 1.8);
          for (const w of [5.4, 2.6])
            for (const i of [-1, 0, 1]) {
              line(
                c,
                w > 4 ? navy : white,
                w,
                [34 * s + i * 2, h - 13],
                [35 * s + i * 3.5, h - 18 + abs(i) * 2],
              );
            }
          oval(c, 34 * s, h - 12, 3.8, 3.9, cream);
        }
        at(c, 0, -bob, 0.12 * dance, 1, () => {
          oval(c, 0, 0.5, 11.3, 8.4, navy);
          line(c, white, 4.4, [0, -7], [0, 9]);
          rim(c, white, navy, [-10, 7], [10, 7], [6, 14], [-6, 14]);
          for (const s of sides)
            for (let i = 0; i < 3; i++) {
              const y = -4 + 4 * i;
              line(c, cream, 2.8, [s * 2, y], [s * 9, y - 3, s * 11, y + 1]);
            }
          at(c, 0, -17, 0.19 * dance, 1, () => {
            rim(
              c,
              cream,
              navy,
              [-8, 10],
              [-8, 7],
              [-19, 3, -14, -11, 0, -11],
              [14, -11, 19, 3, 8, 7],
              [8, 10],
              [4, 13, -4, 13, -8, 10],
            );
            for (const s of sides) {
              dot(c, s * 5, -0.5, 3.9, dark);
              dot(c, s * 5 - 1, -2, 1.55, white);
              line(c, navy, 1.8, [s * 2.7, 8], [s * 2.7, 11]);
            }
            fill(c, dark, [0, 2], [-2, 6], [2, 6]);
          });
        });
      },
    ],
  },
  {
    id: "tongue",
    color: "#ff87a6",
    duration: 2080,
    words: {
      es: ["lengua", "lenguas", "mi lengua", "tu lengua"],
      ca: ["llengua", "llengües", "la teva llengua"],
      en: ["tongue", "tongues", "tip of my tongue"],
      ja: [
        "舌",
        "舌先",
        "したさき",
        "舌の先",
        "したのさき",
        "ベロ",
        "舌を出す",
        "したをだす",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const out = hold(t, 0.13, 0.37, 0.68, 0.9),
          wag = out * sin(16 * t);
        ink({ rotate: 0.036 * wag });
        at(c, 0, -3, -0.13 * wag, 1, () => {
          oval(c, 0, 0, 25, 22, "#ffcf52", brown);
          eye(c, -10, -6, 3.9);
          if (out > 0.5) line(c, plum, 3.1, [6, -7], [14, -10], [8, -3]);
          else eye(c, 9, -6, 3.9);
          for (const s of sides) oval(c, 18 * s, 3, 4.5, 3, "#ff8d80");
          rim(
            c,
            "#652441",
            plum,
            [-15, 3],
            [0, 7, 15, 3],
            [14, 22, -13, 23, -15, 3],
          );
          const y = 11 + 15 * out;
          rim(
            c,
            "#ff799c",
            wine,
            [-9, 9],
            [-4, 6, 5, 6, 9, 9],
            [8, y - 3, 11 * wag + 6, y, 7 * wag, y],
            [6 * wag - 10, y, -9, y - 5, -9, 9],
          );
          line(c, "#b23961", 2.1, [0, 9], [0, 12, 3 * wag, 12 + 6 * out]);
        });
        star(c, 32, -11 - 5 * out, 7 * out, 0.3 + out);
        glint(c, -32, 9, 6 * hit(t, 0.57, 0.21), mint);
      },
      ({ c, t }) => {
        const aim = step(t, 0.26, 0.46) - step(t, 0.53, 0.75),
          gulp = hit(t, 0.76, 0.12);
        const x = -3 + 36 * aim,
          y = 1 - 9 * aim;
        tube(c, "#ff748a", wine, 4.3, [-5, 1], [7 * aim, 5 * aim, x, y]);
        dot(c, x, y, 4.7, pink, wine, 2.1);
        const away = 1 - step(t, 0.33, 0.45);
        at(
          c,
          x + away * (31 + 7 * cos(20 * t)),
          y + away * (sin(t * 32) * 6 - 4),
          0.12,
          1 - step(t, 0.67, 0.74),
          () => {
            for (const s of sides)
              oval(
                c,
                s * 3,
                -4,
                3.6,
                5 + 0.96 * sin(87 * t),
                "#dfffff",
                navy,
                1.6,
                s * 0.41,
              );
            dot(c, 0, 1, 4.3, dark);
            dot(c, -1, 0, 1.5, cream);
          },
        );
        at(c, -25, 2, 0.12 * gulp, 1, () => {
          rim(
            c,
            "#8bd75b",
            jade,
            [-21, 12],
            [-27, 6, -18, -31, -6, -24],
            [6, -16, 13, -5, 23, -3],
            [26, 0, 20, 6, 12, 9],
            [5, 15 + 6 * gulp, -9, 19, -21, 12],
          );
          line(c, jade, 2.5, [1, 4], [9, 7, 22, 0]);
          dot(c, 1, -9, 10, "#baff83", jade);
          dot(c, 2, -9, 6.6, cream, jade, 1.7);
          eye(c, 4, -10, 3.7, gulp);
          for (const [a, b] of [
            [-13, -10],
            [-7, 5],
            [-15, 6],
          ])
            dot(c, a, b, 2.3, "#4ba36d");
        });
      },
    ],
  },
  {
    id: "teeth",
    color: "#f4fff7",
    duration: 2030,
    words: {
      es: ["diente", "dientes", "colmillo", "colmillos", "dentadura"],
      ca: ["dent", "dents", "ullal", "ullals", "dentadura"],
      en: ["teeth", "tooth", "fangs", "fang"],
      ja: ["歯", "歯並び", "はならび", "白い歯", "しろいは", "牙", "きば"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const chatter = sin(22 * t + 0.4) ** 2;
        ink({ scaleY: 1 - 0.038 * chatter });
        at(c, -5, 0, 0.058 * sin(14 * t), 1, () => {
          line(c, brown, 5, [21, 2], [36, 2]);
          for (const s of sides)
            oval(
              c,
              37,
              2 + s * (4 + 4 * cos(14 * t) ** 2),
              6,
              4 + 3 * cos(14 * t) ** 2,
              null,
              gold,
              4,
            );
          box(c, -26, -10, 52, 22, 8, wine, plum);
          for (const s of sides)
            group(c, 0, s * (14 + 7 * chatter), 0, 1, s, () => {
              box(c, -29, -9, 58, 14, 6, red, plum);
              for (let i = -2; i <= 2; i++)
                box(
                  c,
                  i * 10.4 - 5.3,
                  -14 + abs(i),
                  10.6,
                  12,
                  3,
                  white,
                  plum,
                  1.8,
                );
              line(c, pink, 2.4, [-19, 1], [-5, 1]);
            });
        });
        for (const s of sides)
          line(c, cyan, 2.7, [-40, 4 * s], [-46 - 4 * chatter, 9 * s]);
      },
      ({ c, t, ink }) => {
        const scrub = sin(29 * t) * hold(t, 0.08, 0.2, 0.65, 0.82),
          leave = step(t, 0.61, 0.91);
        ink({ x: 0.023 * scrub });
        at(c, -8, 0, -0.094 * scrub, 1, () => {
          rim(
            c,
            cream,
            navy,
            [-18, -2],
            [-28, -25, -12, -28, 0, -21],
            [15, -29, 26, -17, 18, -2],
            [14, 5, 16, 24, 10, 24],
            [3, 24, 5, 6, 0, 6],
            [-6, 6, -4, 24, -10, 24],
            [-17, 24, -14, 6, -18, -2],
          );
          line(c, "#8cd8eb", 3, [-16, -5], [-20, -16, -12, -18]);
          for (const s of sides) eye(c, 9 * s, -9, 2.8, hit(t, 0.45, 0.1));
          line(c, navy, 2.3, [-4, -3], [0, 2, 4, -3]);
        });
        at(
          c,
          6 + 9 * scrub + 16 * leave,
          12 + 5 * leave,
          0.19,
          1 - 0.32 * leave,
          () => {
            for (let i = 0; i < 6; i++)
              line(c, white, 3.2, [-13 + i * 3.8, -1], [-14 + i * 3.8, -9]);
            box(c, -17, -2, 51, 8, 4, mint, jade);
            box(c, 13, -3, 25, 9, 4, blue, navy);
          },
        );
        for (let i = 0; i < 4; i++) {
          const u = (1.7 * t + 0.23 * i) % 1;
          if (u > 0.03 && u < 0.97)
            dot(
              c,
              7 + 18 * u + 3 * i,
              5 - 25 * u,
              4 * sin(PI * u),
              "#a5f3fa",
              navy,
              1.2,
            );
        }
        glint(c, -31, -10, 8 * hit(t, 0.7, 0.2), gold);
      },
    ],
  },
  {
    id: "neck",
    color: "#fad196",
    duration: 2190,
    words: {
      es: ["cuello", "cuellos", "nuca", "en tu cuello"],
      ca: ["coll", "colls", "clatell", "al teu coll"],
      en: ["neck", "necks", "nape", "around your neck"],
      ja: ["首", "くび", "首筋", "くびすじ", "うなじ", "首元", "くびもと"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const settle = step(t, 0.05, 0.42),
          sway = sin(16 * t) * (0.95 - 0.8 * step(t, 0.42, 0.97));
        ink({ rotate: 0.022 * sway });
        rim(
          c,
          ochre,
          plum,
          [-17, -23],
          [17, -23],
          [14, -7, 19, -1, 32, 4],
          [40, 7, 43, 14, 44, 24],
          [-44, 24],
          [-43, 13, -40, 6, -30, 4],
          [-17, 0, -15, -7, -17, -23],
        );
        fill(c, umber, [-15, -21], [15, -21], [1, -7, -13, -14]);
        for (const s of sides)
          line(c, umber, 2.4, [s * 23, 8], [s * 18, 6, s * 9, 10]);
        const x = 5 * sway,
          y = -2 + 10 * settle;
        const chain = [
          [-17, -10],
          [-9, 2 * settle, x, y],
          [12, 0, 17, -10],
        ];
        line(c, brown, 4.5, ...chain);
        line(c, gold, 2.6, ...chain);
        at(c, x, y, 0.34 * sway, 1, () => {
          dot(c, 0, 1, 3.7, gold, brown, 1.6);
          rim(c, mint, navy, [0, 2], [8, 8], [0, 17], [-8, 8]);
          fill(c, white, [-4, 8], [0, 4], [1, 8], [0, 13]);
        });
        glint(c, x + 8, 12, 7 * hit(t, 0.57, 0.17));
      },
      ({ c, t }) => {
        const reach = hold(t, 0.07, 0.42, 0.58, 0.89),
          chew = sin(t * 42) * hit(t, 0.6, 0.23);
        const x = -13 + 24 * reach,
          y = -13 + 4 * reach;
        const curve = [
          [-28, 19],
          [-24, -15 + 22 * reach, x - 18, y - 7, x, y],
        ];
        tube(c, gold, brown, 15, ...curve);
        for (let i = 1; i <= 4; i++) {
          const u = i / 5,
            v = 1 - u;
          const a =
            -28 * v ** 3 -
            72 * v * v * u +
            3 * v * u * u * (x - 18) +
            x * u ** 3;
          const b =
            19 * v ** 3 +
            3 * v * v * u * (-15 + 22 * reach) +
            3 * v * u * u * (y - 7) +
            y * u ** 3;
          dot(c, a + (i % 2 ? 2 : -2), b, 3.3, ochre);
        }
        at(c, x, y, 0.16 * reach, 1, () => {
          for (const s of sides) {
            line(c, brown, 3, [s * 5, -4], [s * 7, -11]);
            dot(c, s * 7, -11, 3, umber);
          }
          oval(c, -11, -5, 6, 3.8, gold, brown, 1.9, 0.6);
          oval(c, 1, 2, 13, 10, gold, brown);
          oval(c, 10, 6, 10, 6 + chew, light, brown, 2.1);
          eye(c, 3, 0, 2.3, hit(t, 0.67, 0.1));
          dot(c, 15, 5, 1.6, brown);
          line(c, brown, 1.6, [11, 9], [15, 10 + chew, 18, 8]);
        });
        const bend = hit(t, 0.51, 0.12);
        line(c, umber, 4, [51, -17], [41, -15, 34, -4 + 4 * bend]);
        for (let i = 0; i < 3; i++) {
          const k = 1 - (i === 0 ? 0.82 : 0.13) * step(t, 0.46, 0.6);
          oval(
            c,
            31 + 6 * i,
            -4 - 5 * i + 4 * bend,
            9 * k,
            4 * k,
            i % 2 ? mint : "#86df75",
            jade,
            1.8,
            i % 2 ? -0.46 : 0.46,
          );
        }
      },
    ],
  },
  {
    id: "head",
    color: "#ffb66d",
    duration: 2370,
    words: {
      es: ["cabeza", "cabezas", "en mi cabeza", "en tu cabeza"],
      ca: [
        "el cap",
        "el meu cap",
        "el teu cap",
        "pel cap",
        "dins del cap",
        "mal de cap",
      ],
      en: ["head", "heads", "my head", "your head"],
      ja: ["頭", "あたま", "頭の中", "あたまのなか", "頭上", "ずじょう"],
    },
    scenes: [
      ({ c, t, fran, ink }) => {
        const wobble = sin(14 * t) * hold(t, 0.02, 0.14, 0.75, 1);
        ink({ rotate: 0.037 * wobble, x: 0.018 * wobble });
        const birds = (front) => {
          for (let i = 0; i < 3; i++) {
            const a = t * 9.3 + (tau * i) / 3;
            if (sin(a) > 0 !== front) continue;
            const flap = sin(39 * t + i * 1.3);
            group(
              c,
              32 * cos(a),
              -15 + 5.7 * sin(a),
              0.11 * cos(a),
              sin(a) > 0 ? -0.8 : 0.66,
              0.79,
              () => {
                oval(c, 0, 0, 8, 6.2, i === 1 ? pink : gold, brown, 2);
                fill(c, "#ff8841", [7, -2], [13, 0], [7, 3]);
                eye(c, 3, -1, 1.5);
                oval(
                  c,
                  -6,
                  -2 - 2.4 * flap,
                  6,
                  3.3,
                  cream,
                  brown,
                  1.7,
                  0.63 * flap,
                );
              },
            );
          }
        };
        oval(c, 0, -15, 32, 5.7, null, "#fff3b58a", 1.8);
        birds(false);
        fran(2 * wobble, 5, 0.98, -0.18 * wobble, "surprise");
        birds(true);
      },
      ({ c, t, ink }) => {
        const tip = 0.31 * sin(t * 9.8),
          slide = sin(t * 9.8 - 0.95);
        ink({ rotate: 0.072 * tip });
        at(c, 3 * slide, 8, tip, 1, () => {
          for (const s of sides) oval(c, 18 * s, 1, 5, 6, skin, brown);
          oval(c, 0, 0, 19, 17, skin, brown);
          rim(
            c,
            "#62364b",
            plum,
            [-18, 3],
            [-25, -13, -12, -19, -3, -17],
            [15, -19, 23, -10, 18, 1],
            [12, -2, 11, -9],
            [-1, -5, 1, -9],
            [-6, 0, -10, -6],
            [-12, -1, -18, 3],
          );
          for (const s of sides) {
            eye(c, 8 * s + 2 * slide, -0.6, 2.9, hit(t, 0.66, 0.08));
            oval(c, 12 * s, 6, 4, 2.3, "#fc907c");
          }
          line(c, brown, 2.6, [-4, 10], [0, 7 - 2 * slide, 4, 10]);
          at(c, 0, -18, -0.12 * tip, 1, () => {
            box(c, -22, -5, 44, 8.6, 3, mint, jade, 2);
            line(c, cream, 3.4, [-14, -1], [20, -1]);
            at(c, 9 * slide, -9, -0.12 * slide, 1, () => {
              box(c, -19, -4, 38, 8, 2, red, wine, 2);
              line(c, cream, 3, [-17, 0], [12, 0]);
              fill(c, gold, [-10, 0], [-5, 0], [-5, 8], [-7, 6], [-10, 8]);
            });
          });
        });
        for (const s of sides)
          if (s * slide > 0.2) arcMarks(c, 34 * s, -8, s, s * slide);
      },
      ({ c, t, ink }) => {
        const nod = sin(16 * t) * (0.5 + 0.5 * hit(t, 0.38, 0.43)),
          bend = 0.37 * nod;
        ink({ rotate: 0.03 * nod });
        oval(c, 0, 22, 21, 5.4, blue, navy);
        line(
          c,
          cream,
          3,
          [0, 22],
          [8, 18],
          [-6, 15],
          [8 + nod * 3, 11],
          [-4 + nod * 4, 7],
          [5 + nod * 6, 3],
        );
        at(c, 8 * nod, -6 + 2 * abs(nod), bend, 1, () => {
          oval(c, 0, 0, 19, 16, light, brown);
          rim(
            c,
            "#e77742",
            brown,
            [-19, 0],
            [-25, -21, -3, -22, 3, -16],
            [16, -21, 22, -8, 18, -3],
            [8, -3, 5, -9],
            [4, 0, -4, -8, -10, -4],
            [-13, 1, -19, 0],
          );
          for (const s of sides) {
            eye(c, 8 * s, 2, 2.6, hit(t, 0.5, 0.08));
            oval(c, 13 * s, 7, 3.7, 2, "#ff9089");
          }
          oval(c, 0, 8, 3, 3.7, plum);
          line(c, navy, 3.6, [-21, 0], [-22, -27, 22, -27, 21, 0]);
          for (const s of sides) oval(c, 20 * s, 2, 5, 9, lilac, navy, 2.3);
        });
        for (const s of sides)
          line(c, gold, 3, [33 * s, -9], [s * (39 + 3 * nod), -2, 33 * s, 5]);
      },
    ],
  },
  {
    id: "waist",
    color: "#ffb584",
    duration: 2180,
    words: {
      es: ["cintura", "cinturas", "cadera", "caderas"],
      ca: ["cintura", "cintures", "malucs", "maluc"],
      en: ["waist", "waists", "hips", "around your waist"],
      ja: [
        "腰",
        "こし",
        "腰を振る",
        "こしをふる",
        "ウエスト",
        "腰つき",
        "こしつき",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const pull = hold(t, 0.1, 0.5, 0.77, 0.98),
          click = hit(t, 0.5, 0.1);
        ink({ scaleX: 1 - 0.048 * pull + 0.03 * click });
        group(c, 0, 0, 0, 1 - 0.09 * pull + 0.04 * click, 1, () => {
          rim(
            c,
            skin,
            brown,
            [-33, -22],
            [33, -22],
            [27, 0, 34, 6],
            [34, 18],
            [-34, 18],
            [-34, 6],
            [-27, 0, -33, -22],
          );
          rim(
            c,
            mint,
            jade,
            [-35, -25],
            [35, -25],
            [33, -10],
            [0, -13, -33, -10],
          );
          rim(c, blue, navy, [-34, 2], [34, 2], [39, 24], [-39, 24]);
          for (const s of sides)
            line(c, cyan, 2.8, [s * 17, 7], [s * 23, 17, s * 34, 16]);
          box(c, -35, -3, 70, 13, 3, umber, plum);
          for (const s of sides)
            box(c, 19 * s - 3, -5, 7, 17, 2, blue, navy, 1.9);
          for (let i = 0; i < 4; i++) dot(c, -14 + 9 * i, 3, 1.7, dark);
          const x = -14 + 15 * pull + 2 * click;
          box(c, x - 10, -5, 20, 17, 3, gold, brown);
          box(c, x - 6, -1, 12, 9, 2, plum);
          line(c, cream, 2.2, [x + 1, 3], [x + 8, 3]);
        });
        glint(c, 9, -7, 9 * hit(t, 0.57, 0.17));
        for (const s of sides)
          at(c, 16 * s, -8, -0.5 * s, hit(t, 0.52, 0.12), () => {
            line(c, cream, 2.5, [0, 0], [0, -7]);
          });
      },
      ({ c, t, ink }) => {
        const a = 18 * t,
          k = sin(a);
        ink({ x: 0.045 * k, rotate: 0.014 * cos(a) });
        const hoop = (side) => {
          const x = 8 * cos(a),
            y = 3 + 3 * k;
          const curve = [
            [-40 + x, y - 4 * k],
            [x - 13, y + side * 15, x + 18, y + side * 13, 40 + x, y + 4 * k],
          ];
          line(c, wine, 6.5, ...curve);
          line(c, red, 3.8, ...curve);
          if ((sin(a) > 0 ? 1 : -1) === side)
            dot(
              c,
              x + 39 * cos(a),
              y + 10 * sin(a) + 4 * k * cos(a),
              3.6,
              gold,
              brown,
              1.5,
            );
        };
        hoop(-1);
        at(c, -4 * k, 0, 0.12 * cos(a), 1, () => {
          rim(
            c,
            ochre,
            plum,
            [-20, -24],
            [20, -24],
            [12, -9, 12, 3, 20, 15],
            [-20, 15],
            [-12, 3, -12, -9, -20, -24],
          );
          dot(c, 0, 0, 1.8, brown);
          rim(c, lilac, plum, [-21, -25], [21, -25], [19, -11], [-19, -11]);
          line(c, pink, 2.6, [-17, -16], [17, -16]);
          rim(c, mint, jade, [-16, 7], [0, 12, 16, 7], [24, 24], [-24, 24]);
          line(c, cream, 2.6, [-16, 13], [0, 17, 16, 13]);
        });
        hoop(1);
      },
    ],
  },
  {
    id: "wings",
    color: "#b8e4fc",
    duration: 2380,
    words: {
      es: ["alas", "ala", "mis alas", "tus alas"],
      ca: ["ales", "ala", "les meves ales", "les teves ales"],
      en: ["wings", "wing", "winged", "spread your wings"],
      ja: ["翼", "つばさ", "羽", "羽根", "はね", "両翼", "りょうよく"],
    },
    scenes: [
      ({ c, t, ink }) => {
        const open = hold(t, 0.01, 0.32, 0.78, 0.99),
          flap = sin(15 * t) * open;
        ink({ y: -0.03 * flap, scaleX: 1 + 0.04 * open });
        for (const s of sides)
          group(
            c,
            s * 8,
            1,
            -s * (0.075 + 0.2 * flap),
            s * (0.48 + 0.5 * open),
            0.94,
            () => {
              rim(
                c,
                "#fff9ec",
                navy,
                [0, 0],
                [11, -10, 25, -3, 44, -17],
                [47, -7, 40, 0, 35, 2],
                [43, 1, 39, 10, 26, 11],
                [33, 17, 16, 23, 4, 13],
                [-1, 8],
              );
              fill(
                c,
                "#a8d6f9",
                [1, 2],
                [19, 8, 34, 2],
                [28, 9, 17, 10, 9, 9],
                [21, 15, 25, 14],
                [12, 18, 2, 11],
              );
              line(c, "#80bfe8", 2.2, [9, 1], [24, 3, 37, -6]);
            },
          );
        at(c, 0, 3 + 2 * flap, 0.06 * flap, 1, () => {
          dot(c, 0, 0, 14, gold, brown);
          dot(c, 0, 0, 10.3, "#f78252", brown, 1.7);
          star(c, 0, 0, 8, 0.15, cream);
        });
      },
      ({ c, t }) => {
        const phase = sin(19 * t - 0.4),
          wide = 0.82 + 0.18 * cos(19 * t);
        fill(
          c,
          gold,
          [22, -24],
          [7, -10, 19, 6, 36, -3],
          [21, 12, 1, 0, 6, -15],
          [10, -24, 22, -24],
        );
        for (const s of sides)
          group(c, s * 5, 3 * phase, 0, s * wide, 1, () => {
            const y = -14.5 + 10 * phase;
            rim(
              c,
              "#9478dc",
              plum,
              [2, -1],
              [19, y, 31, y + 5, 45, y],
              [38, y + 7, 43, 13, 43, 17],
              [29, 5, 25, 17],
              [17, 8, 8, 20],
              [0, 7],
            );
            for (const x of [8, 25, 43])
              line(
                c,
                "#5c417e",
                2.1,
                [6, 1],
                [21, y + 4, x, x === 8 ? 18 : 15],
              );
            line(c, pink, 2.1, [10, 0], [23, y + 4, 37, y + 3]);
          });
        at(c, 0, 4 * phase, 0.09 * phase, 1, () => {
          oval(c, 0, 9, 8, 12, "#554077", dark);
          rim(
            c,
            "#694a98",
            dark,
            [-10, -3],
            [-10, -15],
            [-3, -8],
            [3, -8],
            [11, -15],
            [10, -3],
            [15, 13, -14, 13, -10, -3],
          );
          for (const s of sides) dot(c, s * 4, 0, 2.1, gold);
          fill(c, cream, [-3, 4], [1, 4], [-2, 8]);
        });
        glint(c, -34, -19, 5 + 2 * phase);
      },
      ({ c, t, ink }) => {
        const emerge = step(t, 0.04, 0.31),
          beat = sin(27 * t) * emerge;
        ink({ y: -0.024 * beat });
        at(c, 0, 8 - 11 * emerge + 1.7 * beat, 0, 0.92, () => {
          for (const s of sides)
            group(
              c,
              14 * s,
              6,
              -s * (0.26 + 0.48 * beat),
              s * (1.04 + 0.51 * emerge),
              1.28,
              () => {
                rim(
                  c,
                  "#ffaf32",
                  brown,
                  [0, 0],
                  [10, -10, 23, -9, 25, -5],
                  [29, 1, 20, 4, 18, 4],
                  [24, 7, 16, 12, 10, 9],
                  [6, 14, -3, 8, 0, 0],
                );
                line(c, cream, 2.7, [6, 0], [14, -5, 20, -4]);
              },
            );
          oval(c, 0, 0, 18.5, 18, gold, brown);
          line(c, ochre, 3.2, [-1, -16], [-5, -22, 1, -24, 3, -20]);
          for (const s of sides) {
            eye(c, s * 8, -4, 2.7, hit(t, 0.55, 0.09));
            oval(c, 13 * s, 2, 4, 2.8, "#ff9564");
          }
          rim(c, "#ff8149", brown, [-6, 1], [0, -2, 6, 1], [0, 7, -6, 1]);
        });
        rim(
          c,
          white,
          navy,
          [-22, 7],
          [-13, 13],
          [-6, 6],
          [2, 14],
          [10, 7],
          [17, 13],
          [23, 7],
          [19, 33, -17, 33, -22, 7],
        );
        line(c, "#a6d3e7", 3, [-14, 17], [-11, 21, -5, 21]);
        for (const s of sides)
          group(c, 0, 0, 0, s, 1, () => {
            const rise = 4 * beat;
            line(c, cream, 2.4, [48, 7 - rise], [53, 1 - rise, 50, -6 - rise]);
            line(c, gold, 2.4, [54, 5 - rise], [57, 1 - rise, 56, -3 - rise]);
          });
      },
    ],
  },
  {
    id: "gesture",
    color: "#ffcc8b",
    duration: 2050,
    words: {
      es: [
        "gesto",
        "gestos",
        "guiño",
        "guiños",
        "haces señas",
        "hacer señas",
        "me guiñas un ojo",
        "chasquear los dedos",
      ],
      ca: [
        "gest",
        "gestos",
        "picada d’ullet",
        "fas senyes",
        "fer senyes",
        "em piques l’ullet",
        "fer petar els dits",
      ],
      en: [
        "gesture",
        "gestures",
        "wink",
        "winks",
        "winking",
        "snap my fingers",
        "peace sign",
      ],
      ja: [
        "仕草",
        "しぐさ",
        "仕種",
        "身振り",
        "みぶり",
        "合図",
        "あいず",
        "ジェスチャー",
        "指を鳴らす",
        "ゆびをならす",
      ],
    },
    scenes: [
      ({ c, t, ink }) => {
        const snap = step(t, 0.34, 0.425) - step(t, 0.65, 0.88);
        const flick = hit(t, 0.43, 0.14);
        ink({ rotate: -0.034 * flick, y: -0.028 * flick });
        at(c, -6, 2, 0.18 - 0.37 * snap - 0.11 * flick, 0.91, () => {
          rim(
            c,
            skin,
            brown,
            [-15, 19],
            [-24, 8, -22, -5, -16, -11],
            [-15, -25, -9, -29, -5, -23],
            [-3, -6],
            [10, 0],
            [22, -6, 27, -1, 21, 6],
            [11, 18, 8, 20],
          );
          line(c, cream, 2.5, [-12, -20], [-13, -11]);
          for (const i of [0, 1]) {
            at(c, -14 + 7 * i, 2 + 3 * i, -0.75, 0.91, () => {
              box(c, -5, -9, 10, 18, 5, light, brown, 2.2);
            });
          }
          const x = 15 - 15 * snap,
            y = -15 + 20 * snap;
          tube(c, light, brown, 7, [-3, -4], [x - 6, y - 5], [x, y]);
          tube(c, skin, brown, 8, [12, 7], [23, 0, 13, -14 - 8 * snap]);
          line(c, cream, 2.6, [17, -4], [15, -10 - 5 * snap]);
          cuff(c, -3, 16, 28, blue);
        });
        const surge = hit(t, 0.48, 0.17);
        star(c, 24 + 6 * surge, -9, 12 * surge, 0.7 * snap);
        arcMarks(c, 33, -7, 1, surge);
        glint(c, 13, -23, 6 * hit(t, 0.54, 0.17));
      },
      ({ c, t }) => {
        const open = hold(t, 0.06, 0.36, 0.77, 0.98),
          flash = hit(t, 0.57, 0.11);
        at(c, 0, 2, 0.16 * sin(11 * t), 0.91, () => {
          for (const s of sides)
            at(c, s * 4, -2, s * (0.11 + 0.36 * open), 1, () => {
              box(c, -5, -26, 10, 35, 5, light, brown);
              line(c, cream, 2.2, [-2, -21], [-2, -14]);
            });
          rim(
            c,
            light,
            brown,
            [-13, 20],
            [-20, 4, -16, -3, -10, -4],
            [7, -3],
            [11, -10, 17, -6, 17, 0],
            [23, 1, 19, 11, 12, 20],
          );
          oval(c, 12, 1, 5, 8, skin, brown, 2.2, 0.2);
          oval(c, 5, 1, 5, 8, light, brown, 2.2, 0.14);
          tube(c, skin, brown, 7, [-13, 4], [-9, -5, 4, 2, 7, 8]);
          line(c, brown, 1.9, [-4, 8], [0, 11, -1, 14]);
          cuff(c, 0, 17, 25, lilac);
        });
        for (const s of sides)
          for (const j of sides) {
            const x = 36 + 4 * (1 - open);
            line(
              c,
              flash > 0.4 ? white : cyan,
              3,
              [s * (x - 10), j * 20],
              [s * x, j * 20],
              [s * x, j * 11],
            );
          }
        glint(c, 28, -9, 12 * flash, white);
      },
      ({ c, t, ink }) => {
        const tip = hold(t, 0.08, 0.37, 0.56, 0.93),
          wink = hit(t, 0.52, 0.19);
        ink({ rotate: 0.025 * tip });
        at(c, -8, 6, 0.15 * tip, 1, () => {
          oval(c, 0, 0, 20, 17, skin, brown);
          oval(c, -18, -1, 5, 6, skin, brown, 2);
          fill(
            c,
            "#774458",
            [-19, -4],
            [-22, -20, 9, -21, 18, -10],
            [8, -11, 3, -6, -5, -8],
            [-9, -3, -19, -4],
          );
          eye(c, -6, -1, 3.1);
          eye(c, 9, -1, 3, wink);
          oval(c, -11, 6, 4, 2.1, shade);
          line(c, plum, 2.5, [-2, 7], [3, 12, 9, 6]);
        });
        at(c, -6 + 14 * tip, -5 - 4 * tip, -0.08 + 0.33 * tip, 1, () => {
          rim(
            c,
            "#6d5fa3",
            dark,
            [-18, -16],
            [0, -20, 18, -16],
            [15, 1],
            [-15, 1],
          );
          box(c, -16, -6, 32, 7, 2, red, wine, 1.6);
          box(c, -25, -1, 50, 6, 3, "#9c89d3", dark);
          line(c, "#ceb6fd", 2.5, [-13, -13], [-5, -14]);
          at(c, 21, 5, 0.15, 0.8, () => {
            tube(c, lilac, navy, 8, [9, 2], [23, 10]);
            rim(
              c,
              light,
              brown,
              [0, -7],
              [-8, -10, -10, -5, -3, -1],
              [-8, 4, -3, 8, 5, 6],
              [12, 6, 11, -7, 4, -6],
            );
            line(c, brown, 1.7, [-4, -1], [2, 0]);
          });
        });
        star(c, -38, -8, 7 * wink, -0.34);
      },
    ],
  },
];

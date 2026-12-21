import { coats, liveries, type Carriage } from "./carriage";
import { drawPassengers, finish, seatWindows, windowGlass } from "./passengers/render";
import { costume } from "./passengers/calendar";
import { reflection, returnStamp } from "./passenger-notice-art";
import type { Discovery } from "./passengers/encounter";
import type { Passenger } from "./passengers/catalogue";
import { carriageWidth, mix, wrap, type Daylight } from "./daylight";
import {
  box,
  dot,
  glow,
  oval,
  path,
  ramp,
  sparkle,
  surface,
  taper,
  type Pen,
} from "./ink";

const ink = "#231e3d",
  biscuit = "#fff1c3",
  brass = "#ffc25b";

// The cap, ears and carriage are painted once. The two passengers ride
// on a separate layer between the cached body and the glass reflections.
export function conductor(c: Pen, car: Carriage) {
  const [fur, stripe] = coats[car.coat];
  const navy = liveries[car.paint][3];
  c.lineJoin = "round";
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    const ears = [5, -5, 12, -13, 13, -1];
    path(c, fur, ears);
    path(c, ink, ears, 1.45);
    path(c, "#f99a83", [8, -5, 11.4, -10, 11.9, -4]);
    c.restore();
  }
  oval(c, 0, 1.8, 13.6, 10.5, fur);
  c.lineWidth = 1.4;
  c.strokeStyle = ink;
  c.stroke();
  // Tabby markings, whiskers and cheeks.
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir, 1);
    oval(c, 8, 3, 2.45, 1.12, "#ff9585");
    path(c, ink, [11, 1, 15, 0], 1);
    path(c, ink, [11, 3, 15, 4], 1);
    path(c, stripe, [11.6, -2.7, 8.2, -2.24, 10.34, -4.5]);
    c.restore();
  }
  dot(c, 0, 1.7, 0.96, ink);
  c.beginPath();
  c.moveTo(-2.8, 2.4);
  c.quadraticCurveTo(-1.2, 4.5, 0, 2);
  c.quadraticCurveTo(1.2, 4.5, 2.8, 2.4);
  c.stroke();
  c.save();
  c.translate(-1, -7.6);
  c.rotate(-0.08);
  box(c, -9, -7.2, 18, 9.4, 4, navy, ink, 1.5);
  box(c, -8, -2, 16, 1.7, 0.8, brass);
  oval(c, 1, 1.2, 10, 2, ink);
  dot(c, 0, -3.6, 2.3, brass);
  dot(c, 0, -3.6, 0.9, biscuit);
  c.restore();
}

function body(c: Pen, sky: Daylight, car: Carriage) {
  const { light, season } = sky;
  const [paint, shade, band, navy] = liveries[car.paint];
  c.translate(8, 90);
  c.lineCap = "round";
  c.lineJoin = "round";
  box(c, 12, -17, 151, 11, 4, ink);
  box(c, 1, -73, 180, 62, 17, shade, ink, 4);
  box(c, 1, -72, 179, 56, 15, paint);
  box(c, 120, -72, 60, 58, 13, paint);
  // A contrasting band wraps around the rounded cab.
  box(c, 1, -62, 180, 33, 6, band);
  box(c, 1, -32, 180, 5, 1, band);
  box(c, 0.5, -73, 180, 62, 17, "#ffffff00", ink, 2.8);
  box(c, 118.5, -68, 2.5, 53, 1, "#37233c66");
  // A cool overhang and one patch of reflected sky on the curved nose.
  box(c, 3, -67, 175, 8, 4, "#28184045");
  taper(c, "#fff9c555", 174, -56, 180, -32, 172, -18, 3.5, 0.5);
  box(c, 4, -75.5, 174, 11.5, 5.75, ink, ink, 2);
  box(
    c,
    5,
    -74,
    171,
    7,
    4,
    ramp(c, -74, -67, mix(navy, sky.p.rim, 0.36), navy),
  );

  box(c, 16, -80.3, 36, 5.8, 2.8, "#637db0", ink, 1.7);
  if (season === "winter") {
    box(c, 4, -78, 172, 5, 2.5, sky.p.snow);
    for (const x of [12, 61, 66, 111, 150, 154])
      box(c, x, -77, 5, 6 + (x % 5), 2.5, sky.p.snow);
    box(c, 15, -82, 37, 4.1, 2, sky.p.snow);
  }
  const glass = windowGlass(c, light, -44.5);
  box(c, 10, -58, 21, 40, 6, band, ink, 2.5);
  box(c, 13, -54, 15, 21, 4, glass);
  dot(c, 25, -27, 1.7, ink);
  for (const x of [37, 77]) box(c, x, -58, 35, 27, 8, glass, ink, 2.7);
  // Single four-point crest on the enamel.
  sparkle(c, 74, -20, 5.75, biscuit);
  box(c, 127, -59, 47, 28.5, 9, glass, ink, 2.75);
  c.save();
  c.clip();
  c.translate(148.5, -40);
  conductor(c, car);
  c.restore();
  box(c, 136, -74, 29, 11, 5, ink);
  box(c, 142, -70, 17, 3.4, 1.7, brass);
  for (const x of [131, 169]) {
    dot(c, x, -22, 5.4, ink);
    dot(c, x, -22, 3.9, brass);
    dot(c, x, -22, 2.9, "#ffffdc");
    if (light < 0.9) glow(c, x, -22, 15, "#ffd3749e");
  }
  box(c, 0, -20, 5, 6, 1.8, "#ff697a", ink, 1.25);
  box(c, 1, -19, 3, 1.7, 0.8, "#ffd585");
  box(c, 6, -13, 24, 3, 1.5, ink);
  // Cool shade on the enamel, keeping the lit interior outside the mask.
  const side = sky.direction;
  c.save();
  c.beginPath();
  c.roundRect(1, -73, 180, 62, 17);
  c.roundRect(37, -58, 35, 27, 8);
  c.roundRect(77, -58, 35, 27, 8);
  c.roundRect(127, -59, 47, 28.5, 9);
  for (const x of [131, 169]) c.roundRect(x - 4, -26, 8, 8, 4);
  c.clip("evenodd");
  c.fillStyle = "#171342";
  c.globalAlpha = 0.035 + (1 - light) * 0.29;
  c.fillRect(0, -74, 182, 65);
  c.globalAlpha = 0.12 - 0.12 * side;
  c.fillRect(120, -67, 61, 58);
  c.globalAlpha = 0.22 + 0.17 * light;
  taper(c, shade, 112, -15, 152, -17, 178, -24, 3.7, 0.72);
  c.globalAlpha = 0.12 + 0.15 * light;
  taper(c, sky.p.rim, 33, -23, 78, -25, 111, -22, 1.84, 0.52);
  c.restore();
  // A single edge highlight, on the side facing the light.
  c.globalAlpha = Math.abs(side) * 0.7;
  box(c, side < 0 ? 3 : 175, -51, 3, 18, 1.5, sky.p.rim);
  c.globalAlpha = 1;
}

// Repeat masonry as a single moving strip. The lip, intrados and piers
// share an origin so that they all travel at the same speed as the rails.
function viaduct(ratio: number, sky: Daylight) {
  const { sheet, pen: c } = surface(146, 136, ratio);
  const stone = mix("#202345", "#545275", sky.light);
  const cap = mix("#56547c", sky.p.haze, sky.light * 0.52);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(0, 8);
  c.lineTo(0, 136);
  c.lineTo(19, 136);
  c.lineTo(19, 75);
  c.bezierCurveTo(19, 12, 127, 12, 127, 75);
  c.lineTo(127, 136);
  c.lineTo(146, 136);
  c.lineTo(146, 8);
  c.fill();
  c.fillStyle = ramp(
    c,
    12,
    97,
    mix(stone, ink, 0.57),
    stone,
    mix(stone, ink, 0.41),
  );
  c.beginPath();
  c.moveTo(0, 8);
  c.lineTo(0, 136);
  c.lineTo(13, 136);
  c.lineTo(13, 75);
  c.bezierCurveTo(13, 4, 133, 4, 133, 75);
  c.lineTo(133, 136);
  c.lineTo(146, 136);
  c.lineTo(146, 8);
  c.fill();
  c.beginPath();
  c.moveTo(8, 82);
  c.bezierCurveTo(8, 0, 138, 0, 138, 82);
  c.bezierCurveTo(130, 8, 16, 8, 8, 82);
  const arch = c.createLinearGradient(12, 0, 134, 0);
  arch.addColorStop(0, mix(stone, cap, 0.42 + sky.direction * 0.58));
  arch.addColorStop(0.51, mix(stone, cap, 0.89));
  arch.addColorStop(1, mix(stone, cap, 0.42 - sky.direction * 0.58));
  c.fillStyle = arch;
  c.fill();
  taper(c, "#12123257", 7, 18, 32, 23, 52, 18, 5, 0);
  taper(
    c,
    sky.p.haze + "2d",
    sky.direction < 0 ? 132 : 14,
    65,
    sky.direction < 0 ? 132 : 14,
    47,
    sky.direction < 0 ? 106 : 40,
    32,
    2.7,
  );
  const sleeper = mix("#55405a", "#ad6765", sky.light);
  for (let x = 3; x < 146; x += 18.25) box(c, x, 3, 11, 5, 1.6, sleeper);
  c.fillStyle = ink;
  c.fillRect(0, 0, 146, 3.7);
  c.fillRect(0, 7, 146, 5);
  c.fillStyle = sky.season === "winter" ? sky.p.snow : cap;
  c.fillRect(0, 0, 146, 1.7);
  c.fillRect(0, 12, 146, 2);
  c.fillStyle = "#11133159";
  c.fillRect(0, 14, 146, 3.8);
  return sheet;
}

function rollingStock(
  c: Pen,
  offset: number,
  car: HTMLCanvasElement,
  sky: Daylight,
  t: number,
  remaining: number,
  lean: number,
  ticket: Carriage,
  active: ReadonlySet<Passenger>,
  discovery?: Discovery,
) {
  c.save();
  c.translate(-carriageWidth, 0);
  const bounce =
    0.66 * Math.sin(offset * 0.136) + 0.24 * Math.sin(offset * 0.52);
  c.lineCap = "round";
  c.lineJoin = "round";
  // Directional shadow on the deck and tight contact under the bogies.
  c.save();
  c.beginPath();
  c.rect(-68, 0, carriageWidth + 136, 14);
  c.clip();
  c.globalAlpha = 0.22 + 0.32 * sky.disc;
  path(c, "#171231", [
    -2,
    -1,
    183,
    -1,
    182 - sky.direction * 42,
    14,
    -sky.direction * 42,
    14,
  ]);
  c.restore();
  oval(c, 89, 0.3, 88, 2.6, "#1211279e");
  for (const axle of [35, 141]) oval(c, axle, 0.42, 21, 2.23, "#07081cda");
  // Leave room over a special passenger's window. Choose the fitting
  // from boarding, so it never slides sideways when the seal appears.
  const cabMount = finish(ticket.right, costume(ticket.right, active)) !== "regular";
  c.save();
  if (cabMount) c.translate(43, 0);
  path(c, ink, [85, -75, 69, -87, 87, -97, 95, -97, 80, -87, 94, -75], 2.6);
  path(c, ink, [76, -97, 106, -97], 4.1);
  c.restore();
  for (const a of [31, 137]) {
    box(c, a - 14, -15, 37, 10, 5, ink);
    for (const z of [a - 6, a + 14]) {
      dot(c, z, -7.5, 7.6, ink);
      dot(c, z, -7.5, 4.5, "#666480");
      dot(c, z, -7.5, 2, ink);
      dot(
        c,
        z + Math.cos(offset / 7.6) * 3.25,
        -7.5 + Math.sin(offset / 7.6) * 3.25,
        0.9,
        "#c5bfbd",
      );
    }
  }
  c.translate(0, bounce);
  c.translate(carriageWidth / 2, 0);
  c.rotate(lean * 0.016);
  c.translate(-carriageWidth / 2, 0);
  if (sky.light < 1) {
    c.globalAlpha = 1 - sky.light;
    const cone = c.createLinearGradient(172, -20, 251, -11);
    cone.addColorStop(0, "#ffea9389");
    cone.addColorStop(1, "#ffea9300");
    path(c, cone, [170, -24, 252, -33, 252, 0, 170, -20]);
    glow(c, 3, -17, 11, "#ff505591");
    c.globalAlpha = 1;
  }
  c.drawImage(car, -8, -90, 198, 94);
  drawPassengers(c, ticket, active, t, discovery);
  // A broad, moving glint catches the top of each pane. Keep the
  // passengers' eyes clear and tie its travel to the wheels, even on seeks.
  const glint = wrap(-offset * 0.52, 82);
  c.save();
  c.beginPath();
  c.roundRect(13, -54, 15, 21, 4);
  for (const x of [38.4, 78.4]) c.roundRect(x, -56.6, 32.2, 10, 6.6);
  c.roundRect(128.5, -57.5, 44, 10.5, 7.5);
  c.clip();
  c.globalAlpha = 0.13 + sky.light * 0.19;
  for (let x = glint; x < 211; x += 82) {
    taper(c, "#fffff5", x, -64, x - 6, -52, x - 23, -35, 7.1, 1.4);
  }
  c.restore();
  const blink = wrap(t + 1.14, 4.65);
  for (const x of [144, 154]) {
    if (blink < 0.14) path(c, ink, [x - 1.2, -39.8, x + 1.2, -39.8], 1.25);
    else oval(c, x, -40.1, 1.25, 1.67, ink);
  }
  // A greeting as the train enters, a wave just before it leaves.
  const wave = remaining < 6 ? 6 - remaining : wrap(t - 0.9, 32);
  const lift = wave < 2 ? Math.sin((wave * Math.PI) / 2) : 0;
  c.save();
  c.translate(161 + Math.sin(wave * 10) * lift * 1.85, -32 - lift * 6);
  c.rotate(0.1 + Math.sin(wave * 10) * lift * 0.29);
  box(c, -3.8, -3.7, 7.6, 6.8, 3.3, coats[ticket.coat][0], ink, 1.2);
  for (const x of [-1, 1]) path(c, "#c5875c", [x, -3, x, -1.7], 0.7);
  c.restore();
  if (sky.light < 1) {
    c.globalAlpha = 1 - sky.light;
    glow(c, 170, -22, 24, "#ffce637e");
    c.globalAlpha = 1;
  }
  if (discovery?.reunion) {
    const { reunion, progress } = discovery;
    const seat = seatWindows[reunion.side];
    c.save();
    c.translate(seat.x, seat.y);
    reflection(c, reunion, progress);
    if (!discovery.backdrop) returnStamp(c, reunion, progress);
    c.restore();
  }
  // The glass and the light behind the lyrics must follow the same bounce and lean.
  const windows = discovery?.backdrop ? c.getTransform() : undefined;
  c.restore();
  return windows;
}

export function railway(
  w: number,
  h: number,
  ratio: number,
  sky: Daylight,
  active: ReadonlySet<Passenger>,
) {
  const car = surface(198, 94, ratio);
  let painted: Carriage | undefined;
  const bridge = viaduct(ratio, sky);
  const rail = h * 0.745;
  const size = Math.min(1.13, h / 503);
  return {
    rail,
    size,
    draw(
      c: Pen,
      t: number,
      d: number,
      nose: number,
      duration: number,
      lean: number,
      look: Carriage | null,
      discovery?: Discovery,
    ) {
      c.save();
      c.translate(0, rail);
      for (let x = -wrap(d, 146); x < w; x += 146)
        c.drawImage(bridge, x, 0, 146.45, 136);
      c.scale(1, size);
      c.lineJoin = "round";
      c.lineCap = "round";
      for (let x = -wrap(d - 17, 309) - 17; x < w + 17; x += 309) {
        taper(c, ink, x, -2, x, -65, x, -126, 3.2, 1.9);
        box(c, x - 5.2, -14, 10.4, 14, 2.4, ink);
        box(c, x - 12, -120.5, 26, 5, 2.5, ink);
        taper(c, ink, x, -112, x + 3, -103, x + 13, -97, 2.15, 1.28);
        c.beginPath();
        c.moveTo(x, -118);
        c.quadraticCurveTo(x + 154.5, -90.3, x + 309, -118);
        c.lineTo(x + 309, -115.3);
        c.quadraticCurveTo(x + 154.5, -89.6, x, -115.3);
        c.fillStyle = ink;
        c.fill();
        for (let j = 1; j < 4; j++) {
          const s = j / 4;
          c.fillRect(
            x + 309 * s,
            -118 + 55.4 * s * (1 - s),
            1.7,
            21 - 55.4 * s * (1 - s),
          );
        }
      }
      path(c, ink, [0, -97, w, -97], 2.1);
      let windows;
      if (look) {
        if (look !== painted) {
          car.pen.clearRect(0, 0, 198, 94);
          car.pen.save();
          body(car.pen, sky, look);
          car.pen.restore();
          painted = look;
        }
        c.translate(nose, 0);
        c.scale(size, 1);
        windows = rollingStock(
          c,
          (d + nose) / size,
          car.sheet,
          sky,
          t,
          duration - t,
          lean,
          look,
          active,
          discovery,
        );
      }
      c.restore();
      return windows;
    },
    dispose() {
      car.sheet.width = car.sheet.height = 1;
      bridge.width = bridge.height = 1;
    },
  };
}

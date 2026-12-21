export type Season = "spring" | "summer" | "autumn" | "winter";
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const wrap = (n: number, period: number) =>
  n - Math.floor(n / period) * period;
export const smooth = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

export function mix(a: string, b: string, amount: number) {
  const c = (i: number) =>
    Math.round(
      lerp(
        parseInt(a.slice(i, i + 2), 16),
        parseInt(b.slice(i, i + 2), 16),
        clamp(amount),
      ),
    )
      .toString(16)
      .padStart(2, "0");
  return "#" + c(1) + c(3) + c(5);
}

// A Japanese lakeshore, seen at the listener's local hour. Day length changes
// through the year, without location permission or a call to a weather service.
const midnight = {
  sky: "#131643",
  middle: "#3c46a0",
  haze: "#af91e1",
  sun: "#fff3be",
  cloud: "#5354a0",
  rim: "#93c5f2",
  snow: "#a4ccff",
  far: "#465492",
  town: "#282d65",
  shore: "#15183e",
  water: "#4564ad",
  deep: "#1b295a",
};
const twilight = {
  sky: "#142650",
  middle: "#55569e",
  haze: "#f69a98",
  sun: "#ffefcc",
  cloud: "#605487",
  rim: "#ffb8ac",
  snow: "#ffcccf",
  far: "#5d5788",
  town: "#332f60",
  shore: "#191e3c",
  water: "#6c6096",
  deep: "#292953",
};
const sunrise = {
  sky: "#7362bd",
  middle: "#ff99bc",
  haze: "#ffe79b",
  sun: "#fff8c2",
  cloud: "#f99aaa",
  rim: "#fff4cf",
  snow: "#ffede4",
  far: "#b978ab",
  town: "#704879",
  shore: "#342652",
  water: "#f8a4a1",
  deep: "#645b9f",
};
const sunset = {
  sky: "#473677",
  middle: "#ed637f",
  haze: "#ffbc48",
  sun: "#fff0a9",
  cloud: "#eb6867",
  rim: "#ffcb72",
  snow: "#ffe5af",
  far: "#aa5971",
  town: "#633753",
  shore: "#321d46",
  water: "#f17d62",
  deep: "#733d75",
};
const noon = {
  sky: "#0975c7",
  middle: "#47cef2",
  haze: "#fff8bd",
  sun: "#fff2a0",
  cloud: "#99ddf3",
  rim: "#fffef0",
  snow: "#fff8e8",
  far: "#5caecc",
  town: "#315885",
  shore: "#163457",
  water: "#50dacf",
  deep: "#19789d",
};
const frost = {
  sky: "#265a9a",
  middle: "#8cc3e6",
  haze: "#ffe7c6",
  sun: "#ffffef",
  cloud: "#8faed0",
  rim: "#fffbeb",
  snow: "#fffbef",
  far: "#718ab6",
  town: "#415d86",
  shore: "#203657",
  water: "#75a9c8",
  deep: "#2f5982",
};
export type Palette = typeof midnight;
function blend(a: Palette, b: Palette, t: number) {
  const result = { ...a };
  for (const key of Object.keys(a) as (keyof Palette)[])
    result[key] = mix(a[key], b[key], t);
  return result;
}

const seasons: Season[] = ["winter", "spring", "summer", "autumn"];
export function calendarSeason(date: Date) {
  return seasons[Math.floor(((date.getMonth() + 1) % 12) / 3)];
}
export function daylight(date: Date, season = calendarSeason(date)) {
  const month = date.getMonth();
  const hour = date.getHours() + date.getMinutes() / 60;
  const year = date.getFullYear();
  const day =
    (Date.UTC(year, month, date.getDate()) - Date.UTC(year, 0, 1)) / 86400000 +
    hour / 24;
  const summer = 0.5 + 0.5 * Math.cos(((day - 171) * 2 * Math.PI) / 365.25);
  const halfDay = 4.95 + 2.34 * summer;
  const distance = Math.abs(hour - 11.85);
  const altitude = halfDay - distance;
  const golden = hour < 11.85 ? sunrise : sunset;
  // The song can change the foliage, weather and colour temperature. Keep
  // the listener's local sunrise and sunset at the same time across tracks.
  const warmth =
    season === calendarSeason(date)
      ? summer
      : { winter: 0.04, spring: 0.64, summer: 0.98, autumn: 0.42 }[season];
  const dayPalette = blend(frost, noon, 0.16 + warmth * 0.84);
  let p = blend(midnight, twilight, smooth((altitude + 5.2) / 4.8) ** 2);
  p = blend(p, golden, smooth((altitude + 0.4) / 0.87));
  p = blend(
    p,
    dayPalette,
    0.88 * smooth((altitude - 0.47) / 2.3) + 0.12 * smooth(altitude / halfDay),
  );
  const light = smooth((altitude + 0.68) / 2.5);
  const night = 1 - smooth((altitude + 1.45) / 1.55);
  const moon = altitude < -0.32;
  const disc = moon
    ? smooth((-altitude - 0.32) / 0.8)
    : smooth((altitude + 0.32) / 0.6);
  // A complete arc from east to west for each luminary. Wrapping the
  // lunar clock at dusk keeps it continuous across local midnight.
  const span = halfDay + 0.32;
  const progress = moon
    ? wrap(hour - 11.85 - span, 24) / (24 - 2 * span)
    : (hour - 11.85 + span) / (2 * span);
  const elevation = Math.sin(clamp(progress) * Math.PI);
  const sunX = 0.088 + 0.824 * progress;
  // Negative in the east. Both shadows recede through twilight so they
  // never jump across the scene when the moon takes over from the sun.
  const direction = (2 * progress - 1) * disc * (moon ? 0.48 : 1);
  const sunY =
    0.442 - (moon ? 0.231 : 0.215 + summer * 0.052) * elevation ** 0.78;
  const radius = moon ? 29 : lerp(43, 30, smooth((altitude - 0.86) / 3));
  return {
    season,
    p,
    light,
    night,
    moon,
    disc,
    sunX,
    direction,
    sunY,
    radius,
    summer,
    altitude,
  };
}
export type Daylight = ReturnType<typeof daylight>;

// A continuous tracking shot. Tempo changes the speed of the train and
// nearby objects, not the apparent gravity of snow or the bird wingbeats.
export const cruise = 40;
export function railSpeed(bpm?: number | null) {
  if (typeof bpm !== "number" || !Number.isFinite(bpm) || bpm < 30 || bpm > 260)
    return cruise;
  return Math.max(18, Math.min(76, cruise * (bpm / 108) ** 1.08));
}

// Integrate the velocity ramp around the instant the metadata arrived.
// The formula also works when seeking backwards, without a per-frame clock.
export function railDistance(
  t: number,
  speed: number,
  anchor?: number,
  initial = cruise,
) {
  if (anchor === undefined || speed === initial) return t * speed;
  const elapsed = t - anchor;
  const tau = 1.8;
  const blend =
    Math.sign(elapsed) *
    (tau / 3) *
    (1 - (1 - clamp(Math.abs(elapsed) / tau)) ** 3);
  return anchor * initial + elapsed * speed + (initial - speed) * blend;
}

export const carriageWidth = 182;
// Track the carriage for most of the song, with a few seconds at either
// end for arrival and departure. Seeking uses the same path as playback.
export function trainPosition(width: number, t: number, duration: number) {
  const center = (width + carriageWidth) / 2;
  if (!(duration > 0)) return center;
  const end = Math.min(
    duration * 0.18,
    Math.max(3.4, Math.min(6, duration * 0.027)),
  );
  const margin = Math.min(width * 0.14, (width - carriageWidth) * 0.35);
  const left = carriageWidth + margin;
  const right = width - margin;
  if (t < end) return lerp(-12, left, 1 - (1 - clamp(t / end)) ** 1.65);
  if (t > duration - end)
    return lerp(
      right,
      width + carriageWidth + 12,
      clamp(1 - (duration - t) / end) ** 1.65,
    );
  return lerp(left, right, (t - end) / (duration - 2 * end));
}

// The display owns its short run-out. Spotify time, the progress bar and
// commands always use the unmodified position. Integrating a smooth throttle
// gives the same stopping distance at 30 and 60 Hz, including interrupted ramps.
export function trainMotion() {
  const rampMs = 1040;
  const integral = (x: number) => x ** 3 * (1 - x / 2);
  let previous = -Infinity,
    previousMs = 0,
    running = false;
  let clock = 0,
    drive = 0,
    lean = 0;
  return (ms: number, now: number, playing: boolean, seek = false) => {
    const dt = now - previous;
    const jump = ms - previousMs - (running ? dt : 0);
    const gap = dt < 0 || dt > 1100;
    const reset = seek || gap || Math.abs(jump) > 420;
    const corrected = reset && !seek && previous !== -Infinity;
    let elapsed = 0;
    if (reset) {
      // A Spotify position correction can jump either way. Keep the
      // landscape rolling only for the real time between visible frames.
      if (running && !seek && !gap) elapsed = dt;
      clock = ms;
      drive = playing ? 1 : 0;
      lean = 0;
    } else {
      const before = clock;
      const next = clamp(drive + ((running ? 1 : -1) * dt) / rampMs);
      if (next !== drive) {
        clock += Math.abs(integral(next) - integral(drive)) * rampMs;
        if (next === 1) clock += Math.max(0, dt - (next - drive) * rampMs);
      } else if (running) {
        // Filter small remote clock corrections without reversing the wheels.
        clock += dt;
        const error = ms - clock;
        clock +=
          Math.abs(error) < 1 ? error : error * (1 - Math.exp(-dt / 1250));
      }
      elapsed = Math.max(0, clock - before);
      drive = next;
      const pitch = (playing ? -1 : 1) * 4 * drive * (1 - drive);
      lean += (pitch - lean) * (1 - Math.exp(-dt / 70));
      if (Math.abs(lean) < 0.008) lean = 0;
    }
    previous = now;
    previousMs = ms;
    running = playing;
    return { ms: clock, lean, elapsed, corrected };
  };
}

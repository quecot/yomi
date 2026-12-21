import type { Passenger, Rider, Look } from "../boarding";

type Window = readonly [from: number, through: number, ...riders: Passenger[]];
const windows: readonly Window[] = [
  [101, 103, "daruma"],
  [104, 106, "shiba"],
  [202, 204, "oni"],
  [213, 215, "cat"],
  [302, 304, "crane"],
  [325, 407, "chick"],
  [422, 424, "dragon"],
  [429, 505, "panda"],
  [504, 506, "whale"],
  [620, 622, "hamster"],
  [623, 624, "bear"],
  [706, 708, "axolotl"],
  [802, 807, "frog"],
  [813, 816, "otter"],
  [901, 910, "owl"],
  [1025, 1031, "bat", "fox", "ghost", "hedgehog", "tengu"],
  [1031, 1101, "squirrel"],
  [1115, 1130, "koala"],
  [1220, 1226, "deer", "penguin", "kappa", "seal", "sheep"],
];

function easter(year: number) {
  const floor = Math.floor;
  const a = year % 19,
    b = floor(year / 100),
    c = year % 100;
  const d = floor(b / 4),
    e = b % 4,
    f = floor((b + 8) / 25),
    g = floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30,
    i = floor(c / 4),
    k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, floor(n / 31) - 1, (n % 31) + 1);
}

const midAutumn = [
  1001, 921, 910, 929, 917, 1006, 925, 915, 1003, 922, 912, 1001, 919, 908, 927,
  916, 1004, 924, 913, 1002, 921, 910, 928, 917, 1005, 925, 915, 1004, 922, 911,
  930,
];

const dayMs = 86400000;

function moonViewing(year: number) {
  const date = midAutumn[year - 2020];
  if (date) return Date.UTC(year, Math.floor(date / 100) - 1, date % 100);
  try {
    const lunar = new Intl.DateTimeFormat("en-u-ca-chinese", {
      month: "numeric",
      day: "numeric",
      timeZone: "UTC",
    });
    if (lunar.resolvedOptions().calendar !== "chinese") return;
    for (
      let day = Date.UTC(year, 8, 1);
      day < Date.UTC(year, 10, 1);
      day += 14 * dayMs
    ) {
      const parts = lunar.formatToParts(day);
      if (parts.find((p) => p.type === "month")?.value !== "8") continue;
      const d = Number(parts.find((p) => p.type === "day")?.value);
      if (Number.isInteger(d)) return day + (15 - d) * dayMs;
    }
  } catch {
    return;
  }
}

const years = new Map<number, readonly Window[]>();
function calendar(year: number): readonly Window[] {
  const cached = years.get(year);
  if (cached) return cached;
  const code = (ms: number) => {
    const date = new Date(ms);
    return (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  };
  const sunday = easter(year);
  const monday = 15 + ((8 - new Date(Date.UTC(year, 6, 1)).getUTCDay()) % 7);
  const moon = moonViewing(year);
  const events: Window[] = [
    ...windows,
    [code(sunday - 2 * dayMs), code(sunday + dayMs), "rabbit"],
    [700 + monday - 2, 700 + monday, "octopus"],
  ];
  if (moon !== undefined)
    events.push([code(moon - dayMs), code(moon + dayMs), "tanuki"]);
  if (years.size === 2) years.delete(years.keys().next().value!);
  years.set(year, events);
  return events;
}

export function celebrations(date: Date): ReadonlySet<Passenger> {
  const active = new Set<Passenger>();
  const mmdd = (date.getMonth() + 1) * 100 + date.getDate();
  if (!Number.isFinite(mmdd)) return active;
  for (const event of calendar(date.getFullYear())) {
    if (mmdd < event[0] || mmdd > event[1]) continue;
    const [, , ...ids] = event;
    for (const id of ids) active.add(id);
  }
  return active;
}

export function celebrationWindow(
  id: Passenger,
  now: Date,
): { start: Date; end: Date; active: boolean } | undefined {
  const current = now.getFullYear();
  for (let year = current; year <= current + 1; year++) {
    const event = calendar(year).find((row) => row.includes(id));
    if (!event) continue;
    const [from, through] = event;
    const end = new Date(
      year,
      Math.floor(through / 100) - 1,
      (through % 100) + 1,
    );
    end.setTime(end.getTime() - 1);
    if (end < now) continue;
    const start = new Date(year, Math.floor(from / 100) - 1, from % 100);
    return { start, end, active: now >= start };
  }
}

export function costume(
  rider: Rider,
  active: ReadonlySet<Passenger>,
): Look | 5 {
  return (rider.look === 1 || rider.look === 4) && active.has(rider.id)
    ? 5
    : rider.look;
}

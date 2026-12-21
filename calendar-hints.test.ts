import { expect, test } from "bun:test";
import { celebrations, celebrationWindow } from "./src/passengers/calendar";
import { cast, type Passenger } from "./src/passengers/catalogue";

function check(
  id: Passenger,
  year: number,
  first: [month: number, day: number],
  last: [month: number, day: number],
) {
  const start = new Date(year, first[0] - 1, first[1]);
  const end = new Date(year, last[0] - 1, last[1] + 1, 0, 0, 0, -1);
  const before = new Date(start.getTime() - 1);
  const after = new Date(end.getTime() + 1);
  expect(celebrationWindow(id, before)).toEqual({ start, end, active: false });
  for (const now of [start, end]) {
    expect(celebrationWindow(id, now)).toEqual({ start, end, active: true });
    expect(celebrations(now).has(id)).toBe(true);
  }
  const next = celebrationWindow(id, after);
  expect(next?.start.getFullYear()).toBe(year + 1);
  expect(next?.active).toBe(false);
  expect(celebrations(before).has(id)).toBe(false);
  expect(celebrations(after).has(id)).toBe(false);
}

test("all 30 hints agree with the boarding calendar on every local day of a leap year", () => {
  expect(cast).toHaveLength(30);
  const seen = new Set<Passenger>();
  for (
    const day = new Date(2024, 0, 1, 12);
    day.getFullYear() === 2024;
    day.setDate(day.getDate() + 1)
  ) {
    const active = celebrations(day);
    for (const { id } of cast) {
      const hint = celebrationWindow(id, day);
      if (!hint || hint.active !== active.has(id) || hint.end < day)
        throw Error(
          "Calendar mismatch for " + id + " on " + day.toDateString(),
        );
      if (hint.active) seen.add(id);
    }
  }
  expect(seen.size).toBe(30);
});

test("midnight and year rollovers include the entire final local day", () => {
  check("daruma", 2027, [1, 1], [1, 3]);
  check("kappa", 2026, [12, 20], [12, 26]);
  check("squirrel", 2026, [10, 31], [11, 1]);
  check("panda", 2028, [4, 29], [5, 5]);
  const overlap = new Date(2026, 9, 31, 23, 59);
  expect(celebrationWindow("squirrel", overlap)?.active).toBe(true);
  expect(celebrationWindow("bat", overlap)?.active).toBe(true);
});

test("a window spanning daylight saving uses consecutive civil midnights", () => {
  check("chick", 2024, [3, 25], [4, 7]);
  check("bat", 2026, [10, 25], [10, 31]);
  const { start, end } = celebrationWindow("chick", new Date(2024, 1, 29))!;
  const difference = end.getTimezoneOffset() - start.getTimezoneOffset();
  expect(end.getTime() + 1 - start.getTime()).toBe(
    14 * 86400000 + difference * 60000,
  );
});

test("moving dates are recalculated for the next year and across month ends", () => {
  check("rabbit", 2024, [3, 29], [4, 1]);
  check("rabbit", 2025, [4, 18], [4, 21]);
  check("octopus", 2026, [7, 18], [7, 20]);
  check("octopus", 2027, [7, 17], [7, 19]);
  check("tanuki", 2031, [9, 30], [10, 2]);
  check("tanuki", 2028, [10, 2], [10, 4]);
  const next = celebrationWindow("tanuki", new Date(2026, 8, 27));
  expect(next?.start).toEqual(new Date(2027, 8, 14));
});

test("hint dates are independent of callers and invalid dates have no window", () => {
  const now = new Date(2026, 11, 20, 14);
  const first = celebrationWindow("kappa", now)!;
  first.start.setFullYear(1999);
  first.end.setDate(1);
  expect(now).toEqual(new Date(2026, 11, 20, 14));
  expect(celebrationWindow("kappa", now)?.start).toEqual(
    new Date(2026, 11, 20),
  );
  expect(celebrationWindow("kappa", new Date(NaN))).toBeUndefined();
});

test("autumn hints past the published table follow the available lunar calendar", () => {
  const first = new Date(2051, 0, 1);
  const window = celebrationWindow("tanuki", first);
  const calendar = new Intl.DateTimeFormat("en-u-ca-chinese", {
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  });
  if (calendar.resolvedOptions().calendar !== "chinese") {
    expect(window).toBeUndefined();
    return;
  }
  const center = new Date(window!.start);
  center.setDate(center.getDate() + 1);
  const parts = calendar.formatToParts(
    Date.UTC(2051, center.getMonth(), center.getDate()),
  );
  expect(parts.find((part) => part.type === "month")?.value).toBe("8");
  expect(parts.find((part) => part.type === "day")?.value).toBe("15");
  expect(celebrations(center).has("tanuki")).toBe(true);
  expect(celebrations(window!.end).has("tanuki")).toBe(true);
});

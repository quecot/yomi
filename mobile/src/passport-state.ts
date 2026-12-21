import { roster } from "../generated/roster";
import { isSeason } from "./song-season";
import type { Season } from "./daylight";
import { liveries } from "./liveries";

export type PassengerId = keyof typeof roster;

// A souvenir records the costume *shown*, not the underlying random roll.
// Preserve the local clock and scenery even after a timezone or season change.
export type Encounter = {
  id: PassengerId;
  look: number;
  at: number;
  zone: number;
  side: "left" | "right";
  paint?: number;
  season: Season;
  track: string;
  title: string;
  artist: string;
};
export type PassportDelta = {
  version: number;
  entries: Encounter[];
  // Full list for this revision, including when only a read has changed.
  unread?: string[];
  paints?: Record<string, number>;
  edition?: number;
};
export type PassportRequest = {
  since: number;
  entries: Encounter[];
  read?: string[];
  edition?: number;
};
export const batchSize = 8;

export function validPassportEdition(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function slot(id: PassengerId, look: number) {
  return id + ":" + look;
}
export function keyOf(entry: Encounter) {
  return slot(entry.id, entry.look);
}

export function validSlot(key: unknown): key is string {
  if (typeof key !== "string") return false;
  const [id, digit] = key.split(":");
  const look = Number(digit);
  return Object.hasOwn(roster, id) &&
    Number.isInteger(look) && look >= 0 &&
    (look <= roster[id as PassengerId] || look === 5) &&
    key === slot(id as PassengerId, look);
}

// Earlier installed PWAs strictly validate the nine ticket fields. Send
// the new colours alongside them until those clients have updated as well.
export function passportWire({
  version,
  entries,
  unread,
  edition,
}: PassportDelta): PassportDelta {
  const delta: PassportDelta = { version, entries };
  if (unread !== undefined) delta.unread = unread;
  if (edition !== undefined) delta.edition = edition;
  if (!entries.some((entry) => entry.paint !== undefined)) return delta;
  const paints: Record<string, number> = {};
  const tickets = entries.map(({ paint, ...ticket }) => {
    if (paint !== undefined) paints[keyOf(ticket)] = paint;
    return ticket;
  });
  return { ...delta, entries: tickets, paints };
}

export function validPaint(paint: unknown): paint is number {
  return (
    typeof paint === "number" &&
    Number.isInteger(paint) &&
    paint >= 0 &&
    paint < liveries.length
  );
}

export function validEncounter(value: unknown): value is Encounter {
  const e = value as Encounter;
  return (
    !!e &&
    typeof e.id === "string" &&
    Object.hasOwn(roster, e.id) &&
    Number.isInteger(e.look) &&
    e.look >= 0 &&
    (e.look <= roster[e.id] || e.look === 5) &&
    Number.isSafeInteger(e.at) &&
    e.at >= Date.UTC(2020, 0, 1) &&
    e.at < Date.UTC(2200, 0, 1) &&
    Number.isInteger(e.zone) &&
    Math.abs(e.zone) <= 840 &&
    (e.side === "left" || e.side === "right") &&
    isSeason(e.season) &&
    typeof e.track === "string" &&
    /^[a-zA-Z0-9]{22}$/.test(e.track) &&
    typeof e.title === "string" &&
    e.title.length <= 512 &&
    !!e.title.trim() &&
    typeof e.artist === "string" &&
    e.artist.length <= 256 &&
    (Object.hasOwn(e, "paint")
      ? validPaint(e.paint) && Object.keys(e).length === 10
      : Object.keys(e).length === 9)
  );
}
export function passportRequest(value: unknown): value is PassportRequest {
  const request = value as PassportRequest;
  return (
    Number.isSafeInteger(request?.since) &&
    request.since >= 0 &&
    (request.edition === undefined || validPassportEdition(request.edition)) &&
    Array.isArray(request.entries) &&
    request.entries.length <= batchSize &&
    request.entries.every(validEncounter) &&
    new Set(request.entries.map(keyOf)).size === request.entries.length &&
    (request.read === undefined ||
      (Array.isArray(request.read) &&
        request.read.length <= batchSize &&
        request.read.every(validSlot) &&
        new Set(request.read).size === request.read.length))
  );
}

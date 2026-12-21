import type { Carriage } from "../carriage";
import { carriageWidth, type Season } from "../daylight";
import type { Encounter } from "../passport-state";
import type { TrainFrame } from "../train-trip";
import { returnDuration } from "../passenger-notice-art";
import { costume } from "./calendar";
import type { Passenger } from "./catalogue";

export type Arrival = {
  id: string;
  paint: number;
  riders: Pick<Encounter, "side" | "look" | "id">[];
  season: Season;
  at: number;
};
export type Visitor = Arrival["riders"][number];
export type Discovery = {
  sides: number;
  progress: number;
  reunion?: Visitor;
  backdrop?: boolean;
};
// A bit mask marks new designs. A previously seen visitor never earns a stamp.
export type Stamp = (arrival: Arrival) => number | Visitor;

// Both windows must be in the frame for a continuous moment. This excludes
// the outgoing carriage during a skip, scrub previews and the idle diorama.
export function passengerWatch(stamp: Stamp) {
  let car: Carriage | undefined;
  let reunion: Visitor | undefined;
  let began = 0,
    last = 0,
    flashed = 0,
    sides = 0,
    recorded = false;
  let left = -1,
    right = -1;
  return (
    id: string,
    frame: TrainFrame,
    width: number,
    active: ReadonlySet<Passenger>,
    season: Season,
    time: number,
    now: number,
    visible: boolean,
    still: boolean,
  ): Discovery | undefined => {
    const current = frame.car;
    const rear = frame.nose - carriageWidth;
    if (!visible || !current || rear + 37 < 0 || rear + 112 > width) {
      if (!recorded) car = undefined;
      sides = 0;
      reunion = undefined;
      return;
    }
    const l = costume(current.left, active),
      r = costume(current.right, active);
    if (current !== car || left !== l || right !== r) {
      car = current;
      left = l;
      right = r;
      began = time;
      recorded = false;
      sides = 0;
      reunion = undefined;
    }
    if (time - last > 450) {
      began = time;
      sides = 0;
      reunion = undefined;
    }
    last = time;
    if (!recorded && time - began >= 850) {
      recorded = true;
      flashed = time;
      const result = stamp({
        id,
        paint: current.paint,
        at: now,
        season,
        riders: [
          { side: "left", id: current.left.id, look: l },
          { side: "right", id: current.right.id, look: r },
        ],
      });
      if (typeof result === "number") sides = result;
      else reunion = result;
    }
    if (reunion && time - flashed < returnDuration)
      return {
        sides: 0,
        progress: still ? 0.46 : (time - flashed) / returnDuration,
        reunion,
      };
    if (sides && !still && time - flashed < 1450)
      return { sides, progress: (time - flashed) / 1450 };
  };
}

import { batch as coast } from "./coast";
import { batch as fables } from "./fables";
import { batch as grove } from "./grove";
import { batch as neighbours } from "./neighbours";
import { batch as night } from "./night";
import { batch as pond } from "./pond";
import { batch as spirits } from "./spirits";
import { batch as wood } from "./wood";
import type { Portrait } from "./types";

export const cast = [
  ...pond,
  ...grove,
  ...neighbours,
  ...wood,
  ...coast,
  ...night,
  ...spirits,
  ...fables,
] as const;
export type Passenger = (typeof cast)[number]["id"];
export const portraits = Object.fromEntries<Portrait>(
  cast.map((p) => [p.id, p]),
) as Record<Passenger, Portrait>;

export type { Look, Rider } from "../boarding";

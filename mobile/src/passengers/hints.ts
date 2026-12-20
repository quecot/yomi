import type { Message } from "../locales/catalog";
import type { Passenger } from "./catalogue";

const halloween = "En la noche de los sustos";
const christmas = "Al sonar los villancicos";

// Keep the clues in calendar order, with the three movable holidays last.
const hints: Record<Passenger, Message> = {
  daruma: "Con el primer sol del año",
  shiba: "Al pasar la cabalgata de Reyes",
  oni: "Al lanzar granos de soja",
  cat: "En el día de los enamorados",
  crane: "Cuando se exponen las muñecas",
  chick: "Cuando florecen los cerezos",
  dragon: "Al regalar un libro en abril",
  panda: "En la semana dorada de Japón",
  whale: "Cuando las carpas vuelan al viento",
  hamster: "Cuando la música toma las calles",
  bear: "Junto a las hogueras de junio",
  axolotl: "Cuando se reúnen dos estrellas",
  frog: "En la verbena de verano",
  otter: "Cuando vuelven los antepasados",
  owl: "Con la vuelta al cole",
  bat: halloween,
  fox: halloween,
  ghost: halloween,
  hedgehog: halloween,
  tengu: halloween,
  squirrel: "Cuando huele a castañas asadas",
  koala: "Cuando el bosque se tiñe de rojo",
  deer: christmas,
  penguin: christmas,
  kappa: christmas,
  seal: christmas,
  sheep: christmas,
  rabbit: "Al repicar las campanas de Pascua",
  octopus: "Cuando Japón celebra el mar",
  tanuki: "Bajo la luna llena de otoño",
};

export function celebrationHint(id: Passenger): Message {
  return hints[id];
}

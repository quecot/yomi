import train from "./train.js";
import city from "./city.js";
import star from "./star.js";
import moon from "./moon.js";
import heart from "./heart.js";
import kiss from "./kiss.js";
import dance from "./dance.js";
import flight from "./flight.js";
import bloom from "./bloom.js";
import autumn from "./autumn.js";
import sunrise from "./sunrise.js";
import lightning from "./lightning.js";
import fire from "./fire.js";
import snow from "./snow.js";
import rain from "./rain.js";
import ocean from "./ocean.js";
import chorus from "./chorus.js";
import encore from "./encore.js";

export const frequent = { ...chorus, ...encore };

export default {
  ...train,
  ...city,
  ...star,
  ...moon,
  ...heart,
  ...kiss,
  ...dance,
  ...flight,
  ...bloom,
  ...autumn,
  ...sunrise,
  ...lightning,
  ...fire,
  ...snow,
  ...rain,
  ...ocean,
};

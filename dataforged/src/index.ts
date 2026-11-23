type Starforged = import("./types/index.js").Starforged;
type Ironsworn = import("./types/index.js").Ironsworn;
type StarforgedLocale = import("./types/index.js").StarforgedLocale;

const starforged = require("./starforged/dataforged.json") as Starforged;
const starforgedPtBr = require("./starforged/dataforged.pt-br.json") as Starforged;
const ironsworn = require("./ironsworn/datasworn.json") as Ironsworn;

const starforgedLocales: Record<StarforgedLocale, Starforged> = {
  "en-US": starforged,
  "pt-BR": starforgedPtBr,
};

function getStarforgedData(locale?: StarforgedLocale | string | null): Starforged {
  if (typeof locale === "string" && /^pt\b/i.test(locale.trim())) {
    return starforgedPtBr;
  }
  return starforged;
}

export = {
  starforged,
  starforgedPtBr,
  ironsworn,
  starforgedLocales,
  getStarforgedData,
};

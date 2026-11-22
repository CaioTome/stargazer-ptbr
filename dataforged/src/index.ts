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

function getStarforgedData(locale: StarforgedLocale): Starforged {
  if (!Object.prototype.hasOwnProperty.call(starforgedLocales, locale)) {
    throw new Error(
      `Invalid Starforged locale: "${String(locale)}". Expected one of: ${Object.keys(starforgedLocales).join(", ")}.`
    );
  }
  return starforgedLocales[locale];
}

export = {
  starforged,
  starforgedPtBr,
  ironsworn,
  starforgedLocales,
  getStarforgedData,
};

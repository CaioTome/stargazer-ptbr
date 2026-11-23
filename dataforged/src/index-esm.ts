import type { Ironsworn, Starforged, StarforgedLocale } from "./types/index.js";
import * as SF from "./starforged/dataforged.json";
import * as SF_PT_BR from "./starforged/dataforged.pt-br.json";
import * as IS from "./ironsworn/datasworn.json";

const starforged: Starforged = SF as Starforged;
const starforgedPtBr: Starforged = SF_PT_BR as Starforged;
const ironsworn: Ironsworn = IS as unknown as Ironsworn;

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

export {
  starforged,
  starforgedPtBr,
  ironsworn,
  starforgedLocales,
  getStarforgedData,
};

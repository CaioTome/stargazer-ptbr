import {
  Starforged,
  Ironsworn,
  StarforgedLocale,
  starforged,
  starforgedPtBr,
  starforgedLocales,
  getStarforgedData,
  ironsworn,
} from 'dataforged';

const enLocale: StarforgedLocale = 'en-US';
const ptLocale: StarforgedLocale = 'pt-BR';

const enFromFn: Starforged = getStarforgedData(enLocale);
const ptFromFn: Starforged = getStarforgedData(ptLocale);
const localesMap: Record<StarforgedLocale, Starforged> = starforgedLocales;

const enDirect: Starforged = starforged;
const ptDirect: Starforged = starforgedPtBr;
const ironswornDirect: Ironsworn = ironsworn;

export const verifiedExports = {
  enFromFn,
  ptFromFn,
  localesMap,
  enDirect,
  ptDirect,
  ironswornDirect,
};

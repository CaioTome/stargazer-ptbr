"use strict";
const starforged = require("./starforged/dataforged.json");
const starforgedPtBr = require("./starforged/dataforged.pt-br.json");
const ironsworn = require("./ironsworn/datasworn.json");
const starforgedLocales = {
    "en-US": starforged,
    "pt-BR": starforgedPtBr,
};
function getStarforgedData(locale) {
    if (!Object.prototype.hasOwnProperty.call(starforgedLocales, locale)) {
        throw new Error(`Invalid Starforged locale: "${String(locale)}". Expected one of: ${Object.keys(starforgedLocales).join(", ")}.`);
    }
    return starforgedLocales[locale];
}
module.exports = {
    starforged,
    starforgedPtBr,
    ironsworn,
    starforgedLocales,
    getStarforgedData,
};

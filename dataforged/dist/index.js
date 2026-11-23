"use strict";
const starforged = require("./starforged/dataforged.json");
const starforgedPtBr = require("./starforged/dataforged.pt-br.json");
const ironsworn = require("./ironsworn/datasworn.json");
const starforgedLocales = {
    "en-US": starforged,
    "pt-BR": starforgedPtBr,
};
function getStarforgedData(locale) {
    if (typeof locale === "string" && /^pt\b/i.test(locale.trim())) {
        return starforgedPtBr;
    }
    return starforged;
}
module.exports = {
    starforged,
    starforgedPtBr,
    ironsworn,
    starforgedLocales,
    getStarforgedData,
};

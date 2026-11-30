import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

// CLI flags
const args = process.argv.slice(2);
let checkTranslation = false;
let scope = "all";
let scopeSeen = false;

for (const arg of args) {
  if (arg === "--check-translation") {
    checkTranslation = true;
  } else if (arg.startsWith("--scope=")) {
    if (scopeSeen) {
      console.error(`Duplicate --scope flag: "${arg}".`);
      process.exit(1);
    }
    scopeSeen = true;
    scope = arg.slice("--scope=".length);
    if (!["all", "core", "oracles"].includes(scope)) {
      console.error(`Invalid --scope=${scope}. Expected all | core | oracles.`);
      process.exit(1);
    }
  } else {
    console.error(
      `Unknown or invalid CLI argument: "${arg}". Expected --check-translation or --scope=all|core|oracles.`
    );
    process.exit(1);
  }
}

const enPath = path.join(rootDir, "src/starforged/dataforged.json");
const ptPath = path.join(rootDir, "src/starforged/dataforged.pt-br.json");
const cjsDistPath = path.join(rootDir, "dist/index.js");
const esmDistPath = path.join(rootDir, "dist/index-esm.mjs");

const enSrc = JSON.parse(fs.readFileSync(enPath, "utf8"));
const ptSrc = JSON.parse(fs.readFileSync(ptPath, "utf8"));

const errors = [];

// 1. Verify built CJS and ESM exports match source datasets and contract
async function verifyDistExports() {
  if (!fs.existsSync(cjsDistPath)) {
    errors.push(`Missing built CJS entrypoint: ${cjsDistPath}`);
    return;
  }
  if (!fs.existsSync(esmDistPath)) {
    errors.push(`Missing built ESM entrypoint: ${esmDistPath}`);
    return;
  }

  const cjsMod = require(cjsDistPath);
  const esmMod = await import(pathToFileURL(esmDistPath).href);

  for (const [label, mod] of [
    ["CJS (dist/index.js)", cjsMod],
    ["ESM (dist/index-esm.mjs)", esmMod],
  ]) {
    const requiredExports = [
      "starforged",
      "starforgedPtBr",
      "ironsworn",
      "starforgedLocales",
      "getStarforgedData",
    ];
    for (const key of requiredExports) {
      if (!(key in mod) || mod[key] === undefined) {
        errors.push(`${label}: missing export "${key}"`);
      }
    }
    if (typeof mod.getStarforgedData !== "function") {
      errors.push(`${label}: getStarforgedData is not a function`);
      continue;
    }
    if (mod.getStarforgedData("en-US") !== mod.starforged) {
      errors.push(`${label}: getStarforgedData('en-US') !== starforged`);
    }
    if (mod.getStarforgedData("pt-BR") !== mod.starforgedPtBr) {
      errors.push(`${label}: getStarforgedData('pt-BR') !== starforgedPtBr`);
    }
    if (mod.starforgedLocales?.["en-US"] !== mod.starforged) {
      errors.push(`${label}: starforgedLocales['en-US'] !== starforged`);
    }
    if (mod.starforgedLocales?.["pt-BR"] !== mod.starforgedPtBr) {
      errors.push(`${label}: starforgedLocales['pt-BR'] !== starforgedPtBr`);
    }
    if (mod.starforged === mod.starforgedPtBr) {
      errors.push(`${label}: starforged and starforgedPtBr must be distinct object references`);
    }
    for (const badLocale of ["fr-FR", "toString", "__proto__", "", undefined, null]) {
      const fallback = mod.getStarforgedData(badLocale);
      if (fallback !== mod.starforged) {
        errors.push(`${label}: getStarforgedData(${JSON.stringify(badLocale)}) did not fall back to starforged`);
      }
    }
    if (JSON.stringify(mod.starforged) !== JSON.stringify(enSrc)) {
      errors.push(`${label}: starforged export differs from src/starforged/dataforged.json`);
    }
    if (JSON.stringify(mod.starforgedPtBr) !== JSON.stringify(ptSrc)) {
      errors.push(`${label}: starforgedPtBr export differs from src/starforged/dataforged.pt-br.json`);
    }
  }
}

// 2. Collect all valid $ids from EN reference
const validIds = new Set();
function collectValidIds(node) {
  if (Array.isArray(node)) {
    for (const item of node) collectValidIds(item);
  } else if (node !== null && typeof node === "object") {
    if (typeof node.$id === "string") {
      validIds.add(node.$id);
    }
    for (const val of Object.values(node)) {
      collectValidIds(val);
    }
  }
}
collectValidIds(enSrc);

// 3. Structural parity rules
const SCALAR_INVARIANT_KEYS = new Set([
  "$id",
  "Asset Type",
  "Category",
  "Member of",
  "Asset",
  "Variant of",
  "Column of",
  "Use content from",
  "Input Type",
  "Clock Type",
  "Method",
  "Roll type",
  "Count as",
  "Dice",
  "Key",
  "Type",
  "Value",
  "Object type",
  "Color",
  "Icon",
  "Date",
]);

const ARRAY_INVARIANT_KEYS = new Set([
  "Conditions",
  "Using",
  "Oracles",
  "Oracle rolls",
  "Moves",
  "Alters",
  "Asset Types",
  "Images",
  "Part of speech",
  "Tags",
  "Values",
  "Aliases",
  "Authors",
]);

function extractMarkdownTargets(str) {
  const targets = [];
  for (const match of str.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    targets.push(match[1]);
  }
  return targets.sort();
}

function extractTemplateTokens(str) {
  const tokens = [];
  for (const match of str.matchAll(/\{\{([^}]+)\}\}/g)) {
    tokens.push(match[1]);
  }
  return tokens.sort();
}

function isInvariantStringField(key, parentKey, inInvariantArray, nodePath) {
  if (inInvariantArray) return true;
  if (SCALAR_INVARIANT_KEYS.has(key)) return true;
  if (key === "Title" && parentKey === "Source") return true;
  // Display.Table.{Result,Roll} columns[].Label are structural column-header metadata
  // (e.g. "Roll", "Result", "Given_Name", "Deep_Space"), not rendered by stargazer.
  if (
    key === "Label" &&
    (parentKey === "Result columns" || parentKey === "Roll columns") &&
    nodePath.includes(".Display.Table.")
  ) {
    return true;
  }
  return false;
}

function isInvariantArrayField(key, parentKey) {
  if (ARRAY_INVARIANT_KEYS.has(key)) return true;
  if (key === "Assets" && parentKey === "Suggestions") return true;
  if (key === "Outcomes") return true; // Alter Momentum.Burn[].Outcomes[]
  return false;
}

let structuralNodesChecked = 0;

function verifyParity(enNode, ptNode, nodePath, key, parentKey, inInvariantArray) {
  structuralNodesChecked += 1;

  if (enNode === null || ptNode === null) {
    if (enNode !== ptNode) {
      errors.push(`Nullability mismatch at ${nodePath}: en=${String(enNode)} pt=${String(ptNode)}`);
    }
    return;
  }

  if (typeof enNode !== typeof ptNode) {
    errors.push(`Type mismatch at ${nodePath}: en=${typeof enNode} pt=${typeof ptNode}`);
    return;
  }

  const enIsArr = Array.isArray(enNode);
  const ptIsArr = Array.isArray(ptNode);
  if (enIsArr !== ptIsArr) {
    errors.push(`Array mismatch at ${nodePath}: en=${enIsArr} pt=${ptIsArr}`);
    return;
  }

  if (enIsArr) {
    if (enNode.length !== ptNode.length) {
      errors.push(`Array length mismatch at ${nodePath}: en=${enNode.length} pt=${ptNode.length}`);
      return;
    }
    const childInvariantArray = inInvariantArray || isInvariantArrayField(key, parentKey);
    for (let i = 0; i < enNode.length; i += 1) {
      verifyParity(enNode[i], ptNode[i], `${nodePath}[${i}]`, key, parentKey, childInvariantArray);
    }
    return;
  }

  if (typeof enNode === "object") {
    const enKeys = Object.keys(enNode).sort();
    const ptKeys = Object.keys(ptNode).sort();
    if (enKeys.length !== ptKeys.length || enKeys.some((k, idx) => k !== ptKeys[idx])) {
      const missingInPt = enKeys.filter((k) => !ptKeys.includes(k));
      const extraInPt = ptKeys.filter((k) => !enKeys.includes(k));
      errors.push(
        `Object keys mismatch at ${nodePath}: missing=[${missingInPt.join(", ")}], extra=[${extraInPt.join(", ")}]`
      );
      return;
    }
    for (const childKey of enKeys) {
      verifyParity(
        enNode[childKey],
        ptNode[childKey],
        `${nodePath}.${childKey}`,
        childKey,
        key,
        false
      );
    }
    return;
  }

  if (typeof enNode === "number" || typeof enNode === "boolean") {
    if (!Object.is(enNode, ptNode)) {
      errors.push(`Primitive value mismatch at ${nodePath}: en=${String(enNode)} pt=${String(ptNode)}`);
    }
    return;
  }

  if (typeof enNode === "string") {
    if (enNode.trim().length > 0 && ptNode.trim().length === 0) {
      errors.push(`Empty translation string at ${nodePath}`);
    }

    if (isInvariantStringField(key, parentKey, inInvariantArray, nodePath)) {
      if (enNode !== ptNode) {
        errors.push(`Invariant field modified at ${nodePath}: en=${JSON.stringify(enNode)} pt=${JSON.stringify(ptNode)}`);
      }
      return;
    }

    // Check Markdown [Label]($id) targets
    const enTargets = extractMarkdownTargets(enNode);
    const ptTargets = extractMarkdownTargets(ptNode);
    if (
      enTargets.length !== ptTargets.length ||
      enTargets.some((t, idx) => t !== ptTargets[idx])
    ) {
      errors.push(
        `Markdown link target mismatch at ${nodePath}: en=${JSON.stringify(enTargets)} pt=${JSON.stringify(ptTargets)}`
      );
    }
    for (const target of ptTargets) {
      if (target.startsWith("Starforged/") && !validIds.has(target)) {
        errors.push(`Invalid Starforged $id link target "${target}" at ${nodePath}`);
      }
    }

    // Check {{...}} Roll template tokens
    const enTokens = extractTemplateTokens(enNode);
    const ptTokens = extractTemplateTokens(ptNode);
    if (
      enTokens.length !== ptTokens.length ||
      enTokens.some((t, idx) => t !== ptTokens[idx])
    ) {
      errors.push(
        `Template token mismatch at ${nodePath}: en=${JSON.stringify(enTokens)} pt=${JSON.stringify(ptTokens)}`
      );
    }
  }
}

// 4. Translation coverage checker (consumed scope only)
const REQUIRED_TEXT_KEYS = new Set([
  "Name",
  "Description",
  "Text",
  "Requirement",
  "Character",
  "Result",
  "Summary",
  "Quest Starter",
]);

function isRequiredTextField(key, parentKey) {
  if (REQUIRED_TEXT_KEYS.has(key)) return true;
  if (key === "Title" && parentKey === "Display") return true;
  return false;
}

function isTranslatableText(str) {
  if (typeof str !== "string") return false;
  const stripped = str
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\[([^\]]*)\]\([^)]+\)/g, "$1");
  return /[A-Za-z]/.test(stripped);
}

const EXEMPT_NAME_ORACLE_IDS = new Set([
  "Starforged/Oracles/Characters/Name/Given_Name",
  "Starforged/Oracles/Characters/Name/Family_Name",
]);

function isExemptNameOracle(oracleId) {
  if (EXEMPT_NAME_ORACLE_IDS.has(oracleId)) return true;
  for (const id of EXEMPT_NAME_ORACLE_IDS) {
    if (oracleId.startsWith(`${id}/`)) return true;
  }
  return false;
}

// Verified exact EN=PT-BR cognates and proper names in dataforged.json.
// Checked ONLY when ptNode === enNode and only for exact ($id, field, value) tuples;
// never blanket-exempts categories or unrelated untranslated strings.
const EXACT_COGNATE_ALLOWLIST = new Map([
  // True EN=PT-BR dictionary cognates in Core / Assets / Oracles
  ["Starforged/Assets/Module/Expanded_Hold/Condition_Meter|Name", new Set(["Cargo"])],
  ["Starforged/Assets/Path/Socialite|Name", new Set(["Socialite"])],
  ["Starforged/Assets/Path/Socialite|Title", new Set(["Socialite"])],
  ["Starforged/Oracles/Characters/Role/15-16|Result", new Set(["Criminal"])],
  ["Starforged/Oracles/Characters/Revealed_Aspect/26|Result", new Set(["Cruel"])],
  ["Starforged/Oracles/Core/Theme/75|Result", new Set(["Rival"])],
  ["Starforged/Oracles/Core/Descriptor/19|Result", new Set(["Colossal"])],
  ["Starforged/Oracles/Core/Descriptor/68|Result", new Set(["Natural"])],
  ["Starforged/Oracles/Core/Focus/14|Result", new Set(["Cargo"])],
  ["Starforged/Oracles/Core/Focus/40|Result", new Set(["Habitat"])],
  ["Starforged/Oracles/Core/Focus/51|Result", new Set(["Material"])],
  ["Starforged/Oracles/Core/Focus/54|Result", new Set(["Mineral"])],
  ["Starforged/Oracles/Core/Focus/64|Result", new Set(["Portal"])],
  ["Starforged/Oracles/Creatures/Environment/6-15|Result", new Set(["Interior"])],
  ["Starforged/Oracles/Creatures/Basic_Form/Interior|Name", new Set(["Interior"])],
  ["Starforged/Oracles/Creatures/Basic_Form/Interior|Title", new Set(["Interior"])],
  ["Starforged/Oracles/Derelicts/Location/41-60|Result", new Set(["Orbital"])],
  ["Starforged/Oracles/Derelicts/Type/Orbital|Name", new Set(["Orbital"])],
  ["Starforged/Oracles/Derelicts/Type/Orbital|Title", new Set(["Orbital"])],
  ["Starforged/Oracles/Planets/Desert/Atmosphere/96-100|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Furnace/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Grave/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Ice/Atmosphere/96-100|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Jovian/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Jungle/Atmosphere/91-100|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Ocean/Atmosphere/91-100|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Rocky/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Shattered/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Tainted/Atmosphere|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Vital|Name", new Set(["Vital"])],
  ["Starforged/Oracles/Planets/Vital/Atmosphere/51-100|Result", new Set(["Ideal"])],
  ["Starforged/Oracles/Planets/Vital/Biomes/81-85|Result", new Set(["Tundra"])],
  ["Starforged/Oracles/Settlements/Location/41-75|Result", new Set(["Orbital"])],
  ["Starforged/Oracles/Settlements/Projects/38-39|Result", new Set(["Festival"])],
  ["Starforged/Oracles/Starships/Type/37-38|Summary", new Set(["Habitat"])],
  ["Starforged/Oracles/Starships/Initial_Contact/1-3|Result", new Set(["Familiar"])],
  ["Starforged/Oracles/Vaults/Location/51-75|Result", new Set(["Orbital"])],
  ["Starforged/Oracles/Vaults/Material|Name", new Set(["Material"])],
  ["Starforged/Oracles/Vaults/Material|Title", new Set(["Material"])],
  ["Starforged/Oracles/Vaults/Interior|Name", new Set(["Interior"])],
  ["Starforged/Oracles/Vaults/Interior|Title", new Set(["Interior"])],
  // Proper nouns / classical & astronomical names in Name / Callsign / Sector_Name tables
  ["Starforged/Oracles/Characters/Name/Callsign/62|Result", new Set(["Omega"])],
  ["Starforged/Oracles/Characters/Name/Callsign/68|Result", new Set(["Pyro"])],
  ["Starforged/Oracles/Settlements/Name/2|Result", new Set(["Altair"])],
  ["Starforged/Oracles/Settlements/Name/3|Result", new Set(["Altura"])],
  ["Starforged/Oracles/Settlements/Name/8|Result", new Set(["Astra"])],
  ["Starforged/Oracles/Settlements/Name/9|Result", new Set(["Aurora"])],
  ["Starforged/Oracles/Settlements/Name/20|Result", new Set(["Enigma"])],
  ["Starforged/Oracles/Settlements/Name/36|Result", new Set(["Hyperion"])],
  ["Starforged/Oracles/Settlements/Name/39|Result", new Set(["Kepler"])],
  ["Starforged/Oracles/Settlements/Name/55|Result", new Set(["Nova"])],
  ["Starforged/Oracles/Settlements/Name/94|Result", new Set(["Vega"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/25-26|Result", new Set(["Delphi"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/59-60|Result", new Set(["Kronos"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/61-62|Result", new Set(["Lacuna"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/63-64|Result", new Set(["Lumen"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/65-66|Result", new Set(["Mobius"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/73-74|Result", new Set(["Sanguis"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/83-84|Result", new Set(["Sindri"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/85-86|Result", new Set(["Solana"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/89-90|Result", new Set(["Sulaco"])],
  ["Starforged/Oracles/Space/Sector_Name/Prefix/93-94|Result", new Set(["Thunor"])],
  ["Starforged/Oracles/Starships/Name/3|Result", new Set(["Artemis"])],
  ["Starforged/Oracles/Starships/Name/5|Result", new Set(["Atlas"])],
  ["Starforged/Oracles/Starships/Name/6|Result", new Set(["Aurora"])],
  ["Starforged/Oracles/Starships/Name/9|Result", new Set(["Beowulf"])],
  ["Starforged/Oracles/Starships/Name/18|Result", new Set(["Eclipse"])],
  ["Starforged/Oracles/Starships/Name/22|Result", new Set(["Excalibur"])],
  ["Starforged/Oracles/Starships/Name/38|Result", new Set(["Inferno"])],
  ["Starforged/Oracles/Starships/Name/39|Result", new Set(["Invictus"])],
  ["Starforged/Oracles/Starships/Name/42|Result", new Set(["Kraken"])],
  ["Starforged/Oracles/Starships/Name/49|Result", new Set(["Manta"])],
  ["Starforged/Oracles/Starships/Name/51|Result", new Set(["Mutara"])],
  ["Starforged/Oracles/Starships/Name/58|Result", new Set(["Orca"])],
  ["Starforged/Oracles/Starships/Name/70|Result", new Set(["Rubicon"])],
  ["Starforged/Oracles/Starships/Name/91|Result", new Set(["Titan"])],
]);

function isAllowlistedCognate(nodeId, key, enValue) {
  const allowedValues = EXACT_COGNATE_ALLOWLIST.get(`${nodeId}|${key}`);
  return allowedValues !== undefined && allowedValues.has(enValue);
}

function collectTranslationStats(
  enNode,
  ptNode,
  nodePath,
  key,
  parentKey,
  activeOracleId,
  activeNodeId,
  sectionStats
) {
  if (enNode === null || typeof enNode !== "object") {
    if (
      typeof enNode === "string" &&
      typeof ptNode === "string" &&
      isRequiredTextField(key, parentKey) &&
      isTranslatableText(enNode)
    ) {
      // Exempt Given_Name / Family_Name Table[].Result proper nouns
      if (
        isExemptNameOracle(activeOracleId) &&
        key === "Result" &&
        nodePath.includes(".Table[")
      ) {
        return;
      }

      sectionStats.total += 1;
      if (ptNode.trim().length > 0 && ptNode !== enNode) {
        sectionStats.nonCognateTranslated += 1;
      } else if (
        ptNode === enNode &&
        isAllowlistedCognate(activeNodeId, key, enNode)
      ) {
        sectionStats.cognateMatches += 1;
        if (sectionStats.cognateSamples.length < 5) {
          sectionStats.cognateSamples.push(`${nodePath}: ${JSON.stringify(enNode.slice(0, 70))}`);
        }
      } else {
        if (sectionStats.untranslatedSamples.length < 5) {
          sectionStats.untranslatedSamples.push(`${nodePath}: ${JSON.stringify(enNode.slice(0, 70))}`);
        }
      }
    }
    return;
  }

  if (Array.isArray(enNode)) {
    for (let i = 0; i < enNode.length; i += 1) {
      collectTranslationStats(
        enNode[i],
        ptNode[i],
        `${nodePath}[${i}]`,
        key,
        parentKey,
        activeOracleId,
        activeNodeId,
        sectionStats
      );
    }
    return;
  }

  const nextNodeId = typeof enNode.$id === "string" ? enNode.$id : activeNodeId;
  const nextOracleId =
    typeof enNode.$id === "string" &&
    enNode.$id.startsWith("Starforged/Oracles/") &&
    !nodePath.includes(".Table[")
      ? enNode.$id
      : activeOracleId;

  for (const childKey of Object.keys(enNode)) {
    if (childKey === "Sample Names") continue;
    collectTranslationStats(
      enNode[childKey],
      ptNode[childKey],
      `${nodePath}.${childKey}`,
      childKey,
      key,
      nextOracleId,
      nextNodeId,
      sectionStats
    );
  }
}

async function main() {
  await verifyDistExports();
  verifyParity(enSrc, ptSrc, "Starforged", "Starforged", "", false);

  console.log(`Structural Parity Check: ${structuralNodesChecked} nodes inspected across Starforged.`);
  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} structural/export error(s):`);
    for (const err of errors.slice(0, 50)) {
      console.error(`  - ${err}`);
    }
    if (errors.length > 50) {
      console.error(`  ... and ${errors.length - 50} more error(s).`);
    }
    process.exit(1);
  }
  console.log("PASS: 0 structural/export parity errors.");

  if (!checkTranslation) {
    process.exit(0);
  }

  // Translation coverage report
  const sections = [];

  if (scope === "all" || scope === "core") {
    for (const topKey of ["Asset Types", "Move Categories", "Setting Truths"]) {
      const stats = {
        name: topKey,
        total: 0,
        nonCognateTranslated: 0,
        cognateMatches: 0,
        translated: 0,
        untranslatedSamples: [],
        cognateSamples: [],
      };
      collectTranslationStats(enSrc[topKey], ptSrc[topKey], topKey, topKey, "Starforged", "", "", stats);
      sections.push(stats);
    }
  }

  if (scope === "all" || scope === "oracles") {
    const enOracles = enSrc["Oracle Categories"];
    const ptOracles = ptSrc["Oracle Categories"];
    for (let i = 0; i < enOracles.length; i += 1) {
      const catId = enOracles[i].$id;
      if (catId === "Starforged/Oracles/Character_Creation") continue;
      const stats = {
        name: `Oracle: ${enOracles[i].Name} (${catId})`,
        total: 0,
        nonCognateTranslated: 0,
        cognateMatches: 0,
        translated: 0,
        untranslatedSamples: [],
        cognateSamples: [],
      };
      collectTranslationStats(
        enOracles[i],
        ptOracles[i],
        `Oracle Categories[${i}]`,
        "Oracle Categories",
        "Starforged",
        catId,
        catId,
        stats
      );
      sections.push(stats);
    }
  }

  const grandNonCognateTranslated = sections.reduce((sum, s) => sum + s.nonCognateTranslated, 0);
  let grandTotal = 0;
  let grandTranslated = 0;

  console.log(`\nTranslation Coverage Report (--scope=${scope}):`);
  console.log("-".repeat(78));
  for (const s of sections) {
    const creditCognates =
      s.nonCognateTranslated > 0 ||
      (s.total > 0 && s.total === s.cognateMatches && grandNonCognateTranslated > 0);
    s.translated = s.nonCognateTranslated + (creditCognates ? s.cognateMatches : 0);
    s.effectiveSamples = creditCognates
      ? s.untranslatedSamples
      : [...s.untranslatedSamples, ...s.cognateSamples].slice(0, 5);
    grandTotal += s.total;
    grandTranslated += s.translated;
    const pct = s.total === 0 ? "100.0%" : `${((s.translated / s.total) * 100).toFixed(1)}%`;
    console.log(`${s.name.padEnd(55)} ${String(s.translated).padStart(5)} / ${String(s.total).padEnd(5)} (${pct})`);
  }
  console.log("-".repeat(78));
  const totalPct = grandTotal === 0 ? "100.0%" : `${((grandTranslated / grandTotal) * 100).toFixed(1)}%`;
  console.log(`${"TOTAL".padEnd(55)} ${String(grandTranslated).padStart(5)} / ${String(grandTotal).padEnd(5)} (${totalPct})`);

  if (grandTranslated < grandTotal) {
    console.log("\nSample untranslated required fields:");
    let shown = 0;
    for (const s of sections) {
      for (const sample of s.effectiveSamples) {
        if (shown >= 15) break;
        console.log(`  - ${sample}`);
        shown += 1;
      }
      if (shown >= 15) break;
    }
    console.error(`\nFAIL: ${grandTotal - grandTranslated} required field(s) remain untranslated.`);
    process.exit(1);
  }

  console.log("\nPASS: 100% translation coverage achieved for scope.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Unexpected error in verify-parity.mjs:", err);
  process.exit(1);
});

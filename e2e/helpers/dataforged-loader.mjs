import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { DATAFORGED_DIR, assertFileExists } from './paths.mjs';

export const EXCLUDED_ORACLE_CATEGORIES = ['Character_Creation'];

export const CONSUMED_ORACLE_CATEGORIES = [
  'Characters',
  'Core',
  'Creatures',
  'Derelicts',
  'Factions',
  'Location_Themes',
  'Misc',
  'Moves',
  'Planets',
  'Settlements',
  'Space',
  'Starships',
  'Vaults',
];

const CONSUMED_TOP_SECTIONS = [
  'Asset Types',
  'Move Categories',
  'Setting Truths',
  'Oracle Categories',
];

const NUMERIC_INVARIANT_KEYS = new Set([
  'Floor',
  'Ceiling',
  'Max',
  'Min',
  'Value',
  'Page',
  'Amount',
  'Filled',
  'Max rolls',
  'Segments',
  'Step',
]);

const BOOLEAN_INVARIANT_KEYS = new Set([
  'Enabled',
  'Optional',
  'Progress Move',
  'Adjustable',
  'Allow duplicates',
  'Ally',
  'Disables asset',
  'Impact',
  'In Control',
  'Initial',
  'Make it worse',
  'Permanent',
  'Player',
  'Repeatable',
  'Shared',
]);

const EXACT_INVARIANT_KEYS = new Set([
  '$id',
  'Asset Type',
  'Category',
  'Member of',
  'Variant of',
  'Column of',
  'Use content from',
  'Asset',
  'Oracle rolls',
  'Multiple rolls',
  'Alters',
  'Suggestions',
  'Conditions',
  'Attributes',
  'Input Type',
  'Roll type',
  'Method',
  'Clock Type',
  'Object type',
  'Key',
  'Dice',
  'Part of speech',
  'Tags',
  'Set',
  'Sets',
  'Images',
  'Date',
  'Authors',
  'Icon',
  'Color',
]);

// Keys that are `$id` references when holding string / string[] / null,
// but hold full translatable objects when holding object[].
const CONDITIONAL_ID_REF_KEYS = new Set([
  'Oracles',
  'Moves',
  'Assets',
  'Asset Types',
]);

const TRANSLATABLE_TEXT_KEYS = new Set([
  'Name',
  'Description',
  'Text',
  'Result',
  'Label',
  'Summary',
  'Quest Starter',
  'Requirement',
  'Character',
  'Effect',
  'Title',
  'Sample Names',
  'Aliases',
]);

const MOJIBAKE_REGEX = /(?:Ã§|Ã£|Ã¡|Ã©|Ã­|Ã³|Ãº|Ãµ|Ãª|Ã¢|Ã‡|Ãƒ|Ã|\uFFFD)/;

/**
 * Loads `dataforged` via CommonJS `require` from `dataforged/dist/index.js`.
 * Clears require cache entry to ensure a fresh load.
 */
export function loadDataforgedCjs() {
  const cjsEntry = assertFileExists(
    path.join(DATAFORGED_DIR, 'dist', 'index.js'),
    'Build dataforged first (yarn build / npm run build in dataforged/)'
  );
  const require = createRequire(import.meta.url);
  delete require.cache[cjsEntry];
  return require(cjsEntry);
}

/**
 * Loads `dataforged` via Node ESM dynamic `import()` from `dataforged/dist/index-esm.mjs`.
 */
export async function loadDataforgedEsm() {
  const esmEntry = assertFileExists(
    path.join(DATAFORGED_DIR, 'dist', 'index-esm.mjs'),
    'Build dataforged first (yarn build / npm run build in dataforged/)'
  );
  const url = `${pathToFileURL(esmEntry).href}?t=${Date.now()}-${Math.random()}`;
  return import(url);
}

/**
 * Reads and parses a UTF-8 JSON file, rejecting UTF-8 BOM.
 * @param {string} filePath
 */
export function loadJson(filePath) {
  assertFileExists(filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  if (raw.charCodeAt(0) === 0xfeff) {
    throw new Error(`Unexpected UTF-8 BOM in JSON file: ${filePath}`);
  }
  return JSON.parse(raw);
}

/**
 * Extracts markdown `[Label](target)` links from a text string.
 * @param {string} text
 * @returns {Array<{ label: string, target: string }>}
 */
export function extractMarkdownLinks(text) {
  if (typeof text !== 'string' || !text.includes('[')) {
    return [];
  }
  const results = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    results.push({ label: match[1], target: match[2] });
  }
  return results;
}

/**
 * Extracts `${{Starforged/...}}` template placeholders from a string.
 * @param {string} text
 * @returns {string[]}
 */
function extractTemplateRefs(text) {
  if (typeof text !== 'string' || !text.includes('${{')) {
    return [];
  }
  const refs = [];
  const regex = /\$\{\{([^}]+)\}\}/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    refs.push(match[1]);
  }
  return refs;
}

/**
 * Recursively collects all `$id` strings in traversal order.
 * @param {unknown} node
 * @returns {string[]}
 */
export function collectIds(node) {
  const ids = [];
  const walk = (curr) => {
    if (Array.isArray(curr)) {
      for (const item of curr) walk(item);
    } else if (curr && typeof curr === 'object') {
      if (typeof curr.$id === 'string') {
        ids.push(curr.$id);
      }
      for (const value of Object.values(curr)) {
        walk(value);
      }
    }
  };
  walk(node);
  return ids;
}

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    if (keysA.length !== keysB.length) return false;
    for (let i = 0; i < keysA.length; i++) {
      if (keysA[i] !== keysB[i]) return false;
      if (!deepEqual(a[keysA[i]], b[keysA[i]])) return false;
    }
    return true;
  }
  return false;
}

function getOracleCategoryShortName(category) {
  if (!category || typeof category.$id !== 'string') return '';
  return category.$id.split('/').pop() || '';
}

function filterConsumedOracleCategories(categories) {
  if (!Array.isArray(categories)) return [];
  return categories.filter((c) => !EXCLUDED_ORACLE_CATEGORIES.includes(getOracleCategoryShortName(c)));
}

/**
 * Validates structural parity, primitive/$id/link invariance, and non-empty PT-BR coverage
 * across the Starforged scope consumed by `stargazer`.
 *
 * @param {Record<string, any>} enData
 * @param {Record<string, any>} ptData
 * @param {{
 *   sections?: string[],
 *   allowPartial?: boolean,
 *   requireAllConsumedOracles?: boolean,
 *   resolveLinkTargets?: boolean,
 *   checkMojibake?: boolean,
 * }} [options]
 * @returns {{ ok: boolean, errors: string[], stats: Record<string, number> }}
 */
export function verifyParityAndCoverage(enData, ptData, options = {}) {
  const errors = [];
  const stats = {
    checkedNodes: 0,
    checkedStrings: 0,
    checkedLinks: 0,
    enIdCount: 0,
    ptIdCount: 0,
    assetTypes: 0,
    assets: 0,
    abilities: 0,
    moveCategories: 0,
    moves: 0,
    settingTruths: 0,
    oracleCategories: 0,
    oracleNodes: 0,
    oracleRows: 0,
  };

  if (!enData || typeof enData !== 'object' || !ptData || typeof ptData !== 'object') {
    return {
      ok: false,
      errors: ['Both enData and ptData must be non-null objects'],
      stats,
    };
  }

  const sections =
    options.sections ||
    (options.allowPartial
      ? CONSUMED_TOP_SECTIONS.filter((s) => s in enData || s in ptData)
      : CONSUMED_TOP_SECTIONS);

  if (sections.length === 0) {
    errors.push('No consumed top-level sections found to validate');
  }

  const allRootPtIds = new Set(collectIds(ptData));
  const enScopeIds = [];
  const ptScopeIds = [];
  const linkTargetsToResolve = [];

  const compareExactInvariant = (enVal, ptVal, pathStr, idCtx) => {
    if (!deepEqual(enVal, ptVal)) {
      errors.push(
        `Invariant mismatch at ${pathStr}${idCtx}: EN=${JSON.stringify(enVal)} vs PT=${JSON.stringify(ptVal)}`
      );
    }
  };

  const checkStringField = (enStr, ptStr, key, pathStr, idCtx, isSourceSubtree) => {
    stats.checkedStrings++;

    if (typeof ptStr !== 'string') {
      errors.push(`Type mismatch at ${pathStr}${idCtx}: expected string, got ${typeof ptStr}`);
      return;
    }

    if (options.checkMojibake !== false && MOJIBAKE_REGEX.test(ptStr)) {
      errors.push(`Mojibake detected at ${pathStr}${idCtx}: ${JSON.stringify(ptStr.slice(0, 80))}`);
    }

    // Check markdown links `[Label](Starforged/...)`
    const enLinks = extractMarkdownLinks(enStr);
    const ptLinks = extractMarkdownLinks(ptStr);
    if (enLinks.length > 0 || ptLinks.length > 0) {
      stats.checkedLinks += Math.max(enLinks.length, ptLinks.length);
      const enTargets = [...enLinks.map((l) => l.target)].sort();
      const ptTargets = [...ptLinks.map((l) => l.target)].sort();
      if (!deepEqual(enTargets, ptTargets)) {
        errors.push(
          `Markdown link target mismatch at ${pathStr}${idCtx}: EN=${JSON.stringify(enTargets)} vs PT=${JSON.stringify(ptTargets)}`
        );
      }
      for (const link of ptLinks) {
        if (link.label.trim().length === 0) {
          errors.push(`Empty markdown link label at ${pathStr}${idCtx} for target ${link.target}`);
        }
        if (link.target.startsWith('Starforged/')) {
          linkTargetsToResolve.push({ target: link.target, pathStr, idCtx });
        }
      }
    }

    // Check `${{Starforged/...}}` template placeholders
    const enTplRefs = [...extractTemplateRefs(enStr)].sort();
    const ptTplRefs = [...extractTemplateRefs(ptStr)].sort();
    if (!deepEqual(enTplRefs, ptTplRefs)) {
      errors.push(
        `Template placeholder mismatch at ${pathStr}${idCtx}: EN=${JSON.stringify(enTplRefs)} vs PT=${JSON.stringify(ptTplRefs)}`
      );
    }

    // Coverage check: non-empty EN text in translatable fields must have non-empty PT-BR text
    if (!isSourceSubtree && TRANSLATABLE_TEXT_KEYS.has(key) && enStr.trim().length > 0) {
      if (ptStr.trim().length === 0) {
        errors.push(`Missing PT-BR translation (empty string) at ${pathStr}${idCtx}`);
      }
    }
  };

  const walk = (enNode, ptNode, jsonPath, currentId, parentKey = '', inSource = false) => {
    stats.checkedNodes++;
    const idCtx = currentId ? ` [$id=${currentId}]` : '';

    if (enNode === null || ptNode === null) {
      if (enNode !== ptNode) {
        errors.push(`Nullability mismatch at ${jsonPath}${idCtx}: EN=${String(enNode)} vs PT=${String(ptNode)}`);
      }
      return;
    }

    if (Array.isArray(enNode) || Array.isArray(ptNode)) {
      if (!Array.isArray(enNode) || !Array.isArray(ptNode)) {
        errors.push(`Array/non-array mismatch at ${jsonPath}${idCtx}`);
        return;
      }
      if (enNode.length !== ptNode.length) {
        errors.push(
          `Array length mismatch at ${jsonPath}${idCtx}: EN=${enNode.length} vs PT=${ptNode.length}`
        );
        return;
      }
      for (let i = 0; i < enNode.length; i++) {
        walk(enNode[i], ptNode[i], `${jsonPath}[${i}]`, currentId, parentKey, inSource);
      }
      return;
    }

    if (typeof enNode !== typeof ptNode) {
      errors.push(
        `Type mismatch at ${jsonPath}${idCtx}: EN=${typeof enNode} vs PT=${typeof ptNode}`
      );
      return;
    }

    if (typeof enNode === 'string') {
      checkStringField(enNode, ptNode, parentKey, jsonPath, idCtx, inSource);
      return;
    }

    if (typeof enNode !== 'object') {
      if (!Object.is(enNode, ptNode)) {
        errors.push(
          `Primitive value mismatch at ${jsonPath}${idCtx}: EN=${String(enNode)} vs PT=${String(ptNode)}`
        );
      }
      return;
    }

    // Both are plain objects
    const nodeId = typeof enNode.$id === 'string' ? enNode.$id : currentId;
    const nodeIdCtx = nodeId ? ` [$id=${nodeId}]` : '';

    if (typeof enNode.$id === 'string') enScopeIds.push(enNode.$id);
    if (typeof ptNode.$id === 'string') ptScopeIds.push(ptNode.$id);

    const enKeys = Object.keys(enNode).sort();
    const ptKeys = Object.keys(ptNode).sort();

    if (!deepEqual(enKeys, ptKeys)) {
      const missingInPt = enKeys.filter((k) => !(k in ptNode));
      const extraInPt = ptKeys.filter((k) => !(k in enNode));
      errors.push(
        `Key mismatch at ${jsonPath}${nodeIdCtx}: missingInPt=${JSON.stringify(missingInPt)} extraInPt=${JSON.stringify(extraInPt)}`
      );
      return;
    }

    for (const key of enKeys) {
      const childPath = `${jsonPath}.${key}`;
      const enVal = enNode[key];
      const ptVal = ptNode[key];

      if (key === 'Source') {
        // Source metadata (Title, Authors, Page, Date) must remain invariant
        compareExactInvariant(enVal, ptVal, childPath, nodeIdCtx);
        continue;
      }

      if (
        NUMERIC_INVARIANT_KEYS.has(key) ||
        BOOLEAN_INVARIANT_KEYS.has(key) ||
        EXACT_INVARIANT_KEYS.has(key)
      ) {
        compareExactInvariant(enVal, ptVal, childPath, nodeIdCtx);
        continue;
      }

      if (
        CONDITIONAL_ID_REF_KEYS.has(key) &&
        (enVal === null ||
          typeof enVal === 'string' ||
          (Array.isArray(enVal) && enVal.every((item) => item === null || typeof item === 'string')))
      ) {
        compareExactInvariant(enVal, ptVal, childPath, nodeIdCtx);
        continue;
      }

      walk(enVal, ptVal, childPath, nodeId, key, inSource || key === 'Source');
    }
  };

  for (const section of sections) {
    if (!(section in enData)) {
      errors.push(`Missing top-level section in enData: "${section}"`);
      continue;
    }
    if (!(section in ptData)) {
      errors.push(`Missing top-level section in ptData: "${section}"`);
      continue;
    }

    if (section === 'Oracle Categories') {
      const enCats = filterConsumedOracleCategories(enData['Oracle Categories']);
      const ptCats = filterConsumedOracleCategories(ptData['Oracle Categories']);

      if (options.requireAllConsumedOracles !== false) {
        const enShortNames = new Set(enCats.map(getOracleCategoryShortName));
        const ptShortNames = new Set(ptCats.map(getOracleCategoryShortName));
        for (const expected of CONSUMED_ORACLE_CATEGORIES) {
          if (!enShortNames.has(expected)) {
            errors.push(`Missing expected consumed oracle category in EN: ${expected}`);
          }
          if (!ptShortNames.has(expected)) {
            errors.push(`Missing expected consumed oracle category in PT-BR: ${expected}`);
          }
        }
      }

      stats.oracleCategories = ptCats.length;
      const countOracleNodes = (cat) => {
        if (Array.isArray(cat.Oracles)) {
          for (const o of cat.Oracles) {
            stats.oracleNodes += 1;
            if (Array.isArray(o.Table)) stats.oracleRows += o.Table.length;
            if (Array.isArray(o.Oracles)) countOracleNodes(o);
          }
        }
        if (Array.isArray(cat.Categories)) {
          for (const sub of cat.Categories) {
            stats.oracleNodes += 1;
            countOracleNodes(sub);
          }
        }
      };
      ptCats.forEach(countOracleNodes);

      walk(enCats, ptCats, 'Oracle Categories(consumed)', null);
      continue;
    }

    if (section === 'Asset Types' && Array.isArray(ptData[section])) {
      stats.assetTypes = ptData[section].length;
      for (const at of ptData[section]) {
        if (Array.isArray(at.Assets)) {
          stats.assets += at.Assets.length;
          for (const a of at.Assets) {
            if (Array.isArray(a.Abilities)) stats.abilities += a.Abilities.length;
          }
        }
      }
    } else if (section === 'Move Categories' && Array.isArray(ptData[section])) {
      stats.moveCategories = ptData[section].length;
      for (const mc of ptData[section]) {
        if (Array.isArray(mc.Moves)) stats.moves += mc.Moves.length;
      }
    } else if (section === 'Setting Truths' && Array.isArray(ptData[section])) {
      stats.settingTruths = ptData[section].length;
    }

    walk(enData[section], ptData[section], section, null);
  }

  stats.enIdCount = enScopeIds.length;
  stats.ptIdCount = ptScopeIds.length;

  if (enScopeIds.length !== ptScopeIds.length) {
    errors.push(`Total $id count mismatch: EN=${enScopeIds.length} vs PT=${ptScopeIds.length}`);
  } else {
    for (let i = 0; i < enScopeIds.length; i++) {
      if (enScopeIds[i] !== ptScopeIds[i]) {
        errors.push(
          `$id sequence mismatch at index ${i}: EN=${enScopeIds[i]} vs PT=${ptScopeIds[i]}`
        );
        break;
      }
    }
  }

  if (options.resolveLinkTargets !== false && !options.allowPartial && allRootPtIds.size > 0) {
    for (const { target, pathStr, idCtx } of linkTargetsToResolve) {
      if (!allRootPtIds.has(target)) {
        errors.push(`Unresolved markdown link target "${target}" at ${pathStr}${idCtx}`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats,
  };
}

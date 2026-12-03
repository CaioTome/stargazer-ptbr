import { EPClass } from 'src/components/models';
import { StarNames } from 'src/data/starNames';
import { getActiveLocale } from 'src/lib/dataforged';
import { generateFactionName } from 'src/lib/generators';
import * as oracle from 'src/lib/oracles';

export type NameKind =
  | 'planet'
  | 'star'
  | 'character'
  | 'callsign'
  | 'settlement'
  | 'starship'
  | 'sector'
  | 'faction';

export interface NameOptions {
  planetClass?: EPClass | string;
}

const VALID_PLANET_CLASSES = new Set<string>(Object.values(EPClass));

const cleanName = (raw: string): string => {
  return raw.replace(/⏵/g, '').replace(/\s+/g, ' ').trim();
};

const resolvePlanetClass = (planetClass?: EPClass | string): string => {
  if (planetClass && VALID_PLANET_CLASSES.has(planetClass)) {
    return planetClass;
  }
  return EPClass.Rocky;
};

export const isCompositeNameKind = (kind: NameKind): boolean => {
  return kind === 'character' || kind === 'sector' || kind === 'faction';
};

export const rollSectorName = (): string => {
  let prefix = cleanName(oracle.roll('Starforged/Oracles/Space/Sector_Name/Prefix'));
  let suffix = cleanName(oracle.roll('Starforged/Oracles/Space/Sector_Name/Suffix'));
  if (prefix === '—' || !prefix) prefix = cleanName(oracle.roll('Starforged/Oracles/Space/Sector_Name/Prefix'));
  if (suffix === '—' || !suffix) suffix = cleanName(oracle.roll('Starforged/Oracles/Space/Sector_Name/Suffix'));
  const isPt = getActiveLocale() === 'pt-BR';
  const combined = isPt ? `${suffix} ${prefix}` : `${prefix} ${suffix}`;
  return combined.replace(/—/g, '').replace(/\s+/g, ' ').trim();
};

export const rollName = (kind: NameKind, opts?: NameOptions): string => {
  switch (kind) {
    case 'planet': {
      const cls = resolvePlanetClass(opts?.planetClass);
      return cleanName(oracle.roll(`Starforged/Oracles/Planets/${cls}/Sample Names`));
    }
    case 'star':
      return oracle.star();
    case 'character': {
      const given = cleanName(oracle.roll('Starforged/Oracles/Characters/Name/Given_Name'));
      const family = cleanName(oracle.roll('Starforged/Oracles/Characters/Name/Family_Name'));
      return `${given} ${family}`.trim();
    }
    case 'callsign':
      return cleanName(oracle.roll('Starforged/Oracles/Characters/Name/Callsign'));
    case 'settlement':
      return cleanName(oracle.roll('Starforged/Oracles/Settlements/Name'));
    case 'starship':
      return cleanName(oracle.roll('Starforged/Oracles/Starships/Name'));
    case 'sector':
      return rollSectorName();
    case 'faction':
      return generateFactionName();
  }
};

export const generateNameBatch = (kind: NameKind, count = 5, opts?: NameOptions): string[] => {
  const set = new Set<string>();
  let attempts = 0;
  while (set.size < count && attempts < count * 6) {
    attempts++;
    const next = rollName(kind, opts);
    if (next) set.add(next);
  }
  return Array.from(set);
};

export const listRecommendedNames = (kind: NameKind, opts?: NameOptions): string[] => {
  switch (kind) {
    case 'planet': {
      const cls = resolvePlanetClass(opts?.planetClass);
      return oracle.values(`Starforged/Oracles/Planets/${cls}/Sample Names`).map(cleanName).filter(Boolean);
    }
    case 'star':
      return [...StarNames];
    case 'callsign':
      return oracle.values('Starforged/Oracles/Characters/Name/Callsign').map(cleanName).filter(Boolean);
    case 'settlement':
      return oracle.values('Starforged/Oracles/Settlements/Name').map(cleanName).filter(Boolean);
    case 'starship':
      return oracle.values('Starforged/Oracles/Starships/Name').map(cleanName).filter(Boolean);
    case 'character':
    case 'sector':
    case 'faction':
      return generateNameBatch(kind, 12, opts);
  }
};

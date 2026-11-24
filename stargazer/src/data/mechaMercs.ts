import {
  ICharacter,
  IMechModule,
  IMechState,
  ISGAsset,
  IStats,
  MechChassisId,
  MechModuleCategory,
  MechPlayStyle,
} from 'src/components/models';

export interface IMechChassisDef {
  id: MechChassisId;
  name: string;
  favoredStat: keyof Omit<IStats, 'heart'>;
  startingModuleId: string;
  startingModuleName: string;
  summary: string;
  abilities: string[];
}

export interface IMechComponentDef {
  id: string;
  name: string;
  bonusLabel: string;
  bonusTarget: 'integrity' | 'edge' | 'iron' | 'shadow' | 'wits' | 'modLoad';
}

export interface IMechTruthOption {
  range: string;
  result: string;
  description: string;
  questStarter?: string;
}

export interface IMechTruthDef {
  id: 'mechBuilds' | 'mechEnvironment' | 'roleOfMercenaries';
  name: string;
  namePt: string;
  options: IMechTruthOption[];
}

export const MECH_CHASSIS: Record<MechChassisId, IMechChassisDef> = {
  zephyr: {
    id: 'zephyr',
    name: 'Zephyr',
    favoredStat: 'edge',
    startingModuleId: 'flight-system',
    startingModuleName: 'Flight System',
    summary: 'Built for speed, flight, hit-and-run attacks, and strategic positioning.',
    abilities: [
      'When you Face Danger or React Under Fire to navigate hazardous skies, avoid obstacles, or evade an attack, add +1 and take +1 momentum on a hit.',
      'When you Enter the Fray by speeding towards a strategic position, you may reroll any dice. On a strong hit, add +1 to your next move.',
      'When you fire your afterburner to Secure an Advantage or Gain Ground to perform a risky maneuver, you may add +integrity/2 (rounded up) and take +2 momentum on a strong hit. If you do, count a weak hit as a miss.',
    ],
  },
  gladiator: {
    id: 'gladiator',
    name: 'Gladiator',
    favoredStat: 'iron',
    startingModuleId: 'heavy-armor',
    startingModuleName: 'Heavy Armor',
    summary: 'Designed for raw power, heavy armor, and relentless endurance.',
    abilities: [
      'When you Face Danger or React Under Fire by taking a hit, crashing through an obstacle, or resisting forcefully, you may (after rolling) replace your action die with the Gladiator’s integrity; if you do, Lose Momentum (-1).',
      'When you Strike or Clash with brutal power by overcharging weapons or melee servos, you may add +integrity/2 (rounded up). If you do, count a weak hit as a miss.',
      'When you Secure an Advantage or Gain Ground using the Gladiator’s staggering strength or resistance, add +1 and take +1 momentum on a hit.',
    ],
  },
  predator: {
    id: 'predator',
    name: 'Predator',
    favoredStat: 'shadow',
    startingModuleId: 'silent-running',
    startingModuleName: 'Silent Running',
    summary: 'Cloaked hunter built for stealth, ambushes, and surgical strikes.',
    abilities: [
      'While cloaked and making a move against a foe or threat to avoid detection, you may preset your action die to the Predator’s integrity (+1 if utilizing cover, max 6).',
      'When you Enter the Fray while cloaked, add +1 and mark progress on a strong hit.',
      'When you Strike while cloaked, you may roll +shadow and choose before rolling: Strike true (reroll any dice) or Strike hard (mark progress on a hit). On a miss, your cloak drops until recalibrated.',
    ],
  },
  medusa: {
    id: 'medusa',
    name: 'Medusa',
    favoredStat: 'wits',
    startingModuleId: 'adaptive-subroutines',
    startingModuleName: 'Adaptive Subroutines',
    summary: 'Electronic warfare rig built for sensor dominance and system hacking.',
    abilities: [
      'When you make a move to hack or disrupt a specific foe, threat, or secure system, add +1 and take +1 momentum on a hit.',
      'When you Secure an Advantage or Gather Information by scanning surroundings or analyzing an object, choose Manual scan (+1) or Automated scan (set action die to Medusa’s integrity), and take +1 momentum on a hit.',
      'When you Enter the Fray against an ambush or Face Danger to detect a hidden threat, you may roll +integrity, reroll any dice, and take +1 momentum on a hit.',
    ],
  },
};

export const MECH_COMPONENTS: IMechComponentDef[] = [
  { id: 'high-density-frame', name: 'High-Density Frame', bonusLabel: '+1 Integrity', bonusTarget: 'integrity' },
  { id: 'blackstar-iron-frame', name: 'Blackstar Iron Frame', bonusLabel: '+1 Integrity', bonusTarget: 'integrity' },
  { id: 'ai-target-assist', name: 'AI-Target Assist', bonusLabel: '+1 Edge', bonusTarget: 'edge' },
  { id: 'frictionless-drive', name: 'Frictionless Drive', bonusLabel: '+1 Edge', bonusTarget: 'edge' },
  { id: 'redundant-servos', name: 'Redundant Servos', bonusLabel: '+1 Iron', bonusTarget: 'iron' },
  { id: 'reinforced-supports', name: 'Reinforced Supports', bonusLabel: '+1 Iron', bonusTarget: 'iron' },
  { id: 'sensor-scrambler', name: 'Sensor Scrambler', bonusLabel: '+1 Shadow', bonusTarget: 'shadow' },
  { id: 'chameleon-nano-plating', name: 'Chameleon Nano-Plating', bonusLabel: '+1 Shadow', bonusTarget: 'shadow' },
  { id: 'cryptographer-database', name: 'Cryptographer Database', bonusLabel: '+1 Wits', bonusTarget: 'wits' },
  { id: 'processing-booster', name: 'Processing Booster', bonusLabel: '+1 Wits', bonusTarget: 'wits' },
  { id: 'side-mounts', name: 'Side Mounts', bonusLabel: '+1 Module Load', bonusTarget: 'modLoad' },
  { id: 'rear-mounts', name: 'Rear Mounts', bonusLabel: '+1 Module Load', bonusTarget: 'modLoad' },
];

export const PLAY_STYLE_LIMITS: Record<MechPlayStyle, number> = {
  gritty: 4,
  adventurous: 6,
  heroic: 8,
};

export const MECH_MODULES_CATALOG: Array<Omit<IMechModule, 'installed' | 'broken'>> = [
  // Weapons (9)
  {
    id: 'concussive-missiles',
    name: 'Concussive Missiles',
    category: 'weapon',
    description:
      '5 ammo. Launch a concussive missile (-1 ammo): on a hit, take +1 momentum and +1 on your next non-progress move.',
    charges: { label: 'Ammo', value: 5, max: 5 },
  },
  {
    id: 'energy-whip',
    name: 'Energy Whip',
    category: 'weapon',
    description:
      'Charge +iron (max 3 energy; miss: +2 energy, -1 integrity). Spend -1 energy on an attack or obstacle move to add +2.',
    charges: { label: 'Energy', value: 0, max: 3 },
  },
  {
    id: 'gatling-gun',
    name: 'Gatling Gun',
    category: 'weapon',
    description:
      'Secure an Advantage with suppression fire: on a hit, +1 next move or +1 momentum. Strike with hail of bullets: mark +1 progress on hit, Lose Momentum (-1).',
  },
  {
    id: 'gravity-shift-mace',
    name: 'Gravity-Shift Mace',
    category: 'weapon',
    description:
      'Choose 2g, 3g, or 4g before rolling an attack: if either challenge die <= g, upgrade Strong Hit to match / Weak Hit to Strong Hit. If both > g and action die <= g, Weak Hit counts as Miss.',
  },
  {
    id: 'kinetic-hammer',
    name: 'Kinetic Hammer',
    category: 'weapon',
    description:
      'On a Strike or Clash hit, mark charged (1). Release charge before Strike (Miss → Weak Hit) or Clash (Weak Hit → Strong Hit).',
    charges: { label: 'Charge', value: 0, max: 1 },
  },
  {
    id: 'nanocarbon-blade',
    name: 'Nanocarbon Blade',
    category: 'weapon',
    description: 'When you Strike or Clash in close quarters, add +1. On a strong hit with a match, mark progress.',
  },
  {
    id: 'omega-cannon',
    name: 'Omega Cannon',
    category: 'weapon',
    description:
      'Charge Omega die (1–6, <= integrity). On Strike, add +omega die and mark +ceil(charge/2) progress on a hit, then reset.',
    charges: { label: 'Omega Die', value: 0, max: 6 },
  },
  {
    id: 'smart-missiles',
    name: 'Smart Missiles',
    category: 'weapon',
    description: '5 ammo. Launch a smart missile (-1 ammo) to make a combat or action move using +wits.',
    charges: { label: 'Ammo', value: 5, max: 5 },
  },
  {
    id: 'sniper-rail-gun',
    name: 'Sniper Rail Gun',
    category: 'weapon',
    description:
      'Line up a distant Strike: choose Body shot (+1 and +1 momentum on hit) or Head shot (mark progress on hit). Remain hidden on a hit.',
  },

  // Armor (5)
  {
    id: 'deployable-cover',
    name: 'Deployable Cover',
    category: 'armor',
    description:
      'Aid Your Ally, Face Danger, or React Under Fire with cover: add +1 and take +1 momentum. Action die 1 breaks this module.',
  },
  {
    id: 'energy-shields',
    name: 'Energy Shields',
    category: 'armor',
    description:
      'Raise shields (+integrity or +wits): Strong 4, Weak 3, Miss 2 (-1 momentum). While raised, Withstand Damage ignores damage up to shields and suffers -1 shield.',
    charges: { label: 'Shields', value: 0, max: 4 },
  },
  {
    id: 'heavy-armor',
    name: 'Heavy Armor',
    category: 'armor',
    description: 'When you Withstand Damage, you may reroll one challenge die.',
  },
  {
    id: 'inertial-dampeners',
    name: 'Inertial Dampeners',
    category: 'armor',
    description: 'When you Withstand Damage, add +1. On a strong hit, take +1 momentum.',
  },
  {
    id: 'reactive-shields',
    name: 'Reactive Shields',
    category: 'armor',
    description: 'When you Withstand Damage in close combat and score a strong hit, mark progress.',
  },

  // Sensors (5)
  {
    id: 'adaptive-subroutines',
    name: 'Adaptive Subroutines',
    category: 'sensor',
    description:
      'On a miss when hacking/disrupting a target, set Invasion Die to 1 (increments on misses, adds to hack rolls vs target, resets on hit).',
    charges: { label: 'Invasion', value: 0, max: 6 },
  },
  {
    id: 'countermeasures',
    name: 'Countermeasures',
    category: 'sensor',
    description:
      '3 chaff. When targeted by a sensor lock and you React Under Fire, spend -1 chaff to treat a weak hit as a strong hit.',
    charges: { label: 'Chaff', value: 3, max: 3 },
  },
  {
    id: 'puppet-protocol',
    name: 'Puppet Protocol',
    category: 'sensor',
    description:
      'Secure an Advantage or Gain Ground by controlling another mech: add +1. On a strong hit, Strike +wits once using the enemy mech.',
  },
  {
    id: 'sensor-lock',
    name: 'Sensor Lock',
    category: 'sensor',
    description:
      'Secure an Advantage to lock sensors on a target: add +1 against them until lost (action die 1 on strong hit, 1–3 on weak hit).',
  },
  {
    id: 'silent-running',
    name: 'Silent Running',
    category: 'sensor',
    description: 'When you make a move against a specific foe or threat to avoid detection, add +1 and take +1 momentum on a hit.',
  },

  // Utility (9)
  {
    id: 'arachnos-arms',
    name: 'Arachnos Arms',
    category: 'utility',
    description:
      'Secure an Advantage or Gain Ground to disarm, trip, shove, grapple, or strip a module: add +1 and take +1 momentum on a hit.',
  },
  {
    id: 'drones',
    name: 'Drones',
    category: 'utility',
    description: 'Swarm of drones functioning as Combat Bot (first ability, 3 integrity).',
    charges: { label: 'Integrity', value: 3, max: 3 },
  },
  {
    id: 'emergency-repair-nanites',
    name: 'Emergency Repair Nanites',
    category: 'utility',
    description:
      'Once per fight, Repair (+1, treated as "In the field" instead of "Under fire"); on a hit, add "Take +2 momentum: 1 point".',
    charges: { label: 'Uses', value: 1, max: 1 },
  },
  {
    id: 'eva-module',
    name: 'EVA Module',
    category: 'utility',
    description: 'Maneuvering thrusters and pressure seals for space (zero-g) and underwater operations.',
  },
  {
    id: 'flight-system',
    name: 'Flight System',
    category: 'utility',
    description:
      'Hover, atmospheric flight, sub-light space flight, and thrust-assisted leaps. Burn fuel to reroll any dice on a critical obstacle (Sacrifice Resources -1).',
  },
  {
    id: 'gel-charges',
    name: 'Gel Charges',
    category: 'utility',
    description:
      '3 gel packs. Attack/sabotage structure (-1 gel, +edge or +wits): roll action die twice and keep higher; compare action die alone vs challenge dice.',
    charges: { label: 'Gel', value: 3, max: 3 },
  },
  {
    id: 'grapple-gun',
    name: 'Grapple Gun',
    category: 'utility',
    description:
      'Secure an Advantage to anchor tether; while attached, add +1 and take +1 momentum on hits leveraging the tether.',
  },
  {
    id: 'radioactive-core',
    name: 'Radioactive Core',
    category: 'utility',
    description:
      'When you Strike or Clash in close quarters at <= 2 integrity, vent radiation: mark +1 progress on hit, suffer -1 health on miss.',
  },
  {
    id: 'ram-jets',
    name: 'Ram Jets',
    category: 'utility',
    description:
      'Strike or Gain Ground by ramming at jet speed using +integrity (+1 momentum on hit). If lowest challenge die > integrity, suffer -1 integrity.',
  },
];

export const computeMechLimits = (
  mech: IMechState
): { stats: IStats; maxIntegrity: number; maxModuleLoad: number; componentLimit: number } => {
  const chassis = MECH_CHASSIS[mech.chassis];
  const counts = { integrity: 0, edge: 0, iron: 0, shadow: 0, wits: 0, modLoad: 0 };

  mech.components.forEach((cid) => {
    const def = MECH_COMPONENTS.find((c) => c.id === cid);
    if (def) counts[def.bonusTarget]++;
  });

  const stats: IStats = {
    edge: (chassis.favoredStat === 'edge' ? 2 : 1) + counts.edge,
    heart: 0, // Always uses pilot's Heart
    iron: (chassis.favoredStat === 'iron' ? 2 : 1) + counts.iron,
    shadow: (chassis.favoredStat === 'shadow' ? 2 : 1) + counts.shadow,
    wits: (chassis.favoredStat === 'wits' ? 2 : 1) + counts.wits,
  };

  const maxIntegrity =
    mech.statMode === 'mech' ? 4 + counts.integrity : mech.chassis === 'gladiator' ? 6 : 5;
  const maxModuleLoad = 4 + counts.modLoad;
  const componentLimit = PLAY_STYLE_LIMITS[mech.playStyle];

  return { stats, maxIntegrity, maxModuleLoad, componentLimit };
};

export const resolveEffectiveRollStats = (character: ICharacter): IStats => {
  const mech = character.mech;
  if (!mech || !mech.useMechInRoller || mech.statMode !== 'mech') {
    return character.stats;
  }
  const { stats } = computeMechLimits(mech);
  return {
    edge: stats.edge,
    heart: character.stats.heart,
    iron: stats.iron,
    shadow: stats.shadow,
    wits: mech.useLowerWits ? Math.min(character.stats.wits, stats.wits) : stats.wits,
  };
};

export const MECH_TRUTHS: IMechTruthDef[] = [
  {
    id: 'mechBuilds',
    name: 'Mech Builds',
    namePt: 'Construção de Mechas',
    options: [
      {
        range: '1-33',
        result: 'Our mechs are as varied as our people. No two parts are the same.',
        description:
          'Building a mech is a labor of love because of how unique each one is, making repairs difficult. Every piece is custom built by a skilled engineer.',
        questStarter:
          'A fellow mercenary discovered a new way to power a mech and will share it if you help with their latest contract.',
      },
      {
        range: '34-66',
        result: 'A few companies make plug-and-play parts, but they fall in a gray area of the law.',
        description:
          'Standardization helps pilots, yet heavy regulations mean finding parts through back channels is often the only way to build or repair.',
        questStarter:
          'An illegal arms dealer carries mech parts and demands a loyalty job that tests one of your core principles.',
      },
      {
        range: '67-100',
        result: 'Mechs roll off assembly lines or are 3D printed, tracked by corporations.',
        description:
          'Components are readily available, but pilots chafe against invasive corporate tracking on every part.',
        questStarter:
          'Iron Sides, Inc. is taking you to court over misrepresenting their brand after a recent failure.',
      },
    ],
  },
  {
    id: 'mechEnvironment',
    name: 'Mech Environment',
    namePt: 'Ambiente dos Mechas',
    options: [
      {
        range: '1-33',
        result: 'Born in space protecting ships from raiders (zero-g work).',
        description: 'Starting Module: Give all mechs the EVA module for free at build time.',
      },
      {
        range: '34-66',
        result: 'Built to fly in the atmosphere for rapid response times.',
        description:
          'Starting Module: Give all mechs the Flight System module for free at build time, and the Zephyr the EVA module.',
      },
      {
        range: '67-100',
        result: 'Main source of protection on planetary surfaces.',
        description:
          'Starting Module: Give all mechs the Heavy Armor module for free at build time, and the Gladiator the Inertial Dampeners module.',
      },
    ],
  },
  {
    id: 'roleOfMercenaries',
    name: 'Role of Mercenaries',
    namePt: 'Papel dos Mercenários',
    options: [
      {
        range: '1-33',
        result: 'Loners out to get paid, equal parts feared and respected outside the law.',
        description: 'Suggested Asset: Bounty Hunter, Mercenary, or Wealth Management.',
      },
      {
        range: '34-66',
        result: 'Independent mercenary companies contracted by governments.',
        description: 'Suggested Asset: Bannersworn or Leader.',
      },
      {
        range: '67-100',
        result: 'Nominally under the jurisdiction of powerful factions; licenses required.',
        description: 'Suggested Asset: Fugitive or a faction-issued Companion Bot.',
      },
    ],
  },
];

export const MECH_QUICKSTART_TRUTHS = [
  {
    title: 'Mechs in the Forge',
    text: 'Born from necessity: modified worker shuttles and EVA suits merged to defend Ironhomes against space raiders.',
  },
  {
    title: 'Planetary Mechs',
    text: 'On planets, EVA thrusters gave way to heavy weapons, armor, sensors, and hacking rigs as settlements fought over land and resources.',
  },
  {
    title: 'Our Corporate Overlords',
    text: 'Megacorporations standardized and monopolized mech production, keeping top-tier hardware for private armies and forcing settlements to hire mercenaries.',
  },
  {
    title: 'Mercenaries to the Rescue?',
    text: 'Mecha mercs became symbols of rebellion against corporate rule—ready to burn the system down, as long as the contract pays.',
  },
];

export const getMechaAssets = (): ISGAsset[] => {
  const coreAssets: ISGAsset[] = [
    {
      dfId: 'Starsmith/Mecha_Mercs/Assets/Module/Mech_Printer',
      assetTypeId: 'Starforged/Assets/Module',
      title: 'Mech Printer',
      type: 'Module',
      items: [
        {
          text: 'Your starship is equipped to print mechs. Spend wealth or experience to print a new mech chassis directly onboard.',
          marked: true,
        },
        {
          text: 'You may quickly fabricate and install mech modules without weeks of manual engineering.',
          marked: false,
        },
        {
          text: 'Forge a bond with your primary mech; add +1 when calibrating or repairing it.',
          marked: false,
        },
      ],
    },
    {
      dfId: 'Starsmith/Mecha_Mercs/Assets/Path/Wealth_Management',
      assetTypeId: 'Starforged/Assets/Path',
      title: 'Wealth Management',
      type: 'Path',
      items: [
        {
          text: 'Earn and leverage wealth (max 6). Spend wealth to bribe, clear Indebted, fund investments, or upgrade your mech.',
          marked: true,
        },
        {
          text: 'Exchange supply and wealth at a loss when resupplying or liquidating assets.',
          marked: false,
        },
        {
          text: 'Search for valuable salvage or profitable contracts instead of standard supplies.',
          marked: false,
        },
      ],
    },
  ];

  const chassisAssets: ISGAsset[] = Object.values(MECH_CHASSIS).map((c) => ({
    dfId: `Starsmith/Mecha_Mercs/Assets/Command_Vehicle/${c.name}`,
    assetTypeId: 'Starforged/Assets/Command_Vehicle',
    title: `${c.name} (Mech)`,
    type: 'Command Vehicle',
    subtitle: `Favored Stat: ${c.favoredStat.toUpperCase()} · Starting Module: ${c.startingModuleName}`,
    input: { label: 'Callsign', text: '' },
    track: { value: c.id === 'gladiator' ? 6 : 5, max: c.id === 'gladiator' ? 6 : 5, min: 0 },
    battered: false,
    items: c.abilities.map((text, idx) => ({ text, marked: idx === 0 })),
  }));

  const moduleAssets: ISGAsset[] = MECH_MODULES_CATALOG.map((m) => ({
    dfId: `Starsmith/Mecha_Mercs/Assets/Module/${m.id}`,
    assetTypeId: 'Starforged/Assets/Module',
    title: `${m.name} (${m.category})`,
    type: 'Module',
    subtitle: `Mech Module · ${m.category}`,
    track: m.charges ? { value: m.charges.value, max: m.charges.max, min: 0 } : undefined,
    items: [{ text: m.description, marked: true }],
  }));

  return [...coreAssets, ...chassisAssets, ...moduleAssets];
};

export const categoryLabelKey = (cat: MechModuleCategory): string => `mech.categories.${cat}`;


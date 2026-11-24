import { AppLocale } from 'src/components/models';

export interface IReferenceItem {
  title: string;
  summary: string;
  details?: string;
}

export interface IReferenceSection {
  id: string;
  title: string;
  icon: string;
  items: IReferenceItem[];
}

const REFERENCE_EN: IReferenceSection[] = [
  {
    id: 'stats',
    title: 'Attributes (Stats)',
    icon: 'mdi-account-details',
    items: [
      {
        title: 'Edge',
        summary: 'Quickness, agility, and prowess when acting at speed or from a distance.',
        details: 'Used for dodging hazards, piloting under pressure, ranged attacks, and swift maneuvers.',
      },
      {
        title: 'Heart',
        summary: 'Courage, willpower, empathy, and sociability.',
        details: 'Used for inspiring allies, forging bonds, resisting fear, and standing resolute.',
      },
      {
        title: 'Iron',
        summary: 'Physical strength, endurance, aggressiveness, and mastery of close combat.',
        details: 'Used for melee strikes, forcing barriers, enduring physical harm, and intimidation.',
      },
      {
        title: 'Shadow',
        summary: 'Stealth, deception, cunning, and trickery.',
        details: 'Used for sneaking, disguises, sleight of hand, ambushes, and misleading others.',
      },
      {
        title: 'Wits',
        summary: 'Expertise, knowledge, perception, and technical skill.',
        details: 'Used for investigating clues, repairing systems, navigating space, and gathering information.',
      },
    ],
  },
  {
    id: 'impacts',
    title: 'Conditions & Impacts',
    icon: 'mdi-alert-circle-outline',
    items: [
      {
        title: 'Momentum Penalty (General Rule)',
        summary: 'Each marked impact reduces Max Momentum by 1 (10 - impacts).',
        details: '1 marked impact lowers Momentum Reset to +1. 2 or more marked impacts lower Momentum Reset to 0.',
      },
      {
        title: 'Wounded (Misfortune)',
        summary: 'You have suffered serious physical injury or trauma.',
        details: 'Suffered via Endure Harm. Cleared with the Heal move or medical recovery.',
      },
      {
        title: 'Shaken (Misfortune)',
        summary: 'You are rattled, panicked, or emotionally overwhelmed.',
        details: 'Suffered via Endure Stress. Cleared with the Hearten move or comforting rest.',
      },
      {
        title: 'Unprepared (Misfortune)',
        summary: 'You lack critical gear, rations, fuel, or power.',
        details: 'Suffered via Sacrifice Resources at 0 Supply. Cleared with the Resupply move.',
      },
      {
        title: 'Permanently Harmed (Lasting Effect)',
        summary: 'A lasting physical disability, scar, or chronic impairment.',
        details: 'Suffered when facing death/0 Health. Cannot be cleared through normal healing.',
      },
      {
        title: 'Traumatized (Lasting Effect)',
        summary: 'A deep psychological scar or lingering mental fracture.',
        details: 'Suffered when facing desolation/0 Spirit. Cannot be cleared through normal recovery.',
      },
      {
        title: 'Doomed (Burden)',
        summary: 'A grim fate, curse, or looming threat hangs over your life.',
        details: 'Cleared only by resolving or overcoming the narrative doom.',
      },
      {
        title: 'Tormented (Burden)',
        summary: 'You are haunted by guilt, nightmares, or an obsessive memory.',
        details: 'Cleared only by confronting or finding peace with the source of torment.',
      },
      {
        title: 'Indebted (Burden)',
        summary: 'You owe a heavy, dangerous debt or sworn obligation to someone powerful.',
        details: 'Cleared only by repaying or breaking free of the obligation in the fiction.',
      },
      {
        title: 'Battered (Vehicle Impact)',
        summary: 'Your starship or command vehicle has suffered structural damage.',
        details: 'Suffered via Withstand Damage at 0 Integrity. Cleared through Repair.',
      },
      {
        title: 'Cursed (Vehicle Impact)',
        summary: 'Your vehicle is plagued by an uncanny flaw, ghost, or grim reputation.',
        details: 'Lasting narrative mark on your vehicle until resolved in the fiction.',
      },
    ],
  },
  {
    id: 'combat',
    title: 'Combat States',
    icon: 'mdi-sword-cross',
    items: [
      {
        title: 'In Control',
        summary: 'You hold the initiative and dictate the pace of the fight.',
        details:
          'Available proactive moves: Strike (attack), Gain Ground (maneuver/advantage), Take Decisive Action (progress roll to end the fight).',
      },
      {
        title: 'In a Bad Spot',
        summary: 'You are on the defensive, pinned, or reacting to an imminent threat.',
        details:
          'Available reactive moves: Clash (counterattack), React Under Fire (evade/endure), Endure Harm / Endure Stress.',
      },
    ],
  },
  {
    id: 'ranks',
    title: 'Challenge Ranks',
    icon: 'mdi-chart-timeline-variant',
    items: [
      {
        title: 'Troublesome',
        summary: 'A minor obstacle, local skirmish, or short-term task.',
        details: 'Progress: 3 boxes (12 ticks) per mark. Harm/Stress inflicted: 1.',
      },
      {
        title: 'Dangerous',
        summary: 'A notable threat, capable foe, or multi-step objective.',
        details: 'Progress: 2 boxes (8 ticks) per mark. Harm/Stress inflicted: 2.',
      },
      {
        title: 'Formidable',
        summary: 'A serious undertaking, elite enemy, or major personal vow.',
        details: 'Progress: 1 box (4 ticks) per mark. Harm/Stress inflicted: 3.',
      },
      {
        title: 'Extreme',
        summary: 'A daunting, sector-scale crisis or overwhelming adversary.',
        details: 'Progress: 2 ticks (1/2 box) per mark. Harm/Stress inflicted: 4.',
      },
      {
        title: 'Epic',
        summary: 'A legendary, life-defining quest or catastrophic cosmic threat.',
        details: 'Progress: 1 tick (1/4 box) per mark. Harm/Stress inflicted: 5.',
      },
    ],
  },
  {
    id: 'rules',
    title: 'Key Rules',
    icon: 'mdi-book-open-variant',
    items: [
      {
        title: 'Burn Momentum',
        summary: 'Cancel any Challenge Die strictly lower than your current Momentum.',
        details:
          'If your Momentum beats one challenge die, upgrade a Miss to a Weak Hit or a Weak Hit to a Strong Hit. If it beats both, it becomes a Strong Hit. Then reset Momentum to your Reset value.',
      },
      {
        title: 'Match (Doubles on Challenge Dice)',
        summary: 'When both d10 Challenge Dice show the exact same number.',
        details:
          'Strong Hit + Match: an unexpected twist or major opportunity. Miss + Match: a dramatic complication or sudden peril.',
      },
      {
        title: 'Action Roll Formula',
        summary: 'Action Score = d6 + Stat + Adds (capped at 10) vs two d10 Challenge Dice.',
        details: 'Strong Hit: beats both d10s. Weak Hit: beats one d10. Miss: beats neither.',
      },
    ],
  },
];

const REFERENCE_PT: IReferenceSection[] = [
  {
    id: 'stats',
    title: 'Atributos',
    icon: 'mdi-account-details',
    items: [
      {
        title: 'Gume (Edge)',
        summary: 'Rapidez, agilidade e destreza ao agir em alta velocidade ou à distância.',
        details: 'Usado para esquivar de perigos, pilotar sob pressão, ataques à distância e manobras rápidas.',
      },
      {
        title: 'Coração (Heart)',
        summary: 'Coragem, força de vontade, empatia e sociabilidade.',
        details: 'Usado para inspirar aliados, forjar vínculos, resistir ao medo e manter a firmeza.',
      },
      {
        title: 'Ferro (Iron)',
        summary: 'Força física, resistência, agressividade e domínio do combate corpo a corpo.',
        details: 'Usado para ataques corpo a corpo, forçar barreiras, suportar dano físico e intimidar.',
      },
      {
        title: 'Sombra (Shadow)',
        summary: 'Furtividade, enganação, astúcia e truques.',
        details: 'Usado para se esgueirar, disfarces, prestidigitação, emboscadas e blefes.',
      },
      {
        title: 'Centelha (Wits)',
        summary: 'Conhecimento, percepção, perícia técnica e raciocínio.',
        details: 'Usado para investigar pistas, reparar sistemas, navegar pelo espaço e coletar informações.',
      },
    ],
  },
  {
    id: 'impacts',
    title: 'Condições e Impactos',
    icon: 'mdi-alert-circle-outline',
    items: [
      {
        title: 'Penalidade no Ímpeto (Regra Geral)',
        summary: 'Cada impacto marcado reduz o Ímpeto Máximo em 1 (10 - impactos).',
        details: '1 impacto marcado reduz o Reinício de Ímpeto para +1. 2 ou mais impactos reduzem o Reinício para 0.',
      },
      {
        title: 'Ferido (Infortúnio)',
        summary: 'Você sofreu um ferimento físico grave que limita seus movimentos e resistência.',
        details: 'Recebido ao Suportar Dano. Removido com o movimento Curar ou cuidados médicos.',
      },
      {
        title: 'Abalado (Infortúnio)',
        summary: 'Você está emocionalmente abalado, em pânico ou mentalmente exausto.',
        details: 'Recebido ao Suportar Estresse. Removido com o movimento Encorajar ou descanso.',
      },
      {
        title: 'Despreparado (Infortúnio)',
        summary: 'Faltam equipamentos essenciais, rações, combustível ou energia.',
        details: 'Recebido ao Sacrificar Recursos com 0 de Suprimentos. Removido com Reabastecer.',
      },
      {
        title: 'Permanentemente Ferido (Efeito Duradouro)',
        summary: 'Uma sequela física permanente, cicatriz profunda ou deficiência crônica.',
        details: 'Sofrido ao enfrentar a morte com 0 de Saúde. Não pode ser curado normalmente.',
      },
      {
        title: 'Traumatizado (Efeito Duradouro)',
        summary: 'Uma cicatriz psicológica profunda ou fratura mental duradoura.',
        details: 'Sofrido ao enfrentar a desolação com 0 de Espírito. Não pode ser removido normalmente.',
      },
      {
        title: 'Condenado (Fardo)',
        summary: 'Um destino sombrio, maldição ou ameaça inevitável paira sobre você.',
        details: 'Removido apenas ao resolver ou superar essa condenação na narrativa.',
      },
      {
        title: 'Atormentado (Fardo)',
        summary: 'Você é assombrado por culpa, pesadelos ou uma lembrança obsessiva.',
        details: 'Removido apenas ao confrontar ou fazer as pazes com a origem do tormento.',
      },
      {
        title: 'Endividado (Fardo)',
        summary: 'Você deve um favor perigoso, dívida impagável ou obrigação jurada a alguém poderoso.',
        details: 'Removido apenas ao quitar a dívida ou se libertar da obrigação na ficção.',
      },
      {
        title: 'Avariado (Impacto de Veículo)',
        summary: 'Sua nave ou veículo de comando sofreu danos estruturais graves.',
        details: 'Recebido em Resistir a Dano com 0 de Integridade. Removido com Reparar.',
      },
      {
        title: 'Amaldiçoado (Impacto de Veículo)',
        summary: 'Seu veículo carrega uma falha inexplicável, má fama ou presença sinistra.',
        details: 'Marca narrativa duradoura no veículo até ser resolvida na ficção.',
      },
    ],
  },
  {
    id: 'combat',
    title: 'Estados de Combate',
    icon: 'mdi-sword-cross',
    items: [
      {
        title: 'Em Controle',
        summary: 'Você detém a iniciativa e dita o ritmo do confronto.',
        details:
          'Movimentos proativos disponíveis: Investir (atacar), Ganhar Terreno (manobrar/vantagem), Tomar Ação Decisiva (rolagem de progresso para encerrar o combate).',
      },
      {
        title: 'Em Maus Lençóis',
        summary: 'Você está na defensiva, encurralado ou reagindo a uma ameaça imediata.',
        details:
          'Movimentos reativos disponíveis: Confrontar (contra-atacar), Reagir Sob Fogo (esquivar/resistir), Suportar Dano / Estresse.',
      },
    ],
  },
  {
    id: 'ranks',
    title: 'Níveis de Desafio (Ranks)',
    icon: 'mdi-chart-timeline-variant',
    items: [
      {
        title: 'Problemático',
        summary: 'Um obstáculo menor, escaramuça rápida ou tarefa de curto prazo.',
        details: 'Progresso: 3 caixas (12 traços) por marcação. Dano/Estresse causado: 1.',
      },
      {
        title: 'Perigoso',
        summary: 'Uma ameaça notável, inimigo capaz ou objetivo com várias etapas.',
        details: 'Progresso: 2 caixas (8 traços) por marcação. Dano/Estresse causado: 2.',
      },
      {
        title: 'Formidável',
        summary: 'Um desafio sério, adversário de elite ou juramento pessoal importante.',
        details: 'Progresso: 1 caixa (4 traços) por marcação. Dano/Estresse causado: 3.',
      },
      {
        title: 'Extremo',
        summary: 'Uma crise de grande escala no setor ou um oponente avassalador.',
        details: 'Progresso: 2 traços (1/2 caixa) por marcação. Dano/Estresse causado: 4.',
      },
      {
        title: 'Épico',
        summary: 'Uma jornada lendária que define uma vida ou uma ameaça cósmica catastrófica.',
        details: 'Progresso: 1 traço (1/4 de caixa) por marcação. Dano/Estresse causado: 5.',
      },
    ],
  },
  {
    id: 'rules',
    title: 'Regras-Chave',
    icon: 'mdi-book-open-variant',
    items: [
      {
        title: 'Queimar Ímpeto (Burn Momentum)',
        summary: 'Cancela qualquer Dado de Desafio estritamente menor que seu Ímpeto atual.',
        details:
          'Se superar um dado de desafio, transforma Falha em Acerto Parcial ou Acerto Parcial em Acerto Forte. Se superar ambos, vira Acerto Forte. Depois, reinicia o Ímpeto.',
      },
      {
        title: 'Match (Dados Iguais)',
        summary: 'Quando os dois d10 de Desafio mostram exatamente o mesmo número.',
        details:
          'Acerto Forte + Match: reviravolta positiva ou oportunidade inesperada. Falha + Match: complicação dramática ou perigo súbito.',
      },
      {
        title: 'Fórmula da Rolagem de Ação',
        summary: 'Pontuação de Ação = d6 + Atributo + Bônus (máximo 10) contra dois d10 de Desafio.',
        details: 'Acerto Forte: supera ambos d10. Acerto Parcial: supera um d10. Falha: não supera nenhum.',
      },
    ],
  },
];

export function getReferenceSections(locale?: AppLocale): IReferenceSection[] {
  return locale === 'pt-BR' ? REFERENCE_PT : REFERENCE_EN;
}

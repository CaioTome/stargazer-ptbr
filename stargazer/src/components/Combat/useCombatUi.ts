import { computed, ref, watch } from 'vue';
import { uid } from 'quasar';
import { useI18n } from 'vue-i18n';
import { IProgressTrack, ISGAsset, IImpacts } from 'src/components/models';
import { useCampaign } from 'src/store/campaign';
import { NewCombatState } from 'src/lib/campaign';
import { Difficulty, NewProgressTrack, recalculateMomentumLimits } from 'src/lib/tracks';
import { d, moveRoll, updateResults } from 'src/lib/roll';
import * as oracle from 'src/lib/oracles';
import {
  buildCombatOutcome,
  buildDecisiveOutcome,
  buildDecisiveTableFollowUp,
  buildFaceDefeat,
  buildNoRollSuffer,
  buildSufferCost,
  buildSufferOutcome,
  decisiveOutcome,
  previewBurnOutcome,
} from './rules';
import {
  CombatEffect,
  CombatMoveId,
  ICombatAlert,
  ICombatLogEntry,
  ISufferTarget,
  MeterKey,
  ORACLE_IDS,
  Outcome,
  Severity,
  StatKey,
  SufferMoveId,
} from './types';

interface ICombatSnapshot {
  inControl: boolean;
  momentumValue: number;
  health: number;
  spirit: number;
  supply: number;
  pendingNextMoveBonus: number;
  objectivesBoxes: number[][];
  assetTracks: Array<{ idx: number; value: number; battered?: boolean; cursed?: boolean }>;
  impacts: IImpacts;
}

export interface IEffectChip {
  label: string;
  icon: string;
  color: string;
}

const isVehicleAsset = (a: ISGAsset): boolean =>
  a.track !== undefined &&
  (a.battered !== undefined ||
    a.assetTypeId === 'Starforged/Assets/Command_Vehicle' ||
    a.assetTypeId === 'Starforged/Assets/Support_Vehicle' ||
    a.type === 'Command Vehicle' ||
    a.type === 'Support Vehicle');

const isCompanionAsset = (a: ISGAsset): boolean =>
  a.track !== undefined && (a.assetTypeId === 'Starforged/Assets/Companion' || a.type === 'Companion');

const formatTargetName = (a: ISGAsset): string =>
  a.input?.text?.trim() ? `${a.input.text.trim()} (${a.title})` : a.title;

const cloneImpacts = (impacts: IImpacts): IImpacts => {
  const copy: IImpacts = {};
  Object.entries(impacts).forEach(([cat, items]) => {
    copy[cat] = items.map((item) => ({ ...item }));
  });
  return copy;
};

const markObjectiveTicks = (obj: IProgressTrack, ticksDelta: number): void => {
  if (ticksDelta > 0) {
    let rem = ticksDelta;
    for (let i = 0; i < obj.boxes.length && rem > 0; i++) {
      while (obj.boxes[i] < 4 && rem > 0) {
        obj.boxes[i]++;
        rem--;
      }
    }
  } else if (ticksDelta < 0) {
    let rem = Math.abs(ticksDelta);
    for (let i = obj.boxes.length - 1; i >= 0 && rem > 0; i--) {
      while (obj.boxes[i] > 0 && rem > 0) {
        obj.boxes[i]--;
        rem--;
      }
    }
  }
};

export const formatEffectChip = (
  effect: CombatEffect,
  t: (key: string, params?: Record<string, string | number>) => string,
  assets: ISGAsset[]
): IEffectChip => {
  const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  switch (effect.type) {
    case 'momentum':
      return {
        label: t('combat.result.effects.momentum', { delta: signed(effect.delta) }),
        icon: effect.delta >= 0 ? 'mdi-fire' : 'mdi-trending-down',
        color: effect.delta >= 0 ? 'positive' : 'negative',
      };
    case 'momentumReset':
      return { label: t('combat.result.effects.momentumReset'), icon: 'mdi-refresh', color: 'warning' };
    case 'control':
      return {
        label: t(effect.value ? 'combat.result.effects.controlOn' : 'combat.result.effects.controlOff'),
        icon: effect.value ? 'mdi-shield-check' : 'mdi-alert',
        color: effect.value ? 'positive' : 'negative',
      };
    case 'progress':
      return {
        label: t(effect.marks >= 0 ? 'combat.result.effects.progressAdd' : 'combat.result.effects.progressErase', {
          count: Math.abs(effect.marks),
        }),
        icon: effect.marks >= 0 ? 'mdi-progress-check' : 'mdi-progress-close',
        color: effect.marks >= 0 ? 'info' : 'negative',
      };
    case 'meter': {
      const meterName = t(`character.${effect.meter}`);
      return {
        label: t('combat.result.effects.meter', { delta: signed(effect.delta), meter: meterName }),
        icon: effect.meter === 'health' ? 'mdi-heart' : effect.meter === 'spirit' ? 'mdi-brain' : 'mdi-package-variant',
        color: effect.delta >= 0 ? 'positive' : 'negative',
      };
    }
    case 'assetTrack': {
      const asset = assets[effect.assetIdx];
      const name = asset ? formatTargetName(asset) : t('character.assets');
      return {
        label: t('combat.result.effects.assetTrack', { delta: signed(effect.delta), name }),
        icon: asset && isCompanionAsset(asset) ? 'mdi-paw' : 'mdi-rocket-launch',
        color: effect.delta >= 0 ? 'positive' : 'negative',
      };
    }
    case 'impact': {
      const key = `impacts.items.${effect.name}`;
      const translated = t(key);
      const impact = translated === key ? effect.name : translated;
      return {
        label: t('combat.result.effects.impactMarked', { impact }),
        icon: 'mdi-bandage',
        color: 'negative',
      };
    }
    case 'nextMoveBonus':
      return {
        label: t('combat.result.effects.nextMoveBonus', { n: effect.value }),
        icon: 'mdi-plus-circle',
        color: 'info',
      };
    case 'objective':
      return {
        label: t(
          effect.status === 'achieved' ? 'combat.result.effects.objectiveAchieved' : 'combat.result.effects.objectiveLost'
        ),
        icon: effect.status === 'achieved' ? 'mdi-check-circle' : 'mdi-flag-variant',
        color: effect.status === 'achieved' ? 'positive' : 'negative',
      };
  }
};

export function useCombatUi() {
  const campaign = useCampaign();
  const { t } = useI18n();

  if (!campaign.data.combat) {
    campaign.data.combat = NewCombatState();
  }
  const combat = computed(() => {
    if (!campaign.data.combat) {
      campaign.data.combat = NewCombatState();
    }
    return campaign.data.combat;
  });

  const logToJournal = ref(true);
  const combatAdds = ref(0);
  const pendingNextMoveBonus = ref(0);
  const targetObjectiveIdx = ref(0);
  const selectedVehicleIdx = ref(0);
  const selectedCompanionIdx = ref(0);
  const currentEntry = ref<ICombatLogEntry | null>(null);
  const history = ref<ICombatLogEntry[]>([]);
  const preOutcomeSnapshot = ref<ICombatSnapshot | null>(null);

  watch(
    () => combat.value.objectives.length,
    (len) => {
      if (len === 0) targetObjectiveIdx.value = 0;
      else if (targetObjectiveIdx.value >= len) targetObjectiveIdx.value = len - 1;
    }
  );

  const vehicles = computed<ISufferTarget[]>(() =>
    campaign.data.character.assets
      .map((a, assetIdx) => ({ a, assetIdx }))
      .filter(({ a }) => isVehicleAsset(a))
      .map(({ a, assetIdx }) => ({
        assetIdx,
        name: formatTargetName(a),
        value: a.track?.value ?? 0,
        max: a.track?.max ?? 5,
        battered: a.battered,
        cursed: a.cursed,
      }))
  );

  const companions = computed<ISufferTarget[]>(() =>
    campaign.data.character.assets
      .map((a, assetIdx) => ({ a, assetIdx }))
      .filter(({ a }) => isCompanionAsset(a))
      .map(({ a, assetIdx }) => ({
        assetIdx,
        name: formatTargetName(a),
        value: a.track?.value ?? 0,
        max: a.track?.max ?? 4,
      }))
  );

  watch(
    () => vehicles.value.length,
    (len) => {
      if (selectedVehicleIdx.value >= len) selectedVehicleIdx.value = 0;
    }
  );

  watch(
    () => companions.value.length,
    (len) => {
      if (selectedCompanionIdx.value >= len) selectedCompanionIdx.value = 0;
    }
  );

  const hasImpact = (category: string, name: string): boolean => {
    const list = campaign.data.character.impacts[category];
    return Boolean(list?.some((i) => i.name === name && i.marked));
  };

  const activeImpacts = computed(() => ({
    wounded: hasImpact('Misfortunes', 'Wounded'),
    permanentlyHarmed: hasImpact('Lasting Effects', 'Permanently Harmed'),
    shaken: hasImpact('Misfortunes', 'Shaken'),
    traumatized: hasImpact('Lasting Effects', 'Traumatized'),
    unprepared: hasImpact('Misfortunes', 'Unprepared'),
    battered: hasImpact('Current Vehicle', 'Battered'),
    cursed: hasImpact('Current Vehicle', 'Cursed'),
  }));

  const activeSufferAlert = computed<ICombatAlert | null>(
    () => currentEntry.value?.alerts.find((a) => a.type === 'suffer' && !a.resolved) ?? null
  );

  const burnPreview = computed<Outcome | null>(() => {
    const e = currentEntry.value;
    if (!e) return null;
    return previewBurnOutcome(e.roll, e.outcome, campaign.data.character.tracks.momentum.value, {
      progressRoll: e.progressRoll,
      burnt: e.burnt,
    });
  });

  const adjustMeter = (meter: MeterKey, delta: number): void => {
    const tr = campaign.data.character.tracks[meter];
    tr.value = Math.max(tr.min, Math.min(tr.max, tr.value + delta));
  };

  const adjustMomentum = (delta: number): void => {
    const tr = campaign.data.character.tracks.momentum;
    tr.value = Math.max(tr.min, Math.min(tr.max, tr.value + delta));
  };

  const adjustAssetTrack = (assetIdx: number, delta: number): void => {
    const asset = campaign.data.character.assets[assetIdx];
    if (!asset?.track) return;
    asset.track.value = Math.max(asset.track.min, Math.min(asset.track.max, asset.track.value + delta));
  };

  const captureSnapshot = (): ICombatSnapshot => ({
    inControl: combat.value.inControl,
    momentumValue: campaign.data.character.tracks.momentum.value,
    health: campaign.data.character.tracks.health.value,
    spirit: campaign.data.character.tracks.spirit.value,
    supply: campaign.data.character.tracks.supply.value,
    pendingNextMoveBonus: pendingNextMoveBonus.value,
    objectivesBoxes: combat.value.objectives.map((o) => [...o.boxes]),
    assetTracks: campaign.data.character.assets.reduce<
      Array<{ idx: number; value: number; battered?: boolean; cursed?: boolean }>
    >((acc, a, idx) => {
      if (a.track) {
        acc.push({ idx, value: a.track.value, battered: a.battered, cursed: a.cursed });
      }
      return acc;
    }, []),
    impacts: cloneImpacts(campaign.data.character.impacts),
  });

  const restoreSnapshot = (snap: ICombatSnapshot): void => {
    combat.value.inControl = snap.inControl;
    campaign.data.character.tracks.health.value = snap.health;
    campaign.data.character.tracks.spirit.value = snap.spirit;
    campaign.data.character.tracks.supply.value = snap.supply;
    pendingNextMoveBonus.value = snap.pendingNextMoveBonus;

    snap.objectivesBoxes.forEach((boxes, idx) => {
      const obj = combat.value.objectives[idx];
      if (obj) obj.boxes = [...boxes];
    });

    snap.assetTracks.forEach((tSnap) => {
      const asset = campaign.data.character.assets[tSnap.idx];
      if (asset?.track) asset.track.value = tSnap.value;
      if (asset) {
        if (tSnap.battered !== undefined) asset.battered = tSnap.battered;
        if (tSnap.cursed !== undefined) asset.cursed = tSnap.cursed;
      }
    });

    campaign.data.character.impacts = cloneImpacts(snap.impacts);
    recalculateMomentumLimits(campaign.data.character);
    campaign.data.character.tracks.momentum.value = snap.momentumValue;
  };

  const applyEffects = (effects: CombatEffect[]): void => {
    for (const fx of effects) {
      switch (fx.type) {
        case 'momentum':
          adjustMomentum(fx.delta);
          break;
        case 'momentumReset':
          campaign.data.character.tracks.momentum.value = +campaign.data.character.tracks.momentum.reset;
          break;
        case 'control':
          combat.value.inControl = fx.value;
          break;
        case 'progress': {
          const obj = combat.value.objectives[fx.objectiveIdx];
          if (obj) {
            const ticks = Math.round((Difficulty[obj.difficulty]?.mark || 1) * 4 * fx.marks);
            markObjectiveTicks(obj, ticks);
          }
          break;
        }
        case 'meter':
          adjustMeter(fx.meter, fx.delta);
          break;
        case 'assetTrack':
          adjustAssetTrack(fx.assetIdx, fx.delta);
          break;
        case 'impact': {
          const list = campaign.data.character.impacts[fx.category];
          const item = list?.find((i) => i.name === fx.name);
          if (item) item.marked = fx.value;
          if (fx.assetIdx !== undefined) {
            const asset = campaign.data.character.assets[fx.assetIdx];
            if (asset) {
              if (fx.name === 'Battered') asset.battered = fx.value;
              if (fx.name === 'Cursed') asset.cursed = fx.value;
            }
          }
          recalculateMomentumLimits(campaign.data.character);
          break;
        }
        case 'nextMoveBonus':
          pendingNextMoveBonus.value += fx.value;
          break;
        case 'objective':
          break;
      }
    }
  };

  const pushEntry = (entry: ICombatLogEntry): void => {
    if (currentEntry.value) {
      history.value = [currentEntry.value, ...history.value].slice(0, 8);
    }
    currentEntry.value = entry;
  };

  const writeJournal = (html: string): void => {
    if (logToJournal.value) {
      campaign.appendToJournal(0, html);
    }
  };

  const toggleControl = (): void => {
    combat.value.inControl = !combat.value.inControl;
  };

  const addObjective = (name: string, difficulty: number): void => {
    const track = NewProgressTrack();
    track.name = name.trim() || t('combat.defaultObjectiveName');
    track.difficulty = difficulty;
    combat.value.objectives.unshift(track);
    targetObjectiveIdx.value = 0;
  };

  const removeObjective = (idx: number): void => {
    combat.value.objectives.splice(idx, 1);
  };

  const updateObjective = (idx: number, val: IProgressTrack): void => {
    combat.value.objectives[idx] = val;
  };

  const setTargetObjective = (idx: number): void => {
    targetObjectiveIdx.value = idx;
  };

  const rollCombatMove = (moveId: CombatMoveId, stat: StatKey): void => {
    const statVal = campaign.data.character.stats[stat];
    const momentum = campaign.data.character.tracks.momentum.value;
    const effectiveAdds = (Number(combatAdds.value) || 0) + pendingNextMoveBonus.value;
    combatAdds.value = 0;
    pendingNextMoveBonus.value = 0;

    const res = moveRoll(statVal, effectiveAdds, momentum);
    const outcome = res.result as Outcome;
    const objIdx = combat.value.objectives.length > 0 ? targetObjectiveIdx.value : -1;
    const parts = buildCombatOutcome(moveId, outcome, { objectiveIdx: objIdx });

    preOutcomeSnapshot.value = captureSnapshot();
    applyEffects(parts.autoEffects);

    const entry: ICombatLogEntry = {
      id: uid(),
      kind: 'combat',
      moveId,
      createdAt: Date.now(),
      stat,
      baseValue: statVal,
      adds: effectiveAdds,
      targetName: objIdx >= 0 ? combat.value.objectives[objIdx]?.name : undefined,
      objectiveIdx: objIdx >= 0 ? objIdx : undefined,
      roll: res,
      outcome,
      burnt: false,
      costEffects: [],
      autoEffects: parts.autoEffects,
      choices: parts.choices,
      alerts: parts.alerts,
      notes: parts.notes,
    };
    pushEntry(entry);

    const matchStr = res.challenge.match ? ` (${t('roll.outcomes.withMatch')})` : '';
    writeJournal(
      `<div class="note roll"><b>[${t(`combat.moveTitles.${moveId}`)} (${t(`stats.${stat}`)}): ${t(
        `roll.outcomes.${outcome}`
      )}${matchStr} — ${res.action.score} vs ${res.challenge.die1.roll} | ${res.challenge.die2.roll}]</b>&nbsp;</div>`
    );
  };

  const triggerSufferMove = (moveId: SufferMoveId, severity: Severity, explicitAssetIdx?: number): void => {
    if (activeSufferAlert.value) {
      activeSufferAlert.value.resolved = true;
      activeSufferAlert.value.resolvedBy = { key: `combat.moveTitles.${moveId}` };
    }

    const objIdx = combat.value.objectives.length > 0 ? targetObjectiveIdx.value : -1;
    const char = campaign.data.character;

    let before = 0;
    let min = 0;
    let impacted = false;
    let targetName: string | undefined;
    let assetIdx = explicitAssetIdx;
    let stat: StatKey | undefined;

    if (moveId === 'endureHarm') {
      before = char.tracks.health.value;
      min = char.tracks.health.min;
      impacted = activeImpacts.value.wounded;
      stat = 'iron';
    } else if (moveId === 'endureStress') {
      before = char.tracks.spirit.value;
      min = char.tracks.spirit.min;
      impacted = activeImpacts.value.shaken;
      stat = 'heart';
    } else if (moveId === 'sacrificeResources') {
      before = char.tracks.supply.value;
      min = char.tracks.supply.min;
      impacted = activeImpacts.value.unprepared;
    } else if (moveId === 'loseMomentum') {
      before = char.tracks.momentum.value;
      min = char.tracks.momentum.min;
    } else if (moveId === 'withstandDamage') {
      const target =
        (assetIdx !== undefined ? vehicles.value.find((v) => v.assetIdx === assetIdx) : undefined) ??
        vehicles.value[selectedVehicleIdx.value];
      if (!target) return;
      assetIdx = target.assetIdx;
      before = target.value;
      min = char.assets[assetIdx]?.track?.min ?? 0;
      impacted = Boolean(target.battered || activeImpacts.value.battered);
      targetName = target.name;
    } else if (moveId === 'companionHit') {
      const target =
        (assetIdx !== undefined ? companions.value.find((c) => c.assetIdx === assetIdx) : undefined) ??
        companions.value[selectedCompanionIdx.value];
      if (!target) return;
      assetIdx = target.assetIdx;
      before = target.value;
      min = char.assets[assetIdx]?.track?.min ?? 0;
      targetName = target.name;
    }

    const ctx = {
      severity,
      before,
      min,
      assetIdx,
      impacted,
      unprepared: activeImpacts.value.unprepared,
      objectiveIdx: objIdx,
    };
    const cost = buildSufferCost(moveId, ctx);
    applyEffects(cost.costEffects);

    // No-roll suffer moves
    if (moveId === 'sacrificeResources' || moveId === 'loseMomentum') {
      const parts = buildNoRollSuffer(moveId, { ...ctx, ...cost });
      preOutcomeSnapshot.value = captureSnapshot();
      applyEffects(parts.autoEffects);

      pushEntry({
        id: uid(),
        kind: 'suffer',
        moveId,
        createdAt: Date.now(),
        severity,
        targetName,
        objectiveIdx: objIdx >= 0 ? objIdx : undefined,
        burnt: false,
        costEffects: cost.costEffects,
        autoEffects: parts.autoEffects,
        choices: parts.choices,
        alerts: parts.alerts,
        notes: parts.notes,
      });

      writeJournal(
        `<div class="note roll"><b>[${t(`combat.moveTitles.${moveId}`)} (-${severity})]</b>&nbsp;</div>`
      );
      return;
    }

    // Rolled suffer moves
    let baseVal = cost.after;
    let baseLabel = { key: 'combat.suffer.integrity' };
    if (moveId === 'endureHarm') {
      const iron = char.stats.iron;
      baseVal = Math.max(cost.after, iron);
      baseLabel = cost.after >= iron ? { key: 'character.health' } : { key: 'stats.iron' };
    } else if (moveId === 'endureStress') {
      const heart = char.stats.heart;
      baseVal = Math.max(cost.after, heart);
      baseLabel = cost.after >= heart ? { key: 'character.spirit' } : { key: 'stats.heart' };
    } else if (moveId === 'companionHit') {
      baseLabel = { key: 'combat.suffer.companionHealth' };
    }

    const res = moveRoll(baseVal, 0, char.tracks.momentum.value);
    const outcome = res.result as Outcome;
    const parts = buildSufferOutcome(moveId, outcome, {
      ...ctx,
      after: cost.after,
      match: res.challenge.match,
    });

    preOutcomeSnapshot.value = captureSnapshot();
    applyEffects(parts.autoEffects);

    pushEntry({
      id: uid(),
      kind: 'suffer',
      moveId,
      createdAt: Date.now(),
      stat,
      base: baseLabel,
      baseValue: baseVal,
      adds: 0,
      severity,
      targetName,
      objectiveIdx: objIdx >= 0 ? objIdx : undefined,
      assetIdx,
      roll: res,
      outcome,
      burnt: false,
      costEffects: cost.costEffects,
      autoEffects: parts.autoEffects,
      choices: parts.choices,
      alerts: parts.alerts,
      notes: parts.notes,
    });

    const matchStr = res.challenge.match ? ` (${t('roll.outcomes.withMatch')})` : '';
    writeJournal(
      `<div class="note roll"><b>[${t(`combat.moveTitles.${moveId}`)} (-${severity}): ${t(
        `roll.outcomes.${outcome}`
      )}${matchStr} — ${res.action.score} vs ${res.challenge.die1.roll} | ${res.challenge.die2.roll}]</b>&nbsp;</div>`
    );
  };

  const takeDecisiveAction = (objectiveIdx: number): void => {
    const obj = combat.value.objectives[objectiveIdx];
    if (!obj) return;
    const score = obj.boxes.filter((b) => b === 4).length;
    const res = moveRoll(0, 0, 0, score);
    const rawOutcome = res.result as Outcome;
    const finalOutcome = decisiveOutcome(rawOutcome, combat.value.inControl, res.challenge.match);
    const downgradedFrom = finalOutcome !== rawOutcome ? rawOutcome : undefined;

    const parts = buildDecisiveOutcome(finalOutcome, objectiveIdx);
    preOutcomeSnapshot.value = captureSnapshot();
    applyEffects(parts.autoEffects);

    pushEntry({
      id: uid(),
      kind: 'objective',
      moveId: 'takeDecisiveAction',
      createdAt: Date.now(),
      base: { key: 'challenges.progress' },
      baseValue: score,
      targetName: obj.name,
      objectiveIdx,
      roll: res,
      outcome: finalOutcome,
      downgradedFrom,
      progressRoll: true,
      burnt: false,
      costEffects: [],
      autoEffects: parts.autoEffects,
      choices: parts.choices,
      alerts: parts.alerts,
      notes: parts.notes,
    });

    const matchStr = res.challenge.match ? ` (${t('roll.outcomes.withMatch')})` : '';
    writeJournal(
      `<div class="note progressroll"><b>[${t('combat.decisiveAction')}: ${obj.name} — ${t(
        `roll.outcomes.${finalOutcome}`
      )}${matchStr} (${res.action.score} vs ${res.challenge.die1.roll} | ${res.challenge.die2.roll})]</b>&nbsp;</div>`
    );
  };

  const faceDefeat = (objectiveIdx: number): void => {
    const obj = combat.value.objectives[objectiveIdx];
    if (!obj) return;
    const parts = buildFaceDefeat(objectiveIdx);
    preOutcomeSnapshot.value = captureSnapshot();
    applyEffects(parts.autoEffects);

    pushEntry({
      id: uid(),
      kind: 'objective',
      moveId: 'faceDefeat',
      createdAt: Date.now(),
      targetName: obj.name,
      objectiveIdx,
      burnt: false,
      costEffects: [],
      autoEffects: parts.autoEffects,
      choices: parts.choices,
      alerts: parts.alerts,
      notes: parts.notes,
    });

    writeJournal(`<div class="note roll"><b>[${t('combat.faceDefeat')}: ${obj.name}]</b>&nbsp;</div>`);
  };

  const selectChoice = (groupId: string, optionId: string): void => {
    const entry = currentEntry.value;
    if (!entry) return;
    const group = entry.choices.find((g) => g.id === groupId);
    if (!group) return;
    const option = group.options.find((o) => o.id === optionId);
    if (!option || option.disabled || group.selected.includes(optionId) || group.selected.length >= group.picks) {
      return;
    }

    group.selected.push(optionId);
    applyEffects(option.effects);

    if (option.oracle) {
      const roll = d(100);
      const res = oracle.rollDetailed(ORACLE_IDS[option.oracle], roll);
      group.oracleResult = { table: option.oracle, roll, text: res.result };
      writeJournal(`<div class="note oracle"><b>[${t(option.label.key)}: ${roll} — ${res.result}]</b>&nbsp;</div>`);
    }

    if (option.redirectSuffer) {
      entry.alerts.push({
        id: uid(),
        type: 'suffer',
        severity: option.redirectSuffer.severity,
        exclude: option.redirectSuffer.exclude,
        message: { key: 'combat.alerts.suffer', params: { n: option.redirectSuffer.severity } },
        resolved: false,
      });
    }
  };

  const rollAlertOracle = (alertId: string): void => {
    const entry = currentEntry.value;
    if (!entry) return;
    const alert = entry.alerts.find((a) => a.id === alertId);
    if (!alert?.oracle) return;

    const num = d(100);
    const res = oracle.rollDetailed(ORACLE_IDS[alert.oracle], num);
    alert.oracleResult = { table: alert.oracle, roll: num, text: res.result };

    if (alert.oracle === 'takeDecisiveAction' && !alert.resolved) {
      alert.resolved = true;
      const followUp = buildDecisiveTableFollowUp(num);
      entry.alerts.push(...followUp.alerts);
      entry.choices.push(...followUp.choices);
    }

    writeJournal(`<div class="note oracle"><b>[d100 (${num}): ${res.result}]</b>&nbsp;</div>`);
  };

  const burnMomentum = (): void => {
    const entry = currentEntry.value;
    if (!entry || !entry.roll || !burnPreview.value) return;

    const momBefore = campaign.data.character.tracks.momentum.value;
    const prevOutcome = entry.outcome;
    const prevScore = entry.roll.action.score;

    if (preOutcomeSnapshot.value) {
      restoreSnapshot(preOutcomeSnapshot.value);
    }

    entry.originalScore = prevScore;
    entry.originalOutcome = prevOutcome;
    entry.roll.action.score = momBefore;
    entry.roll = updateResults(entry.roll);
    entry.outcome = entry.roll.result as Outcome;
    entry.burnt = true;

    campaign.data.character.tracks.momentum.value = +campaign.data.character.tracks.momentum.reset;
    preOutcomeSnapshot.value = captureSnapshot();

    const parts =
      entry.kind === 'combat'
        ? buildCombatOutcome(entry.moveId as CombatMoveId, entry.outcome, {
            objectiveIdx: entry.objectiveIdx ?? -1,
          })
        : buildSufferOutcome(entry.moveId as SufferMoveId, entry.outcome, {
            severity: entry.severity ?? 1,
            before: 0,
            min: 0,
            after: entry.baseValue ?? 0,
            assetIdx: entry.assetIdx,
            impacted:
              entry.moveId === 'endureHarm'
                ? activeImpacts.value.wounded
                : entry.moveId === 'endureStress'
                  ? activeImpacts.value.shaken
                  : entry.moveId === 'withstandDamage'
                    ? activeImpacts.value.battered
                    : false,
            objectiveIdx: entry.objectiveIdx ?? -1,
            match: entry.roll.challenge.match,
          });

    entry.autoEffects = parts.autoEffects;
    entry.choices = parts.choices;
    entry.alerts = parts.alerts;
    entry.notes = parts.notes;
    applyEffects(parts.autoEffects);

    writeJournal(
      `<div class="note roll"><b>[${t('character.burnMomentum')} (${t(`combat.moveTitles.${entry.moveId}`)}): ${t(
        `roll.outcomes.${entry.outcome}`
      )} — ${entry.roll.action.score} vs ${entry.roll.challenge.die1.roll} | ${entry.roll.challenge.die2.roll}]</b>&nbsp;</div>`
    );
  };

  const dismissResult = (): void => {
    if (currentEntry.value) {
      history.value = [currentEntry.value, ...history.value].slice(0, 8);
      currentEntry.value = null;
      preOutcomeSnapshot.value = null;
    }
  };

  return {
    campaign,
    combat,
    logToJournal,
    combatAdds,
    pendingNextMoveBonus,
    targetObjectiveIdx,
    selectedVehicleIdx,
    selectedCompanionIdx,
    currentEntry,
    history,
    vehicles,
    companions,
    activeImpacts,
    activeSufferAlert,
    burnPreview,
    toggleControl,
    addObjective,
    removeObjective,
    updateObjective,
    setTargetObjective,
    adjustMeter,
    adjustMomentum,
    adjustAssetTrack,
    rollCombatMove,
    triggerSufferMove,
    takeDecisiveAction,
    faceDefeat,
    selectChoice,
    rollAlertOracle,
    burnMomentum,
    dismissResult,
  };
}

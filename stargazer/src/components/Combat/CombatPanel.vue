<template>
  <div v-if="combat" class="q-pa-sm card-bg rounded-borders">
    <!-- Top Bar: Combat State Indicator + Options -->
    <div class="row items-center justify-between q-mb-md q-gutter-sm">
      <q-btn
        :color="combat.inControl ? 'positive' : 'negative'"
        :icon="combat.inControl ? 'mdi-shield-check' : 'mdi-alert'"
        :label="combat.inControl ? $t('combat.inControl') : $t('combat.inBadSpot')"
        @click="combat.inControl = !combat.inControl"
        unelevated
        class="text-weight-bold"
      >
        <q-tooltip>{{ $t('combat.toggleStateTip') }}</q-tooltip>
      </q-btn>

      <div class="row items-center q-gutter-sm">
        <q-checkbox v-model="logToJournal" :label="$t('combat.logToJournal')" dense />
        <q-btn
          flat
          dense
          icon="mdi-dice-6"
          :label="$q.screen.gt.xs ? $t('combat.toggleRoller') : undefined"
          @click="showRoller = !showRoller"
        />
      </div>
    </div>

    <!-- Center: 2 Columns (Actions | Objectives) -->
    <div class="row q-col-gutter-md">
      <!-- Left Column: Available Actions -->
      <div class="col-12 col-md-6">
        <div class="text-subtitle1 text-weight-bold sf-header q-mb-xs">{{ $t('combat.actionsTitle') }}</div>

        <div class="row q-gutter-xs q-mb-sm items-center">
          <q-input
            v-model.number="combatAdds"
            type="number"
            dense
            outlined
            style="width: 80px"
            :label="$t('roller.adds')"
          />
          <span class="text-caption text-grey-4">{{ $t('combat.chooseMoveHint') }}</span>
        </div>

        <div class="column q-gutter-xs">
          <q-card v-for="action in availableActions" :key="action.id" flat bordered class="asset-bg q-pa-xs">
            <div class="row items-center justify-between q-gutter-xs">
              <div class="col-grow">
                <div class="text-weight-bold">{{ $t(`combat.moves.${action.id}.name`) }}</div>
                <div class="text-caption text-grey-4">{{ $t(`combat.moves.${action.id}.desc`) }}</div>
              </div>
              <div class="row q-gutter-xs col-12 col-sm-auto justify-end">
                <q-btn
                  v-for="stat in action.stats"
                  :key="stat"
                  size="sm"
                  outline
                  color="primary"
                  :label="`${$t(`stats.${stat}`)} (${campaign.data.character.stats[stat]})`"
                  @click="rollCombatMove(action.id, stat)"
                />
              </div>
            </div>
          </q-card>
        </div>

        <!-- Last Combat Roll Result -->
        <q-card v-if="lastRoll.result" flat bordered class="q-mt-sm q-pa-sm asset-bg">
          <div class="row items-center justify-between">
            <div class="text-subtitle2 text-weight-bold">
              {{ lastMoveLabel }} ({{ $t(`stats.${lastStat}`) }})
            </div>
            <q-btn icon="close" flat dense size="sm" @click="lastRoll.result = ''" />
          </div>
          <div class="row items-center q-gutter-sm q-mt-xs text-subtitle1">
            <span :class="lastRoll.action.color" class="text-weight-bold">
              {{ $t(`roll.outcomes.${lastRoll.result}`) }}
              <span v-if="lastRoll.challenge.match">{{ $t('roll.outcomes.withMatch') }}</span>
            </span>
            <span>|</span>
            <span :class="lastRoll.action.color">{{ lastRoll.action.score }}</span>
            <span>{{ $t('roll.outcomes.vs') }}</span>
            <span :class="lastRoll.challenge.die1.color">{{ lastRoll.challenge.die1.roll }}</span>
            <span>/</span>
            <span :class="lastRoll.challenge.die2.color">{{ lastRoll.challenge.die2.roll }}</span>
          </div>
        </q-card>
      </div>

      <!-- Right Column: Combat Objectives -->
      <div class="col-12 col-md-6">
        <div class="row items-center justify-between q-mb-xs">
          <div class="text-subtitle1 text-weight-bold sf-header">{{ $t('combat.objectivesTitle') }}</div>
        </div>

        <div class="row q-gutter-xs q-mb-sm items-center">
          <q-input
            v-model="newObjectiveName"
            dense
            outlined
            class="col-grow"
            :label="$t('combat.newObjectivePlaceholder')"
            @keyup.enter="addObjective"
          />
          <q-select
            v-model="newObjectiveDiff"
            :options="diffOpts"
            map-options
            emit-value
            dense
            outlined
            style="min-width: 120px"
          />
          <q-btn icon="add" color="primary" dense flat @click="addObjective" />
        </div>

        <div v-if="combat.objectives.length === 0" class="text-caption text-grey-5 q-pa-sm text-center">
          {{ $t('combat.noObjectives') }}
        </div>

        <div v-for="(obj, idx) in combat.objectives" :key="idx" class="q-mb-sm">
          <progress-track v-model="combat.objectives[idx]">
            <template v-slot:action>
              <q-btn
                size="sm"
                color="warning"
                outline
                icon="mdi-sword"
                :label="$q.screen.gt.xs ? $t('combat.decisiveAction') : undefined"
                @click="takeDecisiveAction(idx)"
              >
                <q-tooltip>{{ $t('combat.decisiveActionTip') }}</q-tooltip>
              </q-btn>
              <q-btn v-if="config.data.edit" icon="delete" flat dense @click="removeObjective(idx)" />
            </template>
          </progress-track>
        </div>

        <q-card v-if="decisiveRoll.result" flat bordered class="q-mt-sm q-pa-sm asset-bg">
          <div class="row items-center justify-between">
            <div class="text-subtitle2 text-weight-bold">{{ $t('combat.decisiveAction') }}: {{ decisiveTargetName }}</div>
            <q-btn icon="close" flat dense size="sm" @click="decisiveRoll.result = ''" />
          </div>
          <div class="row items-center q-gutter-sm q-mt-xs text-subtitle1">
            <span :class="decisiveRoll.action.color" class="text-weight-bold">
              {{ $t(`roll.outcomes.${decisiveRoll.result}`) }}
              <span v-if="decisiveRoll.challenge.match">{{ $t('roll.outcomes.withMatch') }}</span>
            </span>
            <span>|</span>
            <span :class="decisiveRoll.action.color">{{ decisiveRoll.action.score }}</span>
            <span>{{ $t('roll.outcomes.vs') }}</span>
            <span :class="decisiveRoll.challenge.die1.color">{{ decisiveRoll.challenge.die1.roll }}</span>
            <span>/</span>
            <span :class="decisiveRoll.challenge.die2.color">{{ decisiveRoll.challenge.die2.roll }}</span>
          </div>
        </q-card>
      </div>
    </div>

    <!-- Bottom Bar: Compact Character Resources -->
    <q-separator class="q-my-sm" />
    <div class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-chip dense color="negative" text-color="white" icon="mdi-heart">
          {{ $t('character.health') }}:
          <q-btn flat dense round size="xs" icon="remove" @click="adjustTrack('health', -1)" />
          <span class="q-mx-xs text-weight-bold">{{ campaign.data.character.tracks.health.value }}</span>
          <q-btn flat dense round size="xs" icon="add" @click="adjustTrack('health', 1)" />
        </q-chip>

        <q-chip dense color="info" text-color="dark" icon="mdi-brain">
          {{ $t('character.spirit') }}:
          <q-btn flat dense round size="xs" icon="remove" @click="adjustTrack('spirit', -1)" />
          <span class="q-mx-xs text-weight-bold">{{ campaign.data.character.tracks.spirit.value }}</span>
          <q-btn flat dense round size="xs" icon="add" @click="adjustTrack('spirit', 1)" />
        </q-chip>

        <q-chip dense color="warning" text-color="dark" icon="mdi-package-variant-closed">
          {{ $t('character.supply') }}:
          <q-btn flat dense round size="xs" icon="remove" @click="adjustTrack('supply', -1)" />
          <span class="q-mx-xs text-weight-bold">{{ campaign.data.character.tracks.supply.value }}</span>
          <q-btn flat dense round size="xs" icon="add" @click="adjustTrack('supply', 1)" />
        </q-chip>

        <q-chip dense color="secondary" text-color="white" icon="mdi-fire">
          {{ $t('character.momentum') }}:
          <q-btn flat dense round size="xs" icon="remove" @click="adjustMomentum(-1)" />
          <span class="q-mx-xs text-weight-bold">{{ campaign.data.character.tracks.momentum.value }}</span>
          <q-btn flat dense round size="xs" icon="add" @click="adjustMomentum(1)" />
        </q-chip>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { IStats } from 'src/components/models';
import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';
import { NewCombatState } from 'src/lib/campaign';
import { NewProgressTrack } from 'src/lib/tracks';
import { moveRoll, NewRollData } from 'src/lib/roll';
import { showRoller } from 'src/lib/ui';

import ProgressTrack from 'src/components/Tracks/ProgressTrack.vue';

type StatKey = keyof IStats;

interface ICombatActionDef {
  id: 'enterTheFray' | 'strike' | 'gainGround' | 'clash' | 'reactUnderFire' | 'battle';
  stats: StatKey[];
  when: 'always' | 'control' | 'badSpot';
}

const COMBAT_ACTIONS: ICombatActionDef[] = [
  { id: 'strike', stats: ['edge', 'iron'], when: 'control' },
  { id: 'gainGround', stats: ['edge', 'heart', 'iron', 'shadow', 'wits'], when: 'control' },
  { id: 'clash', stats: ['edge', 'iron'], when: 'badSpot' },
  { id: 'reactUnderFire', stats: ['edge', 'heart', 'iron', 'shadow', 'wits'], when: 'badSpot' },
  { id: 'enterTheFray', stats: ['heart', 'shadow', 'wits'], when: 'always' },
  { id: 'battle', stats: ['edge', 'heart', 'iron', 'shadow', 'wits'], when: 'always' },
];

export default defineComponent({
  name: 'CombatPanel',
  components: { ProgressTrack },
  setup() {
    const campaign = useCampaign();
    const config = useConfig();
    const { t } = useI18n();

    if (!campaign.data.combat) {
      campaign.data.combat = NewCombatState();
    }
    const combat = computed(() => campaign.data.combat);

    const logToJournal = ref(true);
    const combatAdds = ref(0);
    const lastRoll = ref(NewRollData());
    const lastMoveLabel = ref('');
    const lastStat = ref<StatKey>('iron');

    const availableActions = computed(() => {
      const inControl = combat.value?.inControl ?? true;
      return COMBAT_ACTIONS.filter(
        (a) => a.when === 'always' || (inControl && a.when === 'control') || (!inControl && a.when === 'badSpot')
      );
    });

    const rollCombatMove = (actionId: ICombatActionDef['id'], stat: StatKey) => {
      const statVal = campaign.data.character.stats[stat];
      const momentum = campaign.data.character.tracks.momentum.value;
      const res = moveRoll(statVal, Number(combatAdds.value) || 0, momentum);
      lastRoll.value = res;
      lastMoveLabel.value = t(`combat.moves.${actionId}.name`);
      lastStat.value = stat;
      combatAdds.value = 0;

      if (combat.value) {
        if (res.result === 'Strong Hit') {
          combat.value.inControl = true;
        } else if (res.result === 'Miss' || actionId === 'strike' || actionId === 'clash' || actionId === 'reactUnderFire') {
          combat.value.inControl = false;
        }
      }

      if (logToJournal.value) {
        const matchStr = res.challenge.match ? ` (${t('roll.outcomes.withMatch')})` : '';
        campaign.appendToJournal(
          0,
          `<div class="note roll"><b>[${lastMoveLabel.value} (${t(`stats.${stat}`)}): ${t(`roll.outcomes.${res.result}`)}${matchStr} — ${res.action.score} vs ${res.challenge.die1.roll} | ${res.challenge.die2.roll}]</b>&nbsp;</div>`
        );
      }
    };

    const newObjectiveName = ref('');
    const newObjectiveDiff = ref(2);
    const diffOpts = computed(() => [
      { label: t('tracks.difficulty.1'), value: 1 },
      { label: t('tracks.difficulty.2'), value: 2 },
      { label: t('tracks.difficulty.3'), value: 3 },
      { label: t('tracks.difficulty.4'), value: 4 },
      { label: t('tracks.difficulty.5'), value: 5 },
    ]);

    const addObjective = () => {
      if (!combat.value) return;
      const track = NewProgressTrack();
      track.name = newObjectiveName.value.trim() || t('combat.defaultObjectiveName');
      track.difficulty = newObjectiveDiff.value;
      combat.value.objectives.unshift(track);
      newObjectiveName.value = '';
    };

    const removeObjective = (index: number) => {
      combat.value?.objectives.splice(index, 1);
    };

    const decisiveRoll = ref(NewRollData());
    const decisiveTargetName = ref('');

    const takeDecisiveAction = (index: number) => {
      const obj = combat.value?.objectives[index];
      if (!obj) return;
      const score = obj.boxes.filter((b) => b === 4).length;
      const res = moveRoll(0, 0, 0, score);
      decisiveRoll.value = res;
      decisiveTargetName.value = obj.name;

      if (logToJournal.value) {
        const matchStr = res.challenge.match ? ` (${t('roll.outcomes.withMatch')})` : '';
        campaign.appendToJournal(
          0,
          `<div class="note progressroll"><b>[${t('combat.decisiveAction')}: ${obj.name} — ${t(`roll.outcomes.${res.result}`)}${matchStr} (${res.action.score} vs ${res.challenge.die1.roll} | ${res.challenge.die2.roll})]</b>&nbsp;</div>`
        );
      }
    };

    const adjustTrack = (key: 'health' | 'spirit' | 'supply', delta: number) => {
      const tr = campaign.data.character.tracks[key];
      tr.value = Math.max(tr.min, Math.min(tr.max, tr.value + delta));
    };

    const adjustMomentum = (delta: number) => {
      const tr = campaign.data.character.tracks.momentum;
      tr.value = Math.max(tr.min, Math.min(tr.max, tr.value + delta));
    };

    return {
      campaign,
      config,
      combat,
      showRoller,
      logToJournal,
      combatAdds,
      availableActions,
      rollCombatMove,
      lastRoll,
      lastMoveLabel,
      lastStat,
      newObjectiveName,
      newObjectiveDiff,
      diffOpts,
      addObjective,
      removeObjective,
      takeDecisiveAction,
      decisiveRoll,
      decisiveTargetName,
      adjustTrack,
      adjustMomentum,
    };
  },
});
</script>

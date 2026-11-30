<template>
  <div>
    <div class="text-subtitle1 text-weight-bold sf-header q-mb-xs">{{ $t('combat.actionsTitle') }}</div>

    <!-- Encounter Start / Quick Resolution Strip -->
    <div class="text-overline text-grey-4 q-mb-xs">{{ $t('combat.generalActionsLabel') }}</div>
    <div class="column q-gutter-xs q-mb-md">
      <q-card
        v-for="action in generalActions"
        :key="action.id"
        flat
        bordered
        class="asset-bg q-pa-xs combat-action-card"
      >
        <div class="row items-center justify-between q-gutter-xs">
          <div class="row items-center q-gutter-xs col-auto">
            <q-icon :name="action.icon" color="primary" size="xs" />
            <span class="text-subtitle2 text-weight-bold">{{ $t(`combat.moves.${action.id}.name`) }}</span>
            <q-icon v-if="action.needsObjective && !hasObjectives" name="mdi-target" color="warning" size="xs">
              <q-tooltip>{{ $t('combat.needsObjectiveTip') }}</q-tooltip>
            </q-icon>
          </div>
          <div class="row q-gutter-xs">
            <q-btn
              v-for="stat in action.stats"
              :key="stat"
              size="xs"
              outline
              no-caps
              color="primary"
              class="stat-roll-btn"
              @click="$emit('roll', action.id, stat)"
            >
              <span>{{ $t(`stats.${stat}`) }}</span>
              <q-badge color="primary" text-color="dark" class="q-ml-xs text-weight-bold">{{ stats[stat] }}</q-badge>
            </q-btn>
          </div>
        </div>
      </q-card>
    </div>

    <!-- Current Stance Position Moves (Highlighted) -->
    <div class="row items-center justify-between q-mb-xs">
      <div class="text-overline" :class="inControl ? 'text-positive' : 'text-negative'">
        {{ $t('combat.stanceActionsLabel') }} — {{ inControl ? $t('combat.inControl') : $t('combat.inBadSpot') }}
      </div>
    </div>
    <div class="column q-gutter-sm q-mb-sm">
      <q-card
        v-for="action in stanceActions"
        :key="action.id"
        flat
        bordered
        class="asset-bg q-pa-sm combat-action-card"
        :class="inControl ? 'combat-action-card--control' : 'combat-action-card--bad-spot'"
      >
        <div class="row items-center justify-between no-wrap q-gutter-xs">
          <div class="row items-center q-gutter-xs">
            <q-icon :name="action.icon" :color="inControl ? 'positive' : 'negative'" size="xs" />
            <span class="text-subtitle1 text-weight-bold">{{ $t(`combat.moves.${action.id}.name`) }}</span>
          </div>
          <q-icon v-if="action.needsObjective && !hasObjectives" name="mdi-target" color="warning" size="xs">
            <q-tooltip>{{ $t('combat.needsObjectiveTip') }}</q-tooltip>
          </q-icon>
          <q-chip
            v-else-if="action.needsObjective && targetObjectiveName"
            dense
            outline
            color="primary"
            icon="mdi-target"
            class="q-ma-none text-caption"
          >
            {{ targetObjectiveName }}
          </q-chip>
        </div>

        <div class="text-caption text-grey-4 q-mb-sm">{{ $t(`combat.moves.${action.id}.desc`) }}</div>

        <div class="row q-gutter-xs">
          <q-btn
            v-for="stat in action.stats"
            :key="stat"
            size="sm"
            outline
            no-caps
            color="primary"
            class="stat-roll-btn"
            @click="$emit('roll', action.id, stat)"
          >
            <span>{{ $t(`stats.${stat}`) }}</span>
            <q-badge color="primary" text-color="dark" class="q-ml-xs text-weight-bold">{{ stats[stat] }}</q-badge>
          </q-btn>
        </div>
      </q-card>
    </div>

    <!-- Opposite Stance Moves (Collapsed by default) -->
    <q-expansion-item
      dense
      icon="mdi-swap-horizontal"
      :label="$t('combat.otherActionsLabel')"
      class="asset-bg rounded-borders q-mb-md"
      header-class="text-caption text-grey-4"
    >
      <div class="q-pa-sm column q-gutter-sm">
        <q-card
          v-for="action in otherStanceActions"
          :key="action.id"
          flat
          bordered
          class="asset-bg q-pa-sm combat-action-card opacity-80"
        >
          <div class="row items-center justify-between no-wrap q-gutter-xs">
            <div class="row items-center q-gutter-xs">
              <q-icon :name="action.icon" color="grey-4" size="xs" />
              <span class="text-subtitle2 text-weight-bold">{{ $t(`combat.moves.${action.id}.name`) }}</span>
            </div>
          </div>
          <div class="text-caption text-grey-5 q-mb-xs">{{ $t(`combat.moves.${action.id}.desc`) }}</div>
          <div class="row q-gutter-xs">
            <q-btn
              v-for="stat in action.stats"
              :key="stat"
              size="xs"
              outline
              no-caps
              color="grey-4"
              @click="$emit('roll', action.id, stat)"
            >
              <span>{{ $t(`stats.${stat}`) }}</span>
              <q-badge color="grey-7" text-color="white" class="q-ml-xs text-weight-bold">{{ stats[stat] }}</q-badge>
            </q-btn>
          </div>
        </q-card>
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue';
import { IStats } from 'src/components/models';
import { COMBAT_ACTIONS } from './rules';
import { CombatMoveId, StatKey } from './types';

export default defineComponent({
  name: 'CombatActionsSection',
  props: {
    inControl: { type: Boolean, required: true },
    stats: { type: Object as PropType<IStats>, required: true },
    hasObjectives: { type: Boolean, default: false },
    targetObjectiveName: { type: String, default: '' },
  },
  emits: {
    roll: (moveId: CombatMoveId, stat: StatKey) => Boolean(moveId && stat),
  },
  setup(props) {
    const stanceActions = computed(() =>
      COMBAT_ACTIONS.filter((a) => (props.inControl ? a.when === 'control' : a.when === 'badSpot'))
    );
    const otherStanceActions = computed(() =>
      COMBAT_ACTIONS.filter((a) => (props.inControl ? a.when === 'badSpot' : a.when === 'control'))
    );
    const generalActions = computed(() => COMBAT_ACTIONS.filter((a) => a.when === 'always'));

    return {
      stanceActions,
      otherStanceActions,
      generalActions,
    };
  },
});
</script>

<style lang="scss" scoped>
.combat-action-card {
  &--control {
    border-left: 3px solid $positive;
  }

  &--bad-spot {
    border-left: 3px solid $negative;
  }
}

.opacity-80 {
  opacity: 0.85;
}
</style>

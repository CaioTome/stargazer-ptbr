<template>
  <div
    class="combat-header q-pa-sm rounded-borders q-mb-md"
    :class="inControl ? 'combat-header--control' : 'combat-header--bad-spot'"
  >
    <div class="row items-center justify-between q-col-gutter-sm">
      <!-- Left: Stance Toggle + Pending Next-Move Bonus -->
      <div class="col-12 col-sm-auto row items-center q-gutter-sm">
        <q-btn
          :color="inControl ? 'positive' : 'negative'"
          :text-color="inControl ? 'dark' : 'white'"
          :icon="inControl ? 'mdi-shield-check' : 'mdi-alert'"
          :label="inControl ? $t('combat.inControl') : $t('combat.inBadSpot')"
          unelevated
          class="text-weight-bold sf-header text-subtitle1"
          @click="$emit('toggle-control')"
        >
          <q-tooltip>{{ $t('combat.toggleStateTip') }}</q-tooltip>
        </q-btn>

        <span v-if="$q.screen.gt.xs" class="text-caption text-grey-4">
          {{ $t('combat.stateTapHint') }}
        </span>

        <q-chip
          v-if="pendingBonus > 0"
          dense
          color="info"
          text-color="dark"
          icon="mdi-plus-circle"
          class="text-weight-bold q-ma-none"
        >
          {{ $t('combat.pendingBonus', { n: pendingBonus }) }}
          <q-tooltip>{{ $t('combat.pendingBonusTip') }}</q-tooltip>
        </q-chip>

        <template v-for="cond in activeConditionKeys" :key="cond">
          <q-chip
            dense
            removable
            color="negative"
            text-color="white"
            icon="mdi-alert-circle"
            class="text-weight-bold q-ma-none"
            @remove="$emit('clear-condition', cond)"
          >
            {{ $t(`combat.conditions.${cond}`) }}
          </q-chip>
        </template>
      </div>

      <!-- Right: Adds + Journal Toggle + Global Roller -->
      <div class="col-12 col-sm-auto row items-center justify-end q-gutter-sm">
        <q-input
          :model-value="adds"
          @update:model-value="(v) => $emit('update:adds', Number(v) || 0)"
          type="number"
          dense
          outlined
          style="width: 88px"
          :prefix="adds > 0 ? '+' : undefined"
          :label="$t('roller.adds')"
        />

        <q-checkbox
          :model-value="logToJournal"
          @update:model-value="(v) => $emit('update:logToJournal', Boolean(v))"
          :label="$t('combat.logToJournal')"
          dense
        />

        <q-btn
          :outline="!rollerOpen"
          :unelevated="rollerOpen"
          dense
          color="primary"
          :text-color="rollerOpen ? 'dark' : undefined"
          icon="mdi-dice-6"
          :label="$q.screen.gt.xs ? $t('combat.toggleRoller') : undefined"
          @click="$emit('toggle-roller')"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue';
import { ITransientConditions } from 'src/components/models';

type ConditionKey = keyof ITransientConditions;

export default defineComponent({
  name: 'CombatHeader',
  props: {
    inControl: { type: Boolean, required: true },
    pendingBonus: { type: Number, default: 0 },
    adds: { type: Number, default: 0 },
    logToJournal: { type: Boolean, default: true },
    rollerOpen: { type: Boolean, default: false },
    transientConditions: { type: Object as PropType<ITransientConditions>, default: () => ({}) },
  },
  emits: ['toggle-control', 'update:adds', 'update:logToJournal', 'toggle-roller', 'clear-condition'],
  setup(props) {
    const activeConditionKeys = computed<ConditionKey[]>(() => {
      const c = props.transientConditions || {};
      const out: ConditionKey[] = [];
      if (c.dying) out.push('dying');
      if (c.unconscious) out.push('unconscious');
      if (c.reeling) out.push('reeling');
      return out;
    });
    return { activeConditionKeys };
  },
});
</script>

<style lang="scss" scoped>
.combat-header {
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &--control {
    background: rgba(163, 190, 140, 0.14);
    border: 1px solid rgba(163, 190, 140, 0.55);
  }

  &--bad-spot {
    background: rgba(191, 97, 106, 0.16);
    border: 1px solid rgba(191, 97, 106, 0.65);
  }
}
</style>


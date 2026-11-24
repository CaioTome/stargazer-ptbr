<template>
  <div class="resource-bar card-bg q-pa-sm rounded-borders q-mt-md">
    <div class="row items-center q-gutter-sm justify-between">
      <!-- Health -->
      <div
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': tracks.health.value <= 1 }"
      >
        <q-icon name="mdi-heart" color="negative" size="xs" class="q-mr-xs" />
        <span class="text-caption q-mr-xs">{{ $t('character.health') }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="tracks.health.value <= tracks.health.min"
          :aria-label="$t('combat.resources.decrease', { label: $t('character.health') })"
          @click="$emit('adjust-meter', 'health', -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{ tracks.health.value }}/{{ tracks.health.max }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="tracks.health.value >= tracks.health.max"
          :aria-label="$t('combat.resources.increase', { label: $t('character.health') })"
          @click="$emit('adjust-meter', 'health', 1)"
        />
        <q-badge v-if="activeImpacts.wounded || activeImpacts.permanentlyHarmed" color="negative" class="q-ml-xs">
          !
          <q-tooltip>
            {{
              [
                activeImpacts.wounded ? $t('impacts.items.Wounded') : '',
                activeImpacts.permanentlyHarmed ? $t('impacts.items.Permanently Harmed') : '',
              ]
                .filter(Boolean)
                .join(' · ')
            }}
          </q-tooltip>
        </q-badge>
      </div>

      <!-- Spirit -->
      <div
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': tracks.spirit.value <= 1 }"
      >
        <q-icon name="mdi-brain" color="info" size="xs" class="q-mr-xs" />
        <span class="text-caption q-mr-xs">{{ $t('character.spirit') }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="tracks.spirit.value <= tracks.spirit.min"
          :aria-label="$t('combat.resources.decrease', { label: $t('character.spirit') })"
          @click="$emit('adjust-meter', 'spirit', -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{ tracks.spirit.value }}/{{ tracks.spirit.max }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="tracks.spirit.value >= tracks.spirit.max"
          :aria-label="$t('combat.resources.increase', { label: $t('character.spirit') })"
          @click="$emit('adjust-meter', 'spirit', 1)"
        />
        <q-badge v-if="activeImpacts.shaken || activeImpacts.traumatized" color="negative" class="q-ml-xs">
          !
          <q-tooltip>
            {{
              [
                activeImpacts.shaken ? $t('impacts.items.Shaken') : '',
                activeImpacts.traumatized ? $t('impacts.items.Traumatized') : '',
              ]
                .filter(Boolean)
                .join(' · ')
            }}
          </q-tooltip>
        </q-badge>
      </div>

      <!-- Supply -->
      <div
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': tracks.supply.value === 0 }"
      >
        <q-icon name="mdi-package-variant-closed" color="warning" size="xs" class="q-mr-xs" />
        <span class="text-caption q-mr-xs">{{ $t('character.supply') }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="tracks.supply.value <= tracks.supply.min"
          :aria-label="$t('combat.resources.decrease', { label: $t('character.supply') })"
          @click="$emit('adjust-meter', 'supply', -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{ tracks.supply.value }}/{{ tracks.supply.max }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="tracks.supply.value >= tracks.supply.max"
          :aria-label="$t('combat.resources.increase', { label: $t('character.supply') })"
          @click="$emit('adjust-meter', 'supply', 1)"
        />
        <q-badge v-if="activeImpacts.unprepared" color="negative" class="q-ml-xs">
          !
          <q-tooltip>{{ $t('impacts.items.Unprepared') }}</q-tooltip>
        </q-badge>
      </div>

      <!-- Momentum -->
      <div
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': tracks.momentum.value < 0 }"
      >
        <q-icon name="mdi-fire" color="warning" size="xs" class="q-mr-xs" />
        <div class="column q-mr-xs" style="line-height: 1.1">
          <span class="text-caption">{{ $t('character.momentum') }}</span>
          <span class="text-grey-4" style="font-size: 0.65rem">
            {{ $t('combat.resources.maxShort') }} {{ tracks.momentum.max }} · {{ $t('combat.resources.resetShort') }}
            {{ tracks.momentum.reset }}
          </span>
        </div>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="tracks.momentum.value <= tracks.momentum.min"
          :aria-label="$t('combat.resources.decrease', { label: $t('character.momentum') })"
          @click="$emit('adjust-momentum', -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{
          tracks.momentum.value > 0 ? `+${tracks.momentum.value}` : tracks.momentum.value
        }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="tracks.momentum.value >= tracks.momentum.max"
          :aria-label="$t('combat.resources.increase', { label: $t('character.momentum') })"
          @click="$emit('adjust-momentum', 1)"
        />
      </div>

      <!-- Vehicles -->
      <div
        v-for="v in vehicles"
        :key="`veh-${v.assetIdx}`"
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': v.value <= 1 }"
      >
        <q-icon name="mdi-rocket-launch" color="primary" size="xs" class="q-mr-xs" />
        <span class="text-caption ellipsis q-mr-xs" style="max-width: 110px">
          {{ v.name }}
          <q-tooltip>{{ v.name }}</q-tooltip>
        </span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="v.value <= 0"
          :aria-label="$t('combat.resources.decrease', { label: v.name })"
          @click="$emit('adjust-asset', v.assetIdx, -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{ v.value }}/{{ v.max }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="v.value >= v.max"
          :aria-label="$t('combat.resources.increase', { label: v.name })"
          @click="$emit('adjust-asset', v.assetIdx, 1)"
        />
        <q-badge v-if="v.battered || v.cursed" color="negative" class="q-ml-xs">!</q-badge>
      </div>

      <!-- Companions -->
      <div
        v-for="c in companions"
        :key="`comp-${c.assetIdx}`"
        class="resource-pill row items-center no-wrap q-px-sm q-py-xs rounded-borders"
        :class="{ 'resource-pill--critical': c.value <= 1 }"
      >
        <q-icon name="mdi-paw" color="positive" size="xs" class="q-mr-xs" />
        <span class="text-caption ellipsis q-mr-xs" style="max-width: 110px">
          {{ c.name }}
          <q-tooltip>{{ c.name }}</q-tooltip>
        </span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="remove"
          :disable="c.value <= 0"
          :aria-label="$t('combat.resources.decrease', { label: c.name })"
          @click="$emit('adjust-asset', c.assetIdx, -1)"
        />
        <span class="q-mx-xs text-weight-bold">{{ c.value }}/{{ c.max }}</span>
        <q-btn
          flat
          dense
          round
          size="xs"
          icon="add"
          :disable="c.value >= c.max"
          :aria-label="$t('combat.resources.increase', { label: c.name })"
          @click="$emit('adjust-asset', c.assetIdx, 1)"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { ITracks } from 'src/components/models';
import { ISufferTarget, MeterKey } from './types';

interface IActiveImpacts {
  wounded: boolean;
  permanentlyHarmed: boolean;
  shaken: boolean;
  traumatized: boolean;
  unprepared: boolean;
  battered: boolean;
  cursed: boolean;
}

export default defineComponent({
  name: 'CombatResourceBar',
  props: {
    tracks: { type: Object as PropType<ITracks>, required: true },
    activeImpacts: { type: Object as PropType<IActiveImpacts>, required: true },
    vehicles: { type: Array as PropType<ISufferTarget[]>, default: () => [] },
    companions: { type: Array as PropType<ISufferTarget[]>, default: () => [] },
  },
  emits: {
    'adjust-meter': (meter: MeterKey, delta: number) => Boolean(meter) && typeof delta === 'number',
    'adjust-momentum': (delta: number) => typeof delta === 'number',
    'adjust-asset': (assetIdx: number, delta: number) => typeof assetIdx === 'number' && typeof delta === 'number',
  },
});
</script>

<style lang="scss" scoped>
.resource-bar {
  position: sticky;
  bottom: 0;
  z-index: 20;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.35);
}

.resource-pill {
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.12);

  &--critical {
    border-color: rgba(191, 97, 106, 0.85);
    background: rgba(191, 97, 106, 0.14);
  }
}
</style>


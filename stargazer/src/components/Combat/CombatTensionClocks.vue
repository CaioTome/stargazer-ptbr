<template>
  <div class="q-mt-md">
    <div class="row items-center justify-between q-mb-xs">
      <div class="row items-center q-gutter-xs">
        <q-icon name="mdi-clock-outline" color="warning" size="xs" />
        <span class="text-subtitle1 text-weight-bold sf-header">{{ $t('combat.tension.title') }}</span>
      </div>
      <div class="row items-center q-gutter-xs">
        <q-btn
          outline
          dense
          size="sm"
          color="warning"
          icon="add"
          :label="$t('combat.tension.add4')"
          @click="addClock(4)"
        />
        <q-btn
          outline
          dense
          size="sm"
          color="warning"
          icon="add"
          :label="$t('combat.tension.add6')"
          @click="addClock(6)"
        />
      </div>
    </div>

    <div class="row q-gutter-xs q-mb-sm items-center">
      <q-input
        v-model="newName"
        dense
        outlined
        class="col-grow"
        :label="$t('combat.tension.namePlaceholder')"
        @keyup.enter="addClock(4)"
      />
      <q-select
        v-model="newMode"
        :options="modeOpts"
        map-options
        emit-value
        dense
        outlined
        style="min-width: 155px"
        :label="$t('combat.tension.modeLabel')"
      />
    </div>

    <div
      v-if="clocks.length === 0"
      class="text-caption text-grey-5 q-pa-sm text-center rounded-borders"
      style="border: 1px dashed rgba(255, 255, 255, 0.14)"
    >
      {{ $t('combat.tension.emptyHint') }}
    </div>

    <div class="column q-gutter-sm">
      <q-card
        v-for="clock in clocks"
        :key="clock.id"
        flat
        bordered
        class="asset-bg q-pa-sm"
        :class="{ 'tension-clock--full': clock.filled >= clock.segments }"
      >
        <div class="row items-center no-wrap q-gutter-sm">
          <!-- Clickable Segmented SVG Clock -->
          <div
            class="tension-svg-wrap cursor-pointer col-auto"
            role="button"
            tabindex="0"
            :aria-label="$t('combat.tension.advanceTip')"
            @click="onCircleClick(clock)"
            @keyup.enter="onCircleClick(clock)"
          >
            <svg viewBox="0 0 64 64" width="52" height="52">
              <path
                v-for="seg in clock.segments"
                :key="seg"
                :d="segmentPath(32, 32, 28, seg - 1, clock.segments)"
                :fill="seg <= clock.filled ? (clock.filled >= clock.segments ? '#bf616a' : '#ebcb8b') : 'rgba(255,255,255,0.08)'"
                stroke="#1d2229"
                stroke-width="2"
              />
              <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" />
            </svg>
            <q-tooltip>{{ $t('combat.tension.advanceTip') }}</q-tooltip>
          </div>

          <div class="col min-w-0">
            <div class="row items-center justify-between no-wrap q-gutter-xs">
              <span class="text-subtitle2 text-weight-bold ellipsis">{{ clock.name }}</span>
              <div class="row items-center q-gutter-xs col-auto">
                <q-badge :color="clock.filled >= clock.segments ? 'negative' : 'warning'" :text-color="clock.filled >= clock.segments ? 'white' : 'dark'">
                  {{ clock.filled }}/{{ clock.segments }}
                </q-badge>
                <q-btn
                  flat
                  dense
                  round
                  size="xs"
                  icon="remove"
                  :disable="clock.filled <= 0"
                  @click="$emit('advance', clock.id, -1)"
                />
                <q-btn
                  flat
                  dense
                  round
                  size="xs"
                  icon="add"
                  :disable="clock.filled >= clock.segments"
                  @click="$emit('advance', clock.id, 1)"
                />
                <q-btn
                  v-if="editMode"
                  flat
                  dense
                  round
                  size="xs"
                  color="negative"
                  icon="delete"
                  @click="$emit('remove', clock.id)"
                />
              </div>
            </div>

            <div class="row items-center q-gutter-xs q-mt-xs">
              <q-select
                :model-value="clock.mode"
                :options="modeOpts"
                map-options
                emit-value
                dense
                borderless
                class="text-caption col-auto"
                @update:model-value="(val) => $emit('update-mode', clock.id, val)"
              />
              <q-btn
                v-if="clock.filled > 0"
                flat
                dense
                size="xs"
                color="grey-4"
                icon="mdi-refresh"
                :label="$t('combat.tension.reset')"
                @click="$emit('advance', clock.id, -clock.filled)"
              />
            </div>

            <div v-if="clock.filled >= clock.segments" class="text-caption text-negative text-weight-bold q-mt-xs">
              <q-icon name="mdi-alert" class="q-mr-xs" />
              {{ $t('combat.tension.threatTriggered') }}
            </div>
          </div>
        </div>
      </q-card>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ICombatTensionClock, TensionClockMode } from 'src/components/models';

export default defineComponent({
  name: 'CombatTensionClocks',
  props: {
    clocks: { type: Array as PropType<ICombatTensionClock[]>, default: () => [] },
    editMode: { type: Boolean, default: false },
  },
  emits: {
    add: (segments: 4 | 6, mode: TensionClockMode, name: string) =>
      (segments === 4 || segments === 6) && Boolean(mode) && typeof name === 'string',
    remove: (id: string) => Boolean(id),
    advance: (id: string, delta: number) => Boolean(id) && typeof delta === 'number',
    'update-mode': (id: string, mode: TensionClockMode) => Boolean(id && mode),
  },
  setup(_, { emit }) {
    const { t } = useI18n();
    const newName = ref('');
    const newMode = ref<TensionClockMode>('onFailOrWeak');

    const modeOpts = computed(() => [
      { label: t('combat.tension.modes.manual'), value: 'manual' as TensionClockMode },
      { label: t('combat.tension.modes.onFailOrWeak'), value: 'onFailOrWeak' as TensionClockMode },
      { label: t('combat.tension.modes.rollEachAction'), value: 'rollEachAction' as TensionClockMode },
    ]);

    const addClock = (segments: 4 | 6): void => {
      emit('add', segments, newMode.value, newName.value);
      newName.value = '';
    };

    const onCircleClick = (clock: ICombatTensionClock): void => {
      if (clock.filled >= clock.segments) {
        emit('advance', clock.id, -clock.filled);
      } else {
        emit('advance', clock.id, 1);
      }
    };

    const segmentPath = (cx: number, cy: number, r: number, index: number, total: number): string => {
      const startAngle = ((index * 360) / total - 90) * (Math.PI / 180);
      const endAngle = (((index + 1) * 360) / total - 90) * (Math.PI / 180);
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = 360 / total > 180 ? 1 : 0;
      return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    };

    return {
      newName,
      newMode,
      modeOpts,
      addClock,
      onCircleClick,
      segmentPath,
    };
  },
});
</script>

<style lang="scss" scoped>
.tension-clock--full {
  border-color: $negative;
  background: rgba(191, 97, 106, 0.12);
}

.tension-svg-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.min-w-0 {
  min-width: 0;
}
</style>

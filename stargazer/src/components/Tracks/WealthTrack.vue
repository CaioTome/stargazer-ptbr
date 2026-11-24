<template>
  <div class="q-pa-sm card-bg rounded-borders">
    <div class="row items-center justify-between q-mb-xs">
      <span class="text-h5 sf-header">{{ $t('character.wealth') }}</span>
    </div>

    <div class="row no-wrap items-center justify-between overflow-auto">
      <q-btn icon="remove" flat dense :size="btnSize" @click="decrement" />
      <q-btn
        v-for="(value, index) in data.boxes"
        :key="`w-${index}`"
        flat
        dense
        :size="btnSize"
        :icon="boxIcon(value)"
        @click="toggleBox(index)"
      />
      <q-btn icon="add" flat dense :size="btnSize" @click="increment" />
    </div>

    <div class="row justify-center items-center q-mt-xs">
      <q-btn-toggle
        dense
        flat
        :size="btnSize"
        v-model="data.difficulty"
        :options="diffOpts"
        @update:modelValue="updateValue"
      />
      <q-btn :icon="notesIcon" flat dense :size="btnSize" @click="showNotes = !showNotes" />
    </div>

    <div v-if="showNotes" class="q-mt-sm">
      <i-input v-model="data.notes" autogrow :label="$t('common.notes')" @update:modelValue="updateValue" />
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';

import { IWealthTrack } from 'src/components/models';
import { boxIcon } from 'src/lib/tracks';
import IInput from 'src/components/Widgets/IInput.vue';

const WEALTH_TICKS: Record<number, number> = {
  1: 1, // Troublesome
  2: 2, // Dangerous
  3: 4, // Formidable
  4: 8, // Extreme
  5: 12, // Epic
};

export default defineComponent({
  name: 'WealthTrack',
  components: { IInput },
  props: {
    modelValue: {
      type: Object as PropType<IWealthTrack>,
      required: true,
    },
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    const data = ref(props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = props.modelValue),
      { deep: true }
    );

    const updateValue = () => ctx.emit('update:modelValue', data.value);

    const toggleBox = (index: number) => {
      data.value.boxes[index] = data.value.boxes[index] >= 4 ? 0 : data.value.boxes[index] + 1;
      updateValue();
    };

    const increment = () => {
      let ticks = WEALTH_TICKS[data.value.difficulty] || 1;
      const arr = data.value.boxes;

      for (let i = 0; i < arr.length && ticks > 0; i++) {
        while (arr[i] < 4 && ticks > 0) {
          arr[i]++;
          ticks--;
        }
      }
      updateValue();
    };

    const decrement = () => {
      let ticks = WEALTH_TICKS[data.value.difficulty] || 1;
      const arr = data.value.boxes;

      for (let i = arr.length - 1; i >= 0 && ticks > 0; i--) {
        while (arr[i] > 0 && ticks > 0) {
          arr[i]--;
          ticks--;
        }
      }
      updateValue();
    };

    const { t } = useI18n();
    const diffOpts = computed(() => [
      { label: t('tracks.difficulty.1'), value: 1 },
      { label: t('tracks.difficulty.2'), value: 2 },
      { label: t('tracks.difficulty.3'), value: 3 },
      { label: t('tracks.difficulty.4'), value: 4 },
      { label: t('tracks.difficulty.5'), value: 5 },
    ]);

    const $q = useQuasar();
    const btnSize = computed(() => ($q.screen.lt.sm ? 'sm' : 'md'));

    const showNotes = ref(false);
    const notesIcon = computed(() => (showNotes.value ? 'mdi-note' : 'mdi-note-outline'));
    if (data.value.notes === undefined) {
      data.value.notes = '';
    }

    return {
      data,
      btnSize,
      diffOpts,
      boxIcon,
      toggleBox,
      increment,
      decrement,
      showNotes,
      notesIcon,
      updateValue,
    };
  },
});
</script>

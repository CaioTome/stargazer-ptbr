<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.star(data.description)}`"
      header-class="star-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Star')"
    >
      <div class="row q-mb-sm" v-if="controls">
        <controls class="col" @move="$emit('move', $event)" />
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col-grow" :label="$t('common.name')" v-model="data.name" />
        <q-btn class="col-shrink" v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
      </div>
      <q-select
        class="q-mb-sm"
        :label="$t('common.description')"
        v-model="data.description"
        :options="filteredStarOpts"
        use-input
        fill-input
        hide-selected
        new-value-mode="add-unique"
        input-debounce="0"
        dense
        standout="bg-blue-grey text-white"
        :input-style="{ color: '#ECEFF4' }"
        @filter="filterStars"
        @input-value="onStarInput"
      />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { IStar } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';

import IInput from '../Widgets/IInput.vue';
import Controls from './Controls.vue';

const STAR_TYPE_KEYS = [
  'red',
  'orange',
  'yellow',
  'blue',
  'young',
  'white',
  'corrupted',
  'neutron',
  'binary',
  'blackHole',
  'artificial',
  'unstable',
  'hypergiant',
] as const;

export default defineComponent({
  components: { IInput, Controls },
  name: 'SStar',
  props: {
    modelValue: {
      type: Object as PropType<IStar>,
      required: true,
    },
    controls: {
      type: Boolean,
    },
  },
  emits: ['update:modelValue', 'delete', 'move'],
  setup(props, { emit }) {
    const data = ref(props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = props.modelValue),
      { deep: true }
    );
    watch(
      () => data.value,
      () => emit('update:modelValue', data.value),
      { deep: true }
    );

    const config = useConfig();
    const { t } = useI18n();
    const starTypeOpts = computed(() => STAR_TYPE_KEYS.map((k) => t(`sector.starTypes.${k}`)));
    const filteredStarOpts = ref<string[]>(starTypeOpts.value);

    const filterStars = (val: string, update: (fn: () => void) => void) => {
      update(() => {
        const needle = (val || '').toLowerCase();
        filteredStarOpts.value = needle
          ? starTypeOpts.value.filter((v) => v.toLowerCase().includes(needle))
          : starTypeOpts.value;
      });
    };

    const onStarInput = (val: string) => {
      data.value.description = val;
    };

    return { data, config, icon, filteredStarOpts, filterStars, onStarInput };
  },
});
</script>

<style lang="sass">
.star-header
  background-color: $star
  text-shadow: 1px 1px 1px $dark-page
</style>

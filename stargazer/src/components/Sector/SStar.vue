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

      <div class="row q-gutter-sm q-mb-sm items-center">
        <name-input kind="star" class="col-grow" :label="$t('common.name')" v-model="data.name" />
        <q-btn class="col-shrink" icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
          <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
        </q-btn>
        <q-btn class="col-shrink" v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
      </div>
      <div class="row q-gutter-sm items-center q-mb-sm">
        <q-select
          class="col-grow"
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
        <q-btn class="col-shrink" icon="mdi-dice-6" flat dense @click="rerollDescription">
          <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
        </q-btn>
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { IStar } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { generateStar } from 'src/lib/generators';
import * as oracle from 'src/lib/oracles';

import NameInput from '../Widgets/NameInput.vue';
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
  components: { NameInput, Controls },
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

    const rerollDescription = () => {
      data.value.description = oracle.roll('Starforged/Oracles/Space/Stellar_Object');
    };

    const rerollCard = () => {
      const next = generateStar();
      data.value.name = next.name;
      data.value.description = next.description;
    };

    return {
      data,
      config,
      icon,
      filteredStarOpts,
      filterStars,
      onStarInput,
      rerollDescription,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.star-header
  background-color: $star
  text-shadow: 1px 1px 1px $dark-page
</style>

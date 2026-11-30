<template>
  <q-expansion-item
    :icon="`img:${icon.sighting(data.name)}`"
    header-class="sighting-header rounded-borders q-mb-sm"
    :label="data.name"
    :caption="$t('enums.sectorItem.Sighting')"
  >
    <div class="row q-mb-sm" v-if="controls">
      <controls class="col" @move="$emit('move', $event)" />
    </div>

    <div class="row q-gutter-sm q-mb-sm items-center">
      <i-input class="col-grow" :label="$t('common.name')" v-model="data.name">
        <template v-slot:append>
          <q-btn flat dense icon="mdi-dice-6" @click="rerollSighting">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </template>
      </i-input>
      <q-btn class="col-shrink" icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
        <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
      </q-btn>
      <q-btn class="col-shrink" v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
    </div>
    <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
  </q-expansion-item>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch } from 'vue';

import { ERegion, ISighting } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import * as oracle from 'src/lib/oracles';
import { generateSighting } from 'src/lib/generators';

import IInput from '../Widgets/IInput.vue';
import Controls from './Controls.vue';

export default defineComponent({
  components: { IInput, Controls },
  name: 'Sighting',
  props: {
    modelValue: {
      type: Object as PropType<ISighting>,
      required: true,
    },
    controls: {
      type: Boolean,
    },
    region: {
      type: String,
      default: ERegion.Terminus,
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

    const rerollSighting = () => {
      const reg = props.region || ERegion.Terminus;
      data.value.name = oracle.roll(`Starforged/Oracles/Space/Sighting/${reg}`);
    };

    const rerollCard = () => {
      const next = generateSighting(props.region);
      data.value.name = next.name;
      data.value.notes = next.notes;
    };

    return {
      data,
      config,
      icon,
      rerollSighting,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.sighting-header
  background-color: $sighting
  text-shadow: 1px 1px 1px $dark-page
</style>

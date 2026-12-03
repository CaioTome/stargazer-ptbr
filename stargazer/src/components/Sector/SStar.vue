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
      <oracle-field-input
        class="q-mb-sm"
        :label="$t('common.description')"
        v-model="data.description"
        oracle-id="Starforged/Oracles/Space/Stellar_Object"
      />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch } from 'vue';

import { IStar } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { generateStar } from 'src/lib/generators';

import NameInput from '../Widgets/NameInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';
import Controls from './Controls.vue';

export default defineComponent({
  components: { NameInput, OracleFieldInput, Controls },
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

    const rerollCard = () => {
      const next = generateStar();
      data.value.name = next.name;
      data.value.description = next.description;
    };

    return {
      data,
      config,
      icon,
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

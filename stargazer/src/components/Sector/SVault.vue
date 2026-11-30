<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.vault()}`"
      header-class="vault-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Vault')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm items-center no-wrap">
        <i-input class="col-grow" :label="$t('common.name')" v-model="data.name" />
        <q-select
          class="col-shrink"
          :label="$t('common.type')"
          v-model="data.location"
          :options="locOpts"
          map-options
          emit-value
          standout="bg-blue-grey text-white"
          :input-style="{ color: '#ECEFF4' }"
          dense
        />
        <q-btn class="col-shrink" icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
          <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
        </q-btn>
        <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
      </div>

      <div class="row q-gutter-sm q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.scale')" v-model="data.scale">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('scale')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.form')" v-model="data.form">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('form')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.shape')" v-model="data.shape">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('shape')" />
          </template>
        </i-input>
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.scale')" v-model="data.scale">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('scale')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.form')" v-model="data.form">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('form')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.shape')" v-model="data.shape">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('shape')" />
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.material')" v-model="data.material">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('material')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.purpose')" v-model="data.purpose">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('purpose')" />
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.outerFirstLook')" v-model="data.outerFirstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('outerFirstLook')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.innerFirstLook')" v-model="data.innerFirstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('innerFirstLook')" />
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, PropType, watch } from 'vue';

import { IVault, ESLocation } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { generateVault } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';

type VaultField = 'scale' | 'form' | 'shape' | 'material' | 'purpose' | 'outerFirstLook' | 'innerFirstLook';

export default defineComponent({
  components: { IInput, Controls },
  name: 'SVault',
  props: {
    modelValue: {
      type: Object as PropType<IVault>,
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
    const locOpts = computed(() => enumOptions(Object.values(ESLocation), 'enums.location'));

    const rerollField = (field: VaultField) => {
      switch (field) {
        case 'scale':
          data.value.scale = oracle.roll('Starforged/Oracles/Vaults/Scale');
          break;
        case 'form':
          data.value.form = oracle.roll('Starforged/Oracles/Vaults/Form');
          break;
        case 'shape':
          data.value.shape = oracle.roll('Starforged/Oracles/Vaults/Shape');
          break;
        case 'material':
          data.value.material = oracle.roll('Starforged/Oracles/Vaults/Material');
          break;
        case 'purpose':
          data.value.purpose = oracle.roll('Starforged/Oracles/Vaults/Sanctum/Purpose');
          break;
        case 'outerFirstLook':
          data.value.outerFirstLook = oracle.roll('Starforged/Oracles/Vaults/Outer_First_Look');
          break;
        case 'innerFirstLook':
          data.value.innerFirstLook = oracle.roll('Starforged/Oracles/Vaults/Interior/First_Look');
          break;
      }
    };

    const rerollCard = () => {
      const next = generateVault();
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      ESLocation,
      locOpts,
      icon,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.vault-header
  background-color: $vault
  text-shadow: 1px 1px 1px $dark-page
</style>

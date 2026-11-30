<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.derelict()}`"
      header-class="derelict-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Derelict')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm items-center no-wrap">
        <i-input class="col" :label="$t('common.name')" v-model="data.name" />
        <q-select
          class="col"
          :label="$t('common.location')"
          v-model="data.location"
          :options="locOpts"
          map-options
          emit-value
          standout="bg-blue-grey text-white"
          :input-style="{ color: '#ECEFF4' }"
          dense
        />
        <q-select
          class="col"
          :label="$t('common.type')"
          v-model="data.type"
          :options="typeOpts"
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

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.condition')" v-model="data.condition">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('condition')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.outerFirstLook')" v-model="data.outerFirstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('outerFirstLook')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm items-center">
        <i-input class="col" :label="$t('oracles.fields.innerFirstLook')" v-model="data.innerFirstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('innerFirstLook')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <div class="col row no-wrap items-center q-gutter-xs">
          <q-select
            class="col"
            :label="$t('oracles.fields.currentZone')"
            v-model="data.currentZone"
            :options="zoneOpts"
            map-options
            emit-value
            standout="bg-blue-grey text-white"
            :input-style="{ color: '#ECEFF4' }"
            dense
          />
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('zone')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </div>
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.area')" v-model="data.explore.area">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('area')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.feature')" v-model="data.explore.feature">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('feature')" />
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.peril')" v-model="data.explore.peril">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('peril')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.opportunity')" v-model="data.explore.opportunity">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('opportunity')" />
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { IDerelict, ESLocation, EDerelictType, EDerelictZone } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { generateDerelict } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';

type DerelictField = 'condition' | 'outerFirstLook' | 'innerFirstLook' | 'zone' | 'area' | 'feature' | 'peril' | 'opportunity';

export default defineComponent({
  components: { IInput, Controls },
  name: 'SDerelict',
  props: {
    modelValue: {
      type: Object as PropType<IDerelict>,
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
    const typeOpts = computed(() => enumOptions(Object.values(EDerelictType), 'enums.derelictType'));
    const zoneOpts = computed(() => enumOptions(Object.values(EDerelictZone), 'enums.derelictZone'));

    const rerollField = (field: DerelictField) => {
      const zone = data.value.currentZone || EDerelictZone.Access;
      const zoneCat = `Starforged/Oracles/Derelicts/${zone}`;
      switch (field) {
        case 'condition':
          data.value.condition = oracle.roll('Starforged/Oracles/Derelicts/Condition');
          break;
        case 'outerFirstLook':
          data.value.outerFirstLook = oracle.roll('Starforged/Oracles/Derelicts/Outer_First_Look');
          break;
        case 'innerFirstLook':
          data.value.innerFirstLook = oracle.roll('Starforged/Oracles/Derelicts/Inner_First_Look');
          break;
        case 'zone': {
          const zRoll = oracle.rollDetailed(`Starforged/Oracles/Derelicts/Zones/${data.value.type || EDerelictType.Starship}`);
          const tail = zRoll.linkTarget.split('/').pop() as EDerelictZone;
          if (Object.values(EDerelictZone).includes(tail)) {
            data.value.currentZone = tail;
          }
          const nextZoneCat = `Starforged/Oracles/Derelicts/${data.value.currentZone}`;
          data.value.explore.area = oracle.roll(`${nextZoneCat}/Area`);
          data.value.explore.feature = oracle.roll(`${nextZoneCat}/Feature`);
          data.value.explore.peril = oracle.roll(`${nextZoneCat}/Peril`);
          data.value.explore.opportunity = oracle.roll(`${nextZoneCat}/Opportunity`);
          break;
        }
        case 'area':
          data.value.explore.area = oracle.roll(`${zoneCat}/Area`);
          break;
        case 'feature':
          data.value.explore.feature = oracle.roll(`${zoneCat}/Feature`);
          break;
        case 'peril':
          data.value.explore.peril = oracle.roll(`${zoneCat}/Peril`);
          break;
        case 'opportunity':
          data.value.explore.opportunity = oracle.roll(`${zoneCat}/Opportunity`);
          break;
      }
    };

    const rerollCard = () => {
      const next = generateDerelict();
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      ESLocation,
      EDerelictType,
      locOpts,
      typeOpts,
      zoneOpts,
      icon,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.derelict-header
  background-color: $derelict
  text-shadow: 1px 1px 1px $dark-page
</style>

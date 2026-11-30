<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.settlement()}`"
      header-class="settlement-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Settlement')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm items-center no-wrap">
        <name-input kind="settlement" class="col-grow" :label="$t('common.name')" v-model="data.name" />
        <q-select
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

      <div class="row q-gutter-sm justify-between q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.authority')" v-model="data.authority">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('authority')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <div class="col row no-wrap items-center q-gutter-xs">
          <q-select
            class="col"
            :label="$t('oracles.fields.population')"
            v-model="data.population"
            :options="popOpts"
            map-options
            emit-value
            standout="bg-blue-grey text-white"
            :input-style="{ color: '#ECEFF4' }"
            dense
          />
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('population')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </div>
        <i-input class="col" :label="$t('faction.projects')" v-model="data.projects">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('projects')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>
      <div v-else>
        <div class="row q-gutter-sm justify-between q-mb-sm">
          <i-input class="col" :label="$t('oracles.fields.authority')" v-model="data.authority">
            <template v-slot:append>
              <q-btn flat dense icon="mdi-dice-6" @click="rerollField('authority')" />
            </template>
          </i-input>
          <div class="col row no-wrap items-center q-gutter-xs">
            <q-select
              class="col"
              :label="$t('oracles.fields.population')"
              v-model="data.population"
              :options="popOpts"
              map-options
              emit-value
              standout="bg-blue-grey text-white"
              :input-style="{ color: '#ECEFF4' }"
              dense
            />
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('population')" />
          </div>
        </div>

        <i-input class="q-mb-sm" :label="$t('faction.projects')" v-model="data.projects">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('projects')" />
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm justify-between q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.initialContact')" v-model="data.initialContact">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('initialContact')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.initialContact')" v-model="data.initialContact">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('initialContact')" />
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('oracles.fields.trouble')" v-model="data.trouble">
        <template v-slot:append>
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('trouble')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </template>
      </i-input>
      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { ISettlement, ESLocation, ESettPop, ERegion } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { generateSettlement } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';

type SettlementField = 'authority' | 'population' | 'projects' | 'firstLook' | 'initialContact' | 'trouble';

export default defineComponent({
  components: { IInput, NameInput, Controls },
  name: 'SSettlement',
  props: {
    modelValue: {
      type: Object as PropType<ISettlement>,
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
    const locOpts = computed(() => enumOptions(Object.values(ESLocation), 'enums.location'));
    const popOpts = computed(() => enumOptions(Object.values(ESettPop), 'enums.settPop'));

    const rerollField = (field: SettlementField) => {
      const reg = props.region || ERegion.Terminus;
      switch (field) {
        case 'authority':
          data.value.authority = oracle.roll('Starforged/Oracles/Settlements/Authority');
          break;
        case 'population': {
          const canon = oracle.rollDetailed(`Starforged/Oracles/Settlements/Population/${reg}`).canonical;
          if (Object.values(ESettPop).includes(canon as ESettPop)) {
            data.value.population = canon;
          }
          break;
        }
        case 'projects':
          data.value.projects = oracle.roll('Starforged/Oracles/Settlements/Projects');
          break;
        case 'firstLook':
          data.value.firstLook = oracle.roll('Starforged/Oracles/Settlements/First_Look');
          break;
        case 'initialContact':
          data.value.initialContact = oracle.roll('Starforged/Oracles/Settlements/Initial_Contact');
          break;
        case 'trouble':
          data.value.trouble = oracle.roll('Starforged/Oracles/Settlements/Trouble');
          break;
      }
    };

    const rerollCard = () => {
      const next = generateSettlement(props.region);
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      ESLocation,
      ESettPop,
      locOpts,
      popOpts,
      icon,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.settlement-header
  background-color: $settlement
  text-shadow: 1px 1px 1px $dark-page
</style>

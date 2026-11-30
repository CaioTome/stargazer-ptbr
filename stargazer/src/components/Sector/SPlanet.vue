<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.planet(data.type)}`"
      header-class="planet-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Planet')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm items-center no-wrap">
        <name-input kind="planet" :planet-class="data.type" class="col-grow" :label="$t('common.name')" v-model="data.name" />
        <q-select
          :label="$t('common.type')"
          v-model="data.type"
          :options="planetClassOpts"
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

      <i-input class="q-mb-sm" :label="$t('common.description')" v-model="data.description" autogrow>
        <template v-slot:append>
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('description')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </template>
      </i-input>

      <div class="row q-gutter-sm justify-between q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.atmosphere')" v-model="data.atmosphere">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('atmosphere')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.settlements')" v-model="data.settlements">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('settlements')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.life')" v-model="data.life">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('life')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>
      <div v-else>
        <div class="row q-gutter-sm justify-between q-mb-sm">
          <i-input class="col" :label="$t('oracles.fields.atmosphere')" v-model="data.atmosphere">
            <template v-slot:append>
              <q-btn flat dense icon="mdi-dice-6" @click="rerollField('atmosphere')" />
            </template>
          </i-input>
          <i-input class="col" :label="$t('oracles.fields.settlements')" v-model="data.settlements">
            <template v-slot:append>
              <q-btn flat dense icon="mdi-dice-6" @click="rerollField('settlements')" />
            </template>
          </i-input>
        </div>

        <i-input class="q-mb-sm" :label="$t('oracles.fields.life')" v-model="data.life">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('life')" />
          </template>
        </i-input>
      </div>

      <i-input v-if="data.type == EPClass.Vital" class="q-mb-sm" :label="$t('oracles.fields.diversity')" v-model="data.diversity">
        <template v-slot:append>
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('diversity')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </template>
      </i-input>
      <i-input v-if="data.type == EPClass.Vital" class="q-mb-sm" :label="$t('oracles.fields.biomes')" v-model="data.biomes">
        <template v-slot:append>
          <q-btn flat dense icon="mdi-dice-6" @click="rerollField('biomes')">
            <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
          </q-btn>
        </template>
      </i-input>

      <div class="row q-gutter-sm q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.observedFromSpace')" v-model="data.observed">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('observed')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.planetsideFeatures')" v-model="data.feature">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('feature')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.observedFromSpace')" v-model="data.observed">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('observed')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.planetsideFeatures')" v-model="data.feature">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('feature')" />
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { IPlanet, EPClass, ERegion } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { generatePlanet } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';

type PlanetField = 'description' | 'atmosphere' | 'settlements' | 'life' | 'diversity' | 'biomes' | 'observed' | 'feature';

export default defineComponent({
  components: { IInput, NameInput, Controls },
  name: 'SPlanet',
  props: {
    modelValue: {
      type: Object as PropType<IPlanet>,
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
    const planetClassOpts = computed(() => enumOptions(Object.values(EPClass), 'enums.planetClass'));

    const rerollField = (field: PlanetField) => {
      const base = `Starforged/Oracles/Planets/${data.value.type || EPClass.Rocky}`;
      const reg = props.region || ERegion.Terminus;
      switch (field) {
        case 'description':
          data.value.description = oracle.description(base);
          break;
        case 'atmosphere':
          data.value.atmosphere = oracle.roll(`${base}/Atmosphere`);
          break;
        case 'settlements':
          data.value.settlements = oracle.roll(`${base}/Settlements/${reg}`);
          break;
        case 'life':
          data.value.life = oracle.roll(`${base}/Life`);
          break;
        case 'diversity':
          data.value.diversity = oracle.roll(`${base}/Diversity`);
          break;
        case 'biomes':
          data.value.biomes = oracle.roll(`${base}/Biomes`);
          break;
        case 'observed':
          data.value.observed = oracle.roll(`${base}/Observed_From_Space`);
          break;
        case 'feature':
          data.value.feature = oracle.roll(`${base}/Feature`);
          break;
      }
    };

    const rerollCard = () => {
      const next = generatePlanet(props.region);
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      EPClass,
      planetClassOpts,
      icon,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.planet-header
  background-color: $planet
  text-shadow: 1px 1px 1px $dark-page
</style>

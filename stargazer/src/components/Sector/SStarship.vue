<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.starship()}`"
      header-class="starship-header sf-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('oracles.categories.starship')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm no-wrap items-center">
        <name-input kind="starship" class="col" :label="$t('common.name')" v-model="data.name" />
        <i-input class="col" :label="$t('oracles.fields.class')" v-model="data.class">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('class')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.fleet')" v-model="data.fleet">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('fleet')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <q-select
          v-if="$q.screen.gt.sm"
          class="col"
          :label="$t('oracles.categories.faction')"
          v-model="faction"
          :options="campaignFactionOpts"
          map-options
          emit-value
          dense
          standout
        />
        <q-btn class="col-shrink" icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
          <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
        </q-btn>
        <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
      </div>

      <div class="row q-gutter-sm q-mb-sm items-baseline" v-if="$q.screen.lt.md">
        <i-input class="col" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')" />
          </template>
        </i-input>
        <q-select class="col" :label="$t('oracles.categories.faction')" v-model="faction" :options="campaignFactionOpts" map-options emit-value dense standout />
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm">
        <i-input class="col" :label="$t('oracles.fields.initialContact')" v-model="data.initialContact">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('initialContact')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.mission')" v-model="data.mission">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('mission')">
              <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
            </q-btn>
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch, computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { ERegion, IStarship } from '../models';

import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import * as oracle from 'src/lib/oracles';
import { generateStarship } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';

type StarshipField = 'class' | 'fleet' | 'firstLook' | 'initialContact' | 'mission';

export default defineComponent({
  components: { IInput, NameInput, Controls },
  name: 'SStarship',
  props: {
    modelValue: {
      type: Object as PropType<IStarship>,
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

    const { t } = useI18n();

    const faction = computed({
      get(): string {
        if (!data.value.factionId) {
          return '';
        }
        return useCampaign().data.factions.some((x) => x.id === data.value.factionId)
          ? data.value.factionId
          : '';
      },

      set(value: string) {
        data.value.factionId = value || '';
      },
    });

    const campaignFactionOpts = computed((): Array<{ label: string; value: string }> => [
      { label: t('common.none'), value: '' },
      ...useCampaign().data.factions.map((x) => ({ label: x.name, value: x.id })),
    ]);

    if (data.value.factionId === undefined) data.value.factionId = '';

    const rerollField = (field: StarshipField) => {
      const reg = props.region || ERegion.Terminus;
      switch (field) {
        case 'class':
          data.value.class = oracle.roll('Starforged/Oracles/Starships/Type');
          break;
        case 'fleet':
          data.value.fleet = oracle.roll('Starforged/Oracles/Starships/Fleet');
          break;
        case 'firstLook':
          data.value.firstLook = oracle.roll('Starforged/Oracles/Starships/First_Look');
          break;
        case 'initialContact':
          data.value.initialContact = oracle.roll('Starforged/Oracles/Starships/Initial_Contact');
          break;
        case 'mission':
          data.value.mission = oracle.roll(`Starforged/Oracles/Starships/Mission/${reg}`);
          break;
      }
    };

    const rerollCard = () => {
      const next = generateStarship(props.region);
      Object.assign(data.value, next, {
        factionId: data.value.factionId,
        notes: data.value.notes,
      });
    };

    const config = useConfig();
    return {
      data,
      config,
      icon,
      faction,
      campaignFactionOpts,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.starship-header
  background-color: $ship
  text-shadow: 1px 1px 1px $dark-page
</style>

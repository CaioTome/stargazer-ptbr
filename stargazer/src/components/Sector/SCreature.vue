<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.creature(data.form)}`"
      header-class="creature-header rounded-borders q-mb-sm"
      :label="data.name"
      :caption="$t('enums.sectorItem.Creature')"
    >
      <controls v-if="controls" @move="$emit('move', $event)" />
      <div class="row q-gutter-sm q-mb-sm items-center no-wrap">
        <i-input class="col" :label="$t('common.name')" v-model="data.name" />
        <i-input class="col" :label="$t('oracles.fields.scale')" v-model="data.scale">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('scale')" />
          </template>
        </i-input>
        <q-select
          class="col"
          :label="$t('oracles.fields.environment')"
          v-model="data.environment"
          :options="envOpts"
          map-options
          emit-value
          standout="bg-blue-grey text-white"
          :input-style="{ color: '#ECEFF4' }"
          dense
        />
        <q-btn class="col-shrink" icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
          <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
        </q-btn>
        <q-btn class="col-shrink" v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
      </div>

      <div class="row q-gutter-sm q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.form')" v-model="data.form">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('form')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')" />
          </template>
        </i-input>
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.form')" v-model="data.form">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('form')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.firstLook')" v-model="data.firstLook">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('firstLook')" />
          </template>
        </i-input>
      </div>

      <div class="row q-gutter-sm q-mb-sm" v-if="$q.screen.gt.xs">
        <i-input class="col" :label="$t('oracles.fields.observedBehaviour')" v-model="data.behaviour">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('behaviour')" />
          </template>
        </i-input>
        <i-input class="col" :label="$t('oracles.fields.revealedAspect')" v-model="data.aspect">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('aspect')" />
          </template>
        </i-input>
      </div>
      <div v-else>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.observedBehaviour')" v-model="data.behaviour">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('behaviour')" />
          </template>
        </i-input>
        <i-input class="q-mb-sm" :label="$t('oracles.fields.revealedAspect')" v-model="data.aspect">
          <template v-slot:append>
            <q-btn flat dense icon="mdi-dice-6" @click="rerollField('aspect')" />
          </template>
        </i-input>
      </div>

      <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { ICreature, EEnv } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { d } from 'src/lib/roll';
import { generateCreature } from 'src/lib/generators';

import IInput from '../Widgets/IInput.vue';
import Controls from './Controls.vue';

type CreatureField = 'scale' | 'form' | 'firstLook' | 'behaviour' | 'aspect';

export default defineComponent({
  components: { IInput, Controls },
  name: 'SCreature',
  props: {
    modelValue: {
      type: Object as PropType<ICreature>,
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
    const envOpts = computed(() => enumOptions(Object.values(EEnv), 'enums.env'));

    const rerollField = (field: CreatureField) => {
      switch (field) {
        case 'scale': {
          const r = d(100);
          let val = oracle.roll('Starforged/Oracles/Creatures/Scale', r);
          if (r === 100) {
            val = `${val} (${oracle.roll('Starforged/Oracles/Creatures/Ultra-scale')})`;
          }
          data.value.scale = val;
          break;
        }
        case 'form':
          data.value.form = oracle.roll(`Starforged/Oracles/Creatures/Basic_Form/${data.value.environment || EEnv.Land}`);
          break;
        case 'firstLook':
          data.value.firstLook = oracle.roll('Starforged/Oracles/Creatures/First_Look');
          break;
        case 'behaviour':
          data.value.behaviour = oracle.roll('Starforged/Oracles/Creatures/Encountered_Behavior');
          break;
        case 'aspect':
          data.value.aspect = oracle.roll('Starforged/Oracles/Creatures/Revealed_Aspect');
          break;
      }
    };

    const rerollCard = () => {
      const next = generateCreature();
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      EEnv,
      envOpts,
      icon,
      rerollField,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.creature-header
  background-color: $creature
  text-shadow: 1px 1px 1px $dark-page
</style>

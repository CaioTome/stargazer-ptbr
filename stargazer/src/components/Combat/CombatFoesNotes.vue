<template>
  <q-expansion-item
    v-model="expanded"
    dense
    icon="mdi-account-group"
    :label="`${$t('combat.foes.title')} (${foes.length})`"
    class="asset-bg rounded-borders q-mt-md"
    header-class="text-subtitle2 text-weight-bold sf-header"
  >
    <div class="q-pa-sm column q-gutter-sm">
      <!-- Quick Add Foe -->
      <div class="row q-gutter-xs items-center">
        <q-input
          v-model="newName"
          dense
          outlined
          class="col-grow"
          :label="$t('combat.foes.namePlaceholder')"
          @keyup.enter="submitFoe"
        />
        <q-select
          v-model="newRank"
          :options="rankOpts"
          map-options
          emit-value
          dense
          outlined
          style="min-width: 115px"
        />
        <q-btn icon="add" color="primary" text-color="dark" unelevated dense @click="submitFoe" />
      </div>

      <!-- Foes List -->
      <div v-for="(foe, idx) in foes" :key="idx" class="q-pa-xs rounded-borders foe-item">
        <div class="row items-center q-gutter-xs no-wrap">
          <q-input
            :model-value="foe.name"
            dense
            borderless
            class="col-grow text-weight-bold"
            @update:model-value="(val) => emitUpdate(idx, { ...foe, name: String(val || '') })"
          />
          <q-select
            :model-value="foe.rank"
            :options="rankOpts"
            map-options
            emit-value
            dense
            borderless
            style="min-width: 105px"
            @update:model-value="(val) => emitUpdate(idx, { ...foe, rank: Number(val) || 2 })"
          />
          <q-btn flat dense round size="xs" color="negative" icon="delete" @click="$emit('remove-foe', idx)" />
        </div>
        <div class="row q-gutter-xs q-mt-xs">
          <q-input
            :model-value="foe.disposition || ''"
            dense
            outlined
            class="col-12 col-sm-5"
            :label="$t('combat.foes.disposition')"
            @update:model-value="(val) => emitUpdate(idx, { ...foe, disposition: String(val || '') })"
          />
          <q-input
            :model-value="foe.notes || ''"
            dense
            outlined
            class="col-grow"
            :label="$t('combat.foes.foeNotes')"
            @update:model-value="(val) => emitUpdate(idx, { ...foe, notes: String(val || '') })"
          />
        </div>
      </div>

      <!-- Encounter Notes -->
      <q-input
        :model-value="notes"
        type="textarea"
        autogrow
        dense
        outlined
        :label="$t('combat.foes.encounterNotes')"
        @update:model-value="(val) => $emit('update:notes', String(val || ''))"
      />
    </div>
  </q-expansion-item>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ICombatFoe } from 'src/components/models';

export default defineComponent({
  name: 'CombatFoesNotes',
  props: {
    foes: { type: Array as PropType<ICombatFoe[]>, default: () => [] },
    notes: { type: String, default: '' },
  },
  emits: {
    'add-foe': (name: string, rank: number, disposition: string) =>
      typeof name === 'string' && typeof rank === 'number' && typeof disposition === 'string',
    'remove-foe': (idx: number) => typeof idx === 'number',
    'update-foe': (idx: number, foe: ICombatFoe) => typeof idx === 'number' && Boolean(foe),
    'update:notes': (val: string) => typeof val === 'string',
  },
  setup(_, { emit }) {
    const { t } = useI18n();
    const expanded = ref(false);
    const newName = ref('');
    const newRank = ref(2);

    const rankOpts = computed(() => [
      { label: t('tracks.difficulty.1'), value: 1 },
      { label: t('tracks.difficulty.2'), value: 2 },
      { label: t('tracks.difficulty.3'), value: 3 },
      { label: t('tracks.difficulty.4'), value: 4 },
      { label: t('tracks.difficulty.5'), value: 5 },
    ]);

    const submitFoe = (): void => {
      emit('add-foe', newName.value, newRank.value, '');
      newName.value = '';
    };

    const emitUpdate = (idx: number, foe: ICombatFoe): void => {
      emit('update-foe', idx, foe);
    };

    return {
      expanded,
      newName,
      newRank,
      rankOpts,
      submitFoe,
      emitUpdate,
    };
  },
});
</script>

<style lang="scss" scoped>
.foe-item {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.16);
}
</style>

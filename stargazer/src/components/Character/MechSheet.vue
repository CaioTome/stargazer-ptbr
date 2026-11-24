<template>
  <q-card v-if="mech" flat bordered class="card-bg q-pa-md">
    <div class="row items-center justify-between q-mb-sm">
      <div class="row items-center q-gutter-xs">
        <q-icon name="mdi-robot" color="primary" size="md" />
        <div class="text-h5 sf-header">{{ $t('mech.sheetTitle') }}</div>
      </div>
      <q-toggle
        v-if="mech.statMode === 'mech'"
        v-model="mech.useMechInRoller"
        :label="$t('mech.useMechInRoller')"
        dense
        color="primary"
      />
    </div>

    <!-- Name + Chassis -->
    <div class="row q-col-gutter-sm q-mb-sm">
      <div class="col-12 col-sm-6">
        <q-input v-model="mech.name" :label="$t('mech.nameLabel')" dense outlined />
      </div>
      <div class="col-12 col-sm-6">
        <q-select
          :model-value="mech.chassis"
          @update:model-value="onChassisChange"
          :options="chassisOpts"
          map-options
          emit-value
          :label="$t('mech.chassisLabel')"
          dense
          outlined
        />
      </div>
    </div>

    <!-- Chassis Info & Abilities -->
    <div class="asset-bg q-pa-sm rounded-borders q-mb-sm">
      <div class="row items-center justify-between text-caption q-mb-xs">
        <span>
          <b>{{ $t('mech.favoredStat') }}:</b> {{ $t(`stats.${chassisDef.favoredStat}`) }}
        </span>
        <span>
          <b>{{ $t('mech.startingModule') }}:</b> {{ chassisDef.startingModuleName }}
        </span>
      </div>
      <div class="text-caption text-grey-4 q-mb-xs">{{ chassisDef.summary }}</div>
      <ul class="q-pl-md q-my-none text-caption">
        <li v-for="(abl, i) in chassisDef.abilities" :key="i" class="q-mb-xs">{{ abl }}</li>
      </ul>
    </div>

    <!-- Integrity & Battered -->
    <div class="row items-center q-gutter-sm q-mb-sm">
      <span class="text-bold">{{ $t('mech.integrity') }}</span>
      <resource-track class="col-grow" v-model="mech.integrity" />
      <q-checkbox v-model="mech.battered" :label="$t('mech.battered')" dense />
    </div>

    <q-separator class="q-my-sm" />

    <!-- Stat Mode -->
    <div class="row q-col-gutter-sm items-center q-mb-sm">
      <div class="col-12 col-sm-6">
        <q-select
          :model-value="mech.statMode"
          @update:model-value="onStatModeChange"
          :options="statModeOpts"
          map-options
          emit-value
          :label="$t('mech.statModeLabel')"
          dense
          outlined
        />
      </div>
      <div v-if="mech.statMode === 'mech'" class="col-12 col-sm-6">
        <q-select
          v-model="mech.playStyle"
          :options="playStyleOpts"
          map-options
          emit-value
          :label="$t('mech.playStyleLabel')"
          dense
          outlined
        />
      </div>
    </div>

    <div v-if="mech.statMode === 'favored'" class="text-caption text-info q-mb-sm">
      {{ $t('mech.favoredBonusHint') }}
    </div>

    <!-- Mech Stats Grid -->
    <template v-if="mech.statMode === 'mech'">
      <div class="row q-col-gutter-xs q-mb-xs">
        <div v-for="stat in statKeys" :key="stat" class="col">
          <div class="asset-bg q-pa-xs text-center rounded-borders">
            <div class="text-caption text-grey-4">{{ $t(`stats.${stat}`) }}</div>
            <div class="text-h6 text-weight-bold">{{ effectiveStats[stat] }}</div>
          </div>
        </div>
      </div>

      <div class="row items-center justify-between q-mb-sm">
        <span class="text-caption text-grey-4">
          {{ $t('mech.heartPilotNote', { val: pilotStats.heart }) }}
        </span>
        <q-checkbox v-model="mech.useLowerWits" :label="$t('mech.useLowerWits')" dense />
      </div>

      <!-- Component Builder -->
      <q-expansion-item
        dense
        icon="mdi-wrench"
        :label="$t('mech.componentsTitle', { count: mech.components.length, limit: limits.componentLimit })"
        class="asset-bg rounded-borders q-mb-sm"
      >
        <div class="row q-pa-sm q-col-gutter-xs">
          <div v-for="comp in componentsCatalog" :key="comp.id" class="col-12 col-sm-6">
            <q-checkbox
              :model-value="mech.components.includes(comp.id)"
              :disable="!mech.components.includes(comp.id) && mech.components.length >= limits.componentLimit"
              :label="`${comp.name} (${comp.bonusLabel})`"
              dense
              @update:model-value="(val) => toggleComponent(comp.id, Boolean(val))"
            />
          </div>
        </div>
      </q-expansion-item>
    </template>

    <q-separator class="q-my-sm" />

    <!-- Modules -->
    <div class="row items-center justify-between q-mb-xs">
      <div class="text-subtitle1 text-weight-bold sf-header">{{ $t('mech.modulesTitle') }}</div>
      <q-badge :color="installedCount > limits.maxModuleLoad ? 'negative' : 'primary'" text-color="dark">
        {{ $t('mech.moduleLoad', { installed: installedCount, max: limits.maxModuleLoad }) }}
      </q-badge>
    </div>

    <div class="row q-gutter-xs q-mb-sm items-center">
      <q-select
        v-model="selectedNewModuleId"
        :options="moduleSelectOpts"
        map-options
        emit-value
        dense
        outlined
        class="col-grow"
        :label="$t('mech.addModulePlaceholder')"
      />
      <q-btn icon="add" color="primary" text-color="dark" unelevated dense @click="addSelectedModule" />
    </div>

    <div class="column q-gutter-xs q-mb-sm">
      <q-card v-for="(mod, idx) in mech.modules" :key="`${mod.id}-${idx}`" flat bordered class="asset-bg q-pa-sm">
        <div class="row items-center justify-between no-wrap q-gutter-xs">
          <div class="row items-center q-gutter-xs">
            <span class="text-weight-bold">{{ mod.name }}</span>
            <q-chip dense outline color="primary" class="q-ma-none text-caption">
              {{ $t(`mech.categories.${mod.category}`) }}
            </q-chip>
          </div>
          <div class="row items-center q-gutter-xs">
            <q-checkbox v-model="mod.installed" :label="$t('mech.installed')" dense />
            <q-checkbox v-model="mod.broken" :label="$t('mech.broken')" dense color="negative" />
            <q-btn icon="delete" flat dense size="sm" color="negative" @click="mech.modules.splice(idx, 1)" />
          </div>
        </div>
        <div class="text-caption text-grey-4 q-mt-xs">{{ mod.description }}</div>
        <div v-if="mod.charges" class="row items-center q-gutter-xs q-mt-xs">
          <span class="text-caption text-weight-bold">{{ mod.charges.label }}:</span>
          <q-btn
            flat
            dense
            round
            size="xs"
            icon="remove"
            :disable="mod.charges.value <= 0"
            @click="mod.charges.value = Math.max(0, mod.charges.value - 1)"
          />
          <span class="text-caption text-weight-bold">{{ mod.charges.value }}/{{ mod.charges.max }}</span>
          <q-btn
            flat
            dense
            round
            size="xs"
            icon="add"
            :disable="mod.charges.value >= mod.charges.max"
            @click="mod.charges.value = Math.min(mod.charges.max, mod.charges.value + 1)"
          />
        </div>
      </q-card>
    </div>

    <!-- Characteristics -->
    <q-expansion-item dense icon="mdi-information-outline" :label="$t('mech.characteristicsTitle')" class="asset-bg rounded-borders">
      <div class="q-pa-sm column q-gutter-xs">
        <q-input v-model="mech.characteristics.weapons" :label="$t('mech.weaponsNotes')" dense outlined autogrow />
        <q-input v-model="mech.characteristics.armor" :label="$t('mech.armorNotes')" dense outlined autogrow />
        <q-input v-model="mech.characteristics.sensors" :label="$t('mech.sensorsNotes')" dense outlined autogrow />
        <q-input v-model="mech.characteristics.appearance" :label="$t('mech.appearanceNotes')" dense outlined autogrow />
        <q-input v-model="mech.characteristics.notes" :label="$t('mech.generalNotes')" dense outlined autogrow />
      </div>
    </q-expansion-item>
  </q-card>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { IMechState, IStats, MechChassisId, MechStatMode } from 'src/components/models';
import { useCampaign } from 'src/store/campaign';
import { NewMechState } from 'src/lib/campaign';
import {
  computeMechLimits,
  MECH_CHASSIS,
  MECH_COMPONENTS,
  MECH_MODULES_CATALOG,
} from 'src/data/mechaMercs';
import ResourceTrack from 'src/components/Tracks/ResourceTrack.vue';

export default defineComponent({
  name: 'MechSheet',
  components: { ResourceTrack },
  setup() {
    const campaign = useCampaign();
    const { t } = useI18n();

    if (!campaign.data.character.mech) {
      campaign.data.character.mech = NewMechState();
    }
    const mech = computed(() => campaign.data.character.mech as IMechState);

    const pilotStats = computed(() => campaign.data.character.stats);
    const chassisDef = computed(() => MECH_CHASSIS[mech.value.chassis]);
    const limits = computed(() => computeMechLimits(mech.value));

    const effectiveStats = computed<IStats>(() => ({
      edge: limits.value.stats.edge,
      heart: pilotStats.value.heart,
      iron: limits.value.stats.iron,
      shadow: limits.value.stats.shadow,
      wits: mech.value.useLowerWits
        ? Math.min(pilotStats.value.wits, limits.value.stats.wits)
        : limits.value.stats.wits,
    }));

    const syncIntegrityMax = (): void => {
      const maxInt = limits.value.maxIntegrity;
      mech.value.integrity.max = maxInt;
      if (mech.value.integrity.value > maxInt) {
        mech.value.integrity.value = maxInt;
      }
    };

    const onChassisChange = (val: MechChassisId): void => {
      mech.value.chassis = val;
      syncIntegrityMax();
    };

    const onStatModeChange = (val: MechStatMode): void => {
      mech.value.statMode = val;
      syncIntegrityMax();
      mech.value.integrity.value = mech.value.integrity.max;
    };

    const toggleComponent = (id: string, checked: boolean): void => {
      const idx = mech.value.components.indexOf(id);
      if (checked && idx < 0 && mech.value.components.length < limits.value.componentLimit) {
        mech.value.components.push(id);
      } else if (!checked && idx >= 0) {
        mech.value.components.splice(idx, 1);
      }
      syncIntegrityMax();
    };

    const selectedNewModuleId = ref(MECH_MODULES_CATALOG[0]?.id || '');
    const moduleSelectOpts = computed(() =>
      MECH_MODULES_CATALOG.map((m) => ({
        label: `${m.name} (${t(`mech.categories.${m.category}`)})`,
        value: m.id,
      }))
    );

    const addSelectedModule = (): void => {
      const def = MECH_MODULES_CATALOG.find((m) => m.id === selectedNewModuleId.value);
      if (!def) return;
      mech.value.modules.push({
        id: def.id,
        name: def.name,
        category: def.category,
        description: def.description,
        installed: true,
        broken: false,
        charges: def.charges ? { ...def.charges } : undefined,
      });
    };

    const installedCount = computed(() => mech.value.modules.filter((m) => m.installed).length);

    const chassisOpts = Object.values(MECH_CHASSIS).map((c) => ({
      label: `${c.name} (${c.favoredStat.toUpperCase()})`,
      value: c.id,
    }));

    const statModeOpts = computed(() => [
      { label: t('mech.statModes.pilot'), value: 'pilot' },
      { label: t('mech.statModes.favored'), value: 'favored' },
      { label: t('mech.statModes.mech'), value: 'mech' },
    ]);

    const playStyleOpts = computed(() => [
      { label: t('mech.playStyles.gritty'), value: 'gritty' },
      { label: t('mech.playStyles.adventurous'), value: 'adventurous' },
      { label: t('mech.playStyles.heroic'), value: 'heroic' },
    ]);

    const statKeys: Array<keyof IStats> = ['edge', 'heart', 'iron', 'shadow', 'wits'];

    return {
      mech,
      pilotStats,
      chassisDef,
      limits,
      effectiveStats,
      chassisOpts,
      statModeOpts,
      playStyleOpts,
      statKeys,
      componentsCatalog: MECH_COMPONENTS,
      selectedNewModuleId,
      moduleSelectOpts,
      installedCount,
      onChassisChange,
      onStatModeChange,
      toggleComponent,
      addSelectedModule,
    };
  },
});
</script>


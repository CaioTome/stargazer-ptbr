<template>
  <q-page padding>
    <!-- content -->
    <i-input class="q-mb-md" :label="$t('campaign.name')" v-model="campaign.data.name" />

    <q-expansion-item>
      <template v-slot:header>
        <div class="col sf-header text-h4 rounded-borders">
          {{ $t('campaign.factions') }}<q-btn icon="add_circle" flat dense @click="addFaction" />
        </div>
      </template>
      <faction
        v-for="(f, i) in campaign.data.factions"
        :key="i"
        v-model="campaign.data.factions[i]"
        @delete="removeFaction(i)"
      />
    </q-expansion-item>

    <q-expansion-item>
      <template v-slot:header>
        <div class="col sf-header text-h4 rounded-borders">{{ $t('campaign.truths') }}</div>
      </template>
      <truth label="Cataclysm" truthId="Starforged/Setting_Truths/Cataclysm" id="cataclysm" />
      <truth label="Exodus" truthId="Starforged/Setting_Truths/Exodus" id="exodus" />
      <truth label="Communities" truthId="Starforged/Setting_Truths/Communities" id="communities" />
      <truth label="Iron" truthId="Starforged/Setting_Truths/Iron" id="iron" />
      <truth label="Laws" truthId="Starforged/Setting_Truths/Laws" id="laws" />
      <truth label="Religion" truthId="Starforged/Setting_Truths/Religion" id="religion" />
      <truth label="Magic" truthId="Starforged/Setting_Truths/Magic" id="magic" />
      <truth label="Communication and Data" truthId="Starforged/Setting_Truths/Communication_and_Data" id="communication" />
      <truth label="Medicine" truthId="Starforged/Setting_Truths/Medicine" id="medicine" />
      <truth label="Artificial Intelligence" truthId="Starforged/Setting_Truths/Artificial_Intelligence" id="ai" />
      <truth label="War" truthId="Starforged/Setting_Truths/War" id="war" />
      <truth label="Lifeforms" truthId="Starforged/Setting_Truths/Lifeforms" id="lifeforms" />
      <truth label="Precursors" truthId="Starforged/Setting_Truths/Precursors" id="precursors" />
      <truth label="Horrors" truthId="Starforged/Setting_Truths/Horrors" id="horrors" />

      <template v-if="config.data.homebrew?.mechas">
        <q-separator class="q-my-md" />
        <div class="text-h5 sf-header text-primary q-mb-sm">{{ $t('mech.truthsHeader') }}</div>
        <div v-for="mt in mechTruths" :key="mt.id" class="q-mb-md">
          <div class="row items-center justify-between q-mb-xs">
            <div class="text-h6 sf-header">{{ config.data.locale === 'pt-BR' ? mt.namePt : mt.name }}</div>
            <q-btn icon="mdi-dice-6" flat dense @click="rollMechTruth(mt.id)" />
          </div>
          <q-select
            dense
            outlined
            :label="$t('campaign.selectTruth')"
            :model-value="campaign.data.truths[mt.id] || ''"
            @update:model-value="(v) => (campaign.data.truths[mt.id] = String(v || ''))"
            :options="
              mt.options.map((o) => ({
                label: `${o.range}: ${o.result.slice(0, 48)}...`,
                value: `${o.result}\n${o.description}${o.questStarter ? '\n\nQuest Starter: ' + o.questStarter : ''}`,
              }))
            "
            map-options
            emit-value
            class="q-mb-xs"
          />
          <q-input :label="$t('common.text')" v-model="campaign.data.truths[mt.id]" dense outlined autogrow />
        </div>

        <q-expansion-item dense icon="mdi-book-open-variant" :label="$t('mech.quickstartTitle')" class="asset-bg rounded-borders">
          <div class="q-pa-sm column q-gutter-xs">
            <div v-for="q in mechQuickstart" :key="q.title">
              <div class="text-weight-bold text-caption">{{ q.title }}</div>
              <div class="text-caption text-grey-4">{{ q.text }}</div>
            </div>
          </div>
        </q-expansion-item>
      </template>
    </q-expansion-item>
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

import { NewFaction } from 'src/lib/campaign';
import { d } from 'src/lib/roll';
import { MECH_QUICKSTART_TRUTHS, MECH_TRUTHS } from 'src/data/mechaMercs';

import Truth from 'src/components/Truth.vue';
import IInput from 'src/components/Widgets/IInput.vue';
import Faction from 'src/components/Faction.vue';

export default defineComponent({
  name: 'Truths',
  components: { Truth, IInput, Faction },
  setup() {
    const campaign = useCampaign();
    const config = useConfig();

    const addFaction = () => {
      campaign.data.factions.unshift(NewFaction());
    };
    const removeFaction = (index: number) => {
      campaign.data.factions.splice(index, 1);
    };

    const rollMechTruth = (id: 'mechBuilds' | 'mechEnvironment' | 'roleOfMercenaries') => {
      const def = MECH_TRUTHS.find((t) => t.id === id);
      if (!def) return;
      const roll = d(100);
      const idx = roll <= 33 ? 0 : roll <= 66 ? 1 : 2;
      const opt = def.options[idx];
      if (opt) {
        campaign.data.truths[id] = `${opt.result}\n${opt.description}${
          opt.questStarter ? `\n\nQuest Starter: ${opt.questStarter}` : ''
        }`;
      }
    };

    return {
      campaign,
      config,
      mechTruths: MECH_TRUTHS,
      mechQuickstart: MECH_QUICKSTART_TRUTHS,
      rollMechTruth,
      addFaction,
      removeFaction,
    };
  },
});
</script>

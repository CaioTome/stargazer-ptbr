<template>
  <div v-if="ui.combat.value" class="q-pa-md card-bg rounded-borders">
    <!-- Zone 1: Header -->
    <combat-header
      :in-control="ui.combat.value.inControl"
      :pending-bonus="ui.pendingNextMoveBonus.value"
      :adds="ui.combatAdds.value"
      :log-to-journal="ui.logToJournal.value"
      :roller-open="showRoller"
      @toggle-control="ui.toggleControl"
      @update:adds="(v) => (ui.combatAdds.value = v)"
      @update:logToJournal="(v) => (ui.logToJournal.value = v)"
      @toggle-roller="showRoller = !showRoller"
    />

    <!-- Zone 2: Result Card (75% / 25%) -->
    <combat-result-card
      :entry="ui.currentEntry.value"
      :history="ui.history.value"
      :burn-preview="ui.burnPreview.value"
      :current-momentum="ui.campaign.data.character.tracks.momentum.value"
      :momentum-reset="ui.campaign.data.character.tracks.momentum.reset"
      :assets="ui.campaign.data.character.assets"
      @dismiss="ui.dismissResult"
      @burn="ui.burnMomentum"
      @select-choice="ui.selectChoice"
      @roll-oracle="ui.rollAlertOracle"
      @focus-suffer="scrollToSuffer"
    />

    <!-- Zone 3: 2-Column Responsive Grid -->
    <div class="row q-col-gutter-md">
      <!-- Left Column: Combat Actions + Suffer Moves -->
      <div class="col-12 col-md-6">
        <combat-actions-section
          :in-control="ui.combat.value.inControl"
          :stats="ui.campaign.data.character.stats"
          :has-objectives="ui.combat.value.objectives.length > 0"
          :target-objective-name="ui.combat.value.objectives[ui.targetObjectiveIdx.value]?.name || ''"
          @roll="ui.rollCombatMove"
        />

        <div ref="sufferSectionRef">
          <suffer-moves-section
            :tracks="ui.campaign.data.character.tracks"
            :stats="ui.campaign.data.character.stats"
            :active-impacts="ui.activeImpacts.value"
            :vehicles="ui.vehicles.value"
            :companions="ui.companions.value"
            :selected-vehicle-idx="ui.selectedVehicleIdx.value"
            :selected-companion-idx="ui.selectedCompanionIdx.value"
            :active-suffer-alert="ui.activeSufferAlert.value"
            @suffer="ui.triggerSufferMove"
            @update:selected-vehicle-idx="(v) => (ui.selectedVehicleIdx.value = v)"
            @update:selected-companion-idx="(v) => (ui.selectedCompanionIdx.value = v)"
          />
        </div>
      </div>

      <!-- Right Column: Combat Objectives -->
      <div class="col-12 col-md-6">
        <combat-objectives-section
          :objectives="ui.combat.value.objectives"
          :target-idx="ui.targetObjectiveIdx.value"
          :in-control="ui.combat.value.inControl"
          :edit-mode="config.data.edit"
          @add="ui.addObjective"
          @remove="ui.removeObjective"
          @select-target="ui.setTargetObjective"
          @update-objective="ui.updateObjective"
          @decisive-action="ui.takeDecisiveAction"
          @face-defeat="ui.faceDefeat"
        />
      </div>
    </div>

    <!-- Zone 4: Sticky Bottom Resource Bar -->
    <combat-resource-bar
      :tracks="ui.campaign.data.character.tracks"
      :active-impacts="ui.activeImpacts.value"
      :vehicles="ui.vehicles.value"
      :companions="ui.companions.value"
      @adjust-meter="ui.adjustMeter"
      @adjust-momentum="ui.adjustMomentum"
      @adjust-asset="ui.adjustAssetTrack"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { useConfig } from 'src/store/config';
import { showRoller } from 'src/lib/ui';
import { useCombatUi } from './useCombatUi';

import CombatHeader from './CombatHeader.vue';
import CombatResultCard from './CombatResultCard.vue';
import CombatActionsSection from './CombatActionsSection.vue';
import SufferMovesSection from './SufferMovesSection.vue';
import CombatObjectivesSection from './CombatObjectivesSection.vue';
import CombatResourceBar from './CombatResourceBar.vue';

export default defineComponent({
  name: 'CombatPanel',
  components: {
    CombatHeader,
    CombatResultCard,
    CombatActionsSection,
    SufferMovesSection,
    CombatObjectivesSection,
    CombatResourceBar,
  },
  setup() {
    const config = useConfig();
    const ui = useCombatUi();
    const sufferSectionRef = ref<HTMLElement | null>(null);

    const scrollToSuffer = (): void => {
      sufferSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    return {
      config,
      ui,
      showRoller,
      sufferSectionRef,
      scrollToSuffer,
    };
  },
});
</script>

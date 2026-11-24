<template>
  <q-page padding>
    <div class="text-h4 sf-header text-center q-mb-sm">{{ $t('combat.header') }}</div>
    <combat-panel />
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import CombatPanel from 'src/components/Combat/CombatPanel.vue';

export default defineComponent({
  name: 'CombatPage',
  components: { CombatPanel },
});
</script>


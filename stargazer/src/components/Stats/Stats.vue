<template>
  <div class="row justify-evenly q-col-gutter-xs">
    <div class="col" style="min-width: 56px"><stat v-model.number="data.edge" :label="$t('stats.edge')" /></div>
    <div class="col" style="min-width: 56px"><stat v-model.number="data.heart" :label="$t('stats.heart')" /></div>
    <div class="col" style="min-width: 56px"><stat v-model.number="data.iron" :label="$t('stats.iron')" /></div>
    <div class="col" style="min-width: 56px"><stat v-model.number="data.shadow" :label="$t('stats.shadow')" /></div>
    <div class="col" style="min-width: 56px"><stat v-model.number="data.wits" :label="$t('stats.wits')" /></div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch } from 'vue';
import Stat from 'src/components/Stats/Stat.vue';
import { IStats } from '../models';
export default defineComponent({
  name: 'Stats',
  components: { Stat },
  props: {
    modelValue: {
      type: Object as PropType<IStats>,
      required: true,
    },
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    const data = ref(props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = props.modelValue),
      { deep: true }
    );

    const updateValue = () => ctx.emit('update:modelValue', data.value);

    return {
      updateValue,
      data,
    };
  },
});
</script>

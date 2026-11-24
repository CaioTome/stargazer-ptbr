<template>
  <q-dialog v-model="open" :maximized="$q.screen.lt.sm">
    <q-card class="card-bg" style="width: 720px; max-width: 95vw">
      <q-card-section class="row items-center bg-secondary q-py-sm">
        <q-icon name="search" size="sm" class="q-mr-sm" />
        <q-input
          ref="searchInput"
          v-model="query"
          autofocus
          dense
          borderless
          class="col-grow"
          :placeholder="$t('quickSearch.placeholder')"
          clearable
        />
        <q-btn flat dense icon="close" @click="open = false" />
      </q-card-section>

      <q-card-section style="max-height: 70vh; overflow-y: auto" class="q-pa-sm">
        <div v-if="!trimmedQuery" class="text-center text-grey-5 q-pa-md">
          {{ $t('quickSearch.hint') }}
        </div>

        <div v-else-if="totalResults === 0" class="text-center text-grey-5 q-pa-md">
          {{ $t('quickSearch.noResults') }}
        </div>

        <div v-else class="q-gutter-md">
          <!-- Moves -->
          <div v-if="moveResults.length > 0">
            <div class="text-overline text-primary q-px-sm">{{ $t('nav.movesHeader') }} ({{ moveResults.length }})</div>
            <q-list dense separator>
              <q-expansion-item
                v-for="m in moveResults"
                :key="m.id"
                :label="m.name"
                :caption="m.category"
                header-class="text-weight-bold"
              >
                <div class="q-pa-sm text-body2" v-html="m.text" />
              </q-expansion-item>
            </q-list>
          </div>

          <!-- Oracles -->
          <div v-if="oracleResults.length > 0">
            <div class="text-overline text-primary q-px-sm">{{ $t('nav.oraclesHeader') }} ({{ oracleResults.length }})</div>
            <q-list dense separator>
              <q-item v-for="o in oracleResults" :key="o.id">
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ o.name }}</q-item-label>
                  <q-item-label caption>{{ o.category }}</q-item-label>
                  <q-item-label v-if="rolledResults[o.id]" class="text-positive q-mt-xs">
                    {{ rolledResults[o.id] }}
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn flat dense icon="mdi-dice-6" color="primary" @click="rollOracle(o.id)">
                    <q-tooltip>{{ $t('quickSearch.rollOracle') }}</q-tooltip>
                  </q-btn>
                </q-item-section>
              </q-item>
            </q-list>
          </div>

          <!-- Reference -->
          <div v-if="referenceResults.length > 0">
            <div class="text-overline text-primary q-px-sm">{{ $t('nav.referenceHeader') }} ({{ referenceResults.length }})</div>
            <q-list dense separator>
              <q-item v-for="(r, idx) in referenceResults" :key="idx">
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ r.title }}</q-item-label>
                  <q-item-label caption class="text-grey-3">{{ r.summary }}</q-item-label>
                  <q-item-label v-if="r.details" caption class="text-grey-5 q-mt-xs">{{ r.details }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue';
import { AppLocale, isAppLocale } from 'src/components/models';
import { getReferenceSections } from 'src/data/reference';
import { currentStarforged } from 'src/lib/dataforged';
import * as oracle from 'src/lib/oracles';
import { useConfig } from 'src/store/config';
import { IOracleCategory } from 'dataforged';

export default defineComponent({
  name: 'QuickSearchModal',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    const config = useConfig();
    const query = ref('');
    const rolledResults = ref<Record<string, string>>({});

    const open = computed({
      get: () => props.modelValue,
      set: (v: boolean) => ctx.emit('update:modelValue', v),
    });

    watch(open, (val) => {
      if (val) {
        rolledResults.value = {};
      }
    });

    const trimmedQuery = computed(() => (query.value || '').trim().toLowerCase());

    const moveResults = computed(() => {
      const q = trimmedQuery.value;
      if (!q) return [];
      const out: Array<{ id: string; name: string; category: string; text: string }> = [];
      for (const cat of currentStarforged.value['Move Categories'] || []) {
        for (const m of cat.Moves || []) {
          const match =
            (m.Name && m.Name.toLowerCase().includes(q)) ||
            cat.Name.toLowerCase().includes(q) ||
            (m.Text && m.Text.toLowerCase().includes(q)) ||
            (m.Tags && m.Tags.join(' ').toLowerCase().includes(q));
          if (match) {
            out.push({
              id: m.$id,
              name: m.Name,
              category: cat.Name,
              text: m.Text || '',
            });
          }
          if (out.length >= 20) return out;
        }
      }
      return out;
    });

    const oracleResults = computed(() => {
      const q = trimmedQuery.value;
      if (!q) return [];
      const out: Array<{ id: string; name: string; category: string }> = [];

      const visitCategory = (cat: IOracleCategory, parentName: string) => {
        const catPath = parentName ? `${parentName} / ${cat.Name}` : cat.Name;
        for (const o of cat.Oracles || []) {
          if (out.length >= 20) return;
          if (o.Name.toLowerCase().includes(q) || catPath.toLowerCase().includes(q)) {
            out.push({ id: o.$id, name: o.Name, category: catPath });
          }
        }
        for (const sub of cat.Categories || []) {
          if (out.length >= 20) return;
          visitCategory(sub, catPath);
        }
      };

      for (const cat of currentStarforged.value['Oracle Categories'] || []) {
        if (out.length >= 20) break;
        visitCategory(cat, '');
      }
      return out;
    });

    const referenceResults = computed(() => {
      const q = trimmedQuery.value;
      if (!q) return [];
      const locale: AppLocale = isAppLocale(config.data.locale) ? config.data.locale : 'en-US';
      const out: Array<{ title: string; summary: string; details?: string }> = [];
      for (const section of getReferenceSections(locale)) {
        for (const item of section.items) {
          if (
            item.title.toLowerCase().includes(q) ||
            item.summary.toLowerCase().includes(q) ||
            (item.details && item.details.toLowerCase().includes(q)) ||
            section.title.toLowerCase().includes(q)
          ) {
            out.push(item);
          }
        }
      }
      return out;
    });

    const totalResults = computed(
      () => moveResults.value.length + oracleResults.value.length + referenceResults.value.length
    );

    const rollOracle = (id: string) => {
      rolledResults.value[id] = oracle.roll(id);
    };

    return {
      open,
      query,
      trimmedQuery,
      moveResults,
      oracleResults,
      referenceResults,
      totalResults,
      rolledResults,
      rollOracle,
    };
  },
});
</script>


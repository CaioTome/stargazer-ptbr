<template>
  <div class="migration-screen">
    <q-card class="migration-card">
      <q-card-section class="row items-center justify-between q-pb-sm">
        <div class="row items-center q-gutter-sm text-warning">
          <q-icon name="warning" size="md" />
          <span class="text-subtitle2 text-weight-bold sf-header">
            {{ t('migration.badge') }}
          </span>
        </div>
        <div class="row q-gutter-xs">
          <q-btn
            flat
            dense
            size="sm"
            label="PT-BR"
            :color="currentLocale === 'pt-BR' ? 'primary' : 'grey-5'"
            @click="switchLocale('pt-BR')"
          />
          <q-btn
            flat
            dense
            size="sm"
            label="EN"
            :color="currentLocale === 'en-US' ? 'primary' : 'grey-5'"
            @click="switchLocale('en-US')"
          />
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-y-sm">
        <div class="text-h4 text-weight-bold sf-header text-primary">
          {{ t('migration.title') }}
        </div>
        <div class="text-subtitle1 text-warning text-weight-medium">
          {{ t('migration.subtitle', { appName }) }}
        </div>
        <p class="text-body1 q-mb-none">
          {{ t('migration.body') }}
        </p>
        <div class="migration-deadline q-pa-sm text-body2">
          <q-icon name="event_busy" color="negative" size="xs" class="q-mr-xs" />
          <strong>{{ t('migration.deadline') }}</strong>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-y-xs">
        <div class="text-subtitle2 text-weight-bold text-primary">
          {{ t('migration.backupTitle') }}
        </div>
        <ol class="migration-steps q-pl-md q-my-xs text-body2">
          <li>{{ t('migration.step1') }}</li>
          <li>{{ t('migration.step2') }}</li>
          <li>{{ t('migration.step3') }}</li>
        </ol>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-y-md">
        <div class="row q-gutter-sm wrap">
          <q-btn
            outline
            color="primary"
            icon="open_in_new"
            :label="t('migration.openWorldforged')"
            type="a"
            href="https://caiotome.github.io/worldforged/"
            target="_blank"
            rel="noopener noreferrer"
          />
          <q-btn
            flat
            color="grey-4"
            icon="code"
            :label="t('migration.openRepo')"
            type="a"
            href="https://github.com/CaioTome/worldforged"
            target="_blank"
            rel="noopener noreferrer"
          />
        </div>

        <q-checkbox
          v-model="confirmed"
          color="warning"
          :label="t('migration.confirmLabel')"
        />

        <div class="row justify-end">
          <q-btn
            color="primary"
            text-color="dark"
            icon-right="arrow_forward"
            class="text-weight-bold"
            :disable="!confirmed"
            :label="t('migration.continueButton')"
            @click="$emit('confirm')"
          />
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { AppLocale, isAppLocale } from 'src/components/models';
import { applyRuntimeLocale } from 'src/i18n';
import { useConfig } from 'src/store/config';

export default defineComponent({
  name: 'MigrationNotice',
  props: {
    appName: {
      type: String,
      required: true,
    },
  },
  emits: ['confirm'],
  setup() {
    const { t } = useI18n();
    const config = useConfig();
    const confirmed = ref(false);

    const currentLocale = computed<AppLocale>(() =>
      isAppLocale(config.data.locale) ? config.data.locale : 'en-US'
    );

    const switchLocale = (locale: AppLocale) => {
      config.data.locale = locale;
      applyRuntimeLocale(locale);
    };

    return {
      t,
      confirmed,
      currentLocale,
      switchLocale,
    };
  },
});
</script>

<style scoped lang="sass">
.migration-screen
  min-height: 100vh
  width: 100%
  display: flex
  align-items: center
  justify-content: center
  padding: 16px
  overflow-y: auto
  background: var(--sf-dark-bg, #2e3440)
  color: var(--sf-text-color, #eceff4)

.migration-card
  width: 100%
  max-width: 640px
  background: var(--sf-card-bg, #3b4252)
  border: 2px solid #ebcb8b

.migration-deadline
  border: 1px solid #bf616a
  background: rgba(191, 97, 106, 0.14)
  border-radius: 4px

.migration-steps > li
  margin-bottom: 6px
  line-height: 1.45
</style>

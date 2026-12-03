<template>
  <q-expansion-item class="q-px-sm" header-class="q-py-none q-px-none" :default-opened="open" expand-icon-toggle>
    <template v-slot:header>
      <div class="row full-width items-center">
        <i-input class="col-grow q-mr-sm" :label="$t('common.title')" v-model="campaign.data.journal[index].title" />
        <q-btn class="col-shrink" flat dense :icon="pinIcon(index)" @click="pin(index)" />
        <q-btn class="col-shrink" v-if="config.data.edit" flat dense icon="delete" @click="$emit('remove')">
          <q-tooltip>{{ $t('journal.deleteEntryTip') }}</q-tooltip>
        </q-btn>
      </div>
    </template>

    <q-editor
      v-if="!compact"
      ref="editorRef"
      :placeholder="$t('common.content')"
      v-model="campaign.data.journal[index].content"
      @paste="onPaste"
      :definitions="{
        image: {
          tip: $t('journal.uploadAnImageTip'),
          icon: 'add_photo_alternate',
          handler: () => $emit('imgUpload'),
        },
        cleanFormat: {
          tip: $t('journal.formatTextTip'),
          icon: 'format_clear',
          handler: formatEntry,
        },
      }"
      :toolbar="[
        [
          {
            icon: $q.iconSet.editor.align,
            fixedLabel: true,
            list: 'only-icons',
            options: ['left', 'center', 'right', 'justify'],
          },
        ],
        ['ordered', 'unordered'],
        ['bold', 'italic', 'strike', 'underline'],
        ['undo', 'redo'],
        ['image', 'cleanFormat'],
      ]"
      dense
    />
    <div v-else class="q-px-sm q-pb-xs text-caption text-grey-4 ellipsis" v-html="plainPreview" />
    <div class="q-pb-sm" v-if="!compact" />
  </q-expansion-item>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { QEditor, useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';

import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';
import { normalizeJournalHtml } from 'src/lib/journalFormat';

import IInput from 'src/components/Widgets/IInput.vue';

export default defineComponent({
  name: 'JournalEntry',
  components: { IInput },
  props: {
    index: {
      type: Number,
      required: true,
    },
    open: {
      type: Boolean,
    },
    compact: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['remove', 'imgUpload'],
  setup(props) {
    const campaign = useCampaign();
    const config = useConfig();
    const $q = useQuasar();
    const { t } = useI18n();
    const editorRef = ref<QEditor | null>(null);

    const plainPreview = computed(() => {
      const html = campaign.data.journal[props.index]?.content || '';
      return html.replace(/<[^>]+>/g, ' ').trim();
    });

    const pinIcon = (index: number): string => {
      return campaign.data.journal[index].pinned ? 'mdi-pin' : 'mdi-pin-off';
    };
    const pin = (index: number) => {
      campaign.data.journal[index].pinned = !campaign.data.journal[index].pinned;
    };

    const formatEntry = () => {
      const entry = campaign.data.journal[props.index];
      if (!entry) return;
      entry.content = normalizeJournalHtml(entry.content || '');
      $q.notify({
        message: t('journal.formatTextDone'),
        color: 'positive',
        timeout: 1200,
      });
    };

    const onPaste = (ev: ClipboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target || !target.closest('.q-editor__content')) return;

      const clipboard = ev.clipboardData;
      if (!clipboard) return;

      const html = clipboard.getData('text/html');
      if (!html) return;

      ev.preventDefault();
      const cleaned = normalizeJournalHtml(html);
      if (cleaned.trim()) {
        editorRef.value?.runCmd('insertHTML', cleaned);
      } else {
        const plain = clipboard.getData('text/plain');
        if (plain) {
          editorRef.value?.runCmd('insertText', plain);
        }
      }
    };

    return {
      campaign,
      config,
      editorRef,
      plainPreview,
      pinIcon,
      pin,
      formatEntry,
      onPaste,
    };
  },
});
</script>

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
      :placeholder="$t('common.content')"
      v-model="campaign.data.journal[index].content"
      :definitions="{
        image: {
          tip: $t('journal.uploadAnImageTip'),
          icon: 'add_photo_alternate',
          handler: () => $emit('imgUpload'),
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
        ['image'],
      ]"
      dense
    />
    <div v-else class="q-px-sm q-pb-xs text-caption text-grey-4 ellipsis" v-html="plainPreview" />
    <div class="q-pb-sm" v-if="!compact" />
  </q-expansion-item>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';

import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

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

    return {
      campaign,
      config,
      plainPreview,
      pinIcon,
      pin,
    };
  },
});
</script>

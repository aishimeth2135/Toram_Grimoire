<script lang="ts" setup>
import { computed, ref, type VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

import PaperChoice from '@/components/ui/form/paper-choice.vue'

interface Props {
  items: { enabled: boolean }[]
  disableLabel: string
  listLabel: string
  emptyText: string
}

interface Slots {
  settings(context: { detailVisible: boolean }): VNodeChild
  list(): VNodeChild
  tips?(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const disabled = defineModel<boolean>('disabled', { required: true })

const { t } = useI18n()

const showList = ref(false)
const detailVisible = ref(true)

const enabledCount = computed(() =>
  disabled.value ? 0 : props.items.filter(item => item.enabled).length
)
</script>

<template>
  <div class="mb-2 flex flex-wrap items-center justify-between gap-x-2">
    <div class="flex items-center gap-3 text-sm text-(--sim-muted) tabular-nums">
      <span>{{ t('character-simulator.workbench.added') }} {{ items.length }}</span>
      <span :class="{ 'text-(--sim-positive)': enabledCount }">
        {{ t('character-simulator.workbench.on') }} {{ enabledCount }}
      </span>
    </div>
    <cy-button-toggle v-model:selected="disabled" class="min-h-11">{{
      disableLabel
    }}</cy-button-toggle>
  </div>
  <p v-if="disabled" class="mb-3 text-sm text-(--sim-loss)">
    {{ t('character-simulator.workbench.effects-disabled') }}
  </p>
  <div class="sim-tabs grid grid-cols-2">
    <button
      type="button"
      class="sim-action"
      :class="{ active: !showList }"
      @click="showList = false"
    >
      {{ t('character-simulator.workbench.settings') }}
    </button>
    <button type="button" class="sim-action" :class="{ active: showList }" @click="showList = true">
      {{ listLabel }}
    </button>
  </div>
  <div v-show="!showList" class="mt-2">
    <template v-if="items.length">
      <PaperChoice
        :selected="detailVisible"
        class="mb-1 text-sm"
        @click="detailVisible = !detailVisible"
      >
        {{ t('character-simulator.registlet-build.show-detail') }}
      </PaperChoice>
      <slot name="settings" :detail-visible="detailVisible" />
    </template>
    <div v-else class="space-y-3 py-6 text-center">
      <p class="text-(--sim-muted)">{{ emptyText }}</p>
      <button type="button" class="sim-action sim-primary" @click="showList = true">
        <cy-icon icon="lucide:plus" />{{ t('character-simulator.workbench.overview') }}
      </button>
    </div>
    <slot name="tips" />
  </div>
  <div v-show="showList" class="mt-3">
    <slot name="list" />
  </div>
</template>

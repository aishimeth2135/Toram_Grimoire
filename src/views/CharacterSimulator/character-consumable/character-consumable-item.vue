<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ConsumableItem } from '@/lib/Character/ConsumableBuild'

import SimulatorRadio from '../common/simulator-radio.vue'
import ConsumableCaption from './consumable-caption.vue'

interface Props {
  item: ConsumableItem
  detailVisible: boolean
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <div class="border-b border-(--sim-line) py-1 last:border-0">
    <div class="flex items-start">
      <SimulatorRadio
        class="flex-1"
        :selected="item.enabled"
        @click="item.belongCategory.toggleItem(item.base)"
      >
        <span class="min-w-0">{{ item.base.name }}</span>
      </SimulatorRadio>
      <button
        type="button"
        class="sim-action w-11 shrink-0 text-(--sim-muted)!"
        :title="t('global.remove')"
        @click="item.remove()"
      >
        <cy-icon icon="lucide:trash-2" />
      </button>
    </div>
    <ConsumableCaption v-if="detailVisible" :consumable="item.base" class="pb-2 pl-9 text-sm" />
  </div>
</template>

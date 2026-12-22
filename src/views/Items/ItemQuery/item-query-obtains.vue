<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { type BagItemObtain, getObtainTypeKey } from '@/lib/Items/BagItem'

import ItemQueryDyeDisplay from './item-query-dye-display.vue'

interface Props {
  obtains: BagItemObtain[]
}

defineProps<Props>()

const { t } = useI18n()

const icons: Record<string, string> = {
  mobs: 'lucide:package',
  boss: 'lucide:package',
  mini_boss: 'lucide:package',
  quest: 'lucide:scroll-text',
  smith: 'lucide:hammer',
  unknown: 'lucide:file-question-mark',
  other: 'lucide:diamond',
  box: 'mdi:treasure-chest',
  exchange: 'lucide:shopping-bag',
  ex_skill: 'lucide:diamond',
}
</script>

<template>
  <div class="divide-y divide-(--sim-line)">
    <div
      v-for="(data, index) in obtains"
      :key="index"
      class="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5"
    >
      <span class="text-primary-80 inline-flex items-center gap-1 text-sm">
        <cy-icon
          :icon="icons[data.type ?? 'unknown'] ?? icons.unknown"
          class="text-primary-80"
          small
        />
        {{ t(getObtainTypeKey(data.type)) }}
      </span>
      <span>{{
        data.type === 'smith' ? t('item-query.equipment-detail.production-equipment') : data.name
      }}</span>
      <ItemQueryDyeDisplay v-if="data.dye" :dye="data.dye" />
      <span v-if="data.map" class="inline-flex items-center gap-1 text-sm text-(--sim-muted)">
        <cy-icon icon="lucide:map" small />{{ data.map }}
      </span>
    </div>
  </div>
</template>

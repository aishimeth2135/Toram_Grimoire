<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { type BagItemObtain, getObtainTypeKey } from '@/lib/Items/BagItem'

import ItemQueryDyeDisplay from '../ItemQuery/item-query-dye-display.vue'

interface Props {
  obtains: BagItemObtain[]
  typeLabel?: (item: BagItemObtain) => string
  smithLabel?: string
  showContext?: boolean
}

withDefaults(defineProps<Props>(), { showContext: false })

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
  synthesist: 'lucide:flask-conical',
  raid: 'lucide:swords',
  trade: 'lucide:hand-coins',
  world_drop: 'lucide:globe',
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
          :icon="data.type ? (icons[data.type] ?? icons.unknown) : 'lucide:package'"
          class="text-primary-80"
          small
        />
        {{ typeLabel?.(data) ?? t(getObtainTypeKey(data.type)) }}
      </span>
      <span v-if="data.type === 'smith' && smithLabel">{{ smithLabel }}</span>
      <span v-else-if="data.name || data.nameSuffix"
        >{{ data.name }}
        <span v-if="data.nameSuffix" class="text-sm text-(--sim-muted)">{{
          data.nameSuffix
        }}</span></span
      >
      <span v-if="showContext && data.npc">{{ data.npc }}</span>
      <span v-if="showContext && data.event" class="text-sm text-(--sim-muted)">{{
        data.event
      }}</span>
      <ItemQueryDyeDisplay v-if="data.dye" :dye="data.dye" />
      <span v-if="data.map" class="inline-flex items-center gap-1 text-sm text-(--sim-muted)">
        <cy-icon icon="lucide:map" small />{{ data.map }}
      </span>
    </div>
  </div>
</template>

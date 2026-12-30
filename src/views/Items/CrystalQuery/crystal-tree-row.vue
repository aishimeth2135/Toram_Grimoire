<script lang="ts" setup>
import type { BagCrystal } from '@/lib/Items/BagItem'

import type { StatOption } from '@/components/views/items/setup'
import CrystalQueryResultItem from './crystal-query-result-item.vue'

interface Props {
  crystal: BagCrystal
  opened: Set<string>
  preview: StatOption | null
}
interface Emits {
  (evt: 'toggle', id: string, open: boolean): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <div :data-crystal="crystal.id">
    <CrystalQueryResultItem
      :crystal="crystal"
      :expanded="opened.has(crystal.id)"
      :preview="preview"
      @toggle="emit('toggle', crystal.id, $event)"
    />
  </div>
</template>

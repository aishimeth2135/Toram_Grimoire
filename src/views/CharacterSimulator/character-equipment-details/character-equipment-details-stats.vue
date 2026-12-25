<script lang="ts" setup>
import type { StatRestriction } from '@/lib/Character/Stat'

import CharacterEquipmentDetailsStat from './character-equipment-details-stat.vue'

interface Props {
  stats: readonly StatRestriction[]
}

defineProps<Props>()
</script>

<template>
  <span class="grid grid-cols-2 gap-x-3 tabular-nums">
    <CharacterEquipmentDetailsStat v-for="stat in stats" :key="stat.statId" :stat="stat" />
  </span>
</template>

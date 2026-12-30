<script lang="ts" setup>
import { computed } from 'vue'

import type { StatRestriction } from '@/lib/Character/Stat'

import CharacterEquipmentDetailsStat from './character-equipment-details-stat.vue'

interface Props {
  stats: readonly StatRestriction[]
  groupRestrictions?: boolean
}

const props = withDefaults(defineProps<Props>(), { groupRestrictions: false })

const mainStats = computed<readonly StatRestriction[]>(() =>
  props.groupRestrictions ? props.stats.filter(stat => stat.isPlain()) : props.stats
)

const restrictedStats = computed<StatRestriction[]>(() =>
  props.groupRestrictions ? props.stats.filter(stat => !stat.isPlain()) : []
)
</script>

<template>
  <span class="grid grid-cols-2 gap-x-3 tabular-nums">
    <CharacterEquipmentDetailsStat v-for="stat in mainStats" :key="stat.statId" :stat="stat" />
    <span
      v-if="restrictedStats.length"
      class="col-span-full grid grid-cols-2 gap-x-3"
      :class="{ 'border-line mt-1 border-t pt-1': mainStats.length }"
    >
      <CharacterEquipmentDetailsStat
        v-for="stat in restrictedStats"
        :key="stat.statId"
        :stat="stat"
        compact
      />
    </span>
  </span>
</template>

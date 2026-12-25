<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetailsStat from '../character-equipment-details/character-equipment-details-stat.vue'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()
</script>

<template>
  <div v-if="equipment.stats.length" class="px-4 pb-2 text-sm">
    <CharacterEquipmentDetailsStat
      v-for="stat in equipment.stats"
      :key="stat.statId"
      :stat="stat"
    />
  </div>
</template>

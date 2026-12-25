<script lang="ts" setup>
import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetailsStats from '../character-equipment-details/character-equipment-details-stats.vue'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()
</script>

<template>
  <CharacterEquipmentDetailsStats
    v-if="equipment.stats.length"
    :stats="equipment.stats"
    class="px-4 pb-2 text-sm"
  />
</template>

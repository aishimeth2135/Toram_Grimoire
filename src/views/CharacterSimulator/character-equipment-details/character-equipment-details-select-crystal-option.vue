<script lang="ts" setup>
import { computed } from 'vue'

import type { BagCrystal } from '@/lib/Items/BagItem'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import CharacterEquipmentDetailsStat from './character-equipment-details-stat.vue'

interface Props {
  equipmentRelatedCrystals: BagCrystal[]
  crystal: BagCrystal
  selected: boolean
  showCrystalStats: boolean
}

const props = defineProps<Props>()

const optionDisabled = computed(() => {
  const checkEnchaner = !props.equipmentRelatedCrystals.some(
    relatedCrystal => relatedCrystal.name === props.crystal.name
  )

  return !checkEnchaner
})
</script>

<template>
  <PaperChoice class="w-full" :selected="selected" :disabled="optionDisabled">
    <span class="min-w-0">
      <span class="flex items-center gap-1.5"
        ><cy-icon :icon="crystal.crystalIconPath" />{{ crystal.name }}</span
      >
      <span v-if="showCrystalStats" class="mt-1 block text-sm">
        <CharacterEquipmentDetailsStat
          v-for="stat in crystal.stats"
          :key="stat.statId"
          :stat="stat"
        />
      </span>
    </span>
  </PaperChoice>
</template>

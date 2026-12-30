<script lang="ts" setup>
import { computed } from 'vue'

import type { BagCrystal } from '@/lib/Items/BagItem'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import CharacterEquipmentDetailsStats from './character-equipment-details-stats.vue'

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
  <PaperChoice
    class="w-full"
    :align-first-line="showCrystalStats"
    :selected="selected"
    :disabled="optionDisabled"
  >
    <span class="min-w-0 grow">
      <span class="flex items-center gap-1.5"
        ><cy-icon :icon="crystal.crystalIconPath" />{{ crystal.name }}</span
      >
      <CharacterEquipmentDetailsStats
        v-if="showCrystalStats"
        :stats="crystal.stats"
        group-restrictions
        class="mt-1 text-sm"
      />
    </span>
  </PaperChoice>
</template>

<script lang="ts" setup>
import { EquipmentCrystal } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetailsStat from './character-equipment-details-stat.vue'

interface Props {
  crystal: EquipmentCrystal
}
interface Emits {
  (evt: 'remove', crystal: EquipmentCrystal): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <div>
    <div class="border-line flex w-full items-center border-b py-1">
      <div class="flex shrink-0 items-center">
        <cy-icon :icon="crystal.crystalIconPath" />
        <span class="text-ink ml-1.5 text-sm">{{ crystal.name }}</span>
      </div>
      <button class="paper-action ml-auto" @click="emit('remove', crystal)">
        <cy-icon icon="lucide:x" />
      </button>
    </div>
    <div class="mt-1.5 pr-2 pl-3">
      <CharacterEquipmentDetailsStat
        v-for="(stat, index) in crystal.stats"
        :key="index"
        :stat="stat"
      />
    </div>
  </div>
</template>

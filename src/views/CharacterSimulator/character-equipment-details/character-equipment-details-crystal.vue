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
    <div class="flex w-full items-center border-b border-(--sim-line) py-1">
      <div class="flex shrink-0 items-center">
        <cy-icon :icon="crystal.crystalIconPath" />
        <span class="ml-1.5 text-sm text-(--sim-ink)">{{ crystal.name }}</span>
      </div>
      <button class="sim-action ml-auto" @click="emit('remove', crystal)">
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

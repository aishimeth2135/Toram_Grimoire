<script lang="ts" setup>
import { EquipmentCrystal } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetailsStats from './character-equipment-details-stats.vue'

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
      <div class="flex min-w-0 items-center wrap-anywhere">
        <cy-icon :icon="crystal.crystalIconPath" />
        <span class="text-ink ml-1.5 text-sm">{{ crystal.name }}</span>
      </div>
      <button class="paper-action ml-auto w-11 shrink-0" @click="emit('remove', crystal)">
        <cy-icon icon="lucide:x" />
      </button>
    </div>
    <CharacterEquipmentDetailsStats :stats="crystal.stats" class="mt-1.5 px-1 text-sm" />
  </div>
</template>

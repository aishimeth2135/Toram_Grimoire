<script lang="ts" setup>
import { type CharacterEquipment, EquipmentKinds } from '@/lib/Character/CharacterEquipment'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()
</script>

<template>
  <div class="flex min-w-0 items-center gap-2">
    <cy-icon
      :icon="
        equipment.is(EquipmentKinds.Avatar)
          ? equipment.categoryIcon
          : equipment.getCategoryImagePath()
      "
    />
    <span class="min-w-0 wrap-anywhere">{{ equipment.name }}</span>
    <span
      v-if="equipment.supportRefining && equipment.refining !== 0"
      class="text-primary-ink shrink-0 tabular-nums"
      >+{{ equipment.refining }}</span
    >
  </div>
</template>

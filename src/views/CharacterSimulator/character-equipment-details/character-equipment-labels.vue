<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import { getEquipmentLabelColorClasses } from '../common/equipment-label-colors'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()
</script>

<template>
  <span
    v-if="equipment.labels.length"
    class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--sim-muted)"
  >
    <span
      v-for="label in equipment.labels"
      :key="label.id"
      class="inline-flex min-w-0 items-center gap-1.5 wrap-anywhere"
    >
      <span
        class="size-2.5 shrink-0 rounded-sm"
        :class="getEquipmentLabelColorClasses(label.color).background"
      />
      {{ label.text }}
    </span>
  </span>
</template>

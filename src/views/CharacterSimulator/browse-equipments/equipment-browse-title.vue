<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()
</script>

<template>
  <div class="text-primary-80 flex min-h-9 flex-wrap items-center wrap-anywhere">
    {{ equipment.name }}
    <span v-if="equipment.supportRefining" class="text text-blue-70 ml-2 inline-flex items-center">
      <span class="text-primary-60 mr-0.5">
        {{ equipment.basicValue }}
      </span>
      <span v-if="equipment.refining > 0">{{ `+${equipment.refiningText}` }}</span>
    </span>
  </div>
</template>

<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import CommonEquipmentIcon from './common-equipment-icon.vue'

interface Props {
  equipment: CharacterEquipment
  equipped?: boolean
}

withDefaults(defineProps<Props>(), {
  equipped: false,
})
</script>

<template>
  <div
    class="relative grid size-10 shrink-0 place-items-center rounded-full border bg-(--sim-paper)"
    :class="equipped ? 'border-(--sim-positive)' : 'border-(--sim-line)'"
  >
    <CommonEquipmentIcon :equipment="equipment" width="1.5rem" />
    <cy-icon
      v-if="equipped"
      icon="lucide:circle-check"
      class="absolute -right-1 -bottom-1 rounded-full bg-(--sim-paper) text-(--sim-positive)"
    />
  </div>
</template>

<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import EquipmentIcon from './equipment-icon.vue'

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
    class="bg-paper relative grid size-10 shrink-0 place-items-center rounded-full border"
    :class="equipped ? 'border-positive' : 'border-line'"
  >
    <EquipmentIcon :equipment="equipment" width="1.5rem" />
    <cy-icon
      v-if="equipped"
      icon="lucide:circle-check"
      class="bg-paper text-positive absolute -right-1 -bottom-1 rounded-full"
    />
  </div>
</template>

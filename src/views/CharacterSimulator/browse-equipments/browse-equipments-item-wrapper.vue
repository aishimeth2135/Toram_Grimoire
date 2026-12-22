<script lang="ts" setup>
import type { VNodeChild } from 'vue'

import { useDevice } from '@/shared/composables/Device'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetails from '../character-equipment-details/character-equipment-details.vue'

interface Props {
  equipment: CharacterEquipment
  equipped: boolean
  selected: boolean
}

interface Slots {
  default(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()

const { device } = useDevice()
</script>

<template>
  <cy-popover placement="right-start" triggers="hover" custom :disabled="!device.isWideLarge">
    <div
      class="border-line border-b transition-colors"
      :class="
        selected ? 'bg-primary-10 shadow-[inset_3px_0_var(--app-primary-70)]' : 'hover:bg-primary-5'
      "
    >
      <slot />
    </div>
    <template #popper>
      <div class="paper-theme sim-theme pointer-events-none w-88 max-w-full">
        <CharacterEquipmentDetails
          :equipment="equipment"
          :equipped="equipped"
          compact
          class="[--app-paper-alpha:100%]!"
        />
      </div>
    </template>
  </cy-popover>
</template>

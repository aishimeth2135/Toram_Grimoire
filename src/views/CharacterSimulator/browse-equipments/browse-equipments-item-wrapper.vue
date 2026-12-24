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
  <cy-popover
    placement="right-start"
    triggers="hover"
    custom
    popper-content-class="paper-theme sim-theme sim-equipment-preview w-88 max-w-full shadow-md"
    :disabled="!device.isWideLarge"
  >
    <div
      class="border-line border-b transition-colors"
      :class="
        selected ? 'bg-primary-10 shadow-[inset_3px_0_var(--app-primary-70)]' : 'hover:bg-primary-5'
      "
    >
      <slot />
    </div>
    <template #popper>
      <CharacterEquipmentDetails
        :equipment="equipment"
        :equipped="equipped"
        compact
        class="pointer-events-none [--app-paper-alpha:100%]!"
      />
    </template>
  </cy-popover>
</template>

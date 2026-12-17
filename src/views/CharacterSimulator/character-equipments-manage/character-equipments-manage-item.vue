<script lang="ts" setup>
import type { VNodeChild } from 'vue'

import { useDevice } from '@/shared/composables/Device'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import BrowseEquipmentInfoSimplified from '../browse-equipments/browse-equipment-info-simplified.vue'
import BrowseEquipmentsItemWrapper from '../browse-equipments/browse-equipments-item-wrapper.vue'
import EquipmentBrowseTitle from '../browse-equipments/equipment-browse-title.vue'
interface Props {
  equipment: CharacterEquipment
  selected?: boolean
}

interface Slots {
  'current-action'(): VNodeChild
}

withDefaults(defineProps<Props>(), {
  selected: false,
})

defineSlots<Slots>()

const { device } = useDevice()
</script>

<template>
  <BrowseEquipmentsItemWrapper :equipment="equipment" :equipped="false" :selected="selected">
    <div class="flex min-h-16 cursor-pointer items-center gap-1 p-2">
      <slot name="current-action" />
      <EquipmentBrowseTitle :equipment="equipment" />
    </div>
    <BrowseEquipmentInfoSimplified v-if="selected && device.isMobile" :equipment="equipment" />
  </BrowseEquipmentsItemWrapper>
</template>

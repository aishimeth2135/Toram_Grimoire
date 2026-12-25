<script lang="ts" setup>
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, nextTick, onMounted, onUpdated, useTemplateRef } from 'vue'

import { useCharacterStore } from '@/stores/views/character'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import BrowseEquipmentsListItem from './browse-equipments-list-item.vue'

interface Props {
  equipments: CharacterEquipment[]
  currentEquipment?: CharacterEquipment | null
  pickForEdit?: (equipment: CharacterEquipment) => void
  checkEquipmentValid: (equipment: CharacterEquipment) => boolean
}

interface Emits {
  (evt: 'copy'): void
  (evt: 'remove'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const selectedEquipment = defineModel<CharacterEquipment | null>('selectedEquipment', {
  required: true,
})

const characterStore = useCharacterStore()

const isEquipped = (equipment: CharacterEquipment) =>
  props.currentEquipment === undefined
    ? characterStore.currentCharacter.equipmentFields.some(field => field.equipment === equipment)
    : props.currentEquipment === equipment

const equipmentsContainer = useTemplateRef('equipmentsContainer')
const equipmentsVirtualizer = useVirtualizer(
  computed(() => ({
    count: props.equipments.length,
    getScrollElement: () => equipmentsContainer.value,
    getItemKey: (index: number) => props.equipments[index]!.id,
    estimateSize: () => 72,
    overscan: 5,
  }))
)

onMounted(async () => {
  if (!selectedEquipment.value) {
    return
  }

  const selectedIndex = props.equipments.indexOf(selectedEquipment.value)
  if (selectedIndex === -1) {
    return
  }

  await nextTick()
  equipmentsVirtualizer.value.scrollToIndex(selectedIndex, { align: 'center' })
})

// Vue clears row refs before detaching their nodes. Prune the virtualizer's
// observers after the DOM update so removed rows cannot report a zero size.
onUpdated(() => equipmentsVirtualizer.value.measureElement(null))
</script>

<template>
  <div ref="equipmentsContainer" class="min-h-0 grow overflow-y-auto overscroll-contain">
    <div class="relative w-full" :style="{ height: `${equipmentsVirtualizer.getTotalSize()}px` }">
      <div
        v-for="virtualItem in equipmentsVirtualizer.getVirtualItems()"
        :key="equipments[virtualItem.index]!.id"
        :ref="element => element && equipmentsVirtualizer.measureElement(element as Element)"
        :data-index="virtualItem.index"
        class="absolute top-0 left-0 w-full"
        :style="{ transform: `translateY(${virtualItem.start}px)` }"
      >
        <BrowseEquipmentsListItem
          v-model:selected-equipment="selectedEquipment"
          :equipment="equipments[virtualItem.index]!"
          :equipped="isEquipped(equipments[virtualItem.index]!)"
          :pick-for-edit="pickForEdit"
          :invalid="!checkEquipmentValid(equipments[virtualItem.index]!)"
          @copy="emit('copy')"
          @remove="emit('remove')"
        />
      </div>
    </div>
  </div>
</template>

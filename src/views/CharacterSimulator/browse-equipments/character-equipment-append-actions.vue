<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { CharacterEquipment, EquipmentTypes } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentAppend from '../character-equipment-append/character-equipment-append.vue'

import PaperMenu from '@/components/ui/overlay/paper-menu.vue'

import { useCharacterSimulatorState } from '../setup'
import { useEquipmentsDisplayedItems } from './setup'

interface Props {
  iconOnly?: boolean
}

withDefaults(defineProps<Props>(), { iconOnly: false })

const equipmentAppendVisible = defineModel<boolean>('appending', { default: false })

const characterStore = useCharacterStore()

const { t } = useI18n()

const { editEquipment } = useCharacterSimulatorState()

const getEquipmentTypeImage = CharacterEquipment.getImagePath

const createCustomEquipment = (type: EquipmentTypes) => {
  const name = t('character-simulator.create-custom-equipment.equipment-default-name', {
    type: CharacterEquipment.getTypeText(type),
  })
  const newEquip = CharacterEquipment.createEmpty(name, type)
  const equipment = characterStore.appendEquipment(newEquip)
  if (equipment) {
    editEquipment(equipment)
  }
}

const { displayedItems } = useEquipmentsDisplayedItems()
</script>

<template>
  <div class="flex items-center" :class="{ 'text-sm': !iconOnly }">
    <button
      class="paper-action min-w-11"
      :title="t('character-simulator.browse-equipments.append-equipments')"
      @click="equipmentAppendVisible = true"
    >
      <cy-icon icon="lucide:list-plus" width="1.25rem" />
      <template v-if="!iconOnly">{{
        t('character-simulator.browse-equipments.append-equipments')
      }}</template>
    </button>
    <PaperMenu :title="t('character-simulator.custom-equipment.button-title')">
      <template #trigger="{ shown }">
        <button
          class="paper-action min-w-11"
          :class="{ active: shown }"
          :title="t('character-simulator.browse-equipments.custom')"
        >
          <cy-icon icon="lucide:pencil-sparkles" width="1.25rem" />
          <template v-if="!iconOnly">{{
            t('character-simulator.browse-equipments.custom')
          }}</template>
        </button>
      </template>
      <template #default="{ hide }">
        <p class="text-muted px-2 py-1 text-sm">
          {{ t('character-simulator.create-custom-equipment.select-equipment-type-message') }}
        </p>
        <div
          v-for="[category, types] of displayedItems"
          :key="category"
          class="border-line grid grid-cols-2 gap-1 border-b py-1 last:border-0"
        >
          <button
            v-for="item in types"
            :key="item"
            class="paper-action justify-start! text-left"
            @click="(hide(), createCustomEquipment(item))"
          >
            <cy-icon :icon="getEquipmentTypeImage(item)" width="1.4rem" />
            {{ CharacterEquipment.getTypeText(item) }}
          </button>
        </div>
      </template>
    </PaperMenu>
    <CharacterEquipmentAppend v-model:visible="equipmentAppendVisible" />
  </div>
</template>

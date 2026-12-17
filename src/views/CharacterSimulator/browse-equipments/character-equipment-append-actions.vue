<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { CharacterEquipment, EquipmentTypes } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentAppend from '../character-equipment-append/character-equipment-append.vue'

import SimulatorMenu from '../common/simulator-menu.vue'

import { useCharacterSimulatorState } from '../setup'
import { useEquipmentsDisplayedItems } from './setup'

const characterStore = useCharacterStore()

const { t } = useI18n()

const { editEquipment } = useCharacterSimulatorState()

const equipmentAppendVisible = ref(false)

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
  <div class="flex items-center text-sm">
    <button class="sim-action" @click="equipmentAppendVisible = true">
      <cy-icon icon="lucide:plus" />{{
        t('character-simulator.browse-equipments.append-equipments')
      }}
    </button>
    <SimulatorMenu :title="t('character-simulator.custom-equipment.button-title')">
      <template #trigger="{ shown }">
        <button class="sim-action" :class="{ active: shown }">
          <cy-icon icon="lucide:pencil" />{{ t('character-simulator.browse-equipments.custom') }}
        </button>
      </template>
      <template #default="{ hide }">
        <p class="px-2 py-1 text-sm text-(--sim-muted)">
          {{ t('character-simulator.create-custom-equipment.select-equipment-type-message') }}
        </p>
        <div
          v-for="[category, types] of displayedItems"
          :key="category"
          class="grid grid-cols-2 gap-1 border-b border-(--sim-line) py-1 last:border-0"
        >
          <button
            v-for="item in types"
            :key="item"
            class="sim-action justify-start! text-left"
            @click="(hide(), createCustomEquipment(item))"
          >
            <cy-icon :icon="getEquipmentTypeImage(item)" width="1.4rem" />
            {{ CharacterEquipment.getTypeText(item) }}
          </button>
        </div>
      </template>
    </SimulatorMenu>
    <CharacterEquipmentAppend v-model:visible="equipmentAppendVisible" />
  </div>
</template>

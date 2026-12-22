<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import BrowseEquipmentsListItem from './browse-equipments-list-item.vue'

import { useEquipmentActions } from './setup'

const selectedEquipment = defineModel<CharacterEquipment | null>('selectedEquipment', {
  required: true,
})

const { copyEquipment, removeEquipment } = useEquipmentActions(selectedEquipment)

const { t } = useI18n()

const { currentCharacter } = storeToRefs(useCharacterStore())

const fieldEquipments = computed<CharacterEquipment[]>(() => {
  return currentCharacter.value.equipmentFields
    .map(field => field.equipment)
    .filter(equip => equip) as CharacterEquipment[]
})
</script>

<template>
  <div>
    <BrowseEquipmentsListItem
      v-for="equip in fieldEquipments"
      :key="equip.instanceId"
      v-model:selected-equipment="selectedEquipment"
      :equipment="equip"
      equipped
      @copy="copyEquipment"
      @remove="removeEquipment"
    />
    <p v-if="!fieldEquipments.length" class="p-4 text-sm text-(--sim-muted)">
      {{ t('character-simulator.character-dashboard.no--any-equipment-tips') }}
    </p>
  </div>
</template>

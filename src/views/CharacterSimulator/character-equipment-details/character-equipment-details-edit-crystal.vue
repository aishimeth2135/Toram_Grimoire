<script lang="ts" setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import EquipmentEditModeButton from './equipment-edit-mode-button.vue'
import CharacterEquipmentDetailsCrystal from './character-equipment-details-crystal.vue'
import CharacterEquipmentDetailsSelectCrystal from './character-equipment-details-select-crystal.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()

const isEditing = ref(props.equipment.crystalCount === 0)
watch(
  () => props.equipment,
  () => {
    isEditing.value = props.equipment.crystalCount === 0
  }
)
</script>

<template>
  <div class="flex size-full flex-col py-2">
    <template v-if="equipment.supportCrystal">
      <div class="mb-3 flex justify-end">
        <EquipmentEditModeButton v-model:is-editing="isEditing" />
      </div>
      <div v-if="equipment.missingCrystalRefs.length" class="mb-3 flex flex-col gap-1">
        <div
          v-for="({ reference }, index) in equipment.missingCrystalRefs"
          :key="index"
          class="flex items-center gap-2 text-sm text-(--sim-muted)"
        >
          <span>{{
            t('character-simulator.select-crystals.missing-crystal', { name: reference.name })
          }}</span>
          <cy-button-icon
            icon="lucide:circle-x"
            color="gray"
            @click="equipment.removeMissingCrystal(index)"
          />
        </div>
      </div>
      <template v-if="!isEditing">
        <div v-if="equipment.crystals.length > 0" class="max-w-60 space-y-5">
          <CharacterEquipmentDetailsCrystal
            v-for="crystal in equipment.crystals"
            :key="crystal.id"
            :crystal="crystal"
            @remove="equipment.removeCrystal($event)"
          />
        </div>
        <div
          v-else-if="!equipment.missingCrystalRefs.length"
          class="py-2 text-sm text-(--sim-muted)"
        >
          {{ t('character-simulator.select-crystals.crystal-empty-tips') }}
        </div>
      </template>
      <CharacterEquipmentDetailsSelectCrystal v-else :equipment="equipment" />
    </template>
    <div v-else class="text-sm text-(--sim-muted)">
      {{ t('character-simulator.select-crystals.equipment-type-not-support-crystal-tips') }}
    </div>
  </div>
</template>

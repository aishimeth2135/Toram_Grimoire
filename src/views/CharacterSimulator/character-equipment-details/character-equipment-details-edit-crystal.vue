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
  <div class="flex h-full flex-col">
    <template v-if="equipment.supportCrystal">
      <div class="mb-1 flex shrink-0 items-center justify-end gap-2">
        <div v-if="isEditing" class="text-muted mr-auto flex items-center gap-2 px-1">
          <cy-icon
            v-for="crystal in equipment.crystals"
            :key="crystal.id"
            :icon="crystal.crystalIconPath"
            :title="crystal.name"
            width="1.25rem"
          />
          <cy-icon
            v-for="{ index, reference } in equipment.missingCrystalRefs"
            :key="'missing-' + index"
            icon="lucide:circle-question-mark"
            :title="reference.name"
            width="1.25rem"
          />
          <cy-icon
            v-for="n in Math.max(0, 2 - equipment.crystalCount)"
            :key="'empty-' + n"
            icon="lucide:circle-dashed"
            width="1.25rem"
          />
        </div>
        <EquipmentEditModeButton
          v-model:is-editing="isEditing"
          :label="t('character-simulator.select-crystals.title')"
        />
      </div>
      <div v-if="equipment.missingCrystalRefs.length" class="mb-3 flex flex-col gap-1">
        <div
          v-for="({ reference }, index) in equipment.missingCrystalRefs"
          :key="index"
          class="text-muted flex items-center gap-2 text-sm"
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
      <div v-if="!isEditing" class="min-h-0 grow overflow-y-auto">
        <div v-if="equipment.crystals.length > 0" class="grid gap-3 @min-[33.75rem]:grid-cols-2">
          <CharacterEquipmentDetailsCrystal
            v-for="crystal in equipment.crystals"
            :key="crystal.id"
            :crystal="crystal"
            @remove="equipment.removeCrystal($event)"
          />
        </div>
        <div v-else-if="!equipment.missingCrystalRefs.length" class="text-muted py-2 text-sm">
          {{ t('character-simulator.select-crystals.crystal-empty-tips') }}
        </div>
      </div>
      <CharacterEquipmentDetailsSelectCrystal v-else :equipment="equipment" />
    </template>
    <div v-else class="text-muted text-sm">
      {{ t('character-simulator.select-crystals.equipment-type-not-support-crystal-tips') }}
    </div>
  </div>
</template>

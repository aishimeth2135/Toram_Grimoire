<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import EquipmentTraitCaption from '@/components/views/equipment/equipment-trait-caption.vue'

import EquipmentEditModeButton from './equipment-edit-mode-button.vue'
import PaperNumberInput from '@/components/ui/form/paper-number-input.vue'
import CharacterEquipmentDetailsSelectTrait from './character-equipment-details-select-trait.vue'
import CharacterEquipmentTraitTitle from './character-equipment-trait-title.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()

const isEditing = ref(!props.equipment.trait && !props.equipment.missingTrait)
watch(
  () => props.equipment,
  () => {
    isEditing.value = !props.equipment.trait && !props.equipment.missingTrait
  }
)

const maxStack = computed(() => props.equipment.trait?.getMaxStack() ?? 1)
</script>

<template>
  <div class="flex size-full flex-col py-2">
    <template v-if="equipment.supportTrait">
      <div class="mb-3 flex justify-end">
        <EquipmentEditModeButton v-model:is-editing="isEditing" />
      </div>
      <div v-if="equipment.missingTrait" class="mb-3 flex items-center gap-2 text-sm" role="status">
        <span>{{
          t('equipment-trait.saved-trait-missing', { id: equipment.missingTrait.id })
        }}</span>
        <button
          class="sim-action ml-auto w-11 shrink-0"
          :aria-label="t('equipment-trait.remove-saved-trait')"
          @click="equipment.removeTrait()"
        >
          <cy-icon icon="lucide:x" />
        </button>
      </div>
      <template v-if="!isEditing">
        <div v-if="equipment.trait">
          <div class="flex w-full items-center border-b border-(--sim-line) py-1">
            <CharacterEquipmentTraitTitle :equipment-trait="equipment.trait" />
            <button class="sim-action ml-auto w-11 shrink-0" @click="equipment.removeTrait()">
              <cy-icon icon="lucide:x" />
            </button>
          </div>
          <div class="mt-2 pl-1.5">
            <EquipmentTraitCaption :trait-item="equipment.trait!.base" class="text-sm" />
          </div>
          <div class="mt-6">
            <PaperNumberInput
              v-model:value="equipment.trait!.level"
              :title="t('equipment-trait.trait-level')"
              :range="[1, equipment.trait!.base.maxLevel]"
            />
          </div>
          <div v-if="maxStack > 1" class="mt-4">
            <PaperNumberInput
              v-model:value="equipment.trait!.currentStack"
              :title="t('character-simulator.select-trait.trait-stack')"
              :range="[1, maxStack]"
              max-button
            />
          </div>
        </div>
        <div v-else-if="!equipment.missingTrait" class="py-2 text-sm text-(--sim-muted)">
          {{ t('character-simulator.select-trait.trait-empty-tips') }}
        </div>
      </template>
      <CharacterEquipmentDetailsSelectTrait v-else :equipment="equipment" />
    </template>
    <div v-else class="text-sm text-(--sim-muted)">
      {{ t('character-simulator.select-trait.equipment-type-not-support-trait-tips') }}
    </div>
  </div>
</template>

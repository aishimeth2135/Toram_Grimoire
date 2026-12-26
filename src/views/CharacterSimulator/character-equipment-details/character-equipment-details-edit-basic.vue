<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import {
  equipmentCategoryKeys,
  CharacterEquipment,
  EquipmentKinds,
} from '@/lib/Character/CharacterEquipment'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperInput from '@/components/ui/form/paper-input.vue'
import PaperNumberInput from '@/components/ui/form/paper-number-input.vue'
import CharacterEquipmentDetailsEditLabel from './character-equipment-details-edit-label.vue'

interface Props {
  equipment: CharacterEquipment
}

defineProps<Props>()

const { t } = useI18n()
</script>

<!-- eslint-disable vue/no-mutating-props -->
<template>
  <div class="w-full space-y-3">
    <div>
      <PaperInput
        v-model:value="equipment.name"
        :title="t('character-simulator.equipment-basic-editor.equipment-name')"
      />
    </div>
    <div v-if="equipment.customTypeList">
      <div class="text-muted text-sm">
        {{ t('character-simulator.equipment-basic-editor.equipment-type') }}
      </div>
      <div class="flex flex-wrap gap-1">
        <button
          v-for="item in equipment.customTypeList"
          :key="item"
          class="paper-action"
          :class="{ active: equipment.type === item }"
          @click="equipment.type = item"
        >
          {{ t(equipmentCategoryKeys[item]) }}
        </button>
      </div>
    </div>
    <div class="grid gap-3 @min-[28.75rem]:grid-cols-2">
      <template v-if="equipment.is(EquipmentKinds.Weapon)">
        <PaperNumberInput v-model:value="equipment.basicValue" title="ATK" />
        <PaperNumberInput
          v-if="equipment.supportStability"
          v-model:value="equipment.stability"
          :title="t('character-simulator.equipment-info.stability')"
          unit="%"
          range="0~100"
        />
      </template>
      <template v-else-if="equipment.is(EquipmentKinds.Armor)">
        <PaperNumberInput v-model:value="equipment.basicValue" title="DEF" range="0~9999" />
      </template>
      <PaperNumberInput
        v-if="equipment.supportRefining"
        v-model:value="equipment.refining"
        :title="t('character-simulator.equipment-info.refining')"
        range="0~15"
        max-button
      />
    </div>
    <div class="border-line border-t pt-3">
      <CharacterEquipmentDetailsEditLabel :equipment="equipment" />
    </div>
    <div class="pb-1">
      <PaperChoice :selected="equipment.isCustom" @click="equipment.isCustom = !equipment.isCustom">
        {{ t('character-simulator.equipment-basic-editor.mark-as-custom-title') }}
      </PaperChoice>
      <div class="text-muted px-2.5 text-sm">
        {{ t('character-simulator.equipment-basic-editor.mark-as-custom-caption') }}
      </div>
    </div>
  </div>
</template>

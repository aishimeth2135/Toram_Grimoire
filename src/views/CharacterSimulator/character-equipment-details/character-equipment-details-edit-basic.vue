<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import {
  equipmentCategoryKeys,
  CharacterEquipment,
  EquipmentKinds,
} from '@/lib/Character/CharacterEquipment'

import SimulatorChoice from '../common/simulator-choice.vue'
import CommonPropInput from '../common/common-prop-input.vue'
import CommonPropNumberInput from '../common/common-prop-number-input.vue'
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
      <CommonPropInput
        v-model:value="equipment.name"
        :title="t('character-simulator.equipment-basic-editor.equipment-name')"
      />
    </div>
    <div v-if="equipment.customTypeList">
      <div class="text-sm text-(--sim-muted)">
        {{ t('character-simulator.equipment-basic-editor.equipment-type') }}
      </div>
      <div class="flex flex-wrap gap-1">
        <button
          v-for="item in equipment.customTypeList"
          :key="item"
          class="sim-action"
          :class="{ active: equipment.type === item }"
          @click="equipment.type = item"
        >
          {{ t(equipmentCategoryKeys[item]) }}
        </button>
      </div>
    </div>
    <div v-if="equipment.is(EquipmentKinds.Weapon)" class="space-y-3">
      <CommonPropNumberInput v-model:value="equipment.basicValue" title="ATK" />
      <CommonPropNumberInput
        v-if="equipment.supportStability"
        v-model:value="equipment.stability"
        :title="t('character-simulator.equipment-info.stability')"
        unit="%"
        range="0~100"
      />
    </div>
    <div v-else-if="equipment.is(EquipmentKinds.Armor)">
      <CommonPropNumberInput v-model:value="equipment.basicValue" title="DEF" range="0~9999" />
    </div>
    <div v-if="equipment.supportRefining">
      <CommonPropNumberInput
        v-model:value="equipment.refining"
        :title="t('character-simulator.equipment-info.refining')"
        range="0~15"
        max-button
      />
    </div>
    <div class="w-full max-w-xs">
      <CharacterEquipmentDetailsEditLabel :equipment="equipment" />
    </div>
    <div class="pb-1">
      <SimulatorChoice
        :selected="equipment.isCustom"
        @click="equipment.isCustom = !equipment.isCustom"
      >
        {{ t('character-simulator.equipment-basic-editor.mark-as-custom-title') }}
      </SimulatorChoice>
      <div class="px-2.5 text-sm text-(--sim-muted)">
        {{ t('character-simulator.equipment-basic-editor.mark-as-custom-caption') }}
      </div>
    </div>
  </div>
</template>

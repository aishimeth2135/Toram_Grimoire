<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { type Character, type EquipmentField, EquipmentFieldTypes } from '@/lib/Character/Character'
import { CharacterEquipment, EquipmentTypes } from '@/lib/Character/CharacterEquipment'

interface Props {
  character: Character
}

const props = defineProps<Props>()

const { t } = useI18n()

const fields = computed<EquipmentField[]>(() => [
  props.character.equipmentField(EquipmentFieldTypes.MainWeapon),
  props.character.equipmentField(EquipmentFieldTypes.SubWeapon),
])
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-1">
    <cy-icon
      v-for="field in fields"
      :key="field.type"
      :icon="
        field.equipmentType === EquipmentTypes.Empty
          ? 'lucide:circle-dashed'
          : CharacterEquipment.getImagePath(field.equipmentType)
      "
      :title="`${t('common.Equipment.field.' + field.type)} · ${CharacterEquipment.getTypeText(field.equipmentType)}`"
      width="1.5rem"
    />
  </span>
</template>

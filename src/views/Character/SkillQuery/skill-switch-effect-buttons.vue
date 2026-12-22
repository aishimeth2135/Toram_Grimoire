<template>
  <div class="flex flex-wrap gap-2">
    <SkillEquipmentButton
      v-for="equipment in allEquipments"
      :key="equipment.id"
      :equipments="[equipment.value]"
      :selected="equipment.id === selectedId"
      @click="emit('select-equipment', equipment.value)"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { EquipmentRestrictions } from '@/lib/Character/Stat'
import { SkillItem } from '@/lib/Skill/SkillComputing'

import SkillEquipmentButton from '@/components/views/skill/branch/skill-equipment-button.vue'

interface Props {
  skillItem: SkillItem
  selectedEquipment?: EquipmentRestrictions
}

interface Emits {
  (event: 'select-equipment', value: EquipmentRestrictions): void
}

const props = defineProps<Props>()

const emit = defineEmits<Emits>()

const fields = ['main', 'sub', 'body'] as const

const equipmentId = (equipment: EquipmentRestrictions) =>
  fields.map(key => equipment[key] ?? 'none').join('|')

const selectedId = computed(() => {
  const selected = props.selectedEquipment
  if (!selected) {
    return null
  }

  const effect = props.skillItem.findEffectItem(selected)
  const match = effect?.equipments.find(item =>
    fields.every(key => item[key] === null || item[key] === selected[key])
  )
  return match ? equipmentId(match) : null
})

const allEquipments = computed(() => {
  const result: Map<string, EquipmentRestrictions> = new Map()
  props.skillItem.effectItems
    .map(effect => effect.equipments)
    .flat()
    .forEach(item => {
      const id = equipmentId(item)
      if (!result.has(id)) {
        result.set(id, item)
      }
    })
  return [...result.entries()].map(([key, value]) => ({
    id: key,
    value,
  }))
})
</script>

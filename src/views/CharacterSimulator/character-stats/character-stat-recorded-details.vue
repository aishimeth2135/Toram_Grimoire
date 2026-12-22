<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  equipmentCategoryKeys,
  type CharacterEquipment,
  type CharacterEquipmentTrait,
  type EquipmentCrystal,
} from '@/lib/Character/CharacterEquipment'
import { type StatRecorded, type StatValueSource, StatValueSourceTypes } from '@/lib/Character/Stat'
import type { BagConsumable } from '@/lib/Items/BagItem'
import type { RegistletItemBase } from '@/lib/Registlet/RegistletItem'
import { type SkillBranch, SkillBranchNames } from '@/lib/Skill/Skill'

interface Props {
  stat: StatRecorded
}

interface DisplayedSource {
  category: string
  name: string
  value: string
}

const props = defineProps<Props>()

const { t } = useI18n()

const sourceOrder: StatValueSourceTypes[] = [
  StatValueSourceTypes.Equipment,
  StatValueSourceTypes.Crystal,
  StatValueSourceTypes.Trait,
  StatValueSourceTypes.Skill,
  StatValueSourceTypes.Food,
  StatValueSourceTypes.Consumable,
  StatValueSourceTypes.Registlet,
]

const describeSource = ({ type, src }: StatValueSource) => {
  switch (type) {
    case StatValueSourceTypes.Equipment: {
      const equipment = src as CharacterEquipment
      return { category: t(equipmentCategoryKeys[equipment.type]), name: equipment.name }
    }
    case StatValueSourceTypes.Crystal:
      return {
        category: t('character-simulator.character-stat-detail.crystal'),
        name: (src as EquipmentCrystal).name,
      }
    case StatValueSourceTypes.Trait:
      return {
        category: t('character-simulator.character-stat-detail.trait'),
        name: (src as CharacterEquipmentTrait).base.name,
      }
    case StatValueSourceTypes.Skill: {
      const branch = src as SkillBranch
      const category =
        branch.name === SkillBranchNames.Passive
          ? t('character-simulator.skill-build.passive-skills')
          : t('character-simulator.skill-build.active-skills')
      return { category, name: branch.parent.parent.name }
    }
    case StatValueSourceTypes.Food:
      return { category: t('character-simulator.character-stat-detail.food'), name: '' }
    case StatValueSourceTypes.Consumable:
      return {
        category: t('character-simulator.consumable-build.consumable'),
        name: (src as BagConsumable).name,
      }
    case StatValueSourceTypes.Registlet:
      return { category: t('common.Registlet.title'), name: (src as RegistletItemBase).name }
    default:
      return { category: t('character-simulator.character-stat-detail.additional-value'), name: '' }
  }
}

const displayedSources = computed<DisplayedSource[]>(() => {
  const order = (source: StatValueSource) =>
    source.type === null ? sourceOrder.length : sourceOrder.indexOf(source.type)

  return props.stat.sources
    .slice()
    .sort((first, second) => order(first) - order(second))
    .map(source => ({
      ...describeSource(source),
      value: props.stat.showValue(source.value),
    }))
})
</script>

<template>
  <div class="space-y-1.5">
    <div
      v-for="(source, idx) in displayedSources"
      :key="idx"
      class="flex items-baseline justify-between gap-2"
    >
      <div class="min-w-0 wrap-anywhere">
        <span class="text-(--sim-muted)">{{ source.category }}</span>
        <span v-if="source.name" class="ml-1.5">{{ source.name }}</span>
      </div>
      <span class="shrink-0 whitespace-nowrap tabular-nums">{{ source.value }}</span>
    </div>
  </div>
</template>

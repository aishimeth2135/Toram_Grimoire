<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  equipmentCategoryKeys,
  CharacterEquipment,
  EquipmentCrystal,
} from '@/lib/Character/CharacterEquipment'
import type { CharacterEquipmentTrait } from '@/lib/Character/CharacterEquipment'
import { StatRecorded, StatValueSourceTypes } from '@/lib/Character/Stat'
import { BagConsumable } from '@/lib/Items/BagItem'
import { RegistletItemBase } from '@/lib/Registlet/RegistletItem'
import { SkillBranch, SkillBranchNames } from '@/lib/Skill/Skill'

interface Props {
  stat: StatRecorded
}

const props = defineProps<Props>()

const { t } = useI18n()

const SOURCE_DISPLAY_ORDER: (StatValueSourceTypes | null)[] = [
  StatValueSourceTypes.Equipment,
  StatValueSourceTypes.Crystal,
  StatValueSourceTypes.Trait,
  StatValueSourceTypes.Skill,
  StatValueSourceTypes.Food,
  StatValueSourceTypes.Consumable,
]

// If `indexOf()` returns `-1`, sort `-1` to the end
const SOURCE_DISPLAY_ORDER_REVERSED = SOURCE_DISPLAY_ORDER.reverse()

const displayedSources = computed(() => {
  return props.stat.sources.slice().sort((item1, item2) => {
    const order1 = SOURCE_DISPLAY_ORDER_REVERSED.indexOf(item1.type)
    const order2 = SOURCE_DISPLAY_ORDER_REVERSED.indexOf(item2.type)
    return order2 - order1
  })
})
</script>

<template>
  <div class="space-y-1 pr-3 pl-1 text-sm">
    <div v-for="(src, idx) in displayedSources" :key="idx" class="flex items-center gap-2">
      <cy-icon icon="lucide:plus" small />
      <template v-if="src.type === StatValueSourceTypes.Skill">
        <div
          v-if="(src.src as SkillBranch).name === SkillBranchNames.Passive"
          class="text-primary-30"
        >
          {{ t('character-simulator.skill-build.passive-skills') }}
        </div>
        <div v-else class="text-primary-30">
          {{ t('character-simulator.skill-build.active-skills') }}
        </div>
        <div>
          {{ (src.src as SkillBranch).parent.parent.name }}
        </div>
      </template>
      <template v-else-if="src.type === StatValueSourceTypes.Equipment">
        <div class="text-orange-30">
          {{ t(equipmentCategoryKeys[(src.src as CharacterEquipment).type]) }}
        </div>
        <div>
          {{ (src.src as CharacterEquipment).name }}
        </div>
      </template>
      <template v-else-if="src.type === StatValueSourceTypes.Crystal">
        <div class="text-cyan-40">
          {{ t('character-simulator.character-stat-detail.crystal') }}
        </div>
        <div>
          {{ (src.src as EquipmentCrystal).name }}
        </div>
      </template>
      <div v-else-if="src.type === StatValueSourceTypes.Food" class="text-emerald-30">
        {{ t('character-simulator.character-stat-detail.food') }}
      </div>
      <template v-else-if="src.type === StatValueSourceTypes.Registlet">
        <div class="text-emerald-40">
          {{ t('common.Registlet.title') }}
        </div>
        <div>{{ (src.src as RegistletItemBase).name }}</div>
      </template>
      <template v-else-if="src.type === StatValueSourceTypes.Consumable">
        <div class="text-orange-30">
          {{ t('character-simulator.consumable-build.consumable') }}
        </div>
        <div>{{ (src.src as BagConsumable).name }}</div>
      </template>
      <template v-else-if="src.type === StatValueSourceTypes.Trait">
        <div class="text-blue-40">
          {{ t('character-simulator.character-stat-detail.trait') }}
        </div>
        <div>{{ (src.src as CharacterEquipmentTrait).base.name }}</div>
      </template>
      <div class="text-primary-50">
        {{ stat.showValue(src.value) }}
      </div>
    </div>
  </div>
</template>

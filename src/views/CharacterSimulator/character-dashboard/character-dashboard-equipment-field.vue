<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import ShowStat from '@/components/views/stat/show-stat.vue'

import EquipmentBrowseTitle from '../browse-equipments/equipment-browse-title.vue'
import CharacterEquipmentTraitTitle from '../character-equipment-details/character-equipment-trait-title.vue'

interface Props {
  equipment: CharacterEquipment
  index: number
}

defineProps<Props>()
const { t } = useI18n()
</script>

<template>
  <div class="grid gap-1 py-3 @min-[30rem]:grid-cols-[5rem_1fr]">
    <span class="text-muted hidden @min-[30rem]:block">{{
      index < 5
        ? t('character-simulator.workbench.slots.' + index)
        : t('character-simulator.workbench.avatar', { n: index - 4 })
    }}</span>
    <div class="min-w-0 space-y-2">
      <EquipmentBrowseTitle :equipment="equipment" class="text-base" />
      <CharacterEquipmentTraitTitle v-if="equipment.trait" :equipment-trait="equipment.trait" />
      <div v-if="equipment.stats.length" class="flex flex-wrap gap-y-1 tabular-nums">
        <ShowStat v-for="stat in equipment.stats" :key="stat.statId" :stat="stat" />
      </div>
    </div>
  </div>
</template>

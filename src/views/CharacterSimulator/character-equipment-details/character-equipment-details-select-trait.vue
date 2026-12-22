<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { fuzzySearch, prepareFuzzySearch } from '@/shared/utils/data/dataCommon.ts'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'

import SimulatorSearch from '../common/simulator-search.vue'
import CharacterEquipmentDetailsSelectTraitOption from './character-equipment-details-select-trait-option.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()
const allTraitItems = Grimoire.EquipmentTrait.equipmentTraitItems

const searchText = ref('')

const currentTraitItems = computed(() => {
  if (searchText.value === '') {
    return allTraitItems
  }
  const text = prepareFuzzySearch(searchText.value)
  return allTraitItems.filter(traitItem => fuzzySearch(text, traitItem.name))
})

const isTraitSelected = (item: EquipmentTraitItem) => {
  return props.equipment.trait?.base.id === item.id
}

const toggleTrait = (item: EquipmentTraitItem) => {
  props.equipment.setTrait(item)
}
</script>

<template>
  <div class="wd-lg:max-h-none flex max-h-96 min-h-0 grow flex-col gap-2">
    <SimulatorSearch v-model="searchText" class="shrink-0" :placeholder="t('global.search')" />
    <div class="min-h-0 grow overflow-y-auto">
      <CharacterEquipmentDetailsSelectTraitOption
        v-for="item in currentTraitItems"
        :key="item.id"
        :trait-item="item"
        :selected="isTraitSelected(item)"
        @select="toggleTrait(item)"
      />
      <p v-if="!currentTraitItems.length" class="p-3 text-sm text-(--sim-muted)">
        {{ t('common.tips.search-no-result') }}
      </p>
    </div>
  </div>
</template>

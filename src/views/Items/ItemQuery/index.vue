<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { registViewStatesCleaning } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import { CharacterEquipment, EquipmentKinds } from '@/lib/Character/CharacterEquipment'

import QueryPage from '@/components/query/query-page.vue'

import ItemQueryResultItem from './item-query-result-item.vue'
import ItemQuerySearch from './item-query-search.vue'

import { toggleAll, useItemFilters } from './filters'
import { useDyeSearchMode } from './modes/dye'
import { useItemLevelSearchMode } from './modes/item-level'
import { useNormalSearchMode } from './modes/normal'
import { useStatSearchMode } from './modes/stat'
import {
  type SearchMode,
  type SearchModeHandler,
  type SortOption,
  compareId,
  useItemQueryState,
} from './setup'

defineOptions({ name: 'ItemQuery' })

type SortHandler = (item1: CharacterEquipment, item2: CharacterEquipment) => number
const equipments = Grimoire.Items.equipments.map(equipment =>
  CharacterEquipment.fromOriginEquipment(equipment)
)
const { state, sortState } = useItemQueryState()
const normalMode = useNormalSearchMode()
const statMode = useStatSearchMode()
const itemLevelMode = useItemLevelSearchMode()
const dyeMode = useDyeSearchMode()
const modes = {
  'normal': normalMode,
  'stat': statMode,
  'item-level': itemLevelMode,
  'dye': dyeMode,
} satisfies Record<SearchMode, SearchModeHandler<unknown>>
const { t } = useI18n()

const filters = useItemFilters()

const currentMode = computed<SearchModeHandler<unknown>>(() => modes[state.currentMode])

const validEquipments = computed<CharacterEquipment[]>(() => filters.filter(equipments))
const searchResult = computed<CharacterEquipment[]>(() => {
  const result = currentMode.value.search(validEquipments.value).slice()
  result.sort(getSortHandler(sortState.currentSelected))
  return sortState.currentOrder === 'down' ? result.reverse() : result
})

function getSortHandler(option: SortOption): SortHandler {
  if (option === 'default') {
    return currentMode.value.sort
  }
  if (option === 'atk' || option === 'def') {
    const kind = option === 'atk' ? EquipmentKinds.Weapon : EquipmentKinds.Armor
    return (item1, item2) => {
      const value1 = item1.basicValue + (item1.is(kind) ? 9999 : 0)
      const value2 = item2.basicValue + (item2.is(kind) ? 9999 : 0)
      return value1 - value2
    }
  }
  if (option === 'stability') {
    return (item1, item2) => {
      const value1 = item1.is(EquipmentKinds.Weapon) ? item1.stability : -1
      const value2 = item2.is(EquipmentKinds.Weapon) ? item2.stability : -1
      return value1 === -1 && value2 === -1 ? currentMode.value.sort(item1, item2) : value1 - value2
    }
  }
  return option === 'name' ? (item1, item2) => item1.name.localeCompare(item2.name) : compareId
}

function resetConditions() {
  filters.reset()
  switch (state.currentMode) {
    case 'normal':
      normalMode.state.searchText = ''
      toggleAll(normalMode.state.targets, true)
      break
    case 'stat':
      statMode.state.currentStats = []
      statMode.state.statSearchText = ''
      break
    case 'item-level':
      itemLevelMode.state.min = 0
      itemLevelMode.state.max = 500
      break
    case 'dye':
      dyeMode.state.parts = ['A', 'B', 'C']
      dyeMode.selectColor(0)
      break
  }
}

const needsStat = computed(
  () => state.currentMode === 'stat' && !statMode.state.currentStats.length
)

const emptyText = computed(() => {
  if (needsStat.value) {
    return t('item-query.options-stat.select-stat.title')
  }

  return state.currentMode === 'dye' && !dyeMode.state.parts.length
    ? t('item-query.select-dye')
    : t('item-query.no-result-tips')
})

registViewStatesCleaning(ViewNames.ItemQuery)
</script>

<template>
  <QueryPage
    :title="t('app.page-title.item-query')"
    :items="searchResult"
    :count-text="t('item-query.results', { count: searchResult.length })"
    :empty-text="emptyText"
    :needs-stat="needsStat"
    @reset="resetConditions"
  >
    <template #header>
      <span class="flex items-center gap-1 text-sm text-(--sim-muted)">
        {{ t(`item-query.sort-options.options.${sortState.currentSelected}`) }}
        <cy-icon
          :icon="sortState.currentOrder === 'down' ? 'lucide:arrow-down' : 'lucide:arrow-up'"
          small
          class="text-primary-80"
        />
      </span>
    </template>
    <template #default="{ items }">
      <ItemQueryResultItem v-for="eq in items" :key="eq.origin!.id" :equipment="eq" />
    </template>
    <template #toolbar>
      <ItemQuerySearch :count="searchResult.length" />
    </template>
  </QueryPage>
</template>

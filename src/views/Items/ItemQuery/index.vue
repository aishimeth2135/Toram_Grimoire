<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { registViewStatesCleaning } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import { CharacterEquipment, EquipmentKinds } from '@/lib/Character/CharacterEquipment'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import ItemQueryResult from './item-query-result.vue'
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

registViewStatesCleaning(ViewNames.ItemQuery)
</script>

<template>
  <AppLayoutMain class="paper-theme item-query">
    <div class="mx-auto flex w-full min-w-0 grow flex-col px-2 pt-3 sm:px-3">
      <ItemQueryResult v-if="searchResult.length" :equipments="searchResult" />
      <div
        v-else
        class="flex grow flex-col items-center justify-center gap-3 py-10 text-(--sim-muted)"
      >
        <template v-if="state.currentMode === 'stat' && !statMode.state.currentStats.length">
          <cy-icon icon="lucide:scroll-text" width="2rem" class="text-(--sim-gold)" />
          {{ t('item-query.options-stat.select-stat.title') }}
        </template>
        <template v-else>
          <cy-icon icon="lucide:search-x" width="2rem" class="text-(--sim-gold)" />
          {{
            state.currentMode === 'dye' && !dyeMode.state.parts.length
              ? t('item-query.select-dye')
              : t('item-query.no-result-tips')
          }}
          <button class="sim-action bg-(--sim-paper)" @click="resetConditions">
            <cy-icon icon="lucide:rotate-ccw" />{{ t('item-query.reset-conditions') }}
          </button>
        </template>
      </div>
      <ItemQuerySearch :count="searchResult.length" />
    </div>
  </AppLayoutMain>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.item-query {
  background:
    linear-gradient(
      165deg,
      color-mix(in srgb, var(--app-blue-10) 56%, transparent),
      transparent 22rem
    ),
    linear-gradient(200deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
  font-variant-numeric: tabular-nums;
}

.item-query .app-layout-main--container {
  padding-bottom: 0;
}

.item-query :is(.sim-action, .sim-search) > svg {
  color: inherit;
}

.item-query input::placeholder {
  color: var(--sim-muted);
}

@media (width >= 880px) and (width < 1376px) {
  #app-root .app-left-menu--wrapper.wrapper-pinned ~ .item-query {
    padding-left: var(--app-side-menu-width);
  }

  #app-root .item-query .app-layout-main--container {
    max-width: 100%;
  }
}
</style>

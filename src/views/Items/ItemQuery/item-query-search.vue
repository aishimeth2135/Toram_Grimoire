<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { getAllColors } from '@/lib/Items/Dye'

import DyeColorButton from '@/components/common/dye-color-button.vue'
import CommonSearchableItemsPopover from '@/views/CharacterSimulator/common/common-searchable-items-popover.vue'

import { type DyePart, useDyeSearchMode } from './modes/dye'
import { useItemLevelSearchMode } from './modes/item-level'
import { useNormalSearchMode } from './modes/normal'
import { useStatSearchMode } from './modes/stat'
import { type SearchMode, type StatOption, searchModeOptions, useItemQueryState } from './setup'

const modeKeys = {
  'normal': 'item-query.modes.normal',
  'stat': 'item-query.modes.stat',
  'item-level': 'item-query.modes.item-level',
  'dye': 'item-query.modes.dye',
} as const satisfies { [K in SearchMode]: `item-query.modes.${K}` }

defineOptions({ name: 'ItemQuerySearch' })

const { t } = useI18n()
const { state } = useItemQueryState()
const normalMode = useNormalSearchMode()
const statMode = useStatSearchMode()
const itemLevelMode = useItemLevelSearchMode()
const dyeMode = useDyeSearchMode()

const allColorList = getAllColors()

const colorList1 = allColorList.filter(color => color <= 5)
const colorList2 = allColorList
  .filter(color => color > 5)
  .sort((colorA, colorB) => getDyeColorDisplayOrder(colorA) - getDyeColorDisplayOrder(colorB))

const currentModeOption = computed(() =>
  searchModeOptions.find(option => option.id === state.currentMode)
)
const itemLevelMaximum = computed<number>({
  get: () => itemLevelMode.state.max,
  set: value => {
    itemLevelMode.state.max = Math.max(Math.min(500, value), 0)
  },
})
const itemLevelMinimum = computed<number>({
  get: () => itemLevelMode.state.min,
  set: value => {
    itemLevelMode.state.min = Math.max(Math.min(500, value), 0)
  },
})
const statsSearchResult = computed(() => {
  const searchText = statMode.state.statSearchText.toLowerCase()
  return statMode.state.stats.filter(stat => stat.text.toLowerCase().includes(searchText))
})
const selectedStatIds = computed(() => statMode.state.currentStats.map(stat => stat.id))
const dyeParts: { id: DyePart; icon: string }[] = [
  { id: 'A', icon: 'lucide:letter-a' },
  { id: 'B', icon: 'lucide:letter-b' },
  { id: 'C', icon: 'lucide:letter-c' },
]

function getDyeColorDisplayOrder(colorNumber: number): number {
  if (colorNumber <= 5) {
    return colorNumber
  }

  const colorIndex = colorNumber - 6
  return 6 + (colorIndex % 16) * 5 + Math.floor(colorIndex / 16)
}

function selectStat(stat: StatOption) {
  const searchStats = statMode.state.currentStats
  const index = searchStats.indexOf(stat)
  if (index > -1) {
    searchStats.splice(index, 1)
  } else {
    searchStats.push(stat)
  }
}

function selectMode(id: SearchMode) {
  state.currentMode = id
  state.displayMode = 'default'
}
</script>

<template>
  <div class="pointer-events-auto flex grow items-center rounded-full shadow-lg">
    <cy-options
      class="flex self-stretch"
      :value="currentModeOption"
      :options="searchModeOptions.map(item => ({ id: item.id, value: item }))"
      placement="top-start"
      @update:value="selectMode($event.id)"
    >
      <template #title>
        <div
          class="border-primary-30 hover:bg-primary-10 flex cursor-pointer items-center self-stretch rounded-l-full border border-r-0 bg-white pl-3.5 pr-2.5 duration-150"
        >
          <cy-icon icon="lucide:arrow-left-right" />
        </div>
      </template>
      <template #item="{ value }">
        <div class="gap-icon text-primary-90 inline-flex items-center">
          <cy-icon :icon="value.icon" class="text-primary-30" />
          {{ t(modeKeys[value.id]) }}
        </div>
      </template>
    </cy-options>
    <div
      class="border-primary-30 focus-within:border-primary-60 min-w-0 grow rounded-r-full border bg-white"
    >
      <template v-if="state.currentMode === 'normal'">
        <div class="flex w-full items-center pl-2.5 pr-2">
          <div class="relative flex w-full items-center">
            <cy-icon icon="lucide:search" class="shrink-0" />
            <input
              v-model="normalMode.state.searchText"
              type="text"
              class="grow border-0 p-2"
              :placeholder="t('global.search')"
            />
          </div>
          <cy-button-icon
            :class="{ invisible: normalMode.state.searchText === '' }"
            class="shrink-0"
            icon="lucide:circle-x"
            @click="normalMode.state.searchText = ''"
          />
          <cy-button-icon
            icon="lucide:menu"
            @click="normalMode.state.optionsVisible = !normalMode.state.optionsVisible"
          />
        </div>
      </template>
      <template v-else-if="state.currentMode === 'stat'">
        <div class="min-w-68 border-primary-20 inline-flex sm:border-r">
          <CommonSearchableItemsPopover
            v-model:search-text="statMode.state.statSearchText"
            :placeholder="t('item-query.options-stat.select-stat.search-placeholder')"
            :items="statsSearchResult"
            :selected-item-ids="selectedStatIds"
            placement="top"
            expand-to-viewport
            class="pr-4.5 py-2 pl-3.5"
            @select-item="selectStat"
          >
            <div v-if="statMode.state.currentStats.length === 0" class="text-primary-30 text-sm">
              {{ t('item-query.options-stat.select-stat.title') }}
            </div>
            <template v-else-if="statMode.state.currentStats.length === 1">
              {{ statMode.state.currentStats[0].text }}
            </template>
            <template v-else>
              {{
                t('item-query.options-stat.select-stat.title-multiple', {
                  num: statMode.state.currentStats.length,
                })
              }}
            </template>
            <template #item="{ item }">
              {{ item.text }}
            </template>
          </CommonSearchableItemsPopover>
        </div>
      </template>
      <template v-else-if="state.currentMode === 'item-level'">
        <div class="flex items-center py-2 pl-3 pr-2">
          <cy-icon icon="lucide:hammer" />
          <input
            v-model="itemLevelMinimum"
            type="text"
            placeholder="0"
            class="inline-block w-14 border-0 bg-transparent p-0 text-center"
          />
          <cy-icon icon="mdi-tilde" />
          <input
            v-model="itemLevelMaximum"
            type="text"
            placeholder="500"
            class="inline-block w-14 border-0 bg-transparent p-0 text-center"
          />
        </div>
      </template>
      <div v-else-if="state.currentMode === 'dye'" class="flex w-full items-center px-2">
        <cy-popover placement="top-start">
          <div class="mr-3 flex cursor-pointer items-center py-1.5">
            <cy-icon icon="lucide:palette" class="mr-2 shrink-0" />
            <DyeColorButton :color="dyeMode.state.color" class="h-7 w-10" />
          </div>
          <template #popper="{ hide }">
            <div class="p-1.5">
              <div class="p-0.5">
                <DyeColorButton
                  :color="0"
                  class="h-7 w-10"
                  @click="(dyeMode.selectColor(0), hide())"
                />
              </div>
              <div class="mt-1.5 grid grid-cols-5 gap-0.5 px-0.5">
                <DyeColorButton
                  v-for="color in colorList1"
                  :key="color"
                  :color="color"
                  class="h-7 w-10"
                  @click="(dyeMode.selectColor(color), hide())"
                />
              </div>
              <div class="mt-1.5 grid grid-cols-5">
                <DyeColorButton
                  v-for="color in colorList2"
                  :key="color"
                  :color="color"
                  class="m-0.5 h-7 w-10"
                  @click="(dyeMode.selectColor(color), hide())"
                />
              </div>
            </div>
          </template>
        </cy-popover>
        <div class="border-primary-20 space-x-1 border-l py-1.5 pl-2">
          <button
            v-for="part in dyeParts"
            :key="part.id"
            type="button"
            class="border-primary-20 hover:bg-primary-10 cursor-pointer border px-2"
            :class="{ 'border-primary-60': dyeMode.state.parts.includes(part.id) }"
            @click="dyeMode.togglePart(part.id)"
          >
            <cy-icon
              :icon="part.icon"
              class="text-primary-30"
              width="1.5rem"
              :class="{ 'text-primary-60': dyeMode.state.parts.includes(part.id) }"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

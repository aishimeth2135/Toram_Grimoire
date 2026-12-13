<script lang="ts" setup>
import { type Ref, computed, reactive, ref, shallowReactive, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { usePageControl } from '@/shared/composables/PageControl'
import { useToggle } from '@/shared/composables/State'

import { getSelectableStatTypes, getSelectableStats } from '@/lib/Character/Stat'
import { BagConsumable } from '@/lib/Items/BagItem'

import AppLayoutBottomContent from '@/components/app-layout/app-layout-bottom-content.vue'
import AppLayoutBottom from '@/components/app-layout/app-layout-bottom.vue'
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import CardRowsWrapper from '@/components/card/card-rows-wrapper.vue'
import CardRows from '@/components/card/card-rows.vue'
import CommonSearchableItemsPopover from '@/views/CharacterSimulator/common/common-searchable-items-popover.vue'

import ConsumableQueryResultItem from './consumable-query-result-item.vue'

import { type PreviewMode, type StatOptionItem } from './setup'

const modeKeys = {
  normal: 'consumable-query.modes.normal',
  stat: 'consumable-query.modes.stat',
} as const satisfies { [K in SearchMode]: `consumable-query.modes.${K}` }

defineOptions({
  name: 'ConsumableQuery',
})

type SearchMode = 'normal' | 'stat'

const { t } = useI18n()

const searchFilterVisible = ref(false)
const toggleSearchFilterVisible = useToggle(searchFilterVisible)

const consumables = Grimoire.Items.consumablesRoot.allConsumables
const resultItemsDetailVisibleDefault = ref(false)
const topElement = useTemplateRef('top-element')

// Mode
const mode: Ref<SearchMode> = ref('normal')
const modes: {
  id: SearchMode
  icon: string
}[] = [
  {
    id: 'normal',
    icon: 'lucide:search',
  },
  {
    id: 'stat',
    icon: 'lucide:scroll-text',
  },
]

const resultItemPreviewMode: Ref<PreviewMode> = ref('default')

const modeNormal = shallowReactive({
  searchText: '',
})

const modeStat = shallowReactive({
  searchText: '',
  statItem: null as StatOptionItem | null,
})

const statOptions: StatOptionItem[] = []
getSelectableStats(Grimoire.Character.statList).forEach(stat => {
  getSelectableStatTypes(stat).forEach(type => {
    statOptions.push({
      id: stat.getStatId(type),
      origin: stat,
      type,
      text: stat.title(type),
    })
  })
})

const statSearchResult = computed<StatOptionItem[]>(() => {
  const searchText = modeStat.searchText.toLowerCase()
  return statOptions.filter(option => option.text.toLowerCase().includes(searchText))
})

const selectStat = (option: StatOptionItem) => {
  modeStat.statItem = option
}

const selectMode = (id: SearchMode) => {
  mode.value = id
  resultItemPreviewMode.value = id === 'stat' ? 'current-mode' : 'default'
}

// Search filter
const allCategories = Grimoire.Items.consumablesRoot.categorys

const categoryOptions = reactive(
  allCategories.map(item => ({
    category: item,
    selected: true,
  }))
)

const allSearchFilterSelected = computed({
  get() {
    return categoryOptions.every(item => item.selected)
  },
  set(value) {
    categoryOptions.forEach(item => {
      item.selected = value
    })
  },
})

// Search result
const resultConsumables = computed<BagConsumable[]>(() => {
  const selectedCategories = categoryOptions
    .filter(option => option.selected)
    .map(option => option.category)

  const filteredConsumables = consumables.filter(consumable =>
    selectedCategories.includes(consumable.belongCategory)
  )
  if (mode.value === 'normal') {
    const text = modeNormal.searchText.toLowerCase()
    return filteredConsumables.filter(consumable => consumable.name.toLowerCase().includes(text))
  }
  if (mode.value === 'stat') {
    if (!modeStat.statItem) {
      return []
    }
    const statItem = modeStat.statItem
    const result = filteredConsumables.filter(consumable =>
      consumable.stats.find(stat => stat.base === statItem.origin && stat.type === statItem.type)
    )
    result.sort((item1, item2) => {
      const value1 = item1.stats
        .filter(stat => stat.base === statItem.origin && stat.type === statItem.type)
        .reduce((cur, stat) => cur + stat.value, 0)
      const value2 = item2.stats
        .filter(stat => stat.base === statItem.origin && stat.type === statItem.type)
        .reduce((cur, stat) => cur + stat.value, 0)
      return value2 - value1
    })
    return result
  }
  return []
})

// Page control
const { currentItems, page, maxPage, paginationUseless } = usePageControl({
  items: resultConsumables,
  step: 30,
})

const pageChanged = () => {
  topElement.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <AppLayoutMain>
    <div ref="top-element" />
    <div class="px-1 py-4">
      <CardRowsWrapper class="mb-4">
        <div class="overflow-x-auto" style="min-height: 75vh">
          <template v-if="currentItems.length !== 0">
            <CardRows class="min-w-min">
              <ConsumableQueryResultItem
                v-for="consumable in currentItems"
                :key="consumable.id"
                :consumable="consumable"
                :detail-visible-default="resultItemsDetailVisibleDefault"
                :preview-stat="mode === 'stat' ? modeStat.statItem : null"
                :preview-mode="resultItemPreviewMode"
              />
            </CardRows>
          </template>
          <cy-default-tips v-else>
            {{ t('consumable-query.no-results-tips') }}
          </cy-default-tips>
        </div>
      </CardRowsWrapper>
      <cy-pagination
        v-if="!paginationUseless"
        v-model:value="page"
        :max-page="maxPage"
        @changed="pageChanged"
      />
    </div>
    <AppLayoutBottom>
      <template #main-custom>
        <div class="pointer-events-auto flex grow items-center rounded-full shadow-lg">
          <cy-options
            class="flex self-stretch"
            :value="modes.find(item => item.id === mode)"
            :options="modes.map(item => ({ id: item.id, value: item }))"
            placement="top-start"
            @update:value="selectMode($event.id)"
          >
            <template #title>
              <div
                class="border-primary-30 hover:bg-primary-10 flex cursor-pointer items-center self-stretch rounded-l-full border border-r-0 bg-white pr-2.5 pl-3.5 duration-150"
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
            <div v-if="mode === 'normal'" class="flex w-full items-center pr-2 pl-2.5">
              <div class="relative flex w-full items-center">
                <cy-icon icon="lucide:search" class="shrink-0" />
                <input
                  v-model="modeNormal.searchText"
                  type="text"
                  class="grow border-0 p-2"
                  :placeholder="t('global.search')"
                />
              </div>
              <cy-button-icon
                :class="{ invisible: modeNormal.searchText === '' }"
                class="shrink-0"
                icon="lucide:circle-x"
                @click="modeNormal.searchText = ''"
              />
            </div>
            <div
              v-else-if="mode === 'stat'"
              class="border-primary-20 inline-flex min-w-68 sm:border-r"
            >
              <CommonSearchableItemsPopover
                v-model:search-text="modeStat.searchText"
                :placeholder="t('consumable-query.select-stat.search-placeholder')"
                :items="statSearchResult"
                :selected-item-ids="modeStat.statItem ? [modeStat.statItem.id] : []"
                placement="top"
                expand-to-viewport
                class="py-2 pr-4.5 pl-3.5"
                close-on-select
                @select-item="selectStat"
              >
                <div v-if="!modeStat.statItem" class="text-primary-30 text-sm">
                  {{ t('consumable-query.select-stat.title') }}
                </div>
                <template v-else>
                  {{ modeStat.statItem.text }}
                </template>
                <template #item="{ item }">
                  {{ item.text }}
                </template>
              </CommonSearchableItemsPopover>
            </div>
          </div>
        </div>
      </template>
      <template #side-buttons>
        <cy-button-circle
          v-if="mode === 'stat'"
          icon="lucide:list-checks"
          color="cyan"
          @click="
            resultItemPreviewMode = resultItemPreviewMode === 'default' ? 'current-mode' : 'default'
          "
        />
        <cy-button-circle
          icon="lucide:expand"
          color="blue"
          @click="resultItemsDetailVisibleDefault = !resultItemsDetailVisibleDefault"
        />
        <cy-button-circle
          icon="lucide:funnel"
          color="orange"
          :selected="searchFilterVisible"
          float
          toggle
          @click="toggleSearchFilterVisible"
        />
      </template>
      <template #side-contents>
        <AppLayoutBottomContent v-if="searchFilterVisible" class="p-3">
          <div>
            <cy-button-check v-model:selected="allSearchFilterSelected" color="orange">
              {{ t('consumable-query.category.title') }}
            </cy-button-check>
          </div>
          <div>
            <cy-button-check
              v-for="option in categoryOptions"
              :key="option.category.id"
              v-model:selected="option.selected"
            >
              {{ option.category.name }}
            </cy-button-check>
          </div>
        </AppLayoutBottomContent>
      </template>
    </AppLayoutBottom>
  </AppLayoutMain>
</template>

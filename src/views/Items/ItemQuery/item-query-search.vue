<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'

import { getAllColors } from '@/lib/Items/Dye'

import DyeColorButton from '@/components/common/dye-color-button.vue'
import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'
import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'
import SimulatorSearch from '@/views/CharacterSimulator/common/simulator-search.vue'

import ItemQueryFilterMenu from './item-query-filter-menu.vue'

import { useItemFilters, isAllOptionsSelected, toggleAll } from './filters'
import { type DyePart, useDyeSearchMode } from './modes/dye'
import { useItemLevelSearchMode } from './modes/item-level'
import { useNormalSearchMode } from './modes/normal'
import { useStatSearchMode } from './modes/stat'
import {
  type SearchMode,
  type SearchModeOption,
  type StatOption,
  type SortOption,
  type SortOrder,
  searchModeOptions,
  useItemQueryState,
} from './setup'

defineOptions({ name: 'ItemQuerySearch' })

interface Props {
  count: number
}

defineProps<Props>()

type Panel = 'filter' | 'sort' | 'stat' | 'dye'

const panel = ref<Panel | null>(null)

const panelTitles = {
  filter: 'item-query.filter',
  sort: 'item-query.sort-options.title',
  stat: 'item-query.modes.stat',
  dye: 'item-query.modes.dye',
} as const

const sortOptions: SortOption[] = ['default', 'atk', 'def', 'stability', 'name', 'id']
const sortOrders: SortOrder[] = ['down', 'up']
const filters = useItemFilters()

const { t } = useI18n()
const { state, sortState } = useItemQueryState()
const normalMode = useNormalSearchMode()
const statMode = useStatSearchMode()
const itemLevelMode = useItemLevelSearchMode()
const dyeMode = useDyeSearchMode()

const currentMode = computed<SearchModeOption>(
  () => searchModeOptions.find(mode => mode.id === state.currentMode) ?? searchModeOptions[0]
)

const colors = getAllColors().sort(
  (colorA, colorB) => getDyeColorDisplayOrder(colorA) - getDyeColorDisplayOrder(colorB)
)

const filterActive = computed(
  () =>
    filters.active.value ||
    (state.currentMode === 'normal' && !isAllOptionsSelected(normalMode.state.targets))
)

const sortActive = computed(
  () =>
    sortState.currentSelected !== 'default' ||
    sortState.currentOrder !== 'down' ||
    state.displayMode !== 'default'
)

const placeholder = computed(() => {
  const targets = normalMode.state.targets.filter(target => target.selected)
  return targets.length === normalMode.state.targets.length
    ? t('item-query.search-placeholder')
    : targets
        .map(target => t(`item-query.options-normal.${target.value}`))
        .join(t('global.split-string')) || t('item-query.search-range')
})

const itemLevelMaximum = computed<number>({
  get: () => itemLevelMode.state.max,
  set: value => {
    itemLevelMode.state.max = Math.max(Math.min(500, Number(value) || 0), 0)
  },
})

const itemLevelMinimum = computed<number>({
  get: () => itemLevelMode.state.min,
  set: value => {
    itemLevelMode.state.min = Math.max(Math.min(500, Number(value) || 0), 0)
  },
})

const statsSearchResult = computed<StatOption[]>(() => {
  const searchText = statMode.state.statSearchText.toLowerCase()
  return statMode.state.stats.filter(stat => stat.text.toLowerCase().includes(searchText))
})

const dyeParts: DyePart[] = ['A', 'B', 'C']

function getDyeColorDisplayOrder(colorNumber: number): number {
  if (colorNumber <= 5) {
    return colorNumber
  }

  const colorIndex = colorNumber - 6
  return 6 + (colorIndex % 16) * 5 + Math.floor(colorIndex / 16)
}

function selectColor(color: number) {
  dyeMode.selectColor(color)
  panel.value = null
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

function selectMode(id: SearchMode, hide: () => void) {
  hide()
  if (state.currentMode !== id) {
    state.currentMode = id
    state.displayMode = 'default'
  }
}

function togglePanel(id: Panel) {
  panel.value = panel.value === id ? null : id
}

function resetFilters() {
  filters.reset()
  if (state.currentMode === 'normal') {
    toggleAll(normalMode.state.targets, true)
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && panel.value) {
    event.preventDefault()
    panel.value = null
  }
}

// 手機鍵盤可能只縮小可視區域，清單仍以原本的視窗高度捲動。
const viewport = window.visualViewport
const bottomInset = ref(0)
const availableHeight = ref(window.innerHeight)

function updateViewport() {
  availableHeight.value = viewport?.height ?? window.innerHeight
  bottomInset.value = Math.max(
    0,
    window.innerHeight - availableHeight.value - (viewport?.offsetTop ?? 0)
  )
}

onMounted(() => {
  updateViewport()
  viewport?.addEventListener('resize', updateViewport)
  viewport?.addEventListener('scroll', updateViewport)
  window.addEventListener('keydown', closeOnEscape)
})

onUnmounted(() => {
  viewport?.removeEventListener('resize', updateViewport)
  viewport?.removeEventListener('scroll', updateViewport)
  window.removeEventListener('keydown', closeOnEscape)
})

onBeforeRouteLeave(() => {
  if (panel.value) {
    panel.value = null
    return false
  }
})
</script>

<template>
  <div
    class="sticky z-20 mt-auto pt-2 pb-[calc(8px+env(safe-area-inset-bottom))]"
    :style="{
      'bottom': bottomInset + 'px',
      'marginBottom': bottomInset + 'px',
      '--visible-height': availableHeight + 'px',
    }"
  >
    <div v-if="panel" class="fixed inset-0 bg-black/15" @click="panel = null" />
    <div class="sim-paper relative p-1.5 shadow-lg!">
      <section
        v-if="panel"
        class="sim-paper absolute inset-x-0 z-10 flex flex-col overflow-hidden shadow-lg!"
        :class="
          availableHeight < 360
            ? 'bottom-0 max-h-[calc(var(--visible-height)-4.5rem-env(safe-area-inset-bottom))]'
            : 'bottom-[calc(100%+8px)] max-h-[min(36rem,calc(var(--visible-height)-8rem-env(safe-area-inset-bottom)))]'
        "
      >
        <header
          class="flex shrink-0 items-center gap-1 border-b border-(--sim-line) py-1 pr-1 pl-3"
        >
          <h2 class="sim-title">
            {{ t(panelTitles[panel]) }}
            <span class="text-sm">{{ t('item-query.results', { count }) }}</span>
            <span class="sim-rule" />
          </h2>
          <button v-if="panel === 'filter'" class="sim-action text-sm" @click="resetFilters">
            {{ t('global.reset') }}
          </button>
          <button
            v-if="panel === 'stat' && statMode.state.currentStats.length"
            class="sim-action text-sm"
            @click="statMode.state.currentStats = []"
          >
            {{ t('global.clear') }}
          </button>
          <button class="sim-action w-11" :title="t('global.close')" @click="panel = null">
            <cy-icon icon="lucide:x" />
          </button>
        </header>
        <SimulatorSearch
          v-if="panel === 'stat'"
          v-model="statMode.state.statSearchText"
          class="mx-2 mt-2"
          :placeholder="t('item-query.options-stat.select-stat.search-placeholder')"
        />
        <div :key="panel" class="min-h-0 overflow-y-auto overscroll-contain p-2">
          <ItemQueryFilterMenu v-if="panel === 'filter'" />
          <template v-else-if="panel === 'sort'">
            <div class="grid grid-cols-2 sm:grid-cols-3">
              <SimulatorRadio
                v-for="id in sortOptions"
                :key="id"
                :selected="sortState.currentSelected === id"
                @click="sortState.currentSelected = id"
                >{{ t(`item-query.sort-options.options.${id}`) }}</SimulatorRadio
              >
            </div>
            <h3 class="sim-title p-2">
              {{ t('item-query.sort-options.order.title') }}<span class="sim-rule" />
            </h3>
            <div class="grid grid-cols-2">
              <SimulatorRadio
                v-for="id in sortOrders"
                :key="id"
                :selected="sortState.currentOrder === id"
                @click="sortState.currentOrder = id"
              >
                <cy-icon :icon="id === 'down' ? 'lucide:arrow-down' : 'lucide:arrow-up'" small />{{
                  t(`item-query.sort-options.order.${id}`)
                }}
              </SimulatorRadio>
            </div>
            <div
              v-if="state.currentMode === 'stat' || state.currentMode === 'item-level'"
              class="mt-2 border-t border-(--sim-line) pt-2"
            >
              <SimulatorChoice
                class="w-full"
                :selected="state.displayMode === 'current-mode'"
                @click="
                  state.displayMode = state.displayMode === 'default' ? 'current-mode' : 'default'
                "
              >
                {{ t('item-query.show-basic') }}
              </SimulatorChoice>
            </div>
          </template>
          <div v-else-if="panel === 'stat'" class="grid sm:grid-cols-2">
            <SimulatorChoice
              v-for="stat in statsSearchResult"
              :key="stat.id"
              :selected="statMode.state.currentStats.includes(stat)"
              @click="selectStat(stat)"
              >{{ stat.text }}</SimulatorChoice
            >
            <p
              v-if="!statsSearchResult.length"
              class="col-span-full p-3 text-center text-(--sim-muted)"
            >
              {{ t('common.tips.search-no-result') }}
            </p>
          </div>
          <div v-else class="mx-auto grid max-w-sm grid-cols-5 gap-2 p-1">
            <button
              class="sim-action col-span-full"
              :class="{ active: dyeMode.state.color === 0 }"
              @click="selectColor(0)"
            >
              {{ t('item-query.all-colors') }}
            </button>
            <DyeColorButton
              v-for="color in colors"
              :key="color"
              :color="color"
              class="h-11 rounded-lg"
              :class="{ 'ring-primary-60 ring-2 ring-offset-1': dyeMode.state.color === color }"
              @click="selectColor(color)"
            />
          </div>
        </div>
      </section>
      <div class="flex items-center gap-1">
        <cy-popover
          custom
          placement="top-start"
          class="shrink-0"
          popper-content-class="paper-theme rounded-[14px] border border-(--sim-line) bg-(--sim-paper) p-1 shadow-lg"
        >
          <template #default="{ shown }">
            <button
              type="button"
              class="sim-action gap-0.5! bg-(--sim-tabs) px-1! text-sm sm:gap-1.5! sm:px-2! sm:text-base"
              :class="{ active: shown }"
              @click="panel = null"
            >
              <span class="hidden sm:inline-flex"
                ><cy-icon :icon="currentMode.icon" class="text-primary-80"
              /></span>
              {{ t(`item-query.modes.${currentMode.id}`) }}
              <cy-icon icon="lucide:chevron-up" small :class="{ 'rotate-180': shown }" />
            </button>
          </template>
          <template #popper="{ hide }">
            <button
              v-for="mode in searchModeOptions"
              :key="mode.id"
              type="button"
              class="sim-action w-full justify-start!"
              :class="{ active: state.currentMode === mode.id }"
              @click="selectMode(mode.id, hide)"
            >
              <cy-icon :icon="mode.icon" class="text-primary-80" />
              {{ t(`item-query.modes.${mode.id}`) }}
              <cy-icon
                v-if="state.currentMode === mode.id"
                icon="lucide:check"
                class="text-primary-80 ml-auto"
              />
            </button>
          </template>
        </cy-popover>
        <SimulatorSearch
          v-if="state.currentMode === 'normal'"
          v-model="normalMode.state.searchText"
          class="flex-1 max-sm:gap-1! max-sm:px-2!"
          :placeholder="placeholder"
        />
        <button
          v-else-if="state.currentMode === 'stat'"
          class="sim-action min-w-0 flex-1 justify-between! border border-(--sim-line)"
          :class="{ active: panel === 'stat' }"
          @click="togglePanel('stat')"
        >
          <span class="truncate">{{
            statMode.state.currentStats.map(stat => stat.text).join(t('global.split-string')) ||
            t('item-query.options-stat.select-stat.title')
          }}</span>
          <cy-icon icon="lucide:chevron-up" />
        </button>
        <div
          v-else-if="state.currentMode === 'item-level'"
          class="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-2"
        >
          <input
            v-model.number="itemLevelMinimum"
            type="number"
            min="0"
            max="500"
            inputmode="numeric"
            placeholder="0"
            class="focus:border-primary-50 h-11 min-w-0 flex-1 rounded-xl border border-(--sim-line) text-center"
          />
          <cy-icon icon="lucide:minus" small class="text-(--sim-muted)" />
          <input
            v-model.number="itemLevelMaximum"
            type="number"
            min="0"
            max="500"
            inputmode="numeric"
            placeholder="500"
            class="focus:border-primary-50 h-11 min-w-0 flex-1 rounded-xl border border-(--sim-line) text-center"
          />
        </div>
        <div v-else class="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1">
          <button
            v-if="dyeMode.state.color === 0"
            class="sim-action min-w-0 flex-1 border border-(--sim-line) px-0!"
            :title="t('item-query.all-colors')"
            @click="togglePanel('dye')"
          >
            <cy-icon icon="lucide:palette" />
            <span class="hidden min-[550px]:inline">{{ t('item-query.all-colors') }}</span>
          </button>
          <DyeColorButton
            v-else
            :color="dyeMode.state.color"
            class="h-11 min-w-0 flex-1 rounded-xl"
            @click="togglePanel('dye')"
          />
          <button
            v-for="part in dyeParts"
            :key="part"
            class="sim-action relative max-w-11 min-w-0 flex-1 border px-0! sm:w-11 sm:flex-none"
            :class="
              dyeMode.state.parts.includes(part)
                ? 'active border-primary-50'
                : 'border-(--sim-line)'
            "
            @click="dyeMode.togglePart(part)"
          >
            {{ part }}
            <cy-icon
              v-if="dyeMode.state.parts.includes(part)"
              icon="lucide:check"
              width="0.75rem"
              class="absolute! top-0.5 right-0.5"
            />
          </button>
        </div>
        <button
          v-for="id in ['sort', 'filter'] as const"
          :key="id"
          class="sim-action relative min-w-11 flex-col gap-0! px-1! text-sm sm:flex-row sm:gap-2! sm:px-3!"
          :class="{ active: panel === id || (id === 'filter' ? filterActive : sortActive) }"
          @click="togglePanel(id)"
        >
          <cy-icon :icon="id === 'sort' ? 'lucide:arrow-down-up' : 'lucide:funnel'" />
          {{ t(`item-query.${id}`) }}
          <span
            v-if="id === 'filter' ? filterActive : sortActive"
            class="bg-primary-60 absolute top-1 right-1 size-1.5 rounded-full"
          />
        </button>
      </div>
    </div>
  </div>
</template>

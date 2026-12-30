<script lang="ts" setup generic="Item extends QueryItem">
import { type VNodeChild, computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperRadio from '@/components/ui/form/paper-radio.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'

import QueryExpandTool from '@/components/query/query-expand-tool.vue'
import QueryPage from '@/components/query/query-page.vue'
import QueryTool from '@/components/query/query-tool.vue'
import QueryToolbar from '@/components/query/query-toolbar.vue'
import QuerySearch from '@/components/query/query-search.vue'

import { type QueryItem, type StatOption, createStatOptions, searchByStat } from './setup'

type SearchMode = 'normal' | 'stat'
type Panel = 'stat' | 'filter'
type CategoryId = string | number

interface Props {
  namespace: 'crystal-query' | 'consumable-query'
  items: Item[]
  categories: { id: CategoryId; name: string }[]
  categoryTitle: string
  categoryId: (item: Item) => CategoryId
  matchesName?: (item: Item, text: string) => boolean
}
interface Slots {
  default(props: { item: Item; expanded: boolean; preview: StatOption | null }): VNodeChild
  view?(): VNodeChild
  unpaginated?(props: {
    items: Item[]
    preview: StatOption | null
    stat: StatOption | null
    searching: boolean
  }): VNodeChild
}

const props = defineProps<Props>()
const slots = defineSlots<Slots>()

const { t } = useI18n()

const mode = ref<SearchMode>('normal')
const panel = ref<Panel | null>(null)
const expanded = ref(false)
const showPreview = ref(true)
const searchText = ref('')
const statSearch = ref('')
const stat = shallowRef<StatOption | null>(null)

const modes = computed<{ id: SearchMode; icon: string; text: string }[]>(() => [
  { id: 'normal', icon: 'lucide:book-open', text: t(`${props.namespace}.modes.normal`) },
  { id: 'stat', icon: 'lucide:scroll-text', text: t(`${props.namespace}.modes.stat`) },
])

const options = createStatOptions()
const statOptions = computed<StatOption[]>(() => {
  const text = statSearch.value.toLowerCase()
  return options.filter(option => option.text.toLowerCase().includes(text))
})

function allCategoryIds() {
  return new Set(props.categories.map(category => category.id))
}

const selected = ref<Set<CategoryId>>(allCategoryIds())
const allSelected = computed(() => selected.value.size === props.categories.length)

function toggleCategory(id: CategoryId) {
  if (selected.value.has(id)) {
    selected.value.delete(id)
  } else {
    selected.value.add(id)
  }
}

function toggleAll() {
  selected.value = allSelected.value ? new Set() : allCategoryIds()
}

const results = computed<Item[]>(() => {
  const filtered = props.items.filter(item => selected.value.has(props.categoryId(item)))
  if (mode.value === 'stat') {
    return stat.value ? searchByStat(filtered, stat.value) : []
  }

  const text = searchText.value.toLowerCase()
  return filtered.filter(
    item => item.name.toLowerCase().includes(text) || props.matchesName?.(item, text)
  )
})

const needsStat = computed(() => mode.value === 'stat' && !stat.value)
const preview = computed<StatOption | null>(() =>
  mode.value === 'stat' && showPreview.value ? stat.value : null
)

const countText = computed(() => t(`${props.namespace}.results`, { count: results.value.length }))
const panelTitle = computed(() => {
  if (panel.value === 'stat') {
    return t(`${props.namespace}.modes.stat`)
  }
  return panel.value === 'filter' ? t('common.item-query.filter') : ''
})

function resetConditions() {
  selected.value = allCategoryIds()
  if (mode.value === 'normal') {
    searchText.value = ''
  } else {
    stat.value = null
    statSearch.value = ''
  }
}

function selectMode(id: SearchMode) {
  mode.value = id
  showPreview.value = true
}

function selectStat(option: StatOption) {
  stat.value = option
  panel.value = null
}

function togglePanel(id: Panel) {
  panel.value = panel.value === id ? null : id
}
</script>

<template>
  <QueryPage
    :items="results"
    :unpaginated="!!slots.unpaginated"
    :title="t(`app.page-title.${namespace}`)"
    :count-text="countText"
    :needs-stat="needsStat"
    :empty-text="
      needsStat ? t(`${namespace}.select-stat.title`) : t(`${namespace}.no-results-tips`)
    "
    @reset="resetConditions"
  >
    <template #view>
      <slot name="view" />
    </template>
    <template #header>
      <PaperChoice
        v-if="mode === 'stat'"
        class="text-sm max-[360px]:gap-1 max-[360px]:px-1"
        :selected="showPreview"
        @click="showPreview = !showPreview"
        >{{
          t(
            slots.unpaginated
              ? 'common.item-query.preview-list-stat'
              : 'common.item-query.preview-stat'
          )
        }}</PaperChoice
      >
    </template>
    <template #default="{ items: currentItems }">
      <slot
        v-if="slots.unpaginated"
        name="unpaginated"
        :items="currentItems"
        :preview="preview"
        :stat="mode === 'stat' ? stat : null"
        :searching="mode === 'stat' || !!searchText"
      />
      <template v-else>
        <template v-for="item in currentItems" :key="item.id">
          <slot :item="item" :expanded="expanded" :preview="preview" />
        </template>
      </template>
    </template>
    <template #toolbar>
      <QueryToolbar
        :modes="modes"
        :mode="mode"
        :panel-title="panelTitle"
        :count-text="countText"
        @select-mode="selectMode"
        @close="panel = null"
      >
        <template #actions>
          <button
            v-if="panel === 'filter'"
            class="paper-action text-sm"
            @click="selected = allCategoryIds()"
          >
            {{ t('global.reset') }}
          </button>
        </template>
        <template #search>
          <PaperSearch
            v-if="panel === 'stat'"
            v-model="statSearch"
            class="mx-2 mt-2"
            :placeholder="t(`${namespace}.select-stat.search-placeholder`)"
          />
        </template>
        <template #panel>
          <template v-if="panel === 'filter'">
            <PaperChoice class="bg-haze w-full" :selected="allSelected" @click="toggleAll"
              >{{ categoryTitle
              }}<span class="text-muted ml-auto text-sm"
                >{{ selected.size }} / {{ categories.length }}</span
              ></PaperChoice
            >
            <div class="mt-1 grid grid-cols-2 sm:grid-cols-3">
              <PaperChoice
                v-for="category in categories"
                :key="category.id"
                :selected="selected.has(category.id)"
                @click="toggleCategory(category.id)"
                >{{ category.name }}</PaperChoice
              >
            </div>
          </template>
          <div v-else class="grid sm:grid-cols-2">
            <PaperRadio
              v-for="option in statOptions"
              :key="option.id"
              :selected="option.id === stat?.id"
              @click="selectStat(option)"
              >{{ option.text }}</PaperRadio
            >
            <p v-if="!statOptions.length" class="text-muted col-span-full p-3 text-center">
              {{ t('common.tips.search-no-result') }}
            </p>
          </div>
        </template>
        <QuerySearch
          v-if="mode === 'normal'"
          v-model="searchText"
          :placeholder="t(`${namespace}.search-placeholder`)"
        />
        <button
          v-else
          class="paper-action border-line min-w-0 flex-1 justify-between! border"
          :class="{ active: panel === 'stat' }"
          @click="togglePanel('stat')"
        >
          <span class="truncate">{{ stat?.text ?? t(`${namespace}.select-stat.title`) }}</span>
          <cy-icon icon="lucide:chevron-up" />
        </button>
        <QueryExpandTool v-if="!slots.unpaginated" v-model="expanded" />
        <QueryTool
          :label="t('common.item-query.filter')"
          icon="lucide:funnel"
          :active="panel === 'filter'"
          :marked="!allSelected"
          @click="togglePanel('filter')"
        />
      </QueryToolbar>
    </template>
  </QueryPage>
</template>

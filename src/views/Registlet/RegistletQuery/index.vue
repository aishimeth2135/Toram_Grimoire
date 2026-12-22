<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { registViewStatesCleaning } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'
import { fuzzySearch, prepareFuzzySearch } from '@/shared/utils/data/dataCommon'

import type { RegistletItemBase } from '@/lib/Registlet/RegistletItem'

import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'
import SimulatorSearch from '@/views/CharacterSimulator/common/simulator-search.vue'
import QueryExpandTool from '@/views/Items/common/query-expand-tool.vue'
import QueryPage from '@/views/Items/common/query-page.vue'
import QueryTool from '@/views/Items/common/query-tool.vue'
import QueryToolbar from '@/views/Items/common/query-toolbar.vue'

import RegistletQueryResultItem from './registlet-query-result-item.vue'

import { type DisplayMode, useRegistletQueryState } from './setup'

defineOptions({ name: 'RegistletQuery' })

const { t } = useI18n()

const { registletQueryState: state } = useRegistletQueryState()

const modes = computed<{ id: DisplayMode; icon: string; text: string }[]>(() => [
  { id: 'category', icon: 'lucide:shapes', text: t('registlet-query.display-mode.category') },
  {
    id: 'obtain-level',
    icon: 'lucide:layers',
    text: t('registlet-query.display-mode.obtain-levels'),
  },
])

const registletItems: RegistletItemBase[] = [
  ...Grimoire.Registlet.statCategory.items,
  ...Grimoire.Registlet.specialCategory.items,
  ...Grimoire.Registlet.skillCategory.items,
]

const obtainLevels = Grimoire.Registlet.getAllObtainLevelList()

const filterOpen = ref(false)
const searchText = ref('')
const searchObtainLevel = ref<number | null>(null)

const currentModeItems = computed<RegistletItemBase[]>(() => {
  if (state.displayMode === 'obtain-level') {
    return registletItems.slice().sort((item1, item2) => {
      const lv1 = item1.obtainLevels[0]
      const lv2 = item2.obtainLevels[0]
      if (item1.obtainLevels.length === 0) {
        return item2.obtainLevels.length > 0 ? 1 : 0
      }
      if (item2.obtainLevels.length === 0) {
        return 1
      }
      if (lv1 === lv2) {
        if (item1.obtainLevels.length === item2.obtainLevels.length) {
          let cur = 1
          while (
            cur < item1.obtainLevels.length &&
            item1.obtainLevels[cur] !== item2.obtainLevels[cur]
          ) {
            cur += 1
          }
          return item1.obtainLevels[cur] - item2.obtainLevels[cur]
        }
        return item2.obtainLevels.length - item1.obtainLevels.length
      }
      return lv1 - lv2
    })
  }
  return registletItems
})

const currentItems = computed<RegistletItemBase[]>(() => {
  if (!searchText.value && searchObtainLevel.value === null) {
    return currentModeItems.value
  }

  const text = prepareFuzzySearch(searchText.value)
  return currentModeItems.value.filter(item => {
    if (searchObtainLevel.value !== null && !item.obtainLevels.includes(searchObtainLevel.value)) {
      return false
    }
    if (fuzzySearch(text, item.name)) {
      return true
    }
    return item.rows.some(row => fuzzySearch(text, row.value))
  })
})

const countText = computed(() => t('registlet-query.results', { count: currentItems.value.length }))

function resetConditions() {
  searchText.value = ''
  searchObtainLevel.value = null
}

registViewStatesCleaning(ViewNames.RegistletQuery)
</script>

<template>
  <QueryPage
    :title="t('app.page-title.registlet-query')"
    :items="currentItems"
    :count-text="countText"
    :empty-text="t('registlet-query.no-results-tips')"
    @reset="resetConditions"
  >
    <template #header>
      <button
        v-if="searchObtainLevel !== null"
        type="button"
        class="sim-action text-sm"
        :title="t('global.clear')"
        @click="searchObtainLevel = null"
      >
        {{ t('registlet-query.detail.obtain-levels') }} {{ searchObtainLevel }}
        <cy-icon icon="lucide:x" small />
      </button>
    </template>
    <template #default="{ items }">
      <RegistletQueryResultItem v-for="item in items" :key="item.id" :item="item" />
    </template>
    <template #toolbar>
      <QueryToolbar
        :modes="modes"
        :mode="state.displayMode"
        :panel-title="filterOpen ? t('registlet-query.detail.obtain-levels') : ''"
        :count-text="countText"
        @select-mode="state.displayMode = $event"
        @close="filterOpen = false"
      >
        <template #panel>
          <SimulatorRadio
            class="w-full bg-(--sim-haze)"
            :selected="searchObtainLevel === null"
            @click="searchObtainLevel = null"
          >
            {{ t('registlet-query.detail.obtain-levels-all') }}
          </SimulatorRadio>
          <div class="mt-1 grid grid-cols-3 sm:grid-cols-5">
            <SimulatorRadio
              v-for="level in obtainLevels"
              :key="level"
              :selected="searchObtainLevel === level"
              @click="searchObtainLevel = level"
            >
              {{ level }}
            </SimulatorRadio>
          </div>
        </template>
        <SimulatorSearch
          v-model="searchText"
          class="flex-1 max-sm:gap-1! max-sm:px-2! max-[350px]:[&>svg]:hidden"
          :placeholder="t('registlet-query.search-placeholder')"
        />
        <QueryExpandTool v-model="state.itemDefaultVisible" />
        <QueryTool
          :label="t('common.item-query.filter')"
          icon="lucide:funnel"
          :active="filterOpen"
          :marked="searchObtainLevel !== null"
          @click="filterOpen = !filterOpen"
        />
      </QueryToolbar>
    </template>
  </QueryPage>
</template>

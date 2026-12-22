<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { fuzzySearch, prepareFuzzySearch } from '@/shared/utils/data/dataCommon'

import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'

import EquipmentTraitCaption from '@/components/views/equipment/equipment-trait-caption.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'

import QueryExpandTool from '@/components/query/query-expand-tool.vue'
import QueryPage from '@/components/query/query-page.vue'
import QueryRow from '@/components/query/query-row.vue'
import QueryToolbar from '@/components/query/query-toolbar.vue'

defineOptions({ name: 'TraitQuery' })

const { t } = useI18n()

const searchText = ref('')
const expanded = ref(false)

const traitItems = Grimoire.EquipmentTrait.equipmentTraitItems

const currentItems = computed<EquipmentTraitItem[]>(() => {
  const text = prepareFuzzySearch(searchText.value)
  if (!text) {
    return traitItems
  }

  return traitItems.filter(item =>
    [
      item.name,
      item.caption.description,
      ...item.caption.tips,
      ...item.stats.map(stat => stat.getShowData().title),
    ].some(value => fuzzySearch(text, value))
  )
})
</script>

<template>
  <QueryPage
    :title="t('app.page-title.trait-query')"
    :items="currentItems"
    :count-text="t('trait-query.results', { count: currentItems.length })"
    :empty-text="t('trait-query.no-results-tips')"
    @reset="searchText = ''"
  >
    <template #default="{ items }">
      <QueryRow
        v-for="item in items"
        :key="item.id"
        icon="lucide:pentagon"
        :name="item.name"
        :expanded="expanded"
      >
        <template #summary>{{ t(`trait-query.category.${item.category}`) }}</template>
        <EquipmentTraitCaption :trait-item="item" class="space-y-1" />
      </QueryRow>
    </template>
    <template #toolbar>
      <QueryToolbar>
        <PaperSearch
          v-model="searchText"
          class="flex-1 max-sm:gap-1! max-sm:px-2!"
          :placeholder="t('trait-query.search-placeholder')"
        />
        <QueryExpandTool v-model="expanded" />
      </QueryToolbar>
    </template>
  </QueryPage>
</template>

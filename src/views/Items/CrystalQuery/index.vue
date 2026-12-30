<script lang="ts" setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { LocalStorageService } from '@/shared/services/Storage'

import type { BagCrystal } from '@/lib/Items/BagItem'
import { createCrystalForest } from '@/lib/Items/CrystalTree'

import CategoryQuery from '@/components/views/items/category-query.vue'
import CrystalQueryResultItem from './crystal-query-result-item.vue'
import CrystalTreeResults from './crystal-tree-results.vue'

defineOptions({ name: 'CrystalQuery' })

const { t } = useI18n()

const viewKey = 'app--crystal-query--view'
const savedView = LocalStorageService.getItem(viewKey)
const view = ref<'list' | 'tree'>(savedView.success && savedView.value === 'tree' ? 'tree' : 'list')

watch(view, value => LocalStorageService.setItem(viewKey, value))

const categories = ([0, 1, 2, 3, 4] as const).map(id => ({
  id,
  name: t(`crystal-query.crystal-category.categorys.${id}`),
}))
const crystals = Grimoire.Items.crystals
const forest = createCrystalForest(crystals)

function matchesRelated(crystal: BagCrystal, text: string) {
  const tree = forest.treeById.get(crystal.id)
  return (
    !!tree &&
    crystal
      .getRelatedCrystalsLists(tree.crystals)
      .some(item => item.name.toLowerCase().includes(text))
  )
}
</script>

<template>
  <CategoryQuery
    namespace="crystal-query"
    :items="crystals"
    :categories="categories"
    :category-title="t('crystal-query.crystal-category.title')"
    :category-id="item => item.category"
    :matches-name="view === 'list' ? matchesRelated : undefined"
  >
    <template #view>
      <cy-tabs v-model="view" class="mb-2 w-full sm:max-w-xs">
        <cy-tab value="list">
          <span class="flex items-center justify-center gap-2"
            ><cy-icon icon="lucide:list" />{{ t('crystal-query.view.list') }}</span
          >
        </cy-tab>
        <cy-tab value="tree">
          <span class="flex items-center justify-center gap-2"
            ><cy-icon icon="lucide:workflow" />{{ t('crystal-query.view.tree') }}</span
          >
        </cy-tab>
      </cy-tabs>
    </template>
    <template v-if="view === 'tree'" #unpaginated="{ items, preview, stat, searching }">
      <CrystalTreeResults
        :forest="forest"
        :items="items"
        :preview="preview"
        :stat="stat"
        :searching="searching"
      />
    </template>
    <template #default="{ item, expanded, preview }">
      <CrystalQueryResultItem :crystal="item" :expanded="expanded" :preview="preview" />
    </template>
  </CategoryQuery>
</template>

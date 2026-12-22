<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { GlossaryTag } from '@/lib/Glossary/GlossaryTag'

import SimulatorSearch from '@/views/CharacterSimulator/common/simulator-search.vue'
import QueryExpandTool from '@/views/Items/common/query-expand-tool.vue'
import QueryPage from '@/views/Items/common/query-page.vue'
import QueryToolbar from '@/views/Items/common/query-toolbar.vue'

import GlossaryTagItem from './glossary-tag-item.vue'

defineOptions({ name: 'GlossaryQuery' })

const { t } = useI18n()

const allTags = Grimoire.Glossary.tags

const searchText = ref('')
const expanded = ref(false)

const currentTags = computed<GlossaryTag[]>(() => {
  const text = searchText.value.toLowerCase()
  if (!text) {
    return allTags
  }

  return allTags.filter(
    tag =>
      tag.name.toLowerCase().includes(text) ||
      tag.categoryText.toLowerCase().includes(text) ||
      tag.rows.some(row => row.value.some(item => item.toLowerCase().includes(text)))
  )
})
</script>

<template>
  <QueryPage
    :title="t('app.page-title.glossary-query')"
    :items="currentTags"
    :count-text="t('glossary-query.results', { count: currentTags.length })"
    :empty-text="t('glossary-query.no-results-tips')"
    @reset="searchText = ''"
  >
    <template #default="{ items }">
      <GlossaryTagItem v-for="tag in items" :key="tag.name" :tag="tag" :expanded="expanded" />
    </template>
    <template #toolbar>
      <QueryToolbar>
        <SimulatorSearch
          v-model="searchText"
          class="flex-1 max-sm:gap-1! max-sm:px-2!"
          :placeholder="t('glossary-query.search-placeholder')"
        />
        <QueryExpandTool v-model="expanded" />
      </QueryToolbar>
    </template>
  </QueryPage>
</template>

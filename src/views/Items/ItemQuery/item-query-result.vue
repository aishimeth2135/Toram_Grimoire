<script lang="ts" setup>
import { nextTick, toRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { usePageControl } from '@/shared/composables/PageControl'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import PaperPagination from '@/components/common/paper-pagination.vue'

import ItemQueryResultItem from './item-query-result-item.vue'

import { useItemQueryState } from './setup'

interface Props {
  equipments: CharacterEquipment[]
}

const props = defineProps<Props>()

const { t } = useI18n()
const { sortState } = useItemQueryState()
const { currentItems, page, maxPage, paginationUseless } = usePageControl({
  items: toRef(() => props.equipments),
  step: 30,
})

const topElement = useTemplateRef('topElement')

const pageChanged = async () => {
  await nextTick()
  topElement.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section ref="topElement" class="sim-paper mb-1 scroll-mt-13 min-[880px]:scroll-mt-3">
    <header
      class="flex min-h-13 flex-wrap items-center gap-2 border-b border-(--sim-line) px-3 sm:px-4"
    >
      <h1 class="sim-title whitespace-nowrap">
        <span class="text-(--sim-ink)">{{ t('app.page-title.item-query') }}</span>
        <span class="text-sm">{{ t('item-query.results', { count: equipments.length }) }}</span>
        <span class="sim-rule hidden min-[360px]:block" />
      </h1>
      <span class="flex items-center gap-1 text-sm text-(--sim-muted)">
        {{ t(`item-query.sort-options.options.${sortState.currentSelected}`) }}
        <cy-icon
          :icon="sortState.currentOrder === 'down' ? 'lucide:arrow-down' : 'lucide:arrow-up'"
          small
          class="text-primary-80"
        />
      </span>
    </header>
    <div class="@container divide-y divide-(--sim-line)">
      <ItemQueryResultItem v-for="eq in currentItems" :key="eq.origin!.id" :equipment="eq" />
    </div>
    <PaperPagination
      v-if="!paginationUseless"
      v-model:value="page"
      class="border-t border-(--sim-line) py-2"
      :max-page="maxPage"
      @changed="pageChanged"
    />
  </section>
</template>

<script lang="ts" setup>
import { type VNodeChild, computed } from 'vue'

import type { StatRestriction } from '@/lib/Character/Stat'

import ShowStat from '@/components/views/stat/show-stat.vue'

import QueryRow from '@/components/query/query-row.vue'

import { type QueryItem, type StatOption, matchingStats } from './setup'

interface Props {
  item: QueryItem
  icon: string
  expanded: boolean
  preview: StatOption | null
  statTitle: string
}
interface Slots {
  summary(): VNodeChild
  stats?(): VNodeChild
  default(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const previewStats = computed<StatRestriction[]>(() =>
  props.preview
    ? matchingStats(props.item, props.preview).sort((left, right) => right.value - left.value)
    : []
)
</script>

<template>
  <QueryRow :icon="icon" :name="item.name" :expanded="expanded">
    <template #summary>
      <template v-if="previewStats.length">
        <ShowStat
          v-for="(stat, index) in previewStats"
          :key="index"
          :stat="stat"
          :negative-value="stat.value < 0"
          type="preview"
        />
      </template>
      <slot v-else name="summary" />
    </template>
    <section>
      <h3 class="paper-title mb-2">{{ statTitle }}<span class="paper-rule" /></h3>
      <div v-if="item.stats.length" class="flex flex-wrap gap-y-1">
        <ShowStat
          v-for="(stat, index) in item.stats"
          :key="index"
          :stat="stat"
          :negative-value="stat.value < 0"
          class="max-w-full"
        />
      </div>
      <slot name="stats" />
    </section>
    <slot />
  </QueryRow>
</template>

<script lang="ts" setup>
import { type VNodeChild, computed, ref, watch } from 'vue'

import type { StatRestriction } from '@/lib/Character/Stat'

import ShowStat from '@/components/common/show-stat.vue'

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

const open = ref(props.expanded)

watch(
  () => props.expanded,
  value => {
    open.value = value
  }
)

const previewStats = computed<StatRestriction[]>(() =>
  props.preview
    ? matchingStats(props.item, props.preview).sort((left, right) => right.value - left.value)
    : []
)
</script>

<template>
  <article class="last:rounded-b-[14px]" :class="{ 'bg-primary-5/50': open }">
    <button
      type="button"
      class="hover:bg-primary-5 flex min-h-14 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left sm:gap-3 sm:px-4"
      :class="{ 'bg-primary-5 shadow-[inset_3px_0_var(--app-primary-60)]': open }"
      @click="open = !open"
    >
      <cy-icon :icon="icon" width="1.5rem" class="text-primary-70" />
      <span class="min-w-0 flex-1">{{ item.name }}</span>
      <div class="max-w-[46%] text-right text-sm text-(--sim-muted)">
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
      </div>
      <cy-icon
        :icon="open ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        :class="open ? 'text-primary-80' : 'text-(--sim-muted)'"
      />
    </button>
    <div v-if="open" class="space-y-3 p-3 sm:px-4">
      <section>
        <h3 class="sim-title mb-2">{{ statTitle }}<span class="sim-rule" /></h3>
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
    </div>
  </article>
</template>

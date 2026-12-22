<script lang="ts" setup>
import { computed } from 'vue'

import type { DamageChartSeries } from './character-dashboard-damage-chart-types'

interface Props {
  series: DamageChartSeries[]
}

const props = defineProps<Props>()

interface DamageRatio {
  label: string
  color: string
  percent: number
}

const ratios = computed<DamageRatio[]>(() => {
  const averages = props.series
    .map(series => ({
      label: series.label,
      color: series.borderColor,
      value: series.values.reduce((sum, value) => sum + value, 0) / series.values.length,
    }))
    .sort((left, right) => right.value - left.value)
  const highest = Math.max(0, ...averages.map(damage => damage.value))

  return averages.map(({ label, color, value }) => ({
    label,
    color,
    percent: highest === 0 ? 0 : (value * 100) / highest,
  }))
})
</script>

<template>
  <ol class="space-y-3 text-sm">
    <li v-for="(ratio, index) in ratios" :key="index">
      <div class="mb-1 flex items-baseline justify-between gap-2">
        {{ ratio.label }}
        <span class="shrink-0 tabular-nums">{{ ratio.percent.toFixed(2) }}%</span>
      </div>
      <div class="h-2 overflow-hidden rounded-full bg-(--sim-tabs)">
        <div
          class="h-full rounded-full"
          :style="{ width: ratio.percent + '%', backgroundColor: ratio.color }"
        />
      </div>
    </li>
  </ol>
</template>

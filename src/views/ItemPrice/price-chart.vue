<script lang="ts" setup>
import type { Chart } from 'chart.js'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import type { ItemPrice } from '@/stores/app/datas/utils/DownloadItemPriceDataset'

import { priceLabel, recordLabel, taipei } from './setup'

interface Props {
  prices: ItemPrice[]
  start?: number
}

const props = defineProps<Props>()
const { t } = useI18n()
const canvas = useTemplateRef('canvas')
const failed = ref(false)
let chart: Chart<'line'> | undefined

onMounted(async () => {
  try {
    const { default: Chart } = await import('chart.js/auto')
    const element = canvas.value
    if (!element) {
      return
    }
    const style = getComputedStyle(element)
    const color = style.getPropertyValue('--app-primary-ink').trim()
    const muted = style.getPropertyValue('--app-muted').trim()
    const grid = style.getPropertyValue('--app-line').trim()
    const records = [...props.prices].reverse()
    const data = records.map(record => ({ x: record.recordedAt.getTime(), y: record.price }))
    const compact = props.start !== undefined
    const first = props.start ?? data[0].x
    const last = data[data.length - 1].x
    const sameDay = taipei(new Date(first)).slice(0, 10) === taipei(new Date(last)).slice(0, 10)
    chart = new Chart(element, {
      type: 'line',
      data: {
        datasets: [
          {
            data,
            borderColor: color,
            pointBackgroundColor: color,
            pointRadius: compact ? 2.5 : 3,
            borderWidth: 2,
            fill: compact,
            backgroundColor: ({ chart: current }) => {
              const gradient = current.ctx.createLinearGradient(0, 0, 0, current.height)
              gradient.addColorStop(0, 'color-mix(in srgb, ' + color + ' 16%, transparent)')
              gradient.addColorStop(1, 'color-mix(in srgb, ' + color + ' 1%, transparent)')
              return gradient
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'nearest', axis: 'x', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: () => '',
              label: ctx => {
                const record = records[ctx.dataIndex]
                return recordLabel(record, true) + ' · ' + priceLabel(record.price)
              },
            },
          },
        },
        scales: {
          x: {
            type: 'linear',
            display: !compact,
            min: first - Math.max(1, (last - first) * 0.035),
            max: last + Math.max(1, (last - first) * 0.035),
            grid: { display: false },
            afterBuildTicks: axis => {
              // Anchor labels at the endpoints even when several observations cluster on one day.
              axis.ticks = first === last ? [{ value: first }] : [{ value: first }, { value: last }]
            },
            ticks: {
              color: muted,
              maxRotation: 0,
              callback: value => {
                const date = taipei(new Date(Number(value)))
                return sameDay &&
                  first !== last &&
                  !(value === first && records[0].precision === 'day')
                  ? date.slice(11)
                  : date.slice(0, 10)
              },
            },
          },
          y: {
            grid: { color: grid },
            ticks: {
              color: muted,
              precision: 0,
              maxTicksLimit: compact ? 3 : 5,
              callback: value => priceLabel(Number(value)),
            },
          },
        },
      },
    })
  } catch {
    failed.value = true
  }
})

onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <p v-if="failed" class="text-muted text-sm">{{ t('item-price.chart-error') }}</p>
  <div v-else class="relative w-full" :class="start === undefined ? 'my-3 h-48' : 'mb-2 h-24'">
    <canvas
      ref="canvas"
      :data-points="prices.length"
      role="img"
      :aria-label="t(start === undefined ? 'item-price.history' : 'item-price.month')"
    />
  </div>
</template>

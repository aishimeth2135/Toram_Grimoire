<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { numberToFixed } from '@/shared/utils/number'
import { markText } from '@/shared/utils/view'

import {
  type Calculation,
  type CalculationItemIds,
  damageItemTitleKeys,
} from '@/lib/Damage/DamageCalculation'

import { setupCalculationStoreState, setupExpectedResults } from './setup'

interface Props {
  calculation: Calculation
  baseline: number
}

const props = defineProps<Props>()

const { t } = useI18n()

const { currentCalculation } = setupCalculationStoreState()

const { expectedResult } = setupExpectedResults(computed<Calculation>(() => props.calculation))

const difference = computed(() => expectedResult.value - props.baseline)

const differenceRate = computed(() => {
  if (props.baseline < 1) {
    return null
  }

  const rate = numberToFixed((difference.value * 100) / props.baseline, 1)
  return rate > 999 ? '+999~%' : signed(rate) + '%'
})

function signed(value: number) {
  return (value > 0 ? '+' : '') + value
}

interface Difference {
  id: CalculationItemIds | null
  from: string
  change: string
}

const comparedItems = computed<Difference[]>(() => {
  const rows: Difference[] = []
  for (const container of props.calculation.containers.values()) {
    if (container.base.isVirtual) {
      continue
    }

    const original = currentCalculation.value.containers.get(container.base.id)!
    const current = container.currentItem
    if (container.enabled !== original.enabled) {
      rows.push({
        id: current.base.id,
        from: t(original.enabled ? 'damage-calculation.enabled' : 'damage-calculation.disabled'),
        change: t(container.enabled ? 'damage-calculation.enabled' : 'damage-calculation.disabled'),
      })
    }
    if (container.currentItemId !== original.currentItemId) {
      rows.push({
        id: null,
        from: t(damageItemTitleKeys[original.currentItem.base.id]),
        change: t(damageItemTitleKeys[current.base.id]),
      })
    }

    const items =
      container.selectable || container.base.getCurrentItemId ? [current] : container.items.values()
    for (const item of items) {
      const { id, unit } = item.base
      const from = container.customItemAddable
        ? original.result()
        : container.selectable
          ? original.currentItem.value
          : original.getItemValue(id)
      const value = container.customItemAddable ? container.result() : item.value
      const delta = (Math.floor(value * 100) - Math.floor(from * 100)) / 100
      if (delta !== 0) {
        rows.push({ id, from: numberToFixed(from, 2) + unit, change: signed(delta) + unit })
      }
    }
  }
  return rows
})
</script>

<template>
  <div class="px-2 pb-3">
    <div class="flex flex-wrap items-center justify-between gap-x-2 tabular-nums">
      <span class="text-primary-80 text-lg">{{ expectedResult }}</span>
      <span
        :class="{ 'text-(--sim-positive)': difference > 0, 'text-(--sim-loss)': difference < 0 }"
      >
        {{ signed(difference) }}<template v-if="differenceRate"> ({{ differenceRate }})</template>
      </span>
    </div>
    <div
      v-if="comparedItems.length"
      class="mt-1 grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-right text-sm tabular-nums"
    >
      <span />
      <span class="text-(--sim-muted)">{{ t('damage-calculation.compare.original') }}</span>
      <span class="text-(--sim-muted)">{{ t('damage-calculation.compare.change') }}</span>
      <template v-for="(row, index) in comparedItems" :key="index">
        <span v-if="row.id" class="text-left" v-html="markText(t(damageItemTitleKeys[row.id]))" />
        <span v-else class="text-left">{{ t('damage-calculation.compare.selection') }}</span>
        <span class="text-(--sim-muted)">{{ row.from }}</span>
        <span>{{ row.change }}</span>
      </template>
    </div>
    <p v-else class="mt-1 text-sm text-(--sim-muted)">
      {{ t('damage-calculation.compare.unchanged') }}
    </p>
  </div>
</template>

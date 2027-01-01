<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ItemInfo } from '@/stores/app/datas/utils/DownloadItemPriceDataset'

import PriceChart from './price-chart.vue'
import { priceLabel, recordDateTime, recordLabel } from './setup'

defineProps<{ item: ItemInfo }>()
const { t } = useI18n()
</script>

<template>
  <PriceChart :prices="item.prices" />
  <ol class="divide-line divide-y tabular-nums">
    <li
      v-for="(record, i) in item.history"
      :key="record.id"
      class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2"
    >
      <div>
        <time :datetime="recordDateTime(record)" class="text-muted text-sm">
          {{ recordLabel(record) }}
        </time>
        <p
          v-if="
            record.updatedAt &&
            recordLabel(record, true).slice(0, 10) !== recordLabel(record).slice(0, 10)
          "
          class="text-muted text-xs"
        >
          {{ t('item-price.observed') }} {{ recordLabel(record, true) }}
        </p>
      </div>
      <span
        class="ml-auto flex items-baseline gap-2"
        :class="i === 0 ? 'text-primary-ink font-semibold' : 'text-ink'"
      >
        <span v-if="i === 0" class="text-xs">{{ t('item-price.latest') }}</span>
        {{ priceLabel(record.price) }}
      </span>
    </li>
  </ol>
</template>

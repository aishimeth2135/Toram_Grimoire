<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import type { ItemInfo } from '@/stores/app/datas/utils/DownloadItemPriceDataset'

import PriceChart from './price-chart.vue'
import { equipmentIcon, priceLabel, recordDateTime, recordLabel, summarize } from './setup'

const props = defineProps<{ item: ItemInfo }>()
const emit = defineEmits<{ history: [] }>()
const { t } = useI18n()
const summary = computed(() => summarize(props.item.prices))
</script>

<template>
  <article class="paper-surface flex min-w-0 flex-col px-4 pt-4 pb-1" :data-price-item="item.id">
    <h3 class="text-ink flex items-center gap-2 text-lg/snug font-semibold wrap-anywhere">
      <img
        v-if="equipmentIcon(item.id)"
        :src="equipmentIcon(item.id)"
        class="size-7 shrink-0 object-contain"
        alt=""
      />
      {{ item.name }}
    </h3>
    <template v-if="summary">
      <div class="text-muted mt-3 flex flex-wrap items-center justify-between gap-x-2 text-xs">
        <span>{{ t('item-price.week') }}</span>
        <span class="text-right">
          {{ t('item-price.updated') }}
          <time :datetime="recordDateTime(item.history[0])" class="tabular-nums">
            {{ recordLabel(item.history[0]) }}
          </time>
        </span>
      </div>
      <div
        class="text-primary-ink mt-1 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tabular-nums"
        data-price-range
      >
        <span>{{ priceLabel(summary.low) }}</span>
        <template v-if="summary.count > 1">
          <span class="text-muted font-normal">–</span>
          <span>{{ priceLabel(summary.high) }}</span>
        </template>
      </div>
      <div class="mt-auto pt-2">
        <PriceChart :prices="summary.monthly" :start="summary.start" />
      </div>
    </template>
    <p v-else class="text-muted grow py-6 text-sm">{{ t('item-price.empty') }}</p>
    <div class="border-line flex flex-wrap items-center justify-between border-t">
      <span class="text-muted text-xs">{{ summary ? t('item-price.month') : '' }}</span>
      <button
        type="button"
        class="paper-action -mr-2 text-sm"
        :disabled="!summary"
        aria-haspopup="dialog"
        @click="emit('history')"
      >
        {{ t('item-price.history') }} ({{ item.prices.length }})
        <cy-icon icon="lucide:arrow-up-right" small />
      </button>
    </div>
  </article>
</template>

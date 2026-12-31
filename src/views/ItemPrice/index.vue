<script lang="ts" setup>
import { computed, onMounted, reactive, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  downloadItemPrices,
  type ItemInfo,
} from '@/stores/app/datas/utils/DownloadItemPriceDataset'
import { useLocaleStore } from '@/stores/app/locale'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import PriceCard from './price-card.vue'
import { groups, groupOf } from './setup'
import PriceHistory from './price-history.vue'

defineOptions({ name: 'ItemPricePage' })

const { t } = useI18n()
const locale = useLocaleStore()
const items = shallowRef<ItemInfo[]>([])
const selected = shallowRef<ItemInfo | null>(null)
const visibleGroups = reactive({ weapon: true, armor: true, other: true })
const sections = computed(() =>
  groups.map(group => ({
    group,
    items: items.value.filter(item => groupOf(item.id) === group),
  }))
)
const pending = ref(true)
const stale = ref(false)
const revision = ref(0)

async function load() {
  pending.value = true
  try {
    const snapshot = await downloadItemPrices(locale.primaryLocale, locale.fallbackLocale)
    items.value = snapshot.items
    stale.value = snapshot.stale
    revision.value = snapshot.revision
  } catch {
    stale.value = true
  } finally {
    pending.value = false
  }
}

onMounted(load)
</script>

<template>
  <AppLayoutMain class="paper-theme">
    <div class="@container mx-auto w-full max-w-6xl space-y-4 px-2 pt-3 sm:px-4">
      <header class="space-y-1">
        <h1 class="paper-title">{{ t('app.page-title.item-price') }}<span class="paper-rule" /></h1>
        <p class="text-muted text-sm">{{ t('item-price.note') }}</p>
        <div v-if="items.length" class="flex flex-wrap gap-2 pt-2">
          <button
            v-for="group in groups"
            :key="group"
            type="button"
            class="paper-action border text-sm"
            :class="visibleGroups[group] ? 'active border-primary-mark' : 'border-line text-muted'"
            :aria-pressed="visibleGroups[group]"
            :aria-controls="'price-' + group"
            @click="visibleGroups[group] = !visibleGroups[group]"
          >
            <cy-icon
              :icon="visibleGroups[group] ? 'lucide:eye' : 'lucide:eye-off'"
              aria-hidden="true"
              small
            />
            {{ t('item-price.' + group) }}
          </button>
        </div>
      </header>
      <p v-if="pending" class="text-muted py-6 text-center">
        {{ t('app.loading-message.processing') }}
      </p>
      <div
        v-else-if="stale"
        class="paper-frame flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm"
        role="status"
      >
        {{ t(items.length ? 'item-price.stale' : 'item-price.error') }}
        <button class="paper-action" type="button" @click="load">
          <cy-icon icon="lucide:refresh-cw" small /> {{ t('app.loading-message.retry') }}
        </button>
      </div>
      <div v-if="items.length" :key="revision" class="grid gap-6">
        <section
          v-for="section in sections"
          v-show="visibleGroups[section.group]"
          :id="'price-' + section.group"
          :key="section.group"
          :data-price-group="section.group"
          class="min-w-0"
        >
          <h2 class="paper-title mb-3">
            {{ t('item-price.' + section.group) }}<span class="paper-rule" />
          </h2>
          <div class="grid gap-3 @2xl:grid-cols-2 @min-[63rem]:grid-cols-3">
            <PriceCard
              v-for="item in section.items"
              :key="item.id"
              :item
              @history="selected = item"
            />
          </div>
        </section>
      </div>
      <cy-modal width="wide" :visible="!!selected" @close="selected = null">
        <template #title>
          <span class="text-ink font-semibold wrap-anywhere">
            {{ selected?.name }} · {{ t('item-price.history') }}
          </span>
        </template>
        <PriceHistory v-if="selected" :key="selected.id" :item="selected" />
      </cy-modal>
    </div>
  </AppLayoutMain>
</template>

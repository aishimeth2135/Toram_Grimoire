<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ChromaticTransStep } from '@/lib/ChromaticTrans'
import { getChromaticColors } from '@/lib/Items/Dye'

import ChromaticTransGrayscaleTable from './chromatic-trans-grayscale-table.vue'
import ChromaticTransSwatch from './chromatic-trans-swatch.vue'

interface Props {
  preview: ChromaticTransStep
}

defineProps<Props>()

const { t } = useI18n()

const chromaticColors = getChromaticColors()
</script>

<template>
  <div class="@container">
    <div
      class="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start gap-3 @min-[420px]:grid-cols-1"
    >
      <!-- Transpose the palette when sixteen numbered columns no longer fit. -->
      <div
        class="grid grid-flow-col grid-cols-5 grid-rows-16 gap-0.5 @min-[420px]:grid-flow-row @min-[420px]:grid-cols-16 @min-[420px]:grid-rows-5"
      >
        <ChromaticTransSwatch
          v-for="color in chromaticColors"
          :key="color"
          :color="color"
          class="h-5 @min-[420px]:h-8"
          :class="{ 'opacity-25': preview.pool.length && !preview.pool.includes(color) }"
        />
      </div>
      <div class="space-y-3">
        <ChromaticTransGrayscaleTable v-if="preview.white || preview.black" :pool="preview.pool" />
        <div v-if="preview.lockedColor !== null" class="flex gap-2 text-sm text-(--sim-muted)">
          <cy-icon icon="lucide:lock-keyhole" small class="icon-first-line text-(--sim-gold)" />
          {{ t('chromatic-trans-simulator.color-table-lock-tips', { color: preview.lockedColor }) }}
        </div>
        <template v-if="preview.pool.length">
          <div class="flex flex-wrap items-center gap-x-2 text-sm text-(--sim-muted)">
            {{ t('chromatic-trans-simulator.pool') }}
            <span class="text-primary-80 tabular-nums">{{
              t('chromatic-trans-simulator.count', { count: preview.pool.length })
            }}</span>
          </div>
          <div class="flex flex-wrap gap-1">
            <ChromaticTransSwatch
              v-for="color in preview.pool"
              :key="color"
              :color="color"
              class="h-7 w-8"
            />
          </div>
        </template>
        <p v-else class="text-sm text-(--sim-muted)">
          {{ t('chromatic-trans-simulator.preview-hint') }}
        </p>
      </div>
    </div>
  </div>
</template>

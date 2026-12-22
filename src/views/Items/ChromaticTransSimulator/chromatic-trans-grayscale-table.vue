<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { getGrayStyleColors } from '@/lib/Items/Dye'

import ChromaticTransSwatch from './chromatic-trans-swatch.vue'

interface Props {
  pool: readonly number[]
}

defineProps<Props>()

const { t } = useI18n()

const grayStyleColors = getGrayStyleColors()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 text-sm text-(--sim-muted)">
    {{ t('chromatic-trans-simulator.gray-table') }}
    <div class="grid w-full max-w-42 grid-cols-5 gap-0.5">
      <ChromaticTransSwatch
        v-for="color in grayStyleColors"
        :key="color"
        :color="color"
        class="h-6"
        :class="{ 'opacity-25': !pool.includes(color) }"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ResultModeItem } from './setup'

const resultModeKeys = {
  'expected': 'damage-calculation.result.modes.expected',
  'stability': 'damage-calculation.result.modes.stability',
  'stability-with-graze': 'damage-calculation.result.modes.stability-with-graze',
} as const satisfies { [K in ResultModeItem['id']]: `damage-calculation.result.modes.${K}` }

interface Props {
  resultItem: ResultModeItem
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <span class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 text-left">
    <span>{{ t(resultModeKeys[resultItem.id]) }}</span>
    <span
      class="text-primary-80 ml-auto flex max-w-full flex-wrap justify-end gap-x-1 text-right text-base tabular-nums @min-[400px]:text-lg"
    >
      <template v-if="typeof resultItem.value === 'object'">
        <span>{{ resultItem.value.min }}</span>
        <span><span class="text-(--sim-muted)">–</span>&nbsp;{{ resultItem.value.max }}</span>
      </template>
      <template v-else>{{ resultItem.value }}</template>
    </span>
  </span>
</template>

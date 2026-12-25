<script setup lang="ts">
import { type VNodeChild, computed } from 'vue'

type NumberRange = [number | null, number | null]

interface Props {
  title: string
  range?: NumberRange
  displayRange?: NumberRange
  step?: number
  unit?: string
}

interface Slots {
  title?(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const value = defineModel<number>('value', { required: true })

const visibleRange = computed<NumberRange | undefined>(() => props.displayRange ?? props.range)
</script>

<template>
  <div
    class="border-line flex flex-wrap items-center justify-between gap-2 border-b py-1 last:border-0"
  >
    <div class="min-w-0 grow basis-16 text-balance">
      <slot name="title">{{ title }}</slot>
      <div
        v-if="visibleRange && (visibleRange[0] !== null || visibleRange[1] !== null)"
        class="text-muted text-sm tabular-nums"
      >
        <template v-if="visibleRange[0] === null">≤ {{ visibleRange[1] }}</template>
        <template v-else-if="visibleRange[1] === null">≥ {{ visibleRange[0] }}</template>
        <template v-else>{{ visibleRange[0] }} – {{ visibleRange[1] }}</template
        >{{ unit }}
      </div>
    </div>
    <div class="ml-auto flex shrink-0 items-center gap-1 tabular-nums">
      <cy-input-counter
        v-model:value="value"
        inline
        :range="range"
        :step="step"
        input-width="4rem"
      />
      <span class="text-muted max-w-12 min-w-4 text-sm">{{ unit }}</span>
    </div>
  </div>
</template>

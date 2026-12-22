<script setup lang="ts">
import type { VNodeChild } from 'vue'

interface Props {
  title: string
  range?: [number | null, number | null]
  step?: number
  unit?: string
}

interface Slots {
  title?(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()

const value = defineModel<number>('value', { required: true })
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-2 border-b border-(--sim-line) py-1 last:border-0"
  >
    <div class="min-w-0 grow basis-16 text-balance">
      <slot name="title">{{ title }}</slot>
      <div
        v-if="range && (range[0] !== null || range[1] !== null)"
        class="text-sm text-(--sim-muted) tabular-nums"
      >
        <template v-if="range[0] === null">≤ {{ range[1] }}</template>
        <template v-else-if="range[1] === null">≥ {{ range[0] }}</template>
        <template v-else>{{ range[0] }} – {{ range[1] }}</template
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
      <span class="max-w-12 min-w-4 text-sm text-(--sim-muted)">{{ unit }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { VNodeChild } from 'vue'

interface Props {
  selected: boolean
}

interface Slots {
  default(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <button
    type="button"
    class="hover:bg-primary-5 flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left wrap-anywhere disabled:cursor-default disabled:opacity-50"
    :class="selected ? 'bg-primary-10 text-primary-80' : 'text-(--sim-ink)'"
  >
    <cy-icon
      :icon="selected ? 'lucide:square-check' : 'lucide:square'"
      :class="selected ? 'text-primary-70' : 'text-(--sim-muted)'"
    />
    <slot />
  </button>
</template>

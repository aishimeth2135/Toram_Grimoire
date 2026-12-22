<script lang="ts" setup>
import type { VNodeChild } from 'vue'

interface Props {
  selected: boolean
}

interface Slots {
  default?(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <button
    type="button"
    role="radio"
    :aria-checked="selected"
    class="hover:enabled:bg-primary-5 flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left wrap-anywhere text-(--sim-ink) disabled:cursor-default disabled:opacity-50"
  >
    <span
      class="m-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2"
      :class="selected ? 'text-primary-70' : 'text-(--sim-muted)/75'"
    >
      <span v-if="selected" class="size-2 rounded-full bg-current" />
    </span>
    <slot />
  </button>
</template>

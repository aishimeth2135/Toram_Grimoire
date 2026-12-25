<script lang="ts" setup>
import type { VNodeChild } from 'vue'

interface Props {
  selected: boolean
  alignFirstLine?: boolean
}

interface Slots {
  default?(): VNodeChild
}

withDefaults(defineProps<Props>(), { alignFirstLine: false })
defineSlots<Slots>()
</script>

<template>
  <button
    type="button"
    role="checkbox"
    :aria-checked="selected"
    class="hover:enabled:bg-primary-tint text-ink flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 text-left wrap-anywhere disabled:cursor-default disabled:opacity-50"
    :class="alignFirstLine ? 'py-2.5' : 'py-1'"
  >
    <span
      class="mx-0.5 grid size-4 shrink-0 place-items-center rounded-sm border-2"
      :class="[
        selected ? 'bg-primary-solid border-transparent' : 'border-muted/75',
        { 'icon-first-line [--icon-size:1rem]': alignFirstLine },
      ]"
    >
      <cy-icon
        v-if="selected"
        icon="lucide:check"
        width="0.75rem"
        class="text-on-primary [&_path]:stroke-3"
      />
    </span>
    <slot />
  </button>
</template>

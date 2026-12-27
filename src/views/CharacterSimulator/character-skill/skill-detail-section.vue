<script lang="ts" setup>
import type { VNodeChild } from 'vue'

interface Props {
  title: string
  heading: 'h4' | 'h5'
  compact?: boolean
}
interface Slots {
  help?(): VNodeChild
  default(): VNodeChild
}

withDefaults(defineProps<Props>(), {
  compact: false,
})
defineSlots<Slots>()
</script>

<template>
  <section
    class="border-line bg-haze my-2 rounded-xl border px-2 sm:px-3"
    :class="compact ? 'py-1 text-sm' : 'py-2 sm:py-3'"
  >
    <component :is="heading" class="paper-title" :class="compact ? 'py-1' : 'mb-2'">
      {{ title }}<span class="paper-rule" />
      <slot name="help" />
    </component>
    <slot />
  </section>
</template>

<script setup lang="ts">
import type { VNodeChild } from 'vue'

interface Props {
  title: string
}
interface Slots {
  default(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <section class="paper-surface space-y-3 p-4">
    <h2 class="paper-title">{{ title }}<span class="paper-rule" /></h2>
    <slot />
  </section>
</template>

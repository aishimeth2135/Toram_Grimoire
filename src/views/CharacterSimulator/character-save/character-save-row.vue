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
  <section class="sim-paper space-y-3 p-4">
    <h2 class="sim-title">{{ title }}<span class="sim-rule" /></h2>
    <slot />
  </section>
</template>

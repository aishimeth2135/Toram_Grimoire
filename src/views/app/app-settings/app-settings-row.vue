<script lang="ts" setup>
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
  <section class="space-y-2">
    <h3 class="paper-title">{{ title }}<span class="paper-rule" /></h3>
    <slot />
  </section>
</template>

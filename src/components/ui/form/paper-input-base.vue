<script lang="ts" setup>
import { type VNodeChild, useId } from 'vue'

interface Props {
  title: string
}
interface Slots {
  default(props: { inputId: string }): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()

const inputId = useId()
</script>

<template>
  <div class="w-full min-w-0">
    <label :for="inputId" class="text-muted mb-1 block text-sm">{{ title }}</label>
    <div
      class="focus-within:border-primary-50 border-line bg-paper flex min-h-11 items-center rounded-xl border pl-3"
    >
      <slot :input-id="inputId" />
    </div>
  </div>
</template>

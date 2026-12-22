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
    <label :for="inputId" class="mb-1 block text-sm text-(--sim-muted)">{{ title }}</label>
    <div
      class="focus-within:border-primary-50 flex min-h-11 items-center rounded-xl border border-(--sim-line) bg-(--sim-paper) pl-3"
    >
      <slot :input-id="inputId" />
    </div>
  </div>
</template>

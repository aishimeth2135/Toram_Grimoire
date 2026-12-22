<script lang="ts" setup>
import { type VNodeChild, ref } from 'vue'

import { getPropInputAutoId } from '../character-equipment-details/setup'

interface Props {
  title: string
}
interface Slots {
  default(props: { inputId: string; setInputFocus: (value: boolean) => void }): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()

const inputId = getPropInputAutoId()
const focus = ref(false)
const setInputFocus = (value: boolean) => {
  focus.value = value
}
</script>

<template>
  <div class="w-full min-w-0">
    <label :for="inputId" class="mb-1 block text-sm text-(--sim-muted)">{{ title }}</label>
    <div
      class="flex min-h-11 items-center rounded-xl border bg-(--sim-paper) pl-3"
      :class="focus ? 'border-primary-50' : 'border-(--sim-line)'"
    >
      <slot :input-id="inputId" :set-input-focus="setInputFocus" />
    </div>
  </div>
</template>

<script lang="ts" setup generic="Value extends string | number | null">
import { RadioGroupRoot } from 'reka-ui'
import type { VNodeChild } from 'vue'

import CyButtonRadioGroupItem from './cy-button-radio-group-item.vue'

import { NULL_RADIO_VALUE } from './setup'

interface RadioOption {
  text: string
  value: Value
}

interface Props {
  value: Value | undefined
  options?: readonly RadioOption[]
  orientation?: 'horizontal' | 'vertical'
}
interface Emits {
  (evt: 'update:value', value: Value): void
}
interface Slots {
  default?(): VNodeChild
}

withDefaults(defineProps<Props>(), {
  orientation: 'horizontal',
})
const emit = defineEmits<Emits>()
defineSlots<Slots>()
</script>

<template>
  <RadioGroupRoot
    :model-value="value === null ? NULL_RADIO_VALUE : value"
    :orientation="orientation"
    class="flex"
    :class="orientation === 'vertical' ? 'flex-col' : 'flex-wrap'"
    @update:model-value="
      emit('update:value', ($event === NULL_RADIO_VALUE ? null : $event) as Value)
    "
  >
    <slot>
      <CyButtonRadioGroupItem
        v-for="item in options"
        :key="`${typeof item.value}:${item.value}`"
        :value="item.value"
      >
        {{ item.text }}
      </CyButtonRadioGroupItem>
    </slot>
  </RadioGroupRoot>
</template>

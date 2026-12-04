<script lang="ts" setup generic="Value extends string | number | null">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

import CyButtonRadio from './cy-button-radio.vue'

interface RadioOption {
  text: string
  value: Value
}

interface Props {
  value: Value
  options: readonly RadioOption[]
}
interface Emits {
  (evt: 'update:value', value: Value): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <RadioGroupRoot :model-value="value" @update:model-value="emit('update:value', $event as Value)">
    <RadioGroupItem
      v-for="item in options"
      :key="item.value ?? undefined"
      v-slot="{ checked }"
      :value="item.value"
      as-child
    >
      <CyButtonRadio :selected="checked">
        {{ item.text }}
      </CyButtonRadio>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

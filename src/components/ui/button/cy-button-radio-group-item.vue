<script lang="ts" setup>
import { RadioGroupIndicator, RadioGroupItem } from 'reka-ui'
import type { VNodeChild } from 'vue'

import CyButtonBase from './cy-button-base.vue'

import { NULL_RADIO_VALUE } from './setup'

interface Props {
  value: string | number | null
}
interface Slots {
  default?(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <RadioGroupItem v-slot="{ checked, disabled }" :value="value ?? NULL_RADIO_VALUE" as-child>
    <CyButtonBase :selected="checked" :disabled="disabled" class="cy-button-radio gap-2 px-2">
      <span class="cy-button-base-icon mx-0.5 grid size-4 place-items-center rounded-full border-2">
        <RadioGroupIndicator class="size-2 rounded-full bg-current" />
      </span>
      <span v-if="$slots.default" class="flex min-w-0">
        <slot />
      </span>
    </CyButtonBase>
  </RadioGroupItem>
</template>

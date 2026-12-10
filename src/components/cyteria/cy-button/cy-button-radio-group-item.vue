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
    <CyButtonBase
      :selected="checked"
      :disabled="disabled"
      class="cy-button-radio gap-icon my-1 px-2"
    >
      <span class="cy-button-base-icon relative flex items-center justify-center">
        <span
          class="absolute inset-0 m-auto size-5/6 rounded-full [box-shadow:inset_0_0_0_calc(var(--icon-size)/12)_currentcolor]"
        />
        <RadioGroupIndicator class="size-5/12 rounded-full bg-current" />
      </span>
      <span v-if="$slots.default" class="mr-1.5 flex">
        <slot />
      </span>
    </CyButtonBase>
  </RadioGroupItem>
</template>

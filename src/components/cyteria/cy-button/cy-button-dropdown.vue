<script lang="ts" setup>
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'

import ButtonIcon from './button-icon.vue'
import CyButtonBase from './cy-button-base.vue'

import { type ButtonBaseProps, type ButtonIconProps } from './setup'

interface Props extends ButtonBaseProps, ButtonIconProps {
  contentDefaultVisible?: boolean
}

withDefaults(defineProps<Props>(), {
  contentDefaultVisible: false,
})
</script>

<template>
  <CollapsibleRoot
    v-slot="{ open }"
    class="cy-button-dropdown-wrapper"
    :default-open="contentDefaultVisible"
    :disabled="disabled"
  >
    <CollapsibleTrigger as-child>
      <CyButtonBase :color="color" :selected="open" class="cy-button-dropdown-main gap-icon w-full">
        <ButtonIcon :icon="icon" class="cy-button-base-icon" />
        <span class="mr-1">
          <slot />
        </span>
      </CyButtonBase>
    </CollapsibleTrigger>
    <CollapsibleContent class="pl-5">
      <slot name="content" />
    </CollapsibleContent>
  </CollapsibleRoot>
</template>

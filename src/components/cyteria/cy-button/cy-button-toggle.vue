<script lang="ts" setup>
import { SwitchRoot } from 'reka-ui'

import ButtonIcon from './button-icon.vue'
import CyButtonBase from './cy-button-base.vue'

import { type ButtonBaseProps, type ButtonIconProps } from './setup'

interface Props extends ButtonBaseProps, ButtonIconProps {}
interface Emits {
  (evt: 'click', event: MouseEvent): void
  (evt: 'update:selected', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <SwitchRoot
    v-slot="{ checked }"
    as-child
    :disabled="props.disabled"
    :model-value="props.selected ?? false"
    @update:model-value="emit('update:selected', $event)"
  >
    <CyButtonBase
      :color="props.color"
      :selected="checked"
      class="cy-button-toggle gap-icon px-2 py-1"
      @click="emit('click', $event)"
    >
      <ButtonIcon
        :icon="checked ? 'ic:round-toggle-on' : 'ic:outline-toggle-off'"
        class="cy-button-base-icon cy-button-toggle-icon"
      />
      <div v-if="$slots.default" class="mr-1.5 flex">
        <slot />
      </div>
    </CyButtonBase>
  </SwitchRoot>
</template>

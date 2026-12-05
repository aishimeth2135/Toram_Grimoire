<script lang="ts" setup>
import { SwitchRoot, SwitchThumb } from 'reka-ui'

import CyButtonBase from './cy-button-base.vue'

import { type ButtonBaseProps } from './setup'

interface Props extends ButtonBaseProps {}
interface Emits {
  (evt: 'click', event: MouseEvent): void
  (evt: 'update:selected', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <SwitchRoot
    as-child
    :disabled="props.disabled"
    :model-value="props.selected ?? false"
    @update:model-value="emit('update:selected', $event)"
  >
    <CyButtonBase
      :color="props.color"
      :selected="props.selected"
      class="cy-button-toggle group/toggle gap-icon px-2 py-1"
      @click="emit('click', $event)"
    >
      <span
        class="relative -my-1 h-4 w-7 shrink-0 rounded-full border-2 border-(--button-color-main-light) bg-(--button-color-main-light)/15 group-data-[state=checked]/toggle:border-transparent group-data-[state=checked]/toggle:bg-(--button-color-main)"
      >
        <SwitchThumb
          class="absolute top-0 left-0 size-3 rounded-full border border-(--button-color-main-light) bg-[#fff] data-[state=checked]:translate-x-3 data-[state=checked]:border-transparent data-[state=checked]:bg-white motion-safe:transition-transform"
        />
      </span>
      <div v-if="$slots.default" class="mr-1.5 flex">
        <slot />
      </div>
    </CyButtonBase>
  </SwitchRoot>
</template>

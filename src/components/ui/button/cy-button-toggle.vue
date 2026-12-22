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
      :disabled="props.disabled"
      class="cy-button-toggle group/toggle gap-2 px-2 py-1"
      @click="emit('click', $event)"
    >
      <span
        class="border-muted bg-paper group-data-[state=checked]/toggle:bg-primary-solid relative h-5 w-9 shrink-0 rounded-full border-2 group-data-[state=checked]/toggle:border-transparent"
      >
        <SwitchThumb
          class="bg-muted data-[state=checked]:bg-on-primary absolute top-0.5 left-0.5 size-3 rounded-full data-[state=checked]:translate-x-4 motion-safe:transition-transform"
        />
      </span>
      <div v-if="$slots.default" class="flex min-w-0 items-center">
        <slot />
      </div>
    </CyButtonBase>
  </SwitchRoot>
</template>

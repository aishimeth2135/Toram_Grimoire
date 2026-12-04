<script lang="ts" setup>
import { CheckboxRoot } from 'reka-ui'

import ButtonIcon from './button-icon.vue'
import CyButtonBase from './cy-button-base.vue'

import { type ButtonBaseProps } from './setup'

interface Props extends ButtonBaseProps {
  inline?: boolean
}
interface Emits {
  (evt: 'click', event: MouseEvent): void
  (evt: 'update:selected', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
  inline: false,
})
const emit = defineEmits<Emits>()
</script>

<template>
  <CheckboxRoot
    v-slot="{ state }"
    as-child
    :disabled="props.disabled"
    :model-value="props.selected ?? false"
    @update:model-value="emit('update:selected', $event === true)"
  >
    <CyButtonBase
      :color="props.color"
      :selected="state === true"
      class="cy-button-check gap-icon px-2"
      :class="{ 'py-1': !inline }"
      @click="emit('click', $event)"
    >
      <ButtonIcon
        :icon="state === true ? 'ic:round-check-box' : 'ic:round-check-box-outline-blank'"
        class="cy-button-base-icon"
      />
      <div v-if="$slots.default" class="mr-1 flex">
        <slot />
      </div>
    </CyButtonBase>
  </CheckboxRoot>
</template>

<script lang="ts" setup>
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'

import IconBase from '../icon/icon-base.vue'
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
    as-child
    :disabled="props.disabled"
    :model-value="props.selected ?? false"
    @update:model-value="emit('update:selected', $event === true)"
  >
    <CyButtonBase
      :color="props.color"
      class="cy-button-check group/checkbox gap-icon px-2"
      :class="{ 'py-1': !inline }"
      @click="emit('click', $event)"
    >
      <span
        class="relative m-0.5 size-4 shrink-0 rounded-sm border-2 border-(--button-color-main)/65 bg-transparent group-data-[state=checked]/checkbox:border-transparent group-data-[state=checked]/checkbox:bg-(--button-color-main)"
      >
        <CheckboxIndicator
          class="absolute inset-0 grid place-items-center data-[state=indeterminate]:hidden"
        >
          <IconBase icon="lucide:check" class="size-3 text-white" />
        </CheckboxIndicator>
      </span>
      <div v-if="$slots.default" class="mr-1 flex">
        <slot />
      </div>
    </CyButtonBase>
  </CheckboxRoot>
</template>

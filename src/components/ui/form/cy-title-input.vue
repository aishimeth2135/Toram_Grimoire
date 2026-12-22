<script lang="ts" setup>
import { computed, nextTick, useTemplateRef } from 'vue'

import { type IconBaseProps } from '../icon/setup'

interface Props extends IconBaseProps {
  placeholder?: string
  clearable?: boolean
}
interface Emits {
  (evt: 'keyup', event: KeyboardEvent): void
}

withDefaults(defineProps<Props>(), {
  placeholder: '',
  clearable: false,
})
const emit = defineEmits<Emits>()

const inputValue = defineModel<string>('value', { required: true })

const mainInput = useTemplateRef('mainInput')

const innerValue = computed<string>({
  get() {
    return inputValue.value
  },
  set(value) {
    if (value.length > 64) {
      value = value.slice(0, 64)
    }
    inputValue.value = value
  },
})

const clear = () => {
  innerValue.value = ''
  mainInput.value?.focus()
}

defineExpose({
  focus: async () => {
    await nextTick()
    mainInput.value?.focus()
  },
})
</script>

<template>
  <div class="paper-field focus-within:border-primary-50! my-2 min-w-0">
    <cy-icon :icon="icon" />
    <div class="min-w-0 grow">
      <slot>
        <input
          ref="mainInput"
          v-model="innerValue"
          type="text"
          maxlength="64"
          :placeholder="placeholder"
          class="bg-transparent!"
          @keyup="emit('keyup', $event)"
        />
      </slot>
    </div>
    <button
      v-if="clearable && innerValue"
      type="button"
      class="paper-action -mx-2 min-h-[42px]! w-10"
      @click="clear"
    >
      <cy-icon icon="lucide:x" />
    </button>
  </div>
</template>

<script lang="ts" setup>
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
import { type CSSProperties, computed } from 'vue'

import { normalizeInteger } from '@/shared/utils/number'

defineOptions({
  name: 'CyInputCounter',
})

type InputCounterColor = 'primary' | 'cyan'

interface Props {
  value: number
  range?: (number | null)[]
  step?: number
  inline?: boolean
  disabled?: boolean
  maxButton?: boolean
  minButton?: boolean
  color?: InputCounterColor
  inputWidth?: string | null
  title?: string
  titleIcon?: string
  unit?: string
}
interface Emits {
  (evt: 'update:value', value: number): void
}

const props = withDefaults(defineProps<Props>(), {
  range: () => [null, null],
  step: 1,
  inline: false,
  disabled: false,
  maxButton: false,
  minButton: false,
  color: 'primary',
  inputWidth: null,
})
const emit = defineEmits<Emits>()

const themeClassMap = {
  primary: 'theme-primary',
  cyan: 'theme-cyan',
} satisfies Record<InputCounterColor, string>

const min = computed(() => props.range[0] ?? undefined)
const max = computed(() => props.range[1] ?? undefined)
const rootClassList = computed(() => [
  themeClassMap[props.color],
  { 'inline': props.inline, 'disabled': props.disabled, 'shadow-xs': !props.inline },
])
const rootStyle = computed<CSSProperties>(() =>
  props.inputWidth === null ? {} : { '--input-width': props.inputWidth }
)

const setValue = (value?: number) => {
  if (props.disabled) {
    return
  }

  const normalizedValue = normalizeInteger(value ?? 0)
  const boundedValue = Math.max(
    min.value ?? -Infinity,
    Math.min(max.value ?? Infinity, normalizedValue)
  )
  emit('update:value', boundedValue)
}

const selectInput = (event: MouseEvent) => {
  ;(event.currentTarget as HTMLInputElement).select()
}
</script>

<template>
  <div class="flex">
    <NumberFieldRoot
      class="cy--input-counter border border-l-4 bg-white outline-hidden duration-300"
      :class="rootClassList"
      :style="rootStyle"
      :model-value="value"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :step-snapping="false"
      :focus-on-change="false"
      :format-options="{ useGrouping: false, maximumFractionDigits: 20 }"
      @update:model-value="setValue"
    >
      <div v-if="$slots['title'] || title" class="text-primary-80 mr-3 inline-flex items-center">
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      <div class="counter-content">
        <cy-button-icon
          v-if="minButton && min !== undefined"
          icon="akar-icons:circle-chevron-left"
          :disabled="disabled"
          @click="setValue(min)"
        />
        <NumberFieldDecrement as-child>
          <cy-button-icon icon="ic-round-remove-circle-outline" />
        </NumberFieldDecrement>
        <NumberFieldInput @click="selectInput" />
        <NumberFieldIncrement as-child>
          <cy-button-icon icon="ic-round-add-circle-outline" />
        </NumberFieldIncrement>
        <cy-button-icon
          v-if="maxButton && max !== undefined"
          icon="akar-icons:circle-chevron-right"
          :disabled="disabled"
          @click="setValue(max)"
        />
        <span v-if="$slots['unit'] || unit" class="ml-1 text-sm">
          <slot name="unit">
            {{ unit }}
          </slot>
        </span>
      </div>
    </NumberFieldRoot>
  </div>
</template>

<style>
.cy--input-counter {
  display: flex;
  position: relative;
  align-items: center;
  transition: border-color 0.3s;
  border-color: var(--input-counter-color);
  padding: 0.25rem 0.75rem 0.25rem 1rem;
  --input-width: 2.125rem;

  &.theme-primary {
    --input-counter-color: var(--app-primary-30);
    --input-counter-color-active: var(--app-primary-60);
  }

  &.theme-cyan {
    --input-counter-color: var(--app-cyan-60);
    --input-counter-color-active: var(--app-cyan-90);
  }

  &:focus-within:not(.inline) {
    border-color: var(--input-counter-color-active);
  }

  & .cy-button-icon {
    --button-color-icon: var(--input-counter-color);
    --button-color-icon-hover: var(--input-counter-color-active);
  }

  &.inline {
    display: inline-flex;
    border: 0;
    background-color: transparent;
    padding: 0 0.5rem;
  }

  & > .counter-content {
    display: inline-flex;
    align-items: center;

    & > input {
      outline: 0;
      border: 0;
      width: var(--input-width);
      font-size: 1rem;
      text-align: center;
    }
  }

  &.disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
}
</style>

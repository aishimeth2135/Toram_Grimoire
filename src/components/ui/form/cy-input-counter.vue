<script lang="ts" setup>
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
import { computed } from 'vue'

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

const min = computed(() => props.range[0] ?? undefined)
const max = computed(() => props.range[1] ?? undefined)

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
  <div class="flex min-w-0 shrink-0">
    <NumberFieldRoot
      class="focus-within:border-primary-50 inline-flex max-w-full items-center rounded-xl border border-(--sim-line) bg-(--sim-paper) text-(--sim-ink) tabular-nums"
      :class="{ 'opacity-50': disabled, 'flex-wrap px-2': !inline }"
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
      <div v-if="$slots['title'] || title" class="mr-2 inline-flex items-center text-(--sim-muted)">
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      <div
        class="counter-content inline-flex items-center"
        :class="{ compact: minButton || maxButton, cyan: color === 'cyan' }"
      >
        <cy-button-icon
          v-if="minButton && min !== undefined"
          icon="lucide:chevrons-left"
          :disabled="disabled || value <= min"
          @click="setValue(min)"
        />
        <NumberFieldDecrement as-child>
          <cy-button-icon icon="lucide:minus" />
        </NumberFieldDecrement>
        <NumberFieldInput
          class="h-11 bg-transparent! text-center"
          :style="{ width: inputWidth ?? '2.5rem' }"
          @click="selectInput"
        />
        <NumberFieldIncrement as-child>
          <cy-button-icon icon="lucide:plus" />
        </NumberFieldIncrement>
        <cy-button-icon
          v-if="maxButton && max !== undefined"
          icon="lucide:chevrons-right"
          :disabled="disabled || value >= max"
          @click="setValue(max)"
        />
        <span v-if="$slots['unit'] || unit" class="mr-2 text-sm text-(--sim-muted)">
          <slot name="unit">
            {{ unit }}
          </slot>
        </span>
      </div>
    </NumberFieldRoot>
  </div>
</template>

<style scoped>
.counter-content.compact :deep(.cy-button-icon) {
  width: clamp(36px, 11vw, 44px);
}

.counter-content.cyan :deep(.cy-button-icon) {
  color: var(--app-cyan-80);
}
</style>

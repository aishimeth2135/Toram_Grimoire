<script lang="ts" setup>
import { computed } from 'vue'

import { normalizeInteger, toInt } from '@/shared/utils/number'

import CommonPropInputBase from './common-prop-input-base.vue'

interface Props {
  title: string
  unit?: string
  range?: string | (number | null)[]
  maxButton?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  maxButton: false,
})

const _innerValue = defineModel<number>('value', { required: true })

const parsedRange = computed(() => {
  if (!props.range) {
    return {
      min: null,
      max: null,
    }
  }
  const range = typeof props.range === 'string' ? props.range.split('~') : props.range
  const [min, max] = range.map(item => {
    if (typeof item === 'number') {
      return item
    }
    return item ? toInt(item) : null
  })
  return {
    min,
    max,
  }
})

const innerValue = computed<number>({
  get() {
    return _innerValue.value
  },
  set(newValue) {
    let value = newValue
    let num = normalizeInteger(value)
    const { min, max } = parsedRange.value
    if (min !== null) {
      num = Math.max(min, num)
    }
    if (max !== null) {
      num = Math.min(max, num)
    }
    value = num

    _innerValue.value = value
  },
})

const incValue = (value: number) => {
  innerValue.value += value
}

const toMax = () => {
  if (props.maxButton && parsedRange.value.max !== null) {
    innerValue.value = parsedRange.value.max
  }
}
</script>

<template>
  <CommonPropInputBase v-slot="{ inputId, setInputFocus }" :title="title">
    <input
      :id="inputId"
      v-model="innerValue"
      type="number"
      :min="parsedRange.min ?? undefined"
      :max="parsedRange.max ?? undefined"
      class="min-h-[42px] min-w-0 grow [appearance:textfield] bg-transparent! text-lg tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
      @focus="
        setInputFocus(true)
        ;($event.target as HTMLInputElement).select()
      "
      @blur="setInputFocus(false)"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
    />
    <span v-if="unit" class="text-sm text-(--sim-muted)">{{ unit }}</span>
    <button
      class="sim-action w-11 shrink-0"
      :disabled="parsedRange.min !== null && innerValue <= parsedRange.min"
      @click="incValue(-1)"
    >
      <cy-icon icon="lucide:minus" />
    </button>
    <button
      class="sim-action w-11 shrink-0"
      :disabled="parsedRange.max !== null && innerValue >= parsedRange.max"
      @click="incValue(1)"
    >
      <cy-icon icon="lucide:plus" />
    </button>
    <button
      v-if="maxButton"
      class="sim-action w-11 shrink-0"
      :disabled="innerValue === parsedRange.max"
      @click="toMax"
    >
      <cy-icon icon="lucide:chevrons-right" />
    </button>
  </CommonPropInputBase>
</template>

<script setup lang="ts">
interface Props {
  min: number
  max: number
  compact?: boolean
  step?: number
}

const props = withDefaults(defineProps<Props>(), { compact: false, step: 1 })
const value = defineModel<number>('value', { required: true })

const change = (input: HTMLInputElement) => {
  if (input.value && Number.isFinite(input.valueAsNumber)) {
    value.value = Math.max(props.min, Math.min(props.max, Math.trunc(input.valueAsNumber)))
  }
  input.value = String(value.value)
}
</script>

<template>
  <div class="flex shrink-0 items-center rounded-xl border border-(--sim-line) bg-(--sim-paper)">
    <button
      class="sim-action"
      :class="compact ? 'w-9 px-1! sm:w-11' : 'w-11'"
      :disabled="value <= min"
      @click="value -= step"
    >
      <cy-icon icon="lucide:minus" />
    </button>
    <input
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :class="compact ? 'w-8' : 'w-12'"
      class="h-11 [appearance:textfield] bg-transparent! text-center text-lg tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
      :value="value"
      @focus="($event.target as HTMLInputElement).select()"
      @change="change($event.target as HTMLInputElement)"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
    />
    <button
      class="sim-action"
      :class="compact ? 'w-9 px-1! sm:w-11' : 'w-11'"
      :disabled="value >= max"
      @click="value += step"
    >
      <cy-icon icon="lucide:plus" />
    </button>
  </div>
</template>

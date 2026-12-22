<template>
  <span
    class="min-w-0 wrap-anywhere tabular-nums"
    :class="[
      type === 'preview' ? 'block w-full text-sm' : 'mr-3 inline-block',
      { 'opacity-60': invalid },
    ]"
  >
    <span v-for="text in restrictionTexts" :key="text" class="mr-1 text-sm text-(--sim-muted)">{{
      text
    }}</span>
    <span
      :class="
        negativeValue
          ? 'text-(--sim-loss)'
          : type === 'preview'
            ? 'text-primary-80'
            : 'text-(--sim-ink)'
      "
    >
      {{ stat.show() }}
    </span>
  </span>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { Stat, StatRestriction } from '@/lib/Character/Stat'

interface Props {
  stat: Stat | StatRestriction
  type?: 'normal' | 'preview'
  negativeValue?: boolean
  invalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'normal',
  negativeValue: false,
  invalid: false,
})

const restrictionTexts = computed(() => {
  if (props.stat instanceof StatRestriction) {
    return props.stat.restrictionTexts()
  }
  return []
})
</script>

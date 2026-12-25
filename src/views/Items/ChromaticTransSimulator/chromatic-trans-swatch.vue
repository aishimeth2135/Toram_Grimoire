<script lang="ts" setup>
import { computed } from 'vue'

import { getColorCode } from '@/lib/Items/Dye'

interface Props {
  color: number
}

const props = defineProps<Props>()

const backgroundColor = computed(() => getColorCode(props.color) ?? 'transparent')

// Choose the more legible foreground independently of the page theme.
const lightText = computed(() => {
  const rgb = Number.parseInt(backgroundColor.value.slice(1), 16)
  const [red, green, blue] = [16, 8, 0].map(shift => {
    const channel = ((rgb >> shift) & 255) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 0.179
})
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-md text-sm tabular-nums ring-1 ring-current/15 ring-inset"
    :class="lightText ? 'text-[#fff]' : 'text-[#000]'"
    :style="{ backgroundColor }"
    >{{ color }}</span
  >
</template>

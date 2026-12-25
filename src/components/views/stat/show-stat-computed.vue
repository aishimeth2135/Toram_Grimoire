<script lang="ts" setup>
import { computed } from 'vue'

import type { StatComputed } from '@/lib/Character/Stat'

interface Props {
  stat: StatComputed
  handleValue?: (value: string) => string
}

const props = defineProps<Props>()

const statShowData = computed(() => props.stat.getShowData())

const displayedValue = computed(() => {
  if (props.handleValue) {
    return props.handleValue(statShowData.value.originalValue)
  }
  return statShowData.value.originalValue
})
</script>

<template>
  <span v-if="!stat.isBoolStat">
    {{ statShowData.title + '+' }}
    <span class="cy--text-separate text-primary-ink">
      {{ displayedValue }}
    </span>
    <span v-if="statShowData.tail" class="text-primary-ink">
      {{ statShowData.tail }}
    </span>
  </span>
  <span v-else class="text-primary-ink">
    {{ statShowData.title }}
  </span>
</template>

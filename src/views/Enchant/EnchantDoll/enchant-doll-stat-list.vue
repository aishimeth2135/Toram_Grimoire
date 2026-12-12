<script lang="ts" setup>
import { inject } from 'vue'

import type { EnchantStat } from '@/lib/Enchant/Enchant'

import { EnchantDollInjectionKey } from './injection-keys'

interface Props {
  stats: EnchantStat[]
  negative?: boolean
}
interface Emits {
  (event: 'remove', stat: EnchantStat): void
}

withDefaults(defineProps<Props>(), {
  negative: false,
})
const emit = defineEmits<Emits>()

const { autoNegativeStats } = inject(EnchantDollInjectionKey)!
</script>

<template>
  <div v-if="stats.length" class="divide-primary-10 divide-y">
    <div
      v-for="stat in stats"
      :key="stat.statId"
      class="flex flex-wrap items-center justify-between gap-1 py-2"
    >
      <span
        class="inline-flex items-center gap-2"
        :class="negative ? 'text-orange-70' : 'text-primary-80'"
      >
        <cy-icon
          v-if="autoNegativeStats.includes(stat)"
          icon="lucide:sparkles"
          small
          class="text-violet-50"
        />
        {{ stat.showAmount() }}
      </span>
      <div v-if="!autoNegativeStats.includes(stat)" class="ml-auto flex items-center">
        <cy-input-counter
          v-model:value="stat.value"
          inline
          max-button
          min-button
          :range="negative ? [stat.limit.min, -1] : [1, stat.limit.max]"
        />
        <cy-button-icon icon="lucide:circle-x" color="gray" @click="emit('remove', stat)" />
      </div>
    </div>
  </div>
</template>

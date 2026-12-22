<script lang="ts" setup>
import { inject } from 'vue'

import { useI18n } from 'vue-i18n'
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

const { t } = useI18n()
const { autoNegativeStats } = inject(EnchantDollInjectionKey)!
</script>

<template>
  <div v-if="stats.length" class="divide-y divide-(--sim-line)">
    <div
      v-for="stat in stats"
      :key="stat.statId"
      class="flex flex-wrap items-center justify-between gap-1 py-2"
    >
      <span
        class="inline-flex items-center gap-2"
        :class="negative ? 'text-(--sim-loss)' : 'text-(--sim-positive)'"
      >
        <cy-icon
          v-if="autoNegativeStats.includes(stat)"
          icon="lucide:sparkles"
          small
          class="text-(--sim-gold)"
        />
        {{ stat.showAmount() }}
      </span>
      <div v-if="!autoNegativeStats.includes(stat)" class="ml-auto flex items-center">
        <cy-input-counter
          v-model:value="stat.value"
          class="enchant-counter"
          input-width="3.25rem"
          inline
          max-button
          min-button
          :range="negative ? [stat.limit.min, -1] : [1, stat.limit.max]"
        />
        <button class="sim-action w-11" :title="t('global.remove')" @click="emit('remove', stat)">
          <cy-icon icon="lucide:x" />
        </button>
      </div>
    </div>
  </div>
</template>

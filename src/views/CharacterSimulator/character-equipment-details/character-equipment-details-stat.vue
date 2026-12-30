<script lang="ts" setup>
import { computed } from 'vue'

import { StatRestriction } from '@/lib/Character/Stat'

interface Props {
  stat: StatRestriction
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), { compact: false })

const text = computed(() => props.stat.show())
</script>

<template>
  <span
    class="block min-w-0 py-0.5 wrap-anywhere"
    :class="{ 'col-span-full': !compact && (!stat.isPlain() || text.length > 12) }"
  >
    <span v-if="!stat.isPlain()" class="text-muted block space-x-2 pt-0.5 text-sm">
      <span v-for="text in stat.restrictionTexts()" :key="text">
        {{ text }}
      </span>
    </span>
    <span :class="stat.value < 0 ? 'text-loss' : 'text-ink'">
      {{ text }}
    </span>
  </span>
</template>

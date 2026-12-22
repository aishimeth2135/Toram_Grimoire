<script lang="ts" setup>
import { StatRestriction } from '@/lib/Character/Stat'

interface Props {
  stat: StatRestriction
}

defineProps<Props>()
</script>

<template>
  <span class="block py-0.5">
    <span v-if="!stat.isPlain()" class="block space-x-2 pt-0.5 text-sm text-(--sim-muted)">
      <span v-for="text in stat.restrictionTexts()" :key="text">
        {{ text }}
      </span>
    </span>
    <span :class="stat.value < 0 ? 'text-(--sim-loss)' : 'text-(--sim-ink)'">
      {{ stat.show() }}
    </span>
  </span>
</template>

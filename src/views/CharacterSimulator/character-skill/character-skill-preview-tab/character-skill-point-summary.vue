<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { SkillTreeEntry } from './setup'

interface Props {
  points: SkillTreeEntry['points']
  hideLabels?: boolean
}

withDefaults(defineProps<Props>(), { hideLabels: false })

const { t } = useI18n()
</script>

<template>
  <span
    class="text-muted inline-flex items-center gap-x-3 text-sm font-normal tabular-nums max-[365px]:text-xs"
    :class="hideLabels ? '*:w-10' : 'flex-wrap justify-end'"
  >
    <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span class="bg-primary-accent size-1.5 rotate-45" />
      {{ hideLabels ? '' : t('skill-simulator.skill-level-point') }} {{ points.level }}
    </span>
    <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span class="bg-label-blue size-1.5 rotate-45" />
      {{ hideLabels ? '' : t('character-simulator.workbench.star') }} {{ points.starGemLevel }}
    </span>
  </span>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { numberWithCommas } from '@/shared/utils/number'

import type { MainQuestSection } from '@/lib/Quest/Quest'

interface Props {
  section: MainQuestSection
  inRange: boolean
  isStart: boolean
  isEnd: boolean
  skipped: boolean
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <button
    type="button"
    class="hover:enabled:bg-primary-5 flex min-h-11 w-full cursor-pointer items-baseline gap-2 px-3 py-2 text-left disabled:cursor-default disabled:text-(--sim-muted) sm:px-4"
    :class="{
      'shadow-[inset_3px_0_var(--app-primary-50)]': inRange,
      'bg-primary-10 text-primary-80': isStart || isEnd,
    }"
  >
    <span
      class="min-w-9 shrink-0 text-sm"
      :class="inRange ? 'text-primary-80' : 'text-(--sim-muted)'"
    >
      {{ section.chapterId }}.{{ section.sectionId }}
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex flex-wrap items-baseline justify-between gap-x-2">
        <span>{{ section.name }}</span>
        <span class="text-sm whitespace-nowrap text-(--sim-muted)"
          >{{ numberWithCommas(section.exp) }} EXP</span
        >
      </span>
      <span
        v-if="isStart || isEnd"
        class="text-primary-80 flex flex-wrap items-center gap-x-2 text-sm"
      >
        <cy-icon icon="lucide:flag" small />
        <span v-if="isStart">{{ t('main-quest-calc.start-section') }}</span>
        <span v-if="isEnd">{{ t('main-quest-calc.end-section') }}</span>
      </span>
      <span
        v-if="section.hasSubSection()"
        class="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 text-sm text-(--sim-muted)"
      >
        <span>
          {{ section.skippableSubSection }}
          <span :class="{ 'text-(--sim-loss)': skipped }">{{
            t(
              skipped
                ? 'main-quest-calc.skipped'
                : 'main-quest-calc.skippable-sub-section-annotation'
            )
          }}</span>
        </span>
        <span class="whitespace-nowrap" :class="{ 'line-through': skipped }"
          >+{{ numberWithCommas(section.skippableExp) }} EXP</span
        >
      </span>
    </span>
  </button>
</template>

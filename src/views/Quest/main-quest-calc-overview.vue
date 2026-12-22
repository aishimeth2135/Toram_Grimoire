<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { numberWithCommas } from '@/shared/utils/number'

import type { MainQuestSection } from '@/lib/Quest/Quest'

interface Props {
  start: MainQuestSection
  end: MainQuestSection
  expSum: number
  characterStartLevel: number
  characterStartPercentage: number
  diaryRounds: number
}

const props = defineProps<Props>()

const { t } = useI18n()

const totalExp = computed(() => props.expSum * props.diaryRounds)

const getRequiredExp = (currentLevel: number) => {
  return Math.floor(currentLevel ** 4 / 40) + currentLevel * 2
}

const levelDiff = computed<{ level: number; percentage: number }>(() => {
  const startPercentageExp = Math.floor(
    (getRequiredExp(props.characterStartLevel) * props.characterStartPercentage) / 100
  )
  let remainingExp = totalExp.value + startPercentageExp
  let requiredExp = 0
  let currentLevel = props.characterStartLevel

  while (true) {
    requiredExp = getRequiredExp(currentLevel)
    if (requiredExp > remainingExp) {
      break
    }
    remainingExp -= requiredExp
    currentLevel += 1
  }

  return {
    level: currentLevel,
    percentage: Math.floor((remainingExp * 100) / requiredExp),
  }
})
</script>

<template>
  <div>
    <section class="sim-paper border-(--sim-rule)! px-3 py-2 shadow-lg! sm:px-4 @min-[848px]:py-4">
      <div class="flex flex-wrap items-center gap-x-3 text-sm text-(--sim-muted)">
        <h2 class="sim-title">
          {{ t('main-quest-calc.calc-result-title') }}<span class="sim-rule" />
        </h2>
        <span class="flex items-center gap-1 whitespace-nowrap">
          <cy-icon icon="lucide:book-open" small class="text-(--sim-gold)" />
          {{ start.chapterId }}.{{ start.sectionId }}
          <cy-icon icon="lucide:arrow-right" small />
          {{ end.chapterId }}.{{ end.sectionId }}
        </span>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-2 py-1 @min-[848px]:py-3">
        <span class="whitespace-nowrap"
          >Lv.{{ characterStartLevel }}
          <span class="text-sm text-(--sim-muted)">{{ characterStartPercentage }}%</span></span
        >
        <cy-icon icon="lucide:arrow-right" class="text-(--sim-gold)" />
        <span class="text-primary-80 text-xl whitespace-nowrap @min-[848px]:text-2xl"
          >Lv.{{ levelDiff.level }} <span class="text-base">{{ levelDiff.percentage }}%</span></span
        >
      </div>
      <div
        class="flex flex-wrap items-baseline justify-between gap-x-2 border-t border-(--sim-line) pt-1 text-sm text-(--sim-muted)"
      >
        {{ t('main-quest-calc.exp-sum-title') }}
        <span class="ml-auto"
          ><span class="text-primary-80 text-base">{{ numberWithCommas(totalExp) }}</span> EXP</span
        >
      </div>
      <div v-if="diaryRounds > 1" class="text-right text-sm text-(--sim-muted)">
        {{ numberWithCommas(expSum) }} EXP × {{ diaryRounds }}
      </div>
    </section>
  </div>
</template>

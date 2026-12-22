<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { numberToFixed, numberWithCommas } from '@/shared/utils/number'

interface Props {
  chapterExp: Map<number, number>
  expSum: number
}

const props = defineProps<Props>()

const { t } = useI18n()

const expanded = ref(false)

interface ChapterRate {
  id: number
  name: string
  exp: number
  rate: number
}

const rates = computed<ChapterRate[]>(() =>
  Array.from(props.chapterExp, ([id, exp]) => ({
    id,
    name: Grimoire.Quest.mainQuestChapters.get(id)?.name ?? '',
    exp,
    rate: props.expSum ? numberToFixed((exp * 100) / props.expSum, 1) : 0,
  }))
)
</script>

<template>
  <section class="sim-paper px-3 py-1 sm:px-4">
    <button type="button" class="sim-action w-full px-0!" @click="expanded = !expanded">
      <cy-icon icon="lucide:chart-no-axes-column" />
      {{ t('main-quest-calc.exp-rate-overview-button-title') }}
      <cy-icon :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" class="ml-auto" />
    </button>
    <div v-if="expanded" class="space-y-3 border-t border-(--sim-line) py-3">
      <div v-for="chapter in rates" :key="chapter.id">
        <div class="flex items-baseline gap-2 text-sm">
          <span class="text-(--sim-muted)">{{ String(chapter.id).padStart(2, '0') }}</span>
          <span>{{ chapter.name }}</span>
          <span class="ml-auto whitespace-nowrap text-(--sim-muted)"
            >{{ numberWithCommas(chapter.exp) }} EXP</span
          >
        </div>
        <div class="flex items-center gap-2">
          <div class="h-2 grow overflow-hidden rounded-full bg-(--sim-tabs)">
            <div class="bg-primary-60 h-full rounded-full" :style="{ width: chapter.rate + '%' }" />
          </div>
          <span class="text-primary-80 min-w-13 text-right text-sm">{{ chapter.rate }}%</span>
        </div>
      </div>
    </div>
  </section>
</template>

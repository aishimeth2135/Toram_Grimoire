<script lang="ts" setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { numberWithCommas } from '@/shared/utils/number'

import { CHARACTER_MAX_LEVEL } from '@/lib/Character/Character'
import { type MainQuestSection, type MainQuestSectionIndex, QuestItemType } from '@/lib/Quest/Quest'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import CommonPropNumberInput from '@/views/CharacterSimulator/common/common-prop-number-input.vue'
import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'

import MainQuestCalcOverview from './main-quest-calc-overview.vue'
import MainQuestChapters from './main-quest-chapters.vue'
import MainQuestChaptersExpRate from './main-quest-chapters-exp-rate.vue'

const { t } = useI18n()

const sections = [...Grimoire.Quest.mainQuestSections.values()].reverse()

const start = shallowRef<MainQuestSection | undefined>(sections.at(-1))
const end = shallowRef<MainQuestSection | undefined>(sections[0])

const characterStartLevel = ref(1)
const characterStartPercentage = ref(0)
const diaryRounds = ref(1)

const maxStartLevel = CHARACTER_MAX_LEVEL + 50

// 連續輸入超出同一邊界的數字時，模型值沒有改變，失焦時仍需回填實際使用的值。
function syncInput(event: FocusEvent, value: number) {
  if (event.target instanceof HTMLInputElement) {
    event.target.value = String(value)
  }
}

const selectedSections = computed<MainQuestSection[]>(() => {
  const first = start.value
  const last = end.value
  if (!first || !last) {
    return []
  }

  return sections.filter(section => section.index >= first.index && section.index <= last.index)
})

const skippedSubSectionIds = reactive(new Set<MainQuestSectionIndex>())

const skippableSections = computed<MainQuestSection[]>(() =>
  selectedSections.value.filter(section => section.hasSubSection() && section.skippableExp !== 0)
)

function toggleSkippedSubSection(id: MainQuestSectionIndex) {
  if (skippedSubSectionIds.has(id)) {
    skippedSubSectionIds.delete(id)
  } else {
    skippedSubSectionIds.add(id)
  }
}

const chapterExp = computed<Map<number, number>>(() => {
  const totals = new Map<number, number>()
  for (const section of selectedSections.value) {
    const extra =
      section.hasSubSection() && !skippedSubSectionIds.has(section.index) ? section.skippableExp : 0
    totals.set(section.chapterId, (totals.get(section.chapterId) ?? 0) + section.exp + extra)
  }
  return totals
})

const expSum = computed(() => [...chapterExp.value.values()].reduce((sum, exp) => sum + exp, 0))

interface SubmitSection {
  section: MainQuestSection
  items: NonNullable<MainQuestSection['submitItems']>
}

const submitSections = computed<SubmitSection[]>(() =>
  selectedSections.value
    .map(section => ({
      section,
      items: section.submitItems?.filter(item => item.type === QuestItemType.Item) ?? [],
    }))
    .filter(({ items }) => items.length)
    .reverse()
)
</script>

<template>
  <AppLayoutMain class="paper-theme quest-page">
    <div class="@container mx-auto w-full max-w-6xl grow px-2 pt-3 tabular-nums sm:px-4">
      <div
        v-if="start && end"
        class="flex min-h-full flex-col gap-3 @min-[848px]:grid @min-[848px]:grid-cols-2 @min-[848px]:items-start @min-[848px]:gap-4 @min-[848px]:pb-3"
      >
        <MainQuestChapters
          :sections="sections"
          :start="start"
          :end="end"
          :skipped-sub-section-ids="skippedSubSectionIds"
          class="@min-[848px]:sticky @min-[848px]:top-3"
          @update:start="start = $event"
          @update:end="end = $event"
        />
        <div
          class="contents @min-[848px]:flex @min-[848px]:min-w-0 @min-[848px]:flex-col @min-[848px]:gap-3"
        >
          <section class="sim-paper order-first p-3 sm:p-4 @min-[848px]:order-0">
            <h1 class="sim-title mb-2">
              {{ t('app.page-title.main-quest-calc') }}<span class="sim-rule" />
            </h1>
            <div
              class="divide-y divide-(--sim-line) *:grid *:grid-cols-[minmax(0,1fr)_max(9.75rem,45%)] *:items-center *:gap-2 *:py-2 [&_label]:mb-0 [&_label]:whitespace-pre-line"
            >
              <CommonPropNumberInput
                v-model:value="characterStartLevel"
                :title="t('main-quest-calc.character-start-level-title') + '\n1 – ' + maxStartLevel"
                :range="[1, maxStartLevel]"
                @focusout="syncInput($event, characterStartLevel)"
              />
              <CommonPropNumberInput
                v-model:value="characterStartPercentage"
                :title="t('main-quest-calc.character-start-level-percentage-title') + '\n0 – 100%'"
                :range="[0, 100]"
                unit="%"
                @focusout="syncInput($event, characterStartPercentage)"
              />
              <CommonPropNumberInput
                v-model:value="diaryRounds"
                :title="t('main-quest-calc.diary-rounds') + '\n≥ 1'"
                :range="[1, null]"
                @focusout="syncInput($event, diaryRounds)"
              />
            </div>
          </section>
          <section class="sim-paper p-3 sm:p-4">
            <h2 class="sim-title">
              {{ t('main-quest-calc.select-skipped-sub-section-title') }}<span class="sim-rule" />
            </h2>
            <div v-if="skippableSections.length" class="mt-2 divide-y divide-(--sim-line)">
              <SimulatorChoice
                v-for="section in skippableSections"
                :key="section.index"
                class="w-full"
                align-first-line
                :selected="skippedSubSectionIds.has(section.index)"
                @click="toggleSkippedSubSection(section.index)"
              >
                <span class="min-w-0 grow">
                  <span class="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span>{{ section.skippableSubSection }}</span>
                    <span
                      class="text-sm whitespace-nowrap"
                      :class="
                        skippedSubSectionIds.has(section.index)
                          ? 'text-(--sim-loss)'
                          : 'text-(--sim-muted)'
                      "
                    >
                      {{ skippedSubSectionIds.has(section.index) ? '−' : '+'
                      }}{{ numberWithCommas(section.skippableExp) }} EXP
                    </span>
                  </span>
                  <span class="block text-sm text-(--sim-muted)"
                    >{{ section.chapterId }}.{{ section.sectionId }} {{ section.name }}</span
                  >
                </span>
              </SimulatorChoice>
            </div>
            <p v-else class="mt-2 text-sm text-(--sim-muted)">
              {{ t('main-quest-calc.no-skippable-sub-setion') }}
            </p>
          </section>
          <MainQuestChaptersExpRate :chapter-exp="chapterExp" :exp-sum="expSum" />
          <section class="sim-paper p-3 sm:p-4">
            <h2 class="sim-title mb-2">
              {{ t('main-quest-calc.submit-items-title') }}<span class="sim-rule" />
            </h2>
            <div v-if="submitSections.length" class="divide-y divide-(--sim-line)">
              <div
                v-for="{ section, items } in submitSections"
                :key="section.index"
                class="space-y-1 py-2"
              >
                <h3 class="text-sm text-(--sim-muted)">
                  {{ section.chapterId }}.{{ section.sectionId }} {{ section.name }}
                </h3>
                <div v-for="item in items" :key="item.name" class="flex items-center gap-2">
                  <cy-icon icon="lucide:box" small class="text-(--sim-gold)" />
                  <span>{{ item.name }}</span>
                  <span class="text-primary-80 ml-auto whitespace-nowrap"
                    >×{{ item.quantity }}</span
                  >
                </div>
              </div>
            </div>
            <p v-else class="text-sm text-(--sim-muted)">
              {{ t('main-quest-calc.no-submit-items') }}
            </p>
          </section>
          <MainQuestCalcOverview
            :start="start"
            :end="end"
            :exp-sum="expSum"
            :character-start-level="characterStartLevel"
            :character-start-percentage="characterStartPercentage"
            :diary-rounds="diaryRounds"
            class="sticky bottom-0 z-10 mt-auto pb-[calc(8px+env(safe-area-inset-bottom))] @min-[848px]:top-0 @min-[848px]:bottom-auto @min-[848px]:order-first @min-[848px]:mt-0 @min-[848px]:pb-0"
          />
        </div>
      </div>
      <p v-else class="p-4 text-center text-(--sim-muted)">{{ t('main-quest-calc.no-quests') }}</p>
    </div>
  </AppLayoutMain>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.quest-page {
  background:
    linear-gradient(165deg, var(--app-blue-10), transparent 22rem),
    linear-gradient(205deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
}

.quest-page .app-layout-main--container {
  padding-bottom: 0;
}

.quest-page .sim-action > svg {
  color: inherit;
}

@media (width >= 880px) {
  #app-root .app-left-menu--wrapper.wrapper-pinned ~ .quest-page .app-layout-main--container {
    padding-left: max(
      var(--app-side-menu-minimize-width),
      var(--app-side-menu-width) - max(0px, (100% - var(--app-screen-max-width)) / 2)
    );
  }
}
</style>

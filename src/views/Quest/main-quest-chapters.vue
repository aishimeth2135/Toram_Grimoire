<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { MainQuestSection, MainQuestSectionIndex } from '@/lib/Quest/Quest'

import SimulatorMenu from '@/views/CharacterSimulator/common/simulator-menu.vue'

import MainQuestSectionItem from './main-quest-section-item.vue'

interface Props {
  sections: MainQuestSection[]
  start: MainQuestSection
  end: MainQuestSection
  skippedSubSectionIds: Set<MainQuestSectionIndex>
}
interface Emits {
  (evt: 'update:start', section: MainQuestSection): void
  (evt: 'update:end', section: MainQuestSection): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const chapters = [...Grimoire.Quest.mainQuestChapters.values()].reverse().map(chapter => ({
  id: chapter.chapterId,
  name: chapter.name,
  sections: props.sections.filter(section => section.chapterId === chapter.chapterId),
}))

const changingEnd = ref(false)

const list = useTemplateRef('list')
const groups = useTemplateRef('groups')

function jumpToChapter(id: number, hide: () => void) {
  hide()
  const group = groups.value?.find(el => el.dataset.chapter === String(id))
  if (list.value && group) {
    list.value.scrollTop = group.offsetTop
  }
}

function unavailable(section: MainQuestSection) {
  return changingEnd.value ? section.index < props.start.index : section.index > props.end.index
}

function selectSection(section: MainQuestSection) {
  if (unavailable(section)) {
    return
  }

  if (changingEnd.value) {
    emit('update:end', section)
  } else {
    emit('update:start', section)
  }
}
</script>

<template>
  <section class="sim-paper min-w-0 overflow-hidden">
    <div class="px-3 pb-3 sm:px-4">
      <div class="flex items-center gap-2 py-1">
        <h2 class="sim-title">
          {{ t('main-quest-calc.selected-section-range-title') }}<span class="sim-rule" />
        </h2>
        <SimulatorMenu :title="t('main-quest-calc.jump-to-chapter')">
          <template #trigger="{ shown }">
            <button type="button" class="sim-action text-sm" :class="{ active: shown }">
              <cy-icon icon="lucide:list-tree" />
              {{ t('main-quest-calc.jump-to-chapter') }}
              <cy-icon icon="lucide:chevron-down" small />
            </button>
          </template>
          <template #default="{ hide }">
            <button
              v-for="chapter in chapters"
              :key="chapter.id"
              type="button"
              class="sim-action w-full justify-start! text-left"
              @click="jumpToChapter(chapter.id, hide)"
            >
              <span class="w-6 shrink-0 text-(--sim-muted)">{{ chapter.id }}</span>
              {{ chapter.name }}
            </button>
          </template>
        </SimulatorMenu>
      </div>
      <div class="sim-tabs grid grid-cols-2 gap-1">
        <button
          type="button"
          class="sim-action flex-wrap gap-x-1!"
          :class="{ active: !changingEnd }"
          @click="changingEnd = false"
        >
          <cy-icon v-if="!changingEnd" icon="lucide:check" small />
          {{ t('main-quest-calc.start-section') }}
          <span class="whitespace-nowrap">{{ start.chapterId }}.{{ start.sectionId }}</span>
        </button>
        <button
          type="button"
          class="sim-action flex-wrap gap-x-1!"
          :class="{ active: changingEnd }"
          @click="changingEnd = true"
        >
          <cy-icon v-if="changingEnd" icon="lucide:check" small />
          {{ t('main-quest-calc.end-section') }}
          <span class="whitespace-nowrap">{{ end.chapterId }}.{{ end.sectionId }}</span>
        </button>
      </div>
    </div>
    <div
      ref="list"
      class="relative max-h-[min(22rem,45dvh)] overflow-y-auto border-t border-(--sim-line) @min-[848px]:max-h-[clamp(18rem,calc(100dvh-10rem),42rem)]"
    >
      <div v-for="chapter in chapters" :key="chapter.id" ref="groups" :data-chapter="chapter.id">
        <h3
          class="sticky top-0 z-1 flex items-baseline gap-2 bg-(--sim-haze) px-3 py-2 text-sm text-(--sim-muted) sm:px-4"
        >
          <span class="text-(--sim-gold)">{{ String(chapter.id).padStart(2, '0') }}</span>
          {{ chapter.name }}
        </h3>
        <div class="divide-y divide-(--sim-line)">
          <MainQuestSectionItem
            v-for="section in chapter.sections"
            :key="section.index"
            :section="section"
            :in-range="section.index >= start.index && section.index <= end.index"
            :is-start="section.index === start.index"
            :is-end="section.index === end.index"
            :skipped="skippedSubSectionIds.has(section.index)"
            :disabled="unavailable(section)"
            @click="selectSection(section)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

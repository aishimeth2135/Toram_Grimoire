<template>
  <Teleport to="#app-modals">
    <div
      v-if="visible"
      class="skill-theme fixed inset-0 z-100 flex items-start justify-center bg-black/40 px-2 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-[9dvh]"
      @click.self="emit('close')"
      @keydown.esc.stop="emit('close')"
    >
      <section
        class="sq-paper flex max-h-[82dvh] w-full max-w-2xl flex-col overflow-hidden shadow-xl"
      >
        <div class="flex items-center gap-2 p-2">
          <div
            class="focus-within:border-primary-50 flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-(--skill-line) bg-(--skill-paper) pl-3"
          >
            <cy-icon icon="lucide:search" class="text-(--skill-muted)" />
            <input
              ref="searchInput"
              v-model="searchText"
              type="search"
              class="h-11 min-w-0 flex-1 bg-transparent! outline-none placeholder:text-(--skill-muted) [&::-webkit-search-cancel-button]:appearance-none"
              :placeholder="t('skill-query.search-tips')"
              @keydown.enter="selectSkillFromInput"
              @keydown.up.prevent="moveSelection(-1)"
              @keydown.down.prevent="moveSelection(1)"
            />
            <button
              v-if="searchText"
              class="skill-action w-11"
              :title="t('global.clear')"
              @click="clear"
            >
              <cy-icon icon="lucide:x" />
            </button>
          </div>
          <button class="skill-action" @click="emit('close')">{{ t('global.close') }}</button>
        </div>
        <div
          v-if="searchResult.length"
          ref="results"
          class="overflow-auto overscroll-contain border-t border-(--skill-line) p-2"
        >
          <button
            v-for="(skill, idx) in searchResult"
            :key="skill.skillId"
            class="hover:bg-primary-5 flex w-full cursor-pointer items-center justify-between gap-2 border-b border-(--skill-line) p-3 text-left last:border-0"
            :class="{ 'bg-primary-10 text-primary-80': selectedSearchResultIdx === idx }"
            @click="selectResult(idx)"
          >
            <SkillTitle :skill="skill" />
            <cy-icon
              v-if="selectedSearchResultIdx === idx"
              icon="lucide:corner-down-left"
              class="text-primary-80"
            />
          </button>
        </div>
        <div v-else-if="searchText" class="p-4 text-sm text-(--skill-muted)">
          {{ t('skill-query.search-empty') }}
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import { Skill } from '@/lib/Skill/Skill'

import SkillTitle from '@/components/views/skill/branch/layouts/skill-title.vue'

interface Props {
  visible: boolean
}
interface Emits {
  (evt: 'submit', skill: Skill): void
  (evt: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const skillRoot = computed(() => Grimoire.Skill.skillRoot)

const { t } = useI18n()

const searchText = ref('')
const searchInput = useTemplateRef('searchInput')
const results = useTemplateRef('results')

const searchResult = computed<Skill[]>(() => {
  const text = searchText.value.trim().toLowerCase()
  if (!text) {
    return []
  }

  const result: Skill[] = []
  skillRoot.value.skillTreeCategorys.forEach(stc => {
    stc.skillTrees.forEach(st => {
      const matchedSkills = st.skills.filter(skill => skill.name.toLowerCase().includes(text))
      result.push(...matchedSkills)
    })
  })
  return result
})

const selectedSearchResultIdx = ref(0)

const moveSelection = (step: number) => {
  const last = searchResult.value.length - 1
  selectedSearchResultIdx.value = Math.max(0, Math.min(last, selectedSearchResultIdx.value + step))
}

watch(searchResult, () => {
  selectedSearchResultIdx.value = 0
  results.value?.scrollTo(0, 0)
})

watch(
  selectedSearchResultIdx,
  idx => {
    results.value?.children[idx]?.scrollIntoView({ block: 'nearest' })
  },
  { flush: 'post' }
)

const selectResult = (idx: number) => {
  const skill = searchResult.value[idx]
  if (skill) {
    selectedSearchResultIdx.value = idx
    emit('submit', skill)
  }
}

const selectSkillFromInput = (event: KeyboardEvent) => {
  if (event.isComposing) {
    return
  }

  selectResult(selectedSearchResultIdx.value)
}

const clear = () => {
  searchText.value = ''
  searchInput.value?.focus()
}

let scrollTop = 0

watch(
  () => props.visible,
  async visible => {
    if (!visible) {
      scrollTop = results.value?.scrollTop ?? 0
      return
    }

    await nextTick()
    searchInput.value?.focus()
    searchInput.value?.select()
    results.value?.scrollTo(0, scrollTop)
  }
)
</script>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { SKILL_ICON } from '@/shared/consts/route'
import { useCharacterSkillBuildStore } from '@/stores/views/character/skill-build'

import { SkillTypes } from '@/lib/Skill/Skill'

import CommonBuildPage from '../common/common-build-page.vue'
import CharacterSkillPreviewTab from './character-skill-preview-tab/character-skill-preview-tab.vue'
import CharacterSkillTab from './character-skill-tab/index.vue'

import { useSkillMenuState } from './setup'

defineOptions({
  name: 'CharacterSkill',
})

const { t } = useI18n()

const { currentTab } = useSkillMenuState()

const characterStore = useCharacterStore()

const skillStore = useCharacterSkillBuildStore()
const { skillBuilds, currentSkillBuild: selectedBuild } = storeToRefs(skillStore)

const currentSkillBuild = computed(() => characterStore.currentCharacterState.skillBuild)

const buildMatched = computed(() => selectedBuild.value === currentSkillBuild.value)

const currentDisplayedTab = computed(() => (buildMatched.value ? currentTab.value : 2))

const addSkillBuild = () => {
  const build = skillStore.createSkillBuild()
  if (build) {
    selectedBuild.value = build
  }
}

const removeSkillBuild = () => {
  if (!selectedBuild.value) {
    return
  }
  const idx = skillStore.removeSkillBuild(selectedBuild.value)
  selectedBuild.value = skillBuilds.value[idx]
}
</script>

<template>
  <CommonBuildPage
    v-if="selectedBuild"
    v-model:selected-build="selectedBuild"
    v-model:builds="skillBuilds"
    :icon="SKILL_ICON"
    :current-build="currentSkillBuild"
    @select-build="characterStore.setCharacterSkillBuild"
    @add-build="addSkillBuild"
    @copy-build="skillStore.appendSkillBuild(selectedBuild.clone(), { updateIndex: false })"
    @remove-build="removeSkillBuild"
  >
    <template #content>
      <div v-if="buildMatched" class="paper-tabs grid grid-cols-3">
        <button
          v-for="tab in [
            { id: 2, label: t('character-simulator.skill-build.skills-preview') },
            { id: 0, label: t('character-simulator.skill-build.active-skills') },
            { id: 1, label: t('character-simulator.skill-build.passive-skills') },
          ]"
          :key="tab.id"
          class="paper-action"
          :class="{ active: currentTab === tab.id }"
          @click="currentTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="min-w-0 py-3">
        <CharacterSkillTab
          v-if="currentDisplayedTab !== 2"
          :key="currentDisplayedTab"
          :type="currentDisplayedTab === 0 ? SkillTypes.Active : SkillTypes.Passive"
          @overview="currentTab = 2"
        />
        <CharacterSkillPreviewTab v-else :key="selectedBuild.id" :skill-build="selectedBuild" />
      </div>
    </template>
  </CommonBuildPage>
  <section v-else class="paper-surface flex flex-wrap items-center justify-between gap-2 p-4">
    <p class="text-muted">{{ t('character-simulator.skill-build.no-any-build-tips') }}</p>
    <button class="paper-action paper-action-primary" @click="addSkillBuild">
      <cy-icon icon="lucide:plus" />{{ t('global.create') }}
    </button>
  </section>
</template>

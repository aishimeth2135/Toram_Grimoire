<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterSkillBuildStore } from '@/stores/views/character/skill-build'

import { SkillTypes } from '@/lib/Skill/Skill'

import CommonBuildPage from '../common/common-build-page.vue'
import CharacterSkillPreviewTab from './character-skill-preview-tab/character-skill-preview-tab.vue'
import CharacterSkillTab from './character-skill-tab/index.vue'

defineOptions({
  name: 'CharacterSkill',
})

const { t } = useI18n()

const currentTab = ref(2)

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
    :current-build="currentSkillBuild"
    @select-build="characterStore.setCharacterSkillBuild"
    @add-build="addSkillBuild"
    @copy-build="skillStore.appendSkillBuild(selectedBuild.clone(), { updateIndex: false })"
    @remove-build="removeSkillBuild"
  >
    <template #content>
      <div v-if="buildMatched" class="grid grid-cols-3 text-sm">
        <button
          v-for="tab in [
            { id: 2, label: t('character-simulator.skill-build.skills-preview') },
            { id: 0, label: t('character-simulator.skill-build.active-skills') },
            { id: 1, label: t('character-simulator.skill-build.passive-skills') },
          ]"
          :key="tab.id"
          class="sim-action px-1!"
          :class="{ active: currentTab === tab.id }"
          @click="currentTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="min-w-0 py-3">
        <CharacterSkillTab
          v-if="currentDisplayedTab !== 2"
          :skill-build="selectedBuild"
          :type="currentDisplayedTab === 0 ? SkillTypes.Active : SkillTypes.Passive"
        />
        <CharacterSkillPreviewTab v-else :key="selectedBuild.id" :skill-build="selectedBuild" />
      </div>
      <div class="space-y-2">
        <div class="gap-icon flex items-start text-sm text-(--sim-muted)">
          <cy-icon icon="lucide:info" small class="icon-first-line text-red-40" />
          {{ t('character-simulator.skill-build.skill-branch-state-save-tips-1') }}
        </div>
        <div class="gap-icon flex items-start text-sm text-(--sim-muted)">
          <cy-icon icon="lucide:info" small class="icon-first-line text-red-40" />
          {{ t('character-simulator.skill-build.skill-branch-state-save-tips-2') }}
        </div>
      </div>
    </template>
  </CommonBuildPage>
  <cy-default-tips v-else>
    {{ t('character-simulator.skill-build.no-any-build-tips') }}
  </cy-default-tips>
</template>

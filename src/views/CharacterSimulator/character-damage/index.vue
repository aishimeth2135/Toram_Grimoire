<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import type { SkillTree } from '@/lib/Skill/Skill'

import CharacterDamageSettings from './character-damage-settings.vue'
import CharacterDamageSkillGroup from './character-damage-skill-group.vue'

defineOptions({ name: 'CharacterDamage' })

interface Emits {
  (evt: 'skills'): void
}

const emit = defineEmits<Emits>()

const characterStore = useCharacterStore()
const { t } = useI18n()

const tabIndex = ref(0)

const validResultStates = computed<SkillResultsState[]>(() => {
  const skillBuild = characterStore.currentCharacterState.skillBuild
  if (!skillBuild) {
    return []
  }
  return characterStore.damageSkillResultStates.filter(
    state => skillBuild.getSkillLevel(state.skill) > 0
  )
})

const validResultStateGroups = computed<{ skillTree: SkillTree; states: SkillResultsState[] }[]>(
  () => {
    const groups = new Map<SkillTree, SkillResultsState[]>()
    validResultStates.value.forEach(state => {
      const skillTree = state.skill.parent
      const states = groups.get(skillTree) ?? []
      states.push(state)
      groups.set(skillTree, states)
    })

    const enabled = (state: SkillResultsState) =>
      characterStore.currentCharacterState.skillBuild.isDamageCalculationSkillEnabled(state.skill)
    return Array.from(groups, ([skillTree, states]) => ({
      skillTree,
      states: states.sort((first, second) => Number(enabled(second)) - Number(enabled(first))),
    })).sort(
      (first, second) => Number(second.states.some(enabled)) - Number(first.states.some(enabled))
    )
  }
)

const limitReached = computed(
  () => characterStore.currentCharacterState.skillBuild?.damageCalculationSkillSelectionLimitReached
)
</script>

<template>
  <div
    class="flex h-[min(76dvh,calc(94dvh-6rem-env(safe-area-inset-bottom)))] min-w-0 flex-col min-[800px]:grid min-[800px]:grid-cols-[minmax(0,1fr)_340px] min-[800px]:grid-rows-1 min-[800px]:gap-4"
  >
    <div class="paper-tabs mb-3 grid shrink-0 grid-cols-2 min-[800px]:hidden">
      <button class="paper-action" :class="{ active: tabIndex === 0 }" @click="tabIndex = 0">
        {{ t('damage-calculation.result.title') }}
      </button>
      <button class="paper-action" :class="{ active: tabIndex === 1 }" @click="tabIndex = 1">
        {{ t('character-simulator.workbench.target') }}
      </button>
    </div>
    <div
      :class="{ 'max-[800px]:hidden': tabIndex !== 0 }"
      class="min-h-0 min-w-0 grow overflow-y-auto overscroll-contain min-[800px]:pr-2"
    >
      <template v-if="validResultStateGroups.length">
        <p
          v-if="limitReached"
          class="bg-paper text-loss sticky top-0 z-10 flex items-center gap-2 py-2 text-sm"
        >
          <cy-icon icon="lucide:info" />
          {{ t('character-simulator.character-damage.limit-reached') }}
        </p>
        <CharacterDamageSkillGroup
          v-for="group in validResultStateGroups"
          :key="group.skillTree.skillTreeId"
          :skill-tree="group.skillTree"
          :skill-results-states="group.states"
        />
      </template>
      <div v-else class="text-muted flex flex-col items-center gap-3 px-3 py-6 text-center">
        <cy-icon icon="lucide:swords" width="2rem" class="text-gold" />
        <p>{{ t('character-simulator.character-damage.no-any-skill-tips') }}</p>
        <button class="paper-action paper-action-primary" @click="emit('skills')">
          {{ t('character-simulator.character-damage.go-to-skills') }}
        </button>
      </div>
      <div class="border-line text-muted mt-3 space-y-2 border-t pt-3 text-sm">
        <p class="flex items-start gap-2">
          <cy-icon icon="lucide:info" small class="icon-first-line" />
          {{ t('character-simulator.character-damage.basic-tips.0') }}
        </p>
        <p class="text-loss flex items-start gap-2">
          <cy-icon icon="lucide:triangle-alert" small class="icon-first-line" />
          {{ t('character-simulator.character-damage.test-version-tips') }}
        </p>
      </div>
    </div>
    <CharacterDamageSettings
      :class="{ 'max-[800px]:hidden': tabIndex !== 1 }"
      class="min-[800px]:border-line min-h-0 min-w-0 grow overflow-y-auto overscroll-contain min-[800px]:border-l min-[800px]:pl-4"
    />
  </div>
</template>

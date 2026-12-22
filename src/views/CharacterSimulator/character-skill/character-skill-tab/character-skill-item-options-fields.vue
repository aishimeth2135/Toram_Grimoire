<script lang="ts" setup>
import { computed } from 'vue'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillFormulaExtraVarState, SkillResultsState } from '@/stores/views/character/setup'

import { SkillBranchNames } from '@/lib/Skill/Skill'

import PaperNumberField from '@/components/ui/form/paper-number-field.vue'
import CharacterSkillItemOptionsStack from './character-skill-item-options-stack.vue'

interface Props {
  skillResultsState: SkillResultsState
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()

const formulaExtraStates = computed<SkillFormulaExtraVarState[]>(() => {
  const states: SkillFormulaExtraVarState[] = []
  props.skillResultsState.results.forEach(result => {
    const formulaExtra = result.container.branchItem.suffixBranches.find(suffix =>
      suffix.isA(SkillBranchNames.FormulaExtra)
    )
    if (formulaExtra) {
      const branchState =
        characterStore.currentCharacterState.skillBuild?.getSkillFormulaExtraBranchState(
          formulaExtra
        )
      if (!branchState) {
        return
      }
      states.push(...branchState.formulaExtraIds.map(id => branchState.getFormulaExtraState(id)))
    }
  })
  return states
})
</script>

<template>
  <CharacterSkillItemOptionsStack
    v-for="container in skillResultsState.stackContainers"
    :key="container.branchItem.stackId!"
    :container="container"
  />
  <PaperNumberField
    v-for="state in formulaExtraStates"
    :key="`${state.effectBranchId}-${state.id}`"
    v-model:value="state.value"
    :title="state.text"
    :range="[state.min, state.max]"
  />
</template>

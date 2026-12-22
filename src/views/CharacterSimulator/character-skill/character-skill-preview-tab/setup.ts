import { ref } from 'vue'

import { defineViewState } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

export const SkillLevelMode = {
  Level: 0,
  StarGem: 1,
} as const
export type SkillLevelMode = (typeof SkillLevelMode)[keyof typeof SkillLevelMode]

export const useSkillTreeLevelOptions = defineViewState(ViewNames.CharacterSimulator, () => {
  const skillLevelIncreaseSign = ref(1)
  const skillLevelIncreaseStep = ref(5)
  const skillLevelIncreaseMode = ref<SkillLevelMode>(SkillLevelMode.Level)

  return {
    skillLevelIncreaseMode,
    skillLevelIncreaseSign,
    skillLevelIncreaseStep,
  }
})

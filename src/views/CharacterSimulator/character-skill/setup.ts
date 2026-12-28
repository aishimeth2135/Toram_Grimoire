import { reactive, toRefs } from 'vue'

import { defineViewState } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

export const skillTreeViews = ['list', 'full', 'zoom'] as const
export type SkillTreeView = (typeof skillTreeViews)[number]

export const SkillLevelMode = {
  Level: 0,
  StarGem: 1,
} as const
export type SkillLevelMode = (typeof SkillLevelMode)[keyof typeof SkillLevelMode]

interface SkillMenuOptions {
  currentTab: number
  view: SkillTreeView
  skillLevelIncreaseMode: SkillLevelMode
  skillLevelIncreaseSign: number
  skillLevelIncreaseStep: number
}

const defaults: SkillMenuOptions = {
  currentTab: 2,
  view: 'list',
  skillLevelIncreaseMode: SkillLevelMode.Level,
  skillLevelIncreaseSign: 1,
  skillLevelIncreaseStep: 5,
}

export const useSkillMenuState = defineViewState(ViewNames.CharacterSimulator, () => {
  const options = reactive({ ...defaults })

  return {
    ...toRefs(options),
    reset: () => Object.assign(options, defaults),
  }
})

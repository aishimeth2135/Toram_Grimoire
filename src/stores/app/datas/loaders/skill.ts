import { useCharacterSkillStore } from '@/stores/views/character/skill'

import { InitSkillIcons } from '@/shared/services/Images'

import SkillSystem from '@/lib/Skill'

import { DatasStoreBase } from '../DatasStoreBase'
import { prepareSkillDataset } from '../utils/DownloadSkillDataset'
import { LoadSkill, LoadSkillMain } from '../utils/LoadSkill'

export async function prepareSkill(): Promise<() => Promise<void>> {
  const build = await prepareSkillDataset(([skillData, skillMainData]) => {
    const skillSystem = SkillSystem.create()
    LoadSkill(skillSystem, skillData)
    LoadSkillMain(skillSystem, skillMainData)
    return skillSystem
  })

  return async () => {
    const skillSystem = await build()
    await InitSkillIcons()
    useCharacterSkillStore().initSkillRoot(skillSystem.skillRoot)
    DatasStoreBase.Skill = skillSystem
  }
}

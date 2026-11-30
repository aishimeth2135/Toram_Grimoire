import { DataPersistenceService } from '@/shared/services/DataPersistenceService'

import type { CharacterSaveData } from '@/lib/Character/Character'
import type { CharacterBuildLabelSaveData } from '@/lib/Character/Character'
import type { CharacterComparisonTableSaveData } from '@/lib/Character/CharacterComparisonTable'
import type { EquipmentSaveData } from '@/lib/Character/CharacterEquipment'
import type { ConsumableBuildSaveData } from '@/lib/Character/ConsumableBuild'
import type { FoodsBuildSaveData } from '@/lib/Character/FoodBuild'
import type { RegistletBuildSaveData } from '@/lib/Character/RegistletBuild'
import type { SkillBuildSaveData } from '@/lib/Character/SkillBuild'

export interface EquipmentSaveDataWithIndex extends EquipmentSaveData {
  idx: number
}

export interface CharacterStoreSaveSummary {
  characterIndex: number
}

interface CharacterStoreCharacterStateSaveData {
  id: number
  skillBuildId: number | null
  foodBuildId: number | null
  registletBuildId: number | null
  potionBuildId: number | null
}

export interface CharacterSimulatorSaveData {
  comparisonTables?: CharacterComparisonTableSaveData[]
  version: string
  characters: CharacterSaveData[]
  characterStates: CharacterStoreCharacterStateSaveData[]
  equipments: EquipmentSaveDataWithIndex[]
  skillBuilds: SkillBuildSaveData[]
  foodBuilds: FoodsBuildSaveData[]
  registletBuilds: RegistletBuildSaveData[]
  potionBuilds: ConsumableBuildSaveData[]
  buildLabels: CharacterBuildLabelSaveData[]
}

export interface CharacterSimulatorSaveDataRoot {
  summary: CharacterStoreSaveSummary
  datas: CharacterSimulatorSaveData
}

export const V2_AUTO_SAVE_STORAGE_KEY = 'app--character-simulator--data-v2--auto'

export const CharacterPersistenceService =
  new DataPersistenceService<CharacterSimulatorSaveDataRoot>({
    legacyKey: V2_AUTO_SAVE_STORAGE_KEY,
    compressedKey: 'app--character-simulator--lz-v1',
  })

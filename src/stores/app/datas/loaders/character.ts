import { useLocaleStore } from '@/stores/app/locale'

import { InitEquipmentIcons } from '@/shared/services/Images'

import CharacterSystem from '@/lib/Character'

import { DatasStoreBase } from '../DatasStoreBase'
import {
  downloadCharacterStatDataset,
  loadCharacterStatCatalog,
} from '../utils/DownloadCharacterStatDataset'
import { downloadStatDataset } from '../utils/DownloadSkillDataset'
import { LoadStats } from '../utils/LoadStats'

const initCharacterInstance = () => {
  if (DatasStoreBase.Character === null) {
    DatasStoreBase.Character = CharacterSystem.create()
  }
  return DatasStoreBase.Character
}

export async function prepareStats(): Promise<() => Promise<void>> {
  const characterSystem = initCharacterInstance()
  const statsData = await downloadStatDataset()
  return async () => {
    LoadStats(characterSystem, statsData)
    await InitEquipmentIcons()
  }
}

export async function prepareCharacterStats(): Promise<() => Promise<void>> {
  const characterSystem = initCharacterInstance()
  const { primaryLocale, fallbackLocale } = useLocaleStore()
  const catalog = await downloadCharacterStatDataset()
  return async () => {
    loadCharacterStatCatalog(characterSystem, catalog, primaryLocale, fallbackLocale)
  }
}

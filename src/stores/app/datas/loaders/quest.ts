import { DataPathIds } from '@/shared/services/DataPath'

import QuestSystem from '@/lib/Quest'

import { DatasStoreBase } from '../DatasStoreBase'
import { DownloadDatas } from '../utils/DownloadDatas'
import { downloadQuestDataset } from '../utils/DownloadQuestDataset'
import { LoadQuests } from '../utils/LoadQuests'

export async function prepareQuest(): Promise<() => Promise<void>> {
  if (DatasStoreBase.Quest !== null) {
    return async () => {}
  }

  const rows = await downloadQuestDataset().catch(async () => {
    const [legacy] = await DownloadDatas(DataPathIds.Quest)
    return legacy.baseData
  })
  return async () => {
    if (DatasStoreBase.Quest === null) {
      const questSystem = QuestSystem.create()
      LoadQuests(questSystem, rows)
      DatasStoreBase.Quest = questSystem
    }
  }
}

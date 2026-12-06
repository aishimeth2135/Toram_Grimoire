import QuestSystem from '@/lib/Quest'

import { DatasStoreBase } from '../DatasStoreBase'
import { downloadQuestDataset } from '../utils/DownloadQuestDataset'
import { LoadQuests } from '../utils/LoadQuests'

export async function prepareQuest(): Promise<() => Promise<void>> {
  if (DatasStoreBase.Quest !== null) {
    return async () => {}
  }

  const rows = await downloadQuestDataset()
  return async () => {
    if (DatasStoreBase.Quest === null) {
      const questSystem = QuestSystem.create()
      LoadQuests(questSystem, rows)
      DatasStoreBase.Quest = questSystem
    }
  }
}

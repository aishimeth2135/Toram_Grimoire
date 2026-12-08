import GlossarySystem from '@/lib/Glossary'

import { DatasStoreBase } from '../DatasStoreBase'
import { prepareGlossaryDataset } from '../utils/DownloadGlossaryDataset'
import { LoadGlossaryTag } from '../utils/LoadGlossary'

export async function prepareGlossary(): Promise<() => Promise<void>> {
  const build = await prepareGlossaryDataset(data => {
    const glossary = GlossarySystem.create()
    LoadGlossaryTag(glossary, data)
    return glossary
  })
  return async () => {
    DatasStoreBase.Glossary = await build()
  }
}

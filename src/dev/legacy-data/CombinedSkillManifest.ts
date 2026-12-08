import {
  parseStandaloneSkillManifest,
  parseStatManifest,
} from '@/stores/app/datas/utils/SkillDataset'

import { decodeDatasetManifest, manifestObject } from '@/shared/services/CdnDatasetCsv'

export { parseCdnCsv as parseSkillCsv } from '@/shared/services/CdnDatasetCsv'

export function parseSkillManifest(value: unknown) {
  const metadata = manifestObject(value)
  const { stats, ...files } = manifestObject(metadata.files)
  const skill = parseStandaloneSkillManifest({ ...metadata, files })
  const stat = parseStatManifest({
    ...metadata,
    schemaVersion: 1,
    csvSchemaVersion: 1,
    files: stats,
  })
  return { ...skill, files: { ...skill.files, stats: stat.files } }
}

export function decodeSkillManifest(bytes: ArrayBuffer) {
  return parseSkillManifest(decodeDatasetManifest(bytes))
}

import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, positiveInt } from '@/shared/services/CdnDatasetCsv'

// Public nine-column projection of Quests; columns after I are spreadsheet formulas.
const header = [
  '章',
  '名稱',
  '節',
  '名稱',
  '經驗值',
  '經驗值(不同)',
  '任務需求',
  '物品報酬',
  '備註1',
]

function parseManifest(value: unknown) {
  const { schemaVersion, csvSchemaVersion, format, revision, generatedAt, files } =
    manifestObject(value)
  if (
    schemaVersion !== 1 ||
    csvSchemaVersion !== 1 ||
    format !== 'csv' ||
    !positiveInt(revision) ||
    typeof generatedAt !== 'string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(generatedAt) ||
    !Number.isFinite(Date.parse(generatedAt))
  ) {
    throw new Error('Invalid Quests manifest')
  }
  const file = parseCsvFile(manifestObject(files).questsData, 'quests-data')
  if (file.recordCount === 0) {
    throw new Error('Empty Quests dataset')
  }
  return {
    schemaVersion,
    csvSchemaVersion,
    format,
    revision,
    generatedAt,
    files: { questsData: file },
  }
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_QUEST_DATA_ORIGIN,
  path: '/public/quests/',
  cacheName: 'toram-grimoire-quest-files',
  indexName: 'toram-grimoire-quest-datasets',
  parseManifest,
  files: manifest => [manifest.files.questsData],
  context: () => null,
  contextKey: () => '',
  async load(manifest, _context, readCsv) {
    const rows = await readCsv(manifest.files.questsData, header)
    // Reject empty/corrupted models before persisting them as an offline snapshot.
    if (
      !rows
        .slice(1)
        .some(([chapter, , section]) => /^[1-9]\d*$/.test(chapter) && /^[1-9]\d*$/.test(section))
    ) {
      throw new Error('No main quests in CDN dataset')
    }
    return rows
  },
})

export const downloadQuestDataset = async () => (await dataset.load()).data

import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, positiveInt } from '@/shared/services/CdnDatasetCsv'

import { consumablesBaseHeader, parseConsumablesRows } from './ConsumablesDatasetRows'

function parseManifest(value: unknown) {
  const { schemaVersion, csvSchemaVersion, revision, format, generatedAt, files } =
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
    throw new Error('Invalid consumables manifest')
  }
  const consumablesData = parseCsvFile(manifestObject(files).consumablesData, 'consumables-data')
  return {
    schemaVersion,
    csvSchemaVersion,
    revision,
    format,
    generatedAt,
    files: { consumablesData },
  }
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_CONSUMABLES_DATA_ORIGIN,
  path: '/public/consumables/',
  cacheName: 'toram-grimoire-consumables-files',
  indexName: 'toram-grimoire-consumables-datasets',
  parseManifest,
  files: ({ files }) => [files.consumablesData],
  context: () => null,
  contextKey: () => '',
  async load({ files }, _context, readCsv) {
    return parseConsumablesRows(await readCsv(files.consumablesData, consumablesBaseHeader))
  },
})

export const recoverConsumablesDataset = dataset.recover
export async function downloadConsumablesDataset() {
  return (await dataset.load()).data
}

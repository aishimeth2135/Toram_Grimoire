import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, parseDatasetMetadata } from '@/shared/services/CdnDatasetCsv'

import { consumablesBaseHeader, parseConsumablesRows } from './ConsumablesDatasetRows'

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(value, 1)
  const consumablesData = parseCsvFile(manifestObject(files).consumablesData, 'consumables-data')
  return {
    ...metadata,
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

export const prepareConsumablesDataset = dataset.prepareModel

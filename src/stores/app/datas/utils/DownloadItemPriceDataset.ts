import { createCdnDataset } from '@/shared/services/CdnDataset'
import {
  manifestObject,
  parseCsvFile,
  parseDatasetMetadata,
  positiveInt,
} from '@/shared/services/CdnDatasetCsv'
import { type AppLocale, datasetLocaleOrder, localizeDatasetValue } from '@/shared/services/Locale'

type PriceSource = 'manual' | 'raser@ocr' | 'raser@manual' | 'raser@twitter' | 'raser@makepass'

function isPriceSource(value: string): value is PriceSource {
  return value === 'manual' || /^raser@(ocr|manual|twitter|makepass)$/.test(value)
}

export interface ItemPrice {
  id: number
  price: number
  recordedAt: Date
  precision: 'day' | 'second'
  source: PriceSource
}
export interface ItemInfo {
  id: number
  name: string
  prices: ItemPrice[]
}

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(value, 1)
  const obj = manifestObject(files)
  return {
    ...metadata,
    files: { items: parseCsvFile(obj.items, 'items'), prices: parseCsvFile(obj.prices, 'prices') },
  }
}

function integer(value: string) {
  const number = Number(value)
  if (!positiveInt(number) || String(number) !== value) {
    throw Error('Invalid item price integer')
  }
  return number
}

export async function downloadItemPrices(primary: AppLocale, fallback: AppLocale) {
  const locales = datasetLocaleOrder(primary, fallback)
  // Each page visit or explicit retry selects one complete revision.
  const dataset = createCdnDataset({
    path: '/public/item-price/',
    cacheName: 'toram-grimoire-item-price-files',
    indexName: 'toram-grimoire-item-price-datasets',
    parseManifest,
    files: ({ files }) => [files.items, files.prices],
    context: () => null,
    contextKey: () => '',
    async load({ files }, _context, readCsv) {
      const [items, prices] = await Promise.all([
        readCsv(files.items, ['id', 'name', 'zhCN', 'ja', 'en']),
        readCsv(files.prices, ['id', 'itemId', 'price', 'recordedAt', 'precision', 'source']),
      ])
      const catalog = new Map<number, ItemInfo>()
      for (const [key, base, zhCN, ja, en] of items.slice(1)) {
        const id = integer(key)
        if (
          catalog.has(id) ||
          !base.trim() ||
          [base, zhCN, ja, en].some(text => text !== text.trim() || /[\r\n]/.test(text))
        ) {
          throw Error('Invalid price item')
        }
        const name = localizeDatasetValue(base, { 'zh-CN': zhCN, ja, en }, locales)
        catalog.set(id, { id, name, prices: [] })
      }
      if (catalog.size !== 26) {
        throw Error('Incomplete price catalog')
      }
      const seen = new Set<number>()
      for (const [key, itemId, amount, iso, precision, source] of prices.slice(1)) {
        const id = integer(key)
        const item = catalog.get(integer(itemId))
        const recordedAt = new Date(iso)
        if (
          !item ||
          seen.has(id) ||
          !isPriceSource(source) ||
          (precision !== 'day' && precision !== 'second') ||
          recordedAt.toISOString() !== iso ||
          !iso.endsWith('.000Z') ||
          (precision === 'day' && !iso.endsWith('T16:00:00.000Z'))
        ) {
          throw Error('Invalid price record')
        }
        seen.add(id)
        item.prices.push({ id, price: integer(amount), recordedAt, precision, source })
      }
      for (const item of catalog.values()) {
        item.prices.sort(
          (left, right) =>
            right.recordedAt.getTime() - left.recordedAt.getTime() || right.id - left.id
        )
      }
      return [...catalog.values()].sort((left, right) => left.id - right.id)
    },
  })
  const { data, stale, manifest } = await dataset.load()
  return { items: data, stale, revision: manifest.revision }
}

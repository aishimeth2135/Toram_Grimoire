import { createCdnDataset } from '@/shared/services/CdnDataset'
import {
  manifestObject,
  parseCsvFile,
  parseDatasetMetadata,
  positiveInt,
} from '@/shared/services/CdnDatasetCsv'
import { type AppLocale, datasetLocaleOrder, localizeDatasetValue } from '@/shared/services/Locale'

type PriceSource = 'manual' | 'external'

function utc(value: string) {
  const date = new Date(value)
  if (date.toISOString() !== value || !value.endsWith('.000Z')) {
    throw Error('Invalid price timestamp')
  }
  return date
}

export interface ItemPrice {
  id: number
  price: number
  recordedAt: Date
  updatedAt?: Date
  precision: 'day' | 'second'
  source: PriceSource
}

export interface ItemInfo {
  id: number
  name: string
  prices: ItemPrice[]
  history: ItemPrice[]
}

function byObservation(left: ItemPrice, right: ItemPrice) {
  return right.recordedAt.getTime() - left.recordedAt.getTime() || right.id - left.id
}

function byUpdate(left: ItemPrice, right: ItemPrice) {
  return (
    (right.updatedAt ?? right.recordedAt).getTime() -
      (left.updatedAt ?? left.recordedAt).getTime() || right.id - left.id
  )
}

// Newest observation anchors the point. The latest edit may belong to a different row.
function mergePrices(rows: ItemPrice[]) {
  const groups = new Map<string, ItemPrice>()
  for (const row of rows.sort(byObservation)) {
    const day = Math.floor((row.recordedAt.getTime() + 8 * 3600000) / 86400000)
    const key = day + '/' + row.price
    const point = groups.get(key)
    if (!point) {
      groups.set(key, row)
    } else if (byUpdate(row, point) < 0) {
      groups.set(key, {
        ...row,
        updatedAt: row.updatedAt ?? row.recordedAt,
        recordedAt: point.recordedAt,
        precision: point.precision,
      })
    }
  }

  return [...groups.values()]
}

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(
    value,
    manifestObject(value).schemaVersion === 2 ? 2 : 1
  )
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
    async load({ files, schemaVersion }, _context, readCsv) {
      const [items, prices] = await Promise.all([
        readCsv(files.items, ['id', 'name', 'zhCN', 'ja', 'en']),
        readCsv(files.prices, [
          'id',
          'itemId',
          'price',
          'recordedAt',
          'precision',
          'source',
          ...(schemaVersion === 2 ? ['updatedAt'] : []),
        ]),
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
        catalog.set(id, { id, name, prices: [], history: [] })
      }
      if (catalog.size !== 26) {
        throw Error('Incomplete price catalog')
      }
      const seen = new Set<number>()
      for (const [key, itemId, amount, iso, precision, rawSource, update] of prices.slice(1)) {
        const id = integer(key)
        const item = catalog.get(integer(itemId))
        const recordedAt = utc(iso)
        const source =
          schemaVersion === 1 && /^raser@(ocr|orc|manual|twitter|makepass)$/.test(rawSource)
            ? 'external'
            : rawSource
        const updatedAt = update ? utc(update) : undefined
        if (
          !item ||
          seen.has(id) ||
          (source !== 'manual' && source !== 'external') ||
          (schemaVersion === 1 && rawSource === 'external') ||
          (schemaVersion === 2 &&
            ((source === 'external') !== !!updatedAt ||
              (source === 'external' && precision !== 'second'))) ||
          (precision !== 'day' && precision !== 'second') ||
          (precision === 'day' && !iso.endsWith('T16:00:00.000Z'))
        ) {
          throw Error('Invalid price record')
        }
        seen.add(id)
        item.prices.push({ id, price: integer(amount), recordedAt, updatedAt, precision, source })
      }

      for (const item of catalog.values()) {
        item.prices = mergePrices(item.prices)
        item.history = [...item.prices].sort(byUpdate)
      }
      return [...catalog.values()].sort((left, right) => left.id - right.id)
    },
  })
  const { data, stale, manifest } = await dataset.load()
  return { items: data, stale, revision: manifest.revision }
}

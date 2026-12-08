import { useLocaleStore } from '@/stores/app/locale'

import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, parseDatasetMetadata } from '@/shared/services/CdnDatasetCsv'
import { datasetLocaleOrder } from '@/shared/services/Locale'

import type { LocaleCsvDatas } from './CsvData'

const header = [
  '名稱',
  '外框',
  '文字',
  '名稱（英文）',
  '文字',
  '名稱(日文)',
  '文字',
  '名稱（簡體中文）',
  '文字',
] as const

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(value, 1)
  return {
    ...metadata,
    files: {
      glossaryTagData: parseCsvFile(manifestObject(files).glossaryTagData, 'glossary-tag-data'),
    },
  }
}

function validateRows(rows: string[][]) {
  const names = new Set<string>()
  let hasSection = false
  for (const [name, kind, , english, , japanese, , simplified] of rows.slice(1)) {
    if (name) {
      if (kind !== 'category' || names.has(name)) {
        throw new Error('Invalid glossary category')
      }
      names.add(name)
      hasSection = false
    } else {
      if (english || japanese || simplified || !names.size) {
        throw new Error('Invalid glossary name')
      }
      if (kind === 'caption' || kind === 'list') {
        hasSection = true
      } else if (kind || !hasSection) {
        throw new Error('Invalid glossary section')
      }
    }
  }
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_GLOSSARY_DATA_ORIGIN,
  path: '/public/glossary/',
  cacheName: 'toram-grimoire-glossary-files',
  indexName: 'toram-grimoire-glossary-datasets',
  parseManifest,
  files: manifest => [manifest.files.glossaryTagData],
  context: () => null,
  contextKey: () => '',
  async load(manifest, _context, readCsv) {
    const rows = await readCsv(manifest.files.glossaryTagData, header)
    validateRows(rows)
    return rows
  },
})

const localeColumns = { 'en': 3, 'ja': 5, 'zh-CN': 7 } as const

export function prepareGlossaryDataset<Model>(build: (data: LocaleCsvDatas) => Model) {
  const { primaryLocale, fallbackLocale } = useLocaleStore()
  const [primary, fallback] = datasetLocaleOrder(primaryLocale, fallbackLocale)

  return dataset.prepareModel(data => {
    const translation = (locale: keyof typeof localeColumns | undefined) => {
      if (!locale) {
        return null
      }
      const column = localeColumns[locale]
      return data.map(row => row.slice(column, column + 2))
    }

    return build({
      baseData: data.map(row => row.slice(0, 3)),
      primaryLocaleData: translation(primary),
      fallbackLocaleData: translation(fallback),
    })
  })
}

import { useLocaleStore } from '@/stores/app/locale'

import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, parseDatasetMetadata } from '@/shared/services/CdnDatasetCsv'

import {
  crystalBaseHeader,
  crystalLocaleHeader,
  crystalLocales,
  localizeCrystalRows,
  parseCrystalRows,
} from './CrystalDatasetRows'

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(value, 1)
  const descriptors = manifestObject(files)
  const crystalData = parseCsvFile(descriptors.crystalData, 'crystal-data')
  const translations = manifestObject(descriptors.locales)
  const localized = {
    'en': parseCsvFile(translations.en, 'crystal-locale-en'),
    'ja': parseCsvFile(translations.ja, 'crystal-locale-ja'),
    'zh-CN': parseCsvFile(translations['zh-CN'], 'crystal-locale-zh-CN'),
  }
  if (crystalLocales.some(locale => localized[locale].recordCount !== crystalData.recordCount)) {
    throw new Error('Mismatched crystal CSV row counts')
  }
  return {
    ...metadata,
    files: { crystalData, locales: localized },
  }
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_CRYSTAL_DATA_ORIGIN,
  path: '/public/crystal/',
  cacheName: 'toram-grimoire-crystal-files',
  indexName: 'toram-grimoire-crystal-datasets',
  parseManifest,
  files: ({ files }) => [files.crystalData, ...crystalLocales.map(locale => files.locales[locale])],
  context: () => null,
  contextKey: () => '',
  async load({ files }, _context, readCsv) {
    const [base, en, ja, zhCn] = await Promise.all([
      readCsv(files.crystalData, crystalBaseHeader),
      readCsv(files.locales.en, crystalLocaleHeader),
      readCsv(files.locales.ja, crystalLocaleHeader),
      readCsv(files.locales['zh-CN'], crystalLocaleHeader),
    ])
    return parseCrystalRows(base, { en, ja, 'zh-CN': zhCn })
  },
})

type LocalizedCrystals = ReturnType<typeof localizeCrystalRows>

export function prepareCrystalDataset<Model>(build: (data: LocalizedCrystals) => Model) {
  const { primaryLocale, fallbackLocale } = useLocaleStore()
  return dataset.prepareModel(data =>
    build(localizeCrystalRows(data, primaryLocale, fallbackLocale))
  )
}

import { useLocaleStore } from '@/stores/app/locale'

import { AppStorageService } from '@/shared/services/AppStorageService'
import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, positiveInt } from '@/shared/services/CdnDatasetCsv'

import {
  crystalBaseHeader,
  crystalLocaleHeader,
  crystalLocales,
  localizeCrystalRows,
  parseCrystalRows,
} from './CrystalDatasetRows'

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
    throw new Error('Invalid crystal manifest')
  }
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
    schemaVersion,
    csvSchemaVersion,
    revision,
    format,
    generatedAt,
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

export const recoverCrystalDataset = dataset.recover

export async function downloadCrystalDataset() {
  const { primaryLocaleIndex, fallbackLocaleIndex } = useLocaleStore()
  const { data } = await dataset.load()
  return localizeCrystalRows(
    data,
    AppStorageService.LOCALE_LIST[primaryLocaleIndex],
    AppStorageService.LOCALE_LIST[fallbackLocaleIndex]
  )
}

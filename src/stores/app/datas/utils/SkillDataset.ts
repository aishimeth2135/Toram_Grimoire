import {
  type CdnCsvFile,
  type ReadCdnCsv,
  manifestObject,
  parseCsvFile,
  parseDatasetMetadata,
  positiveInt,
} from '@/shared/services/CdnDatasetCsv'
import { datasetLocaleOrder } from '@/shared/services/Locale'

import type { LocaleCsvDatas } from './CsvData'
import { validateSkillLayout } from './SkillDatasetLayout'

export const skillFileKinds = ['skillData', 'skillMainData'] as const
const skillLocales = ['en', 'ja', 'zh-CN'] as const
const stems = { skillData: 'skill-data', skillMainData: 'skill-main-data' }
const baseHeaders = {
  skillData: [
    'v3',
    '技能名稱',
    '預設',
    '主手裝備',
    '副手裝備',
    '身體裝備',
    '分支ID',
    '分支名稱',
    '屬性名稱',
    '屬性值',
    '屬性追加',
  ],
  skillMainData: ['分類', '編號', '前置技能', '技能樹順序'],
}
const statsHeader = ['', '遊戲內名稱', '公式', '倍率', '顯示順序', '自訂能力隱藏']
const statsLocaleHeader = [
  '',
  '遊戲內名稱（英文）',
  '公式',
  '遊戲內名稱（日文）',
  '公式',
  '遊戲內名稱（簡中）',
  '公式',
]

type Locale = (typeof skillLocales)[number]
type Kind = (typeof skillFileKinds)[number]
type FilePair = Record<Kind, CdnCsvFile>
type StatFiles = { statsData: CdnCsvFile; statsLocaleData: CdnCsvFile }
export type SkillManifest = {
  publicIds?: Record<string, number>
  schemaVersion: 2
  csvSchemaVersion: 2
  format: 'csv'
  revision: number
  generatedAt: string
  files: FilePair & { locales: Record<Locale, FilePair> }
}

type StatManifest = {
  schemaVersion: 1
  csvSchemaVersion: 1
  format: 'csv'
  revision: number
  generatedAt: string
  files: StatFiles
}

export function skillManifestFiles({ files }: SkillManifest) {
  return [files, ...Object.values(files.locales)].flatMap(pair =>
    skillFileKinds.map(kind => pair[kind])
  )
}

function parsePair(value: unknown, suffix = ''): FilePair {
  const { skillData, skillMainData } = manifestObject(value)
  return {
    skillData: parseCsvFile(skillData, stems.skillData + suffix),
    skillMainData: parseCsvFile(skillMainData, stems.skillMainData + suffix),
  }
}

function parseSkillFiles(value: unknown): SkillManifest {
  const { files, ...metadata } = parseDatasetMetadata(value, 2)
  const base = parsePair(files)
  const { locales: rawLocales } = manifestObject(files)
  const translations = manifestObject(rawLocales)
  const localizedPair = (locale: Locale) => {
    const pair = parsePair(translations[locale], '-' + locale.toLowerCase())
    if (skillFileKinds.some(kind => pair[kind].recordCount !== base[kind].recordCount)) {
      throw new Error('Skill translation record count differs from its base')
    }
    return pair
  }
  const locales = {
    'en': localizedPair('en'),
    'ja': localizedPair('ja'),
    'zh-CN': localizedPair('zh-CN'),
  }
  const raw = manifestObject(value).publicIds
  const publicIds: Record<string, number> = {}
  const assigned = new Set<number>()
  if (raw !== undefined) {
    for (const [code, id] of Object.entries(manifestObject(raw))) {
      if (!/^\d+(?:-\d+){0,2}$/.test(code) || !positiveInt(id) || assigned.has(id)) {
        throw new Error('Invalid skill public ID')
      }
      assigned.add(id)
      publicIds[code] = id
    }
  }
  return {
    ...metadata,
    schemaVersion: 2,
    csvSchemaVersion: 2,
    files: { ...base, locales },
    ...(raw === undefined ? {} : { publicIds }),
  }
}

function parseStatFiles(value: unknown): StatFiles {
  const stats = manifestObject(value)
  const statsData = parseCsvFile(stats.statsData, 'stats-data')
  const statsLocaleData = parseCsvFile(stats.statsLocaleData, 'stats-locale-data')
  if (!statsData.recordCount || statsData.recordCount !== statsLocaleData.recordCount) {
    throw new Error('Stat translation record count differs from its base')
  }
  return { statsData, statsLocaleData }
}

export function parseStandaloneSkillManifest(value: unknown): SkillManifest {
  if (Object.hasOwn(manifestObject(manifestObject(value).files), 'stats')) {
    throw new Error('Invalid standalone skill manifest')
  }
  return parseSkillFiles(value)
}

export function parseStatManifest(value: unknown): StatManifest {
  const { files, ...metadata } = parseDatasetMetadata(value, 1)
  return { ...metadata, schemaVersion: 1, csvSchemaVersion: 1, files: parseStatFiles(files) }
}

function getLocale(value: string) {
  return skillLocales.find(locale => locale === value)
}

export function getSkillDatasetLocales(primaryLocale: string, fallbackLocale: string) {
  const [primary, fallback] = datasetLocaleOrder(
    getLocale(primaryLocale) ?? 'zh-TW',
    getLocale(fallbackLocale) ?? 'zh-TW'
  )
  return { primary, fallback }
}

type SelectedLocales = ReturnType<typeof getSkillDatasetLocales>

export async function readStatDataset(
  files: StatFiles,
  { primary, fallback }: SelectedLocales,
  readCsv: ReadCdnCsv
): Promise<LocaleCsvDatas> {
  const [baseData, rows] = await Promise.all([
    readCsv(files.statsData, statsHeader),
    readCsv(files.statsLocaleData, statsLocaleHeader),
  ])
  const ids = new Set<string>()
  for (const [index, [id, caption, , multiplier, order, hidden]] of baseData.slice(1).entries()) {
    if (
      !/^[a-z][a-z0-9_]{0,79}$/i.test(id) ||
      ids.has(id) ||
      rows[index + 1]?.[0] !== id ||
      !caption.trim() ||
      !['1', '無'].includes(multiplier) ||
      !/^-?\d+$/.test(order) ||
      !Number.isSafeInteger(Number(order)) ||
      !['', '1', 'dev'].includes(hidden)
    ) {
      throw new Error('Invalid Stat CSV row')
    }
    ids.add(id)
  }
  const translations = (locale: Locale | undefined) => {
    if (!locale) {
      return null
    }
    const start = 1 + skillLocales.indexOf(locale) * 2
    return rows.map(row => row.slice(start, start + 2))
  }
  return {
    baseData,
    primaryLocaleData: translations(primary),
    fallbackLocaleData: translations(fallback),
  }
}

export async function readSkillDataset(
  manifest: SkillManifest,
  { primary, fallback }: SelectedLocales,
  readCsv: ReadCdnCsv
): Promise<readonly [LocaleCsvDatas, LocaleCsvDatas, Record<string, number>?]> {
  const read = async (kind: Kind): Promise<LocaleCsvDatas> => {
    const translation = (locale: Locale | undefined) =>
      locale ? readCsv(manifest.files.locales[locale][kind], ['譯文']) : null
    const [base, primaryRows, fallbackRows] = await Promise.all([
      readCsv(manifest.files[kind], baseHeaders[kind]),
      translation(primary),
      translation(fallback),
    ])
    return {
      baseData: base.map(row => {
        return kind === 'skillMainData' ? [...row, ''] : row
      }),
      primaryLocaleData: primaryRows,
      fallbackLocaleData: fallbackRows,
    }
  }

  const [skill, layout] = await Promise.all([read('skillData'), read('skillMainData')])
  validateSkillLayout(skill.baseData, layout.baseData)
  return manifest.publicIds ? [skill, layout, manifest.publicIds] : [skill, layout]
}

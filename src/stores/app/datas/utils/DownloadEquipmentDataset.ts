import { useLocaleStore } from '@/stores/app/locale'

import { createCdnDataset } from '@/shared/services/CdnDataset'
import { manifestObject, parseCsvFile, parseDatasetMetadata } from '@/shared/services/CdnDatasetCsv'
import { type AppLocale, datasetLocaleOrder } from '@/shared/services/Locale'

import type { LocaleCsvDatas } from './CsvData'

const baseHeader = [
  '',
  '裝備部位',
  '基礎ATK/DEF',
  '基礎穩定度',
  '屬性分類',
  '屬性名稱',
  '屬性值1',
  '屬性值2',
  '說明',
  'id',
] as const
const localeHeader = ['equipment_name', 'attr_value1'] as const
const locales = ['en', 'ja', 'zh-CN'] as const
type Locale = (typeof locales)[number]
const invalid = () => new Error('Invalid equipment dataset')
const unsigned = (value: string) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
const statValue = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?[%~]?$/i
const supportedFields: Record<string, readonly string[]> = {
  recipe: ['item_level', 'item_difficulty', 'cost', 'potential', 'materials'],
  obtain: ['type', 'name', 'map', 'dye', 'npc'],
  meta: ['caption'],
}

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(
    value,
    manifestObject(value).schemaVersion === 2 ? 2 : 1
  )
  const descriptors = manifestObject(files)
  const equipmentData = parseCsvFile(descriptors.equipmentData, 'equipment-data')
  const translations = manifestObject(descriptors.locales)
  const localized = {
    'en': parseCsvFile(translations.en, 'equipment-locale-en'),
    'ja': parseCsvFile(translations.ja, 'equipment-locale-ja'),
    'zh-CN': parseCsvFile(translations['zh-CN'], 'equipment-locale-zh-CN'),
  }
  if (locales.some(locale => localized[locale].recordCount !== equipmentData.recordCount)) {
    throw invalid()
  }
  return {
    ...metadata,
    files: { equipmentData, locales: localized },
  }
}

function materials(value: string, translated = false) {
  return value.split(',').map(part => {
    const [name, quantity, ...rest] = part.split('#')
    if (rest.length || !unsigned(quantity ?? '') || (!translated && !name)) {
      throw invalid()
    }
    return { name, quantity }
  })
}

export function parseEquipmentRows(base: string[][], translations: Record<Locale, string[][]>) {
  let hasItem = false
  const ids = new Set<string>()
  let group = ''
  let groups = new Set<string>()
  let keys = new Set<string>()
  if (locales.some(locale => translations[locale].length !== base.length)) {
    throw invalid()
  }

  return base.slice(1).map((row, index) => {
    const [name, category, amount, stability, groupStart, key, value, extra, caption] = row
    const start = Boolean(name && category)
    if (base[0].length === baseHeader.length) {
      const id = row[9]
      if (start) {
        if (!/^[1-9]\d*$/.test(id) || !unsigned(id) || ids.has(id)) {
          throw invalid()
        }
        ids.add(id)
      } else if (id) {
        throw invalid()
      }
    }
    if (start) {
      if (
        !name.trim() ||
        !category.trim() ||
        !unsigned(amount) ||
        !unsigned(stability) ||
        Number(stability) > 100
      ) {
        throw invalid()
      }
      hasItem = true
      group = ''
      groups = new Set()
    } else if (!hasItem || name || category || amount || stability) {
      throw invalid()
    }
    if (caption) {
      throw invalid()
    }
    if (groupStart) {
      const next = groupStart === 'extra' ? 'meta' : groupStart
      if (next !== 'stats' && !Object.hasOwn(supportedFields, next)) {
        throw invalid()
      }
      if (next !== 'obtain' && groups.has(next)) {
        throw invalid()
      }
      groups.add(next)
      group = next
      keys = new Set()
    }
    if (!key) {
      if (!start || groupStart || value || extra) {
        throw invalid()
      }
    } else if (group === 'stats') {
      const numeric = value.replace(/[%~]$/, '')
      if (!/^[^\s%~]+$/.test(key) || !statValue.test(value) || !Number.isFinite(Number(numeric))) {
        throw invalid()
      }
    } else {
      if (extra || !supportedFields[group]?.includes(key) || keys.has(key)) {
        throw invalid()
      }
      keys.add(key)
      if (group === 'recipe' && key !== 'materials' && !unsigned(value)) {
        throw invalid()
      }
      if (group === 'meta' && !value.trim()) {
        throw invalid()
      }
    }
    const isMaterials = group === 'recipe' && key === 'materials'
    const baseMaterials = isMaterials ? materials(value) : null
    const canTranslateValue =
      isMaterials ||
      (group === 'obtain' && (key === 'name' || key === 'map')) ||
      (group === 'meta' && key === 'caption')
    const translated = {} as Record<
      Locale,
      { name: string; value: string; materials: ReturnType<typeof materials> | null }
    >
    for (const locale of locales) {
      const [nameText, valueText] = translations[locale][index + 1]
      if ((nameText && !start) || (valueText && !canTranslateValue)) {
        throw invalid()
      }
      const recipe = baseMaterials && valueText ? materials(valueText, true) : null
      if (
        recipe &&
        baseMaterials &&
        (recipe.length !== baseMaterials.length ||
          recipe.some((part, idx) => part.quantity !== baseMaterials[idx].quantity))
      ) {
        throw invalid()
      }
      translated[locale] = { name: nameText, value: valueText, materials: recipe }
    }
    return { row, translated, baseMaterials }
  })
}

type Rows = ReturnType<typeof parseEquipmentRows>
export function localizeEquipmentRows(rows: Rows, primary: AppLocale, fallback: AppLocale) {
  const selected = datasetLocaleOrder(primary, fallback)
  return [
    rows[0]?.row.length === 9 ? baseHeader.slice(0, -1) : Array.from(baseHeader),
    ...rows.map(({ row, translated, baseMaterials }) => {
      const output = [...row]
      const find = (pick: (item: (typeof translated)[Locale]) => string | undefined) =>
        selected.map(locale => pick(translated[locale])).find(value => value?.trim())
      output[0] = find(item => item.name) ?? row[0]
      output[6] = baseMaterials
        ? baseMaterials
            .map(
              ({ name, quantity }, index) =>
                (find(item => item.materials?.[index]?.name) ?? name) + '#' + quantity
            )
            .join(',')
        : (find(item => item.value) ?? row[6])
      return output
    }),
  ]
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_EQUIPMENT_DATA_ORIGIN,
  path: '/public/equipment/',
  cacheName: 'toram-grimoire-equipment-files',
  indexName: 'toram-grimoire-equipment-datasets',
  parseManifest,
  files: ({ files }) => [files.equipmentData, ...locales.map(locale => files.locales[locale])],
  context: () => null,
  contextKey: () => '',
  async load({ files, schemaVersion }, _context, readCsv) {
    const [base, en, ja, zhCn] = await Promise.all([
      readCsv(files.equipmentData, schemaVersion === 2 ? baseHeader : baseHeader.slice(0, -1)),
      readCsv(files.locales.en, localeHeader),
      readCsv(files.locales.ja, localeHeader),
      readCsv(files.locales['zh-CN'], localeHeader),
    ])
    return parseEquipmentRows(base, { en, ja, 'zh-CN': zhCn })
  },
})

export function prepareEquipmentDataset<Model>(build: (data: LocaleCsvDatas) => Model) {
  const { primaryLocale, fallbackLocale } = useLocaleStore()
  return dataset.prepareModel(data =>
    build({
      baseData: localizeEquipmentRows(data, primaryLocale, fallbackLocale),
      primaryLocaleData: null,
      fallbackLocaleData: null,
    })
  )
}

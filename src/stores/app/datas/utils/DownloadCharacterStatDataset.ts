import { createCdnDataset } from '@/shared/services/CdnDataset'
import {
  manifestObject,
  parseCsvFile,
  parseDatasetMetadata,
  positiveInt,
} from '@/shared/services/CdnDatasetCsv'
import { datasetLocaleOrder, localizeDatasetValue } from '@/shared/services/Locale'

import type CharacterSystem from '@/lib/Character'

import { validCharacterStatExpression } from './characterStatExpression'

const locales = ['en', 'ja', 'zh-CN'] as const
type Locale = (typeof locales)[number]
type Language = Locale | 'zh-TW'
type Translations<T> = Partial<Record<Locale, T>>
const modes = new Map([
  ['add', ''],
  ['multiply', '#mul'],
  ['replace', '#base'],
  ['constant', '#cvalue'],
  ['multiplier', '#mvalue'],
  ['total', '#tvalue'],
])

function invalid(): never {
  throw new Error('Invalid character stats dataset')
}

function parseManifest(value: unknown) {
  const { files, ...metadata } = parseDatasetMetadata(
    value,
    manifestObject(value).schemaVersion === 2 ? 2 : 1
  )
  const file = parseCsvFile(manifestObject(files).characterStatsData, 'character-stats-data')
  return {
    ...metadata,
    files: { characterStatsData: file },
  }
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : invalid()
}

function bound(value: unknown) {
  return value === null || (typeof value === 'number' && Number.isFinite(value)) ? value : invalid()
}

function expression(value: unknown) {
  const formula = text(value)
  return formula.length <= 8000 && validCharacterStatExpression(formula) ? formula : invalid()
}

function localized<T>(value: unknown, parse: (input: unknown) => T): Translations<T> {
  const input = manifestObject(value)
  const translations: Translations<T> = {}
  for (const locale of locales) {
    if (input[locale] !== undefined) {
      translations[locale] = parse(input[locale])
    }
  }
  return translations
}

function texts(value: unknown) {
  const { name, caption } = manifestObject(value)
  return { name: text(name), caption: text(caption) }
}

function parseConditions(value: unknown) {
  if (!Array.isArray(value)) {
    invalid()
  }
  return value.map(row => {
    const { condition, mode, formula, title, translations } = manifestObject(row)
    const options = modes.get(text(mode))
    if (options === undefined) {
      invalid()
    }
    return {
      condition: condition === null ? '#' : expression(condition),
      options,
      formula: expression(formula),
      title: title === null ? null : text(title),
      translations: localized(translations, text),
    }
  })
}

function parseItem(id: string, row: Record<string, unknown>) {
  const {
    name,
    caption,
    displayFormat,
    link,
    formula,
    min,
    max,
    hiddenOption,
    conditions,
    translations,
  } = row
  if (hiddenOption !== -1 && hiddenOption !== 0 && hiddenOption !== 1 && hiddenOption !== 2) {
    invalid()
  }
  return {
    id,
    publicId: positiveInt(row.id) ? row.id : undefined,
    ...texts({ name, caption }),
    displayFormat: text(displayFormat),
    link: text(link),
    formula: expression(formula),
    min: bound(min),
    max: bound(max),
    hiddenOption,
    conditions: parseConditions(conditions),
    translations: localized(translations, texts),
  }
}

export function parseCharacterStatRows(rows: string[][], version: 1 | 2 = 2) {
  const categories = new Map<
    string,
    {
      id: string
      name: string
      translations: Translations<string>
      items: ReturnType<typeof parseItem>[]
    }
  >()
  const statIds = new Set<string>()
  const publicIds = new Set<number>()
  for (const [kind, payload] of rows.slice(1)) {
    const row = manifestObject(JSON.parse(payload))
    if (version === 2 && (!positiveInt(row.id) || 'uid' in row)) {
      invalid()
    }
    if (kind === 'category') {
      const id = version === 2 ? String(row.id) : text(row.id)
      if (!id || categories.has(id) || !text(row.name).trim()) {
        invalid()
      }
      categories.set(id, {
        id,
        name: text(row.name),
        translations: row.translations === undefined ? {} : localized(row.translations, text),
        items: [],
      })
      continue
    }
    if (version === 2) {
      if (!positiveInt(row.id) || !positiveInt(row.categoryId) || publicIds.has(row.id)) {
        invalid()
      }
      publicIds.add(row.id)
    }
    const id = text(version === 2 ? row.code : row.id)
    if (
      kind !== 'item' ||
      !/^[a-zA-Z0-9_]{1,100}$/.test(id) ||
      id === '0' ||
      Object.hasOwn(Object.prototype, id) ||
      id === 'prototype' ||
      statIds.has(id)
    ) {
      invalid()
    }
    const category = categories.get(version === 2 ? String(row.categoryId) : text(row.categoryId))
    if (!category) {
      invalid()
    }
    category.items.push(parseItem(id, row))
    statIds.add(id)
  }
  return [...categories.values()]
}

type Catalog = ReturnType<typeof parseCharacterStatRows>
export function loadCharacterStatCatalog(
  character: CharacterSystem,
  catalog: Catalog,
  primary: Language,
  fallback: Language
) {
  const selectedLocales = datasetLocaleOrder(primary, fallback)
  const localize = <T>(base: T, translation: Translations<T>): T =>
    localizeDatasetValue(base, translation, selectedLocales)

  for (const { id, name, translations: names, items } of catalog) {
    const category = character.appendCharacterStatCategory(id, localize(name, names))
    for (const { conditions, translations, ...data } of items) {
      category.appendStat({
        ...data,
        name: localize(data.name, {
          'en': translations.en?.name,
          'ja': translations.ja?.name,
          'zh-CN': translations['zh-CN']?.name,
        }),
        caption: localize(data.caption, {
          'en': translations.en?.caption,
          'ja': translations.ja?.caption,
          'zh-CN': translations['zh-CN']?.caption,
        }),
        conditionalFormulas: conditions.map(({ translations: titles, title, ...row }) => ({
          ...row,
          title: localize(title, titles),
        })),
      })
    }
  }
}

const dataset = createCdnDataset({
  origin: import.meta.env.VITE_CHARACTER_STATS_DATA_ORIGIN,
  path: '/public/character-stats/',
  cacheName: 'toram-grimoire-character-stat-files',
  indexName: 'toram-grimoire-character-stat-datasets',
  parseManifest,
  files: manifest => [manifest.files.characterStatsData],
  context: () => null,
  contextKey: () => '',
  async load(manifest, _context, readCsv) {
    return parseCharacterStatRows(
      await readCsv(manifest.files.characterStatsData, ['kind', 'payload']),
      manifest.schemaVersion
    )
  },
})

export const downloadCharacterStatDataset = async () => (await dataset.load()).data

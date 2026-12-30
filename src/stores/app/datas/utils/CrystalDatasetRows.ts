import { datasetLocaleOrder } from '@/shared/services/Locale'
import { CommonLogger } from '@/shared/services/Logger'

import { findCrystalCycles } from '@/lib/Items/CrystalTree'

export const crystalBaseHeader = [
  'id',
  'name',
  'category',
  'boss_category',
  'legacy_name',
  'group',
  'key',
  'value',
  'restriction',
] as const
export const crystalLocaleHeader = ['crystal_name', 'attr_value1'] as const

export const crystalLocales = ['en', 'ja', 'zh-CN'] as const
type Locale = (typeof crystalLocales)[number]
type Material = { name: string; quantity: string }
type CrystalHeader = {
  id: string
  name: string
  category: number
  bossCategory: number
  legacyName: string | null
}
type Translation = { name: string; value: string; materials: Material[] | null }
type Group = 'stats' | 'recipe' | 'obtain' | 'meta' | ''

const invalid = () => new Error('Invalid crystal dataset')
const unsigned = (value: string) =>
  /^(?:0|[1-9]\d*)$/.test(value) && Number.isSafeInteger(Number(value))
const positive = (value: string) => unsigned(value) && value !== '0'
const statValue = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?[%~]?$/i
const groupOrder = ['', 'stats', 'recipe', 'obtain', 'meta'] as const
const fields = {
  recipe: ['item_level', 'item_difficulty', 'cost', 'potential', 'materials'],
  obtain: ['type', 'name', 'map', 'dye', 'npc'],
  meta: ['enhancer', 'tradable', 'sellable', 'caption'],
}

function parseMaterials(value: string, translated = false) {
  return value.split(',').map(part => {
    const [name, quantity, ...rest] = part.split('#')
    if (rest.length || !unsigned(quantity ?? '') || (!translated && !name.trim())) {
      throw invalid()
    }
    return { name, quantity }
  })
}

function validObtainName(value: string) {
  return /^[^@]+(?:@[^@]+)?$/.test(value) && value.split('@').every(part => part.trim())
}

export function parseCrystalRows(base: string[][], translations: Record<Locale, string[][]>) {
  if (crystalLocales.some(locale => translations[locale].length !== base.length)) {
    throw invalid()
  }
  const crystals = new Map<string, CrystalHeader>()
  const links = new Map<string, string>()
  const legacyNames = new Set<string>()
  let priorId = 0
  let item: CrystalHeader | undefined
  let group: Group = ''
  let keys = new Set<string>()

  const rows = base
    .slice(1)
    .map(([id, name, category, boss, legacyName, start, key, value, restriction], index) => {
      let header: CrystalHeader | null = null
      if (id) {
        if (
          !positive(id) ||
          Number(id) <= priorId ||
          !name.trim() ||
          !/^[0-4]$/.test(category) ||
          !/^[0-5]$/.test(boss) ||
          (legacyName && (!legacyName.trim() || legacyNames.has(legacyName)))
        ) {
          throw invalid()
        }
        header = {
          id,
          name,
          category: Number(category),
          bossCategory: Number(boss),
          legacyName: legacyName || null,
        }
        crystals.set(id, header)
        if (legacyName) {
          legacyNames.add(legacyName)
        }
        priorId = Number(id)
        item = header
        group = ''
        keys = new Set()
      } else if (!item || name || category || boss || legacyName) {
        throw invalid()
      }

      if (start) {
        const next = groupOrder.find(
          candidate => candidate === (start === 'other' ? 'meta' : start)
        )
        if (
          !next ||
          groupOrder.indexOf(next) < groupOrder.indexOf(group) ||
          (next === group && next !== 'obtain')
        ) {
          throw invalid()
        }
        group = next
        keys = new Set()
      }
      if (!key) {
        if (!header || start || value || restriction) {
          throw invalid()
        }
      } else if (group === 'stats') {
        if (
          !/^[^\s%~]+$/.test(key) ||
          !statValue.test(value) ||
          !Number.isFinite(Number(value.replace(/[%~]$/, '')))
        ) {
          throw invalid()
        }
      } else {
        if (restriction || !group || !fields[group].includes(key) || keys.has(key)) {
          throw invalid()
        }
        keys.add(key)
        if (group === 'recipe' && key !== 'materials' && !unsigned(value)) {
          throw invalid()
        }
        if (group === 'obtain' && key === 'name' && !validObtainName(value)) {
          throw invalid()
        }
        if (group === 'meta') {
          if (key === 'enhancer') {
            if (!positive(value) || !item) {
              throw invalid()
            }
            links.set(item.id, value)
          } else if (key === 'caption' ? !value.trim() : value !== '0' && value !== '1') {
            throw invalid()
          }
        }
      }
      const materials = group === 'recipe' && key === 'materials' ? parseMaterials(value) : null
      const isObtainName = group === 'obtain' && key === 'name'
      const canTranslate =
        Boolean(materials) ||
        (group === 'obtain' && (key === 'name' || key === 'map') && Boolean(value)) ||
        (group === 'meta' && key === 'caption')
      const translated = {} as Record<Locale, Translation>
      for (const locale of crystalLocales) {
        const [translatedName, translatedValue] = translations[locale][index + 1]
        if ((translatedName && !header) || (translatedValue && !canTranslate)) {
          throw invalid()
        }
        if (isObtainName && translatedValue && !validObtainName(translatedValue)) {
          throw invalid()
        }
        const localizedMaterials =
          materials && translatedValue ? parseMaterials(translatedValue, true) : null
        if (
          localizedMaterials &&
          materials &&
          (localizedMaterials.length !== materials.length ||
            localizedMaterials.some(
              (material, materialIndex) => material.quantity !== materials[materialIndex].quantity
            ))
        ) {
          throw invalid()
        }
        translated[locale] = {
          name: translatedName,
          value: translatedValue,
          materials: localizedMaterials,
        }
      }
      return {
        header,
        group,
        start: Boolean(start),
        key,
        value,
        restriction,
        materials,
        translated,
        isObtainName,
      }
    })

  for (const [id, target] of links) {
    if (crystals.get(id)?.category !== crystals.get(target)?.category) {
      throw invalid()
    }
  }

  const cycles = findCrystalCycles(links)
  if (cycles.size) {
    CommonLogger.warn('Crystal', 'Ignored cyclic enhancer links', [...cycles])
    // 每個環內及直接連到環的強化關係，其前置都在環內。保留同列的鍛晶表頭。
    for (const row of rows) {
      if (row.group === 'meta' && row.key === 'enhancer' && cycles.has(row.value)) {
        row.key = ''
      }
    }
  }
  return rows
}

export function localizeCrystalRows(
  rows: ReturnType<typeof parseCrystalRows>,
  primary: Locale | 'zh-TW',
  fallback: Locale | 'zh-TW'
) {
  const selected = datasetLocaleOrder(primary, fallback)
  return rows.map(
    ({ header, group, start, key, value, restriction, materials, translated, isObtainName }) => {
      const find = (pick: (translation: Translation) => string | undefined) =>
        selected.map(locale => pick(translated[locale])).find(text => text?.trim())
      const localizedName = header ? (find(item => item.name) ?? header.name) : ''
      const translatedValue = find(item => item.value)
      const suffix =
        isObtainName && translatedValue && !translatedValue.includes('@')
          ? value.split('@')[1]
          : undefined
      return {
        header,
        group,
        start,
        key,
        restriction,
        localizedName,
        value: suffix ? `${translatedValue}@${suffix}` : (translatedValue ?? value),
        materials: materials?.map(({ name, quantity }, index) => ({
          name: find(item => item.materials?.[index]?.name) ?? name,
          quantity: Number(quantity),
        })),
      }
    }
  )
}

export type CrystalRows = ReturnType<typeof localizeCrystalRows>

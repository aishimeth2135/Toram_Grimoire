import Grimoire from '@/shared/Grimoire'
import { toInt } from '@/shared/utils/number'

import {
  type StatBase,
  type StatRestriction,
  type StatTypes,
  getSelectableStatTypes,
  getSelectableStats,
} from '@/lib/Character/Stat'

export interface StatOption {
  id: string
  origin: StatBase
  text: string
  type: StatTypes
}

export function createStatOptions(): StatOption[] {
  const stats: StatOption[] = []
  getSelectableStats(Grimoire.Character.statList).forEach(stat => {
    getSelectableStatTypes(stat).forEach(type => {
      stats.push({ id: stat.getStatId(type), origin: stat, text: stat.title(type), type })
    })
  })
  return stats
}

export interface QueryItem {
  id: string
  name: string
  stats: StatRestriction[]
}

export function matchingStats(item: QueryItem, option: StatOption) {
  return item.stats.filter(stat => stat.base === option.origin && stat.type === option.type)
}

export function searchByStat<Item extends QueryItem>(items: Item[], option: StatOption): Item[] {
  return items
    .flatMap(item => {
      const stats = matchingStats(item, option)
      if (!stats.length) {
        return []
      }

      return [{ item, value: stats.reduce((sum, stat) => sum + stat.value, 0) }]
    })
    .sort((left, right) => right.value - left.value)
    .map(result => result.item)
}

export function dyeConvert(value: string): (number | null)[] {
  value = value.toLowerCase()
  const categoryMapping = ['a', 'b', 'c']
  const result: (number | null)[] = [null, null, null]
  ;[...value.matchAll(/(a|b|c)(\d+)/g)].forEach(item => {
    const category = item[1]
    const num = toInt(item[2])
    if (num !== null) {
      result[categoryMapping.indexOf(category)] = num
    }
  })
  return result
}

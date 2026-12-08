import Grimoire from '@/shared/Grimoire'

import { StatComputed } from '@/lib/Character/Stat'
import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'

import { parseStatValueDataRaw } from './utils'

export function applyEquipmentTraitRow(
  item: EquipmentTraitItem,
  group: string,
  key: string,
  value: string
) {
  if (group === 'text') {
    if (key === 'caption') {
      item.caption.description = value
    }
    if (key === 'tips') {
      item.caption.tips.push(value)
    }
  } else if (group === 'stack' && key === 'max') {
    item.setStackInfo('max', value)
  } else if (group === 'stat') {
    const { value: statId, type } = parseStatValueDataRaw(key)
    const base = Grimoire.Character.findStatBase(statId)
    if (base) {
      item.appendStat(StatComputed.create(base, type, value))
    }
  }
}

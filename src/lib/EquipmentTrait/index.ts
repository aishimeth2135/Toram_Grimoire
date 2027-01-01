import { markRaw } from 'vue'

import { legacySaveKey } from '@/shared/utils/legacySave'

import { EquipmentTraitItem } from './EquipmentTrait/EquipmentTrait'
import type { EquipmentTraitCategory } from './EquipmentTrait/enums'

export default class EquipmentTraitSystem {
  equipmentTraitItems: EquipmentTraitItem[]

  private constructor() {
    this.equipmentTraitItems = []
  }

  static create(): EquipmentTraitSystem {
    return markRaw(new EquipmentTraitSystem())
  }

  appendEquipmentTraitItem(
    id: string,
    category: EquipmentTraitCategory,
    name: string,
    publicId?: number,
    legacyKey?: string
  ): EquipmentTraitItem {
    const newId = EquipmentTraitItem.generateId(id, category)
    const newItem = EquipmentTraitItem.create(newId, category, name, publicId, legacyKey)
    this.equipmentTraitItems.push(newItem)
    return newItem
  }

  findEquipmentTraitItemById(
    id: string | number,
    uid?: string,
    legacyKey?: string
  ): EquipmentTraitItem | null {
    const key = uid === undefined ? legacyKey : legacySaveKey(uid)
    return (
      this.equipmentTraitItems.find(item =>
        key !== undefined
          ? item.legacyKey === key
          : typeof id === 'number'
            ? item.publicId === id
            : item.id === id
      ) ?? null
    )
  }
}

export type { EquipmentTraitItem }

import { markRaw } from 'vue'

import { BagCrystal, BagEquipment } from './BagItem'
import { BagConsumablesRoot } from './BagItem'

export default class ItemsSystem {
  equipments: BagEquipment[]
  crystals: BagCrystal[]
  consumablesRoot: BagConsumablesRoot

  private constructor() {
    this.equipments = []
    this.crystals = []
    this.consumablesRoot = BagConsumablesRoot.create()
  }

  static create(): ItemsSystem {
    return markRaw(new ItemsSystem())
  }

  appendEquipment(
    name: string,
    category: number,
    baseValue: number,
    stability: number,
    caption: string,
    publicId?: string
  ): BagEquipment {
    const item = BagEquipment.create(
      publicId ?? this.equipments.length.toString(),
      name,
      category,
      baseValue,
      stability,
      caption
    )
    this.equipments.push(item)
    return item
  }

  appendCrystal(
    id: string,
    name: string,
    category: number,
    bossCategory: number,
    sourceName: string,
    legacyName: string | null
  ): BagCrystal {
    const item = BagCrystal.create(id, name, category, bossCategory, sourceName, legacyName)
    this.crystals.push(item)
    return item
  }
}

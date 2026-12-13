import { markRaw } from 'vue'

import type CharacterSystem from '@/lib/Character'
import type { StatBase, StatNormalTypes } from '@/lib/Character/Stat'
import type { MaterialTypes } from '@/lib/Items/enums'

import type { EnchantEquipment } from './EnchantBuild'
import { EnchantEquipmentTypes, EnchantItemExtraOptions } from './enums'
import { enchantStates } from './state'

export interface EnchantCategoryDefinition {
  readonly id:
    | 'attributes'
    | 'hp-mp'
    | 'attack'
    | 'defense'
    | 'accuracy'
    | 'dodge'
    | 'speed'
    | 'critical'
    | 'element'
    | 'special'
    | 'element-awakening'
  readonly weaponOnly?: boolean
  readonly items: readonly EnchantItemDefinition[]
}

interface EnchantItemDefinition {
  readonly baseId: string
  readonly materialPointType: MaterialTypes
  readonly extraOption?: EnchantItemExtraOptions
  readonly constant: EnchantStatDefinition
  readonly multiplier?: EnchantStatDefinition
}

interface EnchantStatDefinition {
  readonly potential: number
  readonly baseLimit?: number
  readonly extraLimitDivisor?: number
  readonly stopNegativeLimitGrowthAt200?: boolean
  readonly unitValue?: number
  readonly advancedUnitValue?: number
  readonly materialPointValue?: number
  readonly potentialConvertThreshold?: number
}

const defaultMaterialPointValues: Partial<Record<number, number>> = {
  1: 5,
  3: 16.5,
  5: 25,
  6: 33.5,
  10: 50,
  20: 100,
}

class EnchantCategory {
  readonly id: EnchantCategoryDefinition['id']
  readonly weaponOnly: boolean
  readonly items: EnchantItem[]

  private constructor(
    { id, weaponOnly = false, items }: EnchantCategoryDefinition,
    character: CharacterSystem
  ) {
    this.id = id
    this.weaponOnly = weaponOnly
    this.items = items.map(definition => {
      const statBase = character.findStatBase(definition.baseId)
      if (!statBase) {
        throw new Error(`Missing stat definition for enchant item "${definition.baseId}"`)
      }
      return EnchantItem.create(this, statBase, definition)
    })
  }

  static create(
    definition: EnchantCategoryDefinition,
    character: CharacterSystem
  ): EnchantCategory {
    return new EnchantCategory(definition, character)
  }
}

class EnchantItem {
  readonly belongCategory: EnchantCategory
  readonly statBase: StatBase
  readonly materialPointType: MaterialTypes

  private readonly definition: EnchantItemDefinition

  private constructor(
    category: EnchantCategory,
    statBase: StatBase,
    definition: EnchantItemDefinition
  ) {
    this.belongCategory = category
    this.statBase = statBase
    this.materialPointType = definition.materialPointType
    this.definition = definition
  }

  static create(
    category: EnchantCategory,
    statBase: StatBase,
    definition: EnchantItemDefinition
  ): EnchantItem {
    return markRaw(new EnchantItem(category, statBase, definition))
  }

  getPotential(type: StatNormalTypes, equipment: EnchantEquipment): number {
    const stat = this.definition[type]
    if (!stat) {
      return 0
    }

    const { potential } = stat
    switch (this.definition.extraOption ?? EnchantItemExtraOptions.None) {
      case EnchantItemExtraOptions.DoubleWeaponPotential:
        return equipment.fieldType === EnchantEquipmentTypes.MainWeapon ? potential * 2 : potential
      case EnchantItemExtraOptions.DoubleArmorPotential:
        return equipment.fieldType === EnchantEquipmentTypes.BodyArmor ? potential * 2 : potential
      case EnchantItemExtraOptions.ElementAwakening:
        return equipment.isOriginalElement ? 10 : potential
      case EnchantItemExtraOptions.None:
        return potential
    }
  }

  getOriginalPotential(type: StatNormalTypes): number {
    return this.definition[type]?.potential ?? 0
  }

  getLimit(type: StatNormalTypes): { max: number; min: number } {
    const stat = this.definition[type]
    const level = enchantStates.Character.level
    const levelLimit = Math.floor(level / 10)
    const baseLimit =
      stat?.baseLimit ?? Math.min(this.getLimitFromPotentialCapacity(type), 20, levelLimit)

    // Only full 10-level increments above level 200 contribute to the extra limit.
    const levelsAbove200 = Math.max(0, Math.floor((level - 200) / 10) * 10)
    const extraLimit = stat?.extraLimitDivisor
      ? Math.floor(levelsAbove200 / stat.extraLimitDivisor)
      : 0
    const negativeExtraLimit = stat?.stopNegativeLimitGrowthAt200 ? 0 : extraLimit

    return {
      min: Math.max(-baseLimit - negativeExtraLimit, -levelLimit),
      max: Math.min(baseLimit + extraLimit, levelLimit),
    }
  }

  getLimitFromPotentialCapacity(type: StatNormalTypes, add: number = 0) {
    let potentialLimit = enchantStates.PotentialCapacity + add
    const bp = this.getOriginalPotential(type)
    if (bp === 6) {
      potentialLimit -= 10
    }
    return Math.floor(potentialLimit / bp)
  }

  getUnitValue(type: StatNormalTypes) {
    const stat = this.definition[type]
    const base = stat?.unitValue ?? 1
    return { base, advanced: stat?.advancedUnitValue ?? base }
  }

  getMaterialPointValue(type: StatNormalTypes): number {
    return (
      this.definition[type]?.materialPointValue ??
      defaultMaterialPointValues[this.getOriginalPotential(type)] ??
      0
    )
  }

  getPotentialConvertThreshold(type: StatNormalTypes) {
    return (
      this.definition[type]?.potentialConvertThreshold ??
      Math.min(
        enchantStates.PotentialConvertDefaultThreshold,
        this.getLimitFromPotentialCapacity(type)
      )
    )
  }
}

export { EnchantCategory, EnchantItem }
export type { MaterialTypes as MaterialPointTypeRange }

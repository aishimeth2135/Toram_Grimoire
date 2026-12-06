import { markRaw } from 'vue'

import type CharacterSystem from '../Character'
import type { StatBase } from '../Character/Stat'
import { EnchantCategory, EnchantItem } from './Enchant'
import { enchantDefinitions } from './definitions'

export default class EnchantSystem {
  categorys: EnchantCategory[]

  private constructor(categorys: EnchantCategory[]) {
    this.categorys = categorys
  }

  static create(character: CharacterSystem): EnchantSystem {
    const categorys = enchantDefinitions.map(definition =>
      EnchantCategory.create(definition, character)
    )
    return markRaw(new EnchantSystem(categorys))
  }

  findEnchantItem(base: StatBase): EnchantItem | null {
    let result: EnchantItem | null = null
    this.categorys.some(cat => {
      result = cat.items.find(item => item.statBase === base) ?? null
      return result
    })
    return result
  }
}

import { markRaw } from 'vue'

import { type CharacterStat, CharacterStatCategory } from './Character'
import { StatBase } from './Stat'

export default class CharacterSystem {
  readonly statList: StatBase[]
  readonly characterStatCategoryList: CharacterStatCategory[]
  private readonly _characterStatsById: Map<string, CharacterStat>

  private constructor() {
    this.statList = []
    this.characterStatCategoryList = []
    this._characterStatsById = new Map()
  }

  static create(): CharacterSystem {
    return markRaw(new CharacterSystem())
  }

  appendStatBase(...args: Parameters<typeof StatBase.create>): StatBase {
    const statBase = StatBase.create(...args)
    this.statList.push(statBase)
    return statBase
  }

  appendCharacterStatCategory(id: string, name: string): CharacterStatCategory {
    const category = CharacterStatCategory.create(this, id, name)
    this.characterStatCategoryList.push(category)
    return category
  }

  get characterStatsById(): ReadonlyMap<string, CharacterStat> {
    return this._characterStatsById
  }

  registerCharacterStat(stat: CharacterStat) {
    this._characterStatsById.set(stat.id, stat)
  }

  findStatBase(baseId: string): StatBase | null {
    return this.statList.find(stat => stat.baseId === baseId) || null
  }

  findStatBaseFromText(text: string): StatBase | undefined {
    return this.statList.find(stat => stat.text === text)
  }
}

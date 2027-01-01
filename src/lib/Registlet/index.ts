import { markRaw } from 'vue'

import { legacySaveKey } from '@/shared/utils/legacySave'

import { Skill } from '@/lib/Skill/Skill'

import {
  RegistletCategory,
  RegistletCategoryIds,
  RegistletItemBase,
  RegistletItemBaseSkill,
  RegistletItemBaseSpecial,
  RegistletItemBaseStat,
} from './RegistletItem'

export default class RegistletSystem {
  skillCategory: RegistletCategory<RegistletItemBaseSkill>
  statCategory: RegistletCategory<RegistletItemBaseStat>
  specialCategory: RegistletCategory<RegistletItemBaseSpecial>

  private _idItemMap!: Map<string, RegistletItemBase>
  private _skillItemMap!: Map<Skill, RegistletItemBaseSkill[]>
  private _allObtainLevelList!: number[]

  private constructor() {
    this.skillCategory = RegistletCategory.create(RegistletCategoryIds.Skill)
    this.statCategory = RegistletCategory.create(RegistletCategoryIds.Stat)
    this.specialCategory = RegistletCategory.create(RegistletCategoryIds.Special)
  }

  static create(): RegistletSystem {
    return markRaw(new RegistletSystem())
  }

  getRegistletItemById(id: string): RegistletItemBase | null {
    if (!this._idItemMap) {
      this._idItemMap = new Map()
      const handle = (items: RegistletItemBase[]) => {
        items.forEach(item => {
          this._idItemMap.set(item.id, item)
        })
      }
      handle(this.skillCategory.items)
      handle(this.statCategory.items)
      handle(this.specialCategory.items)
    }
    return this._idItemMap.get(id) ?? null
  }

  getRegistletItemsBySkill(skill: Skill): RegistletItemBaseSkill[] {
    if (!this._skillItemMap) {
      this._skillItemMap = new Map()
      this.skillCategory.items.forEach(item => {
        item.skills.forEach(linkedSkill => {
          if (!this._skillItemMap.has(linkedSkill)) {
            this._skillItemMap.set(linkedSkill, [])
          }
          this._skillItemMap.get(linkedSkill)!.push(item)
        })
      })
    }
    return this._skillItemMap.get(skill) ?? []
  }

  getSavedRegistlet(
    id: string | number,
    uid?: string,
    legacyKey?: string
  ): RegistletItemBase | null {
    const key = uid === undefined ? legacyKey : legacySaveKey(uid)
    const items = [
      ...this.statCategory.items,
      ...this.specialCategory.items,
      ...this.skillCategory.items,
    ]
    return (
      items.find(item =>
        key !== undefined
          ? item.legacyKey === key
          : typeof id === 'number'
            ? item.publicId === id
            : item.legacyId === id
      ) ?? null
    )
  }

  getAllObtainLevelList() {
    if (!this._allObtainLevelList) {
      const tmpSet = new Set<number>()
      const handle = (items: RegistletItemBase[]) => {
        items.forEach(item => {
          item.obtainLevels.forEach(level => tmpSet.add(level))
        })
      }
      handle(this.skillCategory.items)
      handle(this.statCategory.items)
      handle(this.specialCategory.items)
      this._allObtainLevelList = [...tmpSet].sort((item1, item2) => item1 - item2)
    }
    return this._allObtainLevelList
  }
}

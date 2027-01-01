import Grimoire from '@/shared/Grimoire'
import { computeFormula } from '@/shared/utils/data'
import { migrateMissingIdentity } from '@/shared/utils/legacySave'

import { Stat } from '@/lib/Character/Stat'
import {
  RegistletItemBase,
  type RegistletItemBaseSkill,
  type RegistletItemBaseSpecial,
  type RegistletItemBaseStat,
} from '@/lib/Registlet/RegistletItem'

import { type CharacterBindingBuild } from '../Character'
import { checkLoadedId, getLoadedId } from '../Character/CharacterBuild'

interface RegistletBuildSaveData {
  id: number
  name: string
  items: RegistletItemSaveData[]
}

interface RegistletItemSaveData {
  id: string | number
  uid?: string
  legacyKey?: string
  level: number
  enabled: boolean
}

class RegistletBuild implements CharacterBindingBuild {
  private static _autoIncrement: number = 0

  private _itemsMap: Map<RegistletItemBase, RegistletItem>

  readonly id: number
  name: string
  loadedId: string | null
  items: RegistletItem[]
  readonly missingItems: RegistletItemSaveData[]

  private constructor(name: string = '') {
    this.id = RegistletBuild._autoIncrement
    RegistletBuild._autoIncrement += 1

    this.loadedId = null
    this.name = name
    this._itemsMap = new Map()
    this.items = []
    this.missingItems = []
  }

  static create(name: string = ''): RegistletBuild {
    return new RegistletBuild(name)
  }

  getItem(base: RegistletItemBase): RegistletItem | null {
    return this._itemsMap.get(base) ?? null
  }

  itemSelected(base: RegistletItemBase): boolean {
    return this._itemsMap.has(base)
  }

  toggleItem(base: RegistletItemBase): void {
    if (this._itemsMap.has(base)) {
      const idx = this.items.findIndex(item => item.base.id === base.id)
      this.items.splice(idx, 1)
      this._itemsMap.delete(base)
    } else {
      this._appendItem(RegistletItem.create(this, base))
    }
  }

  private _appendItem(newItem: RegistletItem) {
    this._itemsMap.set(newItem.base, newItem)
    this.items.push(newItem)
  }

  save(): RegistletBuildSaveData {
    return {
      id: this.id,
      name: this.name,
      items: [...this.items.map(item => item.save()), ...this.missingItems],
    }
  }

  clone(): RegistletBuild {
    const newBuild = RegistletBuild.create(this.name + ' *')
    this.items.forEach(item => newBuild._appendItem(item.clone(newBuild)))
    newBuild.missingItems.push(...this.missingItems.map(item => ({ ...item })))
    return newBuild
  }

  matchLoadedId(loadCategory: string, id: number | null): boolean {
    return checkLoadedId(this, loadCategory, id)
  }

  static load(loadedCategory: string, data: RegistletBuildSaveData) {
    const newBuild = RegistletBuild.create(data.name)
    newBuild.loadedId = getLoadedId(loadedCategory, data.id)
    data.items.forEach(item => {
      const newItem = RegistletItem.load(newBuild, item)
      if (newItem) {
        newBuild._appendItem(newItem)
      } else {
        newBuild.missingItems.push(migrateMissingIdentity(item))
      }
    })
    return newBuild
  }
}

class RegistletItem {
  private build: RegistletBuild
  base: RegistletItemBase
  level: number
  enabled: boolean

  private constructor(build: RegistletBuild, base: RegistletItemBase) {
    this.build = build
    this.base = base
    this.level = base.maxLevel
    this.enabled = true
  }

  static create(build: RegistletBuild, base: RegistletItemBase): RegistletItem {
    return new RegistletItem(build, base)
  }

  isSkill(): this is RegistletItem & { base: RegistletItemBaseSkill } {
    return this.base.isSkill()
  }

  isStat(): this is RegistletItem & { base: RegistletItemBaseStat } {
    return this.base.isStat()
  }

  isSpecial(): this is RegistletItem & { base: RegistletItemBaseSpecial } {
    return this.base.isSpecial()
  }

  getBuffStats(): Stat[] {
    if (!this.isSpecial() || !this.base.buffStats) {
      return []
    }

    return this.base.buffStats.flatMap(buffStat => {
      const value = computeFormula(buffStat.value, { Lv: this.level })
      return typeof value === 'number' && Number.isFinite(value) ? [buffStat.toStat(value)] : []
    })
  }

  remove() {
    this.build.toggleItem(this.base)
  }

  save(): RegistletItemSaveData {
    return {
      ...(this.base.publicId !== undefined
        ? { id: this.base.publicId }
        : { id: this.base.id, legacyKey: this.base.legacyKey }),
      level: this.level,
      enabled: this.enabled,
    }
  }

  clone(build: RegistletBuild = this.build): RegistletItem {
    const newItem = RegistletItem.create(build, this.base)
    newItem.level = this.level
    newItem.enabled = this.enabled
    return newItem
  }

  static load(build: RegistletBuild, data: RegistletItemSaveData) {
    const base = Grimoire.Registlet.getSavedRegistlet(data.id, data.uid, data.legacyKey)
    if (base) {
      const newItem = RegistletItem.create(build, base)
      newItem.level = data.level
      newItem.enabled = data.enabled
      return newItem
    }
    return null
  }
}

export { RegistletBuild }
export type { RegistletItem, RegistletBuildSaveData }

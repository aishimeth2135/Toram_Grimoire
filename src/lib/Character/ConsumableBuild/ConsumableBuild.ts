import Grimoire from '@/shared/Grimoire'

import { BagConsumable, type BagConsumablesCategory } from '@/lib/Items/BagItem'

import { type CharacterBindingBuild } from '../Character'
import { checkLoadedId, getLoadedId } from '../Character/CharacterBuild'

interface ConsumableBuildSaveData {
  id: number
  name: string
  potions: ConsumableItemSaveData[]
}
interface ConsumableItemSaveData {
  id: string
  enabled?: boolean
}

class ConsumableBuild implements CharacterBindingBuild {
  private static _autoIncrement = 0

  readonly id: number
  loadedId: string | null
  name: string

  private readonly _categorysMap: Map<BagConsumablesCategory, ConsumableItemsCategory>
  private readonly _itemsMap: Map<BagConsumable, ConsumableItem>
  readonly items: ConsumableItem[]
  readonly categorys: ConsumableItemsCategory[]

  private constructor(name: string) {
    this.id = ConsumableBuild._autoIncrement
    ConsumableBuild._autoIncrement += 1
    this.loadedId = null

    this.name = name
    this._categorysMap = new Map()
    this._itemsMap = new Map()
    this.items = []
    this.categorys = []
  }

  static create(name: string): ConsumableBuild {
    return new ConsumableBuild(name)
  }

  private _getCategory(base: BagConsumable): ConsumableItemsCategory {
    const category = base.belongCategory
    if (!this._categorysMap.has(category)) {
      const itemsCategory = ConsumableItemsCategory.create(this, category)
      this._categorysMap.set(category, itemsCategory)
      this.categorys.push(itemsCategory)
    }
    return this._categorysMap.get(category)!
  }

  removeCategory(base: BagConsumablesCategory): void {
    this._categorysMap.delete(base)
    const idx = this.categorys.findIndex(item => item.base === base)
    this.categorys.splice(idx, 1)
  }

  itemSelected(base: BagConsumable): boolean {
    return this._itemsMap.has(base)
  }

  toggleItem(base: BagConsumable): void {
    const idx = this.items.findIndex(item => item.base === base)
    if (idx > -1) {
      const category = this.items[idx].belongCategory
      this.items.splice(idx, 1)
      this._itemsMap.delete(base)
      category.removeItem(base)
    } else {
      this._appendItem(base)
    }
  }

  private _appendItem(base: BagConsumable): ConsumableItem {
    const category = this._getCategory(base)
    const newItem = ConsumableItem.create(this, category, base)
    this._itemsMap.set(newItem.base, newItem)
    this.items.push(newItem)
    category.items.push(newItem)
    return newItem
  }

  matchLoadedId(loadCategory: string, id: number | null): boolean {
    return checkLoadedId(this, loadCategory, id)
  }

  clone(): ConsumableBuild {
    const newBuild = ConsumableBuild.create(this.name + ' *')
    this.items.forEach(item => {
      const copy = newBuild._appendItem(item.base)
      if (item.enabled) {
        copy.enabled = true
      }
    })
    return newBuild
  }

  save(): ConsumableBuildSaveData {
    const consumables = this.items.map(consumable => consumable.save())
    return {
      id: this.id,
      name: this.name,
      potions: consumables,
    }
  }

  static load(loadedCategory: string, data: ConsumableBuildSaveData): ConsumableBuild {
    const newBuild = ConsumableBuild.create(data.name)
    newBuild.loadedId = getLoadedId(loadedCategory, data.id)
    data.potions.forEach(consumableData => {
      const consumable = Grimoire.Items.consumablesRoot.findConsumableById(consumableData.id)
      if (consumable) {
        const newItem = newBuild._appendItem(consumable)
        if (consumableData.enabled) {
          newItem.belongCategory.toggleItem(newItem.base)
        }
      }
    })
    return newBuild
  }
}

class ConsumableItemsCategory {
  private readonly _build: ConsumableBuild
  readonly base: BagConsumablesCategory
  readonly items: ConsumableItem[]
  private _selectedConsumableBase: BagConsumable | null

  private constructor(build: ConsumableBuild, base: BagConsumablesCategory) {
    this._build = build
    this.base = base
    this.items = []
    this._selectedConsumableBase = null
  }

  static create(build: ConsumableBuild, base: BagConsumablesCategory): ConsumableItemsCategory {
    return new ConsumableItemsCategory(build, base)
  }

  itemSelected(base: BagConsumable) {
    return this._selectedConsumableBase === base
  }

  toggleItem(base: BagConsumable, force?: boolean) {
    if (base === this._selectedConsumableBase && force !== true) {
      this._selectedConsumableBase = null
    } else if (force !== false) {
      this._selectedConsumableBase = base
    }
  }

  removeItem(itemBase: BagConsumable) {
    const idx = this.items.findIndex(item => item.base === itemBase)
    if (idx > -1) {
      this.items.splice(idx, 1)
      if (this.items.length === 0) {
        this._build.removeCategory(this.base)
      }
    }
  }
}

class ConsumableItem {
  private readonly _build: ConsumableBuild
  private readonly _category: ConsumableItemsCategory
  base: BagConsumable

  private constructor(
    build: ConsumableBuild,
    category: ConsumableItemsCategory,
    base: BagConsumable
  ) {
    this._build = build
    this._category = category
    this.base = base
  }

  static create(
    build: ConsumableBuild,
    category: ConsumableItemsCategory,
    base: BagConsumable
  ): ConsumableItem {
    return new ConsumableItem(build, category, base)
  }

  get enabled(): boolean {
    return this._category.itemSelected(this.base)
  }

  set enabled(value: boolean) {
    this._category.toggleItem(this.base, value)
  }

  get belongCategory() {
    return this._category
  }

  remove() {
    this._build.toggleItem(this.base)
  }

  save(): ConsumableItemSaveData {
    const data: ConsumableItemSaveData = {
      id: this.base.id,
    }
    if (this.enabled) {
      data.enabled = true
    }
    return data
  }
}

export type { ConsumableBuildSaveData, ConsumableItemsCategory, ConsumableItem }
export { ConsumableBuild }

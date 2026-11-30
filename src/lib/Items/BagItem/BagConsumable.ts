import { markRaw } from 'vue'

import { BagItem } from './BagItem'

class BagConsumablesRoot {
  readonly categorys: BagConsumablesCategory[]
  readonly allConsumables: BagConsumable[]

  private constructor(categorys: BagConsumablesCategory[], allConsumables: BagConsumable[]) {
    this.categorys = categorys
    this.allConsumables = allConsumables
  }

  static create(): BagConsumablesRoot {
    return markRaw(new BagConsumablesRoot(markRaw([]), markRaw([])))
  }

  appendCategory(id: string, name: string): BagConsumablesCategory {
    const category = BagConsumablesCategory.create(this, id, name)
    this.categorys.push(category)
    return category
  }

  findConsumableById(id: string) {
    return this.allConsumables.find(item => item.id === id || item.legacyId === id) ?? null
  }
}

class BagConsumablesCategory {
  readonly root: BagConsumablesRoot
  readonly id: string
  readonly name: string

  readonly obtainCategorys: BagConsumablesObtainCategory[]

  private constructor(
    parent: BagConsumablesRoot,
    id: string,
    name: string,
    obtainCategorys: BagConsumablesObtainCategory[]
  ) {
    this.root = parent
    this.id = id
    this.name = name
    this.obtainCategorys = obtainCategorys
  }

  static create(parent: BagConsumablesRoot, id: string, name: string): BagConsumablesCategory {
    return markRaw(new BagConsumablesCategory(parent, id, name, markRaw([])))
  }

  appendObtainCategory(id: string, name: string): BagConsumablesObtainCategory {
    const obtainCategory = BagConsumablesObtainCategory.create(this, `${this.id}-${id}`, name)
    this.obtainCategorys.push(obtainCategory)
    return obtainCategory
  }
}

class BagConsumablesObtainCategory {
  private readonly _parent: BagConsumablesCategory
  readonly id: string
  readonly name: string
  readonly consumables: BagConsumable[]

  private constructor(
    parent: BagConsumablesCategory,
    id: string,
    name: string,
    consumables: BagConsumable[]
  ) {
    this._parent = parent
    this.id = id
    this.name = name
    this.consumables = consumables
  }

  static create(
    parent: BagConsumablesCategory,
    id: string,
    name: string
  ): BagConsumablesObtainCategory {
    return markRaw(new BagConsumablesObtainCategory(parent, id, name, markRaw([])))
  }

  appendConsumable(id: string, name: string, legacyId: string | null): BagConsumable {
    const consumable = BagConsumable.create(this, id, name, legacyId)
    this._parent.root.allConsumables.push(consumable)
    this.consumables.push(consumable)
    return consumable
  }

  get belongCategory() {
    return this._parent
  }
}

class BagConsumable extends BagItem {
  private readonly _parent: BagConsumablesObtainCategory
  readonly legacyId: string | null
  heal: { hp?: string; mp?: string }
  duration: { time?: string; cycle?: number }
  tradable: boolean
  sellable: boolean
  storable: boolean

  private constructor(
    parent: BagConsumablesObtainCategory,
    id: string,
    name: string,
    legacyId: string | null
  ) {
    super(id, name)
    this._parent = parent
    this.legacyId = legacyId
    this.heal = {}
    this.duration = {}
    this.tradable = true
    this.sellable = true
    this.storable = true
  }

  static create(
    parent: BagConsumablesObtainCategory,
    id: string,
    name: string,
    legacyId: string | null
  ): BagConsumable {
    return markRaw(new BagConsumable(parent, id, name, legacyId))
  }

  get belongCategory() {
    return this._parent.belongCategory
  }
}

export { BagConsumablesRoot, BagConsumable }
export type { BagConsumablesCategory, BagConsumablesObtainCategory }

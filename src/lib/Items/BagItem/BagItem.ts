import { markRaw } from 'vue'

import Grimoire from '@/shared/Grimoire'
import { Images } from '@/shared/services/Images'
import { CommonLogger } from '@/shared/services/Logger'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { StatRestriction } from '@/lib/Character/Stat'
import { StatTypes } from '@/lib/Character/Stat'

interface BagItemObtain {
  name: string
  nameSuffix?: string
  map?: string
  dye?: string
  type?: string
  npc?: string
  event?: string
}

interface BagItemRecipe {
  item_level?: number
  item_difficulty?: number
  materials?: BagItemRecipeMaterial[]
  cost?: number
  potential?: number
  set?: number
}

interface BagItemExtra {
  caption?: string
}

interface RelatedCrystalsResult {
  enhancers: BagCrystal[]
  prependeds: BagCrystal[]
}

abstract class BagItem {
  id: string
  name: string
  stats: StatRestriction[]
  obtains: BagItemObtain[]
  recipe: BagItemRecipe | null
  extra: BagItemExtra | null

  protected constructor(id: string, name: string) {
    this.id = id
    this.name = name
    this.stats = []
    this.obtains = []
    this.recipe = null
    this.extra = null
  }

  appendObtain(): BagItemObtain {
    const obtain = {
      name: '',
    }
    this.obtains.push(obtain)
    return obtain
  }

  appendStat(baseId: string, value: number, type: StatTypes, restriction: string): void {
    if (!baseId) {
      return
    }
    const statBase = Grimoire.Character.findStatBase(baseId)
    if (!statBase) {
      CommonLogger.warn('Character', "Can't find stat-base with id: " + baseId)
      return
    }
    const stat = statBase.createStat(type, value)
    const parentEquipmentType =
      this instanceof BagEquipment
        ? CharacterEquipment.convertOriginalCategory(this.category)
        : undefined
    const statr = StatRestriction.fromOrigin(stat, restriction, parentEquipmentType)
    this.stats.push(statr)
  }

  setExtra(): BagItemExtra {
    this.extra = {}
    return this.extra
  }
}

class BagEquipment extends BagItem {
  category: number
  baseValue: number
  baseStability: number
  caption: string
  unknownCategory: null | string

  private constructor(
    id: string,
    name: string,
    category: number,
    baseValue: number,
    stability: number,
    caption: string
  ) {
    super(id, name)

    this.category = category

    this.baseValue = baseValue
    this.baseStability = stability

    this.caption = caption

    this.unknownCategory = null
  }

  static create(
    id: string,
    name: string,
    category: number,
    baseValue: number,
    stability: number,
    caption: string
  ): BagEquipment {
    return markRaw(new BagEquipment(id, name, category, baseValue, stability, caption))
  }

  setRecipe(): BagItemRecipe {
    this.recipe = {}
    return this.recipe
  }

  isWeapon(): boolean {
    return this.category >= 0 && this.category < 200
  }
}

class BagCrystal extends BagItem {
  category: number
  bossCategory: number
  tradable: boolean
  sellable: boolean
  readonly sourceName: string
  readonly legacyName: string | null
  private predecessor: BagCrystal | null

  private constructor(
    id: string,
    name: string,
    category: number,
    bossCategory: number,
    sourceName: string,
    legacyName: string | null
  ) {
    super(id, name)
    this.category = category
    this.bossCategory = bossCategory
    this.tradable = true
    this.sellable = true
    this.sourceName = sourceName
    this.legacyName = legacyName
    this.predecessor = null
  }

  static create(
    id: string,
    name: string,
    category: number,
    bossCategory: number,
    sourceName = name,
    legacyName: string | null = null
  ): BagCrystal {
    return markRaw(new BagCrystal(id, name, category, bossCategory, sourceName, legacyName))
  }

  setEnhancer(crystal: BagCrystal): void {
    this.predecessor = crystal
  }

  get enhancerId(): string | null {
    return this.predecessor?.id ?? null
  }

  get enhancerName(): string | null {
    return this.predecessor?.name ?? null
  }

  get crystalBaseIconPath(): string {
    const type = ['weapon', 'body', 'additional', 'special', 'normal'][this.category]
    return type ? Images.crystalIcons.get(type) : '#'
  }

  get crystalIconPath(): string {
    return this.enhancerId ? Images.crystalIcons.get('enhance') : this.crystalBaseIconPath
  }

  getRelatedCrystals(crystals: BagCrystal[]): RelatedCrystalsResult {
    const byId = new Map(crystals.map(crystal => [crystal.id, crystal]))
    const children = new Map<string, BagCrystal[]>()
    for (const crystal of crystals) {
      const id = crystal.enhancerId
      if (!id) {
        continue
      }
      const siblings = children.get(id) ?? []
      siblings.push(crystal)
      children.set(id, siblings)
    }

    const visited = new Set([this.id])
    const enhancers: BagCrystal[] = []
    let parent = this.enhancerId
    while (parent && !visited.has(parent)) {
      const crystal = byId.get(parent)
      if (!crystal) {
        break
      }
      visited.add(parent)
      enhancers.push(crystal)
      parent = crystal.enhancerId
    }

    const prependeds: BagCrystal[] = []
    let level: BagCrystal[] = [this]
    while (level.length) {
      level = level
        .flatMap(crystal => children.get(crystal.id) ?? [])
        .sort((left, right) => Number(left.id) - Number(right.id))
        .filter(crystal => {
          if (visited.has(crystal.id)) {
            return false
          }
          visited.add(crystal.id)
          return true
        })
      prependeds.push(...level)
    }
    return { enhancers, prependeds }
  }

  getRelatedCrystalsLists(crystals: BagCrystal[]): BagCrystal[] {
    const relatedCrystals = this.getRelatedCrystals(crystals)
    return [...relatedCrystals.enhancers, ...relatedCrystals.prependeds]
  }
}

class BagItemRecipeMaterial {
  name: string
  quantity: number

  private constructor(name: string, quantity: number) {
    this.name = name
    this.quantity = quantity
  }

  static create(name: string, quantity: number): BagItemRecipeMaterial {
    return new BagItemRecipeMaterial(name, quantity)
  }
}

export { BagEquipment, BagCrystal, BagItemRecipeMaterial, BagItem }
export type { BagItemObtain, BagItemRecipe, BagItemExtra }

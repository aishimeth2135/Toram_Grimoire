import Grimoire from '@/shared/Grimoire'
import { Images } from '@/shared/services/Images'
import {
  type InstanceId,
  InstanceIdGenerator,
  type InstanceWithId,
} from '@/shared/services/InstanceId'
import { CommonLogger } from '@/shared/services/Logger'
import { migrateMissingIdentity } from '@/shared/utils/legacySave'
import { normalizeInteger } from '@/shared/utils/number'
import { isNumberString } from '@/shared/utils/string'

import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'
import type { BagCrystal, BagEquipment } from '@/lib/Items/BagItem'

import { CharacterBuildLabel } from '../Character/CharacterBuildLabel'
import { StatRecorded } from '../Stat/StatRecorded'
import { StatRestriction, type StatRestrictionSaveData } from '../Stat/StatRestriction'
import { StatValueSourceTypes } from '../Stat/enums'
import {
  CharacterEquipmentTrait,
  type CharacterEquipmentTraitSaveData,
} from './CharacterEquipmentTrait'
import {
  BodyArmorTypeList,
  EquipmentKinds,
  EquipmentTypes,
  MainWeaponTypeList,
  SubArmorTypeList,
  SubWeaponTypeList,
} from './enums'
import { equipmentCategoryKeys } from './translationKeys'

type EquipmentOrigin = BagEquipment | null

type CrystalRef = { id: number | null; name: string }

interface EquipmentSaveData {
  name: string
  instance: number
  stats: StatRestrictionSaveData[]
  id: number
  type: EquipmentTypes
  basicValue: number
  atk?: number
  def?: number
  stability?: number
  refining?: number
  crystals?: string[]
  crystalRefs?: CrystalRef[]
  labels?: number[]
  trait?: CharacterEquipmentTraitSaveData
  custom?: boolean
}

abstract class CharacterEquipment implements InstanceWithId {
  private static _idGenerator = new InstanceIdGenerator()

  private static ELEMENT_STAT_ID_LIST = [
    'element_fire',
    'element_water',
    'element_earth',
    'element_wind',
    'element_light',
    'element_dark',
  ]

  abstract type: EquipmentTypes

  private _name: string

  loadedId: string | null
  readonly instanceId: InstanceId
  readonly origin: EquipmentOrigin
  isCustom: boolean
  stats: StatRestriction[]

  basicValue: number
  crystals: EquipmentCrystal[]
  missingCrystalRefs: { index: number; reference: CrystalRef }[]
  refining: number
  stability: number

  labels: CharacterBuildLabel[]

  trait: CharacterEquipmentTrait | null
  missingTrait: CharacterEquipmentTraitSaveData | null = null

  readonly customTypeList?: EquipmentTypes[]

  protected constructor(
    origin: EquipmentOrigin = null,
    name: string = '',
    stats: StatRestriction[] = []
  ) {
    this.loadedId = null
    this.instanceId = CharacterEquipment._idGenerator.generate()

    this.origin = origin
    this.isCustom = !origin
    this.stats = stats.map(stat => stat.clone())
    this._name = name

    this.basicValue = 0
    this.crystals = []
    this.missingCrystalRefs = []
    this.refining = 0
    this.stability = 0

    this.labels = []

    this.trait = null
  }

  // TODO: remove getter to support lagacy
  get id(): number {
    return this.instanceId
  }

  get name(): string {
    return this._name ? this._name : this.origin ? this.origin.name : ''
  }
  set name(value: string) {
    this._name = value
  }

  is(kind: EquipmentKinds): boolean {
    if (this instanceof Weapon) {
      return kind === EquipmentKinds.Weapon
    }
    if (this instanceof Armor) {
      return kind === EquipmentKinds.Armor
    }
    if (this instanceof Avatar) {
      return kind === EquipmentKinds.Avatar
    }
    return kind === EquipmentKinds.Other
  }

  get supportRefining(): boolean {
    return false
  }
  get supportCrystal(): boolean {
    return false
  }
  get supportStability(): boolean {
    return false
  }
  get supportElement(): boolean {
    return false
  }
  get supportTrait(): boolean {
    return false
  }
  get creatable(): boolean {
    return false
  }

  get elementStat(): StatRestriction | null {
    return (
      this.stats.find(stat => CharacterEquipment.ELEMENT_STAT_ID_LIST.includes(stat.baseId)) ?? null
    )
  }
  get typeText(): string {
    return CharacterEquipment.getTypeText(this.type)
  }
  get categoryIcon(): string {
    if (this instanceof BodyArmor) {
      return 'lucide:shirt'
    }
    if (this instanceof AdditionalGear) {
      return 'cib-redhat'
    }
    if (this instanceof SpecialGear) {
      return 'fa-solid:ring'
    }
    if (this instanceof Avatar) {
      return 'lucide:star'
    }
    return this instanceof MainWeapon ? 'lucide:sword' : 'lucide:shield'
  }

  getCategoryImagePath(fieldId = -1): string {
    if (this instanceof Avatar) {
      fieldId = 0
    }
    return CharacterEquipment.getImagePath(this.type, fieldId)
  }

  get refiningText(): string {
    if (this.refining < 10) {
      return this.refining.toString()
    }
    return ['E', 'D', 'C', 'B', 'A', 'S'][this.refining - 10]
  }

  static getImagePath(type: EquipmentTypes, fieldId: number = -1): string {
    return Images.equipmentIcons.get(type + (fieldId <= 0 ? '' : `-${fieldId}`))
  }

  static getTypeText(type: EquipmentTypes): string {
    return Grimoire.i18n.t(equipmentCategoryKeys[type])
  }

  getAllStats(checkRestriction: (stat: StatRestriction) => boolean = () => true): StatRecorded[] {
    const allStats = this.stats.map(stat => {
      const newStat = stat.clone()
      if (!checkRestriction(newStat)) {
        newStat.value = 0
      }
      return StatRecorded.from(newStat, this, StatValueSourceTypes.Equipment)
    })
    if (this.supportCrystal) {
      this.crystals.forEach(crystal => {
        crystal.stats.forEach(crystalStat => {
          const find = allStats.find(stat => stat.equals(crystalStat))
          if (find) {
            find.add(
              checkRestriction(crystalStat) ? crystalStat.value : 0,
              crystal,
              StatValueSourceTypes.Crystal
            )
          } else {
            const newStat = crystalStat.clone()
            if (!checkRestriction(newStat)) {
              newStat.value = 0
            }
            allStats.push(StatRecorded.from(newStat, crystal, StatValueSourceTypes.Crystal))
          }
        })
      })
    }
    return allStats
  }

  /**
   * @param [type] - If not give, it will toggle type to next index
   */
  setCustomType(type?: EquipmentTypes): void {
    if (type) {
      this.type = type
    } else if (this.customTypeList) {
      const len = this.customTypeList.length
      let idx = this.customTypeList.indexOf(this.type) + 1
      if (idx === len) {
        idx = 0
      }
      this.type = this.customTypeList[idx]
    }
  }

  findStat(baseId: string, type: string): StatRestriction | null {
    return this.stats.find(stat => stat.baseId === baseId && stat.type === type) ?? null
  }

  removeStat(stat: StatRestriction): void {
    const idx = this.stats.indexOf(stat)
    if (idx > -1) {
      this.stats.splice(idx, 1)
    }
  }

  get crystalCount(): number {
    return this.crystals.length + this.missingCrystalRefs.length
  }

  appendCrystal(origin: BagCrystal): void {
    if (this.supportCrystal && this.crystalCount < 2) {
      this.crystals.push(EquipmentCrystal.create(origin))
    }
  }

  removeCrystal(crystal: EquipmentCrystal): void {
    if (this.supportCrystal) {
      const index = this.crystals.indexOf(crystal)
      if (index !== -1) {
        this.crystals.splice(index, 1)
      }
    }
  }

  removeMissingCrystal(index: number): void {
    if (this.supportCrystal) {
      this.missingCrystalRefs.splice(index, 1)
    }
  }

  setTrait(item: EquipmentTraitItem, level?: number): void {
    level = typeof level === 'number' ? level : item.maxLevel
    this.trait = CharacterEquipmentTrait.create(item, level)
    this.missingTrait = null
  }

  removeTrait(): void {
    this.trait = null
    this.missingTrait = null
  }

  clone(): CharacterEquipment {
    const stats = this.stats
    const name = this.name

    let eq: CharacterEquipment | null = null
    if (this instanceof Weapon) {
      if (this instanceof MainWeapon) {
        eq = MainWeapon.create(this.origin, name, stats, this.type)
      } else if (this instanceof SubWeapon) {
        eq = SubWeapon.create(this.origin, name, stats, this.type)
      }
    }
    if (this instanceof Armor) {
      if (this instanceof SubArmor) {
        eq = SubArmor.create(this.origin, name, stats, this.type)
      } else if (this instanceof BodyArmor) {
        eq = BodyArmor.create(this.origin, name, stats)
        eq.type = this.type
      } else if (this instanceof AdditionalGear) {
        eq = AdditionalGear.create(this.origin, name, stats)
      } else if (this instanceof SpecialGear) {
        eq = SpecialGear.create(this.origin, name, stats)
      }
    }
    if (this instanceof Avatar) {
      eq = Avatar.create(this.origin, name, stats)
    }

    if (!eq) {
      eq = Avatar.create(this.origin, name, stats)
    }

    eq.basicValue = this.basicValue

    if (this.supportRefining) {
      eq.refining = this.refining
    }
    if (this.supportStability) {
      eq.stability = this.stability
    }
    if (this.supportCrystal) {
      eq.crystals = this.crystals.map(crystal => crystal.clone())
      eq.missingCrystalRefs = this.missingCrystalRefs.map(({ index, reference }) => ({
        index,
        reference: { ...reference },
      }))
    }

    return eq
  }

  // save and load of json-data
  save(): EquipmentSaveData {
    const data: EquipmentSaveData = {
      instance: -1,
      stats: [],
      id: -1,
      name: '',
      type: EquipmentTypes.Empty,
      basicValue: this.basicValue,
    }

    let instance = -1
    if (this instanceof MainWeapon) {
      instance = 0
    } else if (this instanceof SubWeapon) {
      instance = 1
    } else if (this instanceof SubArmor) {
      instance = 2
    } else if (this instanceof BodyArmor) {
      instance = 3
    } else if (this instanceof AdditionalGear) {
      instance = 4
    } else if (this instanceof SpecialGear) {
      instance = 5
    } else if (this instanceof Avatar) {
      instance = 6
    }

    data.instance = instance
    data.type = this.type
    data.custom = this.isCustom

    // [stats]
    data.stats = this.stats.map(stat => stat.save())

    // [other]
    data.name = this.name
    if (this.supportStability) {
      data.stability = this.stability
    }
    if (this.supportRefining) {
      data.refining = this.refining
    }
    if (this.supportCrystal) {
      const entries = this.crystals.map(({ origin }) => ({
        reference: { id: Number(origin.id), name: origin.name } as CrystalRef,
        legacy: origin.legacyName ?? origin.sourceName,
      }))
      for (const { index, reference } of this.missingCrystalRefs) {
        entries.splice(index, 0, { reference, legacy: reference.name })
      }
      data.crystalRefs = entries.map(({ reference }) => reference)
      data.crystals = entries.map(({ legacy }) => legacy)
    }

    // [id]
    data.id = this.id

    // [label]
    if (this.labels.length !== 0) {
      data.labels = this.labels.map(label => label.id)
    }

    // [trait]
    if (this.trait) {
      data.trait = this.trait.save()
    } else if (this.missingTrait) {
      data.trait = { ...this.missingTrait }
    }

    return data
  }

  static loadEquipment(
    loadCategory: string,
    data: EquipmentSaveData,
    buildLabels: CharacterBuildLabel[]
  ): CharacterEquipment | null {
    try {
      const {
        id,
        name,
        instance,
        stability,
        refining = 0,
        basicValue,
        atk,
        def,
        crystals,
        crystalRefs,
        labels,
        trait,
        custom = true,
      } = data

      const stats = data.stats
        .map(stat => StatRestriction.load(stat))
        .filter(stat => stat !== null && !stat.base.hidden) as StatRestriction[]

      stats.forEach(stat => {
        if (typeof stat.value === 'string') {
          stat.value = isNumberString(stat.value) ? parseFloat(stat.value) : 0
        }
      })

      const type: EquipmentTypes = (() => {
        const originalType = (data.type || EquipmentTypes.Avatar) as string
        if (
          instance === 3 &&
          (originalType === 'normal' || originalType === 'dodge' || originalType === 'defense')
        ) {
          return 'body-' + originalType
        }
        return originalType.replace(/_/g, '-')
      })() as EquipmentTypes

      const _basicValue = basicValue ?? atk ?? def ?? 0

      let eq
      if (instance === 0) {
        eq = MainWeapon.create(null, name, stats, type, _basicValue, stability)
      } else if (instance === 1) {
        eq = SubWeapon.create(null, name, stats, type, _basicValue, stability)
      } else if (instance === 2) {
        eq = SubArmor.create(null, name, stats, type, _basicValue)
      } else if (instance === 3) {
        eq = BodyArmor.create(null, name, stats, _basicValue)
        eq.setType(type)
      } else if (instance === 4) {
        eq = AdditionalGear.create(null, name, stats, _basicValue)
      } else if (instance === 5) {
        eq = SpecialGear.create(null, name, stats, _basicValue)
      } else {
        eq = Avatar.create(null, name, stats)
      }

      eq.isCustom = custom

      if (eq.supportRefining) {
        eq.refining = refining
      }
      if (eq.supportCrystal) {
        const available = Grimoire.Items.crystals
        const byId = new Map(available.map(crystal => [crystal.id, crystal]))
        const byLegacyName = new Map(
          available
            .filter(crystal => crystal.legacyName !== null)
            .map(crystal => [crystal.legacyName, crystal])
        )
        const legacy: CrystalRef[] = Array.isArray(crystals)
          ? crystals
              .filter(crystalName => typeof crystalName === 'string')
              .map(crystalName => ({ id: null, name: crystalName }))
          : []
        const refs = Array.isArray(crystalRefs) ? crystalRefs : legacy
        for (const [index, reference] of refs.entries()) {
          if (
            !reference ||
            typeof reference.name !== 'string' ||
            (reference.id !== null && (!Number.isSafeInteger(reference.id) || reference.id <= 0))
          ) {
            continue
          }
          const crystal =
            reference.id === null
              ? byLegacyName.get(reference.name)
              : byId.get(String(reference.id))
          if (crystal) {
            eq.crystals.push(EquipmentCrystal.create(crystal))
          } else {
            eq.missingCrystalRefs.push({ index, reference: { ...reference } })
            CommonLogger.warn('CharacterEquipment.load', 'Can not find crystal: ' + reference.name)
          }
        }
      }

      eq.loadedId = `${loadCategory}-${id}`

      if (labels) {
        eq.labels = labels
          .map(labelId =>
            buildLabels.find(buildLabel => buildLabel.matchLoadedId(loadCategory, labelId))
          )
          .filter(item => item) as CharacterBuildLabel[]
      }

      if (trait) {
        const newTrait = CharacterEquipmentTrait.fromLoad(trait)
        if (newTrait) {
          eq.trait = newTrait
        } else {
          eq.missingTrait = migrateMissingIdentity(trait)
        }
      }

      return eq
    } catch (err) {
      CommonLogger.start('CharacterEquipment.load', 'Unexpected error').warn(err).end()
      return null
    }
  }

  static convertOriginalCategory(category: number) {
    /*
      0: 單手劍, 1: 雙手劍, 2: 弓, 3: 弩, 4: 法杖,
      5: 魔導具, 6: 拳套, 7: 旋風槍, 8: 拔刀劍,
      100: 箭矢, 101: 小刀, 102: 忍術卷軸,
      200: 盾牌,
      300: 身體裝備', 400: 追加裝備', 500: 特殊裝備,
    */

    if (category === -1) {
      return EquipmentTypes.Avatar
    }

    if (category === 300) {
      return EquipmentTypes.BodyNormal
    }
    if (category === 400) {
      return EquipmentTypes.Additional
    }
    if (category === 500) {
      return EquipmentTypes.Special
    }
    if (category < 100) {
      return [
        EquipmentTypes.OneHandSword,
        EquipmentTypes.TwoHandSword,
        EquipmentTypes.Bow,
        EquipmentTypes.Bowgun,
        EquipmentTypes.Staff,
        EquipmentTypes.MagicDevice,
        EquipmentTypes.Knuckle,
        EquipmentTypes.Halberd,
        EquipmentTypes.Katana,
      ][category]
    }
    if (category < 200) {
      return [EquipmentTypes.Arrow, EquipmentTypes.Dagger, EquipmentTypes.NinjutsuScroll][
        category - 100
      ]
    }
    if (category < 300) {
      return EquipmentTypes.Shield
    }

    return EquipmentTypes.Avatar
  }

  static fromOriginEquipment(item: BagEquipment): CharacterEquipment {
    const origin = item
    const { name, baseValue, baseStability: stability } = item
    const stats = item.stats.map(stat => stat.clone())

    const type = CharacterEquipment.convertOriginalCategory(item.category)

    if (MainWeaponTypeList.includes(type)) {
      return MainWeapon.create(origin, name, stats, type, baseValue, stability)
    } else if (SubWeaponTypeList.includes(type)) {
      return SubWeapon.create(origin, name, stats, type, baseValue, stability)
    } else if (SubArmorTypeList.includes(type)) {
      return SubArmor.create(origin, name, stats, type, baseValue)
    } else if (BodyArmorTypeList.includes(type)) {
      return BodyArmor.create(origin, name, stats, baseValue)
    } else if (type === EquipmentTypes.Additional) {
      return AdditionalGear.create(origin, name, stats, baseValue)
    } else if (type === EquipmentTypes.Special) {
      return SpecialGear.create(origin, name, stats, baseValue)
    }

    return Avatar.create(origin, name, stats)
  }

  static createEmpty(name: string, type: EquipmentTypes): CharacterEquipment {
    if (MainWeaponTypeList.includes(type)) {
      return MainWeapon.create(null, name, [], type)
    } else if (SubWeaponTypeList.includes(type)) {
      return SubWeapon.create(null, name, [], type)
    } else if (SubArmorTypeList.includes(type)) {
      return SubArmor.create(null, name, [], type)
    } else if (BodyArmorTypeList.includes(type)) {
      return BodyArmor.create(null, name, [])
    } else if (type === EquipmentTypes.Additional) {
      return AdditionalGear.create(null, name, [])
    } else if (type === EquipmentTypes.Special) {
      return SpecialGear.create(null, name, [])
    }
    return Avatar.create(null, name, [])
  }
}

abstract class Weapon extends CharacterEquipment {
  override stability: number

  protected constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    atk: number | string = 1,
    stability: number = 0
  ) {
    super(origin, name, stats)

    this.basicValue = normalizeInteger(atk)
    this.stability = stability
  }

  override get supportStability() {
    return true
  }
}

class MainWeapon extends Weapon {
  override refining: number
  override crystals: EquipmentCrystal[]
  type: EquipmentTypes

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    atk?: number,
    stability?: number
  ) {
    super(origin, name, stats, atk, stability)

    this.type = type
    this.crystals = []
    this.refining = 0
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    atk?: number,
    stability?: number
  ): MainWeapon {
    return new MainWeapon(origin, name, stats, type, atk, stability)
  }

  override get supportRefining() {
    return true
  }
  override get supportCrystal() {
    return true
  }
  override get supportElement() {
    return true
  }
  override get supportTrait() {
    return true
  }
  override get creatable() {
    return true
  }
}

class SubWeapon extends Weapon {
  type: EquipmentTypes

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    atk?: number,
    stability?: number
  ) {
    super(origin, name, stats, atk, stability)

    this.type = type
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    atk?: number,
    stability?: number
  ): SubWeapon {
    return new SubWeapon(origin, name, stats, type, atk, stability)
  }

  override get supportElement() {
    return this.type === EquipmentTypes.Arrow
  }
}

abstract class Armor extends CharacterEquipment {
  protected constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def: number | string = 0
  ) {
    super(origin, name, stats)

    this.basicValue = normalizeInteger(def)
  }
}

class SubArmor extends Armor {
  override refining: number
  type: EquipmentTypes

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    def?: number | string
  ) {
    super(origin, name, stats, def)

    this.type = type
    this.refining = 0
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    type: EquipmentTypes,
    def?: number | string
  ): SubArmor {
    return new SubArmor(origin, name, stats, type, def)
  }

  override get supportRefining() {
    return true
  }
}

class BodyArmor extends Armor {
  override refining: number
  override crystals: EquipmentCrystal[]
  override customTypeList: EquipmentTypes[]

  type: EquipmentTypes

  static _customTypeList: EquipmentTypes[] = BodyArmorTypeList

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ) {
    super(origin, name, stats, def)

    this.type = EquipmentTypes.BodyNormal
    this.refining = 0
    this.crystals = []

    this.customTypeList = BodyArmor._customTypeList
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ): BodyArmor {
    return new BodyArmor(origin, name, stats, def)
  }
  setType(type: EquipmentTypes) {
    this.type = type
  }

  override get supportRefining() {
    return true
  }
  override get supportCrystal() {
    return true
  }
  override get supportTrait() {
    return true
  }
  override get creatable() {
    return true
  }
}

class AdditionalGear extends Armor {
  override refining: number
  override crystals: EquipmentCrystal[]

  readonly type: EquipmentTypes

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ) {
    super(origin, name, stats, def)

    this.refining = 0
    this.crystals = []
    this.type = EquipmentTypes.Additional
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ): AdditionalGear {
    return new AdditionalGear(origin, name, stats, def)
  }

  override get supportRefining() {
    return true
  }

  override get supportCrystal() {
    return true
  }
}

class SpecialGear extends Armor {
  override crystals: EquipmentCrystal[]

  readonly type: EquipmentTypes

  private constructor(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ) {
    super(origin, name, stats, def)

    this.crystals = []
    this.type = EquipmentTypes.Special
  }

  static create(
    origin: EquipmentOrigin,
    name: string,
    stats: StatRestriction[],
    def?: number | string
  ): SpecialGear {
    return new SpecialGear(origin, name, stats, def)
  }

  override get supportCrystal() {
    return true
  }
}

class Avatar extends CharacterEquipment {
  readonly type: EquipmentTypes

  private constructor(origin: EquipmentOrigin, name: string, stats: StatRestriction[]) {
    super(origin, name, stats)
    this.type = EquipmentTypes.Avatar
  }

  static create(origin: EquipmentOrigin, name: string, stats: StatRestriction[]): Avatar {
    return new Avatar(origin, name, stats)
  }
}

class EquipmentCrystal {
  origin: BagCrystal
  stats: StatRestriction[]

  private constructor(origin: BagCrystal) {
    this.origin = origin
    this.stats = this.origin.stats.map(stat => stat.clone())
  }

  static create(origin: BagCrystal): EquipmentCrystal {
    return new EquipmentCrystal(origin)
  }

  get id() {
    return this.origin.id
  }
  get name() {
    return this.origin.name
  }

  clone() {
    return EquipmentCrystal.create(this.origin)
  }

  get crystalIconPath() {
    return this.origin.crystalIconPath
  }
}

export {
  CharacterEquipment,
  EquipmentCrystal,
  MainWeapon,
  SubWeapon,
  SubArmor,
  BodyArmor,
  AdditionalGear,
  SpecialGear,
  Avatar,
}
export type { EquipmentSaveData }

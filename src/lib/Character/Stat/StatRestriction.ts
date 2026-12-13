import { markRaw } from 'vue'

import Grimoire from '@/shared/Grimoire'
import { CommonLogger } from '@/shared/services/Logger'
import { splitComma } from '@/shared/utils/string'
import { lookupTranslationKey } from '@/shared/utils/translation'

import {
  BodyArmorTypeList,
  EquipmentTypes,
  MainWeaponTypeList,
  SubArmorTypeList,
  SubWeaponTypeList,
} from '../CharacterEquipment/enums'
import { Stat, StatBase } from './StatBase'
import { StatTypes } from './enums'

const restrictionKeys = {
  main: {
    'one-hand-sword': 'common.Equipment.stat-restriction.one-hand-sword',
    'two-hand-sword': 'common.Equipment.stat-restriction.two-hand-sword',
    'dual-sword': 'common.Equipment.stat-restriction.dual-sword',
    'bow': 'common.Equipment.stat-restriction.bow',
    'bowgun': 'common.Equipment.stat-restriction.bowgun',
    'staff': 'common.Equipment.stat-restriction.staff',
    'magic-device': 'common.Equipment.stat-restriction.magic-device',
    'knuckle': 'common.Equipment.stat-restriction.knuckle',
    'halberd': 'common.Equipment.stat-restriction.halberd',
    'katana': 'common.Equipment.stat-restriction.katana',
  } as const satisfies {
    [
      K in
        | 'one-hand-sword'
        | 'two-hand-sword'
        | 'dual-sword'
        | 'bow'
        | 'bowgun'
        | 'staff'
        | 'magic-device'
        | 'knuckle'
        | 'halberd'
        | 'katana'
    ]: `common.Equipment.stat-restriction.${K}`
  },
  sub: {
    'arrow': 'common.Equipment.stat-restriction.sub.arrow',
    'shield': 'common.Equipment.stat-restriction.sub.shield',
    'dagger': 'common.Equipment.stat-restriction.sub.dagger',
    'katana': 'common.Equipment.stat-restriction.sub.katana',
    'magic-device': 'common.Equipment.stat-restriction.sub.magic-device',
    'knuckle': 'common.Equipment.stat-restriction.sub.knuckle',
    'one-hand-sword': 'common.Equipment.stat-restriction.sub.one-hand-sword',
    'ninjutsu-scroll': 'common.Equipment.stat-restriction.sub.ninjutsu-scroll',
  } as const satisfies {
    [
      K in
        | 'arrow'
        | 'shield'
        | 'dagger'
        | 'katana'
        | 'magic-device'
        | 'knuckle'
        | 'one-hand-sword'
        | 'ninjutsu-scroll'
    ]: `common.Equipment.stat-restriction.sub.${K}`
  },
  body: {
    'body-dodge': 'common.Equipment.stat-restriction.body.body-dodge',
    'body-defense': 'common.Equipment.stat-restriction.body.body-defense',
    'body-normal': 'common.Equipment.stat-restriction.body.body-normal',
  } as const satisfies {
    [
      K in 'body-dodge' | 'body-defense' | 'body-normal'
    ]: `common.Equipment.stat-restriction.body.${K}`
  },
} satisfies Record<EquipmentRestrictionsBaseKeys, Partial<Record<EquipmentTypes, string>>>

class StatRestriction extends Stat {
  readonly restriction: EquipmentRestrictions | null

  private constructor(
    base: StatBase,
    type: StatTypes,
    value: number,
    restriction: EquipmentRestrictions | null = null
  ) {
    super(base, type, value)
    this.restriction = restriction

    let rtext = 'none++'
    if (this.restriction !== null) {
      const rst = this.restriction
      const rstList = [rst.main, rst.sub, rst.body, rst.other]
      rtext = rstList.map(item => (typeof item === 'string' ? item : 'none')).join('+')
    }
    this.statId = `${this.statId}|${rtext}`
  }

  static create(
    base: StatBase,
    type: StatTypes,
    value: number,
    restriction: EquipmentRestrictions | null = null
  ): StatRestriction {
    const rawRestriction = restriction !== null ? markRaw(restriction) : restriction
    return new StatRestriction(base, type, value, rawRestriction)
  }

  override clone() {
    return StatRestriction.create(this.base, this.type, this.value, this.restriction)
  }

  clonePured() {
    return StatRestriction.create(this.base, this.type, this.value, null)
  }

  isPlain() {
    if (!this.restriction) {
      return true
    }
    return (
      this.restriction.main === null &&
      this.restriction.sub === null &&
      this.restriction.body === null &&
      this.restriction.other === null
    )
  }

  pure() {
    return Stat.create(this.base, this.type, this.value)
  }

  restrictionTexts(): string[] {
    const restriction = this.restriction
    if (!restriction) {
      return []
    }

    const texts: string[] = []
    for (const field of ['main', 'sub', 'body'] as const) {
      const value = restriction[field]
      if (value === null) {
        continue
      }

      const [instance, originalType] = value.split('|')
      const type = originalType || instance
      const key = lookupTranslationKey(restrictionKeys[field], type)
      texts.push(key ? Grimoire.i18n.t(key) : type)
    }
    return texts
  }

  static from(stat: Stat, restriction?: EquipmentRestrictions | null): StatRestriction {
    return StatRestriction.create(stat.base, stat.type, stat.value, restriction)
  }

  static fromOrigin(
    stat: Stat,
    originRestriction: string,
    parentEquipmentType: EquipmentTypes = EquipmentTypes.Empty
  ): StatRestriction {
    const restrictionMapping: Record<string, EquipmentTypes> = {
      '1h_sword': EquipmentTypes.OneHandSword,
      '2h_sword': EquipmentTypes.TwoHandSword,
      'magic_device': EquipmentTypes.MagicDevice,
      'ninjutsu_scroll': EquipmentTypes.NinjutsuScroll,
      'dodge': EquipmentTypes.BodyDodge,
      'defense': EquipmentTypes.BodyDefense,
      'normal': EquipmentTypes.BodyNormal,
    }
    const restrictionList: string[] = [
      '',
      'event',

      ...MainWeaponTypeList,
      ...SubWeaponTypeList,
      ...SubArmorTypeList,

      ...BodyArmorTypeList,
    ]

    const newOriginRestriction = EquipmentRestrictions.create()

    splitComma(originRestriction).forEach(item => {
      let [_eqType, _restriction] = item.split('.')
      const hasEquipmentCategory = !!_restriction
      if (!hasEquipmentCategory) {
        _restriction = _eqType
        _eqType = 'main'
      }
      const restriction = restrictionList.includes(_restriction)
        ? _restriction
        : restrictionMapping[_restriction]
      let eqType = _eqType as 'main' | 'sub' | 'body'
      if (!hasEquipmentCategory) {
        if (
          SubWeaponTypeList.includes(restriction as EquipmentTypes) ||
          SubArmorTypeList.includes(restriction as EquipmentTypes) ||
          (MainWeaponTypeList.includes(parentEquipmentType) &&
            MainWeaponTypeList.includes(restriction as EquipmentTypes))
        ) {
          eqType = 'sub'
        } else if (BodyArmorTypeList.includes(restriction as EquipmentTypes)) {
          eqType = 'body'
        }
      }

      if (!['main', 'sub', 'body'].includes(eqType) || !restriction) {
        if (restriction !== '') {
          CommonLogger.start('StatRestriction.fromOrigin', 'unknown restriction of stat')
            .log(item)
            .end()
        }
        return StatRestriction.from(stat, newOriginRestriction)
      }

      if (restriction === 'event') {
        newOriginRestriction.other = restriction
      } else {
        newOriginRestriction[eqType] = restriction as EquipmentTypes
      }
    })

    return StatRestriction.from(stat, newOriginRestriction)
  }

  save(): StatRestrictionSaveData {
    const rest = this.restriction
    const restriction =
      rest && (rest.main || rest.sub || rest.body || rest.other)
        ? {
            main: rest.main ? rest.main : null,
            sub: rest.sub ? rest.sub : null,
            body: rest.body ? rest.body : null,
            other: rest.other ? rest.other : null,
          }
        : null
    return {
      id: this.baseId,
      value: this.value,
      type: this.type,
      restriction,
    }
  }

  static load(data: StatRestrictionSaveData) {
    const base = Grimoire.Character.findStatBase(data.id)
    if (base) {
      const stat = base.createStat(data.type, data.value)

      let restriction = null
      if (data.restriction !== null) {
        restriction = EquipmentRestrictions.create()
        const from = data.restriction
        restriction.main = from.main
        restriction.sub = from.sub
        restriction.body = from.body
        restriction.other = from.other
      }

      return StatRestriction.from(stat, restriction)
    }

    CommonLogger.warn('StatRestriction.load', 'can not find stat which id: ' + data.id)
    return null
  }
}

interface EquipmentRestrictionsParam {
  main?: EquipmentTypes | null
  sub?: EquipmentTypes | null
  body?: EquipmentTypes | null
  other?: string | null
}

class EquipmentRestrictions {
  main: EquipmentTypes | null
  sub: EquipmentTypes | null
  body: EquipmentTypes | null
  other: string | null

  private constructor({
    main = null,
    sub = null,
    body = null,
    other = null,
  }: EquipmentRestrictionsParam = {}) {
    this.main = main
    this.sub = sub
    this.body = body
    this.other = other
  }

  static create(params: EquipmentRestrictionsParam = {}): EquipmentRestrictions {
    return new EquipmentRestrictions(params)
  }
}

interface StatRestrictionSaveData {
  id: string
  value: number
  type: StatTypes
  restriction: EquipmentRestrictions | null
}

type EquipmentRestrictionsBaseKeys = 'main' | 'sub' | 'body'

export { StatRestriction, EquipmentRestrictions }
export type { StatRestrictionSaveData, EquipmentRestrictionsBaseKeys }

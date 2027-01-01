import { markRaw } from 'vue'

import { CommonLogger } from '@/shared/services/Logger'
import { computeFormula } from '@/shared/utils/data'

import { SkillBranch, SkillBranchNames } from '@/lib/Skill/Skill'

import type CharacterSystem from '..'
import { StatBase, StatRecorded, StatTypes, StatValueSource, StatValueSourceTypes } from '../Stat'

function calcResultToInt(value: number): number {
  return value >= 0 ? Math.floor(value) : Math.ceil(value)
}

class CharacterStatCategory {
  private _parent: CharacterSystem
  private readonly _stats: CharacterStat[]
  readonly id: string
  name: string

  private constructor(parent: CharacterSystem, id: string, name: string, stats: CharacterStat[]) {
    this._parent = parent
    this.id = id
    this.name = name
    this._stats = stats
  }

  static create(parent: CharacterSystem, id: string, name: string): CharacterStatCategory {
    return markRaw(new CharacterStatCategory(parent, id, name, markRaw([])))
  }

  get belongCategorys() {
    return this._parent.characterStatCategoryList
  }

  get stats(): readonly CharacterStat[] {
    return this._stats
  }

  appendStat(options: CharacterStatOptions): CharacterStat {
    const linkedStatBase = options.link ? this._parent.findStatBase(options.link) : null
    const stat = CharacterStat.create(this, options, linkedStatBase)
    this._stats.push(stat)
    this._parent.registerCharacterStat(stat)
    return stat
  }
}

interface CharacterStatFormulaResult {
  value: number
  valueInt: number
  readonly isDefaultFormula: boolean
  readonly statValueParts: {
    base: number
    constant: number
    multiplier: number
    total: number
  }
  readonly statPartsDetail: StatPartsDetail
  readonly conditionalBase: ConditionalBaseFormula | null
}
interface CharacterStatResult extends CharacterStatFormulaResult {
  origin: CharacterStat
  originalValue: number // original value
  displayValue: string // `originalValue` after min-max for display
  resultValue: number // `displayValue` after `parseFloat`
  hidden: boolean
}

interface CharacterStatResultConditionBase {
  readonly condition: string | null
  readonly title: string | null
}

interface StatPartsDetailAdditionalValueItem extends CharacterStatResultConditionBase {
  value: number
  isMul?: boolean
}

interface ConditionalFormulaInput {
  condition: string
  formula: string
  options: string
  title?: string | null
}

interface BaseFormula {
  readonly kind: 'standard' | 'usesBase' | 'zero'
  readonly formula: string
}

interface ConditionalBaseFormula extends BaseFormula, CharacterStatResultConditionBase {}

type StatValuePart = 'constant' | 'multiplier' | 'total'

const STAT_VALUE_PARTS = new Map<string, StatValuePart>([
  ['#cvalue', 'constant'],
  ['#mvalue', 'multiplier'],
  ['#tvalue', 'total'],
])

interface BaseModifierFormula extends CharacterStatResultConditionBase {
  readonly calcType: 'add' | 'mul'
  readonly formula: string
}

interface StatValueModifierFormula extends CharacterStatResultConditionBase {
  readonly target: StatValuePart
  readonly formula: string
}

interface CharacterStatDisplayFormat {
  readonly prefix: string
  readonly suffix: string
  readonly decimals: number | null
}

interface StatPartsDetail {
  additionalValues: {
    constant: StatPartsDetailAdditionalValueItem[]
    multiplier: StatPartsDetailAdditionalValueItem[]
    total: StatPartsDetailAdditionalValueItem[]
    base: StatPartsDetailAdditionalValueItem[]
  }
  initValue: {
    constant: number
    multiplier: number
    total: number
    base: number
  }
  statRecordeds: {
    constant: StatRecorded | null
    multiplier: StatRecorded | null
    total: StatRecorded | null
  }
}

interface CharacterStatOptions {
  publicId?: number
  id: string
  name: string
  displayFormat: string
  link: string
  formula: string
  conditionalFormulas: ConditionalFormulaInput[]
  max: number | null
  min: number | null
  caption: string
  hiddenOption: number
}

export interface CharacterStatResultInputVars {
  value: {
    [key: string]: number | Record<string, number>
  }
  conditional: {
    [key: string]: boolean | Record<string, boolean>
  }
  methods: {
    getSkillLevel: (skillId: string) => number
  }
}

interface CharacterStatResultVars extends CharacterStatResultInputVars {
  readonly characterStatsById: ReadonlyMap<string, CharacterStat>
  readonly pureStatsByBaseId: ReadonlyMap<string, Partial<Record<StatTypes, StatRecorded>>>
  getterResults: {
    [key: string]: number
  }
  getterOriginalResults: {
    [key: string]: CharacterStatResult
  }
}

class CharacterStat {
  private readonly _formula: CharacterStatFormula
  private readonly _displayFormat: CharacterStatDisplayFormat

  readonly category: CharacterStatCategory
  readonly publicId?: number
  readonly id: string
  readonly linkedStatBaseId: string
  readonly linkedStatBase: StatBase | null
  readonly isBoolStat: boolean

  name: string
  max: number | null
  min: number | null
  caption: string
  options: {
    hidden: number
  }

  private constructor(
    category: CharacterStatCategory,
    options: CharacterStatOptions,
    linkedStatBase: StatBase | null
  ) {
    const { id, name, displayFormat, link, formula, conditionalFormulas, max, min, caption } =
      options
    this.category = category
    this.publicId = options.publicId
    this.id = id
    this.name = name
    this.max = max
    this.min = min
    this.caption = caption
    this.options = {
      hidden: options.hiddenOption,
    }

    this.linkedStatBaseId = link
    this.linkedStatBase = linkedStatBase
    this.isBoolStat = linkedStatBase?.checkBoolStat() ?? false
    if (link && !linkedStatBase) {
      CommonLogger.warn('CharacterStat.constructor', `link: ${link} is not found.`)
    }

    const placeholder = /\$(?:\.(\d))?v/.exec(displayFormat)
    this._displayFormat = placeholder
      ? {
          prefix: displayFormat.slice(0, placeholder.index),
          suffix: displayFormat.slice(placeholder.index + placeholder[0].length),
          decimals: placeholder[1] === undefined ? null : Number(placeholder[1]),
        }
      : { prefix: '', suffix: displayFormat, decimals: null }
    this._formula = CharacterStatFormula.create(this, formula, conditionalFormulas)
  }

  static create(
    category: CharacterStatCategory,
    options: CharacterStatOptions,
    linkedStatBase: StatBase | null
  ): CharacterStat {
    return markRaw(new CharacterStat(category, options, linkedStatBase))
  }

  getDisplayValue(value: number, ignoreDecimal: boolean = false): string {
    const { prefix, suffix, decimals } = this._displayFormat
    if (ignoreDecimal) {
      return prefix + value.toString() + suffix
    }

    const formattedValue =
      decimals === null ? calcResultToInt(value).toString() : value.toFixed(decimals)
    return prefix + formattedValue + suffix
  }

  result(currentStats: StatRecorded[], vars: CharacterStatResultVars): CharacterStatResult {
    if (this.id in vars.getterOriginalResults) {
      return vars.getterOriginalResults[this.id]
    }

    const formula = this._formula
    let result: CharacterStatResult
    try {
      const res = formula.calc(currentStats, vars)
      let value = res.value
      if (typeof value !== 'number') {
        value = parseFloat(value)
      }
      if (Number.isNaN(value) || !Number.isFinite(value)) {
        CommonLogger.warn(
          'CharacterStat.result',
          'unexpected reslut:',
          value,
          '\nid:',
          this.id,
          '\nresult:',
          res,
          '\nformula:',
          formula
        )
        value = 0
      }
      const originalValue = value

      if (this.max !== null && value > this.max) {
        value = this.max
      }
      if (this.min !== null && value < this.min) {
        value = this.min
      }

      const hiddenOption = this.options.hidden
      const displayValue = this.getDisplayValue(value)

      const resultValue = parseFloat(displayValue.replace(/[^\-\d.]/g, ''))

      result = {
        origin: this,
        value,
        valueInt: res.valueInt,
        originalValue,
        resultValue,
        displayValue,
        isDefaultFormula: res.isDefaultFormula,
        statValueParts: res.statValueParts,
        statPartsDetail: res.statPartsDetail,
        conditionalBase: res.conditionalBase,
        hidden:
          hiddenOption === 0 ||
          (hiddenOption === 1 &&
            res.statValueParts.constant === 0 &&
            res.statValueParts.multiplier === 0 &&
            res.statValueParts.total === 0) ||
          (hiddenOption === 2 && originalValue === 0),
      }
    } catch (error) {
      CommonLogger.warn('CharacterStat.result', 'Unexpected error.', error)
      result = {
        origin: this,
        value: 0,
        valueInt: 0,
        resultValue: 0,
        originalValue: 0,
        displayValue: '0',
        isDefaultFormula: true,
        statValueParts: {
          base: 0,
          constant: 0,
          multiplier: 0,
          total: 0,
        },
        statPartsDetail: {
          additionalValues: {
            constant: [],
            multiplier: [],
            total: [],
            base: [],
          },
          initValue: {
            constant: 0,
            multiplier: 0,
            total: 0,
            base: 0,
          },
          statRecordeds: {
            constant: null,
            multiplier: null,
            total: null,
          },
        },
        conditionalBase: null,
        hidden: true,
      }
    }

    vars.getterOriginalResults[this.id] = result
    return result
  }

  static prepareCalcResultVars(
    input: CharacterStatResultInputVars,
    characterStatsById: ReadonlyMap<string, CharacterStat>,
    pureStats: readonly StatRecorded[]
  ): CharacterStatResultVars {
    const pureStatsByBaseId = new Map<string, Partial<Record<StatTypes, StatRecorded>>>()
    pureStats.forEach(stat => {
      let stats = pureStatsByBaseId.get(stat.baseId)
      if (!stats) {
        stats = {}
        pureStatsByBaseId.set(stat.baseId, stats)
      }
      stats[stat.type] = stat
    })

    return {
      ...input,
      characterStatsById,
      pureStatsByBaseId,
      getterResults: {},
      getterOriginalResults: {},
    }
  }
}

function createBaseFormula(formula: string): BaseFormula {
  if (formula === '0') {
    return { kind: 'zero', formula }
  }
  if (formula.includes('#base')) {
    return { kind: 'usesBase', formula }
  }
  return { kind: 'standard', formula }
}

class CharacterStatFormula {
  private readonly _parent: CharacterStat
  private readonly baseFormula: BaseFormula
  private readonly conditionalBaseFormulas: readonly ConditionalBaseFormula[]
  private readonly baseModifiers: readonly BaseModifierFormula[]
  private readonly statValueModifiers: readonly StatValueModifierFormula[]
  private readonly referencedStats: readonly { key: string; id: string }[]

  private constructor(
    parent: CharacterStat,
    formula: string,
    conditionalFormulas: readonly ConditionalFormulaInput[]
  ) {
    this._parent = parent
    this.baseFormula = createBaseFormula(formula)

    const conditionalBases: ConditionalBaseFormula[] = []
    const baseModifiers: BaseModifierFormula[] = []
    const statValueModifiers: StatValueModifierFormula[] = []
    const referencedStatKeys = new Set(formula.match(/\$[\w$]+/g))
    for (const input of conditionalFormulas) {
      let replacesBase = false
      let calcType: BaseModifierFormula['calcType'] = 'add'
      let target: StatValuePart | undefined
      let title = input.title ?? null
      const options = input.options.matchAll(/(?:^|,)\s*(?:"([^"]*)"(?=\s*(?:,|$))|([^,]*))/g)
      for (const [, caption, token] of options) {
        if (caption !== undefined) {
          title ??= caption
          continue
        }

        const option = token.trim()
        if (option === '#base') {
          replacesBase = true
        } else if (option === '#mul') {
          calcType = 'mul'
        } else {
          target ??= STAT_VALUE_PARTS.get(option)
        }
      }

      const condition = input.condition === '#' ? null : input.condition
      const description = { condition, title }
      if (replacesBase) {
        conditionalBases.push({ ...description, ...createBaseFormula(input.formula) })
      } else if (target) {
        statValueModifiers.push({ ...description, target, formula: input.formula })
      } else {
        baseModifiers.push({ ...description, calcType, formula: input.formula })
      }
      input.formula.match(/\$[\w$]+/g)?.forEach(key => referencedStatKeys.add(key))
    }

    this.conditionalBaseFormulas = conditionalBases
    this.baseModifiers = baseModifiers
    this.statValueModifiers = statValueModifiers
    this.referencedStats = Array.from(referencedStatKeys, key => ({ key, id: key.slice(1) }))
  }

  static create(
    parent: CharacterStat,
    formula: string,
    conditionalFormulas: readonly ConditionalFormulaInput[]
  ): CharacterStatFormula {
    return markRaw(new CharacterStatFormula(parent, formula, conditionalFormulas))
  }

  /**
   * @param pureStats - pure stats. All stat ID of stat must be unique
   */
  calc(pureStats: StatRecorded[], vars: CharacterStatResultVars): CharacterStatFormulaResult {
    const linkedStats = vars.pureStatsByBaseId.get(this._parent.linkedStatBaseId)
    let cstat = linkedStats?.[StatTypes.Constant]?.clone() ?? null,
      mstat = linkedStats?.[StatTypes.Multiplier]?.clone() ?? null,
      tstat = linkedStats?.[StatTypes.Total]?.clone() ?? null

    // `sub-weapon-atk` will ignore `weapon_atk` provided by active skill
    if (this._parent.id === 'sub_weapon_atk') {
      const filter = (src: StatValueSource) =>
        src.type !== StatValueSourceTypes.Skill ||
        (src.src as SkillBranch).name === SkillBranchNames.Passive
      cstat = cstat?.filterSource(filter) ?? null
      mstat = mstat?.filterSource(filter) ?? null
      tstat = tstat?.filterSource(filter) ?? null
    }

    const getStat = (query: string): StatRecorded | null => {
      let statType: StatTypes = StatTypes.Constant
      if (query.endsWith('%')) {
        query = query.slice(0, -1)
        statType = StatTypes.Multiplier
      }
      return vars.pureStatsByBaseId.get(query)?.[statType] ?? null
    }

    const getOriginalResult = (id: string) => {
      return vars.characterStatsById.get(id)?.result(pureStats, vars) ?? null
    }

    const getOriginalResultValue = (id: string) => {
      return getOriginalResult(id)?.value ?? 0
    }

    const excludeActive = (query: string): number => {
      let stat: StatRecorded | null
      if (query === '#cvalue') {
        stat = cstat
      } else if (query === '#mvalue') {
        stat = mstat
      } else if (query === '#tvalue') {
        stat = tstat
      } else {
        stat = getStat(query)
      }
      const filter = (src: StatValueSource) =>
        src.type !== StatValueSourceTypes.Skill ||
        (src.src as SkillBranch).name === SkillBranchNames.Passive
      return stat?.filterSource(filter).value ?? 0
    }

    const statValues = {
      constant: cstat?.value ?? 0,
      multiplier: mstat?.value ?? 0,
      total: tstat?.value ?? 0,
    }
    let isDefaultFormula = true

    const statPartsDetail: StatPartsDetail = {
      additionalValues: {
        constant: [],
        multiplier: [],
        total: [],
        base: [],
      },
      initValue: {
        ...statValues,
        base: 0,
      },
      statRecordeds: {
        constant: cstat ?? null,
        multiplier: mstat ?? null,
        total: tstat ?? null,
      },
    }

    const handlerVars: Record<string, unknown> = {
      ...vars.value,
      ...vars.methods,

      reduceValue: (value: number) => {
        if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
          CommonLogger.warn('reduceValue', 'unexpected value: ' + value)
          return 0
        }
        const neg = value < 0
        value = Math.abs(value)
        let rate = 1,
          res = neg ? 100 : 0
        while (value !== 0 && (neg ? Number.isFinite(res) : Number.isFinite(rate))) {
          const fixedValue = Math.min(value, 50)
          res = neg ? (res * (100 + fixedValue)) / 100 : res + fixedValue / rate
          value -= fixedValue
          rate *= 2
        }

        return neg ? -1 * (res - 100) : res
      },

      stat: (query: string) => getStat(query)?.value ?? 0,
      excludeActive,
      resultValue: getOriginalResultValue,
    }
    const appendGetter = (key: string, handler: () => number) => {
      Object.defineProperty(handlerVars, key, {
        get: handler,
      })
    }

    STAT_VALUE_PARTS.forEach((part, key) => {
      appendGetter(key, () => {
        isDefaultFormula = false
        return statValues[part]
      })
    })
    this.referencedStats.forEach(({ key, id }) => {
      if (!vars.characterStatsById.has(id)) {
        return
      }

      appendGetter(key, () => {
        if (id === this._parent.id) {
          CommonLogger.warn('CharacterStatFormula.calc', 'Infinite loop detected.')
          return 0
        }
        const src = vars.getterResults
        if (src[key] !== undefined) {
          return src[key]
        }
        const originalRes = getOriginalResult(id)
        let res = originalRes?.value ?? 0
        res = typeof res === 'string' ? parseFloat(res) : res
        res = calcResultToInt(res)
        src[key] = res
        return res
      })
    })

    const formulaHandler = (formula: string): number =>
      (computeFormula(formula, handlerVars) ?? 0) as number
    const conditionalHandlerVars = { ...vars.conditional }
    const matchesCondition = (item: CharacterStatResultConditionBase): boolean =>
      item.condition === null ||
      Boolean(computeFormula(item.condition, conditionalHandlerVars, true))

    for (const item of this.statValueModifiers) {
      if (!matchesCondition(item)) {
        continue
      }

      const { condition, title, target } = item
      const value = formulaHandler(item.formula)
      statValues[target] += value
      statPartsDetail.additionalValues[target].push({ condition, title, value })
    }

    const conditionalBase = this.conditionalBaseFormulas.find(matchesCondition) ?? null
    const baseFormula = conditionalBase ?? this.baseFormula
    const addValues: number[] = []
    let baseMultiplier = 1
    for (const item of this.baseModifiers) {
      if (!matchesCondition(item)) {
        continue
      }

      const { condition, title } = item
      const isMul = item.calcType === 'mul'
      const value = formulaHandler(item.formula)
      if (isMul) {
        baseMultiplier *= value
      } else {
        addValues.push(value)
      }
      statPartsDetail.additionalValues.base.push({ condition, title, isMul, value })
    }

    let res = 0
    let basev = 0
    if (baseFormula.kind !== 'zero') {
      const initBasev =
        baseFormula.kind === 'standard' && baseFormula.formula
          ? formulaHandler(baseFormula.formula)
          : 0
      statPartsDetail.initValue.base = initBasev
      basev = [initBasev, ...addValues].reduce((sum, value) => sum + value, 0) * baseMultiplier

      if (baseFormula.kind === 'usesBase') {
        handlerVars['#base'] = basev
        res = formulaHandler(baseFormula.formula)
      } else {
        const { constant, multiplier, total } = statValues
        res = isDefaultFormula
          ? (((basev * (100 + multiplier)) / 100 + constant) * (100 + total)) / 100
          : basev
      }
    }

    return {
      value: res,
      valueInt: calcResultToInt(res),
      statValueParts: {
        base: basev,
        ...statValues,
      },
      isDefaultFormula,
      statPartsDetail,
      conditionalBase,
    }
  }
}

export { CharacterStatCategory, CharacterStat }
export type { CharacterStatOptions, CharacterStatResult, CharacterStatResultConditionBase }

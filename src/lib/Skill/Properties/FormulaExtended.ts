import Grimoire from '@/shared/Grimoire'
import type {
  HandleFormulaMethods,
  HandleFormulaTexts,
  HandleFormulaVars,
} from '@/shared/utils/data'

const formulaTextKeys = {
  BSTR: 'skill-query.branch.formula-replaced-text.BSTR',
  BINT: 'skill-query.branch.formula-replaced-text.BINT',
  BAGI: 'skill-query.branch.formula-replaced-text.BAGI',
  BVIT: 'skill-query.branch.formula-replaced-text.BVIT',
  BDEX: 'skill-query.branch.formula-replaced-text.BDEX',
  TEC: 'skill-query.branch.formula-replaced-text.TEC',
  CRT: 'skill-query.branch.formula-replaced-text.CRT',
  LUK: 'skill-query.branch.formula-replaced-text.LUK',
  MEN: 'skill-query.branch.formula-replaced-text.MEN',
  STR: 'skill-query.branch.formula-replaced-text.STR',
  INT: 'skill-query.branch.formula-replaced-text.INT',
  AGI: 'skill-query.branch.formula-replaced-text.AGI',
  VIT: 'skill-query.branch.formula-replaced-text.VIT',
  DEX: 'skill-query.branch.formula-replaced-text.DEX',
  shield_refining: 'skill-query.branch.formula-replaced-text.shield_refining',
  dagger_atk: 'skill-query.branch.formula-replaced-text.dagger_atk',
  target_def: 'skill-query.branch.formula-replaced-text.target_def',
  target_level: 'skill-query.branch.formula-replaced-text.target_level',
  guard_power: 'skill-query.branch.formula-replaced-text.guard_power',
} as const satisfies {
  [K in (typeof FORMULA_REPLACED_VARS)[number]]: `skill-query.branch.formula-replaced-text.${K}`
}

const FORMULA_REPLACED_VARS = [
  'BSTR',
  'BINT',
  'BAGI',
  'BVIT',
  'BDEX',
  'TEC',
  'CRT',
  'LUK',
  'MEN',
  'STR',
  'INT',
  'AGI',
  'VIT',
  'DEX',
  'shield_refining',
  'dagger_atk',
  'target_def',
  'target_level',
  'guard_power',
] as const

export function getFormulaReplacedTexts(): HandleFormulaTexts {
  return Object.fromEntries(
    FORMULA_REPLACED_VARS.map(name => [`$${name}`, Grimoire.i18n.t(formulaTextKeys[name])])
  )
}

export interface FormulaExtendedData {
  vars: HandleFormulaVars
  texts: HandleFormulaTexts
  methods?: HandleFormulaMethods
}

interface FormulaExtendedTarget {
  vars: HandleFormulaVars
  texts: HandleFormulaTexts
  methods: HandleFormulaMethods
}

export function mergeFormulaExtendedData(
  target: FormulaExtendedTarget,
  source: FormulaExtendedData
): void {
  Object.assign(target.vars, source.vars)
  Object.assign(target.texts, source.texts)
  if (source.methods) {
    Object.assign(target.methods, source.methods)
  }
}

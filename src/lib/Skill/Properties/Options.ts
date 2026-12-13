import Grimoire from '@/shared/Grimoire'
import { isNumberString } from '@/shared/utils/string'
import { lookupTranslationKey } from '@/shared/utils/translation'

import { ResultContainerTypes } from '../../common/ResultContainer'
import { SkillBranchResult } from '../SkillComputing/SkillBranchResult'
import { normalizeBooleanProperty } from './Boolean'
import {
  type ComputedBranchHelperResult,
  computeBranchOriginalFormula,
  computeBranchValue,
} from './Formula'

type OptionsPropertyConfig = {
  afterHandle?: ((value: string) => string) | null
  handleAsText?: boolean
} & (
  | { type: 'value'; keys: Readonly<Record<'positive' | 'negative', string>> }
  | { type?: 'auto' | 'normal' | 'boolean'; keys: Readonly<Record<string, string>> }
)

export interface OptionsPropertyMap {
  [key: string]: OptionsPropertyConfig
}

export type OptionsPropertyResults<PropertyMap extends OptionsPropertyMap> = {
  [key in keyof PropertyMap]: SkillBranchResult
}

export function handleOptionsProperties<PropertyMap extends OptionsPropertyMap>(
  helper: ComputedBranchHelperResult,
  properties: Map<string, string>,
  propertyMap: PropertyMap
): OptionsPropertyResults<PropertyMap> {
  const { t } = Grimoire.i18n
  const { branchItem } = helper
  const results = {} as Record<keyof PropertyMap, SkillBranchResult>

  ;(Object.keys(propertyMap) as (keyof PropertyMap)[]).forEach(propertyKey => {
    const { type = 'auto', keys, afterHandle } = propertyMap[propertyKey]
    const value = properties.get(propertyKey as string)
    if (!value) {
      return
    }

    let resultValue = value
    let displayValue: string
    let originalFormulaValue: string | undefined
    let originalFormulaDisplayValue: string | undefined
    if (type === 'value') {
      const translateValue = (formulaValue: string) => {
        const sign =
          isNumberString(formulaValue) && parseFloat(formulaValue) < 0 ? 'negative' : 'positive'
        const normalizedValue = sign === 'negative' ? -1 * parseFloat(formulaValue) : formulaValue
        return t(keys[sign], { value: normalizedValue.toString() })
      }
      resultValue = computeBranchValue(value, helper)
      originalFormulaValue = computeBranchOriginalFormula(value, helper)
      displayValue = translateValue(resultValue)
      originalFormulaDisplayValue = translateValue(originalFormulaValue)
    } else {
      const normalizedValue =
        type === 'auto' || type === 'boolean' ? normalizeBooleanProperty(value) : value
      const key = lookupTranslationKey(keys, normalizedValue)
      const translatedValue = key ? t(key) : value
      displayValue = afterHandle ? afterHandle(translatedValue) : translatedValue
    }

    const result = SkillBranchResult.create(
      ResultContainerTypes.String,
      branchItem,
      propertyKey as string,
      value,
      resultValue
    )
    if (originalFormulaValue !== undefined) {
      result.initOriginalFormula(originalFormulaValue, helper.showOriginalFormula)
    }
    result.initDisplayValue(displayValue, originalFormulaDisplayValue)
    results[propertyKey] = result
  })

  return results
}

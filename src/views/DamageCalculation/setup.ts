import { storeToRefs } from 'pinia'
import { type Ref, computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useDamageCalculationStore } from '@/stores/views/damage-calculation'
import { setupCalculationExpectedResult } from '@/stores/views/damage-calculation/setup'

import { useNotify } from '@/shared/composables/Notify'
import { numberToFixed } from '@/shared/utils/number'

import {
  CalcItemContainer,
  type CalcStructExpression,
  type CalcStructItem,
  Calculation,
  CalculationContainerIds,
  CalculationItemIds,
  isCalcStructItem,
} from '@/lib/Damage/DamageCalculation'

import { calcStructDisplay, calcStructDisplayCritical, containerTitleKeys } from './consts'

interface CalcModeItem {
  id: 'common' | 'critical'
  calcStruct: CalcStructExpression
  outsideItems: CalculationContainerIds[]
}

interface FormulaOperand {
  id: CalculationContainerIds
  operator: '' | '+' | '×'
  open: string
  close: string
}

export interface FormulaTerm extends FormulaOperand {
  title: string
  value: string
  container: CalcItemContainer
  editableContainers: CalcItemContainer[]
  inactive: boolean
}

// Keep operators and parentheses with their operand when the formula wraps.
function formulaOperands(
  node: CalcStructItem,
  parentOperator: FormulaOperand['operator'] = ''
): FormulaOperand[] {
  if (typeof node === 'string') {
    return [{ id: node, operator: '', open: '', close: '' }]
  }

  const operator = node.operator.startsWith('+') ? '+' : '×'
  const children =
    'left' in node
      ? [node.left, node.right]
      : node.operator === '+++'
        ? node.list
        : node.list.filter(isCalcStructItem)
  const operands = children.flatMap((child, index) => {
    const group = formulaOperands(child, operator)
    if (index && group.length) {
      group[0].operator = operator
    }
    return group
  })

  if (parentOperator === '×' && operator === '+' && operands.length) {
    operands[0].open += '('
    operands[operands.length - 1].close += ')'
  }
  return operands
}

export function setupFormula(calculation: Ref<Calculation>, mode: Ref<CalcModeItem>) {
  const { t } = useI18n()
  const operands = computed<FormulaOperand[]>(() => formulaOperands(mode.value.calcStruct))
  const titles: Partial<Record<CalculationContainerIds, string>> = containerTitleKeys

  const describe = (operand: FormulaOperand): FormulaTerm => {
    const container = calculation.value.containers.get(operand.id)!
    const { base } = container
    const result = container.result()
    const value = base.floorResult ? result : numberToFixed(result, 2)
    const title = titles[operand.id]
    // In critical mode, critical damage already has its own editor in the formula.
    const editableContainers = base.isVirtual
      ? base.references
          .filter(id => !operands.value.some(term => term.id === id))
          .map(id => calculation.value.containers.get(id)!)
      : [container]

    return {
      ...operand,
      title: title ? t(title) : operand.id,
      value: String(value) + (base.isMultiplier ? '%' : ''),
      container,
      editableContainers,
      inactive:
        container.hidden || !container.enabled || !editableContainers.some(item => item.enabled),
    }
  }

  const terms = computed<FormulaTerm[]>(() => operands.value.map(describe))
  const outside = computed<FormulaTerm[]>(() =>
    mode.value.outsideItems.map(id => describe({ id, operator: '', open: '', close: '' }))
  )

  return { terms, outside }
}

const setupCalcMode = () => {
  const calcModeList: CalcModeItem[] = [
    {
      id: 'common',
      calcStruct: calcStructDisplay,
      outsideItems: [CalculationContainerIds.BaseTwoHanded],
    },
    {
      id: 'critical',
      calcStruct: calcStructDisplayCritical,
      outsideItems: [CalculationContainerIds.Critical_Accuracy_Stability],
    },
  ]
  const currentCalcModeId = ref('common')
  const selectCalcMode = (id: string) => (currentCalcModeId.value = id)
  const calcMode = computed<CalcModeItem>(() =>
    calcModeList.find(item => item.id === currentCalcModeId.value)!
  )

  return {
    calcModeList,
    calcMode,
    selectCalcMode,
  }
}

const setupCalculationStoreState = () => {
  const store = useDamageCalculationStore()
  const { calculations, currentCalculation } = storeToRefs(store)

  return {
    calculations: calculations as Ref<Calculation[]>,
    currentCalculation: currentCalculation as Ref<Calculation>,
  }
}

const setupCalculationStore = () => {
  const store = useDamageCalculationStore()
  const notify = useNotify()
  const { t } = useI18n()

  const { calculations, currentCalculation } = setupCalculationStoreState()

  const removeCurrentCalculation = () => {
    if (calculations.value.length === 1) {
      notify.warning(t('damage-calculation.tips.at-least-one-build'))
      return
    }
    const calculation = currentCalculation.value
    store.removeCalculation(calculation)
    notify.undo(
      t('damage-calculation.tips.removed-build-success', {
        name: calculation.name,
      }),
      {
        label: t('global.recovery'),
        onUndo: () => store.appendCalculation(calculation),
      }
    )
  }

  const copyCurrentCalculation = () => {
    const calculation = currentCalculation.value.clone()
    store.appendCalculation(calculation)
  }

  const calculationItems = computed<{ index: number; name: string }[]>(() =>
    calculations.value.map((calc, index) => ({
      index,
      name: calc.name || t('damage-calculation.build') + ' ' + (index + 1),
    }))
  )

  return {
    calculations,
    currentCalculation,
    calculationItems,

    removeCurrentCalculation,
    copyCurrentCalculation,
  }
}

const setupExpectedResults = (calculation: Ref<Calculation>) => {
  const { baseResultCritical, baseResultWithoutCritical, expectedResult } =
    setupCalculationExpectedResult(calculation)

  const getStability = () =>
    calculation.value.containers
      .get(CalculationContainerIds.Stability)!
      .getItemValue(CalculationItemIds.Stability)

  const expectedResultMax = computed(() => Math.floor(baseResultCritical.value))
  const expectedResultMin = computed(() =>
    Math.floor((baseResultWithoutCritical.value * getStability()) / 100)
  )
  const expectedResultGrazeMin = computed(() =>
    Math.floor((baseResultWithoutCritical.value * getStability()) / 200)
  )

  const stabilityResult = computed(() => ({
    min: expectedResultMin.value,
    max: expectedResultMax.value,
  }))
  const stabilityResultGraze = computed(() => ({
    min: expectedResultGrazeMin.value,
    max: expectedResultMax.value,
  }))

  return {
    expectedResult,
    stabilityResult,
    stabilityResultGraze,
  }
}

type ResultModeIdStability = 'stability' | 'stability-with-graze'
type ResultModeIdExpected = 'expected'
type ResultModeId = ResultModeIdStability | ResultModeIdExpected
interface ResultModeItem<Id extends ResultModeId = ResultModeId> {
  id: Id
  icon: string
  value: Id extends ResultModeIdExpected
    ? number
    : {
        min: number
        max: number
      }
}

const setupResultMode = (calculation: Ref<Calculation>) => {
  const { expectedResult, stabilityResult, stabilityResultGraze } =
    setupExpectedResults(calculation)

  const resultModeId = ref<ResultModeId>('expected')

  const selectResultMode = (modeId: ResultModeId) => {
    resultModeId.value = modeId
  }

  const resultModeList = computed<ResultModeItem[]>(() => {
    return [
      {
        id: 'stability',
        icon: 'lucide:angle',
        value: stabilityResult.value,
      },
      {
        id: 'stability-with-graze',
        icon: 'lucide:angle',
        value: stabilityResultGraze.value,
      },
      {
        id: 'expected',
        icon: 'lucide:star',
        value: expectedResult.value,
      },
    ]
  })
  const resultMode = computed<ResultModeItem>(() =>
    resultModeList.value.find(item => item.id === resultModeId.value)!
  )

  return {
    expectedResult,
    resultMode,
    resultModeList,
    selectResultMode,
  }
}

const setupCalculationCalcOptions = (calculation: Ref<Calculation>) => {
  const options = [
    {
      containerId: CalculationContainerIds.DamageType,
    },
  ]

  const calculationContainerOptions = computed(() => {
    return options.map(item => {
      const container = calculation.value.containers.get(item.containerId) as CalcItemContainer
      return {
        container,
        containerItems: Array.from(container.items.values()),
      }
    })
  })

  return {
    calculationContainerOptions,
  }
}

export {
  setupCalcMode,
  setupCalculationStoreState,
  setupCalculationStore,
  setupExpectedResults,
  setupResultMode,
  setupCalculationCalcOptions,
}

export type { ResultModeIdStability, ResultModeIdExpected, ResultModeItem, CalcModeItem }

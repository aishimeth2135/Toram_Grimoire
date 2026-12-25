import {
  type CalcStructExpression,
  CalculationContainerIds,
  damageItemTitleKeys,
} from '@/lib/Damage/DamageCalculation'

export { calcStructCritical as calcStructDisplayCritical } from '@/stores/views/damage-calculation/consts'

const calcStructDisplay: CalcStructExpression = {
  id: 'display',
  operator: '*',
  left: {
    operator: '+++',
    list: [
      {
        operator: '*',
        left: {
          operator: '+++',
          list: [
            CalculationContainerIds.Base,
            CalculationContainerIds.BaseDualSword,
            CalculationContainerIds.LevelDifference,
          ],
        },
        right: CalculationContainerIds.TargetResistance,
      },
      {
        operator: '*',
        left: CalculationContainerIds.TargetDefBase,
        right: CalculationContainerIds.Pierce,
      },
      CalculationContainerIds.SkillConstant,
      CalculationContainerIds.UnsheatheAttackConstant,
      CalculationContainerIds.OtherConstant,
    ],
  },
  right: {
    operator: '***',
    list: [
      CalculationContainerIds.Critical_Accuracy_Stability,
      CalculationContainerIds.StrongerAgainstElement,
      CalculationContainerIds.SkillMultiplier,
      CalculationContainerIds.UnsheatheAttackMultiplier,
      CalculationContainerIds.Proration,
      CalculationContainerIds.ComboMultiplier,
      CalculationContainerIds.RangeDamage,
      CalculationContainerIds.OtherMultiplier,
    ],
  },
}

export { calcStructDisplay }

export const containerTitleKeys = {
  [CalculationContainerIds.Base]: 'damage-calculation.container-titles.base',
  [CalculationContainerIds.BaseDualSword]: 'damage-calculation.container-titles.dual-sword',
  [CalculationContainerIds.BaseTwoHanded]: 'damage-calculation.container-titles.two-handed',
  [CalculationContainerIds.TargetResistance]: 'damage-calculation.container-titles.resistance',
  [CalculationContainerIds.LevelDifference]: 'damage-calculation.container-titles.level-difference',
  [CalculationContainerIds.TargetDefBase]: 'damage-calculation.container-titles.defense',
  [CalculationContainerIds.Pierce]: 'damage-calculation.container-titles.pierce',
  [CalculationContainerIds.SkillConstant]: damageItemTitleKeys.skill_constant,
  [CalculationContainerIds.UnsheatheAttackConstant]: damageItemTitleKeys.unsheathe_attack_constant,
  [CalculationContainerIds.OtherConstant]: 'damage-calculation.container-titles.other-constant',
  [CalculationContainerIds.SkillMultiplier]: damageItemTitleKeys.skill_multiplier,
  [CalculationContainerIds.CriticalDamage]: damageItemTitleKeys.critical_damage,
  [CalculationContainerIds.Critical_Accuracy_Stability]:
    'damage-calculation.container-titles.critical-accuracy-stability',
  [CalculationContainerIds.RangeDamage]: 'damage-calculation.container-titles.range',
  [CalculationContainerIds.UnsheatheAttackMultiplier]:
    damageItemTitleKeys.unsheathe_attack_multiplier,
  [CalculationContainerIds.StrongerAgainstElement]: 'damage-calculation.container-titles.element',
  [CalculationContainerIds.Proration]: 'damage-calculation.container-titles.proration',
  [CalculationContainerIds.ComboMultiplier]: 'damage-calculation.container-titles.combo',
  [CalculationContainerIds.OtherMultiplier]: 'damage-calculation.container-titles.other-multiplier',
} as const satisfies Partial<Record<CalculationContainerIds, string>>

import Grimoire from '@/shared/Grimoire'

import { type SkillSelfBuff, parseSkillSelfBuffs } from '@/lib/Skill/Properties'
import { SkillBranchNames } from '@/lib/Skill/Skill'
import { SkillBranchItemSuffix, SkillComputingContainer } from '@/lib/Skill/SkillComputing'

import type { HandleBranchTextPropsMap, HandleBranchValuePropsMap } from '../compute'
import { damageOptionKeys } from '../translationKeys/damage'
import {
  type HandleBranchLangPropsMap,
  type HandleDisplayDataOptionFilters,
  cloneBranchProps,
  handleDisplayData,
} from './handle'
import MapContainer from './handle/MapContainer'

const selfBuffKeys = {
  guaranteed_critical: 'skill-query.branch.damage:extra.self_buffs.guaranteed_critical',
  guaranteed_hit: 'skill-query.branch.damage:extra.self_buffs.guaranteed_hit',
} as const satisfies { [K in SkillSelfBuff]: `skill-query.branch.damage:extra.self_buffs.${K}` }

export default function ExtraHandler<BranchItem extends SkillBranchItemSuffix>(
  computing: SkillComputingContainer,
  branchItem: BranchItem
) {
  const { t } = Grimoire.i18n

  const defaultCondition =
    branchItem.mainBranch.isA(SkillBranchNames.Damage) && branchItem.stats.length > 0
      ? t('skill-query.branch.damage:extra.condition-default-value')
      : t('skill-query.branch.global-suffix.extra.condition-default-value')
  const props = cloneBranchProps(branchItem, {
    condition:
      branchItem.prop('type') === 'normal'
        ? defaultCondition
        : t('skill-query.branch.global-suffix.extra.condition-next-default-value'),
  })

  const mainBranch = branchItem.mainBranch
  const filters = new MapContainer<HandleDisplayDataOptionFilters>()
  const valuePropsMap = new MapContainer<HandleBranchValuePropsMap>()
  const textPropsMap = new MapContainer<HandleBranchTextPropsMap>()
  const langs: HandleBranchLangPropsMap = {}
  const pureValues = []

  if (mainBranch.isA(SkillBranchNames.Damage)) {
    parseSkillSelfBuffs(branchItem.prop('self_buffs')).forEach(buff => {
      const key = `self_buffs/${buff}`
      props.set(key, t(selfBuffKeys[buff]))
      textPropsMap.append(key)
    })
    pureValues.push('ailment_name')
    valuePropsMap.set('ailment_chance', '%')
    filters.set('ailment_name', value => !!value)

    filters.set('caption', value => !!value)
    filters.set('element', value => !!value && value !== 'none')
    textPropsMap.append('caption', 'condition')
    langs.element = { keys: damageOptionKeys.element }

    filters.set('dual_element', value => !!value && value !== 'none')
    langs.dual_element = { keys: damageOptionKeys.dual_element }
  } else if (
    [
      SkillBranchNames.Effect,
      SkillBranchNames.Next,
      SkillBranchNames.Passive,
      SkillBranchNames.Heal,
    ].some(kind => mainBranch.isA(kind))
  ) {
    filters.set('caption', value => !!value)
    textPropsMap.append('caption', 'condition')
  }

  return handleDisplayData(computing, branchItem, props, {
    values: valuePropsMap.value,
    texts: textPropsMap.value,
    filters: filters.value,
    langs,
    pureValues,
    pureDatas: ['target'],
  })
}

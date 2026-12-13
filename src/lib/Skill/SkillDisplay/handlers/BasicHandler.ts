import {
  SkillBranchItem,
  SkillComputingContainer,
  isSkillRangeKeyword,
} from '@/lib/Skill/SkillComputing'

import type { HandleBranchValuePropsMap } from '../compute'
import { basicOptionKeys, basicTitleKeys } from '../translationKeys/basic'
import {
  type HandleBranchLangPropsMap,
  type HandleDisplayDataOptionFilters,
  cloneBranchProps,
  handleDisplayData,
} from './handle'
import MapContainer from './handle/MapContainer'

export default function BasicHandler<BranchItem extends SkillBranchItem>(
  computing: SkillComputingContainer,
  branchItem: BranchItem
) {
  const props = cloneBranchProps(branchItem)

  const filters = new MapContainer<HandleDisplayDataOptionFilters>({
    mp_cost: value => !!value,
    range: value => !!value,
    skill_type: value => !!value,
    in_combo: value => !!value,
    action_time: value => !!value,
    casting_time: value => !!value,
  })
  const valuePropsMap = new MapContainer<HandleBranchValuePropsMap>({
    casting_time: 's',
  })
  const langs: HandleBranchLangPropsMap = {
    skill_type: { keys: basicOptionKeys.skill_type, type: 'normal' },
    in_combo: { keys: basicOptionKeys.in_combo, type: 'normal' },
    action_time: { keys: basicOptionKeys.action_time, type: 'normal' },
  }

  if (props.get('mp_cost') !== '0') {
    valuePropsMap.append('mp_cost')
  } else {
    langs.mp_cost = { keys: basicOptionKeys.mp_cost, type: 'normal' }
  }
  if (isSkillRangeKeyword(props.get('range') ?? '')) {
    langs.range = { keys: basicOptionKeys.range }
  } else {
    valuePropsMap.set('range', 'm')
  }

  return handleDisplayData(computing, branchItem, props, {
    values: valuePropsMap.value,
    langs,
    filters: filters.value,
    titles: basicTitleKeys,
  })
}

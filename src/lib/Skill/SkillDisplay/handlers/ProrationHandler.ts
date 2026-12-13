import {
  type SkillBranchItemBaseChilds,
  SkillComputingContainer,
  resolveProrationValue,
} from '@/lib/Skill/SkillComputing'

import { prorationOptionKeys, prorationTitleKeys } from '../translationKeys/proration'
import { type HandleBranchLangPropsMap, cloneBranchProps, handleDisplayData } from './handle'

export default function ProrationHandler<BranchItem extends SkillBranchItemBaseChilds>(
  computing: SkillComputingContainer,
  branchItem: BranchItem
) {
  const props = cloneBranchProps(branchItem)
  props.set('proration', resolveProrationValue(props))
  const langs: HandleBranchLangPropsMap = {
    damage: { keys: prorationOptionKeys.damage },
    proration: { keys: prorationOptionKeys.proration },
  }

  return handleDisplayData(computing, branchItem, props, {
    langs,
    titles: prorationTitleKeys,
    sources:
      branchItem.prop('proration') === 'auto'
        ? {
            proration: [
              { branch: branchItem, key: 'proration' },
              { branch: branchItem, key: 'damage' },
            ],
          }
        : {},
  })
}

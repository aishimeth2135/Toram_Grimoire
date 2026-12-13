import Grimoire from '@/shared/Grimoire'

import { SkillBranchNames } from '@/lib/Skill/Skill'
import {
  SkillBranchItem,
  type SkillBuffs,
  SkillComputingContainer,
} from '@/lib/Skill/SkillComputing'

import type { HandleBranchTextPropsMap, HandleBranchValuePropsMap } from '../compute'
import {
  type HandleBranchLangPropsMap,
  type HandleDisplayDataOptionFilters,
  cloneBranchProps,
  handleDisplayData,
} from './handle'
import MapContainer from './handle/MapContainer'

const buffKeys = {
  guaranteed_critical: 'skill-query.branch.effect.buffs.guaranteed_critical',
  mp_cost_half: 'skill-query.branch.effect.buffs.mp_cost_half',
} as const satisfies { [K in SkillBuffs]: `skill-query.branch.effect.buffs.${K}` }

export default function EffectHandler<BranchItem extends SkillBranchItem>(
  computing: SkillComputingContainer,
  branchItem: BranchItem
) {
  const { t } = Grimoire.i18n

  const props = cloneBranchProps(branchItem, {
    name: t('skill-query.branch.effect.base-name'),
  })

  const valuePropsMap = new MapContainer<HandleBranchValuePropsMap>({
    radius: 'm',
    duration: {
      message: {
        id: 'skill-query.branch.duration-caption',
        param: 'duration',
      },
    },
  })
  const textPropsMap = new MapContainer<HandleBranchTextPropsMap>([
    'caption',
    'condition',
    'end_condition',
  ])

  if (branchItem.isA(SkillBranchNames.Buff)) {
    branchItem.buffs?.items.forEach(buff => {
      const key = `buffs/${buff}`
      props.set(key, t(buffKeys[buff]))
      textPropsMap.append(key)
    })
  }

  const filters = new MapContainer<HandleDisplayDataOptionFilters>({
    caption: value => !!value,
    condition: value => value !== 'none',
    end_condition: value => !!value,
    type: value => value !== 'none',
    is_place: value => value !== '0',
    duration: value => value !== '0',
    target: value => !!value,
  })

  const langAttrsMap = new MapContainer<HandleBranchLangPropsMap>(['is_place', 'type'])
  if (['auto', 'hit'].includes(props.get('condition')!)) {
    textPropsMap.remove('condition')
    if (props.get('condition') === 'auto' && branchItem.isExactly(SkillBranchNames.Next)) {
      props.set('condition', '@next')
    }
    langAttrsMap.append('condition')
  }

  const pureDatas = ['name', 'target']

  return handleDisplayData(computing, branchItem, props, {
    values: valuePropsMap.value,
    texts: textPropsMap.value,
    langs: langAttrsMap.value,
    filters: filters.value,
    pureDatas,
  })
}

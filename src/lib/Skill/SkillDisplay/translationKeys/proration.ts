import type { OptionKeys, TitleKeys } from './types'

interface ProrationOptions {
  damage: 'physical' | 'magic' | 'normal_attack' | 'none'
  proration: 'physical' | 'magic' | 'normal_attack' | 'none'
}

export const prorationOptionKeys = {
  damage: {
    physical: 'skill-query.branch.proration.damage.physical',
    magic: 'skill-query.branch.proration.damage.magic',
    normal_attack: 'skill-query.branch.proration.damage.normal_attack',
    none: 'skill-query.branch.proration.damage.none',
  },
  proration: {
    physical: 'skill-query.branch.proration.proration.physical',
    magic: 'skill-query.branch.proration.proration.magic',
    normal_attack: 'skill-query.branch.proration.proration.normal_attack',
    none: 'skill-query.branch.proration.proration.none',
  },
} as const satisfies OptionKeys<'proration', ProrationOptions>

export const prorationTitleKeys = {
  damage: 'skill-query.branch.proration.damage: title',
  proration: 'skill-query.branch.proration.proration: title',
} as const satisfies TitleKeys<'proration', 'damage' | 'proration'>

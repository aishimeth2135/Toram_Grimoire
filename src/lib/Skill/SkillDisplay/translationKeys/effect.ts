import type { OptionKeys } from './types'

interface EffectOptions {
  is_place: 'true'
  type: 'self' | 'party' | 'aura' | 'circle' | 'target'
  condition: 'auto' | 'hit' | '@next'
}

export const effectOptionKeys = {
  is_place: {
    true: 'skill-query.branch.effect.is_place.true',
  },
  type: {
    self: 'skill-query.branch.effect.type.self',
    party: 'skill-query.branch.effect.type.party',
    aura: 'skill-query.branch.effect.type.aura',
    circle: 'skill-query.branch.effect.type.circle',
    target: 'skill-query.branch.effect.type.target',
  },
  condition: {
    'auto': 'skill-query.branch.effect.condition.auto',
    'hit': 'skill-query.branch.effect.condition.hit',
    '@next': 'skill-query.branch.effect.condition.@next',
  },
} as const satisfies OptionKeys<'effect', EffectOptions>

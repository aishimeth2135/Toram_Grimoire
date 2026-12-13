import type { OptionKeys } from './types'

interface HealOptions {
  type: 'hp' | 'mp'
}

export const healOptionKeys = {
  type: {
    hp: 'skill-query.branch.heal.type.hp',
    mp: 'skill-query.branch.heal.type.mp',
  },
} as const satisfies OptionKeys<'heal', HealOptions>

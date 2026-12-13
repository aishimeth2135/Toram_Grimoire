import type { RegistletCategoryIds } from './enums'

export const registletCategoryKeys = {
  stat: 'registlet-query.category.stat',
  skill: 'registlet-query.category.skill',
  special: 'registlet-query.category.special',
} as const satisfies { [K in RegistletCategoryIds]: `registlet-query.category.${K}` }

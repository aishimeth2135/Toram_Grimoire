import type { OptionKeys, TitleKeys } from './types'

type Offset = 'start_position_offsets' | 'end_position_offsets'

type AreaOptions = Record<Offset, 'positive' | 'negative'> & {
  effective_area: 'circle' | 'line' | 'sector'
}

export const damageAreaKeys = {
  effective_area: {
    circle: 'skill-query.branch.damage.effective_area.circle',
    line: 'skill-query.branch.damage.effective_area.line',
    sector: 'skill-query.branch.damage.effective_area.sector',
  },
  start_position_offsets: {
    positive: 'skill-query.branch.damage.start_position_offsets.positive',
    negative: 'skill-query.branch.damage.start_position_offsets.negative',
  },
  end_position_offsets: {
    positive: 'skill-query.branch.damage.end_position_offsets.positive',
    negative: 'skill-query.branch.damage.end_position_offsets.negative',
  },
} as const satisfies OptionKeys<'damage', AreaOptions>

const effectShapeKeys = {
  circle: 'skill-query.branch.effect.effective_area.circle',
} as const satisfies OptionKeys<'effect', { effective_area: 'circle' }>['effective_area']

const healShapeKeys = {
  circle: 'skill-query.branch.heal.effective_area.circle',
} as const satisfies OptionKeys<'heal', { effective_area: 'circle' }>['effective_area']

export const damageTitleKeys = {
  effective_area: 'skill-query.branch.damage.effective_area: title',
  radius: 'skill-query.branch.damage.radius: title',
  move_distance: 'skill-query.branch.damage.move_distance: title',
  angle: 'skill-query.branch.damage.angle: title',
  start_position_offsets: 'skill-query.branch.damage.start_position_offsets: title',
  end_position_offsets: 'skill-query.branch.damage.end_position_offsets: title',
} as const satisfies TitleKeys<
  'damage',
  | 'effective_area'
  | 'radius'
  | 'move_distance'
  | 'angle'
  | 'start_position_offsets'
  | 'end_position_offsets'
>

export const effectTitleKeys = {
  effective_area: 'skill-query.branch.effect.effective_area: title',
  radius: 'skill-query.branch.effect.radius: title',
  angle: 'skill-query.branch.effect.angle: title',
} as const satisfies TitleKeys<'effect', 'effective_area' | 'radius' | 'angle'>

export const healTitleKeys = {
  effective_area: 'skill-query.branch.heal.effective_area: title',
  radius: 'skill-query.branch.heal.radius: title',
} as const satisfies TitleKeys<'heal', 'effective_area' | 'radius'>

// Keep branch-specific labels and reuse shared geometry terms for the other fields.
export const areaTranslations = {
  damage: { shapes: damageAreaKeys.effective_area, titles: damageTitleKeys },
  effect: {
    shapes: { ...damageAreaKeys.effective_area, ...effectShapeKeys },
    titles: { ...damageTitleKeys, ...effectTitleKeys },
  },
  heal: { shapes: healShapeKeys, titles: healTitleKeys },
}

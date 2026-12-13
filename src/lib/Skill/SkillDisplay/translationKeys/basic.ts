import type { OptionKeys, TitleKeys } from './types'

interface BasicOptions {
  skill_type: 'instant' | 'casting' | 'charging' | 'passive' | 'extra'
  in_combo: '0' | '1' | 'not_lead'
  action_time:
    'very_slow' | 'slow' | 'little_slow' | 'normal' | 'little_fast' | 'fast' | 'very_fast'
  mp_cost: '0'
  range: 'no_limit' | 'main' | 'magic_device' | 'katana' | 'knuckle'
}

export const basicOptionKeys = {
  skill_type: {
    instant: 'skill-query.branch.basic.skill_type.instant',
    casting: 'skill-query.branch.basic.skill_type.casting',
    charging: 'skill-query.branch.basic.skill_type.charging',
    passive: 'skill-query.branch.basic.skill_type.passive',
    extra: 'skill-query.branch.basic.skill_type.extra',
  },
  in_combo: {
    '0': 'skill-query.branch.basic.in_combo.0',
    '1': 'skill-query.branch.basic.in_combo.1',
    'not_lead': 'skill-query.branch.basic.in_combo.not_lead',
  },
  action_time: {
    very_slow: 'skill-query.branch.basic.action_time.very_slow',
    slow: 'skill-query.branch.basic.action_time.slow',
    little_slow: 'skill-query.branch.basic.action_time.little_slow',
    normal: 'skill-query.branch.basic.action_time.normal',
    little_fast: 'skill-query.branch.basic.action_time.little_fast',
    fast: 'skill-query.branch.basic.action_time.fast',
    very_fast: 'skill-query.branch.basic.action_time.very_fast',
  },
  mp_cost: {
    '0': 'skill-query.branch.basic.mp_cost.0',
  },
  range: {
    no_limit: 'skill-query.branch.basic.range.no_limit',
    main: 'skill-query.branch.basic.range.main',
    magic_device: 'skill-query.branch.basic.range.magic_device',
    katana: 'skill-query.branch.basic.range.katana',
    knuckle: 'skill-query.branch.basic.range.knuckle',
  },
} as const satisfies OptionKeys<'basic', BasicOptions>

export const basicTitleKeys = {
  mp_cost: 'skill-query.branch.basic.mp_cost: title',
  range: 'skill-query.branch.basic.range: title',
  skill_type: 'skill-query.branch.basic.skill_type: title',
  in_combo: 'skill-query.branch.basic.in_combo: title',
  action_time: 'skill-query.branch.basic.action_time: title',
  casting_time: 'skill-query.branch.basic.casting_time: title',
} as const satisfies TitleKeys<
  'basic',
  'mp_cost' | 'range' | 'skill_type' | 'in_combo' | 'action_time' | 'casting_time'
>

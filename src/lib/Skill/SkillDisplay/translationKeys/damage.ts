import type { OptionKeys } from './types'

interface DamageOptions {
  'damage_type': 'physical' | 'magic'
  'type': 'AOE'
  'title': 'normal_attack'
  'element':
    | 'neutral'
    | 'fire'
    | 'water'
    | 'earth'
    | 'wind'
    | 'light'
    | 'dark'
    | 'one_hand_sword'
    | 'arrow'
    | 'against'
  'dual_element': 'one_hand_sword' | 'arrow' | 'magic_device'
  'range_damage': 'true' | 'false' | 'long' | 'short' | 'both' | 'none'
  'unsheathe_damage': 'true' | 'false' | 'none'
  'judgment': 'common' | 'separate'
  'frequency_judgment': 'single' | 'multiple'
  'is_place': 'true'
  'combo_rate': 'false'
  'base': 'atk' | 'matk' | '@custom.default' | '@custom.both' | '@custom.dual_sword'
  '@custom-base-caption': 'both' | 'dual_sword'
}

export const damageOptionKeys = {
  'damage_type': {
    physical: 'skill-query.branch.damage.damage_type.physical',
    magic: 'skill-query.branch.damage.damage_type.magic',
  },
  'type': {
    AOE: 'skill-query.branch.damage.type.AOE',
  },
  'title': {
    normal_attack: 'skill-query.branch.damage.title.normal_attack',
  },
  'element': {
    neutral: 'skill-query.branch.damage.element.neutral',
    fire: 'skill-query.branch.damage.element.fire',
    water: 'skill-query.branch.damage.element.water',
    earth: 'skill-query.branch.damage.element.earth',
    wind: 'skill-query.branch.damage.element.wind',
    light: 'skill-query.branch.damage.element.light',
    dark: 'skill-query.branch.damage.element.dark',
    one_hand_sword: 'skill-query.branch.damage.element.one_hand_sword',
    arrow: 'skill-query.branch.damage.element.arrow',
    against: 'skill-query.branch.damage.element.against',
  },
  'dual_element': {
    one_hand_sword: 'skill-query.branch.damage.dual_element.one_hand_sword',
    arrow: 'skill-query.branch.damage.dual_element.arrow',
    magic_device: 'skill-query.branch.damage.dual_element.magic_device',
  },
  'range_damage': {
    true: 'skill-query.branch.damage.range_damage.true',
    false: 'skill-query.branch.damage.range_damage.false',
    long: 'skill-query.branch.damage.range_damage.long',
    short: 'skill-query.branch.damage.range_damage.short',
    both: 'skill-query.branch.damage.range_damage.both',
    none: 'skill-query.branch.damage.range_damage.none',
  },
  'unsheathe_damage': {
    true: 'skill-query.branch.damage.unsheathe_damage.true',
    false: 'skill-query.branch.damage.unsheathe_damage.false',
    none: 'skill-query.branch.damage.unsheathe_damage.none',
  },
  'judgment': {
    common: 'skill-query.branch.damage.judgment.common',
    separate: 'skill-query.branch.damage.judgment.separate',
  },
  'frequency_judgment': {
    single: 'skill-query.branch.damage.frequency_judgment.single',
    multiple: 'skill-query.branch.damage.frequency_judgment.multiple',
  },
  'is_place': {
    true: 'skill-query.branch.damage.is_place.true',
  },
  'combo_rate': {
    false: 'skill-query.branch.damage.combo_rate.false',
  },
  'base': {
    'atk': 'skill-query.branch.damage.base.atk',
    'matk': 'skill-query.branch.damage.base.matk',
    '@custom.default': 'skill-query.branch.damage.base.@custom.default',
    '@custom.both': 'skill-query.branch.damage.base.@custom.both',
    '@custom.dual_sword': 'skill-query.branch.damage.base.@custom.dual_sword',
  },
  '@custom-base-caption': {
    both: 'skill-query.branch.damage.@custom-base-caption.both',
    dual_sword: 'skill-query.branch.damage.@custom-base-caption.dual_sword',
  },
} as const satisfies OptionKeys<'damage', DamageOptions>

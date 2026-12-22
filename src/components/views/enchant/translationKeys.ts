import type { EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'

export const enchantEquipmentKeys = {
  'main-weapon': 'enchant-simulator.equipment-types.main-weapon',
  'body-armor': 'enchant-simulator.equipment-types.body-armor',
  'main-weapon_original-element': 'enchant-simulator.equipment-types.main-weapon_original-element',
} as const satisfies {
  [
    K in EnchantEquipmentTypes | 'main-weapon_original-element'
  ]: `enchant-simulator.equipment-types.${K}`
}

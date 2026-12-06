import { MaterialTypes } from '@/lib/Items/enums'

import type { EnchantCategoryDefinition } from './Enchant/EnchantBase'
import { EnchantItemExtraOptions } from './Enchant/enums'

export const enchantDefinitions: readonly EnchantCategoryDefinition[] = [
  {
    id: 'attributes',
    items: [
      {
        baseId: 'str',
        materialPointType: MaterialTypes.Beast,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
      {
        baseId: 'dex',
        materialPointType: MaterialTypes.Medicine,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
      {
        baseId: 'int',
        materialPointType: MaterialTypes.Wood,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
      {
        baseId: 'agi',
        materialPointType: MaterialTypes.Cloth,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
      {
        baseId: 'vit',
        materialPointType: MaterialTypes.Metal,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
    ],
  },
  {
    id: 'hp-mp',
    items: [
      {
        baseId: 'max_hp',
        materialPointType: MaterialTypes.Metal,
        constant: {
          potential: 3,
          baseLimit: 20,
          extraLimitDivisor: 10,
          unitValue: 10,
          advancedUnitValue: 160,
        },
        multiplier: { potential: 10, extraLimitDivisor: 30 },
      },
      {
        baseId: 'max_mp',
        materialPointType: MaterialTypes.Wood,
        constant: {
          potential: 6,
          baseLimit: 15,
          extraLimitDivisor: 20,
          stopNegativeLimitGrowthAt200: true,
          unitValue: 10,
        },
      },
      {
        baseId: 'natural_hp_regen',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 10 },
        multiplier: { potential: 10 },
      },
      {
        baseId: 'natural_mp_regen',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 10, extraLimitDivisor: 20 },
        multiplier: { potential: 20 },
      },
    ],
  },
  {
    id: 'attack',
    items: [
      {
        baseId: 'atk',
        materialPointType: MaterialTypes.Beast,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 3, baseLimit: 20, extraLimitDivisor: 10 },
        multiplier: { potential: 10, extraLimitDivisor: 20 },
      },
      {
        baseId: 'matk',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 3, baseLimit: 20, extraLimitDivisor: 10 },
        multiplier: { potential: 10, extraLimitDivisor: 20 },
      },
      {
        baseId: 'physical_pierce',
        materialPointType: MaterialTypes.Beast,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 20, extraLimitDivisor: 25 },
      },
      {
        baseId: 'magic_pierce',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 20, extraLimitDivisor: 25 },
      },
      {
        baseId: 'stability',
        materialPointType: MaterialTypes.Medicine,
        constant: { potential: 20, extraLimitDivisor: 60 },
      },
    ],
  },
  {
    id: 'defense',
    items: [
      {
        baseId: 'def',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 3,
          baseLimit: 20,
          extraLimitDivisor: 10,
          unitValue: 1,
          advancedUnitValue: 10,
        },
        multiplier: { potential: 10, extraLimitDivisor: 30 },
      },
      {
        baseId: 'mdef',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 3,
          baseLimit: 20,
          extraLimitDivisor: 10,
          unitValue: 1,
          advancedUnitValue: 10,
        },
        multiplier: { potential: 10, extraLimitDivisor: 30 },
      },
      {
        baseId: 'physical_resistance',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 10, extraLimitDivisor: 30 },
      },
      {
        baseId: 'magic_resistance',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 10, extraLimitDivisor: 30 },
      },
      {
        baseId: 'reduce_dmg_foe_epicenter',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 6,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 15,
        },
      },
      {
        baseId: 'reduce_player_epicenter',
        materialPointType: MaterialTypes.Metal,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 6,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 15,
        },
      },
      {
        baseId: 'reduce_dmg_straight_line',
        materialPointType: MaterialTypes.Beast,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 6,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 15,
        },
      },
      {
        baseId: 'reduce_dmg_charge',
        materialPointType: MaterialTypes.Beast,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 6,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 15,
        },
      },
      {
        baseId: 'reduce_dmg_meteor',
        materialPointType: MaterialTypes.Medicine,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 4,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 10,
        },
      },
      {
        baseId: 'reduce_dmg_bullet',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 4,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 10,
        },
      },
      {
        baseId: 'reduce_dmg_bowling',
        materialPointType: MaterialTypes.Wood,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 4,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 10,
        },
      },
      {
        baseId: 'reduce_dmg_floor',
        materialPointType: MaterialTypes.Medicine,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: {
          potential: 4,
          baseLimit: 0,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
          materialPointValue: 10,
        },
      },
    ],
  },
  {
    id: 'accuracy',
    items: [
      {
        baseId: 'accuracy',
        materialPointType: MaterialTypes.Medicine,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 10, extraLimitDivisor: 15, unitValue: 1, advancedUnitValue: 2 },
        multiplier: { potential: 20, extraLimitDivisor: 55 },
      },
    ],
  },
  {
    id: 'dodge',
    items: [
      {
        baseId: 'dodge',
        materialPointType: MaterialTypes.Cloth,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 10, extraLimitDivisor: 15, unitValue: 1, advancedUnitValue: 2 },
        multiplier: { potential: 20, extraLimitDivisor: 55 },
      },
    ],
  },
  {
    id: 'speed',
    items: [
      {
        baseId: 'aspd',
        materialPointType: MaterialTypes.Cloth,
        constant: {
          potential: 1,
          baseLimit: 20,
          extraLimitDivisor: 10,
          unitValue: 1,
          advancedUnitValue: 16,
          materialPointValue: 1.5,
        },
        multiplier: { potential: 1, baseLimit: 20, extraLimitDivisor: 55 },
      },
      {
        baseId: 'cspd',
        materialPointType: MaterialTypes.Medicine,
        constant: {
          potential: 1,
          baseLimit: 20,
          extraLimitDivisor: 10,
          unitValue: 1,
          advancedUnitValue: 16,
          materialPointValue: 1.5,
        },
        multiplier: { potential: 1, baseLimit: 20, extraLimitDivisor: 55 },
      },
    ],
  },
  {
    id: 'critical',
    items: [
      {
        baseId: 'critical_rate',
        materialPointType: MaterialTypes.Mana,
        constant: {
          potential: 1,
          baseLimit: 20,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
        },
        multiplier: {
          potential: 1,
          baseLimit: 20,
          extraLimitDivisor: 10,
          stopNegativeLimitGrowthAt200: true,
        },
      },
      {
        baseId: 'critical_damage',
        materialPointType: MaterialTypes.Mana,
        constant: {
          potential: 3,
          baseLimit: 20,
          extraLimitDivisor: 30,
          stopNegativeLimitGrowthAt200: true,
        },
        multiplier: { potential: 10, extraLimitDivisor: 55 },
      },
    ],
  },
  {
    id: 'element',
    items: [
      {
        baseId: 'stronger_against_fire',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'stronger_against_water',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'stronger_against_earth',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'stronger_against_wind',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'stronger_against_light',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'stronger_against_dark',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleArmorPotential,
        constant: { potential: 5, extraLimitDivisor: 30 },
      },
      {
        baseId: 'fire_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
      {
        baseId: 'water_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
      {
        baseId: 'earth_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
      {
        baseId: 'wind_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
      {
        baseId: 'light_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
      {
        baseId: 'dark_resistance',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.DoubleWeaponPotential,
        constant: { potential: 5, extraLimitDivisor: 15 },
      },
    ],
  },
  {
    id: 'special',
    items: [
      {
        baseId: 'ailment_resistance',
        materialPointType: MaterialTypes.Mana,
        constant: { potential: 20, extraLimitDivisor: 55 },
      },
      {
        baseId: 'guard_regenerate',
        materialPointType: MaterialTypes.Mana,
        constant: { potential: 20, extraLimitDivisor: 55, stopNegativeLimitGrowthAt200: true },
      },
      {
        baseId: 'guard_power',
        materialPointType: MaterialTypes.Mana,
        constant: { potential: 20, extraLimitDivisor: 55, stopNegativeLimitGrowthAt200: true },
      },
      {
        baseId: 'evasion_regenerate',
        materialPointType: MaterialTypes.Mana,
        constant: { potential: 20, extraLimitDivisor: 55, stopNegativeLimitGrowthAt200: true },
      },
      {
        baseId: 'aggro',
        materialPointType: MaterialTypes.Mana,
        constant: {
          potential: 6,
          baseLimit: 15,
          extraLimitDivisor: 20,
          stopNegativeLimitGrowthAt200: true,
          potentialConvertThreshold: 15,
        },
      },
    ],
  },
  {
    id: 'element-awakening',
    weaponOnly: true,
    items: [
      {
        baseId: 'element_fire',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
      {
        baseId: 'element_water',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
      {
        baseId: 'element_earth',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
      {
        baseId: 'element_wind',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
      {
        baseId: 'element_light',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
      {
        baseId: 'element_dark',
        materialPointType: MaterialTypes.Mana,
        extraOption: EnchantItemExtraOptions.ElementAwakening,
        constant: { potential: 100, baseLimit: 1, materialPointValue: 150 },
      },
    ],
  },
]

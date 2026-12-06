const EnchantItemExtraOptions = {
  None: 'none',
  DoubleWeaponPotential: 'double-weapon-potential',
  DoubleArmorPotential: 'double-armor-potential',
  ElementAwakening: 'element-awakening',
} as const
type EnchantItemExtraOptions =
  (typeof EnchantItemExtraOptions)[keyof typeof EnchantItemExtraOptions]

const EnchantEquipmentTypes = {
  MainWeapon: 'main-weapon',
  BodyArmor: 'body-armor',
} as const
type EnchantEquipmentTypes = (typeof EnchantEquipmentTypes)[keyof typeof EnchantEquipmentTypes]

const EnchantStepTypes = {
  Normal: 'normal',
  Each: 'each',
} as const
type EnchantStepTypes = (typeof EnchantStepTypes)[keyof typeof EnchantStepTypes]

export { EnchantItemExtraOptions, EnchantEquipmentTypes, EnchantStepTypes }

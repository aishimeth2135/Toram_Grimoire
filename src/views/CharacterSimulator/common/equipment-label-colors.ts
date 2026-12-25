const equipmentLabelColorClasses = {
  red: 'bg-label-red',
  blue: 'bg-label-blue',
  cyan: 'bg-label-cyan',
  emerald: 'bg-label-emerald',
  fuchsia: 'bg-label-fuchsia',
  gray: 'bg-label-gray',
  orange: 'bg-label-orange',
  violet: 'bg-label-violet',
} as const

export type EquipmentLabelColor = keyof typeof equipmentLabelColorClasses

export const equipmentLabelColors = Object.keys(equipmentLabelColorClasses) as EquipmentLabelColor[]

export function getEquipmentLabelColorClass(color: string) {
  return equipmentLabelColorClasses[color as EquipmentLabelColor] ?? equipmentLabelColorClasses.red
}

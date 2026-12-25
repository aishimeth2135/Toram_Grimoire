import { computed, reactive } from 'vue'

import { defineViewState } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import { EquipmentFieldTypes } from '@/lib/Character/Character'
import {
  CharacterEquipment,
  EquipmentTypes,
  MainWeaponTypeList,
  SubArmorTypeList,
  SubWeaponTypeList,
} from '@/lib/Character/CharacterEquipment'
import type { ObtainType } from '@/lib/Items/BagItem'

import { type CommonOption, handleOptions } from './setup'

export const toggleAll = (list: CommonOption[], value: boolean) => {
  list.forEach(item => {
    item.selected = value
  })
}

export const isAllOptionsSelected = (options: CommonOption[]) => {
  return options.every(option => option.selected)
}

// filters
interface EquipmentTypeFilterOption extends CommonOption<EquipmentTypes> {
  text: string
  imagePath: string
}

interface EquipmentFieldFilterOption {
  id: EquipmentFieldTypes
  types: EquipmentTypeFilterOption[]
}

const handleEquipmentTypes = (options: EquipmentTypes[]): EquipmentTypeFilterOption[] => {
  const newOpts = handleOptions(options)
  const finalOpts = newOpts.map(option => ({
    ...option,
    text: CharacterEquipment.getTypeText(option.value),
    imagePath: CharacterEquipment.getImagePath(option.value),
  }))
  return finalOpts
}

export const useItemFilters = defineViewState(ViewNames.ItemQuery, () => {
  const equipmentFieldOptions: EquipmentFieldFilterOption[] = reactive([
    {
      id: EquipmentFieldTypes.MainWeapon,
      types: handleEquipmentTypes(MainWeaponTypeList),
    },
    {
      id: EquipmentFieldTypes.SubWeapon,
      types: [
        ...handleEquipmentTypes(SubWeaponTypeList),
        ...handleEquipmentTypes(SubArmorTypeList),
      ],
    },
    {
      id: EquipmentFieldTypes.BodyArmor,
      types: handleEquipmentTypes([EquipmentTypes.BodyNormal]),
    },
    {
      id: EquipmentFieldTypes.Additional,
      types: handleEquipmentTypes([EquipmentTypes.Additional]),
    },
    {
      id: EquipmentFieldTypes.Special,
      types: handleEquipmentTypes([EquipmentTypes.Special]),
    },
  ])

  const toggleAllEquipmentFilters = (value: boolean) => {
    equipmentFieldOptions.forEach(fieldOption => {
      toggleAll(fieldOption.types, value)
    })
  }

  const obtainOptions = reactive(
    handleOptions<ObtainType>([
      'smith',
      'boss',
      'mini_boss',
      'mobs',
      'quest',
      'box',
      'exchange',
      'other',
      'unknown',
      'ex_skill',
    ])
  )

  const active = computed(
    () =>
      !isAllOptionsSelected(obtainOptions) ||
      equipmentFieldOptions.some(field => !isAllOptionsSelected(field.types))
  )

  function reset() {
    toggleAllEquipmentFilters(true)
    toggleAll(obtainOptions, true)
  }

  function filter(equipments: CharacterEquipment[]) {
    const validTypes: EquipmentTypes[] = []
    equipmentFieldOptions.forEach(fieldOption => {
      fieldOption.types.forEach(option => {
        if (option.selected) {
          validTypes.push(option.value)
        }
      })
    })

    const hasUnknownObtain = obtainOptions.find(
      obtain => obtain.value === 'unknown' && obtain.selected
    )
    const validObtainOptions = obtainOptions.filter(
      obtain => obtain.value !== 'unknown' && obtain.selected
    )

    if (validTypes.length === 0 && validObtainOptions.length === 0 && !hasUnknownObtain) {
      validTypes.push(EquipmentTypes.Avatar)
    }

    return equipments.filter(equip => {
      if (!validTypes.includes(equip.type)) {
        return false
      }
      // 彩蛋
      if (equip.type === EquipmentTypes.Avatar) {
        return true
      }
      if (hasUnknownObtain && equip.origin!.obtains.length === 0) {
        return true
      }
      return validObtainOptions.some(option =>
        equip.origin!.obtains.find(obtain => obtain['type'] === option.value)
      )
    })
  }
  return { equipmentFieldOptions, obtainOptions, toggleAllEquipmentFilters, active, reset, filter }
})

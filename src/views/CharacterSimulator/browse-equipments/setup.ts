import { storeToRefs } from 'pinia'
import { type Ref, computed, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterBuildLabelStore } from '@/stores/views/character/setup/setupCharacterBuildLabels'

import { useNotify } from '@/shared/composables/Notify'
import { defineViewState } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import { EquipmentFieldTypes } from '@/lib/Character/Character'
import { CharacterBuildLabel } from '@/lib/Character/Character'
import {
  CharacterEquipment,
  EquipmentTypes,
  MainWeaponTypeList,
  SubArmorTypeList,
  SubWeaponTypeList,
} from '@/lib/Character/CharacterEquipment'

export const useEquipmentsDisplayedItems = defineViewState(ViewNames.CharacterSimulator, () => {
  const displayedItems = new Map<string, EquipmentTypes[]>([
    ['main', MainWeaponTypeList],
    ['sub', [...SubWeaponTypeList, ...SubArmorTypeList]],
    ['body', [EquipmentTypes.BodyNormal, EquipmentTypes.BodyDodge, EquipmentTypes.BodyDefense]],
    ['other', [EquipmentTypes.Additional, EquipmentTypes.Special, EquipmentTypes.Avatar]],
  ])

  const allTypes = [...displayedItems.values()].flat()

  return { displayedItems, allTypes }
})

export function getEquipmentFieldFilterOptions() {
  return new Map<EquipmentFieldTypes, EquipmentTypes[]>([
    [EquipmentFieldTypes.MainWeapon, MainWeaponTypeList],
    [
      EquipmentFieldTypes.SubWeapon,
      [
        ...SubWeaponTypeList,
        ...SubArmorTypeList,
        EquipmentTypes.OneHandSword,
        EquipmentTypes.MagicDevice,
        EquipmentTypes.Knuckle,
        EquipmentTypes.Katana,
      ],
    ],
    [
      EquipmentFieldTypes.BodyArmor,
      [EquipmentTypes.BodyNormal, EquipmentTypes.BodyDodge, EquipmentTypes.BodyDefense],
    ],
    [EquipmentFieldTypes.Additional, [EquipmentTypes.Additional]],
    [EquipmentFieldTypes.Special, [EquipmentTypes.Special]],
    [EquipmentFieldTypes.Avatar, [EquipmentTypes.Avatar]],
  ])
}

export function setupEquipmentLabelFilter() {
  const { buildLabels } = storeToRefs(useCharacterBuildLabelStore())

  const selectedLabels = shallowRef<CharacterBuildLabel[]>([])

  return { labelOptions: buildLabels, selectedLabels }
}

export function useEquipmentsForSearch() {
  const characterStore = useCharacterStore()

  const equipmentSearchListMap = computed<Map<number, string[]>>(() => {
    const searchListMap = new Map<number, string[]>()
    characterStore.equipments.forEach(eq => {
      const searchList: string[] = [eq.name, CharacterEquipment.getTypeText(eq.type)]
      searchList.push(...eq.stats.map(stat => stat.title))
      searchList.push(...eq.crystals.map(crystal => crystal.name))
      searchListMap.set(eq.instanceId, searchList)
    })
    return searchListMap
  })

  const getEquipmentSearchList = (equipment: CharacterEquipment): string[] => {
    return equipmentSearchListMap.value.get(equipment.instanceId) ?? []
  }

  const allEquipments = computed<CharacterEquipment[]>(() => characterStore.equipments)

  return { allEquipments, getEquipmentSearchList }
}

export const useEquipmentActions = (equipment: Ref<CharacterEquipment | null>) => {
  const characterStore = useCharacterStore()
  const { equipments } = storeToRefs(characterStore)
  const notify = useNotify()
  const { t } = useI18n()

  const copyEquipment = () => {
    if (!equipment.value) {
      return
    }

    const newEquip = equipment.value.clone()
    newEquip.name = equipment.value.name + ' *'
    const appendedEquipment = characterStore.appendEquipment(
      newEquip,
      equipments.value.indexOf(equipment.value) + 1
    )

    if (!appendedEquipment) {
      return
    }

    notify.success(t('character-simulator.browse-equipments.copy-equipment-tips'), {
      icon: 'lucide:copy',
      id: 'copy-equipment-tips',
    })

    equipment.value = appendedEquipment
  }

  const removeEquipment = () => {
    if (!equipment.value) {
      return
    }

    const eq = equipment.value
    const index = equipments.value.indexOf(eq)
    if (index < 0) {
      return
    }

    const newIdx = characterStore.removeEquipment(eq)
    const next = equipments.value[newIdx] ?? equipments.value[0] ?? null
    equipment.value = next

    notify.undo(
      t('character-simulator.browse-equipments.remove-equipment-tips', {
        name: eq.name,
      }),
      {
        icon: 'lucide:trash',
        label: t('global.recovery'),
        onUndo: () => {
          const restoredEquipment = characterStore.appendEquipment(eq, index)
          if (!restoredEquipment) {
            return false
          }
          if (equipment.value === next || !equipment.value) {
            equipment.value = restoredEquipment
          }

          notify.success(
            t('character-simulator.browse-equipments.removed-equipment-restore-tips', {
              name: eq.name,
            })
          )
        },
      }
    )
  }

  return { copyEquipment, removeEquipment }
}

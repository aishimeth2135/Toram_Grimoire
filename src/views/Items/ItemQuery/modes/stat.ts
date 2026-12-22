import { type Raw, markRaw, reactive } from 'vue'

import { defineViewState } from '@/shared/composables/State'
import { ViewNames } from '@/shared/consts/view'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import { createStatOptions } from '@/components/views/items/setup'

import { type SearchModeHandler, type StatOption, findStat } from '../setup'

export const useStatSearchMode = defineViewState(ViewNames.ItemQuery, () => {
  const state: {
    stats: Raw<StatOption[]>
    statSearchText: string
    currentStats: StatOption[]
  } = reactive({
    stats: markRaw(createStatOptions()),
    statSearchText: '',
    currentStats: [],
  })

  function search(equipments: CharacterEquipment[]) {
    if (state.currentStats.length === 0) {
      return []
    }
    return equipments.filter(equipment =>
      state.currentStats.every(stat => findStat(stat, equipment.stats))
    )
  }

  function sort(item1: CharacterEquipment, item2: CharacterEquipment) {
    for (const stat of state.currentStats) {
      const value1 = findStat(stat, item1.stats)?.value ?? -99999
      const value2 = findStat(stat, item2.stats)?.value ?? -99999
      if (value1 !== value2) {
        return value1 - value2
      }
    }
    return 0
  }

  return { state, search, sort } satisfies SearchModeHandler<typeof state>
})

<script lang="ts" setup>
import { type ComputedRef, computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'
import { fuzzySearch, prepareFuzzySearch } from '@/shared/utils/data'

import {
  BodyArmorTypeList,
  CharacterEquipment,
  MainWeaponTypeList,
} from '@/lib/Character/CharacterEquipment'
import { StatBase, StatRestriction, StatTypes } from '@/lib/Character/Stat'

import SimulatorSearch from '../common/simulator-search.vue'
import SimulatorChoice from '../common/simulator-choice.vue'
import CharacterEquipmentDetailsQuickReplaceStat from './character-equipment-details-quick-replace-stat.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()

const searchText = ref('')
const currentTab = ref<'select' | 'replace'>('select')
const supportsReplacement = computed(
  () =>
    MainWeaponTypeList.includes(props.equipment.type) ||
    BodyArmorTypeList.includes(props.equipment.type)
)

watch(
  () => props.equipment,
  () => {
    currentTab.value = 'select'
  }
)

interface StatOption {
  id: string
  origin: StatBase
  text: string
  type: StatTypes
}
const statOptions = (() => {
  const options: StatOption[] = []
  const statTypes = [StatTypes.Constant, StatTypes.Multiplier]
  Grimoire.Character.statList
    .filter(stat => !stat.hidden)
    .forEach(stat => {
      statTypes
        .filter(type => !(type === StatTypes.Multiplier && !stat.hasMultiplier))
        .forEach(type => {
          const option = {
            id: stat.getStatId(type),
            origin: stat,
            text: stat.title(type),
            type,
          }
          options.push(option)
        })
    })
  return options
})()

const statsSearchResult = computed(() => {
  if (searchText.value === '') {
    return statOptions
  }
  const text = prepareFuzzySearch(searchText.value)
  return statOptions.filter(option => fuzzySearch(text, option.text))
})

const currentEquipmentStatOptions: ComputedRef<Map<string, StatRestriction>> = computed(() => {
  if (!props.equipment) {
    return new Map()
  }
  const stats = props.equipment.stats
  const statsMap = new Map<string, StatRestriction>()
  statOptions.forEach(option => {
    const equipmentStat = stats.find(stat => option.origin.baseEquals(stat, option.type))
    if (equipmentStat) {
      statsMap.set(option.id, equipmentStat)
    }
  })
  return statsMap
})

const toggleStat = (option: StatOption) => {
  if (currentEquipmentStatOptions.value.has(option.id)) {
    props.equipment.removeStat(currentEquipmentStatOptions.value.get(option.id)!)
  } else {
    const newStat = StatRestriction.create(option.origin, option.type, 0)
    // eslint-disable-next-line vue/no-mutating-props
    props.equipment.stats.push(newStat)
  }
}
</script>

<template>
  <div class="wd-lg:max-h-none flex h-full max-h-[80dvh] min-h-0 flex-col gap-2">
    <div v-if="supportsReplacement" class="grid shrink-0 grid-cols-2">
      <button
        v-for="tab in ['select', 'replace'] as const"
        :key="tab"
        class="sim-action rounded-none! border-b-2"
        :class="
          tab === currentTab ? 'border-primary-70' : 'border-(--sim-line) text-(--sim-muted)!'
        "
        @click="currentTab = tab"
      >
        {{
          t(
            tab === 'select'
              ? 'character-simulator.select-stats.select-tab'
              : 'character-simulator.select-stats.quick-replace-tab'
          )
        }}
      </button>
    </div>
    <template v-if="currentTab === 'select' || !supportsReplacement">
      <SimulatorSearch
        v-model="searchText"
        class="shrink-0"
        :placeholder="t('character-simulator.browse-equipments.stat-search')"
      />
      <div class="min-h-0 grow overflow-y-auto">
        <SimulatorChoice
          v-for="option in statsSearchResult"
          :key="option.id"
          class="w-full"
          :selected="currentEquipmentStatOptions.has(option.id)"
          @click="toggleStat(option)"
        >
          {{ option.text }}
        </SimulatorChoice>
        <p v-if="!statsSearchResult.length" class="p-3 text-sm text-(--sim-muted)">
          {{ t('common.tips.search-no-result') }}
        </p>
      </div>
    </template>
    <CharacterEquipmentDetailsQuickReplaceStat v-else :equipment="equipment" class="min-h-0 grow" />
  </div>
</template>

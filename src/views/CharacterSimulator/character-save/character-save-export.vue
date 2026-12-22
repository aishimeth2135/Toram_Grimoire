<script lang="ts" setup>
import { type Ref, computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  type CharacterSimulatorSaveData,
  type EquipmentSaveDataWithIndex,
  useCharacterStore,
} from '@/stores/views/character'

import Cyteria from '@/shared/utils/Cyteria'

import { type CharacterSaveData } from '@/lib/Character/Character'
import type { CharacterComparisonTableSaveData } from '@/lib/Character/CharacterComparisonTable'
import { type FoodsBuildSaveData } from '@/lib/Character/FoodBuild'
import { type SkillBuildSaveData } from '@/lib/Character/SkillBuild'

import SimulatorPanel from '../common/simulator-panel.vue'
import SimulatorChoice from '../common/simulator-choice.vue'

interface Props {
  visible: boolean
}
interface Emits {
  (evt: 'close'): void
}

const props = defineProps<Props>()

const emit = defineEmits<Emits>()

const originalData: Ref<CharacterSimulatorSaveData | null> = ref(null)

const { t } = useI18n()
const characterStore = useCharacterStore()

const exportFileName = ref('character-simulator-export.txt')

interface DataAlly {
  name: string
}
interface ExportDataItem<T extends DataAlly = DataAlly> {
  id: ExportDataItemIds
  title: string
  collapse: boolean
  items: Set<number>
  originalItems: ExportDataInnerItem<T>[]
}
interface ExportDataInnerItem<T extends DataAlly> {
  id: number
  origin: T
}
const ExportDataItemIds = {
  Characters: 'characters',
  Equipments: 'equipments',
  SkillBuilds: 'skillBuilds',
  FoodBuilds: 'foodBuilds',
  ComparisonTables: 'comparisonTables',
} as const
export type ExportDataItemIds = (typeof ExportDataItemIds)[keyof typeof ExportDataItemIds]
const exportDataItemCharacters: ExportDataItem<CharacterSaveData> = reactive({
  id: ExportDataItemIds.Characters,
  title: t('character-simulator.character-basic.title'),
  collapse: false,
  items: new Set(),
  originalItems: [],
})
const exportDataItemEquipments: ExportDataItem<EquipmentSaveDataWithIndex> = reactive({
  id: ExportDataItemIds.Equipments,
  title: t('character-simulator.equipment-info.equipment'),
  collapse: false,
  items: new Set(),
  originalItems: [],
})
const exportDataItemSkillBuilds: ExportDataItem<SkillBuildSaveData> = reactive({
  id: ExportDataItemIds.SkillBuilds,
  title: t('skill-simulator.skill-build'),
  collapse: false,
  items: new Set(),
  originalItems: [],
})
const exportDataItemFoodBuilds: ExportDataItem<FoodsBuildSaveData> = reactive({
  id: ExportDataItemIds.FoodBuilds,
  title: t('character-simulator.food-build.food-build'),
  collapse: false,
  items: new Set(),
  originalItems: [],
})
const exportDataItemComparisonTables: ExportDataItem<CharacterComparisonTableSaveData> = reactive({
  id: ExportDataItemIds.ComparisonTables,
  title: t('character-simulator.character-comparison.title'),
  collapse: false,
  items: new Set(),
  originalItems: [],
})
const exportDatas: ExportDataItem[] = reactive([
  exportDataItemCharacters,
  exportDataItemEquipments,
  exportDataItemSkillBuilds,
  exportDataItemFoodBuilds,
  exportDataItemComparisonTables,
])

const exportDatasDisplay = computed(() =>
  exportDatas.filter(data => data.originalItems.length !== 0)
)

const allSelected = computed<boolean>({
  get() {
    return exportDatas.every(item => item.items.size === item.originalItems.length)
  },
  set(value) {
    if (value) {
      exportDatas.forEach(item => (item.items = new Set(item.originalItems.map(_item => _item.id))))
    } else {
      exportDatas.forEach(item => (item.items = new Set()))
    }
  },
})

const submitDisabled = computed(() => exportDatas.every(item => item.items.size === 0))

const toggleItemCollapse = (item: ExportDataItem) => {
  item.collapse = !item.collapse
}

const toggleItemAll = (item: ExportDataItem) => {
  if (item.items.size === item.originalItems.length) {
    item.items = new Set()
  } else {
    item.items = new Set(item.originalItems.map(_item => _item.id))
  }
}

const toggleItem = (item: ExportDataItem, innerItemId: number) => {
  if (item.items.has(innerItemId)) {
    item.items.delete(innerItemId)
  } else {
    item.items.add(innerItemId)
  }
}

const submit = () => {
  const getItems: <T extends DataAlly>(target: ExportDataItem<T>) => T[] = target => {
    return target.originalItems
      .filter(_item => target.items.has(_item.id))
      .map(_item => _item.origin)
  }
  const comparisonTables = getItems(exportDataItemComparisonTables)
  const selectedCharacters = getItems(exportDataItemCharacters)
  const characters = selectedCharacters.map(character => {
    const data = { ...character }
    if (data.comparison) {
      const comparedCharacterIds = data.comparison.comparedCharacterIds.filter(id =>
        selectedCharacters.some(item => item.id === id)
      )
      const tableIds = data.comparison.tableIds.filter(id =>
        comparisonTables.some(table => table.id === id)
      )
      if (comparedCharacterIds.length || tableIds.length) {
        data.comparison = { comparedCharacterIds, tableIds }
      } else {
        delete data.comparison
      }
    }
    return data
  })
  const datas: CharacterSimulatorSaveData = {
    version: 'v2',
    characters,
    comparisonTables,
    equipments: getItems(exportDataItemEquipments),
    skillBuilds: getItems(exportDataItemSkillBuilds),
    foodBuilds: getItems(exportDataItemFoodBuilds),
    registletBuilds: [],
    potionBuilds: [],
    buildLabels: [],
    characterStates: originalData.value!.characterStates.filter(state =>
      characters.some(item => item.id === state.id)
    ),
  }
  Cyteria.file.save({
    data: JSON.stringify(datas),
    fileName: exportFileName.value,
  })
  emit('close')
}

watch(
  () => props.visible,
  newValue => {
    if (newValue) {
      // init
      const handle: <T extends DataAlly>(target: ExportDataItem<T>, list: T[]) => void = (
        target,
        list
      ) => {
        const originalItems = list.map((origin, id) => ({ id, origin }))
        target.originalItems = originalItems
        target.items = new Set(originalItems.map(_item => _item.id))
      }
      const datas = characterStore.createCharacterSimulatorSaveData()
      handle(exportDataItemCharacters, datas.characters)
      handle(exportDataItemEquipments, datas.equipments)
      handle(exportDataItemSkillBuilds, datas.skillBuilds)
      handle(exportDataItemFoodBuilds, datas.foodBuilds)
      handle(exportDataItemComparisonTables, datas.comparisonTables ?? [])
      originalData.value = datas
      exportFileName.value = 'character-simulator-export.txt'
    }
  }
)
</script>

<template>
  <SimulatorPanel
    v-if="visible"
    :title="t('character-simulator.save-load-control.export-save-data-title')"
    @close="emit('close')"
  >
    <section
      v-for="group in exportDatasDisplay"
      :key="group.id"
      class="border-b border-(--sim-line) last:border-0"
    >
      <div class="sticky -top-4 z-1 flex items-center bg-(--sim-paper)">
        <SimulatorChoice
          class="flex-1"
          :selected="group.items.size === group.originalItems.length"
          @click="toggleItemAll(group)"
        >
          {{ group.title }}
          <span class="ml-auto shrink-0 text-sm text-(--sim-muted) tabular-nums"
            >{{ group.items.size }} / {{ group.originalItems.length }}</span
          >
        </SimulatorChoice>
        <button type="button" class="sim-action w-11 shrink-0" @click="toggleItemCollapse(group)">
          <cy-icon :icon="group.collapse ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
        </button>
      </div>
      <div v-if="group.collapse" class="pl-4">
        <SimulatorChoice
          v-for="item in group.originalItems"
          :key="item.id"
          class="w-full"
          :selected="group.items.has(item.id)"
          @click="toggleItem(group, item.id)"
        >
          {{ item.origin.name }}
        </SimulatorChoice>
      </div>
    </section>
    <template #actions>
      <div class="w-full min-w-0 space-y-2">
        <label class="flex items-center gap-2 text-sm text-(--sim-muted)">
          {{ t('character-simulator.save-load-control.file-name') }}
          <input
            v-model="exportFileName"
            class="focus:border-primary-50 min-h-11 min-w-0 flex-1 rounded-xl border border-(--sim-line) bg-(--sim-paper) px-2 text-base text-(--sim-ink)"
          />
        </label>
        <div class="flex flex-wrap items-center gap-1">
          <SimulatorChoice
            class="mr-auto"
            :selected="allSelected"
            @click="allSelected = !allSelected"
            >{{ t('global.select-all') }}</SimulatorChoice
          >
          <button class="sim-action" type="button" @click="emit('close')">
            {{ t('global.cancel') }}
          </button>
          <button
            class="sim-action sim-primary"
            type="button"
            :disabled="submitDisabled"
            @click="submit"
          >
            <cy-icon icon="lucide:upload" />{{ t('global.export') }}
          </button>
        </div>
      </div>
    </template>
  </SimulatorPanel>
</template>

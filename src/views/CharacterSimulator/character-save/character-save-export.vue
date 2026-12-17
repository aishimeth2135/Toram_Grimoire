<template>
  <cy-modal :visible="visible" footer @close="emit('close')">
    <template #title>
      <div class="gap-icon text-primary-90 inline-flex items-center">
        <cy-icon icon="lucide:upload" class="text-primary-30" />
        {{ t('character-simulator.save-load-control.export-save-data-title') }}
      </div>
    </template>
    <template #default>
      <template v-for="datasItem in exportDatasDisplay" :key="datasItem.id">
        <div class="sticky top-0 z-1 flex items-center bg-white">
          <cy-button-check
            :selected="datasItem.items.size === datasItem.originalItems.length"
            color="orange"
            @click="toggleItemAll(datasItem)"
          >
            {{ datasItem.title }}　{{ datasItem.items.size }} / {{ datasItem.originalItems.length }}
          </cy-button-check>
          <div class="ml-auto">
            <cy-button-icon
              :icon="datasItem.collapse ? 'lucide:chevron-up' : 'lucide:chevron-down'"
              @click="toggleItemCollapse(datasItem)"
            />
          </div>
        </div>
        <div v-if="datasItem.collapse" class="pl-2">
          <cy-list-item
            v-for="item in datasItem.originalItems"
            :key="item.id"
            @click="toggleItem(datasItem, item.id)"
          >
            <cy-button-check :selected="datasItem.items.has(item.id)" inline>
              {{ item.origin.name }}
            </cy-button-check>
          </cy-list-item>
        </div>
      </template>
    </template>
    <template #footer="{ closeModal }">
      <div class="w-full">
        <div>
          <cy-title-input v-model:value="exportFileName" />
        </div>
        <div class="flex items-center">
          <cy-button-check v-model:selected="allSelected">
            {{ t('global.all') }}
          </cy-button-check>
          <div class="ml-auto flex items-center">
            <cy-button-action icon="lucide:check" :disabled="submitDisabled" @click="submit">
              {{ t('global.export') }}
            </cy-button-action>
            <cy-button-action icon="lucide:x" color="secondary" @click="closeModal">
              {{ t('global.cancel') }}
            </cy-button-action>
          </div>
        </div>
      </div>
    </template>
  </cy-modal>
</template>

<script lang="ts" setup>
import { type Ref, computed, reactive, ref, toRefs, watch } from 'vue'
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

interface Props {
  visible: boolean
}
interface Emits {
  (evt: 'close'): void
}

const props = defineProps<Props>()
const { visible } = toRefs(props)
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

watch(visible, newValue => {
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
})
</script>

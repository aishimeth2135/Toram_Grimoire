<script lang="ts" setup>
import { computed, ref, watch, type VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

import { prepareFuzzySearch, fuzzySearch } from '@/shared/utils/data'

import { type EquipmentField, EquipmentFieldTypes } from '@/lib/Character/Character'
import { type CharacterEquipment, type EquipmentTypes } from '@/lib/Character/CharacterEquipment'
import { Items } from '@/lib/common/Items'

import BrowseEquipmentsList from './browse-equipments-list.vue'
import BrowseEquipmentsMainFilters from './browse-equipments-main-filters.vue'
import CharacterEquipmentAppendActions from './character-equipment-append-actions.vue'

import {
  getEquipmentFieldFilterOptions,
  setupEquipmentLabelFilter,
  useEquipmentActions,
  useEquipmentsForSearch,
  useEquipmentsDisplayedItems,
} from './setup'

interface Props {
  currentField?: EquipmentField | null
  pickForEdit?: (equipment: CharacterEquipment) => void
}

interface Slots {
  'additional-actions'?(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const selectedEquipment = defineModel<CharacterEquipment | null>('selectedEquipment', {
  required: true,
})

const appending = defineModel<boolean>('appending', { default: false })

const { t } = useI18n()

const { copyEquipment, removeEquipment } = useEquipmentActions(selectedEquipment)

const { allEquipments, getEquipmentSearchList } = useEquipmentsForSearch()
const { selectedLabels, labelOptions } = setupEquipmentLabelFilter()

const query = ref('')
const types = ref<EquipmentTypes[]>([])

const { allTypes } = useEquipmentsDisplayedItems()
const fields = getEquipmentFieldFilterOptions()
const fieldTypes = computed<EquipmentTypes[]>(() =>
  props.currentField ? (fields.get(props.currentField.type) ?? []) : allTypes
)

const reset = () => {
  query.value = ''
  selectedLabels.value = []
  types.value = fieldTypes.value.slice()
}

watch(
  () => props.currentField,
  () => {
    types.value = fieldTypes.value.slice()
  },
  { immediate: true }
)

watch(
  () => labelOptions.value.slice(),
  labels => {
    selectedLabels.value = selectedLabels.value.filter(label => Items.includes(labels, label))
  }
)

const filteredEquipments = computed<CharacterEquipment[]>(() => {
  const text = prepareFuzzySearch(query.value)
  return allEquipments.value.filter(equipment => {
    if (types.value.length && !types.value.includes(equipment.type)) {
      return false
    }
    if (!selectedLabels.value.every(label => Items.includes(equipment.labels, label))) {
      return false
    }

    return !query.value || getEquipmentSearchList(equipment).some(str => fuzzySearch(text, str))
  })
})

const checkEquipmentValid = (equipment: CharacterEquipment) => {
  const field = props.currentField
  return (
    !field ||
    (fieldTypes.value.includes(equipment.type) &&
      (field.type !== EquipmentFieldTypes.SubWeapon ||
        field.belongCharacter.subWeaponValid(equipment.type)))
  )
}
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="flex shrink-0 flex-wrap items-center justify-between gap-x-1 px-2 pt-1">
      <CharacterEquipmentAppendActions v-model:appending="appending" />
      <slot name="additional-actions" />
    </div>
    <BrowseEquipmentsMainFilters
      v-model:query="query"
      v-model:types="types"
      v-model:labels="selectedLabels"
      :field-types="fieldTypes"
      :label-options="labelOptions"
    />
    <BrowseEquipmentsList
      v-if="filteredEquipments.length"
      v-model:selected-equipment="selectedEquipment"
      :equipments="filteredEquipments"
      :pick-for-edit="pickForEdit"
      :current-equipment="currentField?.equipment"
      :check-equipment-valid="checkEquipmentValid"
      @copy="copyEquipment"
      @remove="removeEquipment"
    />
    <div
      v-else
      class="text-muted flex min-h-0 grow flex-col items-center overflow-auto px-4 py-6 text-center text-sm"
    >
      <cy-icon
        :icon="allEquipments.length ? 'lucide:search-x' : 'lucide:backpack'"
        width="2rem"
        class="mb-3"
      />
      <template v-if="allEquipments.length">
        {{ t('character-simulator.browse-equipments.serach-no-equipment-tips') }}
        <button class="paper-action mt-2" @click="reset">
          <cy-icon icon="lucide:rotate-ccw" />{{
            t('character-simulator.browse-equipments.reset-filters')
          }}
        </button>
      </template>
      <template v-else>{{
        t('character-simulator.browse-equipments.no-any-equipment-tips')
      }}</template>
    </div>
  </div>
</template>

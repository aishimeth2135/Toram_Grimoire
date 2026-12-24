<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { reactive, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import Draggable from 'vuedraggable'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterBuildLabelStore } from '@/stores/views/character/setup/setupCharacterBuildLabels'

import type { CharacterBuildLabel } from '@/lib/Character/Character'
import { AllEquipmentTypeCategorys, CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { Items } from '@/lib/common/Items'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperRadio from '@/components/ui/form/paper-radio.vue'
import PaperWorkspace from '@/components/ui/overlay/paper-workspace.vue'

import CharacterEquipmentsLabelSetting from './character-equipments-label-setting.vue'
import CharacterEquipmentItemPlain from './character-equipments-manage-item.vue'

const manageModeCaptionKeys = {
  'mode-common': 'character-simulator.character-equipments-manage.mode-common-caption',
  'mode-batch-move': 'character-simulator.character-equipments-manage.mode-batch-move-caption',
  'mode-label': 'character-simulator.character-equipments-manage.mode-label-caption',
} as const satisfies {
  [
    K in (typeof manageModeOptions)[number]['key']
  ]: `character-simulator.character-equipments-manage.${K}-caption`
}

const manageModeKeys = {
  'mode-common': 'character-simulator.character-equipments-manage.mode-common',
  'mode-batch-move': 'character-simulator.character-equipments-manage.mode-batch-move',
  'mode-label': 'character-simulator.character-equipments-manage.mode-label',
} as const satisfies {
  [
    K in (typeof manageModeOptions)[number]['key']
  ]: `character-simulator.character-equipments-manage.${K}`
}

const visible = defineModel<boolean>('visible', { required: true })

const { t } = useI18n()

const { equipments } = storeToRefs(useCharacterStore())
const { buildLabels } = storeToRefs(useCharacterBuildLabelStore())

// Base
const ManageMode = {
  Common: 0,
  BatchMove: 1,
  Label: 2,
} as const
export type ManageMode = (typeof ManageMode)[keyof typeof ManageMode]

const manageModeOptions = [
  { value: ManageMode.Common, key: 'mode-common' },
  { value: ManageMode.BatchMove, key: 'mode-batch-move' },
  { value: ManageMode.Label, key: 'mode-label' },
] as const

const currentEditedMode = ref<ManageMode>(ManageMode.Common)
const selectedEquipment = shallowRef<CharacterEquipment | null>(null)

// Mode: Batch Move
const BatchMoveStep = {
  Select: 0,
  Confirm: 1,
} as const
export type BatchMoveStep = (typeof BatchMoveStep)[keyof typeof BatchMoveStep]
const batchMoveState = reactive({
  currentStep: BatchMoveStep.Select,
  selectedEquipments: [],
  moveTarget: null,
}) as {
  currentStep: BatchMoveStep
  selectedEquipments: CharacterEquipment[]
  moveTarget: CharacterEquipment | null
}

const goSelectTargetStep = () => {
  if (batchMoveState.currentStep !== BatchMoveStep.Select) {
    return
  }
  batchMoveState.currentStep = BatchMoveStep.Confirm
  batchMoveState.moveTarget = null
}

const resetBatchMoveState = () => {
  batchMoveState.currentStep = BatchMoveStep.Select
  batchMoveState.selectedEquipments = []
  batchMoveState.moveTarget = null
}

const toggleBatchMoveTarget = (equip: CharacterEquipment) => {
  if (Items.equals(batchMoveState.moveTarget, equip)) {
    batchMoveState.moveTarget = null
  } else {
    batchMoveState.moveTarget = equip
  }
}

const handleBatchMove = () => {
  const newEquipments = equipments.value.filter(
    equip => !Items.includes(batchMoveState.selectedEquipments, equip)
  )
  const target = batchMoveState.moveTarget
  const targetIndex = target ? newEquipments.findIndex(equip => Items.equals(equip, target)) : -1
  if (target && targetIndex < 0) {
    return
  }

  newEquipments.splice(targetIndex + 1, 0, ...batchMoveState.selectedEquipments)
  equipments.value = newEquipments
  resetBatchMoveState()
}

// Mode: Label
const selectedLabel = shallowRef<CharacterBuildLabel | null>(null)

const toggleSelectedLabel = (label: CharacterBuildLabel) => {
  if (selectedLabel.value === label) {
    selectedLabel.value = null
  } else {
    selectedLabel.value = label
  }
}

// Batch sorting
const BatchSortMode = {
  EquipmentType: 0,
  Label: 1,
  LabelEnd: 2,
} as const
export type BatchSortMode = (typeof BatchSortMode)[keyof typeof BatchSortMode]

const currentBatchSortMode = ref<BatchSortMode>(BatchSortMode.EquipmentType)
const batchSortEquipmentsBackup = shallowRef<CharacterEquipment[] | null>(null)

const EQUIPMENT_TYPE_ORDERS = Array.from(AllEquipmentTypeCategorys.values()).flat()

const rollbackBatchSort = () => {
  if (batchSortEquipmentsBackup.value) {
    equipments.value = batchSortEquipmentsBackup.value.slice()
    batchSortEquipmentsBackup.value = null
  }
}

const getEquipmentsSortComparation = (equip1: CharacterEquipment, equip2: CharacterEquipment) => {
  const equip1Order = EQUIPMENT_TYPE_ORDERS.indexOf(equip1.type)
  const equip2Order = EQUIPMENT_TYPE_ORDERS.indexOf(equip2.type)

  if (equip1Order === -1) {
    return 1
  } else if (equip2Order === -1) {
    return -1
  }

  return equip1Order - equip2Order
}

const handleBatchSortEquipmentsReplace = (newEquipments: CharacterEquipment[]) => {
  batchSortEquipmentsBackup.value = equipments.value.slice()
  equipments.value = newEquipments
}

const sortAllEquipmentsByEquipmentType = () => {
  const newEquipments = equipments.value.slice().sort(getEquipmentsSortComparation)
  handleBatchSortEquipmentsReplace(newEquipments)
}

const sortAllEquipmentsByLabels = (labelEnd = false) => {
  const newEquipments = equipments.value.slice().sort((equip1, equip2) => {
    if (equip1.labels.length === 0 && equip2.labels.length === 0) {
      return getEquipmentsSortComparation(equip1, equip2)
    }

    const hasLabelItemDir = labelEnd ? -1 : 1

    const equip1Order = buildLabels.value.findIndex(label => Items.includes(equip1.labels, label))
    const equip2Order = buildLabels.value.findIndex(label => Items.includes(equip2.labels, label))

    if (equip1Order === equip2Order) {
      return getEquipmentsSortComparation(equip1, equip2)
    } else if (equip1Order === -1) {
      return 1 * hasLabelItemDir
    } else if (equip2Order === -1) {
      return -1 * hasLabelItemDir
    }

    return equip1Order - equip2Order
  })

  handleBatchSortEquipmentsReplace(newEquipments)
}

const sortAllEquipments = () => {
  if (currentBatchSortMode.value === BatchSortMode.EquipmentType) {
    sortAllEquipmentsByEquipmentType()
  } else if (currentBatchSortMode.value === BatchSortMode.Label) {
    sortAllEquipmentsByLabels()
  } else if (currentBatchSortMode.value === BatchSortMode.LabelEnd) {
    sortAllEquipmentsByLabels(true)
  }
}
const selectEquipment = (equipment: CharacterEquipment) => {
  selectedEquipment.value = equipment
  if (currentEditedMode.value === ManageMode.Label && selectedLabel.value) {
    Items.toggle(equipment.labels, selectedLabel.value)
  } else if (currentEditedMode.value === ManageMode.BatchMove) {
    if (batchMoveState.currentStep === BatchMoveStep.Select) {
      Items.toggle(batchMoveState.selectedEquipments, equipment)
    } else if (!Items.includes(batchMoveState.selectedEquipments, equipment)) {
      toggleBatchMoveTarget(equipment)
    }
  }
}

const marked = (equipment: CharacterEquipment) => {
  if (currentEditedMode.value === ManageMode.Label) {
    return !!selectedLabel.value && Items.includes(equipment.labels, selectedLabel.value)
  }
  if (currentEditedMode.value === ManageMode.BatchMove) {
    return Items.includes(batchMoveState.selectedEquipments, equipment)
  }
  return selectedEquipment.value === equipment
}
</script>

<template>
  <PaperWorkspace
    v-if="visible"
    :title="t('character-simulator.character-equipments-manage.title')"
    @close="visible = false"
  >
    <div
      class="wd:h-full wd:grid-cols-[minmax(18rem,38%)_minmax(0,1fr)] wd:grid-rows-1 mx-auto grid max-w-5xl gap-3"
    >
      <div class="wd:overflow-y-auto wd:pr-2 space-y-3">
        <section class="paper-surface p-3">
          <div class="paper-tabs grid grid-cols-3">
            <button
              v-for="{ value, key } in manageModeOptions"
              :key="key"
              class="paper-action"
              :class="{ active: currentEditedMode === value }"
              @click="currentEditedMode = value"
            >
              {{ t(manageModeKeys[key]) }}
            </button>
          </div>
          <p class="text-muted mt-2 text-sm">
            {{ t(manageModeCaptionKeys[manageModeOptions[currentEditedMode].key]) }}
          </p>
          <CharacterEquipmentsLabelSetting
            v-if="currentEditedMode === ManageMode.Label"
            class="mt-2"
            :selected-labels="selectedLabel ? [selectedLabel] : []"
            @label-click="toggleSelectedLabel"
          />
        </section>
        <details class="paper-surface p-3">
          <summary class="text-primary-ink cursor-pointer">
            {{ t('character-simulator.character-equipments-manage.batch-sorting-title') }}
          </summary>
          <div class="my-2 grid gap-1">
            <PaperRadio
              v-for="option in [
                {
                  value: BatchSortMode.EquipmentType,
                  text: t(
                    'character-simulator.character-equipments-manage.batch-sorting-by-equipment-type'
                  ),
                },
                {
                  value: BatchSortMode.Label,
                  text: t('character-simulator.character-equipments-manage.batch-sorting-by-label'),
                },
                {
                  value: BatchSortMode.LabelEnd,
                  text: t(
                    'character-simulator.character-equipments-manage.batch-sorting-by-label-end'
                  ),
                },
              ]"
              :key="option.value"
              :selected="currentBatchSortMode === option.value"
              @click="currentBatchSortMode = option.value"
            >
              {{ option.text }}
            </PaperRadio>
          </div>
          <div class="flex justify-end gap-2">
            <button
              class="paper-action"
              :disabled="!batchSortEquipmentsBackup"
              @click="rollbackBatchSort"
            >
              {{ t('global.recovery') }}
            </button>
            <button
              class="paper-action paper-action-primary"
              :disabled="!equipments.length"
              @click="sortAllEquipments"
            >
              {{ t('global.apply') }}
            </button>
          </div>
        </details>
      </div>
      <section class="paper-surface flex min-h-0 flex-col overflow-clip">
        <div
          v-if="currentEditedMode === ManageMode.BatchMove"
          class="border-line bg-paper sticky top-0 z-1 shrink-0 border-b p-3"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="text-sm">{{
              t('character-simulator.browse-equipments.selected-count', {
                num: batchMoveState.selectedEquipments.length,
              })
            }}</span>
            <button class="paper-action ml-auto" @click="resetBatchMoveState">
              {{ t('global.reset') }}
            </button>
            <button
              v-if="batchMoveState.currentStep === BatchMoveStep.Select"
              class="paper-action paper-action-primary"
              :disabled="!batchMoveState.selectedEquipments.length"
              @click="goSelectTargetStep"
            >
              {{ t('global.next-step') }}
            </button>
            <button v-else class="paper-action paper-action-primary" @click="handleBatchMove">
              {{ t('global.confirm') }}
            </button>
          </div>
          <p class="text-muted mt-2 text-sm">
            <template v-if="batchMoveState.currentStep === BatchMoveStep.Select">{{
              t(
                'character-simulator.character-equipments-manage.mode-batch-move-steps.step-select-caption'
              )
            }}</template>
            <template v-else-if="!batchMoveState.moveTarget">{{
              t(
                'character-simulator.character-equipments-manage.mode-batch-move-steps.move-to-head-caption'
              )
            }}</template>
            <template v-else>{{
              t(
                'character-simulator.character-equipments-manage.mode-batch-move-steps.move-to-equipment-behind-caption',
                { name: batchMoveState.moveTarget.name }
              )
            }}</template>
          </p>
        </div>
        <Draggable
          v-if="equipments.length"
          v-model="equipments"
          item-key="id"
          handle=".drag-handle"
          class="min-h-0 overflow-y-auto"
        >
          <template #item="{ element: equip }: { element: CharacterEquipment }">
            <CharacterEquipmentItemPlain
              :equipment="equip"
              :selected="marked(equip)"
              @click="selectEquipment(equip)"
            >
              <template #current-action>
                <span
                  v-if="currentEditedMode === ManageMode.Common"
                  class="drag-handle text-muted grid size-11 shrink-0 cursor-move touch-none place-items-center"
                  ><cy-icon icon="lucide:grip-vertical"
                /></span>
                <PaperRadio
                  v-else-if="
                    currentEditedMode === ManageMode.BatchMove &&
                    batchMoveState.currentStep === BatchMoveStep.Confirm &&
                    !marked(equip)
                  "
                  class="w-11 shrink-0 justify-center"
                  :selected="batchMoveState.moveTarget === equip"
                />
                <PaperChoice
                  v-else
                  class="w-11 shrink-0 justify-center"
                  :selected="marked(equip)"
                />
              </template>
            </CharacterEquipmentItemPlain>
          </template>
        </Draggable>
        <p v-else class="text-muted p-4 text-sm">
          {{ t('character-simulator.browse-equipments.no-any-equipment-tips') }}
        </p>
      </section>
    </div>
  </PaperWorkspace>
</template>

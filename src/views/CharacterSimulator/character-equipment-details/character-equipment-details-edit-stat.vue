<script lang="ts" setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Draggable from 'vuedraggable'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { StatRestriction } from '@/lib/Character/Stat'

import EquipmentEditModeButton from './equipment-edit-mode-button.vue'
import PaperNumberInput from '@/components/ui/form/paper-number-input.vue'
import CharacterEquipmentDetailsSelectStat from './character-equipment-details-select-stat.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()

const isEditing = ref(props.equipment.stats.length === 0)

watch(
  () => props.equipment,
  () => {
    isEditing.value = props.equipment.stats.length === 0
  }
)

const getStatKey = (stat: StatRestriction) => stat.statId

// const SelectStatTab = {
//   Common: 0,
//   Clone: 1,
// } as const
// type SelectStatTab = (typeof SelectStatTab)[keyof typeof SelectStatTab]

// const currentSelectStatTab = ref<SelectStatTab>(SelectStatTab.Common)

// const cloneStats = (stats: StatRestriction[]) => {
//   stats = stats.filter(
//     stat => !props.equipment.stats.some(_stat => _stat.equals(stat))
//   )
//   // eslint-disable-next-line vue/no-mutating-props
//   props.equipment.stats.push(...stats)
//   currentSelectStatTab.value = SelectStatTab.Common
// }
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="mb-1 flex shrink-0 justify-end">
      <EquipmentEditModeButton
        v-model:is-editing="isEditing"
        :label="t('character-simulator.select-stats.select-tab')"
      />
    </div>
    <div v-if="!isEditing" class="min-h-0 grow overflow-y-auto">
      <Draggable
        v-if="equipment.stats.length > 0"
        v-model="
          // eslint-disable-next-line vue/no-mutating-props
          equipment.stats
        "
        class="divide-line divide-y"
        :item-key="getStatKey"
        handle=".drag-handle"
      >
        <template #item="{ element: stat }">
          <div class="flex items-end py-1.5 @min-[20.5rem]:items-center">
            <PaperNumberInput
              v-model:value="stat.value"
              :title="stat.title"
              class="@min-[20.5rem]:[&_label]:text-ink min-w-0 @min-[20.5rem]:grid @min-[20.5rem]:grid-cols-[minmax(0,1fr)_10rem] @min-[20.5rem]:items-center @min-[20.5rem]:gap-1 @min-[28.125rem]:grid-cols-[minmax(0,1fr)_12rem] @min-[20.5rem]:[&_label]:mb-0 @min-[20.5rem]:[&_label]:wrap-anywhere @min-[28.125rem]:[&_label]:text-base"
            />
            <button
              class="paper-action w-11 shrink-0"
              :title="t('global.remove')"
              @click="equipment.removeStat(stat)"
            >
              <cy-icon icon="lucide:x" />
            </button>
            <span
              class="drag-handle text-primary-mark grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center"
            >
              <cy-icon icon="lucide:grip-vertical" />
            </span>
          </div>
        </template>
      </Draggable>
      <div v-else class="text-muted py-2 text-sm">
        {{ t('character-simulator.select-stats.stat-empty-tips') }}
      </div>
    </div>
    <CharacterEquipmentDetailsSelectStat v-else :equipment="equipment" class="min-h-0 grow" />
  </div>
</template>

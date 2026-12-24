<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { type Ref, computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Draggable from 'vuedraggable'

import { useCharacterStore } from '@/stores/views/character'
import { useCharacterBuildLabelStore } from '@/stores/views/character/setup/setupCharacterBuildLabels'

import { CharacterBuildLabel } from '@/lib/Character/Character'

import PaperChoice from '@/components/ui/form/paper-choice.vue'

import {
  equipmentLabelColors,
  getEquipmentLabelColorClasses,
} from '../common/equipment-label-colors'

interface Props {
  selectedLabels: CharacterBuildLabel[]
}
interface Emits {
  (evt: 'label-click', label: CharacterBuildLabel): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const buildLabelStore = useCharacterBuildLabelStore()

const { createBuildLabel, removeBuildLabel } = buildLabelStore

const { buildLabels } = storeToRefs(buildLabelStore)

const { equipments } = storeToRefs(useCharacterStore())

const currentEquipmentLabelIds = computed<Set<number>>(() => {
  return new Set(props.selectedLabels.map(label => label.id))
})

const currentEditedLabel: Ref<CharacterBuildLabel | null> = ref(null)
const toggleCurrentEditedLabel = (label: CharacterBuildLabel) => {
  if (currentEditedLabel.value === label) {
    currentEditedLabel.value = null
  } else {
    currentEditedLabel.value = label
  }
}

const removeLabel = (label: CharacterBuildLabel) => {
  currentEditedLabel.value = null
  if (currentEquipmentLabelIds.value.has(label.id)) {
    emit('label-click', label)
  }
  removeBuildLabel(label, equipments.value)
}

const closeEditingLabel = () => {
  currentEditedLabel.value = null
}
</script>

<template>
  <section class="paper-theme sim-theme">
    <div class="flex items-center gap-2">
      <h3 class="paper-title">
        {{ t('character-simulator.equipment-basic-editor.equipment-label')
        }}<span class="paper-rule" />
      </h3>
      <button class="paper-action text-sm" @click="createBuildLabel">
        <cy-icon icon="lucide:plus" />{{ t('global.create') }}
      </button>
    </div>
    <Draggable
      v-if="buildLabels.length"
      v-model="buildLabels"
      item-key="id"
      handle=".drag-handle"
      class="max-h-72 overflow-y-auto pr-2"
    >
      <template #item="{ element: label }">
        <div class="border-line border-t">
          <div class="flex items-center py-1">
            <PaperChoice
              class="w-11 shrink-0 justify-center"
              :selected="currentEquipmentLabelIds.has(label.id)"
              @click="emit('label-click', label)"
            />
            <button
              class="paper-action w-11 shrink-0"
              :class="{ active: currentEditedLabel === label }"
              :title="t('character-simulator.browse-equipments.change-color')"
              @click="toggleCurrentEditedLabel(label)"
            >
              <span
                class="size-4 rounded-sm"
                :class="getEquipmentLabelColorClasses(label.color).background"
              />
            </button>
            <input
              v-model="label.text"
              class="focus:border-primary-50 border-line bg-paper! h-11 min-w-0 grow rounded-xl border px-2"
            />
            <span
              class="drag-handle text-muted grid size-11 shrink-0 cursor-move touch-none place-items-center"
              ><cy-icon icon="lucide:grip-vertical"
            /></span>
          </div>
          <div v-if="currentEditedLabel === label" class="bg-primary-5 rounded-xl p-1">
            <div class="flex flex-wrap">
              <button
                v-for="color in equipmentLabelColors"
                :key="color"
                class="paper-action w-11"
                :class="{ active: label.color === color }"
                @click="((label.color = color), closeEditingLabel())"
              >
                <span
                  class="size-4 rounded-sm"
                  :class="getEquipmentLabelColorClasses(color).background"
                />
              </button>
            </div>
            <button class="paper-action text-loss! text-sm" @click="removeLabel(label)">
              <cy-icon icon="lucide:trash" />{{
                t('character-simulator.equipment-basic-editor.label-delete')
              }}
            </button>
          </div>
        </div>
      </template>
    </Draggable>
    <p v-else class="text-muted py-2 text-sm">
      {{ t('character-simulator.browse-equipments.no-labels') }}
    </p>
  </section>
</template>

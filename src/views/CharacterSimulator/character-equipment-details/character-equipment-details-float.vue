<script lang="ts" setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import PaperWorkspace from '@/components/ui/overlay/paper-workspace.vue'

import BrowseEquipmentEquippedItems from '../browse-equipments/browse-equipment-equipped-items.vue'
import BrowseEquipmentsMain from '../browse-equipments/browse-equipments-main.vue'
import CharacterEquipmentDetailsEditBasic from './character-equipment-details-edit-basic.vue'
import CharacterEquipmentDetailsEditCrystal from './character-equipment-details-edit-crystal.vue'
import CharacterEquipmentDetailsEditStat from './character-equipment-details-edit-stat.vue'
import CharacterEquipmentDetailsEditTrait from './character-equipment-details-edit-trait.vue'
import CharacterEquipmentDetails from './character-equipment-details.vue'

import { CharacterEquipmentEditModes } from './setup'

interface Props {
  initMode?: CharacterEquipmentEditModes | null
}
interface Emits {
  (evt: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const equipment = defineModel<CharacterEquipment | null>('equipment', {
  required: true,
})

const { t } = useI18n()

const currentMode = ref<CharacterEquipmentEditModes | null>(
  props.initMode ?? CharacterEquipmentEditModes.Basic
)

watch(
  () => props.initMode,
  newValue => {
    if (newValue !== null && newValue !== undefined) {
      currentMode.value = newValue
    }
  }
)

watch(equipment, (value, old) => {
  if (value && !old) {
    currentMode.value = props.initMode ?? CharacterEquipmentEditModes.Basic
  }
})

const updateCurrentMode = (value: CharacterEquipmentEditModes | null) => {
  currentMode.value = value
}

const BrowseMode = {
  Equipped: 0,
  All: 1,
} as const
export type BrowseMode = (typeof BrowseMode)[keyof typeof BrowseMode]

const browseMode = ref<BrowseMode>(BrowseMode.Equipped)
</script>

<template>
  <PaperWorkspace
    v-if="equipment"
    :title="t('character-simulator.equipment-basic-editor.title')"
    @close="emit('close')"
  >
    <div class="wd-lg:flex wd-lg:h-full wd-lg:max-w-none mx-auto w-full max-w-3xl gap-3">
      <div class="wd:flex wd-lg:h-full wd-lg:pr-2 shrink-0 gap-3 overflow-y-auto">
        <CharacterEquipmentDetails
          :current-edit-mode="currentMode"
          :equipment="equipment"
          @update:current-edit-mode="updateCurrentMode"
        />
        <div
          v-if="equipment"
          class="paper-surface wd:my-0 wd:h-full wd:w-88 my-3 w-full overflow-y-auto p-3"
        >
          <CharacterEquipmentDetailsEditBasic
            v-if="currentMode === CharacterEquipmentEditModes.Basic"
            :equipment="equipment"
          />
          <CharacterEquipmentDetailsEditStat
            v-if="currentMode === CharacterEquipmentEditModes.Stat"
            :equipment="equipment"
          />
          <CharacterEquipmentDetailsEditCrystal
            v-if="currentMode === CharacterEquipmentEditModes.Crystal"
            :equipment="equipment"
          />
          <CharacterEquipmentDetailsEditTrait
            v-if="currentMode === CharacterEquipmentEditModes.Trait"
            :equipment="equipment"
          />
        </div>
      </div>
      <section
        class="paper-surface wd-lg:h-full wd-lg:min-h-0 flex h-[min(80dvh,42rem)] min-h-80 min-w-0 grow flex-col overflow-hidden"
      >
        <h2 class="paper-title m-3 flex-none!">
          {{ t('character-simulator.equipment-basic-editor.select-equipment-to-edit-tips')
          }}<span class="paper-rule" />
        </h2>
        <div class="paper-tabs mx-2 grid grid-cols-2">
          <button
            class="paper-action"
            :class="{ active: browseMode === BrowseMode.Equipped }"
            @click="browseMode = BrowseMode.Equipped"
          >
            <cy-icon icon="lucide:check" />{{ t('character-simulator.browse-equipments.equipped') }}
          </button>
          <button
            class="paper-action"
            :class="{ active: browseMode === BrowseMode.All }"
            @click="browseMode = BrowseMode.All"
          >
            <cy-icon icon="lucide:list" />{{ t('global.all') }}
          </button>
        </div>
        <BrowseEquipmentEquippedItems
          v-if="browseMode === BrowseMode.Equipped"
          v-model:selected-equipment="equipment"
          class="mt-2 min-h-0 grow overflow-y-auto"
        />
        <BrowseEquipmentsMain v-else v-model:selected-equipment="equipment" class="min-h-0 grow" />
      </section>
    </div>
  </PaperWorkspace>
</template>

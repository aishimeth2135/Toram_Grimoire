<script lang="ts" setup>
import { computed, ref, shallowReactive, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { useElementWidthInRem } from '@/shared/composables/ElementObserver'

import { type EquipmentField, EquipmentFieldTypes } from '@/lib/Character/Character'
import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
import PaperWorkspace from '@/components/ui/overlay/paper-workspace.vue'
import EquipmentIconCircle from '@/components/views/equipment/equipment-icon-circle.vue'
import CharacterEquipmentDetailsEditBasic from './character-equipment-details-edit-basic.vue'
import CharacterEquipmentDetailsEditCrystal from './character-equipment-details-edit-crystal.vue'
import CharacterEquipmentDetailsEditStat from './character-equipment-details-edit-stat.vue'
import CharacterEquipmentDetailsEditTrait from './character-equipment-details-edit-trait.vue'
import CharacterEquipmentDetailsPicker from './character-equipment-details-picker.vue'
import CharacterEquipmentDetails from './character-equipment-details.vue'

import { CharacterEquipmentEditModes as Mode } from './setup'

interface Props {
  initMode?: Mode | null
}
interface Emits {
  (evt: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const equipment = defineModel<CharacterEquipment | null>('equipment', { required: true })

const { t } = useI18n()
const characterStore = useCharacterStore()

const field = computed<EquipmentField | undefined>(() =>
  characterStore.currentCharacter.equipmentFields.find(item => item.equipment === equipment.value)
)

const workspace = useTemplateRef('workspace')
const workspaceWidth = useElementWidthInRem(workspace)
const showSummary = computed(() => workspaceWidth.value >= 71.25)
const showList = computed(() => workspaceWidth.value >= 50)
const detailsOpen = ref(false)
const pickerOpen = ref(false)

watch([showSummary, showList], () => {
  if (showSummary.value) {
    detailsOpen.value = false
  }
  if (showList.value) {
    pickerOpen.value = false
  }
})

const tabs = [
  {
    mode: Mode.Basic,
    label: 'character-simulator.equipment-basic-editor.basic',
    editor: CharacterEquipmentDetailsEditBasic,
  },
  {
    mode: Mode.Stat,
    label: 'character-simulator.workbench.stats',
    editor: CharacterEquipmentDetailsEditStat,
  },
  {
    mode: Mode.Crystal,
    label: 'character-simulator.equipment-basic-editor.crystal',
    editor: CharacterEquipmentDetailsEditCrystal,
  },
  {
    mode: Mode.Trait,
    label: 'character-simulator.equipment-basic-editor.trait',
    editor: CharacterEquipmentDetailsEditTrait,
  },
] as const

const availableTabs = computed<(typeof tabs)[number][]>(() =>
  tabs.filter(({ mode }) => {
    if (mode === Mode.Crystal) {
      return equipment.value?.supportCrystal
    }
    if (mode === Mode.Trait) {
      return equipment.value?.supportTrait
    }
    return true
  })
)

const currentMode = ref<Mode>(props.initMode ?? Mode.Basic)
const visited = shallowReactive(new Set<Mode>())

watch(
  () => props.initMode,
  mode => {
    if (mode !== null && mode !== undefined) {
      currentMode.value = mode
    }
  }
)

watch(equipment, (item, previous) => {
  if (item && !previous) {
    currentMode.value = props.initMode ?? Mode.Basic
  }
  visited.clear()
  pickerOpen.value = false
  detailsOpen.value = false
})

// Keep visited editors mounted for this item so each owns its scroll position and search.
watch(
  [currentMode, availableTabs],
  () => {
    if (!availableTabs.value.some(tab => tab.mode === currentMode.value)) {
      currentMode.value = Mode.Basic
    }
    visited.add(currentMode.value)
  },
  { immediate: true }
)
</script>

<template>
  <PaperWorkspace
    v-if="equipment"
    :title="t('character-simulator.equipment-basic-editor.title')"
    @close="emit('close')"
  >
    <template #actions>
      <button v-if="!showList" class="paper-action shrink-0" @click="pickerOpen = true">
        <cy-icon icon="lucide:arrow-right-left" />{{
          t('character-simulator.equipment-basic-editor.pick')
        }}
      </button>
    </template>
    <div ref="workspace" class="mx-auto flex h-full min-h-0 gap-4">
      <div v-if="showSummary" class="w-[clamp(21.25rem,27%,23.75rem)] shrink-0 overflow-y-auto">
        <CharacterEquipmentDetails
          :equipment="equipment"
          :equipped="!!field"
          :is-sub="field?.type === EquipmentFieldTypes.SubWeapon"
          editing
        />
      </div>
      <section
        class="paper-surface mx-auto flex max-w-3xl min-w-0 grow flex-col overflow-hidden p-2 sm:p-3"
      >
        <div v-if="!showSummary" class="mb-2 flex shrink-0 items-center gap-2 px-1">
          <EquipmentIconCircle :equipment="equipment" :equipped="!!field" />
          <div class="min-w-0 grow">
            <div class="flex items-center gap-1">
              <span class="truncate">{{ equipment.name }}</span>
              <span
                v-if="equipment.supportRefining && equipment.refining > 0"
                class="text-primary-ink shrink-0"
                >+{{ equipment.refiningText }}</span
              >
            </div>
            <div class="text-sm" :class="field ? 'text-positive' : 'text-muted'">
              {{
                field
                  ? t('character-simulator.browse-equipments.equipped')
                  : t('character-simulator.equipment-basic-editor.unequipped')
              }}
              · {{ equipment.typeText }}
            </div>
          </div>
          <button class="paper-action shrink-0" @click="detailsOpen = true">
            {{ t('character-simulator.equipment-basic-editor.details')
            }}<cy-icon icon="lucide:chevron-down" />
          </button>
        </div>
        <div class="paper-tabs flex shrink-0">
          <button
            v-for="tab in availableTabs"
            :key="tab.mode"
            class="paper-action flex-1"
            :class="{ active: currentMode === tab.mode }"
            @click="currentMode = tab.mode"
          >
            {{ t(tab.label) }}
          </button>
        </div>
        <div :key="equipment.instanceId" class="@container min-h-0 grow">
          <template v-for="tab in availableTabs" :key="tab.mode">
            <div
              v-if="visited.has(tab.mode)"
              v-show="currentMode === tab.mode"
              class="h-full overflow-y-auto overscroll-contain px-1 pt-2"
            >
              <component :is="tab.editor" :equipment="equipment" />
            </div>
          </template>
        </div>
      </section>
      <CharacterEquipmentDetailsPicker
        v-model:equipment="equipment"
        v-model:open="pickerOpen"
        :inline="showList"
      />
    </div>
    <PaperPanel
      v-if="detailsOpen"
      :title="t('character-simulator.equipment-basic-editor.info')"
      @close="detailsOpen = false"
    >
      <CharacterEquipmentDetails
        :equipment="equipment"
        :equipped="!!field"
        :is-sub="field?.type === EquipmentFieldTypes.SubWeapon"
        editing
      />
    </PaperPanel>
  </PaperWorkspace>
</template>

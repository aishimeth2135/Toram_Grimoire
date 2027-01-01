<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, shallowRef, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { useNotify } from '@/shared/composables/Notify'

import { type Character, type EquipmentField, EquipmentFieldTypes } from '@/lib/Character/Character'
import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import EquipmentBrowseActions from '../browse-equipments/equipment-browse-actions.vue'
import BrowseEquipmentsMain from '../browse-equipments/browse-equipments-main.vue'
import CharacterEquipmentAppendActions from '../browse-equipments/character-equipment-append-actions.vue'
import { getEquipmentFieldFilterOptions, useEquipmentActions } from '../browse-equipments/setup'
import CharacterEquipmentDetails from '../character-equipment-details/character-equipment-details.vue'
import CharacterEquipmentsManage from '../character-equipments-manage/character-equipments-manage.vue'
import EquipmentIcon from '@/components/views/equipment/equipment-icon.vue'
import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
import CharacterStatCompare from '../character-stats/character-stat-compare.vue'

import { useCharacterSimulatorState } from '../setup'

defineOptions({ name: 'CharacterEquipmentFields' })

const { t } = useI18n()
const notify = useNotify()
const store = useCharacterStore()
const { currentCharacter, equipments } = storeToRefs(store)
const { editEquipment } = useCharacterSimulatorState()
const equipmentTypes = getEquipmentFieldFilterOptions()
const icons = [
  'lucide:sword',
  'lucide:shield',
  'lucide:shirt',
  'lucide:crown',
  'lucide:gem',
  'lucide:sparkles',
]
const slot = ref(0)

interface FieldTab {
  icon: string
  index: number
  equipment: CharacterEquipment | null
}

const tabs = computed<FieldTab[]>(() =>
  icons.map((icon, idx) => {
    const index = idx === 5 ? Math.max(5, slot.value) : idx
    return {
      icon,
      index,
      equipment: currentCharacter.value.equipmentFields[index].equipment,
    }
  })
)
const currentField = computed<EquipmentField>(
  () => currentCharacter.value.equipmentFields[slot.value]
)
const isSub = computed(() => currentField.value.type === EquipmentFieldTypes.SubWeapon)
const slotName = computed(() =>
  slot.value < 5
    ? t('character-simulator.workbench.slots.' + slot.value)
    : t('character-simulator.workbench.avatar', { n: slot.value - 4 })
)
const equipmentsManageVisible = ref(false)

const candidate = shallowRef<CharacterEquipment | null>(null)
const comparisonTabs = [
  { id: 'stats', label: 'character-simulator.workbench.compare' },
  { id: 'original', label: 'character-simulator.workbench.original-equipment' },
] as const

const comparisonTab = ref<(typeof comparisonTabs)[number]['id']>('stats')

watch(candidate, () => {
  comparisonTab.value = 'stats'
})

const compatible = computed(
  () =>
    !!candidate.value &&
    equipmentTypes.get(currentField.value.type)?.includes(candidate.value.type) &&
    (!isSub.value || currentCharacter.value.subWeaponValid(candidate.value.type))
)

watch(currentField, () => {
  candidate.value = null
})

watch(
  () => equipments.value.length,
  () => {
    if (candidate.value && !equipments.value.includes(candidate.value)) {
      candidate.value = null
    }
  }
)

const preview = computed<Character>(() => {
  const copy = currentCharacter.value.clone()
  if (compatible.value) {
    copy.equipmentFields[slot.value].setEquipment(candidate.value)
  }
  return copy
})

const losesSub = computed(
  () =>
    !!currentCharacter.value.fieldEquipment(EquipmentFieldTypes.SubWeapon) &&
    !preview.value.fieldEquipment(EquipmentFieldTypes.SubWeapon)
)

const comparedStats = store.setupCharacterComparedStatCategoryResults(preview, currentCharacter)

const confirmEquipment = (equipment: CharacterEquipment | null) => {
  if (equipment && !compatible.value) {
    return
  }

  currentField.value.setEquipment(equipment)
  candidate.value = null
}

const unequip = () => {
  const character = currentCharacter.value
  const field = currentField.value
  const previous = field.equipment
  if (!previous) {
    return
  }

  const sub = character.equipmentField(EquipmentFieldTypes.SubWeapon)
  const previousSub = sub.equipment

  field.setEquipment(null)
  const restoreSub = field.type === EquipmentFieldTypes.MainWeapon && previousSub !== sub.equipment

  notify.undo(t('character-simulator.workbench.changed-slot', { slot: slotName.value }), {
    icon: 'lucide:arrow-right-left',
    label: t('global.recovery'),
    failureMessage: t('character-simulator.workbench.undo-unavailable'),
    onUndo: () => {
      if (
        !store.characters.includes(character) ||
        field.equipment !== null ||
        !store.equipments.includes(previous)
      ) {
        return false
      }
      if (
        restoreSub &&
        (sub.equipment || !previousSub || !store.equipments.includes(previousSub))
      ) {
        return false
      }
      if (field === sub && !character.subWeaponValid(previous.type)) {
        return false
      }
      if (
        field.type === EquipmentFieldTypes.MainWeapon &&
        sub.equipment &&
        !character.subWeaponValid(sub.equipment.type, previous.type)
      ) {
        return false
      }

      field.setEquipment(previous)
      if (restoreSub) {
        sub.setEquipment(previousSub)
      }
    },
  })
}

const { copyEquipment, removeEquipment } = useEquipmentActions(candidate)

const removeCandidate = () => {
  removeEquipment()
  candidate.value = null
}

const editCandidate = () => {
  if (candidate.value) {
    editEquipment(candidate.value)
  }
  candidate.value = null
}
</script>

<template>
  <div>
    <div class="sim-equipment-slots border-line mb-3 grid grid-cols-6 border-b">
      <button
        v-for="(tab, i) in tabs"
        :key="tab.icon"
        :title="t('character-simulator.workbench.slots.' + i)"
        class="relative flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 border-b-2 text-sm @min-[37.5rem]:flex-row @min-[37.5rem]:gap-2 @min-[37.5rem]:text-base"
        :class="
          slot === tab.index
            ? 'border-primary-mark text-primary-ink'
            : 'text-muted border-transparent'
        "
        @click="slot = tab.index"
      >
        <EquipmentIcon v-if="tab.equipment" :equipment="tab.equipment" width="1.35rem" />
        <cy-icon v-else :icon="tab.icon" width="1.25rem" />
        {{ t('character-simulator.workbench.slot-tabs.' + i) }}
        <span
          v-if="slot === tab.index"
          class="bg-primary-mark absolute -bottom-1 size-2 rotate-45"
        />
      </button>
    </div>
    <div v-if="slot >= 5" class="sim-avatar-slots paper-tabs mb-3 grid grid-cols-3">
      <button
        v-for="n in 3"
        :key="n"
        class="paper-action"
        :class="{ active: slot === 4 + n }"
        @click="slot = 4 + n"
      >
        {{ t('character-simulator.workbench.avatar', { n }) }}
      </button>
    </div>
    <div class="grid items-start gap-4 @min-[71.875rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <CharacterEquipmentDetails
          v-if="currentField.equipment"
          :equipment="currentField.equipment"
          :is-sub="isSub"
          equipped
        />
        <div v-else class="paper-surface text-muted flex items-center justify-center gap-2 p-5">
          <cy-icon :icon="tabs[Math.min(slot, 5)].icon" />{{
            t('character-simulator.main-tips.no-equipment-selected')
          }}
        </div>
      </div>
      <div class="min-w-0">
        <BrowseEquipmentsMain
          :selected-equipment="null"
          :current-field="currentField"
          class="paper-surface overflow-clip"
          :class="{ 'h-[clamp(24rem,65dvh,50rem)]': equipments.length }"
          @update:selected-equipment="candidate = $event"
        >
          <template #actions>
            <button v-if="currentField.equipment" class="paper-action text-sm" @click="unequip">
              <cy-icon icon="lucide:circle-minus" />{{ t('character-simulator.workbench.remove') }}
            </button>
            <div class="ml-auto flex items-center">
              <CharacterEquipmentAppendActions icon-only />
              <button
                class="paper-action min-w-11"
                :title="t('character-simulator.character-equipments-manage.title')"
                @click="equipmentsManageVisible = true"
              >
                <cy-icon icon="lucide:sliders-horizontal" width="1.25rem" />
              </button>
            </div>
          </template>
        </BrowseEquipmentsMain>
        <CharacterEquipmentsManage v-model:visible="equipmentsManageVisible" />
      </div>
    </div>
    <PaperPanel v-if="candidate" wide :title="slotName" @close="candidate = null">
      <div
        class="grid content-start items-start gap-5 max-[760px]:min-h-[calc(94dvh-9rem)] min-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div>
          <CharacterEquipmentDetails :equipment="candidate" :is-sub="isSub" />
          <EquipmentBrowseActions
            class="mt-1 border-none"
            @copy="copyEquipment"
            @remove="removeCandidate"
          />
          <div v-if="currentField.equipment" class="text-muted mt-3 text-sm">
            {{ t('character-simulator.workbench.original') }}　{{ currentField.equipment.name }}
            <span v-if="currentField.equipment.refining"
              >+{{ currentField.equipment.refiningText }}</span
            >
          </div>
          <p v-if="losesSub" class="text-loss mt-2">
            {{ t('character-simulator.workbench.removed-sub') }}
          </p>
        </div>
        <div class="flex min-w-0 flex-col min-[760px]:h-[min(65dvh,42rem)]">
          <cy-tabs
            v-model="comparisonTab"
            plain
            class="border-line mb-3 shrink-0 border-b text-center"
          >
            <cy-tab
              v-for="tab in comparisonTabs"
              :key="tab.id"
              :value="tab.id"
              class="relative flex-1"
            >
              {{ t(tab.label) }}
              <span
                v-if="comparisonTab === tab.id"
                class="bg-primary-mark absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45"
              />
            </cy-tab>
          </cy-tabs>
          <div
            v-show="comparisonTab === 'stats'"
            class="min-[760px]:overflow-auto min-[760px]:pr-2"
          >
            <CharacterStatCompare
              v-if="compatible"
              :before="store.characterStatCategoryResults"
              :after="comparedStats"
            />
            <p v-else class="text-loss">
              {{ t('character-simulator.workbench.incompatible') }}
            </p>
          </div>
          <div
            v-if="comparisonTab === 'original'"
            class="min-[760px]:overflow-auto min-[760px]:pr-2"
          >
            <CharacterEquipmentDetails
              v-if="currentField.equipment"
              :equipment="currentField.equipment"
              :is-sub="isSub"
              equipped
              readonly
            />
            <p v-else class="text-muted py-4 text-center">
              {{ t('character-simulator.main-tips.no-equipment-selected') }}
            </p>
          </div>
        </div>
      </div>
      <template #actions>
        <button class="paper-action mr-auto shrink-0 px-1!" @click="editCandidate">
          <cy-icon icon="lucide:pencil" />{{ t('character-simulator.workbench.edit') }}
        </button>
        <button class="paper-action" @click="candidate = null">{{ t('global.cancel') }}</button>
        <button
          v-if="candidate !== currentField.equipment"
          class="paper-action paper-action-primary px-3!"
          :disabled="!compatible"
          @click="confirmEquipment(candidate)"
        >
          {{ t('character-simulator.workbench.replace', { slot: slotName }) }}
        </button>
        <button v-else class="paper-action paper-action-primary" @click="confirmEquipment(null)">
          {{ t('character-simulator.workbench.remove') }}
        </button>
      </template>
    </PaperPanel>
  </div>
</template>

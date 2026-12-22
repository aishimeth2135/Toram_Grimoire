<template>
  <div class="sq-menu">
    <button
      class="paper-action whitespace-nowrap tabular-nums"
      :title="t('skill-query.skill-level')"
      @click="toggleSkillLevel"
    >
      <cy-icon icon="lucide:arrow-down-1-0" small />
      Lv.{{ skillLevel }}
    </button>
    <button
      v-for="{ key } in equipmentOptions"
      :key="key"
      class="paper-action text-sm"
      :title="t(equipmentTitleKeys[key])"
      @click="toggleCurrentEquipment(key)"
    >
      <cy-icon
        :icon="
          selectedEquipment[key] !== null
            ? getEquipmentImagePath(selectedEquipment[key])
            : 'lucide:circle-dot'
        "
      />
      {{ getEquipmentText(selectedEquipment[key]) }}
    </button>
    <div class="ml-auto flex items-center">
      <cy-popover
        v-if="skillItem"
        tag="button"
        class="paper-action w-11"
        :title="t('skill-query.switch-equipment')"
        placement="bottom-end"
        custom
        popper-content-class="skill-popover paper-theme paper-frame tabular-nums w-80 max-w-full p-3 shadow-md"
      >
        <template #default="{ shown }">
          <cy-icon :icon="shown ? 'lucide:x' : 'lucide:layers'" width="1.125rem" />
        </template>
        <template #popper="{ hide }">
          <div class="flex items-center gap-2">
            <h2 class="paper-title">
              {{ t('skill-query.switch-equipment') }}<span class="paper-rule" />
            </h2>
            <button class="paper-action w-11" @click="hide"><cy-icon icon="lucide:x" /></button>
          </div>
          <p class="text-muted mb-3 text-sm">
            {{ t('skill-query.quick-switch-equipment-type-caption') }}
          </p>
          <SkillSwitchEffectButtons
            :skill-item="skillItem"
            :selected-equipment="selectedEquipment"
            @select-equipment="emit('update:selected-equipment', $event)"
          />
        </template>
      </cy-popover>
      <cy-popover
        tag="button"
        class="paper-action w-11"
        :title="t('skill-query.settings')"
        placement="bottom-end"
        custom
        popper-content-class="skill-popover paper-theme paper-frame tabular-nums w-[28rem] max-w-full px-3 pb-3 shadow-md"
      >
        <template #default="{ shown }">
          <cy-icon :icon="shown ? 'lucide:x' : 'lucide:sliders-horizontal'" width="1.125rem" />
        </template>
        <template #popper="{ hide }">
          <div class="bg-paper sticky top-0 z-1 flex items-center gap-2 py-1">
            <h2 class="paper-title">{{ t('skill-query.settings') }}<span class="paper-rule" /></h2>
            <button class="paper-action w-11" @click="hide"><cy-icon icon="lucide:x" /></button>
          </div>
          <div
            v-for="{ key, value } in equipmentOptions"
            :key="key"
            class="border-line mb-2 border-b pb-1"
          >
            <div class="text-muted text-sm">{{ t(equipmentTitleKeys[key]) }}</div>
            <cy-button-radio-group
              :value="selectedEquipment[key]"
              @update:value="toggleCurrentEquipment(key, $event)"
            >
              <CyButtonRadioGroupItem
                v-for="equip in value"
                :key="equip ?? '--none--'"
                :value="equip"
              >
                <span class="flex items-center gap-1">
                  <cy-icon v-if="equip !== null" :icon="getEquipmentImagePath(equip)" />
                  {{ getEquipmentText(equip) }}
                </span>
              </CyButtonRadioGroupItem>
            </cy-button-radio-group>
          </div>
          <div class="flex items-center justify-between gap-2 py-1">
            <div>
              {{ t('skill-query.skill-level') }}
              <div class="text-muted text-sm">1 – 10</div>
            </div>
            <cy-input-counter
              v-model:value="skillLevel"
              :range="[1, 10]"
              inline
              input-width="3.5rem"
            />
          </div>
          <div class="flex items-center justify-between gap-2 py-1">
            <div>
              {{ t('skill-query.character-level') }}
              <div class="text-muted text-sm">1 – {{ CHARACTER_MAX_LEVEL }}</div>
            </div>
            <cy-input-counter
              v-model:value="characterLevel"
              :range="[1, CHARACTER_MAX_LEVEL]"
              :step="10"
              inline
              input-width="3.5rem"
            />
          </div>
          <div class="border-line text-muted mt-2 border-t pt-3 text-sm">
            {{ t('skill-query.formula-display-mode.title') }}
          </div>
          <cy-button-radio-group v-model:value="formulaDisplayMode">
            <CyButtonRadioGroupItem :value="FormulaDisplayModes.Normal">{{
              t('skill-query.formula-display-mode.normal')
            }}</CyButtonRadioGroupItem>
            <CyButtonRadioGroupItem :value="FormulaDisplayModes.OriginalFormula">{{
              t('skill-query.formula-display-mode.original-formula')
            }}</CyButtonRadioGroupItem>
          </cy-button-radio-group>
        </template>
      </cy-popover>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { CHARACTER_MAX_LEVEL } from '@/lib/Character/Character'
import { type EquipmentRestrictionsBaseKeys, EquipmentRestrictions } from '@/lib/Character/Stat'
import { SkillTree } from '@/lib/Skill/Skill'
import { SkillComputingContainer, SkillItem } from '@/lib/Skill/SkillComputing'
import { FormulaDisplayModes } from '@/lib/Skill/SkillComputing'

import CyButtonRadioGroupItem from '@/components/ui/button/cy-button-radio-group-item.vue'

import SkillSwitchEffectButtons from '../skill-switch-effect-buttons.vue'

import { useSkillQueryState } from '../setup'
import { setupEquipmentSelect, setupSkillLevel } from './setup'

const equipmentTitleKeys = {
  main: 'skill-query.equipment.main: title',
  sub: 'skill-query.equipment.sub: title',
  body: 'skill-query.equipment.body: title',
} as const satisfies { [K in EquipmentRestrictionsBaseKeys]: `skill-query.equipment.${K}: title` }

defineOptions({
  name: 'SkillQueryMenu',
})

interface Props {
  skillItem: SkillItem | null
  skillTree: SkillTree
  skillComputingContainer: SkillComputingContainer
  selectedEquipment: EquipmentRestrictions
}
interface Emits {
  (evt: 'update:selected-equipment', value: EquipmentRestrictions): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { skillTree, selectedEquipment, skillComputingContainer: computingContainer } = toRefs(props)

const { skillLevel, characterLevel } = useSkillQueryState()

const formulaDisplayMode = computed<FormulaDisplayModes>({
  get() {
    return computingContainer.value.config.formulaDisplayMode
  },
  set(value) {
    computingContainer.value.config.formulaDisplayMode = value
  },
})

const { equipmentOptions, getEquipmentText, getEquipmentImagePath, toggleCurrentEquipment } =
  setupEquipmentSelect(skillTree, selectedEquipment, emit)

const { toggleSkillLevel } = setupSkillLevel(skillLevel)

const { t } = useI18n()
</script>

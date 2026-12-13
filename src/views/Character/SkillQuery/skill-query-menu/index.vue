<template>
  <AppLayoutBottom>
    <template #default>
      <div class="flex items-center">
        <div class="flex items-center space-x-4 px-2">
          <cy-button-plain icon="lucide:arrow-down-1-0" @click="toggleSkillLevel">
            {{ `Lv.${skillLevel}` }}
          </cy-button-plain>
          <cy-button-plain
            v-for="{ key } in equipmentOptions"
            :key="key"
            :icon="
              selectedEquipment[key] !== null
                ? getEquipmentImagePath(selectedEquipment[key])
                : 'lucide:circle-dot'
            "
            @click="toggleCurrentEquipment(key)"
          >
            {{ getEquipmentText(selectedEquipment[key]) }}
          </cy-button-plain>
        </div>
        <cy-button-icon
          class="ml-auto"
          :icon="advancedMenuVisible ? 'lucide:circle-chevron-down' : 'lucide:circle-chevron-up'"
          @click="handlingToggleAdvancedMenu"
        />
      </div>
    </template>
    <template #side-buttons>
      <cy-button-circle
        v-if="skillItem"
        icon="mdi:checkbox-multiple-blank-circle-outline"
        color="blue"
        toggle
        float
        :selected="switchEffectVisible"
        @click="toggleSwitchEffect"
      />
      <cy-button-circle
        icon="lucide:arrow-up-to-line"
        color="fuchsia"
        float
        @click="emit('go-skill-top')"
      />
    </template>
    <template #main-content>
      <AppLayoutBottomContent v-if="advancedMenuVisible" class="p-4">
        <div class="space-y-3">
          <div v-for="{ key, value } in equipmentOptions" :key="key">
            <div class="text-primary-30 text-sm">
              {{ t(equipmentTitleKeys[key]) }}
            </div>
            <cy-button-radio-group
              :value="selectedEquipment[key]"
              class="items-start"
              @update:value="toggleCurrentEquipment(key, $event)"
            >
              <CyButtonRadioGroupItem
                v-for="equip in value"
                :key="equip ?? '--none--'"
                :value="equip"
              >
                <span class="flex items-center">
                  <cy-icon
                    v-if="equip !== null"
                    :icon="CharacterEquipment.getImagePath(equip)"
                    class="mr-1"
                  />
                  {{ getEquipmentText(equip) }}
                </span>
              </CyButtonRadioGroupItem>
            </cy-button-radio-group>
          </div>
        </div>
        <div class="text-primary-30 mt-3 text-sm">
          {{ t('skill-query.main-menu-title-common') }}
        </div>
        <div class="mt-2 space-y-2">
          <div>
            <cy-input-counter
              v-model:value="skillLevel"
              :range="[1, 10]"
              :title="t('skill-query.skill-level')"
            />
          </div>
          <div>
            <cy-input-counter
              v-model:value="characterLevel"
              :range="[1, CHARACTER_MAX_LEVEL]"
              :step="10"
              :title="t('skill-query.character-level')"
            />
          </div>
        </div>
        <div class="mt-4">
          <div class="text-primary-30 text-sm">
            {{ t('skill-query.formula-display-mode.title') }}
          </div>
          <cy-button-radio-group
            v-model:value="formulaDisplayMode"
            :options="[
              {
                value: FormulaDisplayModes.Normal,
                text: t('skill-query.formula-display-mode.normal'),
              },
              {
                value: FormulaDisplayModes.OriginalFormula,
                text: t('skill-query.formula-display-mode.original-formula'),
              },
            ]"
            class="items-center"
          />
        </div>
      </AppLayoutBottomContent>
    </template>
    <template #side-contents>
      <AppLayoutBottomContent v-if="switchEffectVisible" class="px-3 py-2.5">
        <div class="text-primary-30 px-2 text-sm">
          {{ t('skill-query.quick-switch-equipment-type-caption') }}
        </div>
        <div class="mt-2">
          <SkillSwitchEffectButtons
            :skill-item="skillItem!"
            @select-equipment="emit('update:selected-equipment', $event)"
          />
        </div>
      </AppLayoutBottomContent>
    </template>
  </AppLayoutBottom>
</template>

<script lang="ts" setup>
import { computed, ref, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggle } from '@/shared/composables/State'

import { CHARACTER_MAX_LEVEL } from '@/lib/Character/Character'
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { type EquipmentRestrictionsBaseKeys, EquipmentRestrictions } from '@/lib/Character/Stat'
import { SkillTree } from '@/lib/Skill/Skill'
import { SkillComputingContainer, SkillItem } from '@/lib/Skill/SkillComputing'
import { FormulaDisplayModes } from '@/lib/Skill/SkillComputing'

import AppLayoutBottomContent from '@/components/app-layout/app-layout-bottom-content.vue'
import AppLayoutBottom from '@/components/app-layout/app-layout-bottom.vue'
import CyButtonRadioGroupItem from '@/components/cyteria/cy-button/cy-button-radio-group-item.vue'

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
const props = defineProps<Props>()

interface Emits {
  (evt: 'update:selected-equipment', value: EquipmentRestrictions): void
  (evt: 'go-skill-top'): void
}
const emit = defineEmits<Emits>()

const { skillTree, skillComputingContainer: computingContainer } = toRefs(props)

const { skillLevel, characterLevel } = useSkillQueryState()

const formulaDisplayMode = computed<FormulaDisplayModes>({
  get() {
    return computingContainer.value.config.formulaDisplayMode
  },
  set(value) {
    computingContainer.value.config.formulaDisplayMode = value
  },
})

const advancedMenuVisible = ref(false)
const switchEffectVisible = ref(false)

const toggleAdvancedMenu = useToggle(advancedMenuVisible)
const toggleSwitchEffect = useToggle(switchEffectVisible)

const handlingToggleAdvancedMenu = () => {
  toggleAdvancedMenu()
  toggleSwitchEffect(false)
}

const { equipmentOptions, getEquipmentText, getEquipmentImagePath, toggleCurrentEquipment } =
  setupEquipmentSelect(skillTree, emit)

const { toggleSkillLevel } = setupSkillLevel(skillLevel)

const { t } = useI18n()
</script>

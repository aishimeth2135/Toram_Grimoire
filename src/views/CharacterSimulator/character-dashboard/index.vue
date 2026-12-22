<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { Character } from '@/lib/Character/Character'

import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterComparison from '../character-comparison/character-comparison.vue'
import CharacterDashboardDamageCharts from './character-dashboard-damage-charts.vue'
import CharacterDashboardEquipmentField from './character-dashboard-equipment-field.vue'
import CharacterDashboardFoodBuild from './character-dashboard-food-build.vue'
import CharacterDashboardConsumableBuild from './character-dashboard-consumable-build.vue'
import CharacterDashboardRegistletBuild from './character-dashboard-registlet-build.vue'
import CharacterDashboardSection from './character-dashboard-section.vue'
import CharacterDashboardSkillBuild from './character-dashboard-skill-build.vue'

import { useCharacterSimulatorState } from '../setup'

defineOptions({
  name: 'CharacterDashboard',
})

const { t } = useI18n()
const characterStore = useCharacterStore()
const { currentCharacter: character } = storeToRefs(characterStore)

const validBaseStats = computed<Character['baseStats']>(() =>
  character.value.baseStats
    .filter(stat => stat.value > 1)
    .sort((left, right) => right.value - left.value)
)

const characterState = computed(() => characterStore.getCharacterState(character.value))

const { setCurrentTab } = useCharacterSimulatorState()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3">
    <div class="sim-paper p-4">
      <button
        class="sim-title w-full cursor-pointer text-left"
        @click="setCurrentTab(CharacterSimulatorRouteNames.Basic)"
      >
        {{ character.name }} · Lv. {{ character.level }}
        <span class="sim-rule" />
        <cy-icon icon="lucide:pencil" />
      </button>
      <div v-if="validBaseStats.length" class="mt-3 flex flex-wrap gap-2">
        <div
          v-for="stat in validBaseStats"
          :key="stat.name"
          class="bg-primary-5 flex items-center gap-3 rounded-lg px-3 py-1 text-sm"
        >
          {{ stat.name }} <span class="text-primary-80 text-lg">{{ stat.value }}</span>
        </div>
      </div>
    </div>
    <CharacterDashboardSection
      default-expanded
      :title="t('character-simulator.character-dashboard.character-build-title')"
      title-icon="lucide:layout-dashboard"
    >
      <div class="grid min-w-0 @min-[1120px]:grid-cols-2">
        <div class="relative w-full min-w-0 border-b border-(--sim-line) py-2">
          <details>
            <summary class="text-primary-80 cursor-pointer px-4 py-2">
              {{ t('character-simulator.equipment-info.equipment') }} ·
              {{ character.equipmentFields.filter(field => !field.isEmpty).length }} /
              {{ character.equipmentFields.length }}
            </summary>
            <template v-if="character.equipmentFields.some(field => !field.isEmpty)">
              <CharacterDashboardEquipmentField
                v-for="(equipmentField, idx) in character.equipmentFields.filter(
                  field => field.equipment
                )"
                :key="equipmentField.fieldId"
                :equipment-field="equipmentField"
                :class="idx % 2 !== 0 ? 'bg-primary-5/50' : ''"
              />
            </template>
            <div v-else class="text-primary-40 px-4 py-2 text-sm">
              {{ t('character-simulator.character-dashboard.no--any-equipment-tips') }}
            </div>
          </details>
          <button
            class="sim-action absolute top-2 right-2"
            @click="setCurrentTab(CharacterSimulatorRouteNames.Equipment)"
          >
            <cy-icon icon="lucide:square-pen" />
          </button>
        </div>
        <div class="flex w-full min-w-0 flex-col items-start">
          <CharacterDashboardSkillBuild
            v-if="characterState.skillBuild"
            :skill-build="characterState.skillBuild"
          />
          <CharacterDashboardFoodBuild
            v-if="characterState.foodBuild"
            class="border-primary-10 border-t"
            :food-build="characterState.foodBuild"
          />
          <CharacterDashboardConsumableBuild
            v-if="characterState.consumableBuild"
            class="border-primary-10 border-t"
            :consumable-build="characterState.consumableBuild"
          />
          <CharacterDashboardRegistletBuild
            v-if="characterState.registletBuild"
            class="border-primary-10 border-t"
            :registlet-build="characterState.registletBuild"
          />
        </div>
      </div>
    </CharacterDashboardSection>
    <CharacterDashboardDamageCharts />
    <CharacterComparison />
  </div>
</template>

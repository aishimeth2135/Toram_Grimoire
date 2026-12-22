<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { CharacterStatResultWithId } from '@/stores/views/character/setup'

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

const importantStats = computed<CharacterStatResultWithId[]>(() =>
  characterStore.characterStatCategoryResults
    .flatMap(group => group.stats)
    .filter(
      stat => !stat.hidden && ['max_hp', 'max_mp', 'atk', 'matk', 'def', 'mdef'].includes(stat.id)
    )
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
        {{ character.name }} · Lv. {{ character.level
        }}<cy-icon icon="lucide:pencil" class="ml-auto" />
      </button>
      <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-(--sim-muted)">
        <span v-for="stat in character.baseStats" :key="stat.name"
          >{{ stat.name }} {{ stat.value }}</span
        >
      </div>
      <div class="mt-3 grid grid-cols-2 gap-2 border-t border-(--sim-line) pt-3 sm:grid-cols-3">
        <div
          v-for="stat in importantStats"
          :key="stat.id"
          class="bg-primary-5 flex flex-wrap items-center justify-between gap-1 rounded-lg px-2 py-1 text-sm"
        >
          {{ stat.name }} <span class="text-primary-80 text-lg">{{ stat.displayValue }}</span>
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

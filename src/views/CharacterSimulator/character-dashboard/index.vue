<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { Character } from '@/lib/Character/Character'
import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterComparison from '../character-comparison/character-comparison.vue'
import EquipmentIcon from '@/components/views/equipment/equipment-icon.vue'
import CharacterDashboardDamageCharts from './character-dashboard-damage-charts.vue'
import CharacterDashboardEquipmentField from './character-dashboard-equipment-field.vue'
import CharacterDashboardFoodBuild from './character-dashboard-food-build.vue'
import CharacterDashboardConsumableBuild from './character-dashboard-consumable-build.vue'
import CharacterDashboardRegistletBuild from './character-dashboard-registlet-build.vue'
import CharacterDashboardSection from './character-dashboard-section.vue'
import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'
import CharacterDashboardSkillBuild from './character-dashboard-skill-build.vue'

import { useCharacterSimulatorState } from '../setup'

defineOptions({ name: 'CharacterDashboard' })

const { t } = useI18n()
const { currentCharacter: character, currentCharacterState: builds } =
  storeToRefs(useCharacterStore())
const { setCurrentTab } = useCharacterSimulatorState()

const validBaseStats = computed<Character['baseStats']>(() =>
  character.value.baseStats
    .filter(stat => stat.value > 1)
    .sort((left, right) => right.value - left.value)
)

interface EquippedSlot {
  index: number
  equipment: CharacterEquipment
}

const equipped = computed<EquippedSlot[]>(() =>
  character.value.equipmentFields.flatMap(({ equipment }, index) =>
    equipment ? [{ equipment, index }] : []
  )
)
</script>

<template>
  <div class="@container flex min-w-0 flex-col gap-3">
    <section class="sim-paper py-2 pr-2 pl-4">
      <div class="flex items-center gap-2">
        <h2 class="sim-title min-w-0">
          <span class="text-lg text-(--sim-ink)">{{ character.name }}</span>
          <span class="text-primary-80 shrink-0 text-sm tabular-nums"
            >Lv. {{ character.level }}</span
          >
          <span class="sim-rule" />
        </h2>
        <button
          type="button"
          class="sim-action shrink-0 text-sm"
          @click="setCurrentTab(CharacterSimulatorRouteNames.Basic)"
        >
          <cy-icon icon="lucide:square-pen" />{{ t('character-simulator.workbench.edit') }}
        </button>
      </div>
      <div v-if="validBaseStats.length" class="mb-1 flex flex-wrap items-baseline gap-x-4">
        <span class="text-sm text-(--sim-muted)">{{
          t('character-simulator.character-basic.character-stat-points')
        }}</span>
        <dl class="flex flex-wrap gap-x-4 gap-y-1">
          <div v-for="stat in validBaseStats" :key="stat.name" class="flex items-baseline gap-2">
            <dt class="text-sm text-(--sim-muted)">{{ stat.name }}</dt>
            <dd class="text-primary-80 text-lg tabular-nums">{{ stat.value }}</dd>
          </div>
        </dl>
      </div>
      <p v-else class="pb-2 text-sm text-(--sim-muted)">
        {{ t('character-simulator.character-dashboard.no-points') }}
      </p>
    </section>
    <CharacterDashboardSection
      default-expanded
      :title="t('character-simulator.character-dashboard.character-build-title')"
    >
      <div class="divide-y divide-(--sim-line) px-2">
        <CharacterDashboardSideWrapper
          icon="lucide:swords"
          :label="t('character-simulator.equipment-info.equipment')"
          :title="`${equipped.length} / ${character.equipmentFields.length}`"
          :tab-path-name="CharacterSimulatorRouteNames.Equipment"
          :empty-text="
            equipped.length
              ? ''
              : t('character-simulator.character-dashboard.no--any-equipment-tips')
          "
        >
          <template #summary>
            <span class="hidden flex-wrap items-center gap-2 @xl:flex">
              <EquipmentIcon
                v-for="slot in equipped"
                :key="slot.index"
                :equipment="slot.equipment"
                :title="slot.equipment.name"
              />
            </span>
          </template>
          <div class="divide-y divide-(--sim-line)">
            <CharacterDashboardEquipmentField
              v-for="slot in equipped"
              :key="slot.index"
              :equipment="slot.equipment"
              :index="slot.index"
            />
          </div>
        </CharacterDashboardSideWrapper>
        <CharacterDashboardSkillBuild :skill-build="builds.skillBuild" />
        <CharacterDashboardFoodBuild :food-build="builds.foodBuild" />
        <CharacterDashboardConsumableBuild :consumable-build="builds.consumableBuild" />
        <CharacterDashboardRegistletBuild :registlet-build="builds.registletBuild" />
      </div>
    </CharacterDashboardSection>
    <CharacterDashboardDamageCharts />
    <CharacterComparison />
  </div>
</template>

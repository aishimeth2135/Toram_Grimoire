<template>
  <div class="min-[800px]:grid min-[800px]:grid-cols-[minmax(0,1fr)_340px] min-[800px]:gap-4">
    <div class="mb-3 grid grid-cols-2 min-[800px]:hidden">
      <button class="sim-action" :class="{ active: tabIndex === 0 }" @click="tabIndex = 0">
        {{ t('character-simulator.character-damage.title') }}
      </button>
      <button class="sim-action" :class="{ active: tabIndex === 1 }" @click="tabIndex = 1">
        {{ t('character-simulator.workbench.target') }}
      </button>
    </div>
    <div
      :class="{ 'max-[800px]:hidden': tabIndex !== 0 }"
      class="min-w-0 min-[800px]:max-h-[76dvh] min-[800px]:overflow-y-auto"
    >
      <div v-if="validResultStates.length > 0" class="w-full overflow-x-auto py-4">
        <CardRowsWrapper>
          <CharacterDamageSkillGroup
            v-for="group in validResultStateGroups"
            :key="group.skillTree.skillTreeId"
            :skill-tree="group.skillTree"
            :skill-results-states="group.states"
          />
        </CardRowsWrapper>
      </div>
      <cy-default-tips v-else>
        {{ t('character-simulator.character-damage.no-any-skill-tips') }}
        <button class="sim-action sim-primary mt-3" @click="emit('skills')">
          {{ t('character-simulator.skill-build.title') }}
        </button></cy-default-tips
      >
      <div class="mt-2 space-y-2">
        <div class="gap-icon text-red-60 flex items-start text-sm">
          <cy-icon icon="lucide:info" small class="icon-first-line text-red-40" />
          {{ t('character-simulator.skill-build.skill-branch-state-save-tips-1') }}
        </div>
        <div class="gap-icon text-red-60 flex items-start text-sm">
          <cy-icon icon="lucide:info" small class="icon-first-line text-red-40" />
          {{ t('character-simulator.skill-build.skill-branch-state-save-tips-2') }}
        </div>
        <div class="gap-icon text-primary-50 flex items-start text-sm">
          <cy-icon icon="lucide:info" small class="icon-first-line text-primary-30" />
          {{ t('character-simulator.character-damage.basic-tips.0') }}
        </div>
        <div class="gap-icon text-primary-50 flex items-start text-sm">
          <cy-icon icon="lucide:info" small class="icon-first-line text-primary-30" />
          {{ t('character-simulator.character-damage.test-version-tips') }}
        </div>
      </div>
    </div>
    <div
      :class="{ 'max-[800px]:hidden': tabIndex !== 1 }"
      class="min-w-0 min-[800px]:max-h-[76dvh] min-[800px]:overflow-y-auto min-[800px]:border-l min-[800px]:border-(--sim-line) min-[800px]:pl-4"
    >
      <RenderSectionHeader :title="t('character-simulator.character-damage.options-base-title')" />
      <div class="mt-3 space-y-2">
        <cy-input-counter
          v-model:value="characterStore.calculationOptions.proration"
          :range="[50, 250]"
          :title="t('damage-calculation.item-base-titles.proration')"
          unit="%"
        />
        <cy-input-counter
          v-model:value="characterStore.calculationOptions.comboRate"
          :range="[10, 150]"
          :title="t('damage-calculation.item-base-titles.combo_multiplier')"
          unit="%"
        />
      </div>
      <RenderSectionHeader
        :title="t('character-simulator.character-damage.target-options-title')"
      />
      <div class="mt-3 space-y-2">
        <cy-input-counter
          v-model:value="characterStore.targetProperties.level"
          :title="t('damage-calculation.item-base-titles.target_level')"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.def"
          :title="t('damage-calculation.item-base-titles.target_def')"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.mdef"
          :title="t('damage-calculation.item-base-titles.target_mdef')"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.physicalResistance"
          :title="t('damage-calculation.item-base-titles.target_physical_resistance')"
          unit="%"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.magicResistance"
          :title="t('damage-calculation.item-base-titles.target_magic_resistance')"
          unit="%"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.dodge"
          :title="t('damage-calculation.item-base-titles.target_dodge')"
        />
        <cy-input-counter
          v-model:value="characterStore.targetProperties.criticalRateResistance"
          :title="t('damage-calculation.item-base-titles.target_critical_rate_resistance')"
          unit="%"
        />

        <cy-input-counter
          v-model:value="characterStore.targetProperties.criticalRateResistanceTotal"
          :title="t('damage-calculation.item-base-titles.target_critical_rate_resistance_total')"
          unit="%"
        />
      </div>
      <RenderSectionHeader :title="t('character-simulator.character-damage.range-damage-title')" />
      <div class="mt-2">
        <cy-button-radio-group
          v-model:value="characterStore.targetProperties.rangeDamage"
          :options="rangeDamageOptions"
        />
      </div>
      <RenderSectionHeader :title="t('character-simulator.enemy-elements.title')" />
      <div class="mt-2">
        <cy-button-radio-group
          v-model:value="characterStore.targetProperties.element"
          :options="elementOptions"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import { CalculationItemIds } from '@/lib/Damage/DamageCalculation'
import { EnemyElements } from '@/lib/Enemy/Enemy'
import type { SkillTree } from '@/lib/Skill/Skill'

import CardRowsWrapper from '@/components/card/card-rows-wrapper.vue'

import CharacterDamageSkillGroup from './character-damage-skill-group.vue'

interface Emits {
  (evt: 'skills'): void
}

const emit = defineEmits<Emits>()

defineOptions({
  name: 'CharacterDamage',
})

const characterStore = useCharacterStore()
const { t } = useI18n()

const tabIndex = ref(0)

const skillResultsStates = computed(() => characterStore.damageSkillResultStates)

const validResultStates = computed(() => {
  const skillBuild = characterStore.currentCharacterState.skillBuild
  if (!skillBuild) {
    return []
  }
  return skillResultsStates.value.filter(state => skillBuild.getSkillLevel(state.skill) > 0)
})

const validResultStateGroups = computed<{ skillTree: SkillTree; states: SkillResultsState[] }[]>(
  () => {
    const groups = new Map<SkillTree, SkillResultsState[]>()
    validResultStates.value.forEach(state => {
      const skillTree = state.skill.parent
      const states = groups.get(skillTree) ?? []
      states.push(state)
      groups.set(skillTree, states)
    })

    const enabled = (state: SkillResultsState) =>
      characterStore.currentCharacterState.skillBuild.isDamageCalculationSkillEnabled(state.skill)
    return Array.from(groups, ([skillTree, states]) => ({
      skillTree,
      states: states.sort((first, second) => Number(enabled(second)) - Number(enabled(first))),
    })).sort(
      (first, second) => Number(second.states.some(enabled)) - Number(first.states.some(enabled))
    )
  }
)

const elementOptions: {
  text: string
  value: null | EnemyElements
}[] = [
  {
    text: t('character-simulator.character-damage.element-none'),
    value: null,
  },
  {
    text: t('character-simulator.enemy-elements.neutral'),
    value: EnemyElements.Neutral,
  },
  {
    text: t('character-simulator.enemy-elements.fire'),
    value: EnemyElements.Fire,
  },
  {
    text: t('character-simulator.enemy-elements.water'),
    value: EnemyElements.Water,
  },
  {
    text: t('character-simulator.enemy-elements.wind'),
    value: EnemyElements.Wind,
  },
  {
    text: t('character-simulator.enemy-elements.earth'),
    value: EnemyElements.Earth,
  },
  {
    text: t('character-simulator.enemy-elements.light'),
    value: EnemyElements.Light,
  },
  {
    text: t('character-simulator.enemy-elements.dark'),
    value: EnemyElements.Dark,
  },
]

const rangeDamageOptions: {
  text: string
  value: CalculationItemIds
}[] = [
  {
    text: t('damage-calculation.item-base-titles.short_range_damage'),
    value: CalculationItemIds.ShortRangeDamage,
  },
  {
    text: t('damage-calculation.item-base-titles.long_range_damage'),
    value: CalculationItemIds.LongRangeDamage,
  },
]

const RenderSectionHeader = ({ title }: { title: string }) => {
  return h(
    'div',
    { class: 'text-primary-80 mt-4 flex items-center border-b border-primary-10 pb-2 text-lg' },
    title
  )
}
</script>

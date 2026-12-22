<template>
  <section class="sim-paper min-w-0 p-3">
    <header class="mb-2 flex flex-wrap items-center gap-2">
      <h3 class="sim-title">
        {{ t('character-simulator.combo.title') }} #{{ index + 1 }}<span class="sim-rule" />
      </h3>
      <cy-button-toggle v-model:selected="damageCalcEnabled">
        {{ t('character-simulator.character-damage.title') }}
      </cy-button-toggle>
    </header>
    <div class="flex items-start gap-2 overflow-x-auto overscroll-x-contain pb-2">
      <CharacterComboItemSkill
        v-for="state in comboSkillStates"
        :key="state.itemId"
        :combo-skill-state="state"
        :damage-ratio="
          damageCalcEnabled && state.comboSkill.skill
            ? getDamageRatio(state.comboSkill.skill)
            : null
        "
      />
      <button
        type="button"
        class="sim-action shrink-0 border border-(--sim-line)"
        @click="selectComboSkill(combo.appendSkill())"
      >
        <cy-icon icon="lucide:plus" />
        {{ t('character-simulator.combo.add-skill') }}
      </button>
    </div>
    <div v-if="damageCalcEnabled" class="mt-2">
      <div class="flex items-center gap-2 rounded-xl bg-(--sim-haze) px-3 py-2">
        <cy-icon icon="lucide:sword" class="text-primary-70" />
        {{ t('character-simulator.combo.damage-calc.damage-sum-title') }}
        <span class="text-primary-80 ml-auto text-lg tabular-nums">{{ expectedDamageSum }}</span>
      </div>
      <div class="divide-y divide-(--sim-line)">
        <CharacterComboItemDamageItem
          v-for="{ resultsState, comboSkillState } in comboSkillStateItems"
          :key="resultsState.skill.skillId"
          ref="comboDamageItems"
          :combo-skill-state="comboSkillState"
          :skill-results-state="resultsState"
        />
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { type SkillResultsState } from '@/stores/views/character/setup'

import { numberToFixed, toInt } from '@/shared/utils/number'

import { CharacterCombo, type ComboSkillState } from '@/lib/Character/CharacterCombo'
import { Skill } from '@/lib/Skill/Skill'
import { SkillBuffs } from '@/lib/Skill/SkillComputing'

import CharacterComboItemDamageItem from './character-combo-item-damage-item.vue'
import CharacterComboItemSkill from './character-combo-item-skill.vue'

import { useCharacterSimulatorState } from '../setup'

interface Props {
  index: number
  combo: CharacterCombo
}

const props = defineProps<Props>()

const damageCalcEnabled = computed({
  get() {
    return props.combo.config.damageCalc
  },
  set(value) {
    // eslint-disable-next-line vue/no-mutating-props
    props.combo.config.damageCalc = value
  },
})

const comboDamageItemRefs =
  useTemplateRef<InstanceType<typeof CharacterComboItemDamageItem>[]>('comboDamageItems')

const expectedDamageSum = computed(() => {
  if (!comboDamageItemRefs.value) {
    return 0
  }
  return comboDamageItemRefs.value.reduce((sum, item) => sum + item.expectedResultSum, 0)
})
const characterStore = useCharacterStore()
const { t } = useI18n()

const getMpCost = (skill: Skill, previous: Skill | null) => {
  const states = characterStore.damageSkillResultStates as SkillResultsState[]
  const resultState = states.find(state => state.skill.skillId === skill.skillId)
  if (!resultState || !resultState.basicContainer) {
    return 0
  }
  const previousResultState = previous
    ? characterStore.nextSkillResultStates.find(state => state.skill.skillId === previous.skillId)
    : null
  const mpCost = toInt(resultState.basicContainer.getValue('mp_cost'))
  if (mpCost !== null) {
    let value = mpCost
    if (
      previousResultState?.results.some(result =>
        result.container.branchItem.buffs?.has(SkillBuffs.MpCostHalf)
      )
    ) {
      value = Math.ceil(value / 200) * 100
    }
    return value
  }
  return 0
}

const checkSkillValid = (skill: Skill) => {
  if (!characterStore.skillItemStates.has(skill)) {
    return false
  }
  return characterStore.skillItemStates.get(skill)!.effectItem.value !== null
}

const comboSkillStates = computed(() =>
  props.combo.getComboSkillStates({ getMpCost, checkSkillValid })
)

const comboSkillStateItems = computed(() => {
  const allResultsStates = characterStore.damageSkillResultStates as SkillResultsState[]
  return comboSkillStates.value
    .map(comboSkillState => {
      const skill = comboSkillState.comboSkill.skill
      if (!skill) {
        return {
          comboSkillState,
          resultsState: null,
        }
      }
      const resultsState =
        allResultsStates.find(state => state.skill.skillId === skill.skillId) ?? null
      return {
        comboSkillState,
        resultsState,
      }
    })
    .filter(item => item.resultsState !== null) as {
    comboSkillState: ComboSkillState
    resultsState: SkillResultsState
  }[]
})

const getDamageRatio = (skill: Skill) => {
  if (expectedDamageSum.value === 0 || !comboDamageItemRefs.value) {
    return 0
  }
  const component = comboDamageItemRefs.value.find(item => item.skill === skill)
  return component
    ? numberToFixed((component.expectedResultSum * 100) / expectedDamageSum.value, 2)
    : 0
}

const { selectComboSkill } = useCharacterSimulatorState()
</script>

<template>
  <div class="border-primary-30 border-l-2 px-4 py-2">
    <!-- <div class="flex items-center justify-center">
      <div>
        <div class="inline-flex items-center gap-icon text-red-60">
  <cy-icon icon="lucide:sword" class="text-red-30" />
  {{ expectedDamageSum }}
</div>
      </div>
    </div> -->
    <div class="flex max-w-full items-start overflow-x-auto">
      <div class="text-primary-30">
        <div class="mb-4">{{ `#${index + 1}` }}</div>
        <cy-button-icon
          icon="lucide:sword"
          color="cyan"
          :selected="damageCalcEnabled"
          @click="
            damageCalcEnabled = !damageCalcEnabled /* eslint-disable-line vue/no-mutating-props */
          "
        />
      </div>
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
      <div class="flex w-28 justify-center">
        <div
          class="border-primary-30 hover:border-primary-50 flex size-12 cursor-pointer items-center justify-center rounded-full border-4 duration-200"
          @click="selectComboSkill(combo.appendSkill())"
        >
          <cy-icon icon="lucide:plus" width="2.25rem" />
        </div>
      </div>
    </div>
    <div v-if="damageCalcEnabled" class="mt-3">
      <div class="border-violet-30 relative flex items-center border-b px-1 py-0.5">
        <div class="gap-icon text-violet-30 inline-flex items-center text-sm">
          <cy-icon icon="lucide:sword" small class="text-violet-30" />
          {{ t('character-simulator.combo.damage-calc.damage-sum-title') }}
        </div>
        <span class="text-violet-60 ml-3">{{ expectedDamageSum }}</span>
        <div class="bg-violet-30 absolute bottom-0 right-0 size-3" />
      </div>
      <div class="divide-primary-30 mt-1 divide-y">
        <CharacterComboItemDamageItem
          v-for="{ resultsState, comboSkillState } in comboSkillStateItems"
          :key="resultsState.skill.skillId"
          ref="comboDamageItems"
          :combo-skill-state="comboSkillState"
          :skill-results-state="resultsState"
        />
      </div>
    </div>
  </div>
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

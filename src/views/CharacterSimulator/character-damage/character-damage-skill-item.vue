<template>
  <CardRow :selected="enabled">
    <div class="flex items-center gap-1 pr-2">
      <button
        class="hover:bg-primary-5 flex w-full cursor-pointer items-center py-2.5 pr-3 pl-1.5 duration-150"
        type="button"
        :disabled="selectionDisabled"
        @click="toggleEnabled"
      >
        <div class="flex min-w-0 flex-wrap items-center px-2">
          <cy-icon :icon="enabled ? 'lucide:circle-check' : 'lucide:circle'" class="mr-2" /><cy-icon
            :icon="skillIconPath"
          />
          <span class="text-primary-80 ml-2.5">
            {{ skillResultsState.skill.name }}
          </span>
          <SkillEquipmentRequirements
            v-if="invalid"
            class="ml-3"
            :skill="skillResultsState.skill"
          />
        </div>
      </button>
      <div v-if="skillResultsState.hasOptions && enabled" class="ml-auto inline-flex">
        <CharacterSkillItemOptions :skill-results-state="skillResultsState" />
      </div>
    </div>
    <div v-if="enabled && !invalid" class="flex flex-col gap-2 pb-4">
      <div
        class="bg-primary-5 mx-2 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
      >
        <span class="text-sm text-(--sim-muted)">{{
          t('character-simulator.workbench.expected')
        }}</span>
        <span class="text-primary-80 text-xl tabular-nums">{{
          total === null
            ? t('character-simulator.character-damage.no-result')
            : total.toLocaleString()
        }}</span>
      </div>
      <div
        v-for="result in skillResultsState.results"
        :key="result.container.instanceId"
        class="border-primary-10 border-t pt-2 pr-3 pl-5"
      >
        <CharacterDamageSkillResultItem ref="parts" :result="result" />
      </div>
    </div>
  </CardRow>
</template>

<script lang="ts" setup>
import { computed, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import CardRow from '@/components/card/card-row.vue'

import SkillEquipmentRequirements from '../character-skill/skill-equipment-requirements.vue'
import CharacterSkillItemOptions from '../character-skill/character-skill-tab/character-skill-item-options.vue'
import CharacterDamageSkillResultItem from './character-damage-skill-result-item.vue'

interface Props {
  skillResultsState: SkillResultsState
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()
const { t } = useI18n()

const parts = useTemplateRef<InstanceType<typeof CharacterDamageSkillResultItem>[]>('parts')

const total = computed<number | null>(() => {
  const values = parts.value?.map(part => part.contribution) ?? []
  if (values.some(value => value === null)) {
    return null
  }

  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0)
})

const enabled = computed<boolean>({
  get() {
    return (
      characterStore.currentCharacterState.skillBuild?.isDamageCalculationSkillEnabled(
        props.skillResultsState.skill
      ) ?? false
    )
  },
  set(value) {
    characterStore.currentCharacterState.skillBuild?.setDamageCalculationSkillEnabled(
      props.skillResultsState.skill,
      value
    )
  },
})

const selectionDisabled = computed(
  () =>
    !enabled.value &&
    (characterStore.currentCharacterState.skillBuild?.damageCalculationSkillSelectionLimitReached ??
      false)
)

const toggleEnabled = () => {
  if (!selectionDisabled.value) {
    enabled.value = !enabled.value
  }
}

const skillIconPath = computed(() => getSkillIconPath(props.skillResultsState.skill))

const invalid = computed(() => props.skillResultsState.results.length === 0)
</script>

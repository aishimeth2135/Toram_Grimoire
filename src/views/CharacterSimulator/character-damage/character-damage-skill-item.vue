<script lang="ts" setup>
import { computed, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import SkillItemHeader from '../character-skill/skill-item-header.vue'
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

const invalid = computed(() => props.skillResultsState.results.length === 0)
</script>

<template>
  <div class="pt-1" :class="invalid ? 'pb-2' : 'pb-1'">
    <SkillItemHeader
      :skill-results-state="skillResultsState"
      :selected="enabled"
      :disabled="selectionDisabled"
      :settings-disabled="!enabled"
      @toggle="toggleEnabled"
    />
    <div v-if="enabled && !invalid" class="pb-2">
      <div class="border-rule flex flex-wrap items-center justify-between gap-x-2 border-b p-2">
        <span class="text-muted text-sm">{{ t('character-simulator.workbench.expected') }}</span>
        <span v-if="total !== null" class="text-primary-ink ml-auto text-2xl tabular-nums">{{
          total.toLocaleString()
        }}</span>
        <span v-else class="text-muted">{{
          t('character-simulator.character-damage.no-result')
        }}</span>
      </div>
      <div class="divide-line divide-y">
        <CharacterDamageSkillResultItem
          v-for="result in skillResultsState.results"
          :key="result.container.instanceId"
          ref="parts"
          :result="result"
        />
      </div>
    </div>
  </div>
</template>

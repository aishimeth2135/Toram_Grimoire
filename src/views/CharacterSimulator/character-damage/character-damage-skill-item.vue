<script lang="ts" setup>
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import CharacterSkillItemOptionsFields from '../character-skill/character-skill-tab/character-skill-item-options-fields.vue'
import SkillEquipmentRequirements from '../character-skill/skill-equipment-requirements.vue'
import SimulatorChoice from '../common/simulator-choice.vue'
import CharacterDamageSkillResultItem from './character-damage-skill-result-item.vue'

interface Props {
  skillResultsState: SkillResultsState
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()
const { t } = useI18n()

const showOptions = ref(false)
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

<template>
  <div class="py-1">
    <div class="flex items-center gap-1">
      <SimulatorChoice
        class="grow"
        :selected="enabled"
        :disabled="selectionDisabled"
        @click="toggleEnabled"
      >
        <cy-icon :icon="skillIconPath" width="1.5rem" class="shrink-0" />
        <span class="min-w-0">
          {{ skillResultsState.skill.name }}
          <span class="ml-1 inline-block text-sm text-nowrap text-(--sim-muted) tabular-nums"
            >Lv. {{ skillResultsState.skillLevel }}</span
          >
        </span>
      </SimulatorChoice>
      <button
        v-if="skillResultsState.hasOptions && enabled"
        class="sim-action w-11 shrink-0"
        :class="{ active: showOptions }"
        :title="t('character-simulator.character-damage.skill-settings')"
        @click="showOptions = !showOptions"
      >
        <cy-icon icon="lucide:settings" />
      </button>
    </div>
    <SkillEquipmentRequirements v-if="invalid" class="px-2 py-1" :skill="skillResultsState.skill" />
    <template v-if="enabled">
      <div v-if="skillResultsState.hasOptions && showOptions" class="py-2">
        <h4 class="sim-title">
          {{ t('character-simulator.character-damage.skill-settings') }}<span class="sim-rule" />
        </h4>
        <CharacterSkillItemOptionsFields :skill-results-state="skillResultsState" simulator />
        <div class="space-y-1 pt-2 text-sm text-(--sim-muted)">
          <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-1') }}</p>
          <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-2') }}</p>
        </div>
      </div>
      <div v-if="!invalid" class="pb-2">
        <div
          class="flex flex-wrap items-center justify-between gap-x-2 border-b border-(--sim-rule) p-2"
        >
          <span class="text-sm text-(--sim-muted)">{{
            t('character-simulator.workbench.expected')
          }}</span>
          <span v-if="total !== null" class="text-primary-80 ml-auto text-2xl tabular-nums">{{
            total.toLocaleString()
          }}</span>
          <span v-else class="text-(--sim-muted)">{{
            t('character-simulator.character-damage.no-result')
          }}</span>
        </div>
        <div class="divide-y divide-(--sim-line)">
          <CharacterDamageSkillResultItem
            v-for="result in skillResultsState.results"
            :key="result.container.instanceId"
            ref="parts"
            :result="result"
          />
        </div>
      </div>
    </template>
  </div>
</template>

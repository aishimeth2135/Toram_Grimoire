<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { SkillResultsState } from '@/stores/views/character/setup'
import { useCharacterSkillBuildStore } from '@/stores/views/character/skill-build'

import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import SimulatorChoice from '../../common/simulator-choice.vue'
import SkillEquipmentRequirements from '../skill-equipment-requirements.vue'
import CharacterSkillItemOptionsFields from './character-skill-item-options-fields.vue'
import CharacterSkillResultItem from './character-skill-result-item.vue'

interface Props {
  skillResultsState: SkillResultsState
  branchForceToggleable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  branchForceToggleable: false,
})

const { t } = useI18n()
const { currentSkillBuild } = storeToRefs(useCharacterSkillBuildStore())

const skillIconPath = computed(() => getSkillIconPath(props.skillResultsState.skill))

const showOptions = ref(false)

const skillState = computed(() =>
  currentSkillBuild.value.getSkillState(props.skillResultsState.skill)
)

const hasMultipleEffects = computed(() => {
  const results = props.skillResultsState.results
  return results.length > 1 || (results.length === 1 && results[0].suffixContainers.length !== 0)
})

const invalid = computed(() => props.skillResultsState.results.length === 0)
</script>

<template>
  <div class="border-t border-(--sim-line) py-2">
    <div class="flex items-center gap-1">
      <SimulatorChoice
        class="grow"
        :selected="skillState.enabled"
        @click="skillState.enabled = !skillState.enabled"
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
        v-if="skillResultsState.hasOptions"
        class="sim-action w-11 shrink-0"
        :class="{ active: showOptions }"
        :title="t('character-simulator.character-damage.skill-settings')"
        @click="showOptions = !showOptions"
      >
        <cy-icon icon="lucide:settings" />
      </button>
    </div>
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
    <SkillEquipmentRequirements v-if="invalid" class="px-2 pt-1" :skill="skillResultsState.skill" />
    <div v-else class="px-2 pt-1 tabular-nums" :class="{ 'opacity-60': !skillState.enabled }">
      <p v-if="hasMultipleEffects" class="text-sm text-(--sim-muted)">
        {{ t('character-simulator.skill-build.skill-multiple-effects') }}
      </p>
      <CharacterSkillResultItem
        v-for="result in skillResultsState.results"
        :key="result.container.instanceId"
        :result="result"
        :hide-name="!hasMultipleEffects && !branchForceToggleable"
      />
    </div>
  </div>
</template>

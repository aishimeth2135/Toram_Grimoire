<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import type { SkillResultsState } from '@/stores/views/character/setup'
import { useCharacterSkillBuildStore } from '@/stores/views/character/skill-build'

import SkillItemHeader from '../skill-item-header.vue'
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

const skillState = computed(() =>
  currentSkillBuild.value.getSkillState(props.skillResultsState.skill)
)

const hasMultipleEffects = computed(() => {
  const results = props.skillResultsState.results
  return results.length > 1 || (results.length === 1 && results[0].suffixContainers.length !== 0)
})
</script>

<template>
  <div class="border-line border-t py-2">
    <SkillItemHeader
      :skill-results-state="skillResultsState"
      :selected="skillState.enabled"
      @toggle="skillState.enabled = !skillState.enabled"
    />
    <div
      v-if="skillResultsState.results.length"
      class="skill-effect-wrapper text-ink px-2 pt-1 tabular-nums"
      :class="{ 'opacity-60': !skillState.enabled }"
    >
      <p v-if="hasMultipleEffects" class="text-muted text-sm">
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

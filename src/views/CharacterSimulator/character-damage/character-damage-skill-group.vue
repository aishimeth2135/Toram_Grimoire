<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResultsState } from '@/stores/views/character/setup'

import type { SkillTree } from '@/lib/Skill/Skill'

import CharacterDamageSkillItem from './character-damage-skill-item.vue'

defineOptions({
  name: 'CharacterDamageSkillGroup',
})

interface Props {
  skillTree: SkillTree
  skillResultsStates: SkillResultsState[]
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()
const selectedCount = computed(
  () =>
    props.skillResultsStates.filter(state =>
      characterStore.currentCharacterState.skillBuild?.isDamageCalculationSkillEnabled(state.skill)
    ).length
)
const expanded = ref(selectedCount.value > 0)
</script>

<template>
  <section>
    <button
      type="button"
      class="hover:text-primary-80 flex min-h-11 w-full cursor-pointer items-center gap-2 text-left"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <span class="sim-title">{{ skillTree.name }}<span class="sim-rule" /></span>
      <span
        class="flex shrink-0 items-center gap-1 text-sm tabular-nums"
        :class="selectedCount ? 'text-(--sim-positive)' : 'text-(--sim-muted)'"
      >
        <cy-icon v-if="selectedCount" icon="lucide:check" small />
        {{ selectedCount }} / {{ skillResultsStates.length }}
      </span>
      <cy-icon
        class="text-primary-80"
        :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'"
      />
    </button>
    <div v-if="expanded" class="divide-y divide-(--sim-line)">
      <CharacterDamageSkillItem
        v-for="state in skillResultsStates"
        :key="state.skill.skillId"
        :skill-results-state="state"
      />
    </div>
  </section>
</template>

<template>
  <div class="flex flex-wrap items-center" :class="{ 'pl-9': toggleable }">
    <PaperChoice
      v-if="toggleable"
      class="disabled:text-muted -ml-9 min-h-9! disabled:opacity-100!"
      :selected="branchItemState.enabled"
      :disabled="container.statContainers.length === 0"
      @click="branchItemState.enabled = !branchItemState.enabled"
    >
      <span v-html="container.get('condition')"></span>
    </PaperChoice>
    <div class="min-w-0">
      <SkillBranchPropValue
        v-if="container.statContainers.length === 0"
        :result="container.result('caption')"
      />
      <CharacterSkillItemStats v-else :stat-containers="container.statContainers" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { useCharacterStore } from '@/stores/views/character'

import { SkillBranchItemSuffix } from '@/lib/Skill/SkillComputing'
import { DisplayDataContainer } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from '@/components/views/skill/branch/layouts/skill-branch-prop-value.vue'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import CharacterSkillItemStats from './character-skill-item-stats.vue'

interface Props {
  container: DisplayDataContainer<SkillBranchItemSuffix>
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()

const branchItemState = computed(() =>
  characterStore.currentCharacterState.skillBuild.getSkillBranchState(props.container.branchItem)
)

const toggleable = computed(() => props.container.branchItem.prop('condition') !== 'auto')
</script>

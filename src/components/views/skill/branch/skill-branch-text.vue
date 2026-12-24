<template>
  <div
    class="flex w-full gap-2"
    :class="{
      'items-start px-2 py-1': !branchItem.isGroup && !branchItem.propBoolean('is_mark'),
      'text-muted text-sm': isTips,
      'border-gold bg-haze rounded-r-xl border-l-2 p-3': branchItem.propBoolean('is_mark'),
      'text-primary-ink hover:bg-primary-surface border-line min-h-11 cursor-pointer items-center rounded-xl border px-3 py-2':
        branchItem.isGroup,
      'bg-primary-tint border-primary-line': branchItem.isGroup && branchItem.groupState.expanded,
    }"
    @click="rootClicked"
  >
    <cy-icon v-if="isTips" icon="lucide:lightbulb" class="icon-first-line text-gold" />
    <cy-icon v-else-if="branchItem.isGroup" icon="lucide:sparkle" class="text-gold" />
    <div class="min-w-0 flex-1">
      <SkillBranchPropValue :result="container.result('text')" />
    </div>
    <cy-icon
      v-if="branchItem.isGroup"
      :icon="branchItem.groupState.expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'"
      class="text-inherit"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { SkillBranchNames } from '@/lib/Skill/Skill'
import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { TextHandler } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()

const container = computed(() => TextHandler(props.computing, props.branchItem))

if (props.branchItem.isGroup) {
  props.branchItem.initGroupExpaneded()
}

const rootClicked = () => {
  if (props.branchItem.isGroup) {
    props.branchItem.toggleGroupExpanded()
  }
}

const isTips = computed(() => props.branchItem.isA(SkillBranchNames.Tips))
</script>

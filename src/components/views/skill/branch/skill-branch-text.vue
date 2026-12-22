<template>
  <div
    class="flex w-full gap-2"
    :class="{
      'items-start px-2 py-1': !branchItem.isGroup && !branchItem.propBoolean('is_mark'),
      'text-sm text-(--skill-muted)': isTips,
      'rounded-r-xl border-l-2 border-(--skill-gold) bg-(--skill-tint) p-3':
        branchItem.propBoolean('is_mark'),
      'text-primary-80 hover:bg-primary-10 min-h-11 cursor-pointer items-center rounded-xl border border-(--skill-line) px-3 py-2':
        branchItem.isGroup,
      'bg-primary-5 border-primary-30': branchItem.isGroup && branchItem.groupState.expanded,
    }"
    @click="rootClicked"
  >
    <cy-icon v-if="isTips" icon="lucide:lightbulb" class="icon-first-line text-(--skill-gold)" />
    <cy-icon v-else-if="branchItem.isGroup" icon="lucide:sparkle" class="text-(--skill-gold)" />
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

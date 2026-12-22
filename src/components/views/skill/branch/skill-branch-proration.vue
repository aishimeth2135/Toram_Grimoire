<template>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl bg-(--skill-tint) px-3 py-2">
    <div v-for="key in ['proration', 'damage']" :key="key" class="flex items-center gap-2">
      <span class="inline-flex items-center gap-1 text-sm text-(--skill-muted)">
        <cy-icon icon="lucide:sword" class="text-inherit" small />
        {{ container.title(key) }}
      </span>
      <SkillBranchPropValue :result="container.result(key)" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { ProrationHandler } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const container = computed(() => ProrationHandler(props.computing, branchItem.value))
</script>

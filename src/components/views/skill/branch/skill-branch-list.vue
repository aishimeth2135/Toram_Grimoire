<template>
  <div class="space-y-1">
    <div
      v-for="{ container, iid } in containerStates"
      :key="iid"
      class="flex items-start gap-2 px-2 py-0.5"
      :class="{ 'text-sm text-(--skill-muted)': isTips }"
    >
      <cy-icon icon="lucide:leaf" class="icon-first-line text-(--skill-gold)" width="1rem" />
      <SkillBranchPropValue :result="container.result('text')" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { ListHandler } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const containers = computed(() => ListHandler(props.computing, branchItem.value))

const containerStates = computed(() =>
  containers.value.map((container, iid) => ({ iid, container }))
)

const isTips = computed(() => {
  return branchItem.value.propBoolean('is_tips')
})
</script>

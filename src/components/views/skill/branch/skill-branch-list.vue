<template>
  <div class="space-y-1">
    <div
      v-for="{ container, iid } in containerStates"
      :key="iid"
      class="list-text-content"
      :class="{ tips: isTips }"
    >
      <cy-icon icon="lucide:leaf" class="mr-2" width="1rem" />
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

<style scoped>
@reference "@/tailwind.css";

.list-text-content {
  display: flex;
  align-items: flex-start;
  padding-inline: --spacing(3);
  padding-block: --spacing(0.5);
  width: 100%;

  &.tips {
    padding-left: --spacing(5);
    color: var(--app-primary-50);
    font-size: var(--text-sm);
    line-height: var(--text-sm--line-height);

    & :deep(.text-primary-50) {
      color: var(--app-fuchsia-60);
    }
  }

  &.is-mark {
    border-width: 2px;
    border-color: var(--color-primary-50);
    padding-block: --spacing(3);
  }
}
</style>

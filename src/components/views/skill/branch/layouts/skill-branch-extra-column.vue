<template>
  <div class="flex items-start gap-2 py-2 sm:gap-3">
    <IconCircle :icon="icon" />
    <div class="min-w-0 flex-1">
      <div class="text-title flex min-h-8 items-center gap-3">
        <div class="min-w-0" v-html="title"></div>
        <div v-if="titleProps" class="text-muted flex flex-wrap items-center gap-1.5 text-sm">
          <span v-for="titleProp in titleProps" :key="titleProp" class="inline-block">
            {{ titleProp }}
          </span>
        </div>
        <span class="paper-rule" />
      </div>
      <div class="py-0.5" :class="{ 'flex flex-wrap': !selfBuffResults?.length }">
        <SkillBranchPropValue
          v-for="selfBuffResult in selfBuffResults"
          :key="selfBuffResult.key"
          :result="selfBuffResult"
        />
        <slot>
          <SkillBranchPropValue v-if="result" :result="result" />
          <SkillBranchStats v-if="statContainers" :stat-containers="statContainers" />
        </slot>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { type SkillBranchResultBase, SkillBranchStatResult } from '@/lib/Skill/SkillComputing'

import IconCircle from './skill-branch-layout-icon-circle.vue'
import SkillBranchPropValue from './skill-branch-prop-value.vue'
import SkillBranchStats from './skill-branch-stats.vue'

interface Props {
  icon: string
  title: string
  titleProps?: string[]
  result?: SkillBranchResultBase | null
  selfBuffResults?: SkillBranchResultBase[]
  statContainers?: SkillBranchStatResult[]
}

defineProps<Props>()
</script>

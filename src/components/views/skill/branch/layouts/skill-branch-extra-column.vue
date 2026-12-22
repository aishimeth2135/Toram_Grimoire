<template>
  <div class="flex items-start gap-2 py-2 sm:gap-3">
    <IconCircle :icon="icon" />
    <div class="min-w-0 flex-1 pt-1">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div class="text-(--skill-ink)" v-html="title"></div>
        <div
          v-if="titleProps"
          class="flex flex-wrap items-center gap-1.5 text-sm text-(--skill-muted)"
        >
          <span v-for="titleProp in titleProps" :key="titleProp" class="inline-block">
            {{ titleProp }}
          </span>
        </div>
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

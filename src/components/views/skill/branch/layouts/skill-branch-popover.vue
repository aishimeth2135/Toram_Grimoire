<template>
  <cy-popover
    v-if="currentBranchItem && rootComputingContainer"
    tag="span"
    class="inline-block max-w-full px-0.5"
    triggers="click hover"
    :popper-content-class="[
      'skill-popover p-2 tabular-nums',
      { 'w-80 max-w-full': currentBranchItem.isA(SkillBranchNames.Stack) },
    ]"
  >
    <span class="text-cyan-70 cursor-pointer underline underline-offset-4">
      {{ currentBranchItem.prop('name') }}
    </span>
    <template #popper>
      <SkillBranch
        :computing="rootComputingContainer"
        :skill-branch-item="currentBranchItem"
        class="w-full"
        sub
        :content-auto="false"
      />
    </template>
  </cy-popover>
  <span v-else class="text-red-70">
    {{ branchName }}
  </span>
</template>

<script lang="ts" setup>
import { type InjectionKey, computed, inject } from 'vue'

import { SkillBranchNames } from '@/lib/Skill/Skill'

import SkillBranch from '../skill-branch.vue'

import {
  type ComputingContainerInjection,
  ComputingContainerInjectionKey,
  type SkillEffectInjection,
  SkillEffectInjectionKey,
} from '../../injection-keys'

interface Props {
  branchName: string
}

const props = defineProps<Props>()

const { rootComputingContainer } = inject(
  ComputingContainerInjectionKey as InjectionKey<Partial<ComputingContainerInjection>>,
  {}
)

const { currentEffectItem } = inject(
  SkillEffectInjectionKey as InjectionKey<Partial<SkillEffectInjection>>,
  {}
)

const currentBranchItem = computed(() => {
  if (!currentEffectItem) {
    return null
  }
  const branchItem = currentEffectItem.value.branchItems.find(
    bch => bch.prop('name') === props.branchName
  )
  return branchItem ?? null
})
</script>

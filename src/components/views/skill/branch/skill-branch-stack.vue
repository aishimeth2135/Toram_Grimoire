<template>
  <div class="flex max-w-sm flex-wrap items-center gap-x-3 gap-y-1 px-2">
    <div class="min-w-0 flex-1 basis-24">
      <div>{{ container.get('name') }}</div>
      <div
        v-if="container.has('min') || container.has('max')"
        class="flex flex-wrap items-center gap-1 text-sm text-(--skill-muted)"
      >
        <SkillBranchPropValue v-if="container.has('min')" :result="container.result('min')" />
        <cy-icon icon="lucide:move-horizontal" class="text-inherit" small />
        <SkillBranchPropValue v-if="container.has('max')" :result="container.result('max')" />
      </div>
    </div>
    <div class="flex items-center gap-1">
      <cy-input-counter
        v-if="stackEditable"
        v-model:value="stackValue"
        class="skill-counter"
        inline
        :range="stackValueRange"
        :input-width="getStackInputWidth(container)"
        :step="stackStep"
      />
      <span v-else class="text-lg">{{ stackValue }}</span>
      <span v-if="container.get('unit')" class="text-sm text-(--skill-muted)">{{
        container.get('unit')
      }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, inject, toRefs } from 'vue'
import type { ComputedRef, WritableComputedRef } from 'vue'

import { toInt } from '@/shared/utils/number'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { StackHandler, getStackInputWidth } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'

import { ComputingContainerInjectionKey } from '../injection-keys'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const { setStackValue, isStackEditable } = inject(ComputingContainerInjectionKey)!

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const stackEditable = computed(() => isStackEditable?.(props.branchItem) ?? true)

const container = computed(() => StackHandler(props.computing, branchItem.value))

const stackState = computed(() => {
  return props.computing.config.getStackState?.(branchItem.value) ?? null
})

const stackValue: WritableComputedRef<number> = computed({
  set(value) {
    if (stackEditable.value) {
      setStackValue(branchItem.value, value)
    }
  },
  get() {
    if (!stackEditable.value && branchItem.value.hasProp('value')) {
      return (
        props.computing.config.computeFormulaExtraValue?.(branchItem.value.prop('value')) ??
        stackState.value?.value ??
        0
      )
    }
    return stackState.value?.value ?? 0
  },
})

const stackValueRangeOrigin: ComputedRef<[string, string]> = computed(() => {
  return [container.value.get('min'), container.value.get('max')]
})

const stackValueRange = computed(() => {
  const max = toInt(stackValueRangeOrigin.value[1])
  const min = toInt(stackValueRangeOrigin.value[0])

  return [min, max]
})

const stackStep = computed(() => toInt(container.value.get('step')) ?? 1)
</script>

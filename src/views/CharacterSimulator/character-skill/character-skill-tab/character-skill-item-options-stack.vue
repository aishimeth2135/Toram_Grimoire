<template>
  <PaperNumberField
    v-model:value="stackValue"
    :range="stackValueRange"
    :step="stackStep"
    :title="container.get('name')"
    :unit="container.get('unit')"
  />
</template>

<script lang="ts" setup>
import type { ComputedRef, WritableComputedRef } from 'vue'
import { computed, toRefs } from 'vue'

import { useCharacterStore } from '@/stores/views/character'

import { toInt } from '@/shared/utils/number'

import { SkillBranchItem } from '@/lib/Skill/SkillComputing'
import { DisplayDataContainer } from '@/lib/Skill/SkillDisplay'

import PaperNumberField from '@/components/ui/form/paper-number-field.vue'

import { setStackValue } from './utils'

interface Props {
  container: DisplayDataContainer<SkillBranchItem>
}

const props = defineProps<Props>()
const characterStore = useCharacterStore()

const { container } = toRefs(props)

const stackState = computed(() => {
  return characterStore.currentCharacterState.skillBuild?.getSkillStackState(
    container.value.branchItem
  )
})

const stackValue: WritableComputedRef<number> = computed({
  set(value) {
    setStackValue(container.value.branchItem, value)
  },
  get() {
    return stackState.value?.value ?? 0
  },
})

const stackValueRangeOrigin: ComputedRef<[string, string]> = computed(() => {
  return [container.value.get('min'), container.value.get('max')]
})

const stackValueRange = computed<[number | null, number | null]>(() => {
  const max = toInt(stackValueRangeOrigin.value[1])
  const min = toInt(stackValueRangeOrigin.value[0])
  return [min, max]
})

const stackStep = computed(() => {
  if (container.value.has('step')) {
    return toInt(container.value.get('step')) ?? 1
  }
  return 1
})
</script>

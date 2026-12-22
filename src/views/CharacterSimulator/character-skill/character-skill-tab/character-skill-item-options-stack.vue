<template>
  <SimulatorNumberField
    v-if="simulator"
    v-model:value="stackValue"
    :range="stackValueRange"
    :step="stackStep"
    :title="container.get('name')"
    :unit="container.get('unit')"
  />
  <div v-else class="flex flex-wrap items-center p-1 pr-3">
    <div class="mt-0.5 mr-2">
      <cy-input-counter
        v-model:value="stackValue"
        :range="stackValueRange"
        :input-width="getStackInputWidth(container)"
        :step="stackStep"
        :title="container.get('name')"
      >
        <template v-if="container.get('unit')" #unit>
          <span class="text-primary-50">{{ container.get('unit') }}</span>
        </template>
      </cy-input-counter>
    </div>
    <div class="mt-0.5 flex items-center space-x-1 pl-2">
      <cy-icon icon="icon-park-outline:inner-shadow-top-right" class="mr-2" />
      <div v-if="stackValueRangeOrigin[0]" class="text-primary-50">
        {{ stackValueRangeOrigin[0] }}
      </div>
      <cy-icon icon="mdi:tilde" width="0.75rem" />
      <div v-if="stackValueRangeOrigin[1]" class="text-primary-50">
        {{ stackValueRangeOrigin[1] }}
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { ComputedRef, WritableComputedRef } from 'vue'
import { computed, toRefs } from 'vue'

import { useCharacterStore } from '@/stores/views/character'

import { toInt } from '@/shared/utils/number'

import { SkillBranchItem } from '@/lib/Skill/SkillComputing'
import { DisplayDataContainer, getStackInputWidth } from '@/lib/Skill/SkillDisplay'

import SimulatorNumberField from '../../common/simulator-number-field.vue'

import { setStackValue } from './utils'

interface Props {
  container: DisplayDataContainer<SkillBranchItem>
  simulator?: boolean
}

const props = withDefaults(defineProps<Props>(), { simulator: false })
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

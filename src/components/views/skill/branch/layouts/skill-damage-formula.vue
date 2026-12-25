<template>
  <div class="py-1">
    <div class="flex flex-wrap items-center gap-x-1.5 gap-y-1 tabular-nums">
      <span
        v-if="container.has('extra_constant') && frequencyVisible"
        class="border-gold h-5 border-l-2"
      />
      <span v-if="container.has('constant')" class="border-rule h-5 border-l-2" />
      <span v-if="container.has('base')">{{ container.get('base') }}</span>
      <div
        v-if="container.has('constant')"
        class="border-rule inline-flex max-w-full items-center gap-1 border-r-2 pr-1.5"
      >
        <cy-icon v-if="container.has('base')" icon="lucide:plus" small class="text-muted" />
        <SkillBranchPropValue :result="container.result('constant')" />
      </div>
      <div class="inline-flex max-w-full items-center gap-1">
        <cy-icon icon="lucide:x" small class="text-muted" />
        <SkillBranchPropValue :result="container.result('multiplier')" />
      </div>
      <div
        v-if="container.has('extra_constant')"
        class="inline-flex max-w-full items-center gap-1"
        :class="{ 'border-gold border-r-2 pr-1.5': frequencyVisible }"
      >
        <cy-icon icon="lucide:plus" small class="text-muted" />
        <SkillBranchPropValue :result="container.result('extra_constant')" />
      </div>
      <div v-if="frequencyVisible" class="inline-flex max-w-full items-center gap-1">
        <cy-icon v-if="container.has('frequency')" icon="lucide:x" small class="text-muted" />
        <SkillBranchPropValue :result="container.result('frequency')" />
      </div>
    </div>
    <div
      v-if="container.has('@custom-base-caption') && !hideBaseCaption"
      class="border-line bg-haze text-muted mt-2 rounded-xl border px-3 py-2 text-sm"
    >
      <div class="text-ink">{{ container.get('base') }}</div>
      <SkillBranchPropValue :result="container.result('@custom-base-caption')" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'

import { getDamageHit } from '@/lib/Skill/Properties'
import { SkillBranchItem } from '@/lib/Skill/SkillComputing'
import { DisplayDataContainer } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './skill-branch-prop-value.vue'

interface Props {
  container: DisplayDataContainer
  hideBaseCaption?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideBaseCaption: false,
})

const { container } = toRefs(props)

const frequencyVisible = computed(() => {
  const branch = container.value.branchItem
  return (
    branch.prop('title') === 'each' && !(branch instanceof SkillBranchItem && getDamageHit(branch))
  )
})
</script>

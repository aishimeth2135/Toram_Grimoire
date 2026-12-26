<template>
  <div class="skill-branch-layout-normal paper-frame">
    <div class="pb-2">
      <div
        class="border-line bg-haze flex min-h-11 items-center gap-2 rounded-t-[0.8125rem] border-b px-3 py-1.5 pr-12"
      >
        <cy-icon :icon="nameIcon" class="text-gold" />
        <span>{{ container.get('name') }}</span>
        <span class="from-rule h-px min-w-3 flex-1 bg-linear-to-r to-transparent" />
      </div>
      <div class="flex items-start gap-2 px-2 pt-2 sm:gap-3 sm:px-3">
        <IconCircle :icon="mainIcon" />
        <div class="min-w-0 flex-1 pt-1">
          <div v-if="mainTitle" class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div v-html="mainTitle" />
            <span v-for="nameProp in nameProps" :key="nameProp" class="text-muted text-sm">
              {{ nameProp }}
            </span>
          </div>
          <slot />
        </div>
      </div>
      <div v-if="subContentDatas.length" class="flex items-start gap-2 px-2 pt-2 sm:gap-3 sm:px-3">
        <IconCircle icon="lucide:info" />
        <div class="flex min-w-0 flex-1 flex-wrap gap-x-5 gap-y-1.5 overflow-x-clip py-1.5 text-sm">
          <div
            v-for="contentData in subContentDatas"
            :key="contentData.key"
            class="before:bg-muted/30 relative flex max-w-full items-start gap-1 before:absolute before:top-0.75 before:-left-2.5 before:h-3.5 before:w-px"
            :class="contentData.colorClass"
          >
            <cy-icon
              small
              :icon="contentData.icon"
              class="mt-0.75"
              :class="contentData.type === 'normal' ? 'text-muted' : 'text-inherit'"
            />
            <slot :name="`sub-content(${contentData.key})`">
              <span v-if="typeof contentData.title === 'string'">{{ contentData.title }}</span>
              <SkillBranchPropValue v-else :result="contentData.title" />
            </slot>
            <span v-if="contentData.value" class="text-ink">
              <template v-if="typeof contentData.value === 'string'">{{
                contentData.value
              }}</template>
              <SkillBranchPropValue v-else :result="contentData.value" />
            </span>
          </div>
          <slot name="sub-content-extra" item-class="inline-flex items-center" />
        </div>
      </div>
      <div
        v-if="actionFrameData"
        class="flex items-start gap-2 px-2 pt-2 last:pb-1.5 sm:gap-3 sm:px-3"
      >
        <IconCircle icon="lucide:timer" />
        <div class="min-w-0 pt-1 text-sm">
          <div class="mb-1 flex flex-wrap items-center gap-x-2">
            {{ t('skill-query.branch.action-frame.title') }}
            <span class="text-muted whitespace-nowrap">60F/1s</span>
          </div>
          <div class="text-muted flex flex-wrap gap-x-4 gap-y-1">
            <div class="flex items-center gap-2">
              {{ t('skill-query.branch.action-frame.title-base') }}
              <span class="text-ink whitespace-nowrap">{{ actionFrameData.base }}</span>
            </div>
            <div class="flex items-center gap-2">
              {{ t('skill-query.branch.action-frame.title-min') }}
              <span class="text-ink whitespace-nowrap">{{ actionFrameData.min }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-if="hasArea" class="px-2 pt-1 sm:px-3">
        <button
          class="paper-action"
          :class="{ active: areaDetailVisible }"
          @click.stop="toggleAreaDetailVisible"
        >
          <cy-icon icon="lucide:scan-search" />
          {{ t('skill-query.branch.skill-area.button-text') }}
          <cy-icon :icon="areaDetailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'" small />
        </button>
        <SkillAreaDetail
          v-if="areaDetailVisible"
          :skill-branch-item="container.branchItem"
          :computing="computing"
        />
      </div>
    </div>
    <div
      v-if="extraColumns.length > 0 || hasExtraSlot"
      class="border-line divide-line divide-y border-t px-2 sm:px-3"
    >
      <slot name="extra-columns-start" />
      <SkillBranchExtraColumn
        v-for="suffixData in extraColumns"
        :key="suffixData.id"
        :icon="suffixData.icon"
        :title="suffixData.title"
        :result="suffixData.result"
        :self-buff-results="suffixData.selfBuffResults"
        :stat-containers="suffixData.statContainers"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs, useSlots } from 'vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggle } from '@/shared/composables/State'
import { slotNotEmpty } from '@/shared/utils/vue'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { DisplayDataContainer } from '@/lib/Skill/SkillDisplay'

import SkillAreaDetail from './skill-area-detail/index.vue'
import SkillBranchExtraColumn from './skill-branch-extra-column.vue'
import IconCircle from './skill-branch-layout-icon-circle.vue'
import SkillBranchPropValue from './skill-branch-prop-value.vue'

import type { ExtraSuffixBranchData } from '../setup'
import type { NormalLayoutSubContent } from './setup'

interface Props {
  computing: SkillComputingContainer
  container: DisplayDataContainer<SkillBranchItem>
  mainTitle?: string
  mainIcon?: string
  nameProps?: string[]
  nameIcon?: string
  subContents?: NormalLayoutSubContent[]
  hasArea?: boolean
  extraColumns?: ExtraSuffixBranchData[]
}

const props = withDefaults(defineProps<Props>(), {
  nameIcon: 'lucide:layers',
  mainIcon: 'lucide:sparkles',
  hasArea: false,
  extraColumns: () => [],
})
const { container, subContents, hasArea } = toRefs(props)

const slots = useSlots()
const { t } = useI18n({ useScope: 'global' })

const areaDetailVisible = ref(false)
const toggleAreaDetailVisible = useToggle(areaDetailVisible)

const hasExtraSlot = computed(() => slotNotEmpty(slots['extra-columns-start']))

const typeMainColorMapping = {
  normal: 'text-ink',
  primary: 'text-primary-ink',
  gray: 'text-muted',
  cyan: 'text-positive',
}

const subContentDatas = computed(() => {
  if (!subContents?.value) {
    return []
  }
  return subContents.value
    .filter(subContent => subContent.key.split('|').every(key => container.value.has(key)))
    .map(subContent => {
      const type = subContent.type ?? 'normal'
      const colorClass = typeMainColorMapping[type]
      return {
        key: subContent.key,
        icon: subContent.icon,
        title: subContent.title ?? container.value.result(subContent.key),
        colorClass,
        value: subContent.value ?? '',
        type,
        custom: subContent.custom,
      }
    })
    .filter(item => item.title || (item.title && item.value) || item.custom)
})

const actionFrameData = computed(() => {
  const branchItem = container.value.branchItem
  if (branchItem.hasProp('action_frame')) {
    const actionFrames = branchItem.prop('action_frame').split('~')
    return {
      base: actionFrames[0] ? actionFrames[0] + 'F' : '?',
      min: actionFrames[1] ? actionFrames[1] + 'F' : '?',
    }
  }
  return null
})
</script>

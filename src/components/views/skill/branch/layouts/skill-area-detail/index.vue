<template>
  <cy-transition>
    <div class="bg-haze mt-2 flex flex-wrap items-center gap-4 rounded-xl p-3">
      <div class="max-w-full min-w-0">
        <!-- SVG animation keyframes capture the resolved theme colors on mount. -->
        <SkillAreaAnimation
          :key="settingStore.appNightMode ? 'night' : 'day'"
          :container="container"
          class="max-h-64 max-w-full"
        />
        <div class="text-muted mt-2 flex flex-wrap justify-center gap-3 text-sm">
          <div class="flex items-center">
            <cy-icon
              icon="lucide:circle-small"
              class="text-blue-ink mr-1 [&>circle]:fill-current"
              small
            />
            {{ t('skill-query.branch.skill-area.point: character') }}
          </div>
          <div class="flex items-center">
            <cy-icon
              icon="lucide:circle-small"
              class="text-orange-ink mr-1 [&>circle]:fill-current"
              small
            />
            {{ t('skill-query.branch.skill-area.point: target') }}
          </div>
        </div>
      </div>
      <div class="min-w-0">
        <table>
          <tbody>
            <tr v-for="key in displayAttrsKeys" :key="key">
              <td class="border-line text-muted border-r py-0.5 pr-3 text-right text-sm">
                {{ displayContainer.title(key) }}
              </td>
              <td class="pl-3">
                <SkillBranchPropValue :result="displayContainer.result(key)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </cy-transition>
</template>

<script lang="ts">
const ALL_DISPLAY_ATTR_KEYS = [
  'effective_area',
  'radius',
  'move_distance',
  'angle',
  'start_position_offsets',
  'end_position_offsets',
]
</script>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSettingStore } from '@/stores/app/setting'

import { SkillComputingContainer, SkillBranchItem } from '@/lib/Skill/SkillComputing'
import { FormulaDisplayModes } from '@/lib/Skill/SkillComputing'

import SkillAreaAnimation from './skill-area-animation.vue'

import { AreaHandler } from '@/lib/Skill/SkillDisplay'
import SkillBranchPropValue from '../skill-branch-prop-value.vue'

defineOptions({
  name: 'SkillAreaDetail',
})

interface Props {
  computing: SkillComputingContainer
  skillBranchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { skillBranchItem: branchItem } = toRefs(props)

const settingStore = useSettingStore()

const displayContainer = computed(() => AreaHandler(props.computing, branchItem.value))

const container = computed(() =>
  AreaHandler(props.computing, branchItem.value, FormulaDisplayModes.Normal)
)

const { t } = useI18n()

const displayAttrsKeys = computed(() =>
  ALL_DISPLAY_ATTR_KEYS.filter(key => container.value.has(key))
)
</script>

<template>
  <table class="max-w-full text-left">
    <tbody>
      <tr v-for="{ key, icon, title, result } in attrDatas" :key="key">
        <th class="border-r border-(--skill-line) py-0.5 pr-3 pl-2 text-left font-normal">
          <div class="flex items-center gap-2 text-sm text-(--skill-muted)">
            <cy-icon :icon="icon" class="text-inherit" />
            {{ title }}
          </div>
        </th>
        <td class="py-0.5 pl-3">
          <SkillBranchPropValue
            :result="result"
            :parse-glossary-tag="
              key === 'range' &&
              !(result instanceof SkillBranchResult && result.type === ResultContainerTypes.Number)
            "
          />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script lang="ts">
import { computed, toRefs } from 'vue'

import {
  SkillBranchItem,
  SkillBranchResult,
  SkillComputingContainer,
} from '@/lib/Skill/SkillComputing'
import { BasicHandler } from '@/lib/Skill/SkillDisplay'
import { ResultContainerTypes } from '@/lib/common/ResultContainer'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'

const ATTR_DATAS: {
  key: string
  icon: string | Record<string, string>
}[] = [
  {
    key: 'mp_cost',
    icon: 'lucide:flask-round',
  },
  {
    key: 'range',
    icon: 'lucide:crosshair',
  },
  {
    key: 'skill_type',
    icon: 'lucide:circle-question-mark',
  },
  {
    key: 'in_combo',
    icon: {
      '1': 'mdi:selection-ellipse-arrow-inside',
      '0': 'lucide:octagon',
      'not_lead': 'mdi:numeric-1-circle-outline',
    },
  },
  {
    key: 'action_time',
    icon: 'lucide:timer',
  },
  {
    key: 'casting_time',
    icon: 'lucide:rotate-ccw-clock',
  },
]
</script>

<script lang="ts" setup>
interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const container = computed(() => BasicHandler(props.computing, branchItem.value))

const attrDatas = computed(() => {
  return ATTR_DATAS.filter(data => container.value.has(data.key)).map(({ key, icon }) => {
    const iconRes = typeof icon === 'object' ? icon[container.value.branchItem.prop(key)] : icon
    return {
      key,
      icon: iconRes,
      title: container.value.title(key),
      result: container.value.result(key),
    }
  })
})
</script>

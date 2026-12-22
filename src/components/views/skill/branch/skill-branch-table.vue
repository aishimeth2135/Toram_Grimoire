<template>
  <div class="border-line w-full overflow-x-auto rounded-xl border">
    <table class="w-full" :style="{ 'min-width': `${8 * datas.labels.length}rem` }">
      <thead>
        <tr>
          <th
            v-for="(label, idx) in datas.labels"
            :key="idx"
            class="border-line bg-haze text-muted border-b px-3 py-1.5 text-left text-sm font-normal"
          >
            {{ label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="container in datas.rows"
          :key="container.instanceId"
          class="last:[&>td]:border-0"
        >
          <td
            v-for="num in datas.labels.length"
            :key="num"
            class="border-line border-b px-3 py-1.5"
          >
            <SkillBranchPropValue
              :result="container.result(getIterablePropertyKey('cell', num - 1))"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { TableHandler } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'
import { getIterablePropertyKey } from '@/lib/Skill/Properties'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const datas = computed(() => TableHandler(props.computing, branchItem.value))
</script>

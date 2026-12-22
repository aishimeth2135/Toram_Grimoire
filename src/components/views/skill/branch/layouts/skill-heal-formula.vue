<template>
  <div class="flex flex-wrap items-center gap-x-2 gap-y-1 py-1 tabular-nums">
    <span v-if="isSingleValue" class="text-sm text-(--skill-muted)">
      {{ t('skill-query.branch.heal.constant-prefix') }}
    </span>
    <SkillBranchPropValue v-if="container.has('constant')" :result="container.result('constant')" />
    <div
      v-for="(item, idx) in extraItems"
      :key="item.key"
      class="inline-flex max-w-full flex-wrap items-center gap-1"
    >
      <cy-icon
        v-if="idx > 0 || container.has('constant')"
        icon="lucide:plus"
        small
        class="text-(--skill-muted)"
      />
      <span>{{ item.text }}</span>
      <cy-icon icon="lucide:x" small class="text-(--skill-muted)" />
      <SkillBranchPropValue :result="container.result(item.key)" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { isNumberString } from '@/shared/utils/string'

import { DisplayDataContainer, type HealExtraItem } from '@/lib/Skill/SkillDisplay'

import SkillBranchPropValue from './skill-branch-prop-value.vue'

interface Props {
  container: DisplayDataContainer
}

const props = defineProps<Props>()

const { container } = toRefs(props)
const { t } = useI18n()

const extraItems = computed<HealExtraItem[]>(() => container.value.getCustomData('healExtraItems'))

const isSingleValue = computed(() => {
  return extraItems.value.length === 0 && isNumberString(container.value.getValue('constant'))
})
</script>

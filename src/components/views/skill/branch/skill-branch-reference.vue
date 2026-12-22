<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-sm">
    <span class="inline-flex items-center gap-1 text-(--skill-muted)">
      <cy-icon icon="lucide:link" small class="text-inherit" />
      {{ t('skill-query.branch.reference.base-title') }}
    </span>
    <span v-if="container.has('text')">{{ container.get('text') }}</span>
    <a
      target="_blank"
      :href="container.get('url')"
      class="text-primary-80 underline underline-offset-4"
    >
      {{ container.get('url_text') }}
    </a>
  </div>
</template>

<script lang="ts" setup>
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { ReferenceHandler } from '@/lib/Skill/SkillDisplay'

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const container = computed(() => ReferenceHandler(props.computing, branchItem.value))

const { t } = useI18n()
</script>

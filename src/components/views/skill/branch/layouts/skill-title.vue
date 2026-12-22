<template>
  <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
    <div class="inline-flex items-center gap-2">
      <cy-icon :icon="getSkillIconPath(skill)" />
      <span>{{ skill.name }}</span>
    </div>
    <div
      class="inline-flex flex-wrap items-center gap-1 text-sm text-(--skill-muted,var(--app-gray-60))"
    >
      <span>{{ skill.parent.parent.name }}</span>
      <cy-icon icon="lucide:chevron-right" class="text-inherit" small />
      <span>{{ skill.parent.name }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Skill } from '@/lib/Skill/Skill'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

interface Props {
  skill: Skill
}

defineProps<Props>()
</script>

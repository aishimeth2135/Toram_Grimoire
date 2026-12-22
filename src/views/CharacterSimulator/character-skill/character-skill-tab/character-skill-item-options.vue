<template>
  <cy-popover placement="bottom-start">
    <template #default="{ shown }">
      <div class="flex">
        <cy-button-icon icon="lucide:settings" inline :selected="shown" />
      </div>
    </template>
    <template #popper>
      <div class="p-3">
        <CharacterSkillItemOptionsFields :skill-results-state="skillResultsState" />
      </div>
    </template>
  </cy-popover>
</template>

<script lang="ts" setup>
import type { SkillResultsState } from '@/stores/views/character/setup'

import CharacterSkillItemOptionsFields from './character-skill-item-options-fields.vue'

interface Props {
  skillResultsState: SkillResultsState
}

defineProps<Props>()
</script>

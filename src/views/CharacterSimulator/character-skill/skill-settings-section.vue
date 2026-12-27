<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { SkillResultsState } from '@/stores/views/character/setup'

import CharacterSkillItemOptionsFields from './character-skill-tab/character-skill-item-options-fields.vue'
import SkillDetailSection from './skill-detail-section.vue'

interface Props {
  skillResultsState: SkillResultsState
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <SkillDetailSection
    heading="h4"
    :title="t('character-simulator.character-damage.skill-settings')"
  >
    <template #help>
      <cy-popover
        tag="button"
        type="button"
        triggers="hover click"
        placement="bottom-end"
        class="paper-action -my-2 w-11 shrink-0"
        popper-content-class="max-w-xs space-y-2 p-3 text-sm/relaxed"
      >
        <cy-icon icon="lucide:circle-question-mark" />
        <template #popper>
          <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-1') }}</p>
          <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-2') }}</p>
        </template>
      </cy-popover>
    </template>
    <CharacterSkillItemOptionsFields :skill-results-state="skillResultsState" />
  </SkillDetailSection>
</template>

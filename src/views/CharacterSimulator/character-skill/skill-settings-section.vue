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
    <CharacterSkillItemOptionsFields :skill-results-state="skillResultsState" />
    <div class="text-muted space-y-1 pt-2 text-sm">
      <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-1') }}</p>
      <p>{{ t('character-simulator.skill-build.skill-branch-state-save-tips-2') }}</p>
    </div>
  </SkillDetailSection>
</template>

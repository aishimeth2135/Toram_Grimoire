<template>
  <div>
    <div class="flex flex-wrap items-center gap-1">
      <div class="mr-2 flex min-w-0">
        <cy-button-toggle
          v-model:selected="branchItemState.enabled"
          :disabled="
            container.statContainers.length === 0 && !container.has('buffs/guaranteed_critical')
          "
        >
          {{ container.get('name') || t('skill-query.branch.effect.base-name') }}
        </cy-button-toggle>
      </div>
      <div v-if="container.branchItem.buffs" class="space-x-3">
        <div
          v-for="buff in container.branchItem.buffs.items"
          :key="buff"
          class="text-(--sim-muted)"
        >
          {{ t(buffTitleKeys[buff]) }}
        </div>
      </div>
      <div>
        <CharacterSkillItemStats :stat-containers="container.statContainers" />
      </div>
    </div>
    <div class="pl-4">
      <div
        v-for="suffixContainer in result.suffixContainers"
        :key="suffixContainer.instanceId"
        :container="suffixContainer"
        class="flex flex-wrap items-center gap-1"
      >
        <div class="mr-2 flex min-w-0">
          <cy-button-toggle
            v-model:selected="
              characterStore.currentCharacterState.skillBuild.getSkillBranchState(
                suffixContainer.branchItem
              ).enabled
            "
            :disabled="suffixContainer.statContainers.length === 0"
          >
            {{ suffixContainer.get('name') || t('skill-query.branch.effect.base-name') }}
          </cy-button-toggle>
        </div>
        <div>
          <CharacterSkillItemStats :stat-containers="suffixContainer.statContainers" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { type SkillBuffs } from '@/lib/Skill/SkillComputing'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import CharacterSkillItemStats from '../character-skill/character-skill-tab/character-skill-item-stats.vue'

const buffTitleKeys = {
  guaranteed_critical: 'skill-query.skill-buffs.guaranteed_critical.title',
  mp_cost_half: 'skill-query.skill-buffs.mp_cost_half.title',
} as const satisfies { [K in SkillBuffs]: `skill-query.skill-buffs.${K}.title` }

interface Props {
  result: SkillResult
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()
const { t } = useI18n()

const container = computed(() => props.result.container)

const branchItemState = computed(() =>
  characterStore.currentCharacterState.skillBuild.getSkillBranchState(container.value.branchItem)
)
</script>

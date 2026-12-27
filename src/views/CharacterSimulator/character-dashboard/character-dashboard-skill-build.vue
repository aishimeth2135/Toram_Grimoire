<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { SKILL_ICON } from '@/shared/consts/route'
import type { SkillBuild } from '@/lib/Character/SkillBuild'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'

interface Props {
  skillBuild: SkillBuild
}

const props = defineProps<Props>()

const { t } = useI18n()
const characterStore = useCharacterStore()

interface SkillGroup {
  name: string
  enabled: boolean
  skills: SkillBuild['allSkillLevels']
}

const groups = computed<SkillGroup[]>(() => {
  const learned = props.skillBuild.allSkillLevels.filter(
    item => item.enabled && item.skillLevel > 0
  )

  return [
    {
      name: t('character-simulator.skill-build.active-skills'),
      enabled: characterStore.setupOptions.handleActiveSkill,
      skills: learned.filter(
        item => characterStore.allActiveSkillResultStatesMap.get(item.skill)?.results.length
      ),
    },
    {
      name: t('character-simulator.skill-build.passive-skills'),
      enabled: characterStore.setupOptions.handlePassiveSkill,
      skills: learned.filter(
        item => characterStore.allPassiveSkillResultStatesMap.get(item.skill)?.results.length
      ),
    },
  ]
})

const disabledText = computed(() =>
  groups.value
    .filter(group => !group.enabled)
    .map(group => t('character-simulator.character-dashboard.disabled-group', { name: group.name }))
    .join(t('global.split-string'))
)
</script>

<template>
  <CharacterDashboardSideWrapper
    :icon="SKILL_ICON"
    :label="t('character-simulator.skill-build.title')"
    :title="skillBuild.name"
    :tab-path-name="CharacterSimulatorRouteNames.Skill"
    :disabled-text="disabledText"
    :empty-text="
      groups.some(group => group.skills.length)
        ? ''
        : t('character-simulator.character-dashboard.no-skill')
    "
  >
    <template v-for="group in groups" :key="group.name">
      <div v-if="group.skills.length" class="py-1">
        <h3 class="text-muted mb-1">{{ group.name }}</h3>
        <ul class="grid gap-x-6 @xl:grid-cols-2">
          <li
            v-for="item in group.skills"
            :key="item.skill.skillId"
            class="flex items-center gap-2 py-1.5"
          >
            <cy-icon :icon="getSkillIconPath(item.skill)" class="shrink-0" />
            {{ item.skill.name }}
            <span class="text-muted ml-auto shrink-0 tabular-nums">Lv. {{ item.skillLevel }}</span>
          </li>
        </ul>
      </div>
    </template>
  </CharacterDashboardSideWrapper>
</template>

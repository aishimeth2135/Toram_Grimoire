<script lang="ts" setup>
import { computed, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { type SkillBuild } from '@/lib/Character/SkillBuild'
import { type Skill, type SkillTree } from '@/lib/Skill/Skill'

import SkillTreeDiagram from '@/components/views/skill/skill-tree-diagram.vue'

import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
import CharacterSkillPreviewItem from './character-skill-preivew-item.vue'

import { SkillLevelMode, type SkillTreeView, useSkillMenuState } from '../setup'

interface Props {
  skillBuild: SkillBuild
  skillTree: SkillTree
  view: SkillTreeView
}
interface Emits {
  (evt: 'inspect', skill: Skill): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { t } = useI18n()
const { skillLevelIncreaseMode, skillLevelIncreaseSign, skillLevelIncreaseStep } =
  useSkillMenuState()
const star = computed(() => skillLevelIncreaseMode.value === SkillLevelMode.StarGem)
const selected = shallowRef<Skill | null>(null)
const pending = shallowRef<{ skill: Skill; level: number } | null>(null)
const affected = computed<ReturnType<SkillBuild['checkLevelEffectedSkills']>>(() =>
  pending.value
    ? props.skillBuild.checkLevelEffectedSkills(pending.value.skill, pending.value.level)
    : []
)

const getSkillLevel = (skill: Skill) => {
  const { level, starGemLevel } = props.skillBuild.getSkillState(skill)
  return { level, starGemLevel }
}

const adjust = (skill: Skill, amount?: number) => {
  selected.value = skill
  const build = props.skillBuild
  const { level, starGemLevel } = getSkillLevel(skill)
  const step = skillLevelIncreaseSign.value * skillLevelIncreaseStep.value
  if (star.value) {
    build.increaseStarGemLevel(skill, amount === undefined ? step : amount - starGemLevel)
    return
  }

  const next = Math.max(0, Math.min(10, amount ?? level + step))
  if (next === level) {
    return
  }

  if (props.view === 'list' && build.checkLevelEffectedSkills(skill, next).length) {
    pending.value = { skill, level: next }
  } else {
    build.setSkillLevel(skill, next)
  }
}

const confirm = () => {
  if (!pending.value) {
    return
  }

  props.skillBuild.setSkillLevel(pending.value.skill, pending.value.level, affected.value)
  pending.value = null
}
</script>

<template>
  <div>
    <div v-if="view !== 'list'" class="bg-paper overflow-x-auto rounded-xl py-2">
      <SkillTreeDiagram
        :class="view === 'full' ? 'mx-auto h-auto max-w-full' : 'max-w-none'"
        :skill-tree="skillTree"
        :get-skill-level="getSkillLevel"
        :current-skill="selected"
        @skill-click="adjust"
      />
    </div>
    <CharacterSkillPreviewItem
      v-for="skill in view === 'list' ? skillTree.skills : selected ? [selected] : []"
      :key="skill.skillId"
      :skill="skill"
      :skill-build="skillBuild"
      :star="star"
      @adjust="adjust(skill, $event)"
      @inspect="emit('inspect', skill)"
    />
    <PaperPanel
      v-if="pending"
      :title="t('character-simulator.skill-build.effected-skills-title')"
      @close="pending = null"
    >
      <p class="text-muted text-sm">
        {{ t('character-simulator.skill-build.apply-skill-level-tips.0') }}
      </p>
      <div
        v-for="item in [
          {
            skill: pending.skill,
            currentLevel: getSkillLevel(pending.skill).level,
            newLevel: pending.level,
          },
          ...affected,
        ]"
        :key="item.skill.skillId"
        class="border-line flex min-h-11 items-center justify-between border-b"
      >
        {{ item.skill.name
        }}<span class="text-primary-ink shrink-0"
          >Lv. {{ item.currentLevel }} → {{ item.newLevel }}</span
        >
      </div>
      <template #actions>
        <button class="paper-action" @click="pending = null">{{ t('global.cancel') }}</button>
        <button class="paper-action paper-action-primary" @click="confirm">
          {{ t('global.confirm') }}
        </button>
      </template>
    </PaperPanel>
  </div>
</template>

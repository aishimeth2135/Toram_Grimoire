<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { SKILL_ICON } from '@/shared/consts/route'
import type { SkillResultsState } from '@/stores/views/character/setup'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import { SkillTypes } from '@/lib/Skill/Skill'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import CharacterSkillItem from './character-skill-item.vue'

defineOptions({
  name: 'CharacterSkillTab',
})

interface Props {
  type: SkillTypes
}

interface Emits {
  (evt: 'overview'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()
const characterStore = useCharacterStore()

interface SkillRow {
  key: string
  resultsState: SkillResultsState
  branchForceToggleable: boolean
}

const isVisible = (state: SkillResultsState) =>
  state.skillLevel > 0 && (!state.equipmentMatched || state.results.length > 0)

const getRows = (regular: SkillResultsState[], postponed: SkillResultsState[]): SkillRow[] => {
  const rows = (states: SkillResultsState[], other: SkillResultsState[], prefix: string) =>
    states.map(resultsState => ({
      key: prefix + resultsState.skill.skillId,
      resultsState,
      branchForceToggleable: other.some(
        state => state.skill.skillId === resultsState.skill.skillId
      ),
    }))

  const regularRows = regular.filter(isVisible)
  const postponedRows = postponed.filter(isVisible)
  return [
    ...rows(regularRows, postponedRows, 'regular-'),
    ...rows(postponedRows, regularRows, 'postponed-'),
  ]
}

const groups = computed<{ buff: boolean; rows: SkillRow[] }[]>(() => {
  const active = props.type === SkillTypes.Active
  const skills = active
    ? getRows(
        characterStore.activeSkillResultStates,
        characterStore.postponedActiveSkillResultStates
      )
    : getRows(
        characterStore.passiveSkillResultStates,
        characterStore.postponedPassiveSkillResultStates
      )
  const buffs = active
    ? getRows(characterStore.buffSkillResultStates, characterStore.postponedBuffSkillResultStates)
    : []

  return [
    { buff: false, rows: skills },
    { buff: true, rows: buffs },
  ].filter(group => group.rows.length)
})

const skillStates = computed<Set<ReturnType<SkillBuild['getSkillState']>>>(() => {
  const build = characterStore.currentCharacterState.skillBuild
  return new Set(
    groups.value.flatMap(group =>
      group.rows.map(row => build.getSkillState(row.resultsState.skill))
    )
  )
})

const allSkillEnabled = computed<boolean>({
  get() {
    return [...skillStates.value].every(state => state.enabled)
  },
  set(value) {
    skillStates.value.forEach(state => (state.enabled = value))
  },
})

const disableAll = computed<boolean>({
  get() {
    return !(props.type === SkillTypes.Active
      ? characterStore.setupOptions.handleActiveSkill
      : characterStore.setupOptions.handlePassiveSkill)
  },
  set(value) {
    if (props.type === SkillTypes.Active) {
      characterStore.setupOptions.handleActiveSkill = !value
    } else {
      characterStore.setupOptions.handlePassiveSkill = !value
    }
  },
})

const disableAllButtonTitle = computed(() => {
  const type =
    props.type === SkillTypes.Active
      ? t('character-simulator.skill-build.active-skills')
      : t('character-simulator.skill-build.passive-skills')
  return t('character-simulator.skill-build.disable-skills', { type })
})
</script>

<template>
  <div v-if="groups.length">
    <div
      class="bg-paper sticky top-14 z-5 flex flex-wrap items-center justify-between gap-1 rounded-xl py-1"
    >
      <PaperChoice :selected="allSkillEnabled" @click="allSkillEnabled = !allSkillEnabled">{{
        t('global.select-all')
      }}</PaperChoice>
      <cy-button-toggle v-model:selected="disableAll">{{ disableAllButtonTitle }}</cy-button-toggle>
    </div>
    <div :class="{ 'opacity-60': disableAll }">
      <section v-for="group in groups" :key="group.buff ? 'buff' : 'skills'">
        <template v-if="group.buff">
          <h3 class="paper-title mb-2 pt-4">
            {{ t('character-simulator.skill-build.buff-skills') }}<span class="paper-rule" />
          </h3>
          <div class="text-muted space-y-1 pb-2 text-sm">
            <p>{{ t('character-simulator.skill-build.buff-skills-tips-1') }}</p>
            <p>{{ t('character-simulator.skill-build.buff-skills-tips-2') }}</p>
          </div>
        </template>
        <CharacterSkillItem
          v-for="item in group.rows"
          :key="item.key"
          :skill-results-state="item.resultsState"
          :branch-force-toggleable="item.branchForceToggleable"
        />
      </section>
    </div>
  </div>
  <div v-else class="flex flex-wrap items-center justify-between gap-2 py-2">
    <p class="text-muted">{{ t('character-simulator.skill-build.no-effects') }}</p>
    <button class="paper-action" @click="emit('overview')">
      <cy-icon :icon="SKILL_ICON" />{{ t('character-simulator.workbench.overview') }}
    </button>
  </div>
</template>

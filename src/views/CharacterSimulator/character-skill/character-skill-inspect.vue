<script lang="ts" setup>
import { computed, provide, reactive } from 'vue'

import { useCharacterStore } from '@/stores/views/character'

import type { RegistletBuild } from '@/lib/Character/RegistletBuild'
import type { RegistletItemBaseSkill } from '@/lib/Registlet/RegistletItem'
import type { Skill } from '@/lib/Skill/Skill'
import type { SkillBranchItem, SkillEffectItem, SkillItem } from '@/lib/Skill/SkillComputing'

import { ComputingContainerInjectionKey } from '@/components/views/skill/injection-keys'
import SkillEffect from '@/components/views/skill/skill-effect.vue'

import SimulatorPanel from '../common/simulator-panel.vue'

import { setStackValue } from './character-skill-tab/utils'

interface Props {
  effectItem: SkillEffectItem
}
interface Emits {
  (evt: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const characterStore = useCharacterStore()

const currentRegistletBuild = computed<RegistletBuild | null>(
  () => characterStore.currentCharacterState.registletBuild
)

interface SkillRegistletItemState {
  item: RegistletItemBaseSkill
  level: number
  enabled: boolean
}

const getSkillRegistletItemsState = (skill: Skill): SkillRegistletItemState[] => {
  if (!currentRegistletBuild.value) {
    return []
  }

  const itemStates: SkillRegistletItemState[] = []

  currentRegistletBuild.value.items.forEach(registletItem => {
    if (registletItem.isSkill()) {
      const base = registletItem.base
      if (base.skills.includes(skill)) {
        itemStates.push(
          reactive({
            item: computed(() => base),
            level: computed(() => registletItem.level),
            enabled: computed(() => registletItem.enabled),
          })
        )
      }
    }
  })

  return itemStates
}

const editableStackIds = computed<Set<string>>(() => {
  const skill = props.effectItem.parent.skill
  const resultStates = [
    ...characterStore.activeSkillResultStates,
    ...characterStore.buffSkillResultStates,
    ...characterStore.passiveSkillResultStates,
    ...characterStore.nextSkillResultStates,
    ...characterStore.damageSkillResultStates,
    ...characterStore.postponedActiveSkillResultStates,
    ...characterStore.postponedBuffSkillResultStates,
    ...characterStore.postponedPassiveSkillResultStates,
  ]
  const ids = new Set<string>()
  resultStates
    .filter(state => state.skill === skill)
    .forEach(state => {
      state.stackContainers.forEach(container => {
        const id = container.branchItem.effectStackId
        if (id !== null) {
          ids.add(id)
        }
      })
    })
  return ids
})

const isStackEditable = (branchItem: SkillBranchItem) =>
  branchItem.effectStackId !== null && editableStackIds.value.has(branchItem.effectStackId)

provide(ComputingContainerInjectionKey, {
  rootComputingContainer: characterStore.postponedSkillComputingContainer,
  setStackValue,
  isStackEditable,
  getSkillRegistletItemsState,
  currentSkillItem: computed<SkillItem>(() => props.effectItem.parent),
})
</script>

<template>
  <SimulatorPanel :title="effectItem.parent.skill.name" wide @close="emit('close')">
    <SkillEffect :effect-item="effectItem" />
  </SimulatorPanel>
</template>

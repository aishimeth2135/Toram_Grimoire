<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { Skill } from '@/lib/Skill/Skill'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import SkillEquipmentRequirements from '../skill-equipment-requirements.vue'

import { useSkillTreeLevelOptions } from './setup'

interface Props {
  skillBuild: SkillBuild
  skill: Skill
  star: boolean
}
interface Emits {
  (evt: 'inspect'): void
  (evt: 'adjust', value: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { t } = useI18n()
const store = useCharacterStore()
const { skillLevelIncreaseStep } = useSkillTreeLevelOptions()
const state = computed<ReturnType<SkillBuild['getSkillState']>>(() =>
  props.skillBuild.getSkillState(props.skill)
)
const level = computed(() => (props.star ? state.value.starGemLevel : state.value.level))
const bound = computed(() => store.currentCharacterState.skillBuild === props.skillBuild)
const invalid = computed(
  () => bound.value && !store.skillItemStates.get(props.skill)?.effectItem.value
)

const input = (el: HTMLInputElement) => {
  if (el.value && Number.isFinite(el.valueAsNumber)) {
    emit('adjust', Math.min(10, Math.max(0, Math.trunc(el.valueAsNumber))))
  }
  el.value = String(level.value)
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-1 border-b border-(--sim-line) py-2">
    <button
      class="grid size-11 cursor-pointer place-items-center rounded-full border border-(--sim-line) disabled:cursor-default"
      :disabled="!bound || invalid || !skillBuild.getSkillLevel(skill)"
      @click="emit('inspect')"
    >
      <cy-icon :icon="getSkillIconPath(skill)" width="1.75rem" />
    </button>
    <div class="min-w-20 grow basis-20">
      {{ skill.name }}
      <div class="text-sm text-(--sim-muted)">
        Lv. {{ state.level }} · {{ t('character-simulator.workbench.star') }}
        {{ state.starGemLevel }}
      </div>
      <SkillEquipmentRequirements v-if="invalid" :skill="skill" />
    </div>
    <div class="ml-auto flex items-center">
      <button
        class="sim-action w-9"
        :disabled="!level"
        @click="emit('adjust', level - skillLevelIncreaseStep)"
      >
        <cy-icon icon="lucide:minus" />
      </button>
      <input
        :value="level"
        type="number"
        inputmode="numeric"
        min="0"
        max="10"
        class="h-11 w-9 [appearance:textfield] rounded-lg border border-(--sim-line) bg-(--sim-paper) text-center [&::-webkit-inner-spin-button]:appearance-none"
        @focus="($event.target as HTMLInputElement).select()"
        @change="input($event.target as HTMLInputElement)"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
      />
      <button
        class="sim-action w-9"
        :disabled="level === 10"
        @click="emit('adjust', level + skillLevelIncreaseStep)"
      >
        <cy-icon icon="lucide:plus" />
      </button>
    </div>
  </div>
</template>

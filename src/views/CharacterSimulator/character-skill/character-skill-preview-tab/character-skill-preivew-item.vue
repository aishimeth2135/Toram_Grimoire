<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { Skill } from '@/lib/Skill/Skill'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import SkillEquipmentRequirements from '../skill-equipment-requirements.vue'

import { useSkillMenuState } from '../setup'
import PaperCounter from '@/components/ui/form/paper-counter.vue'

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
const { skillLevelIncreaseStep, view } = useSkillMenuState()
const state = computed<ReturnType<SkillBuild['getSkillState']>>(() =>
  props.skillBuild.getSkillState(props.skill)
)
const level = computed(() => (props.star ? state.value.starGemLevel : state.value.level))
const bound = computed(() => store.currentCharacterState.skillBuild === props.skillBuild)
const invalid = computed(
  () => bound.value && !store.skillItemStates.get(props.skill)?.effectItem.value
)
</script>

<template>
  <div class="border-line @container flex flex-wrap items-center gap-1.5 border-b py-2">
    <button
      class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full disabled:cursor-default @max-xs:-mx-1"
      :disabled="!bound || invalid || !skillBuild.getSkillLevel(skill)"
      @click="emit('inspect')"
    >
      <span class="border-line grid size-11 place-items-center rounded-full border @max-xs:size-9">
        <cy-icon
          :icon="getSkillIconPath(skill)"
          class="size-7 @max-xs:size-6"
          :class="{ 'opacity-50 grayscale': invalid }"
        />
      </span>
    </button>
    <div class="min-w-20 grow basis-20">
      <div class="flex items-center gap-1">
        <span
          class="truncate"
          :class="invalid ? 'text-muted' : 'text-ink font-semibold'"
          :title="skill.name"
          >{{ skill.name }}</span
        >
        <SkillEquipmentRequirements v-if="invalid" :skill="skill" icon-only class="shrink-0" />
      </div>
      <div
        v-if="view === 'list'"
        class="grid w-33 max-w-full grid-cols-2 gap-3 text-sm tabular-nums"
      >
        <span
          v-for="(value, index) in [state.level, state.starGemLevel]"
          :key="index"
          class="flex items-center gap-1"
          :title="
            index === 0 ? t('skill-simulator.skill-level') : t('skill-simulator.star-gem-level')
          "
        >
          <span
            class="relative h-1.5 min-w-0 grow overflow-hidden rounded-full after:absolute after:inset-y-0 after:left-1/2 after:w-px"
            :class="[
              index === 0 ? 'bg-primary-surface' : 'bg-blue-tint',
              value > 5 ? 'after:bg-paper' : 'after:bg-ink/35',
            ]"
          >
            <span
              class="block h-full"
              :class="index === 0 ? 'bg-primary-accent' : 'bg-label-blue'"
              :style="{ width: value * 10 + '%' }"
            />
          </span>
          <span
            class="w-4 shrink-0"
            :class="!value ? 'text-muted' : index === 0 ? 'text-primary-ink' : 'text-blue-ink'"
            >{{ value }}</span
          >
        </span>
      </div>
      <div v-else class="text-muted text-sm">
        Lv. {{ state.level }} · {{ t('character-simulator.workbench.star') }}
        {{ state.starGemLevel }}
      </div>
    </div>
    <div class="relative shrink-0">
      <PaperCounter
        :value="level"
        :min="0"
        :max="10"
        :step="skillLevelIncreaseStep"
        compact
        :class="star ? '[&_input]:text-blue-ink' : '[&_input]:text-primary-ink'"
        @update:value="emit('adjust', $event)"
      />
      <span
        class="pointer-events-none absolute top-1/2 right-[calc(50%+0.875rem)] size-1.5 -translate-y-1/2 rotate-45"
        :class="star ? 'bg-label-blue' : 'bg-primary-accent'"
      />
    </div>
  </div>
</template>

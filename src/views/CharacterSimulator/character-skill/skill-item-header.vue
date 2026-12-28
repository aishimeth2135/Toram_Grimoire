<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { SkillResultsState } from '@/stores/views/character/setup'

import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import SkillEquipmentRequirements from './skill-equipment-requirements.vue'
import SkillSettingsSection from './skill-settings-section.vue'

interface Props {
  skillResultsState: SkillResultsState
  selected: boolean
  disabled?: boolean
  settingsDisabled?: boolean
}
interface Emits {
  (evt: 'toggle'): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  settingsDisabled: false,
})
const emit = defineEmits<Emits>()

const { t } = useI18n()

const skillIconPath = computed(() => getSkillIconPath(props.skillResultsState.skill))

const hasSettings = computed(() => props.skillResultsState.hasOptions && !props.settingsDisabled)

const showOptions = ref(false)
</script>

<template>
  <div class="flex items-center gap-1">
    <PaperChoice class="grow" :selected="selected" :disabled="disabled" @click="emit('toggle')">
      <cy-icon :icon="skillIconPath" width="1.5rem" class="shrink-0" />
      <span class="truncate" :title="skillResultsState.skill.name">
        {{ skillResultsState.skill.name }}
      </span>
      <span class="text-muted shrink-0 text-sm text-nowrap tabular-nums">
        Lv. {{ skillResultsState.skillLevel }}
      </span>
    </PaperChoice>
    <button
      v-if="hasSettings"
      class="paper-action w-11 shrink-0"
      :class="{ active: showOptions }"
      :title="t('character-simulator.character-damage.skill-settings')"
      @click="showOptions = !showOptions"
    >
      <cy-icon icon="lucide:settings" />
    </button>
  </div>
  <SkillSettingsSection
    v-if="hasSettings && showOptions"
    :skill-results-state="skillResultsState"
  />
  <SkillEquipmentRequirements
    v-if="!skillResultsState.equipmentMatched"
    class="px-2 pt-1"
    :skill="skillResultsState.skill"
  />
</template>

<template>
  <div class="flex w-28 flex-col items-center">
    <div class="relative flex w-full justify-center">
      <div
        class="combo-skill-circle"
        :class="{
          'combo-skill-invalid': !comboSkillState.valid && currentSkill,
          'has-skill': !!currentSkill,
        }"
        @click="selectComboSkill(comboSkillState.comboSkill)"
      >
        <cy-icon
          v-if="currentSkill"
          :icon="skillIconPath!"
          width="2.5rem"
          class="cursor-pointer"
          :class="{ 'opacity-50': !comboSkillState.valid }"
        />
      </div>
      <cy-button-icon
        icon="lucide:trash"
        class="absolute top-0 right-0"
        @click="comboSkillState.comboSkill.remove()"
      />
    </div>
    <div v-if="currentSkill && comboSkillState.valid" class="mt-2 flex flex-col items-center">
      <div class="mb-2">
        <cy-options
          v-model:value="
            /* eslint-disable-next-line vue/no-mutating-props */
            comboSkillState.comboSkill.tag
          "
          :options="ComboSkillTagOptions"
        >
          <template #title="{ shown }">
            <cy-button-circle
              :selected="shown"
              small
              :icon="getTagIcon(comboSkillState.comboSkill.tag)"
            />
          </template>
          <template #item="{ value }">
            <div class="gap-icon text-primary-90 inline-flex items-center">
              <cy-icon :icon="getTagIcon(value)" class="text-primary-30" />
              {{ t(comboTagKeys[value ?? 'none']) }}
            </div>
          </template>
        </cy-options>
      </div>
      <div class="text-red-60">{{ comboSkillState.rate }}%</div>
      <div class="text-blue-60">{{ comboSkillState.mpCost }}</div>
      <div v-if="damageRatio !== null" class="text-violet-60">{{ damageRatio }}%</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterComboTags, type ComboSkillState } from '@/lib/Character/CharacterCombo'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import { useCharacterSimulatorState } from '../setup'

const comboTagKeys = {
  'consecutive': 'character-simulator.combo.tags.consecutive',
  'smite': 'character-simulator.combo.tags.smite',
  'save': 'character-simulator.combo.tags.save',
  'minds-eye': 'character-simulator.combo.tags.minds-eye',
  'tenacity': 'character-simulator.combo.tags.tenacity',
  'swift': 'character-simulator.combo.tags.swift',
  'invincible': 'character-simulator.combo.tags.invincible',
  'tough': 'character-simulator.combo.tags.tough',
  'reflection': 'character-simulator.combo.tags.reflection',
  'bloodsucker': 'character-simulator.combo.tags.bloodsucker',
  'none': 'character-simulator.combo.tags.none',
} as const satisfies { [K in CharacterComboTags | 'none']: `character-simulator.combo.tags.${K}` }

interface Props {
  comboSkillState: ComboSkillState
  damageRatio?: number | null
}

const props = withDefaults(defineProps<Props>(), {
  damageRatio: null,
})

const { t } = useI18n()

const currentSkill = computed(() => props.comboSkillState.comboSkill.skill)

const ComboSkillTagOptions = [
  { value: null, icon: 'lucide:circle-dashed' },
  { value: CharacterComboTags.Consecutive, icon: 'mdi:numeric-2-circle-outline' },
  { value: CharacterComboTags.Smite, icon: 'mdi:numeric-3-circle-outline' },
  { value: CharacterComboTags.Save, icon: 'mdi:numeric-4-circle-outline' },
  { value: CharacterComboTags.Swift, icon: 'mdi:numeric-5-circle-outline' },
  { value: CharacterComboTags.MindsEye, icon: 'mdi:numeric-6-circle-outline' },
  { value: CharacterComboTags.Tough, icon: 'mdi:numeric-7-circle-outline' },
  { value: CharacterComboTags.Tenacity, icon: 'mdi:numeric-8-circle-outline' },
  { value: CharacterComboTags.Invincible, icon: 'mdi:numeric-9-circle-outline' },
  { value: CharacterComboTags.Bloodsucker, icon: 'mdi:numeric-10-circle-outline' },
  { value: CharacterComboTags.Reflection, icon: 'lucide:circle-dashed' },
].map(item => ({ ...item, id: item.value ?? 'none' }))

const getTagIcon = (tag: CharacterComboTags | null) =>
  ComboSkillTagOptions.find(item => item.value === tag)?.icon ?? 'lucide:circle-dashed'

const skillIconPath = computed(() =>
  currentSkill.value ? getSkillIconPath(currentSkill.value) : null
)

const { selectComboSkill } = useCharacterSimulatorState()
</script>

<style scoped>
@reference "@/tailwind.css";

.combo-skill-circle {
  display: flex;
  justify-content: center;
  align-items: center;
  transition-duration: 200ms;
  cursor: pointer;
  border-width: 2px;
  border-color: var(--color-primary-30);
  border-radius: calc(infinity * 1px);
  background-color: var(--color-white);
  width: --spacing(12);
  height: --spacing(12);

  &:hover {
    border-color: var(--color-primary-50);
  }

  &.has-skill:not(.combo-skill-invalid) {
    background: linear-gradient(to bottom, #fff, #ffd1ea, #ff9ed3);
  }

  &.combo-skill-invalid {
    background-color: var(--color-white);
  }
}
</style>

<template>
  <div class="w-44 shrink-0 border-r border-(--sim-line) pr-2">
    <div class="flex items-start">
      <button
        type="button"
        class="hover:bg-primary-5 flex min-h-11 min-w-0 grow items-center gap-2 rounded-xl p-1 text-left"
        @click="selectComboSkill(comboSkillState.comboSkill)"
      >
        <cy-icon
          v-if="skillIconPath"
          :icon="skillIconPath"
          width="2rem"
          :class="{ 'opacity-50': !comboSkillState.valid }"
        />
        {{ currentSkill?.name ?? t('character-simulator.combo.choose-skill') }}
      </button>
      <cy-button-icon
        icon="lucide:trash-2"
        color="gray"
        :title="t('global.remove')"
        @click="comboSkillState.comboSkill.remove()"
      />
    </div>
    <template v-if="currentSkill && comboSkillState.valid">
      <CyOptions
        v-model:value="
          /* eslint-disable-next-line vue/no-mutating-props */
          comboSkillState.comboSkill.tag
        "
        :options="ComboSkillTagOptions"
      >
        <template #title="{ shown }">
          <button type="button" class="sim-action w-full" :class="{ active: shown }">
            <cy-icon :icon="getTagIcon(comboSkillState.comboSkill.tag)" />
            {{ t(comboTagKeys[comboSkillState.comboSkill.tag ?? 'none']) }}
            <cy-icon icon="lucide:chevron-down" class="ml-auto" />
          </button>
        </template>
        <template #item="{ value }">
          <cy-icon :icon="getTagIcon(value)" />
          {{ t(comboTagKeys[value ?? 'none']) }}
        </template>
      </CyOptions>
      <dl class="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1 px-2 text-sm tabular-nums">
        <dt class="text-(--sim-muted)">{{ t('character-simulator.combo.rate') }}</dt>
        <dd class="text-right">{{ comboSkillState.rate }}%</dd>
        <dt class="text-(--sim-muted)">MP</dt>
        <dd class="text-right">{{ comboSkillState.mpCost }}</dd>
        <template v-if="damageRatio !== null">
          <dt class="text-(--sim-muted)">{{ t('character-simulator.combo.damage-ratio') }}</dt>
          <dd class="text-right">{{ damageRatio }}%</dd>
        </template>
      </dl>
    </template>
    <p v-else-if="currentSkill" class="text-sm text-(--sim-loss)">
      {{ t('character-simulator.combo.unavailable') }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterComboTags, type ComboSkillState } from '@/lib/Character/CharacterCombo'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import CyOptions from '@/components/ui/overlay/cy-options.vue'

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

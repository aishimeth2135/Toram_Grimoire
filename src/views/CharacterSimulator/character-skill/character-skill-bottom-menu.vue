<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { SkillLevelMode, useSkillMenuState } from './setup'

const { skillLevelIncreaseMode, skillLevelIncreaseSign, skillLevelIncreaseStep } =
  useSkillMenuState()

const { t } = useI18n()
</script>

<template>
  <div
    class="sim-adjust paper-frame grid grid-cols-[minmax(4.25rem,1.2fr)_1fr_1.5fr] gap-1.5 p-1.5 max-[365px]:gap-1 max-[365px]:p-1"
  >
    <div class="paper-tabs grid grid-cols-2">
      <button
        v-for="mode in [SkillLevelMode.Level, SkillLevelMode.StarGem]"
        :key="mode"
        class="paper-action leading-tight"
        :class="{
          'active': skillLevelIncreaseMode === mode,
          'bg-blue-ink! text-paper!':
            mode === SkillLevelMode.StarGem && skillLevelIncreaseMode === mode,
        }"
        @click="skillLevelIncreaseMode = mode"
      >
        {{
          mode === SkillLevelMode.Level
            ? t('character-simulator.workbench.level')
            : t('character-simulator.workbench.star')
        }}
      </button>
    </div>
    <div class="paper-tabs grid grid-cols-2">
      <button
        v-for="sign in [1, -1]"
        :key="sign"
        class="paper-action"
        :class="{ active: skillLevelIncreaseSign === sign }"
        @click="skillLevelIncreaseSign = sign"
      >
        <cy-icon :icon="sign === 1 ? 'lucide:plus' : 'lucide:minus'" />
      </button>
    </div>
    <div class="paper-tabs grid grid-cols-3">
      <button
        v-for="step in [1, 5, 10]"
        :key="step"
        class="paper-action"
        :class="{ active: skillLevelIncreaseStep === step }"
        @click="skillLevelIncreaseStep = step"
      >
        {{ step }}
      </button>
    </div>
  </div>
</template>

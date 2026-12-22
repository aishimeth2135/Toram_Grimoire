<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { SkillLevelMode, useSkillTreeLevelOptions } from './character-skill-preview-tab/setup'

const { skillLevelIncreaseMode, skillLevelIncreaseSign, skillLevelIncreaseStep } =
  useSkillTreeLevelOptions()

const { t } = useI18n()
</script>

<template>
  <div
    class="sim-adjust border-line bg-paper grid grid-cols-[minmax(4.25rem,1.2fr)_1fr_1.5fr] gap-1.5 rounded-[14px] border p-1.5 max-[365px]:gap-1 max-[365px]:p-1"
  >
    <div class="paper-tabs grid grid-cols-2">
      <button
        v-for="mode in [SkillLevelMode.Level, SkillLevelMode.StarGem]"
        :key="mode"
        class="paper-action"
        :class="{ active: skillLevelIncreaseMode === mode }"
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

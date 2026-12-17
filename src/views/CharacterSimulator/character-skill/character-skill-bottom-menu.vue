<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { SkillLevelMode, useSkillTreeLevelOptions } from './character-skill-preview-tab/setup'

const { skillLevelIncreaseMode, skillLevelIncreaseSign, skillLevelIncreaseStep } =
  useSkillTreeLevelOptions()

const { t } = useI18n()
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-1 rounded-xl border border-(--sim-line) bg-(--sim-paper) p-1 text-sm"
  >
    <div class="flex">
      <button
        v-for="mode in [SkillLevelMode.Level, SkillLevelMode.StarGem]"
        :key="mode"
        class="sim-action px-2!"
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
    <div class="flex">
      <button
        v-for="sign in [1, -1]"
        :key="sign"
        class="sim-action w-9 sm:w-11"
        :class="{ active: skillLevelIncreaseSign === sign }"
        @click="skillLevelIncreaseSign = sign"
      >
        <cy-icon :icon="sign === 1 ? 'lucide:plus' : 'lucide:minus'" />
      </button>
    </div>
    <div class="flex">
      <button
        v-for="step in [1, 5, 10]"
        :key="step"
        class="sim-action w-8 px-1! whitespace-nowrap sm:w-11"
        :class="{ active: skillLevelIncreaseStep === step }"
        @click="skillLevelIncreaseStep = step"
      >
        {{ step }}
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import { useEnchantStore } from '@/stores/views/enchant'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'
import SimulatorNumberField from '@/views/CharacterSimulator/common/simulator-number-field.vue'

const store = useEnchantStore()
const { config } = storeToRefs(store)

const { t, tm } = useI18n()

const materialTitleList = tm('enchant-simulator.material-point-type-list') as string[]
const materialTypes = [0, 1, 2, 3, 4, 5]
</script>

<template>
  <div>
    <div class="sim-title">
      {{ t('enchant-simulator.common-options') }}<span class="sim-rule" />
    </div>
    <div class="py-1">
      <SimulatorNumberField
        v-model:value="config.characterLevel"
        :step="10"
        :title="t('enchant-simulator.character-level')"
      />
      <SimulatorNumberField
        v-model:value="config.smithLevel"
        :step="10"
        :title="t('enchant-simulator.smith-level')"
      />
    </div>
    <div class="sim-title mt-3">
      {{ t('enchant-simulator.skill-level-options') }}<span class="sim-rule" />
    </div>
    <div class="py-1">
      <div class="flex flex-wrap items-center">
        <SimulatorChoice
          :selected="config.hasExpertsCustomization2Skill"
          @click="config.hasExpertsCustomization2Skill = !config.hasExpertsCustomization2Skill"
        >
          {{ t('enchant-simulator.experts-customization-2-skill') }}
        </SimulatorChoice>
        <div class="text-sm text-(--sim-muted)">
          {{ t('enchant-simulator.experts-customization-2-skill-desc') }}
        </div>
      </div>
      <div>
        <SimulatorNumberField
          v-model:value="config.materialAnvilSkillLevelSum"
          :step="5"
          :title="t('enchant-simulator.material-anvil-skill-level-sum')"
          :range="[0, 40]"
        />
        <div class="mt-1 text-sm text-(--sim-muted)">
          {{ t('enchant-simulator.material-anvil-skill-level-desc') }}
        </div>
      </div>
    </div>
    <div class="sim-title mt-3">
      {{ t('enchant-simulator.material-skill-level-options') }}<span class="sim-rule" />
    </div>
    <div class="py-1">
      <SimulatorNumberField
        v-for="materialType in materialTypes"
        :key="materialType"
        v-model:value="config.materialSkillLevels[materialType]"
        :range="[0, 10]"
        :title="materialTitleList[materialType]"
      />
    </div>
  </div>
</template>

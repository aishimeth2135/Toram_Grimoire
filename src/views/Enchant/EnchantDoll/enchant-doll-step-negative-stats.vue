<script lang="ts" setup>
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'

import { EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'
import { AutoFindNegaitveStatsTypes, EnchantDollBaseTypes } from '@/lib/Enchant/EnchantDoll'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'
import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'

import EnchantDollStatList from './enchant-doll-stat-list.vue'
import EnchantDollStepWrapper from './enchant-doll-step-wrapper.vue'

import { EnchantDollInjectionKey } from './injection-keys'
import { SelectItemModes, StepIds } from './setup'

const autoFindKeys = {
  'success-rate':
    'enchant-doll.select-negatives.select-config.auto-find-negatives.option-texts.success-rate',
  'material':
    'enchant-doll.select-negatives.select-config.auto-find-negatives.option-texts.material',
} as const satisfies {
  [
    K in AutoFindNegaitveStatsTypes
  ]: `enchant-doll.select-negatives.select-config.auto-find-negatives.option-texts.${K}`
}

const baseTypeKeys = {
  physical: 'enchant-doll.select-negatives.select-config.base-type.option-texts.physical',
  magic: 'enchant-doll.select-negatives.select-config.base-type.option-texts.magic',
  none: 'enchant-doll.select-negatives.select-config.base-type.option-texts.none',
} as const satisfies {
  [
    K in EnchantDollBaseTypes
  ]: `enchant-doll.select-negatives.select-config.base-type.option-texts.${K}`
}

const negativeModeKeys = {
  'auto-selected': 'enchant-doll.select-negatives.auto-selected',
  'manually-selected': 'enchant-doll.select-negatives.manually-selected',
} as const satisfies {
  [K in 'auto-selected' | 'manually-selected']: `enchant-doll.select-negatives.${K}`
}

const {
  doll,
  openSelectItem,
  negativeStats,
  autoNegativeStats,
  negativeStatsState,
  equipmentState,
  removeNegativeStat,
} = inject(EnchantDollInjectionKey)!
const { t } = useI18n()

const dollConfigOptions = {
  baseType: [EnchantDollBaseTypes.Physical, EnchantDollBaseTypes.Magic, EnchantDollBaseTypes.None],
  autoFindNegaitveStatsType: [
    AutoFindNegaitveStatsTypes.SuccessRate,
    AutoFindNegaitveStatsTypes.Material,
  ],
}

const isWeapon = computed(
  () => doll.value.build.equipment.fieldType === EnchantEquipmentTypes.MainWeapon
)

const reply = computed(() => {
  const mode = negativeStatsState.auto ? 'auto-selected' : 'manually-selected'
  const stats = negativeStats.value.map(stat => stat.showAmount()).join(t('global.split-string'))
  return t(negativeModeKeys[mode]) + ' · ' + stats
})
</script>

<template>
  <EnchantDollStepWrapper
    :step-id="StepIds.SelectNegativeStat"
    :question="t('enchant-doll.select-negatives.title')"
    :caption="t('enchant-doll.select-negatives.caption', { count: doll.numNegativeStats })"
    :reply="reply"
    :send-label="t('enchant-doll.calculate')"
  >
    <div class="flex flex-wrap justify-center gap-2">
      <SimulatorChoice
        :selected="negativeStatsState.auto"
        @click="negativeStatsState.auto = !negativeStatsState.auto"
      >
        {{ t('enchant-doll.select-negatives.auto-select') }}
      </SimulatorChoice>
      <button
        v-if="!negativeStatsState.auto || autoNegativeStats.length < doll.numNegativeStats"
        class="sim-action"
        @click="openSelectItem(SelectItemModes.Negative)"
      >
        <cy-icon icon="lucide:circle-plus" />{{ t('enchant-doll.select-item') }}
      </button>
    </div>
    <div v-if="negativeStatsState.auto" class="mt-3 space-y-3 rounded-xl bg-(--sim-haze) p-3">
      <SimulatorChoice
        v-if="isWeapon"
        :selected="doll.config.containsNaturalMpRegenConstant"
        @click="
          doll.config.containsNaturalMpRegenConstant = !doll.config.containsNaturalMpRegenConstant
        "
      >
        {{ t('enchant-doll.select-negatives.contains-natural-mp-regen-constant') }}
      </SimulatorChoice>
      <div v-else>
        <p class="mb-1 text-sm text-(--sim-muted)">
          {{ t('enchant-doll.select-negatives.select-config.base-type.title') }}
        </p>
        <div class="flex flex-wrap">
          <SimulatorRadio
            v-for="value in dollConfigOptions.baseType"
            :key="value"
            :selected="doll.config.baseType === value"
            @click="doll.config.baseType = value"
            >{{ t(baseTypeKeys[value]) }}</SimulatorRadio
          >
        </div>
      </div>
      <div>
        <p class="mb-1 text-sm text-(--sim-muted)">
          {{ t('enchant-doll.select-negatives.select-config.auto-find-negatives.title') }}
        </p>
        <div class="flex flex-wrap">
          <SimulatorRadio
            v-for="value in dollConfigOptions.autoFindNegaitveStatsType"
            :key="value"
            :selected="doll.config.autoFindNegaitveStatsType === value"
            @click="doll.config.autoFindNegaitveStatsType = value"
            >{{ t(autoFindKeys[value]) }}</SimulatorRadio
          >
        </div>
      </div>
      <p v-if="negativeStats.length < doll.numNegativeStats" class="text-sm text-(--sim-loss)">
        {{ t('enchant-doll.select-negatives.stats-from-auto-not-enough.0') }}
      </p>
    </div>
    <EnchantDollStatList :stats="negativeStats" negative @remove="removeNegativeStat" />
    <div class="mt-3 space-y-1 text-sm text-(--sim-muted)">
      <p v-if="equipmentState.autoFindPotentialMinimum">
        {{ t('enchant-doll.tips.performance.auto-find-original-potential-minimum') }}
      </p>
      <p v-else>{{ t('enchant-doll.tips.performance.auto-find-negatives') }}</p>
      <p v-if="equipmentState.autoFindPotentialMinimum && negativeStatsState.auto">
        {{
          t(
            'enchant-doll.tips.performance.auto-find-original-potential-minimum-and-auto-find-negatives'
          )
        }}
      </p>
    </div>
  </EnchantDollStepWrapper>
</template>

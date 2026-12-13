<script lang="ts" setup>
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'

import { EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'
import { AutoFindNegaitveStatsTypes, EnchantDollBaseTypes } from '@/lib/Enchant/EnchantDoll'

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
      <cy-button-check v-model:selected="negativeStatsState.auto">
        {{ t('enchant-doll.select-negatives.auto-select') }}
      </cy-button-check>
      <cy-button-action
        v-if="!negativeStatsState.auto || autoNegativeStats.length < doll.numNegativeStats"
        icon="lucide:circle-plus"
        @click="openSelectItem(SelectItemModes.Negative)"
      >
        {{ t('enchant-doll.select-item') }}
      </cy-button-action>
    </div>
    <div v-if="negativeStatsState.auto" class="bg-violet-5 mt-3 space-y-3 rounded-xl p-3">
      <cy-button-toggle
        v-if="isWeapon"
        v-model:selected="doll.config.containsNaturalMpRegenConstant"
      >
        {{ t('enchant-doll.select-negatives.contains-natural-mp-regen-constant') }}
      </cy-button-toggle>
      <div v-else>
        <p class="text-violet-80 mb-1 text-sm">
          {{ t('enchant-doll.select-negatives.select-config.base-type.title') }}
        </p>
        <cy-button-radio-group
          v-model:value="doll.config.baseType"
          :options="
            dollConfigOptions.baseType.map(value => ({
              value,
              text: t(baseTypeKeys[value]),
            }))
          "
        />
      </div>
      <div>
        <p class="text-violet-80 mb-1 text-sm">
          {{ t('enchant-doll.select-negatives.select-config.auto-find-negatives.title') }}
        </p>
        <cy-button-radio-group
          v-model:value="doll.config.autoFindNegaitveStatsType"
          :options="
            dollConfigOptions.autoFindNegaitveStatsType.map(value => ({
              value,
              text: t(autoFindKeys[value]),
            }))
          "
        />
      </div>
      <p v-if="negativeStats.length < doll.numNegativeStats" class="text-orange-70 text-sm">
        {{ t('enchant-doll.select-negatives.stats-from-auto-not-enough.0') }}
      </p>
    </div>
    <EnchantDollStatList :stats="negativeStats" negative @remove="removeNegativeStat" />
    <div class="mt-3 space-y-1 text-sm text-gray-50">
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

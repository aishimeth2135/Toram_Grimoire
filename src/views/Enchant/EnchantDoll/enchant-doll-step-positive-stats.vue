<script lang="ts" setup>
import { inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import EnchantDollStatList from './enchant-doll-stat-list.vue'
import EnchantDollStepWrapper from './enchant-doll-step-wrapper.vue'

import { EnchantDollInjectionKey } from './injection-keys'
import { SelectItemModes, StepIds, setupParseEnchantShorthand } from './setup'

const { doll, openSelectItem, positiveStatsState } = inject(EnchantDollInjectionKey)!
const { t } = useI18n()

const useShorthand = ref(false)
const statsShorthand = ref('')

const { enchantShortHandStatItems: shortHandStatItems } = setupParseEnchantShorthand(statsShorthand)

const appendShortHandStats = () => {
  shortHandStatItems.value.forEach(({ origin, type, value }) => {
    if (doll.value.hasPositiveStat(origin, type)) {
      return
    }
    const _value = value === null ? origin.getLimit(type).max : value
    doll.value.appendPositiveStat(origin, type, _value) // ignore failed
  })
  statsShorthand.value = ''
}
</script>

<template>
  <EnchantDollStepWrapper
    :step-id="StepIds.SelectPositiveStat"
    :question="t('enchant-doll.select-positives.title')"
    :caption="t('enchant-doll.select-positives.caption')"
    :reply="doll.positiveStats.map(stat => stat.showAmount()).join(t('global.split-string'))"
    :send-label="t('enchant-doll.send')"
  >
    <EnchantDollStatList :stats="doll.positiveStats" @remove="doll.removePositiveStat($event)" />
    <p v-if="doll.numNegativeStats === 0" class="text-orange-70 py-2 text-sm">
      {{ t('enchant-doll.select-positives.reserve-slot') }}
    </p>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <cy-button-action icon="lucide:circle-plus" @click="openSelectItem(SelectItemModes.Positive)">
        {{ t('enchant-doll.select-item') }}
      </cy-button-action>
      <cy-button-check v-model:selected="positiveStatsState.autoFill">
        {{ t('enchant-doll.select-positives.auto-fill') }}
      </cy-button-check>
    </div>
    <div class="mt-2 flex justify-center">
      <cy-button-plain
        v-model:selected="useShorthand"
        icon="lucide:keyboard"
        :end-icon="useShorthand ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        color="gray"
      >
        {{ t('enchant-doll.select-positives.use-shorthand') }}
      </cy-button-plain>
    </div>
    <div v-if="useShorthand">
      <div class="flex items-center justify-center">
        <cy-title-input
          v-model:value="statsShorthand"
          class="min-w-0 flex-1"
          icon="lucide:case-sensitive"
          @keyup.enter="appendShortHandStats"
        />
        <cy-button-circle
          icon="lucide:check"
          small
          :disabled="!shortHandStatItems.length"
          @click="appendShortHandStats"
        />
      </div>
      <div
        v-if="shortHandStatItems.length"
        class="text-primary-60 flex flex-wrap justify-center gap-2 text-sm"
      >
        <span
          v-for="{ origin, type, value } in shortHandStatItems"
          :key="origin.statBase.getStatId(type)"
        >
          {{ origin.statBase.show(type, value) }}
        </span>
      </div>
      <div v-else class="text-center text-sm text-gray-50">AD3CD%CDC</div>
    </div>
  </EnchantDollStepWrapper>
</template>

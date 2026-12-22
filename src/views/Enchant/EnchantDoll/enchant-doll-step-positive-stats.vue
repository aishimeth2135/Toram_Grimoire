<script lang="ts" setup>
import { inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'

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
    <p v-if="doll.numNegativeStats === 0" class="py-2 text-sm text-(--sim-loss)">
      {{ t('enchant-doll.select-positives.reserve-slot') }}
    </p>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <button class="sim-action" @click="openSelectItem(SelectItemModes.Positive)">
        <cy-icon icon="lucide:circle-plus" />
        {{ t('enchant-doll.select-item') }}
      </button>
      <SimulatorChoice
        :selected="positiveStatsState.autoFill"
        @click="positiveStatsState.autoFill = !positiveStatsState.autoFill"
      >
        {{ t('enchant-doll.select-positives.auto-fill') }}
      </SimulatorChoice>
    </div>
    <div class="mt-2 flex justify-center">
      <button
        class="sim-action"
        :class="{ active: useShorthand }"
        @click="useShorthand = !useShorthand"
      >
        <cy-icon icon="lucide:keyboard" />{{ t('enchant-doll.select-positives.use-shorthand') }}
        <cy-icon :icon="useShorthand ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>
    <div v-if="useShorthand">
      <div class="flex items-center justify-center">
        <label class="sim-search focus-within:border-primary-50! min-w-0 flex-1">
          <cy-icon icon="lucide:case-sensitive" />
          <input
            v-model="statsShorthand"
            maxlength="64"
            class="bg-transparent! text-(--sim-ink)"
            placeholder="AD3CD%CDC"
            @keyup.enter="appendShortHandStats"
          />
        </label>
        <button
          class="sim-action"
          :disabled="!shortHandStatItems.length"
          @click="appendShortHandStats"
        >
          <cy-icon icon="lucide:check" />{{ t('global.confirm') }}
        </button>
      </div>
      <div
        v-if="shortHandStatItems.length"
        class="text-primary-80 flex flex-wrap justify-center gap-2 text-sm"
      >
        <span
          v-for="{ origin, type, value } in shortHandStatItems"
          :key="origin.statBase.getStatId(type)"
        >
          {{ origin.statBase.show(type, value) }}
        </span>
      </div>
    </div>
  </EnchantDollStepWrapper>
</template>

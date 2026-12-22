<script lang="ts" setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import type { Calculation } from '@/lib/Damage/DamageCalculation'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'

import DamageCalculationCompareItem from './damage-calculation-compare-item.vue'

import { setupCalculationStoreState } from './setup'

interface Props {
  expectedResult: number
  currentName: string
}

interface Emits {
  (evt: 'copy'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const { currentCalculation, calculations } = setupCalculationStoreState()

const expanded = ref(false)

const compared = shallowRef<Calculation[]>([])

const candidates = computed<Calculation[]>(() =>
  calculations.value.filter(calc => calc !== currentCalculation.value)
)

watch(candidates, () => {
  compared.value = compared.value.filter(calc => calculations.value.includes(calc))
})

const toggle = (calc: Calculation) => {
  compared.value = compared.value.includes(calc)
    ? compared.value.filter(item => item !== calc)
    : [...compared.value, calc]
}
</script>

<template>
  <section class="mt-3 border-t border-(--sim-line) pt-2">
    <button
      class="sim-action w-full justify-start!"
      :class="{ active: expanded }"
      @click="expanded = !expanded"
    >
      <cy-icon icon="lucide:git-compare-arrows" />
      {{ t('damage-calculation.compare.title') }}
      <cy-icon class="ml-auto" :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
    </button>
    <div v-if="expanded" class="pt-2">
      <template v-if="candidates.length">
        <div class="flex flex-wrap items-center justify-between gap-x-2 px-2">
          <span class="text-sm text-(--sim-muted)">{{
            t('damage-calculation.compare.baseline')
          }}</span>
          <span>{{ currentName }}</span>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-2 px-2">
          <span class="text-sm text-(--sim-muted)">{{
            t('damage-calculation.result.modes.expected')
          }}</span>
          <span class="text-primary-80 tabular-nums">{{ expectedResult }}</span>
        </div>
        <p class="mt-3 px-2 text-sm text-(--sim-muted)">
          {{ t('damage-calculation.compare.select-build') }}
        </p>
        <div
          v-for="calc in candidates"
          :key="calculations.indexOf(calc)"
          class="border-b border-(--sim-line) last:border-0"
        >
          <SimulatorChoice class="w-full" :selected="compared.includes(calc)" @click="toggle(calc)">
            {{
              calc.name || t('damage-calculation.build') + ' ' + (calculations.indexOf(calc) + 1)
            }}
          </SimulatorChoice>
          <DamageCalculationCompareItem
            v-if="compared.includes(calc)"
            :calculation="calc"
            :baseline="expectedResult"
          />
        </div>
      </template>
      <div v-else class="text-center">
        <p class="mb-2 text-sm text-(--sim-muted)">
          {{ t('damage-calculation.compare.at-least-two-builds-tips') }}
        </p>
        <button class="sim-action" @click="emit('copy')">
          <cy-icon icon="lucide:copy" />{{ t('damage-calculation.copy-build') }}
        </button>
      </div>
    </div>
  </section>
</template>

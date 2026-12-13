<template>
  <AppLayoutMain v-if="currentCalculation">
    <div class="scrollbar-hide max-w-full overflow-x-auto px-1 py-4">
      <div v-if="currentCalculation" class="min-w-max">
        <div
          v-for="containerOption in calculationContainerOptions"
          :key="containerOption.container.base.id"
        >
          <cy-button-check
            v-for="item in containerOption.containerItems"
            :key="item.base.id"
            :selected="containerOption.container.currentItem === item"
            @click="containerOption.container.selectItem(item.base.id)"
          >
            {{ t(damageItemTitleKeys[item.base.id]) }}
          </cy-button-check>
        </div>
        <cy-hr />
        <DamageCalculationItem :calc-struct-item="calcMode.calcStruct" root />
        <cy-hr />
        <DamageCalculationItem
          v-for="outsideItem in calcMode.outsideItems"
          :key="outsideItem"
          :calc-struct-item="outsideItem"
          root
        />
      </div>
    </div>
    <AppLayoutBottom>
      <template #default>
        <div
          class="flex cursor-pointer items-center justify-end px-3 py-0.5"
          @click="toggleMainContents(false).and(toggleResultDetailVisible)"
        >
          <cy-icon
            :icon="resultDetailVisible ? 'lucide:circle-chevron-down' : 'lucide:circle-chevron-up'"
            class="mr-auto"
          />
          <DamageCalculationResultItem :result-item="resultMode" />
        </div>
      </template>
      <template #main-content>
        <AppLayoutBottomContent v-if="resultDetailVisible" class="px-4 py-3">
          <div>
            <div class="gap-icon text-fuchsia-60 inline-flex items-center text-sm">
              <cy-icon icon="lucide:star" small class="text-primary-30" />
              {{ t('damage-calculation.result.title') }}
            </div>
          </div>
          <template v-for="modeItem in resultModeList" :key="modeItem.id">
            <div
              class="flex min-w-max cursor-pointer items-center pr-3"
              @click="selectResultMode(modeItem.id)"
            >
              <cy-button-check :selected="modeItem === resultMode" />
              <DamageCalculationResultItem :result-item="modeItem" />
            </div>
            <div>
              <div class="gap-icon text-primary-30 ml-6 inline-flex items-start text-sm">
                <cy-icon icon="lucide:info" small class="icon-first-line text-primary-30" />
                {{ t(resultCaptionKeys[modeItem.id]) }}
              </div>
            </div>
          </template>
        </AppLayoutBottomContent>
      </template>
      <template #side-buttons>
        <cy-button-circle
          icon="lucide:git-compare-arrows"
          :selected="compareVisible"
          color="cyan"
          float
          toggle
          @click="toggleMainContents(false).and(toggleCompareVisible)"
        />
        <cy-button-circle
          icon="lucide:calculator"
          :selected="calcModeDetailVisible"
          color="orange"
          float
          toggle
          @click="toggleMainContents(false).and(toggleCalcModeDetailVisible)"
        />
        <cy-button-circle
          icon="lucide:layers"
          :selected="mainMenuVisible"
          color="bright"
          float
          toggle
          @click="toggleMainContents(false).and(toggleMainMenuVisible)"
        />
      </template>
      <template #side-contents>
        <AppLayoutBottomContent v-if="mainMenuVisible" class="p-3">
          <div class="flex items-center">
            <cy-title-input
              v-model:value="currentCalculation.name"
              icon="lucide:layers"
              class="w-full"
            />
            <cy-options
              :value="store.currentCalculation"
              :options="
                calculationItems.map(item => ({
                  id: item.index,
                  value: item.origin,
                }))
              "
              addable
              @update:value="store.selectCalculation($event)"
              @add-item="store.createCalculation()"
            >
              <template #title>
                <cy-button-circle icon="lucide:layers" small />
              </template>
              <template #item="{ value }">
                <div class="gap-icon text-primary-90 inline-flex items-center">
                  <cy-icon icon="lucide:layers" class="text-primary-30" />
                  {{ value.name }}
                </div>
              </template>
            </cy-options>
          </div>
          <div class="flex flex-wrap items-center">
            <div class="mx-2">
              <cy-button-action icon="lucide:copy" @click="copyCurrentCalculation">
                {{ t('global.copy') }}
              </cy-button-action>
              <cy-button-action icon="lucide:upload" color="cyan" @click="exportBuild">
                {{ t('global.export') }}
              </cy-button-action>
              <cy-button-action icon="lucide:download" color="cyan" @click="importBuild">
                {{ t('global.import') }}
              </cy-button-action>
              <cy-button-action
                icon="lucide:trash"
                color="secondary"
                @click="removeCurrentCalculation"
              >
                {{ t('global.delete') }}
              </cy-button-action>
            </div>
          </div>
        </AppLayoutBottomContent>
        <AppLayoutBottomContent v-else-if="compareVisible" class="px-4 py-3">
          <div>
            <div class="gap-icon text-fuchsia-60 inline-flex items-center text-sm">
              <cy-icon icon="lucide:git-compare-arrows" small class="text-primary-30" />
              {{ t('damage-calculation.compare.title') }}
            </div>
          </div>
          <div class="mb-2">
            <div class="gap-icon text-primary-50 ml-2 inline-flex items-center text-sm">
              <cy-icon icon="lucide:info" small class="text-primary-30" />
              {{ t('damage-calculation.compare.caption') }}
            </div>
          </div>
          <DamageCalculationCompare />
        </AppLayoutBottomContent>
        <AppLayoutBottomContent v-else-if="calcModeDetailVisible" class="px-4 py-3">
          <div>
            <div class="gap-icon text-fuchsia-60 inline-flex items-center text-sm">
              <cy-icon icon="lucide:star" small class="text-primary-30" />
              {{ t('damage-calculation.calc-mode.title') }}
            </div>
          </div>
          <div>
            <div class="gap-icon text-primary-50 ml-2 inline-flex items-center text-sm">
              <cy-icon icon="lucide:info" small class="text-primary-30" />
              {{ t('damage-calculation.calc-mode.caption') }}
            </div>
          </div>
          <template v-for="modeItem in calcModeList" :key="modeItem.id">
            <div
              class="flex min-w-max cursor-pointer items-center pr-3"
              @click="selectCalcMode(modeItem.id)"
            >
              <cy-button-check :selected="modeItem === calcMode">
                {{ t(calcModeKeys[modeItem.id]) }}
              </cy-button-check>
            </div>
            <div>
              <div class="gap-icon text-primary-30 ml-6 inline-flex items-start text-sm">
                <cy-icon icon="lucide:info" small class="icon-first-line text-primary-30" />
                {{ t(calcCaptionKeys[modeItem.id]) }}
              </div>
            </div>
          </template>
        </AppLayoutBottomContent>
      </template>
    </AppLayoutBottom>
  </AppLayoutMain>
  <AppLayoutMain v-else>
    <cy-default-tips icon="lucide:ghost">
      <cy-button-action @click="store.selectCalculation(0)">
        {{ t('global.recovery') }}
      </cy-button-action>
    </cy-default-tips>
  </AppLayoutMain>
</template>

<script lang="ts" setup>
import { computed, provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useDamageCalculationStore } from '@/stores/views/damage-calculation'

import Grimoire from '@/shared/Grimoire'
import { useAutoSave } from '@/shared/composables/AutoSave'
import { useExportBuild } from '@/shared/composables/ExportBuild'
import { useToggle, useToggleGroup } from '@/shared/composables/State'

import { damageItemTitleKeys, parseCalculationSaveData } from '@/lib/Damage/DamageCalculation'

import AppLayoutBottomContent from '@/components/app-layout/app-layout-bottom-content.vue'
import AppLayoutBottom from '@/components/app-layout/app-layout-bottom.vue'
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import DamageCalculationCompare from './damage-calculation-compare.vue'
import DamageCalculationItem from './damage-calculation-item.vue'
import DamageCalculationResultItem from './damage-calculation-result-item.vue'

import { DamageCalculationRootInjectionKey } from './injection-keys'
import {
  type ResultModeItem,
  type CalcModeItem,
  setupCalcMode,
  setupCalculationCalcOptions,
  setupCalculationStore,
  setupResultMode,
} from './setup'

const calcCaptionKeys = {
  common: 'damage-calculation.calc-mode.modes-caption.common',
  critical: 'damage-calculation.calc-mode.modes-caption.critical',
} as const satisfies {
  [K in CalcModeItem['id']]: `damage-calculation.calc-mode.modes-caption.${K}`
}

const calcModeKeys = {
  common: 'damage-calculation.calc-mode.modes.common',
  critical: 'damage-calculation.calc-mode.modes.critical',
} as const satisfies { [K in CalcModeItem['id']]: `damage-calculation.calc-mode.modes.${K}` }

const resultCaptionKeys = {
  'expected': 'damage-calculation.result.modes-caption.expected',
  'stability': 'damage-calculation.result.modes-caption.stability',
  'stability-with-graze': 'damage-calculation.result.modes-caption.stability-with-graze',
} as const satisfies { [K in ResultModeItem['id']]: `damage-calculation.result.modes-caption.${K}` }

defineOptions({
  name: 'DamageCalculation',
})

const store = useDamageCalculationStore()

useAutoSave({
  save: () => store.save(),
  loadFirst: () => store.load(),
})

const { calcModeList, calcMode, selectCalcMode } = setupCalcMode()

const {
  // calculations,
  currentCalculation,
  calculationItems,

  removeCurrentCalculation,
  copyCurrentCalculation,
} = setupCalculationStore()

const { resultMode, resultModeList, selectResultMode } = setupResultMode(currentCalculation)

const { calculationContainerOptions } = setupCalculationCalcOptions(currentCalculation)

const { exportBuild, importBuild } = useExportBuild({
  save: handleSave => {
    const fileName = currentCalculation.value.name + '.txt'
    const data = JSON.stringify(currentCalculation.value.save())
    handleSave(fileName, data)
  },
  loaded: res => {
    const saveData = parseCalculationSaveData(JSON.parse(res))
    if (!saveData) {
      throw new Error('Invalid damage calculation import data')
    }
    const calculationBase = Grimoire.DamageCalculation.calculationBase
    const calculation = calculationBase.createCalculation()
    calculation.load(saveData)
    store.appendCalculation(calculation)
  },
})

const compareVisible = ref(false)
const toggleCompareVisible = useToggle(compareVisible)
const resultDetailVisible = ref(false)
const toggleResultDetailVisible = useToggle(resultDetailVisible)
const calcModeDetailVisible = ref(false)
const toggleCalcModeDetailVisible = useToggle(calcModeDetailVisible)
const mainMenuVisible = ref(false)
const toggleMainMenuVisible = useToggle(mainMenuVisible)

const toggleMainContents = useToggleGroup([
  toggleCompareVisible,
  toggleResultDetailVisible,
  toggleCalcModeDetailVisible,
  toggleMainMenuVisible,
])

const { t } = useI18n()

provide(DamageCalculationRootInjectionKey, {
  currentExpectedResult: computed(() => {
    const resultItem = resultModeList.value.find(item => item.id === 'expected')!.value
    return resultItem as number
  }),
  currentCalcMode: calcMode,
})
</script>

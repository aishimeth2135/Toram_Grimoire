<script lang="ts" setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useDamageCalculationStore } from '@/stores/views/damage-calculation'

import Grimoire from '@/shared/Grimoire'
import { useAutoSave } from '@/shared/composables/AutoSave'
import { useViewport } from '@/shared/composables/Device'
import { useResizeObserver } from '@/shared/composables/ElementObserver'
import { useExportBuild } from '@/shared/composables/ExportBuild'

import {
  type CalculationContainerIds,
  damageItemTitleKeys,
  parseCalculationSaveData,
} from '@/lib/Damage/DamageCalculation'

import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'
import SimulatorSelect from '@/views/CharacterSimulator/common/simulator-select.vue'
import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'

import DamageCalculationCompare from './damage-calculation-compare.vue'
import DamageCalculationFormula from './damage-calculation-formula.vue'
import DamageCalculationItem from './damage-calculation-item.vue'
import DamageCalculationResultItem from './damage-calculation-result-item.vue'

import {
  type ResultModeItem,
  type CalcModeItem,
  type FormulaTerm,
  setupCalcMode,
  setupCalculationCalcOptions,
  setupCalculationStore,
  setupFormula,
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
  calculations,
  currentCalculation,
  calculationItems,

  removeCurrentCalculation,
  copyCurrentCalculation,
} = setupCalculationStore()

const { expectedResult, resultMode, resultModeList, selectResultMode } =
  setupResultMode(currentCalculation)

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

const currentIndex = computed(() => calculations.value.indexOf(currentCalculation.value))

const manageVisible = ref(false)

const formulaHelpVisible = ref(false)

const resultVisible = ref(false)

const { terms, outside } = setupFormula(currentCalculation, calcMode)
const editors = computed<FormulaTerm[]>(() => [...terms.value, ...outside.value])
const selectedId = ref<CalculationContainerIds | null>(null)
const selectedTerm = computed<FormulaTerm | undefined>(() =>
  editors.value.find(term => term.id === selectedId.value)
)

const formula = useTemplateRef('formula')
const editorList = useTemplateRef('editorList')
const resultPanel = useTemplateRef('resultPanel')
const { viewport } = useViewport()
const formulaHeight = ref(0)
const resultHeight = ref(0)

useResizeObserver(formula, () => {
  formulaHeight.value = formula.value?.offsetHeight ?? 0
})

useResizeObserver(resultPanel, () => {
  resultHeight.value = resultPanel.value?.offsetHeight ?? 0
})

const pinFormula = computed(
  () =>
    viewport.width >= 880 && formulaHeight.value > 0 && formulaHeight.value <= viewport.height * 0.4
)

watch(calcMode, () => {
  if (!selectedTerm.value) {
    selectedId.value = null
  }
})

const selectTerm = async (id: CalculationContainerIds) => {
  selectedId.value = id
  resultVisible.value = false
  await nextTick()
  editorList.value?.querySelector(`[data-editor="${id}"]`)?.scrollIntoView({ block: 'start' })
}

const focusEditor = (event: FocusEvent, id: CalculationContainerIds) => {
  selectedId.value = id
  const target = event.target
  if (target instanceof HTMLElement && target.matches(':focus-visible')) {
    target.scrollIntoView({ block: 'nearest' })
  }
}

const returnToFormula = () => {
  const target = formula.value?.querySelector(`[data-term="${selectedId.value}"]`)
  if (target) {
    target.scrollIntoView({ block: 'center' })
  } else {
    formula.value?.scrollIntoView({ block: 'start' })
  }
}

const { t } = useI18n()
</script>

<template>
  <AppLayoutMain class="paper-theme damage-page">
    <div
      v-if="currentCalculation"
      class="@container mx-auto w-full max-w-6xl grow space-y-3 px-2 pt-3 sm:px-4"
      :style="{
        '--formula-offset': pinFormula ? formulaHeight + 20 + 'px' : '0px',
        '--result-height': resultHeight + 'px',
      }"
    >
      <section
        class="sim-paper grid grid-cols-1 gap-x-4 gap-y-2 p-3 @min-[840px]:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div class="flex min-w-0 items-center gap-1">
          <SimulatorSelect
            class="flex-1"
            icon="lucide:layers"
            by="index"
            :items="calculationItems"
            :model-value="calculationItems[currentIndex] ?? null"
            menu-class="min-w-[min(24rem,100vw-24px)]"
            @update:model-value="$event && store.selectCalculation($event.index)"
          />
          <button
            class="sim-action min-w-11"
            :title="t('damage-calculation.new-build')"
            @click="store.createCalculation()"
          >
            <cy-icon icon="lucide:plus" />
            <span class="hidden @min-[500px]:inline">{{ t('damage-calculation.new-build') }}</span>
          </button>
          <button
            class="sim-action min-w-11"
            :class="{ active: manageVisible }"
            :title="t('damage-calculation.manage-build')"
            @click="manageVisible = !manageVisible"
          >
            <cy-icon icon="lucide:ellipsis" />
          </button>
        </div>
        <div
          v-if="manageVisible"
          class="col-span-full space-y-2 border-y border-(--sim-line) py-3 @min-[840px]:row-start-2"
        >
          <label class="sim-search focus-within:border-primary-50!">
            <cy-icon icon="lucide:pencil" />
            <input
              v-model="currentCalculation.name"
              class="bg-transparent! text-(--sim-ink)"
              :placeholder="t('damage-calculation.build-name')"
              @keydown.enter="manageVisible = false"
            />
          </label>
          <div class="flex flex-wrap items-center">
            <button class="sim-action" @click="copyCurrentCalculation">
              <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
            </button>
            <button class="sim-action" @click="exportBuild">
              <cy-icon icon="lucide:upload" />{{ t('global.export') }}
            </button>
            <button class="sim-action" @click="importBuild">
              <cy-icon icon="lucide:download" />{{ t('global.import') }}
            </button>
            <button class="sim-action ml-auto text-(--sim-loss)!" @click="removeCurrentCalculation">
              <cy-icon icon="lucide:trash-2" />{{ t('global.delete') }}
            </button>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div
            v-for="{ container, containerItems } in calculationContainerOptions"
            :key="container.base.id"
            class="flex flex-wrap"
          >
            <SimulatorRadio
              v-for="item in containerItems"
              :key="item.base.id"
              :selected="container.currentItem === item"
              @click="container.selectItem(item.base.id)"
            >
              {{ t(damageItemTitleKeys[item.base.id]) }}
            </SimulatorRadio>
          </div>
          <div class="flex min-w-0 grow items-center gap-1 @min-[600px]:grow-0">
            <div class="sim-tabs grid grow grid-cols-2">
              <button
                v-for="mode in calcModeList"
                :key="mode.id"
                class="sim-action"
                :class="{ active: mode === calcMode }"
                @click="selectCalcMode(mode.id)"
              >
                {{ t(calcModeKeys[mode.id]) }}
              </button>
            </div>
            <button
              class="sim-action min-w-11"
              :class="{ active: formulaHelpVisible }"
              :title="t('damage-calculation.calc-mode.title')"
              @click="formulaHelpVisible = !formulaHelpVisible"
            >
              <cy-icon icon="lucide:info" />
            </button>
          </div>
        </div>
        <div
          v-if="formulaHelpVisible"
          class="col-span-full space-y-1 px-2 text-sm text-(--sim-muted)"
        >
          <p>{{ t('damage-calculation.calc-mode.caption') }}</p>
          <p>{{ t(calcCaptionKeys[calcMode.id]) }}</p>
        </div>
      </section>
      <div ref="formula" class="scroll-mt-14" :class="{ 'sticky top-2 z-10': pinFormula }">
        <DamageCalculationFormula
          :title="t(calcModeKeys[calcMode.id])"
          :terms="terms"
          :outside="outside"
          :selected="selectedId"
          @select="selectTerm"
        />
      </div>
      <div
        class="contents @min-[900px]:grid @min-[900px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] @min-[900px]:items-start @min-[900px]:gap-4"
      >
        <section
          ref="editorList"
          class="sim-paper min-w-0 px-2 pb-3 sm:px-3 @max-[900px]:mb-3 @max-[900px]:[--editor-bottom:var(--result-height)]"
          :class="
            pinFormula
              ? '[--editor-offset:calc(var(--formula-offset)+8px)]'
              : '[--editor-offset:calc(7rem+env(safe-area-inset-top))]'
          "
        >
          <div
            class="damage-editor-header mb-1 flex min-h-14 items-center gap-2 rounded-t-xl border-b border-(--sim-line) bg-(--sim-paper) px-1"
            :class="{ 'sticky top-0 z-1': !pinFormula }"
          >
            <h2 v-if="pinFormula || !selectedTerm" class="sim-title">
              {{ t('damage-calculation.parameters') }}<span class="sim-rule" />
            </h2>
            <div v-else class="text-primary-80 flex min-w-0 grow flex-wrap items-center gap-x-2">
              <span>{{ selectedTerm.title }}</span>
              <span class="tabular-nums">{{ selectedTerm.value }}</span>
            </div>
            <button v-if="!pinFormula" class="sim-action shrink-0 text-sm" @click="returnToFormula">
              <cy-icon icon="lucide:arrow-up" />{{ t('damage-calculation.back-to-formula') }}
            </button>
          </div>
          <template v-for="(term, index) in editors" :key="term.id">
            <h2 v-if="index === terms.length" class="sim-title my-3 px-1">
              {{ t('damage-calculation.outside-formula') }}<span class="sim-rule" />
            </h2>
            <div v-else-if="index" class="mx-2 my-1 h-px bg-(--sim-line)" />
            <DamageCalculationItem
              :term="term"
              :selected="term.id === selectedId"
              @focusin="focusEditor($event, term.id)"
              @click="selectedId = term.id"
              @input="selectedId = term.id"
            />
          </template>
        </section>
        <aside
          ref="resultPanel"
          class="sticky bottom-0 z-10 mt-auto min-w-0 @min-[900px]:top-[calc(var(--formula-offset)+4px)] @min-[900px]:bottom-auto @min-[900px]:mt-0"
        >
          <div
            class="sim-paper overflow-hidden @max-[900px]:rounded-b-none! @max-[900px]:pb-[calc(var(--damage-bottom-gap,8px)+env(safe-area-inset-bottom))]"
          >
            <button
              class="sim-action w-full px-3! py-1 @min-[900px]:hidden!"
              @click="resultVisible = !resultVisible"
            >
              <cy-icon :icon="resultMode.icon" class="hidden! shrink-0 @min-[400px]:inline-flex!" />
              <DamageCalculationResultItem :result-item="resultMode" />
              <cy-icon
                class="shrink-0"
                :icon="resultVisible ? 'lucide:chevron-down' : 'lucide:chevron-up'"
              />
            </button>
            <div
              class="max-h-[55dvh] overflow-y-auto overscroll-contain px-3 pb-3 @min-[900px]:block @min-[900px]:max-h-[calc(100dvh-var(--formula-offset)-1.5rem)] @min-[900px]:p-4"
              :class="{ hidden: !resultVisible }"
            >
              <h2 class="sim-title mb-2">
                {{ t('damage-calculation.result.title') }}<span class="sim-rule" />
              </h2>
              <SimulatorRadio
                v-for="mode in resultModeList"
                :key="mode.id"
                class="w-full"
                :class="{ 'bg-primary-5': mode === resultMode }"
                :selected="mode === resultMode"
                @click="selectResultMode(mode.id)"
              >
                <DamageCalculationResultItem :result-item="mode" />
              </SimulatorRadio>
              <p class="mt-2 px-2 text-sm text-(--sim-muted)">
                {{ t(resultCaptionKeys[resultMode.id]) }}
              </p>
              <DamageCalculationCompare
                :expected-result="expectedResult"
                :current-name="calculationItems[currentIndex].name"
                @copy="copyCurrentCalculation"
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
    <div v-else class="p-4 text-center">
      <p class="mb-3">{{ t('common.auto-save.load-unknown-error-tips') }}</p>
      <button class="sim-action sim-primary" @click="store.selectCalculation(0)">
        {{ t('global.recovery') }}
      </button>
    </div>
  </AppLayoutMain>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.damage-page {
  background:
    linear-gradient(165deg, var(--app-blue-10), transparent 22rem),
    linear-gradient(205deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
}

.damage-page .app-layout-main--container {
  padding-bottom: 0;
}

body:has(#__vue-devtools-container__) .damage-page {
  --damage-bottom-gap: 44px;
}

.damage-page .sim-action > svg {
  color: inherit;
}

.damage-page [data-editor] :is(input, button) {
  scroll-margin-block: var(--editor-offset)
    calc(var(--editor-bottom, var(--damage-bottom-gap, 0px)) + 8px);
}

@media (width < 880px) {
  .app-mobile-menu-space.bar-visible ~ .damage-page .damage-editor-header {
    top: calc(3rem + 1px + env(safe-area-inset-top));
  }
}

@media (width >= 880px) {
  #app-root .app-left-menu--wrapper.wrapper-pinned ~ .damage-page .app-layout-main--container {
    padding-left: max(
      var(--app-side-menu-minimize-width),
      var(--app-side-menu-width) - max(0px, (100% - var(--app-screen-max-width)) / 2)
    );
  }
}
</style>

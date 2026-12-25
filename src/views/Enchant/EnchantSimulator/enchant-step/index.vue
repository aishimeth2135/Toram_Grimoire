<!-- this component is splitted to handle EnchantStep -->
<template>
  <section class="paper-surface px-3 py-2 sm:px-4" :class="{ 'border-rule!': step.isLastStep }">
    <header class="flex flex-wrap items-center gap-1">
      <h3 class="paper-title" :class="{ 'text-loss!': !step.hidden && step.afterLastStep }">
        {{ t('enchant-simulator.enchant-step') }} {{ step.index + 1 }}
        <span v-if="step.hidden" class="text-sm">{{ t('enchant-simulator.step.disabled') }}</span>
        <span v-else-if="step.isLastStep" class="text-primary-ink text-sm">{{
          t('enchant-simulator.last-step')
        }}</span>
        <span v-else-if="step.afterLastStep" class="text-sm">{{
          t('enchant-simulator.invalid-step')
        }}</span>
        <span class="paper-rule" />
      </h3>
      <button
        class="paper-action w-11"
        :title="
          step.hidden ? t('enchant-simulator.step.enable') : t('enchant-simulator.step.disable')
        "
        @click="toggleHidden"
      >
        <cy-icon :icon="step.hidden ? 'lucide:eye-off' : 'lucide:eye'" />
      </button>
      <cy-popover class="flex">
        <template #default="{ shown }">
          <button class="paper-action w-11" :class="{ active: shown }" :title="t('global.menu')">
            <cy-icon icon="lucide:ellipsis" />
          </button>
        </template>
        <template #popper="{ hide }">
          <div
            class="paper-theme bg-paper flex flex-col p-1 [&>button]:justify-start"
            @click="hide"
          >
            <button class="paper-action" @click="insertStepBefore">
              <cy-icon icon="lucide:rows-2-plus-top" />{{
                t('enchant-simulator.step.insert-step-before')
              }}
            </button>
            <button v-if="step.index > 0" class="paper-action" @click="swapStep(-1)">
              <cy-icon icon="lucide:arrow-up" />{{ t('enchant-simulator.step.step-move-up') }}
            </button>
            <button
              v-if="!step.isLastStep && step.index < step.belongEquipment.allSteps.length - 1"
              class="paper-action"
              @click="swapStep(1)"
            >
              <cy-icon icon="lucide:arrow-down" />{{ t('enchant-simulator.step.step-move-down') }}
            </button>
            <button class="paper-action text-loss!" @click="step.remove()">
              <cy-icon icon="lucide:trash-2" />{{ t('enchant-simulator.step.delete') }}
            </button>
          </div>
        </template>
      </cy-popover>
    </header>
    <div class="divide-line divide-y">
      <EnchantStepStatView v-for="stat in step.stats" :key="stat.statId" :stat="stat" />
      <p v-if="!step.stats.length" class="text-muted py-2 text-sm">
        {{ t('enchant-simulator.tips.step-empty') }}
      </p>
    </div>
    <div class="border-line flex flex-wrap items-center gap-1 border-t pt-1">
      <button
        class="paper-action"
        :title="t('enchant-simulator.step.select-one-stat-item')"
        @click="openSelectItem('step', step, true)"
      >
        <cy-icon icon="lucide:circle-plus" />{{ t('enchant-simulator.step.select-one') }}
      </button>
      <button
        class="paper-action"
        :title="t('enchant-simulator.step.select-multiple-stat-items')"
        @click="openSelectItem('step', step)"
      >
        <cy-icon icon="lucide:list-plus" />{{ t('enchant-simulator.step.select-multiple') }}
      </button>
      <button
        v-if="step.belongEquipment.stats(step.index - 1).length >= 6"
        class="paper-action"
        :title="t('enchant-simulator.step.auto-fill-positive-stat')"
        @click="step.autoFill()"
      >
        <cy-icon icon="lucide:wand-sparkles" />{{ t('enchant-simulator.step.auto-fill') }}
      </button>
      <PaperChoice :selected="isTypeEach" @click="toggleStepType">{{
        t('enchant-simulator.step.step-type-each')
      }}</PaperChoice>
      <div class="text-muted ml-auto flex items-center gap-2 py-2 text-sm">
        {{ t('enchant-simulator.remaining-potential') }}
        <span
          class="text-base whitespace-nowrap tabular-nums"
          :class="step.remainingPotential < 0 ? 'text-loss' : 'text-ink'"
          >{{ step.remainingPotential }} pt</span
        >
      </div>
    </div>
    <div v-if="isTypeEach" class="border-line border-t">
      <PaperNumberField
        :value="step.step"
        :title="t('enchant-simulator.step.step-type-each-title')"
        @update:value="setStepSize"
      />
      <p v-if="step.stats.length > 1" class="text-loss py-2 text-sm">
        {{ t('enchant-simulator.step.each-hint') }}
      </p>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, inject, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { EnchantStep, EnchantStepTypes } from '@/lib/Enchant/Enchant'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperNumberField from '@/components/ui/form/paper-number-field.vue'

import EnchantStepStatView from './enchant-step-stat.vue'

import { EnchantSimulatorInjectionKey } from '../injection-keys'

defineOptions({
  name: 'EnchantStep',
})

interface Props {
  step: EnchantStep
}

const props = defineProps<Props>()

const { step } = toRefs(props)
const { t } = useI18n()

const { openSelectItem } = inject(EnchantSimulatorInjectionKey)!

const isTypeEach = computed(() => step.value.type === EnchantStepTypes.Each)

const toggleHidden = () => {
  step.value.hidden = !step.value.hidden
}

const setStepSize = (value: number) => {
  step.value.step = value
}

const toggleStepType = () => {
  step.value.type =
    step.value.type === EnchantStepTypes.Normal ? EnchantStepTypes.Each : EnchantStepTypes.Normal
}
const swapStep = (offset: number) => {
  const index = step.value.index
  step.value.belongEquipment.swapStep(index, index + offset)
}
const insertStepBefore = () => {
  step.value.belongEquipment.insertStepBefore(step.value)
}
</script>

<template>
  <div>
    <div class="step-wrapper-content">
      <slot />
      <cy-transition>
        <div v-if="currentStep > stepId" class="step-wrapper-disabled-mask" @click="maskClick" />
      </cy-transition>
    </div>
    <div v-if="currentStep > stepId" class="mb-4 flex justify-center">
      <cy-button-action icon="lucide:leaf" color="orange" @click="backToStep(stepId)">
        {{ t('enchant-doll.back-to-step') }}
      </cy-button-action>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { inject } from 'vue'
import { useI18n } from 'vue-i18n'

import { useNotify } from '@/shared/composables/Notify'

import { EnchantDollInjectionKey } from './injection-keys'
import { StepIds } from './setup'

interface Props {
  stepId: StepIds
}

defineProps<Props>()

const { currentStep, backToStep } = inject(EnchantDollInjectionKey)!

const { t } = useI18n()
const notify = useNotify()

const maskClick = () => {
  notify(t('enchant-doll.tips.cannot-directly-modify-previous-step'))
}
</script>

<style scoped>
.step-wrapper-content {
  position: relative;
  padding: 2rem 1rem;
  min-height: 70vh;

  & + .content {
    border-top: 1px solid var(--app-fuchsia-60);
  }
}

.step-wrapper-disabled-mask {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  cursor: not-allowed;
  background-color: --alpha(var(--app-white) / 60%);
  width: 100%;
  height: 100%;
}
</style>

<script lang="ts" setup>
import { type VNodeChild, inject } from 'vue'
import { useI18n } from 'vue-i18n'

import EnchantDollAvatar from './enchant-doll-avatar.vue'

import { EnchantDollInjectionKey } from './injection-keys'
import { StepIds } from './setup'

interface Props {
  stepId: StepIds
  question: string
  caption?: string
  reply?: string
  sendLabel?: string
}
interface Slots {
  default(): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()

const { currentStep, backToStep, nextStep, nextStepDisabled } = inject(EnchantDollInjectionKey)!
const { t } = useI18n()
</script>

<template>
  <section class="scroll-mt-16 space-y-3">
    <div class="flex items-start gap-2 sm:gap-3">
      <EnchantDollAvatar :large="stepId === StepIds.Equipment && currentStep === stepId" />
      <div class="min-w-0">
        <div
          v-if="stepId === StepIds.Equipment"
          class="text-primary-mark mb-1.5 flex items-center gap-1 text-sm"
        >
          {{ t('app.page-title.enchant-doll') }}
          <cy-icon small icon="lucide:sparkles" class="text-gold" />
        </div>
        <div class="paper-surface w-fit rounded-tl-sm! px-4 py-3 leading-relaxed">
          <p
            v-if="stepId === StepIds.Equipment && currentStep === stepId"
            class="text-muted mb-1.5 text-balance"
          >
            {{ t('enchant-doll.top-caption.0') }}
          </p>
          <p class="text-balance" :class="{ 'text-primary-ink text-lg': currentStep === stepId }">
            {{ question }}
          </p>
          <p
            v-if="caption && currentStep === stepId"
            class="text-muted mt-1 text-sm leading-relaxed text-balance"
          >
            {{ caption }}
          </p>
        </div>
      </div>
    </div>
    <div v-if="currentStep > stepId" class="flex items-center justify-end gap-2 pl-5">
      <button
        type="button"
        class="group bg-primary-surface text-primary-strong hover:bg-primary-surface-hover flex min-h-11 min-w-0 cursor-pointer items-center gap-3 rounded-2xl rounded-tr-sm px-4 py-2.5 text-left transition-colors"
        :title="t('enchant-doll.back-to-step')"
        @click="backToStep(stepId)"
      >
        <span class="leading-relaxed">{{ reply }}</span>
        <cy-icon
          icon="lucide:pencil"
          small
          class="text-primary-highlight group-hover:text-primary-ink"
        />
      </button>
    </div>
    <div
      v-else-if="sendLabel"
      class="paper-surface border-rule! ml-auto w-full max-w-lg rounded-tr-sm! p-3 sm:p-4"
    >
      <slot />
      <div class="border-line mt-3 flex justify-end border-t pt-3">
        <button
          type="button"
          class="paper-action paper-action-primary"
          :disabled="nextStepDisabled"
          @click="nextStep"
        >
          {{ sendLabel }}
          <cy-icon icon="lucide:send-horizontal" class="text-on-primary" />
        </button>
      </div>
    </div>
    <slot v-else />
  </section>
</template>

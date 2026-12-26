<script lang="ts" setup>
import { computed, ref, shallowRef, triggerRef } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  ChromaticTransContainer,
  type ChromaticTransGem,
  type ChromaticTransStep,
} from '@/lib/ChromaticTrans'

import ChromaticTransColorTable from './chromatic-trans-color-table.vue'
import ChromaticTransStepMain from './chromatic-trans-step-main.vue'
import ChromaticTransSwatch from './chromatic-trans-swatch.vue'
import { gemKeys } from './setup'

const { t } = useI18n()

const container = shallowRef<ChromaticTransContainer>(ChromaticTransContainer.create())

const previous = shallowRef<{ container: ChromaticTransContainer; index: number } | null>(null)

const activeIndex = ref(0)

const selections = computed<(ChromaticTransGem | null)[]>(() =>
  Array.from({ length: 5 }, (_value, index) => container.value.steps[index]?.gem ?? null)
)

const candidate = ref<ChromaticTransGem | null>(null)

const showPreview = ref(false)

const step = computed<ChromaticTransStep>(() => container.value.steps[activeIndex.value])

const preview = computed<ChromaticTransStep>(() =>
  candidate.value ? container.value.previewGem(activeIndex.value, candidate.value) : step.value
)

function changeStep(index: number) {
  candidate.value = null
  activeIndex.value = index
}

function selectGem(gem: ChromaticTransGem | null) {
  candidate.value = null
  previous.value = null
  container.value.selectGem(activeIndex.value, gem)
  triggerRef(container)
}

function resetSteps() {
  previous.value = { container: container.value, index: activeIndex.value }
  changeStep(0)
  container.value = ChromaticTransContainer.create()
}

function undoReset() {
  if (previous.value) {
    container.value = previous.value.container
    changeStep(previous.value.index)
    previous.value = null
  }
}
</script>

<template>
  <div class="@container/page mx-auto flex w-full max-w-6xl grow flex-col px-2 py-3 sm:px-4">
    <section class="paper-surface mb-3 px-2 pb-2 sm:px-4 sm:pb-3">
      <div class="flex items-center gap-2">
        <h2 class="paper-title">
          {{ t('chromatic-trans-simulator.steps') }}<span class="paper-rule" />
        </h2>
        <button v-if="previous" type="button" class="paper-action text-sm" @click="undoReset">
          <cy-icon icon="lucide:undo-2" small />
          {{ t('global.recovery') }}
        </button>
        <button
          v-else
          type="button"
          class="paper-action text-sm"
          :disabled="!step.baseGem"
          @click="resetSteps"
        >
          <cy-icon icon="lucide:rotate-ccw" small />
          {{ t('chromatic-trans-simulator.reset-steps') }}
        </button>
      </div>
      <nav class="grid grid-cols-3 gap-1 @min-[29rem]/page:grid-cols-5">
        <button
          v-for="(gem, index) in selections"
          :key="index"
          type="button"
          class="enabled:hover:bg-primary-tint flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-b-2 px-0.5 py-1 text-sm disabled:cursor-default disabled:opacity-50 @min-[42.5rem]/page:flex-row @min-[42.5rem]/page:gap-2 @min-[42.5rem]/page:text-base"
          :class="
            activeIndex === index
              ? 'border-primary-mark bg-primary-selected text-primary-ink'
              : 'text-muted border-transparent'
          "
          :disabled="!container.steps[index]"
          @click="changeStep(index)"
        >
          <span
            class="grid size-6 shrink-0 place-items-center rounded-full text-sm tabular-nums"
            :class="activeIndex === index ? 'bg-primary-solid text-on-primary' : 'bg-tabs'"
            >{{ index + 1 }}</span
          >
          <span v-if="gem" class="text-ink text-balance">
            {{ t(gemKeys[gem]) }}
          </span>
          <span v-else>{{
            index === 0
              ? t('chromatic-trans-simulator.required')
              : t('chromatic-trans-simulator.optional')
          }}</span>
        </button>
      </nav>
    </section>
    <div
      class="flex grow flex-col gap-3 @min-[51.25rem]/page:grid @min-[51.25rem]/page:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] @min-[51.25rem]/page:items-start @min-[51.25rem]/page:gap-4"
    >
      <section class="paper-surface min-w-0 px-2 pb-3 sm:px-4 sm:pb-4">
        <div
          class="border-line bg-paper sticky top-0 z-1 mb-3 flex min-h-14 flex-wrap items-center gap-1 rounded-t-xl border-b"
        >
          <h2 class="text-primary-ink mr-auto flex items-center gap-2">
            <cy-icon icon="lucide:gem" />
            {{ t('chromatic-trans-simulator.step', { step: activeIndex + 1 }) }}
          </h2>
          <button
            v-if="activeIndex && step.gem"
            type="button"
            class="paper-action text-sm"
            @click="selectGem(null)"
          >
            <cy-icon icon="lucide:x" small />
            {{ t('chromatic-trans-simulator.clear-step') }}
          </button>
          <button
            v-if="container.steps[activeIndex + 1]"
            type="button"
            class="paper-action text-sm"
            @click="changeStep(activeIndex + 1)"
          >
            {{ t('global.next-step') }}
            <cy-icon icon="lucide:arrow-right" small />
          </button>
        </div>
        <ChromaticTransStepMain
          :key="activeIndex"
          :container="container"
          :step="step"
          @select="selectGem"
          @preview="candidate = $event"
        />
      </section>
      <aside
        class="bg-haze sticky bottom-0 z-10 mt-auto flex max-h-[62dvh] min-w-0 flex-col gap-1 rounded-t-2xl pb-[max(0.5rem,env(safe-area-inset-bottom))] @min-[51.25rem]/page:top-3 @min-[51.25rem]/page:bottom-auto @min-[51.25rem]/page:mt-0 @min-[51.25rem]/page:max-h-[calc(100dvh-1rem)] @min-[51.25rem]/page:gap-3"
      >
        <section class="paper-surface px-3 pb-3 @min-[51.25rem]/page:p-4" aria-live="polite">
          <div class="flex items-center gap-2">
            <h2 class="paper-title">
              {{ t('chromatic-trans-simulator.result-title') }}
              <span v-if="container.pool.length" class="text-primary-ink tabular-nums">{{
                t('chromatic-trans-simulator.count', { count: container.pool.length })
              }}</span>
              <span class="paper-rule" />
            </h2>
            <button
              type="button"
              class="paper-action text-sm @min-[51.25rem]/page:hidden!"
              @click="showPreview = !showPreview"
            >
              {{ t('chromatic-trans-simulator.preview') }}
              <cy-icon :icon="showPreview ? 'lucide:chevron-down' : 'lucide:chevron-up'" small />
            </button>
          </div>
          <div v-if="container.pool.length" class="flex flex-wrap gap-1 @min-[51.25rem]/page:mt-3">
            <ChromaticTransSwatch
              v-for="color in container.pool"
              :key="color"
              :color="color"
              class="h-6 w-7 @min-[22.5rem]/page:h-7 @min-[22.5rem]/page:w-8 @min-[51.25rem]/page:h-8 @min-[51.25rem]/page:w-9"
            />
          </div>
          <p
            class="text-muted mt-2 text-sm @min-[51.25rem]/page:block"
            :class="{ hidden: container.pool.length }"
          >
            {{
              container.pool.length
                ? t('chromatic-trans-simulator.random')
                : t('chromatic-trans-simulator.empty')
            }}
          </p>
        </section>
        <section
          class="paper-surface overflow-y-auto p-3 @min-[51.25rem]/page:order-first @min-[51.25rem]/page:block @min-[51.25rem]/page:p-4"
          :class="{ hidden: !showPreview }"
        >
          <h2 class="paper-title mb-3 flex-wrap">
            {{ t('chromatic-trans-simulator.preview-step', { step: activeIndex + 1 }) }}
            <span class="paper-rule" />
            <span v-if="preview.gem" class="text-primary-ink flex items-center gap-2">
              <cy-icon v-if="preview.gem === step.gem" icon="lucide:check" small />
              {{ t(gemKeys[preview.gem]) }}
              <span v-if="preview.gem !== step.gem" class="text-muted text-sm">{{
                t('chromatic-trans-simulator.pending')
              }}</span>
            </span>
          </h2>
          <ChromaticTransColorTable :preview="preview" />
        </section>
      </aside>
    </div>
  </div>
</template>

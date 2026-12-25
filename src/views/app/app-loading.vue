<script lang="ts" setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useLoadingStore } from '@/stores/app/loading'

import AppInitializeLogo from './app-initialize-logo.vue'

const store = useLoadingStore()
const { t } = useI18n()
const visible = ref(false)

watch(
  () => store.active,
  (active, _previous, onCleanup) => {
    visible.value = false
    if (active) {
      const timer = window.setTimeout(() => (visible.value = true), 200)
      onCleanup(() => window.clearTimeout(timer))
    }
  },
  { immediate: true }
)
</script>

<template>
  <Teleport to="#app-loading">
    <div
      v-if="store.active"
      class="paper-theme pointer-events-auto fixed inset-0 z-130 h-dvh touch-none"
      @click.stop
    >
      <Transition
        enter-active-class="motion-safe:transition-opacity motion-safe:duration-150"
        enter-from-class="opacity-0"
      >
        <div v-if="visible" class="bg-scrim flex size-full items-center justify-center p-4">
          <div class="paper-surface flex w-full max-w-88 items-center gap-4 p-4 shadow-lg">
            <AppInitializeLogo class="size-12" />
            <div class="min-w-0">
              <p class="text-lg">{{ store.loadingText || t('app.loading-message.processing') }}</p>
              <div class="text-muted mt-1 flex items-center gap-2 text-sm">
                <cy-icon
                  icon="lucide:loader-circle"
                  class="text-primary-ink motion-safe:animate-spin"
                />
                {{ t('app.loading-message.please-wait') }}
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

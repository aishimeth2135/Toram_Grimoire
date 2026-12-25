<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useConfirmStore } from '@/stores/app/confirm'

const { t } = useI18n()
const store = useConfirmStore()
const { current: item } = storeToRefs(store)

let pressedBackdrop = false

const onEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    if (!event.repeat) {
      store.settle(false)
    }
  }
}

watch(
  item,
  (value, _previous, onCleanup) => {
    pressedBackdrop = false
    if (value) {
      window.addEventListener('keydown', onEscape, true)
      onCleanup(() => window.removeEventListener('keydown', onEscape, true))
    }
  },
  { immediate: true }
)
</script>

<template>
  <Transition
    enter-active-class="motion-safe:transition-opacity motion-safe:duration-150"
    leave-active-class="pointer-events-none! motion-safe:transition-opacity motion-safe:duration-150"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <div
      v-if="item"
      class="paper-theme bg-scrim pointer-events-auto fixed inset-0 z-120 flex h-dvh items-center justify-center overflow-hidden overscroll-contain pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]"
      @pointerdown="pressedBackdrop = $event.target === $event.currentTarget"
      @click.self="pressedBackdrop && store.settle(false)"
    >
      <div
        :key="item.id"
        class="paper-surface flex max-h-full w-full max-w-sm flex-col overflow-hidden shadow-lg"
      >
        <div class="min-h-0 overflow-y-auto overscroll-contain p-4">
          <h2 class="flex items-center gap-3 text-lg">
            <span
              class="bg-primary-tint flex size-10 shrink-0 items-center justify-center rounded-full"
              :class="item.variant === 'danger' ? 'text-loss' : 'text-primary-ink'"
            >
              <cy-icon
                :icon="
                  item.icon ??
                  (item.variant === 'danger'
                    ? 'lucide:triangle-alert'
                    : 'lucide:circle-question-mark')
                "
                width="1.375rem"
              />
            </span>
            {{ item.title ?? t('app.confirm.title') }}
          </h2>
          <p class="mt-3 text-pretty whitespace-pre-line">{{ item.message }}</p>
        </div>
        <div class="border-line flex shrink-0 flex-wrap justify-end gap-2 border-t p-3">
          <button type="button" class="paper-action min-w-20" @click="store.settle(false)">
            {{ t('global.cancel') }}
          </button>
          <button
            type="button"
            class="paper-action paper-action-primary min-w-24"
            @click="store.settle(true)"
          >
            {{ item.confirmText ?? t('global.confirm') }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

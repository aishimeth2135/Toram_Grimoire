<script lang="ts" setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useNotifyStore } from '@/stores/app/notify'

import type { NotifyVariant } from '@/shared/composables/Notify'

const store = useNotifyStore()
const { t } = useI18n()

const variants = {
  info: { icon: 'lucide:info', color: 'text-primary-ink' },
  success: { icon: 'lucide:circle-check', color: 'text-positive' },
  warning: { icon: 'lucide:triangle-alert', color: 'text-orange-ink' },
  error: { icon: 'lucide:circle-alert', color: 'text-loss' },
} satisfies Record<NotifyVariant, { icon: string; color: string }>

// App.vue unmounts this layer while a blocking overlay covers the actions.
const hasTimedMessages = computed(() => store.messages.some(msg => !msg.persistent))

watch(
  hasTimedMessages,
  (active, _previous, onCleanup) => {
    if (active) {
      const timer = window.setInterval(() => {
        if (!document.hidden) {
          store.tick(250)
        }
      }, 250)
      onCleanup(() => window.clearInterval(timer))
    }
  },
  { immediate: true }
)
</script>

<template>
  <Teleport to="#app-notify">
    <TransitionGroup
      tag="div"
      class="paper-theme wd:top-auto wd:right-2 wd:bottom-[calc(5rem+env(safe-area-inset-bottom))] wd:left-auto wd:w-full pointer-events-none fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-110 mx-auto flex max-h-[calc(100dvh-8rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-sm flex-col gap-2 px-3"
      enter-active-class="motion-safe:transition motion-safe:duration-150"
      leave-active-class="pointer-events-none! motion-safe:transition motion-safe:duration-150"
      enter-from-class="opacity-0 motion-safe:-translate-y-1"
      leave-to-class="opacity-0 motion-safe:-translate-y-1"
    >
      <div
        v-for="msg in store.messages"
        :key="msg.iid"
        class="paper-surface pointer-events-auto flex min-h-0 items-start gap-2 overflow-y-auto overscroll-contain py-2 pr-1 pl-3 shadow-lg"
      >
        <cy-icon
          :icon="msg.icon ?? variants[msg.variant].icon"
          :class="variants[msg.variant].color"
          class="mt-3 shrink-0"
          width="1.25rem"
        />
        <div class="flex min-w-0 grow flex-wrap items-center gap-x-2">
          <div class="flex min-h-11 min-w-0 grow items-center gap-2 py-2">
            <span class="min-w-0 whitespace-pre-line">{{ msg.message }}</span>
            <span
              v-if="msg.counter > 1"
              class="bg-primary-tint text-primary-ink shrink-0 rounded-full px-2 text-sm tabular-nums"
            >
              ×{{ msg.counter }}
            </span>
          </div>
          <button
            v-for="(action, index) in msg.actions"
            :key="index"
            type="button"
            class="paper-action bg-primary-tint ml-auto"
            @click="store.runAction(msg, action)"
          >
            <cy-icon v-if="msg.undo" class="max-[360px]:hidden!" icon="lucide:undo-2" />
            {{ action.label }}
          </button>
          <span v-if="msg.undoFailed" class="text-loss mt-1 w-full text-sm">
            {{ msg.failureMessage ?? t('app.notify.undo-failed') }}
          </span>
        </div>
        <button
          type="button"
          class="paper-action text-muted! w-11 shrink-0"
          :title="t('global.close')"
          @click="store.removeMessage(msg)"
        >
          <cy-icon icon="lucide:x" />
        </button>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

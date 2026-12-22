<script lang="ts" setup>
import { onMounted, onUnmounted, useTemplateRef, type VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSimulatorBack } from '../setup'

interface Props {
  title: string
}
interface Emits {
  (evt: 'close'): void
}
interface Slots {
  default(): VNodeChild
  actions?(): VNodeChild
}

defineProps<Props>()
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const { t } = useI18n()

const workspace = useTemplateRef('workspace')

const isTop = () => !!workspace.value && !workspace.value.nextElementSibling

const handleKey = (event: KeyboardEvent) => {
  if (
    event.key === 'Escape' &&
    !event.defaultPrevented &&
    isTop() &&
    !document.querySelector('#app-popovers [data-state="open"]')
  ) {
    emit('close')
  }
}

onMounted(() => document.addEventListener('keydown', handleKey))
onUnmounted(() => document.removeEventListener('keydown', handleKey))

useSimulatorBack(isTop, () => emit('close'))
</script>

<template>
  <Teleport to="#app-float-pages">
    <div
      ref="workspace"
      class="sim-theme fixed inset-0 z-50 flex flex-col bg-(--sim-haze) pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      <header class="shrink-0 border-b border-(--sim-line) bg-(--sim-paper)">
        <div class="mx-auto flex max-w-(--app-screen-max-width) items-center gap-2 px-3 py-1">
          <h2 class="sim-title min-w-0">{{ title }}<span class="sim-rule" /></h2>
          <slot name="actions" />
          <button
            class="sim-action w-11 shrink-0"
            :title="t('global.close')"
            @click="emit('close')"
          >
            <cy-icon icon="lucide:x" width="1.25rem" />
          </button>
        </div>
      </header>
      <div
        class="mx-auto min-h-0 w-full max-w-(--app-screen-max-width) grow overflow-y-auto overscroll-contain p-3 sm:p-4"
      >
        <slot />
      </div>
    </div>
  </Teleport>
</template>

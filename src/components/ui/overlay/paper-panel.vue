<script setup lang="ts">
import { type VNodeChild, useTemplateRef } from 'vue'

import { useOverlayDismiss } from './setup'

interface Props {
  title: string
  wide?: boolean
}
interface Emits {
  (evt: 'close'): void
}
interface Slots {
  default(): VNodeChild
  actions?(): VNodeChild
}

withDefaults(defineProps<Props>(), { wide: false })
const emit = defineEmits<Emits>()
const slots = defineSlots<Slots>()

// A tab can shrink the panel on mouse down, leaving the pointer over the backdrop.
let pressedBackdrop = false

const handlePointerDown = (event: PointerEvent) => {
  pressedBackdrop = event.target === event.currentTarget
}

const panel = useTemplateRef('panel')

useOverlayDismiss(panel, () => emit('close'))
</script>

<template>
  <Teleport to="#app-float-pages">
    <div
      ref="panel"
      class="paper-theme paper-overlay fixed inset-0 z-60 flex items-end justify-center bg-[#352b40]/40 sm:items-center sm:p-4"
      @pointerdown.capture="handlePointerDown"
      @click.self="pressedBackdrop && emit('close')"
    >
      <section
        class="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-(--sim-paper) shadow-xl sm:rounded-3xl"
        :class="wide ? 'max-w-[980px]' : 'max-w-lg'"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-(--sim-line) px-4 py-1"
        >
          <h2 class="sim-title">{{ title }}<span class="sim-rule" /></h2>
          <button type="button" class="sim-action w-11 shrink-0" @click="emit('close')">
            <cy-icon icon="lucide:x" width="1.25rem" />
          </button>
        </div>
        <div
          class="min-h-0 overflow-auto overscroll-contain p-4"
          :class="{ 'pb-[max(1rem,env(safe-area-inset-bottom))]': !slots.actions }"
        >
          <slot />
        </div>
        <div
          v-if="slots.actions"
          class="flex shrink-0 flex-wrap justify-end gap-3 border-t border-(--sim-line) px-4 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))]"
        >
          <slot name="actions" />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import {
  type PopoverContentEmits,
  type PopoverContentProps,
  PopoverContent,
  PopoverPortal,
} from 'reka-ui'
import { type HTMLAttributes, computed, useTemplateRef } from 'vue'

interface Props {
  placement: string
  contentClass?: HTMLAttributes['class']
  autoSelect: boolean
  custom: boolean
}
interface Emits {
  (evt: 'interact-outside', event: PopoverContentEmits['interactOutside'][0]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const content = useTemplateRef<HTMLDivElement>('content')
const position = computed<Pick<PopoverContentProps, 'side' | 'align'>>(() => {
  const [side, align] = props.placement.split('-') as [
    PopoverContentProps['side'],
    PopoverContentProps['align'],
  ]
  return { side, align }
})

const selectInput = () => {
  if (props.autoSelect) {
    content.value?.querySelector('input')?.select()
  }
}
</script>

<template>
  <PopoverPortal to="#app-popovers">
    <PopoverContent
      v-bind="position"
      class="cy--popper"
      :class="{ 'paper-theme theme-common': !custom }"
      :side-offset="6"
      :collision-padding="8"
      @open-auto-focus.prevent="selectInput"
      @close-auto-focus.prevent
      @interact-outside="emit('interact-outside', $event)"
    >
      <div
        ref="content"
        class="popper-content"
        :class="[contentClass ?? 'p-0.5', { 'paper-frame overflow-clip': !custom }]"
      >
        <slot />
      </div>
    </PopoverContent>
  </PopoverPortal>
</template>

<style>
@reference "@/tailwind.css";

.cy--popper {
  --cy-popper-available-height: var(--reka-popover-content-available-height);
  --cy-popper-viewport-padding: 8px;
  z-index: 100;
  min-width: min(15rem, var(--reka-popover-content-available-width));
  max-width: min(32rem, var(--reka-popover-content-available-width));

  /* 讓有陰影的那一層負責捲動，避免外層裁切陰影。 */
  &.theme-common,
  &:not(.theme-common) > .popper-content {
    max-height: var(--cy-popper-available-height);
    overflow-y: auto;
  }

  &.theme-common {
    box-shadow: var(--shadow-md);
    border-radius: 0.875rem;
  }

  &[data-state='open'] {
    animation: cy-popper-fade-in 0.1s ease;
  }

  &[data-state='closed'] {
    animation: cy-popper-fade-out 0.1s ease;
  }
}

@keyframes cy-popper-fade-in {
  from {
    opacity: 0;
  }
}

@keyframes cy-popper-fade-out {
  to {
    opacity: 0;
  }
}
</style>

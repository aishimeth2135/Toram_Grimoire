<template>
  <DialogRoot :open="visible" @update:open="!$event && closeModal()">
    <DialogPortal to="#app-modals">
      <DialogOverlay class="cy--modal-overlay" />
      <DialogContent
        class="cy--modal paper-theme"
        :class="rootClass"
        :aria-describedby="undefined"
        v-bind="attrs"
        @click.self="closeModal"
        @interact-outside.prevent
      >
        <div class="modal-wrapper" :class="{ 'h-full': heightFull }">
          <div
            class="flex h-full max-h-[94dvh] flex-col overflow-hidden rounded-t-[20px] border border-(--sim-line) bg-(--sim-paper) shadow-xl sm:rounded-[20px]"
          >
            <header
              class="flex shrink-0 items-center gap-2 border-b border-(--sim-line) py-1 pr-1 pl-4"
            >
              <DialogTitle
                v-show="slots.title || title"
                as="div"
                class="flex min-w-0 grow items-center gap-2"
              >
                <slot name="title">
                  <cy-icon v-if="titleIcon" :icon="titleIcon" class="text-primary-80" />
                  {{ title }}
                </slot>
                <slot name="title-end" />
              </DialogTitle>
              <DialogClose as-child>
                <cy-button-icon class="ml-auto" icon="lucide:x" :title="t('global.close')" />
              </DialogClose>
            </header>
            <div
              class="relative min-h-0 grow overflow-y-auto overscroll-contain px-4 py-3"
              :class="{ 'pb-[max(1rem,env(safe-area-inset-bottom))]': !footer }"
            >
              <slot />
            </div>
            <div
              v-if="footer"
              class="flex shrink-0 flex-wrap justify-end gap-2 border-t border-(--sim-line) px-4 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))]"
            >
              <slot name="footer" :close-modal="closeModal">
                <slot name="footer-actions" />
                <DialogClose as-child>
                  <button type="button" class="sim-action">
                    <cy-icon icon="lucide:x" />
                    {{ t('global.close') }}
                  </button>
                </DialogClose>
              </slot>
            </div>
          </div>
        </div>
        <div
          v-if="$slots['extra-content']"
          ref="extraContentElement"
          class="modal-extra-wrapper"
          :style="extraContentStyle"
        >
          <div class="modal-extra-container">
            <div class="modal-extra" @click="showExtraContent">
              <slot name="extra-content" />
            </div>
            <div class="absolute right-4 -bottom-16">
              <cy-button-icon
                v-show="extraContentVisible"
                color="blue"
                icon="lucide:chevron-right"
                @click="hideExtraContent"
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script lang="ts" setup>
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { type CSSProperties, computed, ref, useAttrs, useSlots, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { remToPixels } from '@/shared/utils/dom'

defineOptions({
  name: 'CyModal',
  inheritAttrs: false,
})

interface Props {
  visible: boolean
  verticalPosition?: 'start' | 'center'
  width?: 'normal' | 'auto' | 'wide'
  heightFull?: boolean
  footer?: boolean
  title?: string
  titleIcon?: string
}
interface Emits {
  (evt: 'close'): void
  (evt: 'update:visible', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
  verticalPosition: 'center',
  width: 'normal',
  footer: false,
  heightFull: false,
})
const emit = defineEmits<Emits>()

const extraContentVisible = ref(false)

const attrs = useAttrs()
const slots = useSlots()

const rootClass = computed(() => {
  return {
    'items-start': props.verticalPosition === 'start',
    'items-end sm:items-center': props.verticalPosition === 'center',
    ['width-' + props.width]: true,
  }
})

const closeModal = () => {
  emit('update:visible', false)
  emit('close')
}

const extraContentElement = useTemplateRef('extraContentElement')
const extraContentStyle = ref<CSSProperties>({})
const showExtraContent = () => {
  if (extraContentElement.value && !extraContentVisible.value) {
    const pd = remToPixels(1)
    const ww = window.innerWidth
    const rect = extraContentElement.value.getBoundingClientRect()
    if (rect.width + 2 * pd > ww) {
      extraContentStyle.value = { left: '0' }
      extraContentVisible.value = true
      return
    }
    if (rect.right > ww - pd) {
      const base = ww <= remToPixels(32) ? '50% + 40vw' : '50% + 13rem'
      extraContentStyle.value = {
        left: `calc(${base} - ${rect.right - ww + pd}px)`,
      }
      extraContentVisible.value = true
      return
    }
  }
}
const hideExtraContent = () => {
  if (extraContentVisible.value) {
    extraContentVisible.value = false
    extraContentStyle.value = {}
  }
}

const { t } = useI18n()
</script>

<style>
@reference "@/tailwind.css";

.cy--modal,
.cy--modal-overlay {
  position: fixed;
  z-index: 100;
  inset: 0;

  &[data-state='open'] {
    animation: cy-modal-fade-in 0.1s ease;
  }

  &[data-state='closed'] {
    animation: cy-modal-fade-out 0.1s ease;
  }
}

.cy--modal-overlay {
  background-color: #352b4066;
}

@keyframes cy-modal-fade-in {
  from {
    opacity: 0;
  }
}

@keyframes cy-modal-fade-out {
  to {
    opacity: 0;
  }
}

.cy--modal {
  display: flex;
  justify-content: center;

  & > .modal-wrapper {
    max-width: 100%;
    max-height: 94dvh;

    @media (width >= 40rem) {
      margin: 12px;
    }
  }

  &.width-normal > .modal-wrapper {
    width: 25rem;
  }

  &.width-wide > .modal-wrapper {
    width: var(--modal-wide-width, 42.5rem);
  }

  &.width-auto > .modal-wrapper {
    width: auto;
  }
}

.modal-extra-wrapper {
  display: flex;
  position: absolute;
  left: calc(50% + 13rem);
  align-items: center;
  transition-duration: 300ms;
  margin-inline: --spacing(2);
  margin-block: --spacing(4);
  width: --spacing(80);
  max-width: 100%;
  height: 100%;

  @media screen and (max-width: 32rem) {
    left: calc(50% + 40vw);
  }
}

.modal-extra-container {
  display: flex;
  position: relative;
  flex-direction: column;
  width: 100%;
  max-height: calc(100% - 12rem);
}

.modal-extra {
  padding-right: --spacing(2);
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: none;
}
</style>

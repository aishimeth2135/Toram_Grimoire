import { type Ref, onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

import { useConfirmStore } from '@/stores/app/confirm'

export function useOverlayDismiss(element: Readonly<Ref<HTMLElement | null>>, close: () => void) {
  const confirmStore = useConfirmStore()
  const isTop = () =>
    !confirmStore.current && element.value !== null && !element.value.nextElementSibling

  const handleKey = (event: KeyboardEvent) => {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      isTop() &&
      !document.querySelector(
        '#app-popovers [data-state="open"], #app-modals [data-state="open"], [data-paper-select][data-state="open"]'
      )
    ) {
      close()
    }
  }

  const dismiss = () => {
    if (isTop()) {
      close()
      return false
    }
  }

  onMounted(() => document.addEventListener('keydown', handleKey))
  onUnmounted(() => document.removeEventListener('keydown', handleKey))
  onBeforeRouteLeave(dismiss)
  onBeforeRouteUpdate(dismiss)
}

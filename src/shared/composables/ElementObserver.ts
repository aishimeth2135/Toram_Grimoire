import { type Ref, onUnmounted, ref, watch } from 'vue'

import { useSettingStore } from '@/stores/app/setting'

import { remToPixels } from '@/shared/utils/dom'

export function useResizeObserver(target: Ref<HTMLElement | null>, cb: () => void) {
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(cb)

    watch(target, (value, oldValue) => {
      if (value !== oldValue) {
        if (oldValue) {
          observer.unobserve(oldValue)
        }
        if (value) {
          observer.observe(value)
        }
      }
    })

    onUnmounted(() => {
      observer.disconnect()
    })
  } else {
    // for lagacy browser
    const observer = new MutationObserver(cb)
    const options = { childList: true, subtree: true }

    watch(target, (value, oldValue) => {
      if (value !== oldValue) {
        if (oldValue) {
          observer.disconnect()
        }
        if (value) {
          observer.observe(value, options)
        }
      }
    })

    onUnmounted(() => {
      observer.disconnect()
    })
  }
}

export function useElementWidthInRem(target: Ref<HTMLElement | null>) {
  const settings = useSettingStore()
  const width = ref(0)

  const update = () => {
    width.value = target.value ? target.value.clientWidth / remToPixels(1) : 0
  }

  // Changing the font size can move a breakpoint without resizing the element.
  watch([target, () => settings.appRem], update, { flush: 'post' })
  useResizeObserver(target, () => requestAnimationFrame(update))

  return width
}

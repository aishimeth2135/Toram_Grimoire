import { type Ref, type StyleValue, onMounted, shallowRef, watch } from 'vue'

import { useResizeObserver } from '@/shared/composables/ElementObserver'
import { nextFrame } from '@/shared/utils/dom'

export function useTabsSlider(
  tabsEl: Ref<HTMLElement | null>,
  currentValue: Ref<string | number | null>,
  isHorizontal: Ref<boolean>
) {
  const sliderStyle = shallowRef<StyleValue>(undefined)
  let activeTab: HTMLElement | undefined

  const update = (animate: boolean) => {
    const root = tabsEl.value
    const tab = Array.from(
      root?.querySelectorAll<HTMLElement>('.cy-tab[data-state="active"]') ?? []
    ).find(element => element.closest('.cy-tabs') === root)
    const previous = animate ? activeTab : undefined
    activeTab = tab
    if (!root || !tab) {
      sliderStyle.value = undefined
      return
    }

    const rootRect = root.getBoundingClientRect()
    const tabRect = tab.getBoundingClientRect()
    const previousRect = previous?.getBoundingClientRect()
    const position = isHorizontal.value ? 'left' : 'top'
    const edge = isHorizontal.value ? 'bottom' : 'right'
    const size = isHorizontal.value ? 'width' : 'height'
    const thickness = isHorizontal.value ? 'height' : 'width'
    const distance = previousRect ? Math.abs(tabRect[position] - previousRect[position]) : 0
    const style = {
      [position]: `${tabRect[position] - rootRect[position]}px`,
      [edge]: `calc(${rootRect[edge] - tabRect[edge]}px - 0.125rem)`,
      [size]: `${tabRect[size]}px`,
      [thickness]: '0.25rem',
      transitionDuration: distance ? `${Math.max(distance / 2, 200)}ms` : '0ms',
    }

    if (previousRect && previousRect[edge] !== tabRect[edge]) {
      sliderStyle.value = { ...style, [size]: '0', transitionDuration: '0ms' }
      nextFrame(() => {
        if (activeTab === tab) {
          sliderStyle.value = style
        }
      })
      return
    }

    sliderStyle.value = style
  }

  onMounted(() => update(false))
  watch(currentValue, () => update(true), { flush: 'post' })
  watch(isHorizontal, () => update(false), { flush: 'post' })
  useResizeObserver(tabsEl, () => nextFrame(() => update(false)))

  return sliderStyle
}

import {
  type ComputedRef,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'

import { remToPixels } from '@/shared/utils/dom'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { SkillTree } from '@/lib/Skill/Skill'

export interface SkillTreeEntry {
  tree: SkillTree
  points: ReturnType<SkillBuild['getSkillTreePointSum']>
}

export function useSkillTreeNavigation(trees: ComputedRef<SkillTree[]>) {
  const preview = useTemplateRef<HTMLElement>('preview')
  const toolbar = useTemplateRef<HTMLElement>('toolbar')
  const summary = useTemplateRef<HTMLElement>('summary')
  const list = useTemplateRef<HTMLElement>('list')
  const editor = useTemplateRef<HTMLElement>('editor')
  const currentTree = shallowRef<SkillTree | null>(trees.value[0] ?? null)
  const highlightedTree = shallowRef<SkillTree | null>(null)
  const pinned = ref(false)
  const browsing = ref(false)
  const expanded = ref(false)
  const wide = ref(false)
  const toolbarTop = ref(0)
  const navHeight = ref(0)
  const editorHeight = ref(0)
  const toolbarHeight = ref(0)
  const root = document.getElementById('app-root')!
  let highlightTimer: number | undefined

  const updatePosition = () => {
    if (!preview.value || !list.value) {
      return
    }

    const panelTop = root.getBoundingClientRect().top + toolbarTop.value
    pinned.value = preview.value.getBoundingClientRect().top <= panelTop

    const top = panelTop + toolbarHeight.value
    browsing.value = list.value.getBoundingClientRect().top <= top + 1
    if (wide.value || !browsing.value) {
      expanded.value = false
    }

    const sections = list.value.children
    let index = 0
    while (
      index + 1 < sections.length &&
      sections[index + 1].getBoundingClientRect().top <= top + 2
    ) {
      index += 1
    }
    currentTree.value = trees.value[index] ?? null
  }

  const measure = () => {
    const book = preview.value?.closest('.sim-book')
    wide.value = !!book?.classList.contains('sim-wide')
    const headerHeight = book?.querySelector('.sim-header')?.getBoundingClientRect().height ?? 0
    toolbarTop.value = headerHeight + remToPixels(0.25)
    navHeight.value = wide.value
      ? 0
      : (book?.querySelector('.sim-nav')?.getBoundingClientRect().height ?? 0)
    editorHeight.value = wide.value ? 0 : (editor.value?.offsetHeight ?? 0)
    toolbarHeight.value =
      (wide.value ? toolbar : summary).value?.getBoundingClientRect().height ?? 0
    updatePosition()
  }

  let frame = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(measure)
  })

  onMounted(() => {
    const book = preview.value?.closest('.sim-book')
    for (const el of [
      book,
      book?.querySelector('.sim-header'),
      book?.querySelector('.sim-nav'),
      toolbar.value,
      summary.value,
      editor.value,
      list.value,
    ]) {
      if (el) {
        observer.observe(el)
      }
    }
    measure()
    root.addEventListener('scroll', updatePosition)
  })

  onUnmounted(() => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    root.removeEventListener('scroll', updatePosition)
    window.clearTimeout(highlightTimer)
  })

  const goToTree = async (tree: SkillTree, highlight = true) => {
    expanded.value = false
    await nextTick()
    const section = list.value?.children[trees.value.indexOf(tree)]
    if (!section) {
      return
    }

    const top = section.getBoundingClientRect().top - root.getBoundingClientRect().top
    root.scrollBy({ top: top - toolbarTop.value - toolbarHeight.value })
    updatePosition()
    window.clearTimeout(highlightTimer)
    highlightedTree.value = highlight ? tree : null
    highlightTimer = window.setTimeout(() => {
      highlightedTree.value = null
    }, 1200)
  }

  watch(trees, (items, previous) => {
    const added = items.find(tree => !previous.includes(tree))
    if (!previous.length) {
      currentTree.value = added ?? null
    } else if (added) {
      void goToTree(added)
    } else if (currentTree.value && !items.includes(currentTree.value)) {
      const next = items[Math.min(previous.indexOf(currentTree.value), items.length - 1)]
      if (next) {
        void goToTree(next)
      } else {
        currentTree.value = null
      }
    }
  })

  return {
    currentTree,
    highlightedTree,
    pinned,
    browsing,
    expanded,
    wide,
    toolbarTop,
    toolbarHeight,
    editorHeight,
    navHeight,
    goToTree,
  }
}

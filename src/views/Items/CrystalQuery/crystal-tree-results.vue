<script lang="ts" setup>
import {
  type DirectiveBinding,
  computed,
  nextTick,
  reactive,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import { useI18n } from 'vue-i18n'

import type { BagCrystal } from '@/lib/Items/BagItem'
import type { CrystalTree } from '@/lib/Items/CrystalTree'

import { type StatOption, matchingStats } from '@/components/views/items/setup'
import CrystalTreeNode from './crystal-tree-node.vue'
import CrystalTreeRow from './crystal-tree-row.vue'

import { type CrystalForest, crystalBatchEnds, groupCrystals } from './setup'

interface Props {
  forest: CrystalForest
  items: BagCrystal[]
  preview: StatOption | null
  stat: StatOption | null
  searching: boolean
}

interface TreeCard {
  tree: CrystalTree
  listOpen: boolean
  detailsOpen: boolean
}

const props = defineProps<Props>()

const { t } = useI18n()
const container = useTemplateRef('container')
const more = useTemplateRef('more')
const visibleLists = reactive(new Set<string>())
const opened = reactive(new Set<string>())

const results = computed<ReturnType<typeof groupCrystals>>(() =>
  groupCrystals(props.forest, props.items, !!props.stat)
)
const batches = computed<number[]>(() =>
  crystalBatchEnds(results.value.trees, results.value.standalone.length)
)
const batch = ref(0)
const total = computed(() => batches.value.at(-1) ?? 0)
const limit = computed(() => batches.value[batch.value] ?? 0)
const matches = computed<Set<string> | null>(() => (props.searching ? results.value.matched : null))
const hasConditionalValues = computed(() => {
  const stat = props.stat
  return (
    stat &&
    props.items.some(
      item =>
        props.forest.treeById.has(item.id) &&
        matchingStats(item, stat).some(value => !value.isPlain())
    )
  )
})
const cards = computed<TreeCard[]>(() => {
  const visible: TreeCard[] = []
  let remaining = limit.value
  for (const tree of results.value.trees) {
    if (tree.crystals.length > remaining) {
      break
    }
    const listOpen = visibleLists.has(tree.root.crystal.id)
    visible.push({
      tree,
      listOpen,
      detailsOpen: listOpen && tree.crystals.every(crystal => opened.has(crystal.id)),
    })
    remaining -= tree.crystals.length
  }
  return visible
})
const singles = computed<BagCrystal[]>(() => {
  const items = results.value.standalone
  return items.slice(0, Math.max(0, limit.value - (total.value - items.length)))
})

watch(results, () => {
  batch.value = 0
  visibleLists.clear()
  opened.clear()
})

function vRevealMatch(
  viewport: HTMLElement,
  { value, oldValue }: DirectiveBinding<Set<string> | null>
) {
  // 只在初次載入或搜尋結果改變時定位，保留手動捲動的位置。
  if (!value || value === oldValue || viewport.scrollWidth <= viewport.clientWidth) {
    return
  }

  const match = viewport.querySelector('[data-tree-match]')?.getBoundingClientRect()
  const bounds = viewport.getBoundingClientRect()
  if (match && (match.left < bounds.left || match.right > bounds.right)) {
    viewport.scrollLeft += match.left - bounds.left - (bounds.width - match.width) / 2
  }
}

function setOpen(id: string, open: boolean) {
  if (open) {
    opened.add(id)
  } else {
    opened.delete(id)
  }
}

function setDetails(tree: CrystalTree, open: boolean) {
  for (const crystal of tree.crystals) {
    setOpen(crystal.id, open)
  }
}

function toggleList(tree: CrystalTree) {
  const id = tree.root.crystal.id
  if (visibleLists.delete(id)) {
    setDetails(tree, false)
  } else {
    visibleLists.add(id)
  }
}

async function toggleNode(tree: CrystalTree, id: string) {
  visibleLists.add(tree.root.crystal.id)
  const open = !opened.has(id)
  setOpen(id, open)
  if (open) {
    await nextTick()
    container.value?.querySelector(`[data-crystal="${id}"]`)?.scrollIntoView({ block: 'nearest' })
  }
}

function loadMore() {
  if (batch.value + 1 < batches.value.length) {
    batch.value += 1
  }
}

watch(
  more,
  (element, _previous, onCleanup) => {
    if (!element || !window.IntersectionObserver) {
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (element === more.value && entries.some(entry => entry.isIntersecting)) {
          loadMore()
        }
      },
      { rootMargin: '0px 0px 480px' }
    )
    observer.observe(element)
    onCleanup(() => observer.disconnect())
  },
  { flush: 'post' }
)
</script>

<template>
  <div ref="container" class="space-y-3 sm:space-y-4">
    <p v-if="searching && total !== items.length" class="text-muted px-1 text-sm">
      {{ t('crystal-query.tree.results', { matched: items.length, total }) }}
    </p>
    <p v-if="hasConditionalValues" class="text-muted px-1 text-sm">
      {{ t('crystal-query.tree.restriction-hint') }}
    </p>
    <section
      v-for="{ tree, listOpen, detailsOpen } in cards"
      :key="tree.root.crystal.id"
      class="paper-surface content-auto divide-line divide-y overflow-clip [contain-intrinsic-block-size:auto_9rem]"
    >
      <div
        v-reveal-match="stat ? null : matches"
        class="bg-haze overflow-x-auto overscroll-x-contain"
      >
        <CrystalTreeNode
          class="mx-auto w-max px-4"
          :class="stat ? 'pt-5 pb-3' : 'py-3'"
          :node="tree.root"
          :opened="opened"
          :matches="matches"
          :stat="stat"
          @toggle="toggleNode(tree, $event)"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-1 px-1 text-sm">
        <button type="button" class="paper-action" @click="toggleList(tree)">
          <cy-icon :icon="listOpen ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
          {{ t(listOpen ? 'crystal-query.tree.collapse-list' : 'crystal-query.tree.expand-list') }}
          <span class="text-muted tabular-nums">{{ tree.crystals.length }}</span>
        </button>
        <button
          v-if="listOpen"
          type="button"
          class="paper-action"
          @click="setDetails(tree, !detailsOpen)"
        >
          <cy-icon :icon="detailsOpen ? 'lucide:chevrons-down-up' : 'lucide:chevrons-up-down'" />
          {{
            t(
              detailsOpen
                ? 'crystal-query.tree.collapse-details'
                : 'crystal-query.tree.expand-details'
            )
          }}
        </button>
      </div>
      <template v-if="listOpen">
        <CrystalTreeRow
          v-for="crystal in tree.crystals"
          :key="crystal.id"
          :crystal="crystal"
          :opened="opened"
          :preview="preview"
          class="scroll-mt-16 scroll-mb-24"
          :class="{ 'shadow-range-edge bg-primary-tint/50': matches?.has(crystal.id) }"
          @toggle="setOpen"
        />
      </template>
    </section>
    <section v-if="singles.length" class="paper-surface divide-line divide-y overflow-clip">
      <h2 class="paper-title bg-haze px-4 py-3">
        {{ t('crystal-query.tree.singles') }}<span class="paper-rule" />
      </h2>
      <template v-for="(crystal, index) in singles" :key="crystal.id">
        <h3
          v-if="singles[index - 1]?.category !== crystal.category"
          class="text-gold-ink px-4 py-2 text-sm"
        >
          {{ t(`crystal-query.crystal-category.categorys.${crystal.category}`) }}
        </h3>
        <CrystalTreeRow
          :crystal="crystal"
          :opened="opened"
          :preview="preview"
          class="content-auto [contain-intrinsic-block-size:auto_3.5rem]"
          @toggle="setOpen"
        />
      </template>
    </section>
    <button
      v-if="limit < total"
      :key="batch"
      ref="more"
      class="paper-action w-full"
      @click="loadMore"
    >
      {{ t('crystal-query.tree.more') }}
      <span class="text-muted text-sm">{{ limit }} / {{ total }}</span>
    </button>
  </div>
</template>

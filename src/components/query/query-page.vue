<script lang="ts" setup generic="Item">
import { type VNodeChild, nextTick, toRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { usePageControl } from '@/shared/composables/PageControl'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import PaperPagination from '@/components/ui/paper-pagination.vue'

interface Props {
  title: string
  items: Item[]
  countText: string
  emptyText: string
  needsStat?: boolean
  unpaginated?: boolean
}
interface Emits {
  (evt: 'reset'): void
}
interface Slots {
  default(props: { items: Item[] }): VNodeChild
  header?(): VNodeChild
  view?(): VNodeChild
  toolbar(): VNodeChild
}

const props = withDefaults(defineProps<Props>(), { needsStat: false, unpaginated: false })
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const { t } = useI18n()

const { currentItems, page, maxPage, paginationUseless } = usePageControl({
  items: toRef(() => props.items),
  step: 30,
})

const topElement = useTemplateRef('topElement')

watch(
  () => props.items,
  () => {
    const top = topElement.value
    if (props.unpaginated && top && top.getBoundingClientRect().top < 0) {
      top.scrollIntoView({ block: 'start' })
    }
  },
  { flush: 'post' }
)

const pageChanged = async () => {
  await nextTick()
  topElement.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <AppLayoutMain class="paper-theme item-query">
    <div class="mx-auto flex w-full min-w-0 grow flex-col px-2 pt-3 sm:px-3">
      <slot name="view" />
      <section
        v-if="items.length"
        ref="topElement"
        class="mb-1 scroll-mt-13 min-[880px]:scroll-mt-3"
        :class="{ 'paper-surface': !unpaginated }"
      >
        <header
          class="flex min-h-13 flex-wrap items-center gap-2"
          :class="unpaginated ? 'px-1' : 'border-line border-b px-3 sm:px-4'"
        >
          <h1 class="paper-title whitespace-nowrap max-[360px]:gap-1!">
            <span class="text-ink">{{ title }}</span>
            <span class="text-sm">{{ countText }}</span>
            <span class="paper-rule hidden min-[360px]:block" />
          </h1>
          <slot name="header" />
        </header>
        <div class="@container" :class="{ 'divide-line divide-y': !unpaginated }">
          <slot :items="unpaginated ? items : currentItems" />
        </div>
        <PaperPagination
          v-if="!unpaginated && !paginationUseless"
          v-model:value="page"
          class="border-line border-t py-2"
          :max-page="maxPage"
          @changed="pageChanged"
        />
      </section>
      <div v-else class="text-muted flex grow flex-col items-center justify-center gap-3 py-10">
        <cy-icon
          :icon="needsStat ? 'lucide:scroll-text' : 'lucide:search-x'"
          width="2rem"
          class="text-gold"
        />
        {{ emptyText }}
        <button v-if="!needsStat" class="paper-action bg-paper" @click="emit('reset')">
          <cy-icon icon="lucide:rotate-ccw" />{{ t('common.item-query.reset-conditions') }}
        </button>
      </div>
      <slot name="toolbar" />
    </div>
  </AppLayoutMain>
</template>

<style src="@/assets/css/component/paper.css"></style>

<style>
.item-query {
  font-variant-numeric: tabular-nums;
}

.item-query .app-layout-main--container {
  padding-bottom: 0;
}

@media (width >= 880px) and (width < 1376px) {
  #app-root .app-left-menu--wrapper.wrapper-pinned ~ .item-query {
    padding-left: var(--app-side-menu-width);
  }

  #app-root .item-query .app-layout-main--container {
    max-width: 100%;
  }
}
</style>

<script lang="ts" setup generic="Item">
import { type VNodeChild, nextTick, toRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { usePageControl } from '@/shared/composables/PageControl'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import PaperPagination from '@/components/common/paper-pagination.vue'

interface Props {
  title: string
  items: Item[]
  countText: string
  emptyText: string
  needsStat?: boolean
}
interface Emits {
  (evt: 'reset'): void
}
interface Slots {
  default(props: { items: Item[] }): VNodeChild
  header?(): VNodeChild
  toolbar(): VNodeChild
}

const props = withDefaults(defineProps<Props>(), { needsStat: false })
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const { t } = useI18n()

const { currentItems, page, maxPage, paginationUseless } = usePageControl({
  items: toRef(() => props.items),
  step: 30,
})

const topElement = useTemplateRef('topElement')

const pageChanged = async () => {
  await nextTick()
  topElement.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <AppLayoutMain class="paper-theme item-query">
    <div class="mx-auto flex w-full min-w-0 grow flex-col px-2 pt-3 sm:px-3">
      <section
        v-if="items.length"
        ref="topElement"
        class="sim-paper mb-1 scroll-mt-13 min-[880px]:scroll-mt-3"
      >
        <header
          class="flex min-h-13 flex-wrap items-center gap-2 border-b border-(--sim-line) px-3 sm:px-4"
        >
          <h1 class="sim-title whitespace-nowrap max-[360px]:gap-1!">
            <span class="text-(--sim-ink)">{{ title }}</span>
            <span class="text-sm">{{ countText }}</span>
            <span class="sim-rule hidden min-[360px]:block" />
          </h1>
          <slot name="header" />
        </header>
        <div class="@container divide-y divide-(--sim-line)">
          <slot :items="currentItems" />
        </div>
        <PaperPagination
          v-if="!paginationUseless"
          v-model:value="page"
          class="border-t border-(--sim-line) py-2"
          :max-page="maxPage"
          @changed="pageChanged"
        />
      </section>
      <div
        v-else
        class="flex grow flex-col items-center justify-center gap-3 py-10 text-(--sim-muted)"
      >
        <cy-icon
          :icon="needsStat ? 'lucide:scroll-text' : 'lucide:search-x'"
          width="2rem"
          class="text-(--sim-gold)"
        />
        {{ emptyText }}
        <button v-if="!needsStat" class="sim-action bg-(--sim-paper)" @click="emit('reset')">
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
  background:
    linear-gradient(
      165deg,
      color-mix(in srgb, var(--app-blue-10) 56%, transparent),
      transparent 22rem
    ),
    linear-gradient(200deg, var(--app-primary-10), transparent 26rem), var(--sim-haze);
  font-variant-numeric: tabular-nums;
}

.item-query .app-layout-main--container {
  padding-bottom: 0;
}

.item-query :is(.sim-action, .sim-search) > svg {
  color: inherit;
}

.item-query input::placeholder {
  color: var(--sim-muted);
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

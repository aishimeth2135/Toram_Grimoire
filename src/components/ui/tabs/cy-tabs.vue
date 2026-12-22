<script lang="ts" setup generic="T extends string | number | null">
import { TabsList, TabsRoot } from 'reka-ui'
import { computed, useTemplateRef } from 'vue'

import { useTabsSlider } from './setup'

interface Props {
  direction?: 'horizontal' | 'vertical'
  plain?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  direction: 'horizontal',
  plain: false,
})

const currentValue = defineModel<T>({ required: true })

const tabsEl = useTemplateRef<HTMLDivElement>('tabsEl')
const isHorizontal = computed(() => props.direction === 'horizontal')
const sliderStyle = useTabsSlider(tabsEl, currentValue, isHorizontal)
</script>

<template>
  <TabsRoot
    as-child
    :model-value="currentValue ?? undefined"
    :orientation="direction"
    activation-mode="manual"
    @update:model-value="currentValue = $event"
  >
    <TabsList as-child>
      <div
        ref="tabsEl"
        class="cy-tabs"
        :class="[direction === 'horizontal' ? 'cy-tabs-h' : 'cy-tabs-v', { 'not-plain': !plain }]"
      >
        <slot />
        <div
          v-if="sliderStyle"
          class="bg-primary-70 pointer-events-none absolute rounded-full ease-linear"
          :style="sliderStyle"
        />
      </div>
    </TabsList>
  </TabsRoot>
</template>

<style>
@reference "@/tailwind.css";

.cy-tabs {
  display: flex;
  position: relative;
  row-gap: --spacing(2);
  flex-wrap: wrap;
  align-items: flex-start;

  &.cy-tabs-v {
    flex-direction: column;
    align-items: stretch;
  }

  &.not-plain {
    gap: 3px;
    border-radius: 11px;
    background: var(--app-tabs);
    padding: 3px;

    & > .cy-tab {
      flex: 1;
      border-radius: 8px;
      padding: 4px 12px;
      text-align: center;
    }

    & > .cy-tab[data-state='active'] {
      box-shadow: var(--app-paper-shadow);
      background: var(--app-paper);
    }

    &.cy-tabs-v > .cy-tab {
      text-align: left;
    }
  }
}
</style>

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
        :class="[direction === 'horizontal' ? 'cy-tabs-h' : 'cy-tabs-v', { 'paper-tabs': !plain }]"
      >
        <slot />
        <div
          v-if="sliderStyle"
          class="bg-primary-mark pointer-events-none absolute rounded-full ease-linear"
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

  &.paper-tabs {
    gap: 0.1875rem;

    & > .cy-tab {
      flex: 1;
      padding: 0.25rem 0.75rem;
      text-align: center;
    }

    &.cy-tabs-v > .cy-tab {
      text-align: left;
    }
  }
}
</style>

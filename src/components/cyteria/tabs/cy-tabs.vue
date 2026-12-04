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
          class="bg-primary-40 pointer-events-none absolute rounded-full ease-linear"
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
  flex-wrap: wrap;
  align-items: flex-start;

  &.cy-tabs-h.not-plain {
    border-bottom-width: 1px;
    border-color: var(--color-primary-10);

    & > .cy-tab {
      min-width: 6rem;
      text-align: center;
    }
  }

  &.cy-tabs-v {
    flex-direction: column;
    align-items: flex-start;

    &.not-plain {
      border-right-width: 2px;
      border-color: var(--color-primary-10);

      & > .cy-tab {
        width: 100%;
        text-align: left;
      }
    }
  }

  &.not-plain > .cy-tab {
    margin-top: --spacing(1);
    border-radius: var(--radius-sm);
    padding-inline: --spacing(6);
    padding-block: --spacing(2);

    &:hover {
      background-color: --alpha(var(--color-primary-10) / 50%);
    }
  }
}
</style>
